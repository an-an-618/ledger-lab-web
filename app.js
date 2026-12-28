(() => {
  'use strict';
  const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L = window.LAB, C = window.COURSE, Q = window.QUIZ3, S = window.SOURCE_SNAPSHOTS, sessions=L.allSessions, KEY = 'ledger-lab-v1';
  let storageOK = true, saved;
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (_) { storageOK = false; saved = {}; }
  function sanitize(raw) {
    const base = {exerciseVersion:2,read:[], bookmarks:[], favorites:[], attempts:{}, history:[], translations:{}};
    if (!raw || typeof raw !== 'object') return base;
    base.read = Array.isArray(raw.read) ? [...new Set(raw.read.filter(n=>C.lessons.some(l=>l.id===n)))] : [];
    base.bookmarks = Array.isArray(raw.bookmarks) ? [...new Set(raw.bookmarks.filter(n=>C.lessons.some(l=>l.id===n)))] : [];
    const validFavorites=new Set(sessions.flatMap(s=>s.stages.flatMap(st=>st.questions.map(q=>s.id+':'+q.id))));
    base.favorites=Array.isArray(raw.favorites)?[...new Set(raw.favorites.filter(key=>typeof key==='string'&&validFavorites.has(key)))]:[];
    base.translations = raw.translations && typeof raw.translations === 'object' ? raw.translations : {};
    base.history = Array.isArray(raw.history) ? raw.history.filter(h=>sessions.some(s=>s.id===h.id)&&Number.isFinite(h.score)).slice(-50) : [];
    for (const s of sessions) {
      const a=raw.attempts?.[s.id];
      if (!a || typeof a.answers!=='object') continue;
      const legacy=raw.exerciseVersion!==2,answers=L.migrateAnswers(s,a.answers,legacy);
      const checkedAnswers=L.migrateAnswers(s,legacy&&a.submitted?a.answers:a.checkedAnswers,legacy);
      const checkedDraft=L.migrateAnswers(s,legacy&&a.submitted?a.answers:a.checkedDraft,legacy);
      const shorts=new Set(s.stages.flatMap(st=>st.questions).filter(q=>q.type==='short').map(q=>q.id));
      const shortRatings=Object.fromEntries(Object.entries(a.shortRatings||{}).filter(([k,v])=>shorts.has(k)&&['understood','review'].includes(v)));
      base.attempts[s.id]={answers,checkedAnswers,checkedDraft,checks:legacy?(a.submitted?1:0):Math.max(0,Math.floor(Number(a.checks)||0)),shortRatings,revealed: Array.isArray(a.revealed)?a.revealed.filter(id=>shorts.has(id)):[],stage:Math.max(0,Math.min(s.stages.length-1,Math.floor(Number(a.stage)||0)))};
    }
    return base;
  }
  let data = sanitize(saved);
  let ui = {view:'final',lesson:1,suite:'studio',mode:'practice',query:'',filter:'all',glossaryTab:'terms',phraseQuery:'',phraseFilter:'all',libraryTab:'errors',detail:null,hiddenModels:[]};
  const icons = {
    home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
    notes:'<path d="M4 4h7c2 0 3 1 3 2v15c0-2-3-3-10-3z"/><path d="M14 6c0-2 3-2 7-2v14c-4 0-7 1-7 3"/>',
    practice:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h4m-4 4h1m6-1 2 2 3-4"/>',
    mistakes:'<path d="M12 3 2 21h20z"/><path d="M12 9v5m0 3v1"/>',
    glossary:'<path d="M4 20V4h16v16zM7 8h10M7 12h7M7 16h4"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>', check:'<path d="m5 12 4 4L19 6"/>',
    star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
  };
  const icon = k => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[k]||icons.arrow}</svg>`;
  function save() {try{localStorage.setItem(KEY,JSON.stringify(data));}catch(_){storageOK=false; toast('浏览器未允许本地保存，请用“导出进度”备份。');}}
  let timer;
  function toast(msg) {$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2800);}
  const emptyAttempt=()=>({answers:{},checkedAnswers:{},checkedDraft:{},checks:0,shortRatings:{},revealed:[],stage:0});
  function attempt(s) {return data.attempts[s.id] ||= emptyAttempt();}
  const suite = () => sessions.find(s=>s.id===ui.suite);
  const objectiveFields=questions=>questions.flatMap(L.fields).filter(f=>f.kind!=='short');
  function completion(s) {const a=attempt(s),fs=objectiveFields(s.stages.flatMap(st=>st.questions));return {done:fs.filter(f=>L.hasAnswer(a.answers[f.key])).length,total:fs.length};}
  function translated(id) {return !!data.translations[id];}
  function toggleCN(id) {return `<button class="lang-toggle ${translated(id)?'on':''}" data-cn="${esc(id)}" aria-pressed="${translated(id)}" aria-label="Toggle Chinese translation for ${esc(id)}">中${translated(id)?' ✓':''}</button>`;}
  function bilingual(en,cn,id,cls='') {return `<div class="bilingual ${cls}" data-bilingual="${esc(id)}"><div class="english">${en}</div><div class="translation" ${translated(id)?'':'hidden'} lang="zh-CN">${cn}</div></div>`;}
  function dialog(html) {$('#modal-content').innerHTML=html;$('#modal').showModal();}
  function nav(view,extra={}) {if(view==='practice'&&!extra.suite&&suite()?.topic)extra.suite=L.suites[0].id;ui={...ui,view,...extra}; render();window.scrollTo({top:0,behavior:'instant'});}
  const referenceView = () => ui.view==='detail'||ui.mode==='solution';
  function openQuestionDetail(suiteId,stageIndex,qId,source) {
    const s=sessions.find(s=>s.id===suiteId),stage=s?.stages[stageIndex];
    if(!stage?.questions.some(q=>q.id===qId))return;
    nav('detail',{detail:{suite:suiteId,stage:stageIndex,q:qId,tab:ui.libraryTab,scroll:window.scrollY,source}});
    $('.detail-heading h1')?.focus({preventScroll:true});
  }
  function returnToLibrary() {
    const origin=ui.detail;
    nav('mistakes',{libraryTab:origin?.tab||ui.libraryTab,detail:null});
    if(origin){$(origin.source)?.focus({preventScroll:true});window.scrollTo({top:origin.scroll,behavior:'instant'});}
  }
  function shell() {
    const items=[['final','期末复习','Final study & exams'],['home','学习概览','Overview'],['notes','课程笔记','Review notes'],['practice','综合练习','Full cases'],['drills','Chapter 6 & 7','Topic practice'],['quiz3','Quiz 3 手册','Review handbook'],['mistakes','错题本','Errors & saved'],['glossary','双语词库','Glossary']];
    const activeView=ui.view==='detail'?'mistakes':ui.view==='practice'&&suite()?.topic?'drills':ui.view;
    return `<aside class="sidebar">
      <button class="brand" data-nav="home"><span class="brand-mark">L<span>∟</span></span><span>Ledger<span class="brand-lab">lab.</span></span></button>
      <div class="side-course"><span class="eyebrow">YOUR STUDY DESK</span><p>会计学原理<span>Principles of Accounting</span></p></div>
      <nav aria-label="Main navigation">${items.map(([v,cn,en])=>`<button data-nav="${v}" class="nav-item ${activeView===v?'active':''}" ${activeView===v?'aria-current="page"':''}>${icon(v)}<span>${cn}<small>${en}</small></span>${activeView===v?'<i></i>':''}</button>`).join('')}</nav>
      <div class="side-bottom"><div class="save-dot"></div><span>${storageOK?'进度保存在本机':'当前进度暂存于内存'}<small>Ch1–12 · 2 full-length mock exams</small></span></div>
      <button class="text-link sources-link" data-action="sources">资料来源与使用说明 ↗</button>
    </aside><div class="workspace">
      <header class="topbar"><span>清华大学 <b>/</b> 会计学原理 <b>/</b> <strong>${{final:'期末复习与模拟卷',home:'学习概览',notes:'课程笔记',practice:suite()?.topic?'Chapter 6 & 7 专项':'综合练习',drills:'Chapter 6 & 7 专项',quiz3:'Quiz 3 复习手册',sources:'资料同步',mistakes:'错题回顾',detail:'错题本 · 题目详情',glossary:'双语词库'}[ui.view]}</strong></span><div class="top-actions"><button class="text-link" data-action="export">导出进度</button><button class="text-link" data-action="import">导入</button><span class="avatar">霁</span></div></header>
      <main id="main-content"></main>
      <footer class="app-footer"><span>LEDGER LAB <b>·</b> THINK IN ACCOUNTS.</span><span>依据个人课程资料整理 · ${C.date}</span></footer></div>`;
  }
  function home() {
    const attempted=L.suites.filter(s=>attempt(s).checks), good=attempted.map(s=>L.grade(s,attempt(s).checkedAnswers).score).filter(n=>n!==null), avg=good.length?Math.round(good.reduce((a,b)=>a+b,0)/good.length):null;
    return `<section class="hero">
      <div class="hero-copy"><div class="eyebrow"><span class="tiny-line"></span> A LITTLE PRACTICE. A CLEARER PICTURE.</div>
      <h1>把每一笔，<br>都想明白。</h1><p>课堂资料已扩展到期末范围 Chapter 1–12。<br>先练判断，再把分录、报表与现金流连起来。</p>
      <div class="hero-actions"><button class="btn primary" data-nav="final">进入期末复习 ${icon('arrow')}</button><button class="btn ghost" data-nav="notes">翻开复习笔记</button></div></div>
      <div class="ledger-art" aria-label="Accounting equation and study cycle"><div class="art-label">THE BALANCE OF THINGS <span>01—${String(C.lessons.length).padStart(2,'0')}</span></div><div class="equation-art"><div>A<small>ASSETS</small></div><span>=</span><div>L<small>LIABILITIES</small></div><span>+</span><div>E<small>EQUITY</small></div></div><div class="art-rule"></div><div class="mini-ledger"><span>Every entry tells a story.</span><span>Dr.</span><span>Cr.</span><span>Learn the logic</span><span>✓</span><span></span><span>Let the numbers follow</span><span></span><span>✓</span></div><div class="art-foot"><span>Journal → Statements → Closing</span><span class="seal">IN<br>BALANCE</span></div></div>
    </section>
    <section class="stats-strip"><div><strong>${String(data.read.length).padStart(2,'0')}<small>/ ${String(C.lessons.length).padStart(2,'0')}</small></strong><span>已复习主题 <em>Notes reviewed</em></span></div><div><strong>${String(attempted.length).padStart(2,'0')}<small>/ 03</small></strong><span>已提交综合案例 <em>Cases checked</em></span></div><div><strong>${avg===null?'—':avg+'%'} </strong><span>综合案例已答正确率 <em>Checked accuracy</em></span></div><div class="stat-note"><span>练判断，也练计算</span><p>按考题格式填答<br>随时核验，继续作答</p></div></section>
    ${quizFeature()}
    <div class="section-heading"><div><span class="eyebrow">THE READING ROOM</span><h2>从课堂，回到知识点。</h2></div><button class="text-link" data-nav="notes">全部笔记 ${icon('arrow')}</button></div>
    <div class="lesson-grid">${C.lessons.map(l=>lessonCard(l)).join('')}</div>
    <div class="section-heading"><div><span class="eyebrow">PUT IT INTO PRACTICE</span><h2>一家公司，一整个会计循环。</h2></div><span class="muted">English first · 中文随时展开</span></div>
    <div class="suite-grid">${L.suites.map(s=>suiteCard(s)).join('')}</div>`;
  }
  function lessonCard(l) {return `<button class="lesson-card" data-lesson="${l.id}"><div class="lesson-card-top"><span>${l.id>=9?'CHAPTER '+String(l.id).padStart(2,'0')+(l.id===13?' · REVIEW':''):'TOPIC '+String(l.id).padStart(2,'0')}</span><span>${data.read.includes(l.id)?icon('check'):'↗'}</span></div><h3>${l.cn}</h3><p>${l.title}</p><div class="lesson-card-bottom"><span>${l.blocks.length} 个核心主题</span><span>中 / EN</span></div></button>`;}
  function suiteCard(s) {const c=completion(s),a=attempt(s),g=L.grade(s,a.checkedAnswers);return `<article class="suite-card"><div class="suite-tag"><span>${s.tag}</span><span>CASE 0${L.suites.indexOf(s)+1}</span></div><h3>${s.name}</h3><p class="suite-cn">${s.cn}</p><p class="suite-desc">${s.descCN}</p><div class="suite-info"><span>8 个阶段</span><span>计算填答</span><span>5 道简答</span></div><div class="progress-track"><i style="width:${c.done/c.total*100}%"></i></div><div class="suite-foot"><span>${a.checks&&g.score!==null?`已答正确率 ${g.score}%`:`${c.done} / ${c.total} 个作答项`}</span><button class="text-link" data-suite="${s.id}">${c.done||a.checks?'继续练习':'开始练习'} ${icon('arrow')}</button></div><button class="solution-link" data-solution="${s.id}">直接看完整解析 ↗</button></article>`;}
  function notes() {
    const l=C.lessons.find(l=>l.id===ui.lesson);
    return `<div class="page-heading"><span class="eyebrow">REVIEW NOTES</span><h1>你的双语复习笔记。</h1><p>关键词保留英文；中文解释把会计动作讲清楚。</p></div>
      <div class="notes-layout"><aside class="lesson-index" aria-label="Lesson navigation">${C.lessons.map(n=>`<button class="${l.id===n.id?'selected':''}" data-lesson="${n.id}"><span>${String(n.id).padStart(2,'0')}</span><div>${n.cn}<small>${n.title}</small></div>${data.read.includes(n.id)?'✓':''}</button>`).join('')}<div class="note-index-foot">阅读后点“已复习”记录进度。<br>标记不会替代答题验收。</div></aside>
      <article class="note-paper"><div class="note-top"><span class="eyebrow">${l.id>=9?'CHAPTER '+String(l.id).padStart(2,'0')+(l.id===13?' / REVIEW':' / FINAL REVIEW'):'TOPIC '+String(l.id).padStart(2,'0')+' / UPDATED '+C.date}</span><div><button class="btn small ${data.bookmarks.includes(l.id)?'marked':''}" data-bookmark="${l.id}">${icon('star')} ${data.bookmarks.includes(l.id)?'已收藏':'收藏'}</button><button class="btn small ${data.read.includes(l.id)?'primary':''}" data-read="${l.id}">${icon('check')} ${data.read.includes(l.id)?'已复习':'标记已复习'}</button></div></div>
      <h2>${l.title}</h2><h3 class="note-cn-title">${l.cn}</h3><p class="note-deck">${l.deck}</p><div class="learning-goals">${l.goals.map(g=>`<span>${g}</span>`).join('')}</div>
      <div class="note-toc">${l.blocks.map((b,i)=>`<a href="#note-block-${i}">${String(i+1).padStart(2,'0')} ${b[1]}</a>`).join('')}</div>
      ${l.blocks.map((b,i)=>`<section class="note-block" id="note-block-${i}"><div class="note-number">0${i+1}</div><div><h4>${esc(b[0])}<span>${esc(b[1])}</span></h4><p class="note-en" lang="en">${esc(b[2])}</p><p>${esc(b[3])}</p>${b[4]?`<div class="formula-box">${esc(b[4])}</div>`:''}<div class="example"><span>SCENARIO · 场景</span><p>${esc(b[5])}</p></div></div></section>`).join('')}
      <section class="pitfalls"><span class="eyebrow">WATCH THE TRAPS</span><h3>容易混淆的地方</h3>${l.pitfalls.map(p=>`<p><span>!</span>${esc(p)}</p>`).join('')}</section>
      <h3 class="glossary-title">Keywords / 关键词</h3><div class="term-grid">${l.glossary.map(([en,cn])=>`<div><strong lang="en">${esc(en)}</strong><span>${esc(cn)}</span></div>`).join('')}</div>
      <div class="provenance"><p>${esc(l.provenance)}</p>${l.refs.map(i=>sourceLink(i)).join(' · ')}<p><button class="text-link" data-nav="sources">查看同步后的完整笔记与课件 →</button></p></div>
      ${fullNote(l)}
      <div class="note-bottom-nav">${l.id>1?`<button class="btn ghost" data-lesson="${l.id-1}">← 上一主题</button>`:'<span></span>'}${l.id<C.lessons.length?`<button class="btn primary" data-lesson="${l.id+1}">下一主题 ${icon('arrow')}</button>`:'<button class="btn primary" data-nav="drills">开始专项练习 '+icon('arrow')+'</button>'}</div></article></div>`;
  }
  const sourceLink = i => window.PUBLIC_BUILD?`<span>${esc(C.sources[i]?.[0]||'课程知识点提炼')}</span>`:`<a href="" target="_blank" rel="noopener">${esc(C.sources[i][0])} ↗</a>`;
  function quizFeature(){
    return `<section class="quiz-feature"><div><span class="eyebrow">QUIZ 03 / CHAPTER 06 + 07</span><h2>把考点，练成自己的答案。</h2><p>111 道新题 · 21 道可选简答 · 核心英文话术<br>依 HW6、HW7 的连续小问格式改编。</p></div><div class="quiz-feature-actions"><button class="btn primary" data-nav="drills">进入专项练习 ${icon('arrow')}</button><button class="btn ghost" data-nav="quiz3">打开 Quiz 3 手册</button><button class="text-link" data-nav="sources">资料同步于 ${C.date} ↗</button></div></section>`;
  }
  function drillCard(s){
    const qs=s.stages.flatMap(st=>st.questions),c=completion(s),a=attempt(s),g=L.grade(s,a.checkedAnswers);
    return `<article class="suite-card drill-card"><div class="suite-tag"><span>${s.tag}</span><span>${String(qs.length)} QUESTIONS</span></div><h3>${s.name}</h3><p class="suite-cn">${s.cn}</p><p class="suite-desc">${s.descCN}</p><div class="suite-info"><span>${s.stages.length} 组案例</span><span>${qs.filter(q=>q.type==='short').length} 道可选简答</span></div><div class="progress-track"><i style="width:${c.done/c.total*100}%"></i></div><div class="suite-foot"><span>${a.checks&&g.score!==null?'已答正确率 '+g.score+'%':c.done+' / '+c.total+' 作答项'}</span><button class="text-link" data-suite="${s.id}">${c.done||a.checks?'继续练习':'开始练习'} ${icon('arrow')}</button></div><button class="solution-link" data-solution="${s.id}">直接看逐题解析 ↗</button></article>`;
  }
  function drills(){
    return `<div class="page-heading"><span class="eyebrow">HOMEWORK-STYLE PRACTICE / CHAPTER 06 + 07</span><h1>从一组资料，走到一个判断。</h1><p>仿照老师作业的格式与难度，增加少量成本层和反推小问。金额自行计算，账户与方向用点击选择。</p></div><div class="drill-summary"><span><b>111</b> 道新题</span><span><b>53</b> Chapter 6</span><span><b>58</b> Chapter 7</span><span><b>21</b> 可选简答</span></div><div class="suite-grid">${L.drills.map(drillCard).join('')}</div><div class="info-note"><p>各小问独立核验，做到哪交到哪，可修改、多次提交；简答可留空并逐题点开答案。新题为作业风格改编，非老师原题。</p><button class="text-link" data-nav="quiz3">边练边查 Quiz 3 公式、演算和英文话术 →</button></div>`;
  }
  function caseContext(c,s){
    if(!c)return '';
    const id=s.id+'-context-'+c.id,cn=translated(id);
    return `<section class="exam-context"><div class="exam-context-head"><span class="eyebrow">CASE DATA / ${esc(c.id.toUpperCase())}</span>${toggleCN(id)}</div>${bilingual('<h3>'+esc(c.title)+'</h3>','<h3>'+esc(c.cn)+'</h3>',id)}<div class="exam-table-scroll"><table><thead><tr>${c.headers.map((h,i)=>`<th>${esc(h)}${cn?'<small>'+esc(c.headersCN[i])+'</small>':''}</th>`).join('')}</tr></thead><tbody>${c.rows.map((row,j)=>'<tr>'+row.map((cell,k)=>'<td>'+esc(cn?c.rowsCN?.[j]?.[k]??cell:cell)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>${bilingual(esc(c.note),esc(c.noteCN),id,'context-note')}<p class="context-ref">Style reference · ${esc(c.ref)} · original adaptation</p></section>`;
  }
  function topicPractice(s){
    const a=attempt(s),st=s.stages[a.stage],review=ui.mode==='solution',seen=new Set();
    return `<div class="practice-heading"><div><span class="eyebrow">CHAPTER PRACTICE / ${s.tag}</span><h1>${s.name}<span>${s.cn}</span></h1></div><div class="mode-switch" role="group" aria-label="Practice mode"><button data-mode="practice" class="${review?'':'active'}">Practice</button><button data-mode="solution" class="${review?'active':''}">Solution review</button></div></div>
      <div class="case-switch">${L.drills.map(t=>`<button data-suite="${t.id}" class="${s.id===t.id?'active':''}">${t.name}</button>`).join('')}<button class="text-link restart" data-action="restart">↻ New attempt</button></div>
      <div class="case-intro"><p>${esc(s.descCN)}<br><button class="text-link" data-nav="quiz3">Quiz 3 复习手册 / 英文话术 →</button></p><span class="pill">${review?'READ-ONLY · SOLUTIONS':'DRAFT · <b data-progress>'+completion(s).done+'/'+completion(s).total+'</b>'}</span></div>
      <div class="stage-steps topic-steps" aria-label="Topic stages">${s.stages.map((st,i)=>{const done=objectiveFields(st.questions).every(f=>L.hasAnswer(a.answers[f.key]));return `<button data-stage="${i}" class="${i===a.stage?'active':''} ${done?'complete':''}"><span>${done?'✓':String(i+1).padStart(2,'0')}</span><strong>${esc(st.title)}</strong><small>${esc(st.cn)}</small></button>`;}).join('')}</div>
      ${a.checks&&!review?resultOverview(s):''}<div class="practice-body"><div class="stage-title"><div><span class="eyebrow">CASE ${a.stage+1} / ${s.stages.length}</span><h2>${esc(st.title)}</h2></div>${toggleCN(s.id+'-stage-'+a.stage)}</div>${bilingual(esc(st.sub),esc(st.subCN),s.id+'-stage-'+a.stage,'stage-description')}
      ${st.questions.map((q,i)=>{const context=q.context&&!seen.has(q.context.id)?caseContext(q.context,s):'';if(q.context)seen.add(q.context.id);return context+question(q,i,s,review);}).join('')}</div>
      <div class="practice-bottom"><div><span data-stage-progress>${stageProgress(s)}</span><small>Blank items skipped · repeat checks anytime</small></div><div>${a.stage>0?`<button class="btn ghost" data-stage="${a.stage-1}">← Previous</button>`:''}${a.stage<s.stages.length-1?`<button class="btn ghost" data-stage="${a.stage+1}">Next case →</button>`:''}${!review?'<button class="btn primary" data-action="submit">Check answered ✓</button>':''}</div></div>`;
  }
  const handbookColumns={2:[42,58],3:[24,44,32],4:[34,22,22,22],6:[10,9,13,32,18,18]};
  const miniTable=t=>`<div class="exam-table-scroll handbook-table" data-columns="${t.headers.length}"><table><colgroup>${(handbookColumns[t.headers.length]||t.headers.map(()=>100/t.headers.length)).map(w=>`<col style="width:${w}%">`).join('')}</colgroup><thead><tr>${t.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')}</tr></thead><tbody>${t.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
  function quiz3(){
    return `<article class="handbook"><div class="handbook-cover"><span class="eyebrow">THE QUIZ 03 COMPANION / ${Q.date}</span><h1>${esc(Q.title)}</h1><p class="handbook-subtitle">${esc(Q.subtitle)}</p><p>${esc(Q.scope)}</p><div class="hero-actions"><button class="btn primary" data-nav="drills">开始专项练习 →</button><a class="btn ghost" href="Quiz3_复习手册.html" target="_blank" rel="noopener">打开独立手册 ↗</a><a class="text-link" href="Quiz3_复习手册.md" download>下载 Markdown</a></div></div>
      <div class="handbook-toc">${Q.sections.map((s,i)=>`<a href="#quiz3-${s.id}">${String(i+1).padStart(2,'0')} ${esc(s.cn)}</a>`).join('')}<a href="#quiz3-phrases">英文话术积累 →</a><a href="#quiz3-selfcheck">考前自测 →</a></div>
      <section class="handbook-section"><span class="eyebrow">75-MINUTE REVIEW ROUTE</span><h2>按这条路线复习</h2><div class="review-route">${Q.plan.map(([title,time,text])=>`<div><b>${esc(time)}</b><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('')}</div></section>
      <section class="handbook-section"><span class="eyebrow">FORMULA DESK</span><h2>公式与口径速查</h2>${miniTable({headers:['Concept','Formula','关键口径'],rows:Q.formulas})}</section>
      ${Q.sections.map((s,i)=>`<section class="handbook-section" id="quiz3-${s.id}"><span class="eyebrow">CHAPTER ${['sales','allowance','aging','receivables','bank','control'].includes(s.id)?'06':'07'} / ${String(i+1).padStart(2,'0')}</span><h2>${esc(s.title)}<small>${esc(s.cn)}</small></h2><p lang="en" class="note-en">${esc(s.core)}</p><p>${esc(s.coreCN)}</p><ol>${s.steps.map(x=>'<li>'+esc(x)+'</li>').join('')}</ol>${s.table?miniTable(s.table):''}<div class="worked-case"><span class="eyebrow">WORKED EXAMPLE / 完整演算</span><p lang="en">${esc(s.example)}</p><p>${esc(s.exampleCN)}</p></div><div class="handbook-traps">${s.traps.map(x=>'<p>! '+esc(x)+'</p>').join('')}</div><p class="context-ref">${esc(s.source)}</p></section>`).join('')}
      <section class="handbook-section"><h2>英文读题词组</h2>${miniTable({headers:['Read this','理解为'],rows:Q.reading})}</section>
      <section class="handbook-section" id="quiz3-phrases"><span class="eyebrow">SAY LESS. EXPLAIN THE CORE.</span><h2>一两句英文，把核心说清楚</h2><p>先给判断，再给原因。用 X / Y 替换时，把例句里的会计概念换成题目给的概念即可。</p><div class="phrase-bank">${Q.phrases.map(([label,template,cn,example])=>`<div><span class="eyebrow">${esc(label)}</span><p class="phrase-template" lang="en">${esc(template)}</p><p>${esc(cn)}</p><small lang="en">${esc(example)}</small></div>`).join('')}</div></section>
      <section class="handbook-section" id="quiz3-selfcheck"><h2>考前自测 · 先想一句，再点开</h2>${Q.checks.map(([q,a,cn])=>`<details class="selfcheck"><summary lang="en">${esc(q)}</summary><p lang="en">${esc(a)}</p><p>${esc(cn)}</p></details>`).join('')}</section>
      <section class="handbook-section"><h2>资料依据</h2><p>依据当前同步的 Chapter 6/7 课件、第六至第八节笔记、云盘 Quiz 3 串讲与 HW6/HW7 整理。已明确 periodic WA、360/365 天数，以及 NRV 的准确表述。练习及手册演算为原创改编，不是老师原答案。</p><button class="text-link" data-nav="sources">查看本地原资料及同步记录 →</button></section></article>`;
  }
  function markdownText(text){
    const inline=x=>esc(x).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
    const lines=text.replace(/<title>(.*?)<\/title>/g,'# $1').replace(/<\/?(?:callout|columns?|column|mention|image|attachment|table|row|cell)\b[^>]*>/g,'').split('\n');let html='',table=[];
    const flush=()=>{if(table.length){const rows=table.filter(x=>!/^[-: |]+$/.test(x)).map(x=>x.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim()));html+=`<div class="exam-table-scroll"><table>${rows.map((row,i)=>'<tr>'+row.map(x=>`<${i?'td':'th'}>${inline(x)}</${i?'td':'th'}>`).join('')+'</tr>').join('')}</table></div>`;table=[];}};
    for(const line of lines){if(/^\s*\|/.test(line)){table.push(line);continue;}flush();if(!line.trim())continue;const h=/^(#{1,6})\s+(.+)$/.exec(line);html+=h?`<h${Math.min(4,h[1].length+1)}>${inline(h[2])}</h${Math.min(4,h[1].length+1)}>`:`<p>${inline(line.replace(/^[-*]\s+/,'• '))}</p>`;}flush();return html;
  }
  function fullNote(l){
    if(window.PUBLIC_BUILD)return '';
    const names={2:'第二节课程笔记',3:'第三节课程笔记',4:'第四节课程笔记',5:'第五节课程笔记',6:'第六节课程笔记',7:'第七节课程笔记',8:'第八节课程笔记',10:'第十节课程笔记',11:'第十一节课程笔记',12:'第十二、十三节课程笔记',13:'第十二、十三节课程笔记'};
    const uploaded=names[l.id]&&window.FINAL_SOURCES.resources.find(s=>s.name.includes(names[l.id]));
    if(uploaded)return `<details class="full-source"><summary>完整课堂笔记 · 本次上传PDF <small>2026-12-28 · ${uploaded.pages}页</small></summary><div class="source-document"><pre class="final-source-text">${esc(uploaded.content)}</pre></div><a href="${esc(uploaded.offline)}" target="_blank" rel="noopener">打开原始PDF ↗</a> · <a href="${esc(uploaded.extracted)}" download>下载按页原文</a></details>`;
    const item=S.resources.find(s=>s.local==='lesson'+l.id);
    return item?`<details class="full-source"><summary>完整课堂笔记 · 最新同步版本 <small>Revision ${item.revision}</small></summary><div class="source-document">${markdownText(item.text)}</div><a href="${item.offline}" download>下载原笔记 Markdown</a></details>`:'';
  }
  function sources(){if(window.PUBLIC_BUILD)return `<div class="page-heading"><span class="eyebrow">PUBLIC STUDY EDITION</span><h1>公开版 · 知识点与原创练习</h1><p>保留知识点提炼、专题训练和模拟卷。课件PDF、教师作业原件与完整课堂笔记保存在私有项目中，公开网页不提供下载或全文。</p></div><button class="btn primary" data-nav="final">返回期末复习 →</button>`;return `<section class="final-notice"><strong>期末资料已更新到2026-12-28</strong><p>新上传的20份PDF（438页）、第十至十三节笔记及Quiz4手册，已在期末资料库导入。下面保留此前同步的课件与教师家庭作业。</p><button class="btn primary" data-final-route="sources">打开最新期末资料库 →</button></section>`+archivedSources();}
  function archivedSources(){
    const C={date:S.date};
    return `<div class="page-heading"><span class="eyebrow">SYNCED COURSE LIBRARY / ${C.date}</span><h1>最新资料，放回学习桌。</h1><p>已同步 9 份课件、10 份云文档，并收录 6 份教师家庭作业。课堂笔记可在 app 展开阅读全文，PDF 可本地打开。</p></div><p class="info-note">这是 ${C.date} 的一次同步快照。原有演算模板链接保留；未另读取模板的新版本。Chapter 9 只有课件，暂无独立第九节课堂笔记。下方云盘原串讲保留原文，本地 Quiz 3 手册另作校订。</p><div class="source-catalog">${S.resources.map(s=>`<details class="source-resource"><summary><span>${s.type==='file'?'PDF':'NOTE'}</span><strong>${esc(s.name)}</strong><small>${s.revision?'Revision '+s.revision:'课件'}</small></summary><div class="source-resource-body"><p>源更新时间：${new Date(Number(s.modified_time)*1000).toLocaleString('zh-CN')} · 同步：${C.date}</p><p><a href="${s.offline}" ${s.type==='file'?'target="_blank" rel="noopener"':'download'}>${s.type==='file'?'打开本地 PDF':'下载原文 Markdown'} ↗</a> · <a href="${s.url}" target="_blank" rel="noopener">云盘原件 ↗</a></p>${s.text?'<div class="source-document">'+markdownText(s.text)+'</div>':''}</div></details>`).join('')}</div><div class="section-heading"><h2>教师家庭作业 · 原附件</h2></div><div class="homework-links">${S.homework.map(s=>`<a href="${s.offline}" target="_blank" rel="noopener">${s.key.toUpperCase()} · PDF ↗</a>`).join('')}</div><p class="context-ref">专项题参考 HW6 E6-3/E6-10/E6-21/E6-26 与 HW7 E7-4/E7-10/E7-13/E7-19；原三套循环的调整题、T 账户等继续覆盖 HW1–4 的风格。</p>`;
  }
  function practice() {
    const s=suite(),a=attempt(s),st=s.stages[a.stage],c=completion(s),review=ui.mode==='solution';
    if(s.topic)return topicPractice(s);
    return `<div class="practice-heading"><div><span class="eyebrow">THE ACCOUNTING CYCLE / CASE 0${L.suites.indexOf(s)+1}</span><h1>${s.name}<span>${s.cn}</span></h1></div><div class="mode-switch" role="group" aria-label="Practice mode"><button class="${ui.mode==='practice'?'active':''}" data-mode="practice">Practice</button><button class="${ui.mode==='solution'?'active':''}" data-mode="solution">Solution review</button></div></div>
      <div class="case-switch">${L.suites.map(t=>`<button class="${s.id===t.id?'active':''}" data-suite="${t.id}">${t.name}</button>`).join('')}<button class="text-link restart" data-action="restart">↻ New attempt</button></div>
      <div class="case-intro"><div>${toggleCN(s.id+'-intro')}${bilingual(esc(s.desc)+' <span class="intro-note">Course-adapted practice, not an original exam. USD; ratios are not annualized. Calculate amounts and ratios to two decimals. Close directly to RE. Submit any answered items at any time; blank items are skipped. Short answers are optional and self-reviewed against a one- or two-sentence model.</span>',esc(s.descCN)+' 依据课程改编，非原试卷。金额为美元，比率不年化，计算保留两位小数；直接结转 RE。随时提交已答项，空白不扣分，提交后可继续修改。简答可留空看答案，按一两句英文参考答案和要点自评。',s.id+'-intro')}</div><div class="case-status">${review?'<span class="pill amber">READ-ONLY · FULL SOLUTIONS</span>':`<span class="pill">DRAFT · <b data-progress>${c.done}/${c.total}</b></span>`}</div></div>
      <div class="stage-steps" aria-label="Accounting cycle stages">${s.stages.map((st,i)=>{const fs=objectiveFields(st.questions),done=fs.filter(f=>L.hasAnswer(a.answers[f.key])).length;return `<button class="${i===a.stage?'active':''} ${done===fs.length?'complete':''}" data-stage="${i}"><span>${done===fs.length?'✓':String(i+1).padStart(2,'0')}</span><strong>${st.title}</strong><small>${st.cn}</small></button>`;}).join('')}</div>
      ${a.checks&&ui.mode==='practice'?resultOverview(s):''}
      <div class="practice-body"><div class="stage-title"><div><span class="eyebrow">STEP 0${a.stage+1} / 08</span><h2>${st.title}</h2></div>${toggleCN(s.id+'-stage-'+a.stage)}</div>${bilingual(esc(st.sub),esc(st.subCN),s.id+'-stage-'+a.stage,'stage-description')}
      ${a.stage===0?openingTable(s):''}${a.stage===3?controlTable(s.unadjusted,'Control: unadjusted balances','控制数据：调整前余额',s.id+'-control-unadj')+taxControl(s):''}${a.stage===5?controlTable(s.adjusted,'Control: adjusted balances','控制数据：调整后余额',s.id+'-control-adj'):''}
      ${a.stage===2?`<div class="table-legend">ACCOUNT ${translated(s.id+'-stage-'+a.stage)?'/ 账户':''}<span>AUTO AMOUNT ${translated(s.id+'-stage-'+a.stage)?'/ 自动金额':''}</span><span>PLACE THE BALANCE ${translated(s.id+'-stage-'+a.stage)?'/ 借贷侧':''}</span></div>`:''}
      ${a.stage===4&&!review?mappingDock(s):''}
      ${st.questions.map((q,i)=>question(q,i,s,review)).join('')}
      ${a.stage===4?financialPreview(s,review):''}${a.stage===5&&(review||a.checks)?controlTable(s.closed,'Post-closing trial balance · reference','结账后试算平衡 · 参考',s.id+'-closed'):''}
      </div><div class="practice-bottom"><div><span data-stage-progress>${stageProgress(s)}</span><small>${review?'Review mode · saved answers are preserved':'Blank items skipped · edit and submit again anytime'}</small></div><div>${a.stage>0?`<button class="btn ghost" data-stage="${a.stage-1}">← Previous</button>`:''}${a.stage<7?`<button class="btn ghost" data-stage="${a.stage+1}">Next step ${icon('arrow')}</button>`:''}${!review?'<button class="btn primary" data-action="submit">Check answered ✓</button>':''}</div></div>
      ${!review?'<div class="submit-shortcut"><button class="text-link" data-action="submit">Submit answered items →</button><span>Across all steps · repeat anytime · blank short answers reveal models.</span></div>':''}`;
  }
  function stageProgress(s){const a=attempt(s),fs=objectiveFields(s.stages[a.stage].questions);return `${fs.filter(f=>L.hasAnswer(a.answers[f.key])).length} / ${fs.length} objective items · shorts optional`;}
  function openingTable(s){return Object.keys(s.begin).length?controlTable(s.begin,'Opening balances · Dr positive / Cr negative','期初余额 · 借正贷负',s.id+'-opening',true):`<div class="info-note">${toggleCN(s.id+'-opening')}${bilingual('New company: all opening balances are zero. Record events first; period-end adjustments come in Step 4.','新设企业：期初余额全为零。先记录交易，在第四阶段做期末调整。',s.id+'-opening')}</div>`;}
  function controlTable(l,en,cn,id,open=false) {
    const entries=Object.entries(l).filter(([,v])=>Math.abs(v)>0.001),dr=L.round(entries.reduce((v,[,n])=>v+(n>0?n:0),0)),cr=L.round(entries.reduce((v,[,n])=>v+(n<0?-n:0),0));
    return `<details class="control-table" ${open?'open':''}><summary>${esc(en)} <span>${esc(cn)}</span></summary><div class="control-inner">${toggleCN(id)}<table><thead><tr><th>Account ${translated(id)?'/ 账户':''}</th><th>Debit ${translated(id)?'/ 借方':''}</th><th>Credit ${translated(id)?'/ 贷方':''}</th></tr></thead><tbody>${entries.map(([a,v])=>`<tr><td>${esc(L.accounts[a][0])}<small class="table-cn" ${translated(id)?'':'hidden'}>${esc(L.accounts[a][1])}</small></td><td>${v>0?L.money(v):'—'}</td><td>${v<0?L.money(-v):'—'}</td></tr>`).join('')}<tr class="total"><td>Total</td><td>${L.money(dr)}</td><td>${L.money(cr)}</td></tr></tbody></table></div></details>`;
  }
  function taxControl(s) {
    const before = L.post(s.unadjusted,s.adjustments.filter(q=>q.id!=='a-tax')),f=L.statements(before,s.begin),id=s.id+'-tax-control';
    return `<div class="info-note">${toggleCN(id)}${bilingual(`Independent tax control: pretax income ${L.money(f.ni)} (net sales ${L.money(f.sales)} less pretax expenses ${L.money(f.expenses)}). Use this to avoid cascading penalties.`,`独立所得税控制数据：税前利润 ${L.money(f.ni)}（净销售 ${L.money(f.sales)} 减税前费用 ${L.money(f.expenses)}），用于避免连锁扣分。`,id)}</div>`;
  }
  function mark(q,s){if(referenceView())return '';const fs=L.grade(s,attempt(s).checkedAnswers).details.filter(f=>f.q.id===q.id&&f.answered);return fs.length?`<span class="question-mark ${fs.every(f=>f.ok)?'correct':'incorrect'}">${fs.filter(f=>f.ok).length}/${fs.length} ${fs.every(f=>f.ok)?'✓':'to review'}</span>`:'';}
  function accountSearch(s,key,label,id) {
    const selected=attempt(s).answers[key]||'',cn=translated(id),name=L.accounts[selected];
    const value=name?name[0]+(cn?' / '+name[1]:''):'',listId='accounts-'+key.replace(/\./g,'-');
    return `<div class="account-search" data-account-search="${esc(key)}" data-account-cn="${cn}">
      <input class="account-search-input" data-account-input="${esc(key)}" role="combobox" aria-label="${esc(label)}" aria-autocomplete="list" aria-expanded="false" aria-controls="${listId}" autocomplete="off" spellcheck="false" placeholder="${cn?'搜索或选择账户…':'Search or choose account…'}" value="${esc(value)}">
      <button class="account-clear" data-account-clear="${esc(key)}" aria-label="Clear selected account" ${selected?'':'hidden'} tabindex="-1">×</button>
      <button class="account-toggle" data-account-toggle="${esc(key)}" aria-label="Show account choices" tabindex="-1">⌄</button>
      <div class="account-menu" id="${listId}" role="listbox" aria-label="Account choices" hidden></div>
      <span class="sr-only" data-account-status aria-live="polite"></span>
    </div>`;
  }
  const accountAliases={ar:['AR','A/R'],ada:['ADA'],ap:['AP','A/P'],re:['RE'],dep:['A/D'],note:['NP'],stock:['CS'],revenue:['Sales Revenue','Service Revenue']};
  const accountText=v=>String(v).normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
  function accountChoices(query) {
    const all=L.orderedAccounts(suite());
    const term=accountText(query);if(!term)return all;
    const exact=all.filter(a=>[...L.accounts[a].slice(0,2),...(accountAliases[a]||[])].some(t=>accountText(t)===term));
    return exact.length?exact:all.filter(a=>[...L.accounts[a].slice(0,2),...(accountAliases[a]||[])].some(t=>accountText(t).includes(term)));
  }
  function accountDisplay(box) {
    const a=L.accounts[attempt(suite()).answers[box.dataset.accountSearch]];
    return a?a[0]+(box.dataset.accountCn==='true'?' / '+a[1]:''):'';
  }
  function closeAccountSearch(box) {
    const input=box.querySelector('input'),menu=box.querySelector('.account-menu');
    menu.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');
    input.value=accountDisplay(box);box.classList.remove('is-open','opens-up');
    box.querySelector('.account-clear').hidden=!attempt(suite()).answers[box.dataset.accountSearch];
  }
  function activeAccount(box,index) {
    const items=[...box.querySelectorAll('[data-account-choice]')];if(!items.length)return;
    const i=Math.max(0,Math.min(items.length-1,index));box.dataset.activeAccount=String(i);
    items.forEach((el,n)=>el.classList.toggle('active',n===i));
    box.querySelector('input').setAttribute('aria-activedescendant',items[i].id);
    const menu=box.querySelector('.account-menu'),item=items[i];
    if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop;
    else if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight;
  }
  function openAccountSearch(box,query='') {
    if(referenceView())return;
    document.querySelectorAll('.account-search.is-open').forEach(other=>{if(other!==box)closeAccountSearch(other);});
    const input=box.querySelector('input'),menu=box.querySelector('.account-menu'),key=box.dataset.accountSearch,selected=attempt(suite()).answers[key],choices=accountChoices(query);
    const cn=box.dataset.accountCn==='true'||/[\u3400-\u9fff]/.test(query);
    menu.innerHTML=choices.length?choices.map((a,i)=>`<button type="button" role="option" id="${menu.id}-${i}" data-account-choice="${esc(a)}" aria-selected="${selected===a}" tabindex="-1"><span>${esc(L.accounts[a][0])}${cn?`<small>${esc(L.accounts[a][1])}</small>`:''}</span>${selected===a?'<span class="account-check">✓</span>':''}</button>`).join(''):`<div class="account-empty">No matching accounts.${cn?'<small>未找到匹配账户，请换一个关键词。</small>':''}</div>`;
    menu.hidden=false;box.classList.add('is-open');input.setAttribute('aria-expanded','true');
    const rect=box.getBoundingClientRect(),footer=$('.practice-bottom'),bottom=footer?Math.min(innerHeight,footer.getBoundingClientRect().top):innerHeight;
    const below=bottom-rect.bottom-12,above=rect.top-12,up=below<150&&above>below;
    box.classList.toggle('opens-up',up);menu.style.maxHeight=Math.max(100,Math.min(260,up?above:below))+'px';
    box.querySelector('[data-account-status]').textContent=choices.length+' matching accounts';
    if(choices.length)activeAccount(box,query?0:Math.max(0,choices.indexOf(selected)));
    else input.removeAttribute('aria-activedescendant');
  }
  function chooseAccount(box,value) {
    updateAnswer(box.dataset.accountSearch,value);closeAccountSearch(box);
  }
  function favoriteButton(q,s,compact=false) {
    const key=s.id+':'+q.id,saved=data.favorites.includes(key);
    return `<button class="question-save ${saved?'is-saved':''} ${compact?'compact-save':''}" data-favorite="${esc(key)}" aria-pressed="${saved}" aria-label="${saved?'Unsave question / 取消收藏':'Save question / 收藏此题'}" title="${saved?'取消收藏':'收藏此题'}">${icon('star')}${compact?'':`<span>${saved?'Saved':'Save'}</span>`}</button>`;
  }
  function amountText(q,s,lineIndex,review) {
    const amount=L.entryAmount(q,attempt(s).answers,lineIndex,review);
    return amount===null?`<span class="amount-pending">${translated(s.id+'-'+q.id)?'填写调整额':'Enter amount'}</span>`:L.money(amount);
  }
  function tEnding(q,s,review) {
    const id=s.id+'-'+q.id,cn=translated(id);
    const balance=review?L.tAccount(s,q.account).balance:q.options[Number(attempt(s).answers[q.id]??-1)]?.balance;
    const chosen=attempt(s).answers[q.id];
    const active=chosen!==undefined&&chosen!==''?balance:review?balance:null;
    const cell=side=>`<div class="t-balance-cell ${active?.side===side?'has-balance':''}">${active?.side===side?`<span>${side.toUpperCase()}</span><strong>${L.money(active.amount)}</strong>`:''}</div>`;
    return `<div class="t-ending ${review?'reference':active?'chosen':'pending'}" data-t-ending="${q.id}">
      <div class="t-ending-label">${review?'Ending balance':active?'Your ending balance':'Ending balance'}${cn?' / '+(review?'期末净余额':active?'你选择的期末余额':'期末净余额'):''}</div>
      ${!active?`<p class="t-balance-pending">Choose an answer below${cn?' / 在下方选择答案':''}</p>`:active.side==='zero'?`<p class="t-zero"><strong>${L.money(active.amount)}</strong><span>Zero balance · no Dr / Cr${cn?' / 零余额，不分借贷':''}</span></p>`:`<div class="t-balance-grid">${cell('dr')}${cell('cr')}</div>`}
    </div>`;
  }
  function tAccountView(q,s,review) {
    const t=L.tAccount(s,q.account),id=s.id+'-'+q.id,cn=translated(id),name=L.accounts[q.account];
    const text=(en,zh)=>`${esc(en)}${cn?`<small lang="zh-CN">${esc(zh)}</small>`:''}`;
    const sideColumn=side=>{
      const postings=t.postings.filter(p=>p.side===side),opening=(side==='dr'&&t.opening>0)||(side==='cr'&&t.opening<0);
      return `<div class="t-side ${side}" data-t-side="${side}">
        <div class="t-opening-row"><span>${text('Beginning','期初余额')}</span><strong data-t-opening="${side}">${opening?L.money(Math.abs(t.opening)):'—'}</strong></div>
        <div class="t-postings">${postings.length?postings.map(p=>`<div class="t-posting" data-t-entry="${p.entry}"><button class="t-post-ref" data-ledger-post="${p.entry}" data-ledger-suite="${s.id}" title="${esc(cn?p.cn:p.en)}" aria-label="View journal entry ${p.ref}${cn?' / 查看对应分录':''}">${p.ref}</button><span>${L.money(p.amount)}</span></div>`).join(''):`<p class="t-no-postings">${text('No postings','本期无发生额')}</p>`}</div>
        <div class="t-period-total"><span>${text('Period total','本期发生额')}</span><strong data-t-total="${side}">${L.money(side==='dr'?t.debits:t.credits)}</strong></div>
      </div>`;
    };
    return `<section class="t-account" data-t-account="${q.account}" aria-label="${esc(name[0])} T-account">
      ${t.opening===0?`<p class="t-opening-zero">Beginning balance ${L.money(0)}${cn?' / 期初余额为零':''}</p>`:''}
      <h3 class="t-account-name">${text(name[0],name[1])}</h3>
      <div class="t-side-headings"><strong>${text('Debit · Dr','借方 · 左侧')}</strong><strong>${text('Credit · Cr','贷方 · 右侧')}</strong></div>
      <div class="t-account-body">${sideColumn('dr')}${sideColumn('cr')}</div>
      ${tEnding(q,s,review)}
    </section>`;
  }
  function answerText(f,value,cn=false) {
    if(!L.hasAnswer(value))return cn?'未作答':'No answer';
    if(f.kind==='account'){const a=L.accounts[value];return a?a[0]+(cn?' / '+a[1]:''):value;}
    if(f.kind==='side')return value.toUpperCase();
    if(f.kind==='map')return L.categories.find(c=>c[0]===value)?.[1]||value;
    if(f.kind==='number'){
      const n=L.parseNumber(value);
      return n===null?value:(f.q.unit==='USD'||f.q.inputAmount||f.q.inputLines?L.money(n):n.toFixed(2)+' '+f.q.unit);
    }
    if(f.kind==='short')return value;
    return f.q.options?.[Number(value)]?.en||value;
  }
  function checkedFeedback(q,s) {
    const a=attempt(s);if(referenceView()||!a.checks||q.type==='short')return '';
    const fs=L.grade(s,a.checkedAnswers).details.filter(f=>f.q.id===q.id&&f.answered);
    if(!fs.length)return '';
    const cn=translated(s.id+'-'+q.id),dirty=L.fields(q).some(f=>(a.answers[f.key]||'')!==(a.checkedDraft[f.key]||''));
    return `<section class="checked-feedback"><div class="checked-feedback-head">${mark(q,s)}<span>${cn?'上次提交':'Last check'} · #${a.checks}</span>${dirty?'<b class="pending-check">Edited · submit to recheck</b>':''}</div>
      <dl>${fs.map(f=>`<div class="${f.ok?'correct':'incorrect'}"><dt>${f.kind==='account'||f.kind==='side'?'Line '+(f.line+1)+' · ':''}${f.kind==='number'?'Amount / value':f.kind==='account'?'Account':f.kind==='side'?'Dr / Cr':'Answer'} ${f.ok?'✓':'×'}</dt><dd>${esc(answerText(f,f.answer,cn))}${!f.ok?`<span> → ${esc(answerText(f,f.correct,cn))}</span>`:''}</dd></div>`).join('')}</dl>
      ${q.type==='entry'?`<details class="checked-entry"><summary>Correct entry · 标准分录</summary>${q.lines.map(l=>`<p><span>${esc(L.accounts[l.account][0])}</span><b>${l.side.toUpperCase()} ${L.money(l.amount)}</b></p>`).join('')}</details>`:''}${reason(q,s,s.id+'-'+q.id)}</section>`;
  }
  function shortModel(q,s) {
    const a=attempt(s),id=s.id+'-'+q.id;
    const shown=referenceView()||!ui.hiddenModels.includes(id)&&(a.checks||a.revealed.includes(q.id));
    if(!shown)return `<button class="text-link reveal-short" data-reveal="${q.id}">View model answer · optional ↗</button>`;
    return `<section class="short-model"><span class="eyebrow">MODEL ANSWER · SELF REVIEW</span>${bilingual(esc(q.model),esc(q.modelCN),id)}<p class="short-points">Key points: ${q.points.map(esc).join(' · ')}</p>${q.phrase?`<div class="phrase-inline"><span class="eyebrow">REUSABLE PHRASE / 可复用话术</span><p lang="en">${esc(q.phrase)}</p><p lang="zh-CN">${esc(q.phraseCN)}</p></div>`:''}${!referenceView()?`<div class="short-rating" role="group" aria-label="Self review"><button data-short-rating="${q.id}" data-rating="understood" class="${a.shortRatings[q.id]==='understood'?'selected':''}">Understood ✓</button><button data-short-rating="${q.id}" data-rating="review" class="${a.shortRatings[q.id]==='review'?'selected':''}">Needs review ↻</button><button class="text-link" data-reveal="${q.id}">Hide answer ↑</button></div><p class="micro-note">Self-review only; wording is not automatically graded.${translated(id)?' / 根据要点自评，不按措辞自动判分。':''}</p>`:''}</section>`;
  }
  function question(q,i,s,review) {
    return questionBody(q,i,s,review).replace(/<\/article>$/,checkedFeedback(q,s)+'</article>');
  }
  function questionBody(q,i,s,review) {
    const id=s.id+'-'+q.id, a=attempt(s),solution=referenceView();
    const title=()=>`<div class="question-head"><span class="q-number">${String(i+1).padStart(2,'0')}</span><div class="question-actions">${favoriteButton(q,s)}${toggleCN(id)}${review?mark(q,s):''}</div></div>${bilingual(esc(q.en),esc(q.cn),id,'question-prompt')}`;
    const label = () => '';
    if(q.type==='short')return `<article class="question short-question" id="q-${q.id}">${title()}<p class="micro-note">SHORT ANSWER · 1–2 English sentences · optional</p>${review?'':`<textarea data-field="${q.id}" aria-label="${q.id} short answer" rows="3" maxlength="4000" placeholder="Write a brief explanation, or leave blank to view the model…">${esc(a.answers[q.id]||'')}</textarea>`}${shortModel(q,s)}</article>`;
    if(q.type==='number')return `<article class="question number-question" id="q-${q.id}">${title()}${review?`<p class="numeric-reference">${esc(answerText(L.fields(q)[0],q.correct))}</p>`:numericInput(q.id,a.answers[q.id],q.unit,id)}${review?reason(q,s,id):''}</article>`;
    if(q.id.startsWith('ledger-')&&q.account)return `<article class="question ledger-question" id="q-${q.id}">${title()}${tAccountView(q,s,review)}
      <div class="t-answer-heading">CHOOSE THE ENDING BALANCE${translated(id)?' / 选择期末净余额':''}</div>${options(q.options,q.id,q.correct,s,review,id)}
      <p class="micro-note">Left = Debit. Right = Credit. The ending balance is the net amount.${translated(id)?' / 左借右贷；期末余额取净额，不将两边发生额相加。':''}</p>
      ${review?reason(q,s,id):''}</article>`;
    if(q.type==='entry') {
      return `<article class="question entry-question" id="q-${q.id}">${title()}
      ${q.inputAmount&&!review?`<div class="adjustment-input"><span class="eyebrow">CALCULATE THE ADJUSTMENT AMOUNT</span>${numericInput(q.id+'.amount',a.answers[q.id+'.amount'],'USD',id)}<p class="micro-note">The amount you enter fills both lines; choose accounts and Dr / Cr below.</p></div>`:''}
      <div class="entry-table"><div class="entry-table-head"><span>Account ${translated(id)?'/ 账户':''}</span><span>Dr / Cr ${translated(id)?'/ 借 / 贷':''}</span><span>Amount ${translated(id)?'/ 金额':''}<small>${q.inputAmount||q.inputLines?'YOUR VALUE':'GIVEN'}</small></span></div>
      ${q.lines.map((l,j)=>{const ak=q.id+'.'+j+'.account',sk=q.id+'.'+j+'.side';return `<div class="entry-row"><div class="account-cell">${review?`<div class="answer-account">${esc(L.accounts[l.account][0])}<small class="table-cn" ${translated(id)?'':'hidden'}>${esc(L.accounts[l.account][1])}</small>${!solution&&a.answers[ak]!==l.account?`<div class="your-wrong">Your answer: ${esc(L.accounts[a.answers[ak]]?.[0] || '—')}</div>`:''}</div>`:accountSearch(s,ak,`${q.id} line ${j+1} account`,id)}${label(ak,l.account)}</div><div class="direction-cell">${review?`<span class="side-badge ${l.side}">${l.side.toUpperCase()}</span>${!solution&&a.answers[sk]!==l.side?`<small class="your-wrong">${a.answers[sk]?.toUpperCase()||'—'}</small>`:''}`:sideButtons(sk,a.answers[sk])}${label(sk,l.side)}</div><div class="auto-amount" data-entry-amount="${q.id}" data-entry-line="${j}" aria-live="polite">${q.inputLines&&!review?numericInput(q.id+'.'+j+'.amount',a.answers[q.id+'.'+j+'.amount'],'USD',id):amountText(q,s,j,review)}</div></div>`;}).join('')}</div>
      ${q.id.endsWith('-recovery')?`<p class="micro-note">Lines 1–2: reinstatement · Lines 3–4: collection ${translated(id)?' · 第 1–2 行恢复，第 3–4 行收款':''}</p>`:`<p class="micro-note">Line order may be reversed if account, side and amount stay paired. ${q.inputLines?'Calculate and enter each line amount. ':''}${translated(id)?' · 账户、方向与金额需配对；各行金额自行填写。':''}</p>`}
      ${review?reason(q,s,id):''}</article>`;
    }
    if(q.type==='side')return `<article class="question compact-question" id="q-${q.id}"><div class="balance-account"><div class="compact-actions">${favoriteButton(q,s,true)}${toggleCN(id)}</div>${bilingual(esc(q.en),esc(q.cn),id)}</div><div class="auto-amount">${L.money(q.amount)}</div><div>${review?`<span class="side-badge ${q.correct}">${q.correct.toUpperCase()}</span>${mark(q,s)}`:sideButtons(q.id,a.answers[q.id])}</div>${review?reason(q,s,id):''}</article>`;
    if(q.type==='map') return `<article class="question compact-question map-question" id="q-${q.id}" draggable="${!review}" data-drag="${q.id}"><div class="balance-account"><div class="compact-actions">${favoriteButton(q,s,true)}${toggleCN(id)}</div>${!review?'<span class="drag-grip" aria-hidden="true">⠿</span>':''}${bilingual(esc(q.en),esc(q.cn),id)}</div><div class="auto-amount">${L.money(Math.abs(q.amount))} <small>${q.amount>0?'Dr':'Cr'}</small></div><div>${review?`<strong class="category-answer">${L.categories.find(c=>c[0]===q.correct)[1]}</strong>${mark(q,s)}`:`<select data-field="${q.id}" aria-label="Classify ${esc(q.en)}"><option value="">Place in a section…</option>${L.categories.map(([v,en,cn])=>`<option value="${v}" ${a.answers[q.id]===v?'selected':''}>${esc(en)}${translated(id)?' / '+esc(cn):''}</option>`).join('')}</select>`}</div>${review?reason(q,s,id):''}</article>`;
    return `<article class="question" id="q-${q.id}">${title()}${options(q.options,q.id,q.correct,s,review,id)}${review?reason(q,s,id):''}</article>`;
  }
  function numericInput(key,value,unit,id) {
    const cn=translated(id),hint=unit==='%'?'For 12.34%, enter 12.34.':'Round to two decimal places.';
    return `<label class="numeric-input"><span class="sr-only">${esc(key)} numeric answer</span><input type="text" inputmode="decimal" autocomplete="off" maxlength="80" data-field="${key}" aria-label="${esc(key)} numeric answer" placeholder="Your answer" value="${esc(value||'')}"><span class="numeric-unit">${esc(unit)}</span></label><p class="numeric-hint">${hint}${cn?' / '+(unit==='%'?'12.34% 填 12.34。':'保留两位小数。'):''}</p>`;
  }
  function sideButtons(key,value){return `<div class="side-options" role="group" aria-label="${esc(key)} debit or credit">${['dr','cr'].map(v=>`<button data-field="${key}" data-value="${v}" class="${v===value?'selected':''}" aria-pressed="${v===value}">${v.toUpperCase()}</button>`).join('')}</div>`;}
  function options(opts,key,correct,s,review,id,cls='') {
    const answer=attempt(s).answers[key],solution=referenceView();
    return `<div class="answer-options ${cls}">${opts.map((o,i)=>`<button ${review?'disabled':''} class="option ${review?(String(i)===correct?'right':!solution&&String(i)===answer?'wrong':''):String(i)===answer?'selected':''}" data-field="${key}" data-value="${i}" aria-pressed="${String(i)===(solution?correct:answer)}"><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${esc(o.en)}<small class="option-cn translation" ${translated(id)?'':'hidden'}>${esc(o.cn)}</small></span>${review&&String(i)===correct?'<span class="answer-check">✓</span>':''}</button>`).join('')}</div>`;
  }
  function reason(q,s,id){return `<div class="reason"><span class="eyebrow">WHY IT WORKS / 解析</span><p lang="en">${esc(q.why)}</p><p class="translation" ${translated(id)?'':'hidden'}>${esc(q.whyCN)}</p></div>`;}
  function mappingDock(s) {
    const id=s.id+'-dock';
    return `<div class="mapping-dock"><div>${toggleCN(id)}<span class="eyebrow">DRAG ACCOUNTS HERE · OR USE EACH ROW’S MENU</span></div><div class="drop-zones">${L.categories.map(([v,en,cn])=>`<div tabindex="0" class="drop-zone" data-drop="${v}" aria-label="Drop account in ${esc(en)}"><strong>${esc(en)}</strong><span class="translation" ${translated(id)?'':'hidden'}>${esc(cn)}</span><small>${s.stages[4].questions.filter(q=>q.type==='map'&&attempt(s).answers[q.id]===v).length} accounts</small></div>`).join('')}</div></div>`;
  }
  function financialPreview(s,review) {
    const l={};
    for(const q of s.stages[4].questions.filter(q=>q.type==='map')) {const category=review?q.correct:attempt(s).answers[q.id];if(category)l[category]=L.round((l[category]||0)+q.amount);}
    const sales=-(l.revenue||0),exp=l.expense||0,ni=L.round(sales-exp),re=L.round(-(s.begin.re||0)+ni-(l.dividend||0)),asset=l.asset||0,liab=-(l.liability||0),equity=L.round(-(l.equity||0)+ni-(l.dividend||0)),id=s.id+'-preview';
    const t=(en,cn)=>esc(en)+(translated(id)?`<small class="statement-cn">${esc(cn)}</small>`:'');
    return `<section class="financial-preview"><div class="preview-header"><div><span class="eyebrow">${review?'REFERENCE STATEMENTS':'YOUR STATEMENT WORKSPACE'}</span><h3>${review?'The full financial picture':'Place accounts. Watch the totals form.'}</h3></div>${toggleCN(id)}</div>${bilingual(review?'Calculated from the canonical adjusted balances.':'Drag account cards into the sections below, or use each row’s select menu. Totals follow your choices; they are not a correctness check.',
      review?'按标准调整后余额汇总的参考报表。':'可拖动账户到下面栏目，也可直接用每行下拉框。合计仅按你的分类变化，不表示答案正确。',id)}
      <div class="statements-grid"><div class="statement"><h4>${t('Income Statement','利润表')}</h4><p><span>${t('Net sales','净销售额')}</span><b data-preview="sales">${L.money(sales)}</b></p><p><span>${t('Expenses (incl. tax)','费用（含税）')}</span><b data-preview="expenses">${L.money(exp)}</b></p><p class="total"><span>${t('Net income','净利润')}</span><b data-preview="ni">${L.money(ni)}</b></p></div><div class="statement"><h4>${t('Retained Earnings','留存收益变动')}</h4><p><span>${t('Beginning RE','期初留存收益')}</span><b>${L.money(-(s.begin.re||0))}</b></p><p><span>${t('Add: net income','加：净利润')}</span><b data-preview="ni">${L.money(ni)}</b></p><p><span>${t('Less: dividends','减：股利')}</span><b data-preview="div">${L.money(l.dividend||0)}</b></p><p class="total"><span>${t('Ending RE','期末留存收益')}</span><b data-preview="re">${L.money(re)}</b></p></div><div class="statement"><h4>${t('Balance Sheet','资产负债表')}</h4><p><span>${t('Assets, net','资产净额')}</span><b data-preview="assets">${L.money(asset)}</b></p><p><span>${t('Liabilities','负债')}</span><b data-preview="liabilities">${L.money(liab)}</b></p><p><span>${t('Equity, after NI/dividends','权益（含净利与股利）')}</span><b data-preview="equity">${L.money(equity)}</b></p><p class="total"><span>${t('L + E','负债 + 权益')}</span><b data-preview="le">${L.money(liab+equity)}</b></p></div></div>
      <div class="cash-statement">${cashFlows(s,review,id)}</div></section>`;
  }
  function cashFlows(s,review,id){
    const t=(en,cn)=>esc(en)+(translated(id)?`<small class="statement-cn">${esc(cn)}</small>`:'');
    if(!review&&!attempt(s).checks)return `<p class="micro-note">Cash flow reference appears after a check or in Solution review. Equipment purchases are investing; shares, notes and dividends are financing. ${translated(id)?' · 核验后或解析模式显示参考现金流量表；买设备为投资，发股借款和分红为融资。':''}</p>`;
    let cf={operating:0,investing:0,financing:0};
    for(const e of s.events){const cash=e.lines.filter(l=>l.account==='cash').reduce((v,l)=>v+(l.side==='dr'?l.amount:-l.amount),0);const category=e.lines.some(l=>l.account==='equipment')?'investing':e.lines.some(l=>['stock','note','dividends'].includes(l.account))?'financing':'operating';cf[category]=L.round(cf[category]+cash);}
    return `<h4>${t('Statement of Cash Flows · direct cash bridge','现金流量表 · 直接现金勾稽')}</h4><div class="cash-grid"><span>${t('Beginning cash','期初现金')}<b>${L.money(s.begin.cash||0)}</b></span><span>${t('Operating','经营现金流')}<b>${L.money(cf.operating)}</b></span><span>${t('Investing','投资现金流')}<b>${L.money(cf.investing)}</b></span><span>${t('Financing','融资现金流')}<b>${L.money(cf.financing)}</b></span><span>${t('Ending cash','期末现金')}<b>${L.money(s.closed.cash)}</b></span></div><p class="micro-note">Only case transactions enter this bridge. Independent Chapter 6 supplement cases do not change the company ledger. ${translated(id)?' · 仅汇总本公司交易，第六章独立补充题不进入公司账本。':''}</p>`;
  }
  function resultOverview(s){const a=attempt(s),g=L.grade(s,a.checkedAnswers),dirty=L.allFields(s).some(f=>(a.answers[f.key]||'')!==(a.checkedDraft[f.key]||''));return `<section class="results-banner"><div class="result-score">${g.score===null?'—':g.score}<span>${g.score===null?'':'%'}</span></div><div><span class="eyebrow">LAST CHECK #${a.checks}</span><h3>${g.good} / ${g.answered} answered items correct</h3><p>${g.blank} blank objective items skipped. Short answers are self-reviewed.</p><p class="pending-check" data-check-dirty ${dirty?'':'hidden'}>Draft edited · submit again to update results.</p></div><div class="stage-results">${g.stages.map((g,i)=>`<button data-stage="${i}"><span>${g.title}</span><b>${g.answered?g.good+'/'+g.answered:'—'}</b></button>`).join('')}</div></section>`;}
  function mistakes(){
    const groups=sessions.filter(s=>attempt(s).checks||Object.values(attempt(s).shortRatings).includes('review')).map(s=>({s,wrong:s.stages.flatMap((st,i)=>st.questions.filter(q=>q.type==='short'?attempt(s).shortRatings[q.id]==='review':L.fields(q).some(f=>L.hasAnswer(attempt(s).checkedAnswers[f.key])&&!L.isCorrect(f,attempt(s).checkedAnswers[f.key]))).map(q=>({q,stage:i})))}));
    const favorites=sessions.map(s=>({s,saved:s.stages.flatMap((st,stage)=>st.questions.filter(q=>data.favorites.includes(s.id+':'+q.id)).map(q=>({q,stage})))})).filter(g=>g.saved.length);
    const wrongCount=groups.reduce((n,g)=>n+g.wrong.length,0),savedCount=data.favorites.length;
    const tabs=`<div class="library-tabs" role="tablist" aria-label="错题本分类"><button role="tab" aria-selected="${ui.libraryTab==='errors'}" data-library-tab="errors" class="${ui.libraryTab==='errors'?'active':''}">错题 <span>${wrongCount}</span></button><button role="tab" aria-selected="${ui.libraryTab==='favorites'}" data-library-tab="favorites" class="${ui.libraryTab==='favorites'?'active':''}">收藏 <span>${savedCount}</span></button></div>`;
    const savedView=favorites.length?favorites.map(({s,saved})=>`<section class="mistake-group"><div class="section-heading"><h2>${s.name}</h2><span>${saved.length} 道收藏</span></div>${saved.map(({q,stage})=>`<div class="saved-row"><button class="saved-open" data-saved-suite="${s.id}" data-saved-stage="${stage}" data-saved-q="${q.id}"><div>${esc(q.en)}<small>${esc(q.cn)}</small></div><span>${s.stages[stage].title} · 查看解析 ↗</span></button>${favoriteButton(q,s,true)}</div>`).join('')}</section>`).join(''):`<div class="empty-state">${icon('star')}<h2>收藏想再看的题目</h2><p>快速练习中点击星标即可收藏，未提交的题目也可以保存。</p><button class="btn primary" data-nav="practice">进入练习 ${icon('arrow')}</button></div>`;
    const errorView=groups.length?groups.map(({s,wrong})=>`<section class="mistake-group"><div class="section-heading"><h2>${s.name}</h2><span>${wrong.length} 道待回顾</span></div>${wrong.length?wrong.map(({q,stage})=>`<button class="mistake-row" data-error-suite="${s.id}" data-error-stage="${stage}" data-error-q="${q.id}"><span class="error-dot"></span><div>${esc(q.en)}<small>${esc(q.cn)}</small></div><span>${s.stages[stage].title} ↗</span></button>`).join(''):'<div class="empty-success">✓ 这套题当前没有错题。下一套换个业务情境再验证。</div>'}</section>`).join(''):`<div class="empty-state">${icon('mistakes')}<h2>错题会在提交后生成</h2><p>你可以先直接读解析，或完成一套练习检验自己。</p><button class="btn primary" data-nav="practice">进入练习 ${icon('arrow')}</button></div>`;
    return `<div class="page-heading"><span class="eyebrow">CLOSE THE LOOP</span><h1>把没想明白的，再过一遍。</h1><p>错题按上次已提交的作答更新，空白题不计入；简答自评 Needs review 也会收录。收藏随时可存。</p></div>${tabs}<div role="tabpanel">${ui.libraryTab==='favorites'?savedView:errorView}</div>`;
  }
  function questionDetail() {
    const d=ui.detail,s=sessions.find(s=>s.id===d?.suite),stage=s?.stages[d?.stage],index=stage?.questions.findIndex(q=>q.id===d.q),q=stage?.questions[index];
    if(!q)return `<div class="empty-state"><h2>题目未找到</h2><button class="btn primary" data-action="return-library">返回错题本</button></div>`;
    const a=attempt(s),id=s.id+'-'+q.id,cn=translated(id),checked=L.fields(q).filter(f=>L.hasAnswer(a.checkedAnswers[f.key])),wrong=checked.filter(f=>f.kind!=='short'&&!L.isCorrect(f,a.checkedAnswers[f.key]));
    const detailAnswerText=f=>answerText(f,a.checkedAnswers[f.key],cn);
    const fieldLabel=f=>f.kind==='account'||f.kind==='side'?`Line ${f.line+1} · ${f.kind==='account'?'Account':'Dr / Cr'}${cn?' / 第 '+(f.line+1)+' 行 · '+(f.kind==='account'?'账户':'借贷方向'):''}`:f.kind==='calc'?(cn?'Calculation rule / 计算规则':'Calculation rule'):(cn?'Answer / 作答':'Answer');
    const feedback=q.type==='short'?`<section class="detail-feedback"><h2>Your answer · 你的作答</h2><p>${esc(a.checkedAnswers[q.id]||a.answers[q.id]||'No answer · 未作答')}</p><p>Self review: ${a.shortRatings[q.id]||'Unrated'}</p></section>`:checked.length?wrong.length?`<section class="detail-feedback"><h2>Last checked answer · 上次错误作答</h2><dl>${wrong.map(f=>`<div><dt>${esc(fieldLabel(f))}</dt><dd>${esc(detailAnswerText(f))}</dd></div>`).join('')}</dl></section>`:`<p class="detail-correct">✓ Your checked items are correct. ${cn?' / 已核验项目正确。':''}</p>`:'';
    return `<section class="question-detail">
      <button class="btn detail-back" data-action="return-library"><span aria-hidden="true">←</span> 返回错题本${d.tab==='favorites'?' · 收藏':''}</button>
      <div class="page-heading detail-heading"><span class="eyebrow">${d.tab==='favorites'?'SAVED QUESTION':'ERROR REVIEW'}</span><h1 tabindex="-1">题目详情</h1><p>${esc(s.name)} · ${esc(stage.title)}<span>${esc(s.cn)} · ${esc(stage.cn)} · 第 ${index+1} 题</span></p></div>
      ${feedback}<h2 class="detail-answer-heading">Question & solution · 题目与标准解析</h2>
      ${caseContext(q.context,s)}${question(q,index,s,true)}
      <div class="detail-bottom"><button class="btn ghost" data-action="return-library">← 返回错题本${d.tab==='favorites'?' · 收藏':''}</button></div>
    </section>`;
  }
  function glossary(){
    const P=window.LANGUAGE_PHRASES,phrases=ui.glossaryTab==='phrases',query=phrases?ui.phraseQuery:ui.query,q=query.trim().toLowerCase();
    const terms=C.lessons.flatMap(l=>l.glossary.map(([en,cn])=>({en,cn,l:l.id}))),filtered=terms.filter(t=>(ui.filter==='all'||String(t.l)===ui.filter)&&(!q||(t.en+' '+t.cn).toLowerCase().includes(q)));
    const selected=P.items.filter(p=>(ui.phraseFilter==='all'||p.group===ui.phraseFilter)&&(!q||[p.en,p.cn,p.example,p.exampleCN,p.hint,...P.categories.find(c=>c[0]===p.group)].join(' ').toLowerCase().includes(q)));
    const controls=phrases?`<select id="phrase-filter" aria-label="Filter sentence patterns by purpose"><option value="all">所有表达用途</option>${P.categories.map(([id,cn,en])=>`<option value="${id}" ${ui.phraseFilter===id?'selected':''}>${esc(cn)} · ${esc(en)}</option>`).join('')}</select>`:`<select id="term-filter" aria-label="Filter by lesson"><option value="all">所有课程</option>${C.lessons.map(l=>`<option value="${l.id}" ${ui.filter===String(l.id)?'selected':''}>${l.id===9?'Chapter 9':'Lesson '+l.id} · ${l.cn}</option>`).join('')}</select>`;
    const results=phrases?`<p class="muted">${selected.length} / ${P.items.length} sentence patterns · 英文模板 + 中文释义 + 作业例句</p><div class="sentence-list">${selected.map(p=>`<article class="sentence-card"><div class="sentence-meta"><span>${String(P.items.indexOf(p)+1).padStart(2,'0')}</span><span>${esc(P.categories.find(c=>c[0]===p.group)[1])}</span></div><h2 lang="en">${esc(p.en)}</h2><p class="sentence-cn">${esc(p.cn)}</p><div class="sentence-example"><span class="eyebrow">EXAMPLE / 作业中的用法</span><p lang="en">${esc(p.example)}</p><p lang="zh-CN">${esc(p.exampleCN)}</p></div><p class="sentence-hint"><span>用法</span>${esc(p.hint)}</p></article>`).join('')}</div>${!selected.length?'<div class="empty-state">未找到匹配句型，可换个关键词或表达用途。</div>':''}`:`<p class="muted">${filtered.length} terms</p><div class="glossary-list">${filtered.map(t=>`<button data-lesson="${t.l}"><strong lang="en">${esc(t.en)}</strong><span>${esc(t.cn)}</span><small>${t.l===9?'CHAPTER 09':'LESSON 0'+t.l} ↗</small></button>`).join('')}</div>${!filtered.length?'<div class="empty-state">未找到匹配术语，换一个关键词试试。</div>':''}`;
    return `<div class="page-heading"><span class="eyebrow">WORDS & SENTENCES FOR CLEAR ANSWERS</span><h1>认准词，也把思路说清楚。</h1><p>会计术语与通用英文句型，中英对照学习；句型可用于作业中的简短解释。</p></div><div class="library-tabs glossary-tabs" role="tablist" aria-label="词库内容"><button role="tab" data-glossary-tab="terms" aria-selected="${!phrases}" class="${phrases?'':'active'}">会计术语 <span>${terms.length}</span></button><button role="tab" data-glossary-tab="phrases" aria-selected="${phrases}" class="${phrases?'active':''}">主观题句型 <span>${P.items.length}</span></button></div>${phrases?`<div class="sentence-intro"><p>把方括号换成题目里的信息。先给判断，再用一句原因或限制解释清楚；也可以用于非会计问题。</p><div class="calculation-words">${P.calculationWords.map(([en,cn])=>`<span><b lang="en">${esc(en)}</b> ${esc(cn)}</span>`).join('')}</div></div>`:''}<div class="glossary-controls"><label class="search-box"><span>⌕</span><input id="term-search" type="search" value="${esc(query)}" placeholder="${phrases?'Search patterns / 搜索句型、中文或例句':'Search terms / 搜索术语'}" aria-label="${phrases?'Search bilingual sentence patterns':'Search bilingual terms'}"></label>${controls}</div><div id="term-results" role="tabpanel">${results}</div>`;
  }
  function render(){ $('#app').innerHTML=shell();$('#main-content').innerHTML=({final:()=>window.FinalStudy.render(),home,notes,practice,drills,quiz3,sources,mistakes,detail:questionDetail,glossary}[ui.view])();document.documentElement.lang=ui.view==='practice'?'en':'zh-CN'; }
  function updateAnswer(key,val) {
    const s=suite(),a=attempt(s);if(referenceView())return;
    if(a.answers[key]===val)return;
    a.answers[key]=val;save();
    document.querySelectorAll(`[data-field="${key}"]`).forEach(el=>{if(el.tagName==='BUTTON'){el.classList.toggle('selected',el.dataset.value===val);el.setAttribute('aria-pressed',el.dataset.value===val);}else el.value=val;});
    if(key.endsWith('.amount')){
      const q=s.stages.flatMap(st=>st.questions).find(q=>q.id===key.slice(0,-7));
      if(q)document.querySelectorAll(`[data-entry-amount="${q.id}"]`).forEach(el=>el.innerHTML=amountText(q,s,Number(el.dataset.entryLine),false));
    }
    const q=L.allFields(s).find(f=>f.key===key)?.q,card=q?$('#q-'+q.id):null;
    if(card){
      card.querySelector('.checked-feedback')?.remove();
      card.insertAdjacentHTML('beforeend',checkedFeedback(q,s));
      if(q.type==='short'){
        delete a.shortRatings[q.id];save();
        card.querySelectorAll('[data-short-rating]').forEach(el=>el.classList.remove('selected'));
      }
    }
    const dirty=$('[data-check-dirty]');if(dirty)dirty.hidden=!L.allFields(s).some(f=>(a.answers[f.key]||'')!==(a.checkedDraft[f.key]||''));
    if(key.startsWith('ledger-')){
      const q=s.stages[1].questions.find(q=>q.id===key),ending=$(`[data-t-ending="${key}"]`);
      if(q&&ending){const tmp=document.createElement('div');tmp.innerHTML=tEnding(q,s,false);ending.replaceWith(tmp.firstElementChild);}
    }
    const c=completion(s);document.querySelectorAll('[data-progress]').forEach(el=>el.textContent=c.done+'/'+c.total);
    if($('[data-stage-progress]'))$('[data-stage-progress]').textContent=stageProgress(s);
    const steps=$('.stage-steps');
    if(steps) s.stages.forEach((st,i)=>{const fs=objectiveFields(st.questions),done=fs.every(f=>L.hasAnswer(a.answers[f.key])),el=steps.querySelector(`[data-stage="${i}"]`);el.classList.toggle('complete',done);el.querySelector('span').textContent=done?'✓':String(i+1).padStart(2,'0');});
    if(key.startsWith('map-')){
      const preview=$('.financial-preview'),tmp=document.createElement('div');tmp.innerHTML=financialPreview(s,false);preview.replaceWith(tmp.firstElementChild);
      document.querySelectorAll('.mapping-dock [data-drop]').forEach(zone=>{zone.querySelector('small').textContent=s.stages[4].questions.filter(q=>q.type==='map'&&a.answers[q.id]===zone.dataset.drop).length+' accounts';});
      $('.drop-zone[data-drop="'+val+'"]')?.classList.add('just-placed');
    }
  }
  function submit(){
    const s=suite(),a=attempt(s);if(referenceView())return;
    const y=scrollY;data.attempts[s.id]=L.checkAttempt(s,a);const g=L.grade(s,data.attempts[s.id].checkedAnswers);
    if(g.score!==null)data.history.push({id:s.id,score:g.score,answered:g.answered,total:g.total,date:new Date().toISOString()});
    data.history=data.history.slice(-50);save();render();window.scrollTo({top:y,behavior:'instant'});
    toast(g.score===null?'未答客观题，已展开简答参考答案':`已核验 ${g.answered} 项：${g.good} 项正确；可继续作答和提交`);
  }
  document.addEventListener('click',e=>{
    const box=e.target.closest('.account-search');
    if(!box)document.querySelectorAll('.account-search.is-open').forEach(closeAccountSearch);
    if(e.target.closest('[data-account-choice]')){chooseAccount(box,e.target.closest('[data-account-choice]').dataset.accountChoice);return;}
    if(e.target.closest('[data-account-clear]')){chooseAccount(box,'');box.querySelector('input').focus();openAccountSearch(box);return;}
    if(e.target.closest('[data-account-toggle]')){if(box.classList.contains('is-open'))closeAccountSearch(box);else{box.querySelector('input').focus();openAccountSearch(box);}return;}
    if(e.target.matches('[data-account-input]')){if(!box.classList.contains('is-open'))openAccountSearch(box);return;}
    const el=e.target.closest('button, [data-drop]');if(!el)return;
    if(el.dataset.reveal){const a=attempt(suite()),id=suite().id+'-'+el.dataset.reveal,shown=!ui.hiddenModels.includes(id)&&(a.checks||a.revealed.includes(el.dataset.reveal));ui.hiddenModels=shown?[...new Set([...ui.hiddenModels,id])]:ui.hiddenModels.filter(x=>x!==id);a.revealed=shown?a.revealed.filter(x=>x!==el.dataset.reveal):[...new Set([...a.revealed,el.dataset.reveal])];save();const y=scrollY;render();window.scrollTo(0,y);return;}
    if(el.dataset.shortRating){attempt(suite()).shortRatings[el.dataset.shortRating]=el.dataset.rating;save();document.querySelectorAll(`[data-short-rating="${el.dataset.shortRating}"]`).forEach(button=>button.classList.toggle('selected',button.dataset.rating===el.dataset.rating));return;}
    if(el.dataset.favorite){
      const key=el.dataset.favorite;data.favorites=data.favorites.includes(key)?data.favorites.filter(v=>v!==key):[...data.favorites,key];save();
      if(ui.view==='mistakes')render();else document.querySelectorAll(`[data-favorite="${key}"]`).forEach(button=>{
        const saved=data.favorites.includes(key);button.classList.toggle('is-saved',saved);button.setAttribute('aria-pressed',String(saved));button.setAttribute('aria-label',saved?'Unsave question / 取消收藏':'Save question / 收藏此题');button.title=saved?'取消收藏':'收藏此题';
        if(button.querySelector('span'))button.querySelector('span').textContent=saved?'Saved':'Save';
      });return;
    }
    if(el.dataset.libraryTab){ui.libraryTab=el.dataset.libraryTab;render();return;}
    if(el.dataset.glossaryTab){ui.glossaryTab=el.dataset.glossaryTab;render();return;}
    if(el.dataset.savedSuite){openQuestionDetail(el.dataset.savedSuite,Number(el.dataset.savedStage),el.dataset.savedQ,`[data-saved-suite="${el.dataset.savedSuite}"][data-saved-q="${el.dataset.savedQ}"]`);return;}
    if(el.dataset.nav){if($('#modal').open)$('#modal').close();if(el.dataset.nav==='mistakes'&&ui.view==='detail')returnToLibrary();else nav(el.dataset.nav);return;}
    if(el.dataset.lesson){nav('notes',{lesson:Number(el.dataset.lesson)});return;}
    if(el.dataset.suite){nav('practice',{suite:el.dataset.suite,mode:'practice'});return;}
    if(el.dataset.solution){nav('practice',{suite:el.dataset.solution,mode:'solution'});return;}
    if(el.dataset.mode){ui.mode=el.dataset.mode;render();return;}
    if(el.dataset.stage!==undefined){attempt(suite()).stage=Number(el.dataset.stage);save();render();window.scrollTo({top:0,behavior:'instant'});return;}
    if(el.dataset.cn){
      const id=el.dataset.cn;data.translations[id]=!translated(id);save();
      const scroll=window.scrollY;render();window.scrollTo({top:scroll,behavior:'instant'});return;
    }
    if(el.dataset.field){updateAnswer(el.dataset.field,el.dataset.value);return;}
    if(el.dataset.read){const n=Number(el.dataset.read);data.read=data.read.includes(n)?data.read.filter(v=>v!==n):[...data.read,n];save();const y=scrollY;render();window.scrollTo(0,y);return;}
    if(el.dataset.bookmark){const n=Number(el.dataset.bookmark);data.bookmarks=data.bookmarks.includes(n)?data.bookmarks.filter(v=>v!==n):[...data.bookmarks,n];save();render();return;}
    if(el.dataset.errorSuite){openQuestionDetail(el.dataset.errorSuite,Number(el.dataset.errorStage),el.dataset.errorQ,`[data-error-suite="${el.dataset.errorSuite}"][data-error-q="${el.dataset.errorQ}"]`);return;}
    if(el.dataset.goBlank!==undefined){$('#modal').close();attempt(suite()).stage=Number(el.dataset.goBlank);render();$('#q-'+el.dataset.blankQ)?.scrollIntoView({block:'center'});return;}
    const action=el.dataset.action;
    if(action==='return-library'){returnToLibrary();return;}
    if(el.dataset.ledgerPost){
      const s=L.suites.find(s=>s.id===el.dataset.ledgerSuite),index=s?.events.findIndex(q=>q.id===el.dataset.ledgerPost),q=s?.events[index];
      if(q){const cn=translated(el.closest('.ledger-question')?.querySelector('[data-cn]')?.dataset.cn);
        dialog(`<span class="eyebrow">J${String(index+1).padStart(2,'0')} / JOURNAL REFERENCE</span><h2>${esc(s.name)}</h2><p lang="en">${esc(q.en)}</p>${cn?`<p lang="zh-CN">${esc(q.cn)}</p>`:''}
          <div class="t-journal-reference"><table><thead><tr><th>Account${cn?' / 账户':''}</th><th>Debit${cn?' / 借方':''}</th><th>Credit${cn?' / 贷方':''}</th></tr></thead><tbody>${q.lines.map(l=>`<tr><td>${esc(L.accounts[l.account][0])}${cn?`<small>${esc(L.accounts[l.account][1])}</small>`:''}</td><td>${l.side==='dr'?L.money(l.amount):'—'}</td><td>${l.side==='cr'?L.money(l.amount):'—'}</td></tr>`).join('')}</tbody></table></div>
          <div class="dialog-actions"><button class="btn primary" data-action="close-modal">返回 T 形账户</button></div>`);}
      return;
    }
    if(action==='submit')submit();
    if(action==='close-modal')$('#modal').close();
    if(action==='restart')dialog(`<span class="eyebrow">A FRESH PASS</span><h2>开始新一轮练习？</h2><p>这套题当前答案将重置。已提交成绩会保留在导出的历史记录中，其余套题不受影响。</p><div class="dialog-actions"><button class="btn ghost" data-action="close-modal">取消</button><button class="btn primary" data-action="confirm-restart">开始新一轮</button></div>`);
    if(action==='confirm-restart'){data.attempts[suite().id]=emptyAttempt();ui.mode='practice';save();$('#modal').close();render();toast('新一轮练习已开始');}
    if(action==='sources'&&window.PUBLIC_BUILD){dialog(`<span class="eyebrow">PUBLIC STUDY EDITION</span><h2>公开版使用说明</h2><p>公开版包含知识点提炼与原创题库，不包含课件PDF、教师作业原件或完整课堂笔记。完整学习资料保留在私有仓库中。</p><p>学习进度保存在当前浏览器，可导出及导入JSON备份。在线地址与本地localhost地址分别保存进度，可通过备份迁移。</p><div class="dialog-actions"><button class="btn primary" data-action="close-modal">继续学习</button></div>`);return;}
    if(action==='sources')dialog(`<span class="eyebrow">PROVENANCE & GUIDE</span><h2>期末资料与使用说明</h2><p>${C.date}已导入20份上传PDF，共438页，含最新第十至十三节笔记及Quiz4。此前9份课件、10份云文档和6份教师作业继续保留。原文与PDF均可在本地打开。</p><p>期末复习包含11个串联专题、2套100分模拟卷，每卷30单选、20判断、6道八小问综合题、4简答；可选150或120分钟。新题均为原创练习，配分不是正式考试配分。最新课堂笔记期末范围为Chapter1–12，Chapter13用于复习。</p><p>专题训练可随时核验，未答跳过；整卷提交时未答计0，客观项自动核验，简答按3要点自行评分，提交前不展示答案。原三套会计循环和Chapter6/7的111道专项题继续可练。</p><p>进度保存在当前浏览器和地址，可导出备份原练习与期末答卷。固定使用localhost:8765；上传的新资料不会自动加入，需另行导入。课程US GAAP现金流分类、360/365天数及计价体系在题内明确。</p><div class="dialog-actions"><button class="btn ghost" data-action="close-modal">关闭</button><button class="btn primary" data-final-route="sources">最新期末资料库 →</button><button class="btn ghost" data-nav="sources">此前课件与作业 →</button></div>`);
    if(action==='export'){const blob=new Blob([JSON.stringify({version:1,...data,finalReview:window.FinalStudy.exportState()},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='ledger-lab-progress-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('原练习、期末答卷与历史成绩已导出');}
    if(action==='import'){const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.addEventListener('change',async()=>{try{const raw=JSON.parse(await inp.files[0].text());if(raw.version!==1||!raw.attempts)throw Error('invalid');const incoming=sanitize(raw);dialog('<h2>导入备份进度？</h2><p>导入将替换笔记标记、原练习答案与成绩；备份含期末进度时也恢复期末答卷。旧版备份不改变当前期末进度。</p><div class="dialog-actions"><button class="btn ghost" data-action="close-modal">取消</button><button class="btn primary" id="confirm-import">导入备份</button></div>');$('#confirm-import').onclick=()=>{data=incoming;if(raw.finalReview)window.FinalStudy.importState(raw.finalReview);save();$('#modal').close();render();toast('备份已恢复');};}catch(_){toast('备份无效，请选择本应用导出的 JSON 文件。');}});inp.click();}
  });
  document.addEventListener('change',e=>{if(e.target.dataset.field)updateAnswer(e.target.dataset.field,e.target.value);if(e.target.id==='term-filter'){ui.filter=e.target.value;render();}if(e.target.id==='phrase-filter'){ui.phraseFilter=e.target.value;render();}});
  document.addEventListener('input',e=>{if(e.target.dataset.field){updateAnswer(e.target.dataset.field,e.target.value);return;}if(e.target.matches('[data-account-input]')){if(!e.isComposing)openAccountSearch(e.target.closest('.account-search'),e.target.value);return;}if(e.target.id==='term-search'){if(ui.glossaryTab==='phrases')ui.phraseQuery=e.target.value;else ui.query=e.target.value;const tmp=document.createElement('div');tmp.innerHTML=glossary();$('#term-results').replaceWith(tmp.querySelector('#term-results'));}});
  document.addEventListener('compositionend',e=>{if(e.target.matches('[data-account-input]'))openAccountSearch(e.target.closest('.account-search'),e.target.value);});
  document.addEventListener('focusin',e=>{if(e.target.matches('[data-account-input]')){const rect=e.target.getBoundingClientRect(),footer=$('.practice-bottom'),limit=footer?Math.min(innerHeight,footer.getBoundingClientRect().top):innerHeight;if(rect.bottom>limit||rect.top<0)e.target.scrollIntoView({block:'center',behavior:'instant'});openAccountSearch(e.target.closest('.account-search'));e.target.select();}});
  document.addEventListener('focusout',e=>{const box=e.target.closest('.account-search');if(box&&!box.contains(e.relatedTarget))closeAccountSearch(box);});
  document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-account-choice]'))e.preventDefault();});
  document.addEventListener('keydown',e=>{
    if(!e.target.matches('[data-account-input]')||e.isComposing||e.keyCode===229)return;
    const box=e.target.closest('.account-search'),open=box.classList.contains('is-open'),items=box.querySelectorAll('[data-account-choice]');
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();if(!open)openAccountSearch(box);
      else activeAccount(box,Number(box.dataset.activeAccount||0)+(e.key==='ArrowDown'?1:-1));
    }else if(e.key==='Enter'&&open){
      e.preventDefault();const item=items[Number(box.dataset.activeAccount||0)];if(item)chooseAccount(box,item.dataset.accountChoice);
    }else if(e.key==='Escape'&&open){e.preventDefault();closeAccountSearch(box);}
  });
  let dragged;
  document.addEventListener('dragstart',e=>{const card=e.target.closest('[data-drag]');if(card&&!referenceView()){dragged=card.dataset.drag;e.dataTransfer.setData('text/plain',dragged);e.dataTransfer.effectAllowed='move';card.classList.add('dragging');}});
  document.addEventListener('dragend',()=>{document.querySelectorAll('.dragging,.drag-over').forEach(el=>el.classList.remove('dragging','drag-over'));dragged=null;});
  document.addEventListener('dragover',e=>{const zone=e.target.closest('[data-drop]');if(zone&&dragged){e.preventDefault();zone.classList.add('drag-over');}});
  document.addEventListener('dragleave',e=>e.target.closest('[data-drop]')?.classList.remove('drag-over'));
  document.addEventListener('drop',e=>{const zone=e.target.closest('[data-drop]');if(zone&&dragged){e.preventDefault();updateAnswer(dragged,zone.dataset.drop);toast('Account placed · 账户已归类');}});
  $('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const b=$('#modal').getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('#modal').close();}});
  window.FinalStudy.attach({enter:()=>{if($('#modal').open)$('#modal').close();nav('final');},paint:render,toast,active:()=>ui.view==='final'});
  render();
  if(!storageOK)toast('本地存储不可用，关闭前请导出进度。');
})();
