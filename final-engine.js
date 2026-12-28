/* Pure grading helpers shared by timed papers and topic practice. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.FINAL_ENGINE=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function parse(value){
    if(typeof value==='number')return Number.isFinite(value)?value:null;
    let s=String(value??'').trim().replace(/^\$/,'').replace(/%$/,'').trim();
    if(!/^[+-]?(?:\d+(?:\.\d*)?|\d{1,3}(?:,\d{3})+(?:\.\d*)?|\.\d+)$/.test(s))return null;
    const n=Number(s.replace(/,/g,''));return Number.isFinite(n)?n:null;
  }
  const present=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
  function fields(q){
    if(q.type==='short')return [];
    if(q.type==='case')return q.parts.map(p=>({...p,key:q.id+'.'+p.id,kind:p.type==='number'?'number':'choice'}));
    return [{key:q.id,kind:'choice',answer:q.answer,points:q.points}];
  }
  function correct(field,value){return field.kind==='number'?parse(value)!==null&&Math.abs(parse(value)-field.answer)<=0.02:String(value)===String(field.answer);}
  function grade(questions,answers={},ratings={},skipBlank=false){
    const items=questions.flatMap(q=>fields(q).map(f=>({...f,q,answered:present(answers[f.key]),value:answers[f.key],ok:present(answers[f.key])&&correct(f,answers[f.key])}))),included=skipBlank?items.filter(f=>f.answered):items;
    const earned=included.filter(f=>f.ok).reduce((s,f)=>s+f.points,0),possible=included.reduce((s,f)=>s+f.points,0),allPossible=items.reduce((s,f)=>s+f.points,0);
    const short=questions.filter(q=>q.type==='short').map(q=>({q,rated:ratings[q.id]?.confirmed===true,points:ratings[q.id]?.confirmed===true?new Set((ratings[q.id].criteria||[]).filter(i=>Number.isInteger(i)&&i>=0&&i<q.criteria.length)).size:0}));
    return {items,earned,possible,allPossible,answered:items.filter(f=>f.answered).length,total:items.length,correct:items.filter(f=>f.ok).length,accuracy:items.some(f=>f.answered)?Math.round(items.filter(f=>f.ok).length/items.filter(f=>f.answered).length*100):null,subjective:short.reduce((s,x)=>s+x.points,0),pending:short.filter(x=>!x.rated).reduce((s,x)=>s+x.q.points,0),short,score:earned+short.reduce((s,x)=>s+x.points,0)};
  }
  function remaining(attempt,now=Date.now()){return Math.max(0,(attempt.minutes||150)*60-(attempt.elapsed||0)-(attempt.runningSince?Math.floor((now-attempt.runningSince)/1000):0));}
  return {parse,present,fields,correct,grade,remaining};
});
