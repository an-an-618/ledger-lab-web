(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LAB = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const accounts = {
    cash: ['Cash', '现金', 'asset'], ar: ['Accounts Receivable', '应收账款', 'asset'],
    supplies: ['Supplies', '耗材', 'asset'], insurance: ['Prepaid Insurance', '预付保险', 'asset'],
    rent: ['Prepaid Rent', '预付租金', 'asset'], equipment: ['Equipment', '设备', 'asset'],
    ada: ['Allowance for Doubtful Accounts', '坏账准备', 'contra'],
    dep: ['Accumulated Depreciation', '累计折旧', 'contra'],
    ap: ['Accounts Payable', '应付账款', 'liability'], note: ['Notes Payable', '应付借款', 'liability'],
    wagesp: ['Wages Payable', '应付工资', 'liability'], interestp: ['Interest Payable', '应付利息', 'liability'],
    taxp: ['Income Tax Payable', '应付所得税', 'liability'], unearned: ['Unearned Revenue', '预收收入', 'liability'],
    stock: ['Common Stock', '普通股股本', 'equity'], re: ['Retained Earnings', '留存收益', 'equity'],
    revenue: ['Sales / Service Revenue', '销售 / 服务收入', 'revenue'],
    returns: ['Sales Returns and Allowances', '销售退货与折让', 'contraRevenue'],
    discount: ['Sales Discounts', '销售折扣', 'contraRevenue'],
    card: ['Credit Card Discounts', '信用卡折扣', 'contraRevenue'],
    wages: ['Wages Expense', '工资费用', 'expense'], utilities: ['Utilities Expense', '水电费用', 'expense'],
    ad: ['Advertising Expense', '广告费用', 'expense'], suppliese: ['Supplies Expense', '耗材费用', 'expense'],
    insurancee: ['Insurance Expense', '保险费用', 'expense'], rente: ['Rent Expense', '租金费用', 'expense'],
    depe: ['Depreciation Expense', '折旧费用', 'expense'], intereste: ['Interest Expense', '利息费用', 'expense'],
    bade: ['Bad Debt Expense', '坏账费用', 'expense'], taxe: ['Income Tax Expense', '所得税费用', 'expense'],
    banke: ['Bank Service Charge Expense', '银行手续费', 'expense'], dividends: ['Dividends', '股利', 'dividend']
  };
  // Assets (contra assets adjacent), liabilities, equity/distributions, revenue, expenses.
  const accountOrder = ['cash','ar','ada','supplies','insurance','rent','equipment','dep',
    'ap','wagesp','interestp','taxp','unearned','note','stock','re','dividends',
    'revenue','returns','discount','card','wages','utilities','ad','suppliese','insurancee',
    'rente','depe','intereste','bade','banke','taxe'];
  const orderedAccounts = s => accountOrder.filter(a => s.usedAccounts.includes(a) || ['ada','banke'].includes(a));
  const money = n => new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 2}).format(n);
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const line = (account, side, amount) => ({account, side, amount: round(amount)});
  const entry = (id, en, cn, lines, why, whyCN, calc) => ({id, type: 'entry', en, cn, lines, why, whyCN, calc});
  const pair = (id, en, cn, dr, cr, amount, why, whyCN, calc) => entry(id, en, cn, [line(dr, 'dr', amount), line(cr, 'cr', amount)], why, whyCN, calc);
  const option = (en, cn) => ({en, cn});
  const mc = (id, en, cn, opts, correct, why, whyCN) => ({id, type: 'mc', en, cn, options: opts.map(o => Array.isArray(o) ? option(...o) : option(o, o)), correct: String(correct), why, whyCN});
  const calc = (opts, correct, why, whyCN, values) => ({
    options: opts.map((o,i) => ({...(Array.isArray(o) ? option(...o) : option(o,o)), value:round(values[i])})),
    correct:String(correct), why, whyCN
  });
  function entryAmount(q, answers, lineIndex=0, reference=false) {
    if (q.inputLines && !reference) return parseNumber(answers[q.id+'.'+lineIndex+'.amount']);
    if (q.inputAmount && !reference) return parseNumber(answers[q.id+'.amount']);
    if (!q.calc || reference) return q.lines[lineIndex].amount;
    const selected=answers[q.id+'.calc'];
    if (selected===undefined || selected==='') return null;
    const value=q.calc.options[Number(selected)]?.value;
    return Number.isFinite(value) ? value : null;
  }
  function post(begin, entries) {
    const ledger = {...begin};
    for (const e of entries) for (const l of e.lines) ledger[l.account] = round((ledger[l.account] || 0) + (l.side === 'dr' ? l.amount : -l.amount));
    return ledger;
  }
  function tAccount(s, account) {
    const postings=s.events.flatMap((event,index)=>event.lines.filter(l=>l.account===account).map(l=>({
      entry:event.id,ref:'J'+String(index+1).padStart(2,'0'),side:l.side,amount:l.amount,en:event.en,cn:event.cn
    })));
    const opening=s.begin[account]||0;
    const debits=round(postings.filter(p=>p.side==='dr').reduce((sum,p)=>sum+p.amount,0));
    const credits=round(postings.filter(p=>p.side==='cr').reduce((sum,p)=>sum+p.amount,0));
    const ending=round(opening+debits-credits);
    return {account,opening,postings,debits,credits,ending,balance:{amount:Math.abs(ending),side:ending>0?'dr':ending<0?'cr':'zero'}};
  }
  const totalOf = (ledger, types) => round(Object.entries(ledger).reduce((s, [a, v]) => s + (types.includes(accounts[a][2]) ? v : 0), 0));
  function statements(l, begin) {
    const sales = round(-totalOf(l, ['revenue']) - totalOf(l, ['contraRevenue']));
    const expenses = totalOf(l, ['expense']);
    const ni = round(sales - expenses);
    const endRE = round(-(begin.re || 0) + ni - (l.dividends || 0));
    const assets = totalOf(l, ['asset', 'contra']);
    const liabilities = -totalOf(l, ['liability']);
    const equity = round(-totalOf(l, ['equity']) + ni - (l.dividends || 0));
    const currentAssets = round(assets - (l.equipment || 0) - (l.dep || 0));
    const currentLiabilities = round(liabilities + (l.note || 0));
    const beginAssets = totalOf(begin, ['asset', 'contra']);
    return {sales, expenses, ni, endRE, assets, liabilities, equity, currentAssets, currentLiabilities, beginAssets, avgAssets: round((beginAssets + assets) / 2)};
  }
  function closing(l) {
    const r = Object.entries(l).filter(([a, v]) => accounts[a][2] === 'revenue' && v);
    const ex = Object.entries(l).filter(([a, v]) => ['expense', 'contraRevenue'].includes(accounts[a][2]) && v);
    const out = [];
    if (r.length) out.push(entry('close-r', 'Close the gross revenue account directly to Retained Earnings.', '将总收入直接结转留存收益。',
      [...r.map(([a, v]) => line(a, 'dr', -v)), line('re', 'cr', -r.reduce((s, [, v]) => s + v, 0))],
      'Debit revenue to remove its credit balance; credit Retained Earnings.', '收入原为贷方余额，用借方清零，贷记留存收益。'));
    if (ex.length) out.push(entry('close-e', 'Close all expenses and contra revenues directly to Retained Earnings.', '将所有费用与收入抵减账户直接结转留存收益。',
      [line('re', 'dr', ex.reduce((s, [, v]) => s + v, 0)), ...ex.map(([a, v]) => line(a, 'cr', v))],
      'Credit every debit-balance expense and contra revenue to zero; debit Retained Earnings for their total.', '费用和收入抵减账户通常借余，逐一贷记清零，合计借记留存收益。'));
    if (l.dividends) out.push(pair('close-d', 'Close Dividends directly to Retained Earnings.', '结清股利账户。', 're', 'dividends', l.dividends,
      'Dividends are distributions, not expenses. Closing reduces Retained Earnings but does not change cash.', '股利属于分配，结转减少留存收益，不影响净利润或现金。'));
    return out;
  }
  function makeSuite(id, name, cn, tag, desc, descCN, begin, events, adjustments, extras, taxRate) {
    const unadjusted = post(begin, events);
    const beforeTax = post(unadjusted, adjustments);
    const pretax = statements(beforeTax, begin).ni;
    const tax = round(Math.max(0, pretax) * taxRate);
    adjustments.push(pair('a-tax', `Accrue income tax at ${taxRate * 100}% of positive pretax income. Assume book pretax income equals taxable income.`,
      `按正税前利润的 ${taxRate * 100}% 计提所得税；假设会计税前利润等于应税利润。`, 'taxe', 'taxp', tax,
      `Pretax income is ${money(pretax)}; tax = ${money(pretax)} × ${taxRate * 100}% = ${money(tax)}.`,
      `税前利润 ${money(pretax)}，所得税 = 税前利润 × ${taxRate * 100}%；记费用和应付税款。`,
      calc([['Pretax income × tax rate', '税前利润 × 税率'], ['Gross sales × tax rate', '总销售额 × 税率'], ['Ending cash × tax rate', '期末现金 × 税率']], 0, 'Tax is based on the stated taxable income, not revenue or cash.', '根据题设所得额计税。',
        [Math.max(0,pretax)*taxRate, -(beforeTax.revenue||0)*taxRate, (beforeTax.cash||0)*taxRate])));
    const adjusted = post(unadjusted, adjustments);
    const financials = statements(adjusted, begin);
    const close = closing(adjusted);
    const closed = post(adjusted, close);
    const usedAccounts = [...new Set(['re', ...Object.keys(begin), ...events.flatMap(e => e.lines.map(l => l.account)), ...adjustments.flatMap(e => e.lines.map(l => l.account))])];
    const ledgerQs = ['cash', 'ar', 'ap', 're'].filter(a => usedAccounts.includes(a)).map(a => {
      const b = unadjusted[a] || 0;
      const debits = round(events.reduce((s, e) => s + e.lines.filter(l => l.account === a && l.side === 'dr').reduce((v, l) => v + l.amount, 0), 0));
      const credits = round(events.reduce((s, e) => s + e.lines.filter(l => l.account === a && l.side === 'cr').reduce((v, l) => v + l.amount, 0), 0));
      const val = `${money(Math.abs(b))} ${b < 0 ? 'Cr' : b > 0 ? 'Dr' : '(zero)'}`;
      const q=mc('ledger-' + a, `Read the ${accounts[a][0]} T-account. Journal amounts are posted below; choose the ending balance.`,
        `查看 ${accounts[a][1]} 的 T 形账户。分录金额已逐笔过入下方，选择期末净余额。`,
        [val, `Add all magnitudes: ${money(round(Math.abs(begin[a] || 0) + debits + credits))} Dr`, `Reverse the side: ${money(Math.abs(b))} ${b < 0 ? 'Dr' : 'Cr'}`, `Use credit activity only: ${money(credits)} Cr`], 0,
        `Opening + debits − credits = ${money(b)} (Dr positive / Cr negative). The net ending balance is ${val}; a zero balance has no debit or credit side.`,
        `期初有符号余额 + 借方发生额 − 贷方发生额 = ${money(b)}；净余额为 ${val}。期末净余额只列一侧，零余额不分借贷。`);
      const balances=[
        {amount:Math.abs(b),side:b>0?'dr':b<0?'cr':'zero'},
        {amount:round(Math.abs(begin[a]||0)+debits+credits),side:'dr'},
        {amount:Math.abs(b),side:b<0?'dr':'cr'},
        {amount:credits,side:'cr'}
      ];
      q.options=q.options.map((o,i)=>({...o,balance:balances[i]}));
      return {...q,account:a};
    });
    const tbQs = Object.entries(unadjusted).filter(([, v]) => v).map(([a, v]) => ({
      id: 'tb-' + a, type: 'side', en: accounts[a][0], cn: accounts[a][1], amount: Math.abs(v),
      correct: v > 0 ? 'dr' : 'cr', why: `${accounts[a][0]} has a ${v > 0 ? 'debit' : 'credit'} net balance of ${money(Math.abs(v))}.`,
      whyCN: `${accounts[a][1]}净余额为 ${v > 0 ? '借方' : '贷方'} ${money(Math.abs(v))}。`
    }));
    const mapQs = Object.entries(adjusted).filter(([, v]) => v).map(([a, v]) => {
      const t = accounts[a][2], category = t === 'contra' ? 'asset' : t === 'contraRevenue' ? 'revenue' : t;
      return {id: 'map-' + a, type: 'map', account: a, amount: v, en: accounts[a][0], cn: accounts[a][1], correct: category,
        why: t === 'contra' ? 'A contra asset reduces assets on the balance sheet.' : t === 'contraRevenue' ? 'Contra revenue reduces gross revenue to net sales on the income statement.' : `Classify this as ${category}.`,
        whyCN: t === 'contra' ? '资产抵减账户在资产侧抵减，不属于负债。' : t === 'contraRevenue' ? '收入抵减账户在利润表抵减收入，不放入经营费用。' : `本账户属于${{asset:'资产', liability:'负债', equity:'权益', revenue:'收入', expense:'费用', dividend:'股利分配'}[category]}。`};
    });
    const f = financials;
    const reportQs = [
      mc('ni', 'Choose the net income formula for this reporting period.', '选择本期净利润的公式。',
        [['Net sales − all expenses (including tax)', '净销售额 − 所有费用（含税）'], ['Cash receipts − cash payments', '现金收入 − 现金支出'], ['Gross sales − dividends', '总销售额 − 股利']], 0,
        `${money(f.sales)} − ${money(f.expenses)} = ${money(f.ni)}.`, `收入扣抵减后 ${money(f.sales)}，减费用 ${money(f.expenses)}，净利润 ${money(f.ni)}。`),
      mc('re-roll', 'Build the ending Retained Earnings balance.', '构造期末留存收益。',
        [['Beginning RE + net income − dividends', '期初 RE + 净利润 − 股利'], ['Beginning RE + cash received − wages paid', '期初 RE + 现金收入 − 工资付款'], ['Common stock + net income', '股本 + 净利润']], 0,
        `${money(-(begin.re || 0))} + ${money(f.ni)} − ${money(adjusted.dividends || 0)} = ${money(f.endRE)}.`, `RE 期末余额 ${money(f.endRE)}，股本单列。`),
      mc('cashflow', 'Cash paid to acquire equipment belongs to which cash flow category?', '购买设备的现金付款属于哪类现金流？',
        [['Investing', '投资'], ['Operating', '经营'], ['Financing', '融资']], 0, 'Long-lived asset purchases are investing cash outflows.', '购置长期设备列投资现金流出。')
    ];
    const analysis = [
      mc('ros', `Calculate ROS using this period’s net sales ${money(f.sales)} and net income ${money(f.ni)}. Arithmetic is automatic.`,
        `本期净销售额 ${money(f.sales)}、净利润 ${money(f.ni)}；选择净利率公式，数值自动计算。`,
        [['Net income / Net sales', '净利润 / 净销售额'], ['Net sales / Net income', '净销售额 / 净利润'], ['Net income / Ending assets', '净利润 / 期末资产']], 0,
        `ROS = ${(f.ni / f.sales * 100).toFixed(2)}%. This is a period measure, not an annualized return.`, `ROS = ${(f.ni / f.sales * 100).toFixed(2)}%；本期口径，不做年化。`),
      mc('roa', `Beginning assets ${money(f.beginAssets)}; ending assets ${money(f.assets)}. Choose the course’s ROA formula.`,
        `期初资产 ${money(f.beginAssets)}，期末资产 ${money(f.assets)}；选择本课 ROA 公式。`,
        [['NI / [(Beginning assets + Ending assets) / 2]', '净利润 / 平均资产'], ['NI / Ending assets', '净利润 / 期末资产'], ['Net sales / Average assets', '净销售额 / 平均资产']], 0,
        `Average assets ${money(f.avgAssets)}; ROA ${(f.ni / f.avgAssets * 100).toFixed(2)}% = ROS × Asset turnover. Not annualized.`, `平均资产 ${money(f.avgAssets)}；ROA ${(f.ni / f.avgAssets * 100).toFixed(2)}%，等于净利率乘总资产周转率，不年化。`),
      mc('eps', 'A separate company has net income $22,000, no preferred dividends, 10,000 common shares Jan–Jun and 12,000 Jul–Dec. Choose the denominator for EPS.',
        '独立案例：净利 $22,000、无优先股股利；上半年 10,000 股，下半年 12,000 股。选择 EPS 分母。',
        [['10,000 × 6/12 + 12,000 × 6/12 = 11,000', '时间加权 11,000 股'], ['12,000 ending shares', '期末 12,000 股'], ['10,000 + 12,000 = 22,000', '将两期股数相加']], 0,
        'Weighted average shares = 11,000; EPS = $22,000 / 11,000 = $2.00.', '按时间加权，EPS $2.00。'),
      mc('filing', 'Which SEC filing normally contains the annual report?', '哪种 SEC 文件通常对应年报？', [['10-K', '10-K 年报'], ['10-Q', '10-Q 季报'], ['8-K', '8-K 重大事项']], 0,
        '10-K is annual; 10-Q quarterly; 8-K covers specified material current events.', '美国 SEC 文件口径：K 年报，Q 季报，8-K 指定重大事项。'),
      mc('control', 'One employee receives cash, records receivables and performs bank reconciliation. What is the main control weakness?', '同一员工收款、记应收、做银行调节，主要内控缺陷是什么？',
        [['Lack of segregation of duties', '缺少职责分离'], ['Too many contra accounts', '抵减账户太多'], ['Using accrual accounting', '使用权责发生制']], 0,
        'Custody, recording and independent reconciliation should be separated.', '资产保管、记账、独立核对应适当分离，减少可操作机会。'),
      mc('triangle', 'Which part of the fraud triangle does weak access control primarily create?', '权限控制薄弱主要对应舞弊三角哪一部分？',
        [['Opportunity', '机会'], ['Pressure', '压力'], ['Rationalization', '合理化']], 0, 'Weak controls create the opportunity to manipulate records or assets.', '内控薄弱提供操作机会。'),
      mc('omission', 'An accrued wages adjustment is omitted. Which is the effect before closing?', '漏计应计工资，结账前有什么影响？',
        [['Expenses and liabilities understated; NI overstated', '费用与负债低估；净利高估'], ['Assets and expenses overstated', '资产与费用高估'], ['No effect because no cash was paid', '未付款所以无影响']], 0,
        'The missing entry is Dr Wages Expense / Cr Wages Payable.', '从应记分录反推：漏借费用、漏贷负债，净利润偏高。'),
      mc('turnover', 'Independent annual case: net sales $120,000; average NET trade receivables $10,000. Choose the course calculation for collection days.',
        '独立年度案例：净销售 $120,000、平均净应收 $10,000；选择本课平均收账期计算。',
        [['360 / (120,000 / 10,000) = 30 days', '按 360 天，30 天'], ['365 / (10,000 / 120,000)', '倒置周转率并用 365 天'], ['120,000 / 360', '销售额除以天数']], 0,
        'Turnover = 12 times; collection period = 360 / 12 = 30 days. Other day counts require an explicit question convention.', '周转率 12 次，360 / 12 = 30 天。使用课件净应收和课堂 360 天口径。')
    ];
    const postQ = mc('postclose', 'After closing, which accounts should have zero balances?', '结账后哪些账户应当清零？',
      [['Revenue, expenses, contra revenues and dividends', '收入、费用、收入抵减、股利'], ['Cash, equipment and accumulated depreciation', '现金、设备、累计折旧'], ['All accounts including Retained Earnings', '包括留存收益在内所有账户']], 0,
      `Temporary accounts are zero. Ending RE is ${money(f.endRE)} and cash is unchanged at ${money(adjusted.cash || 0)}.`,
      `临时账户清零；RE ${money(f.endRE)}，现金仍 ${money(adjusted.cash || 0)}，永久账户继续保留。`);
    const stages = [
      {title: 'Journal entries', cn: '日记账分录', sub: 'Record each event. Choose accounts and sides; amounts are provided.', subCN: '逐笔记录交易。只选账户与借贷方向，金额由题设自动给出。', questions: events},
      {title: 'Post to the ledger', cn: 'T 形账户与过账', sub: 'Read each T-account: debits on the left, credits on the right. J01, J02… refer to journal entries in Step 1. Independent standard postings are supplied; select the net ending balance.', subCN: 'T 形账户左借右贷。J01、J02 等对应第一阶段的分录编号；这里提供独立的标准过账数据，选择期末净余额。点击编号可查看原交易。', questions: ledgerQs},
      {title: 'Unadjusted trial balance', cn: '调整前试算平衡', sub: 'Control amounts are supplied. Place each net balance on the debit or credit side.', subCN: '给出独立控制金额，将每个净余额放到正确借贷侧。', questions: tbQs},
      {title: 'Adjusting entries', cn: '期末调整', sub: 'Use the canonical unadjusted balances. Select the accounting calculation rule and record each adjustment.', subCN: '使用标准调整前余额。选择计算逻辑，再记录调整分录；计算由应用完成。', questions: adjustments},
      {title: 'Build the statements', cn: '编制财务报表', sub: 'Place adjusted accounts into statement sections. Totals are calculated from your classifications.', subCN: '把调整后账户放入报表栏目，应用按你的分类自动汇总。', questions: [...mapQs, ...reportQs]},
      {title: 'Closing & next period', cn: '结账与下一期间', sub: 'Use the independent adjusted balances. Close directly to RE; review the post-closing trial balance after submission.', subCN: '采用标准调整后余额，直接结转 RE。提交后可查看完整结账后试算表。', questions: [...close, postQ]},
      {title: 'Ratios & judgment', cn: '比率与业务判断', sub: 'Choose the rule, not the arithmetic. Independent cases are explicitly labeled.', subCN: '选择计算规则与会计判断；独立案例会明确标注。', questions: analysis},
      {title: 'Receivables & cash', cn: '应收与现金补充', sub: 'Independent focused cases from Chapter 6. Bank reconciliation is a slide supplement.', subCN: '第六章独立案例；银行余额调节为课件补充。', questions: extras}
    ];
    // Deterministically shuffle option positions; avoid answer-position patterns.
    function mix(opts, seed) {
      const arr = opts.map((o, i) => ({o, i}));
      let n = 2166136261;
      for (const c of seed) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
      for (let i = arr.length - 1; i > 0; i--) { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; const j = n % (i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
      return arr;
    }
    for (const q of stages.flatMap(s => s.questions)) {
      if (q.options) { const arr = mix(q.options, id + q.id); q.correct = String(arr.findIndex(x => String(x.i) === q.correct)); q.options = arr.map(x => x.o); }
      if (q.calc) { const arr = mix(q.calc.options, id + q.id + '-calc'); q.calc.correct = String(arr.findIndex(x => String(x.i) === q.calc.correct)); q.calc.options = arr.map(x => x.o); }
    }
    return {id, name, cn, tag, desc, descCN, begin, events, adjustments, unadjusted, adjusted, closed, close, financials, stages, usedAccounts, taxRate};
  }
  const explain = {
    cash: ['Cash is received now; credit the source, not automatically revenue.', '现金现在增加，贷方取决于资金来源，不能默认收入。'],
    sale: ['Performance occurred; recognize revenue. A receivable replaces cash when collection is later.', '已履约，确认收入；尚未收款用应收账款。'],
    collect: ['Collection increases cash and reduces the existing receivable; no new revenue.', '收款增加现金、减少应收，不重复确认收入。'],
    prepaid: ['Payment precedes consumption; recognize an asset first.', '付款先于耗用，先记预付资产。'],
    unearned: ['Cash precedes performance; recognize a liability first.', '先收款后履约，先记负债。']
  };
  function commonExtras(prefix) {
    return [
      mc(prefix + '-fob', 'Goods ship on Dec 31 and arrive Jan 3 under FOB destination. When does the seller recognize revenue in this basic cutoff case?',
        '12 月 31 日发货、1 月 3 日到货，FOB destination，卖方何时确认收入？',
        [['January 3, on arrival', '1 月 3 日到货时'], ['December 31, on shipment', '12 月 31 日发货时'], ['Whenever cash is received', '任何收钱时点']], 0,
        'FOB destination transfers control at arrival in this basic course example.', '按本课简化交货条件，目的地交货在到货时确认。'),
      pair(prefix + '-writeoff', 'Independent case: A/R $20,000 and ADA credit balance $800. Write off a specific $500 receivable.', '独立案例：A/R $20,000、ADA 贷余 $800；核销 $500。', 'ada', 'ar', 500,
        'Gross A/R becomes $19,500; ADA $300; net A/R stays $19,200. Net income is unchanged.', '核销后 A/R $19,500、ADA $300，净应收仍 $19,200，不影响本期利润。'),
      entry(prefix + '-recovery', 'Independent case: collect $300 that had been written off. Record BOTH reinstatement and collection.', '独立案例：收回原核销 $300，记录恢复与收款两步。',
        [line('ar','dr',300), line('ada','cr',300), line('cash','dr',300), line('ar','cr',300)],
        'First Dr A/R / Cr ADA to restore the account; then Dr Cash / Cr A/R to collect. Keep the two steps separate.', '先恢复应收与准备，再收款冲销应收。此处按两步顺序作答。'),
      mc(prefix + '-aging', 'Independent aging target: ADA $1,200 credit. Pre-adjustment ADA is $200 DEBIT. What adjustment rule applies?',
        '独立账龄案例：ADA 目标贷余 $1,200，调整前为借余 $200，选择调整额逻辑。',
        [['1,200 − (−200) = 1,400 credit', '1,200 + 200 = 1,400 贷方调整'], ['1,200 − 200 = 1,000 credit', '减去借余'], ['Exactly 1,200 credit', '直接计目标额']], 0,
        'Use credit-positive signed balances. A debit prebalance must first be eliminated, then the target established.', '准备借余先补平，再形成目标贷余，所以加回 $200。'),
      mc(prefix + '-pct', 'Independent case: credit sales $50,000, loss rate 2%, existing ADA $300 credit. Under percentage-of-credit-sales, choose the bad debt expense.',
        '独立案例：赊销 $50,000、估计坏账率 2%、原 ADA 贷余 $300；赊销百分比法坏账费用是多少？',
        [['50,000 × 2% = 1,000', '本期费用 $1,000'], ['1,000 − 300 = 700', '扣原准备得 $700'], ['1,000 + 300 = 1,300', '加原准备得 $1,300']], 0,
        'This method sets expense directly. Ending ADA is $1,300 only if there are no other changes.', '方法直接确定费用 $1,000；无其他变动时准备期末 $1,300。'),
      mc(prefix + '-bank', 'Slide supplement: bank balance $5,500, deposits in transit $500, outstanding checks $800. Books $5,300, unrecorded fee $100. Choose the adjusted cash balance.',
        '课件补充：银行 $5,500、在途存款 $500、未兑现支票 $800；账面 $5,300、未记手续费 $100。调节后现金是多少？',
        [['5,500 + 500 − 800 = 5,300 − 100 = 5,200', '两侧调节后 $5,200'], ['5,500 − 500 + 800 = 5,800', '错误反转时间差'], ['5,300 + 100 = 5,400', '手续费误加']], 0,
        'Add deposits in transit and subtract outstanding checks on the bank side. Subtract the fee on the book side.', '银行侧加在途、减未兑现；账面侧减手续费。'),
      pair(prefix + '-fee', 'Slide supplement: record the unrecorded $100 bank fee from the reconciliation above.', '课件补充：记录上述 $100 未入账银行手续费。', 'banke', 'cash', 100,
        'This is a book-side correction and DOES involve Cash. No entry is needed for deposits in transit or outstanding checks already on the books.', '账面更正会贷记现金；企业已记的在途存款和未兑现支票无需重复分录。'),
      mc(prefix + '-discount', 'Independent case: sale $10,000; return $1,000; then payment within 2/10, n/30. Choose the cash received.',
        '独立案例：销售 $10,000、先退货 $1,000，然后在 2/10,n/30 折扣期内收款。现金是多少？',
        [['(10,000 − 1,000) × 98% = 8,820', '按退货后余额折扣，收 $8,820'], ['10,000 × 98% − 1,000 = 8,800', '先对原总额给折扣'], ['9,000 (no discount)', '未给折扣']], 0,
        'Remaining A/R = $9,000; discount $180; cash $8,820. Returns and discounts both reduce sales.', '剩余应收 $9,000，折扣 $180，实收 $8,820。')
    ];
  }
  const suites = [];
  const e1 = [
    pair('j-stock','Issue common shares for $30,000 cash.','发行普通股收到现金 $30,000。','cash','stock',30000,...explain.cash),
    pair('j-note','Borrow $12,000 on a 12% annual note on the first day of the month. Principal is due in two years.','月初借款 $12,000，年利率 12%，本金两年后到期。','cash','note',12000,...explain.cash),
    pair('j-equip','Buy equipment for $12,000 cash. Useful life: 5 years, zero residual value.','现金买设备 $12,000，寿命 5 年，残值 0。','equipment','cash',12000,'A long-lived asset is acquired; this is not an immediate $12,000 expense.','先形成设备资产，后续通过折旧分配成本。'),
    pair('j-supplies','Buy $2,400 supplies for cash.','现金买耗材 $2,400。','supplies','cash',2400,'Unused supplies are an asset.','未耗用的耗材列资产。'),
    pair('j-insurance','Pay $1,200 for 12 months of insurance starting this month.','支付本月开始的全年保险 $1,200。','insurance','cash',1200,...explain.prepaid),
    pair('j-cashsale','Complete services and collect $6,500 cash immediately.','完成服务并即刻收现金 $6,500。','cash','revenue',6500,...explain.sale),
    pair('j-credit','Complete $9,000 of services on account.','完成服务 $9,000，尚未收款。','ar','revenue',9000,...explain.sale),
    pair('j-collect','Collect $3,000 of existing receivables.','收回应收账款 $3,000。','cash','ar',3000,...explain.collect),
    pair('j-deposit','Receive $4,800 in advance for three equal months of service beginning this month.','收到本月起三个月等量服务预付款 $4,800。','cash','unearned',4800,...explain.unearned),
    pair('j-wages','Pay $2,200 wages for work already performed this month.','支付本月已发生工资 $2,200。','wages','cash',2200,'Current work creates a current expense.','本期员工劳动形成本期费用。'),
    pair('j-utilities','Pay $700 utilities for this month.','付本月水电费 $700。','utilities','cash',700,'Resources were consumed this period.','本期耗用，记费用。'),
    pair('j-div','Declare and pay $800 cash dividends.','宣告并支付现金股利 $800。','dividends','cash',800,'Dividends are distributions to shareholders, not an expense.','股利是股东分配，使用临时股利账户，结账转 RE。'),
    pair('j-supplycredit','Buy another $600 of supplies on account.','赊购额外耗材 $600。','supplies','ap',600,'An asset and a liability increase together.','耗材资产和应付账款同时增加。'),
    pair('j-payap','Pay $400 of accounts payable.','偿还应付账款 $400。','ap','cash',400,'Settle an existing obligation; do not recognize the asset or expense twice.','偿还已有负债，不再重复记资产或费用。')
  ];
  const a1 = [
    pair('a-supplies','Unadjusted Supplies is $3,000. Physical count leaves $800. Record consumption.','耗材调整前 $3,000，盘点剩余 $800，记录耗用。','suppliese','supplies',2200,'Expense = $3,000 − $800 = $2,200. Ending Supplies remains $800.','消耗 $2,200，期末耗材保留 $800。',calc([['Unadjusted balance − ending count', '调整前余额 − 剩余'], ['Ending count only', '仅用剩余'], ['Unadjusted + ending count', '两者相加']],0,'Use the consumed amount.','只转已用量。',[3000-800,800,3000+800])),
    pair('a-insurance','One month of the $1,200 twelve-month insurance has expired.','全年保费 $1,200，已到期一个月。','insurancee','insurance',100,'$1,200 / 12 = $100.','每月 $100，贷减预付资产。',calc(['1,200 / 12','1,200 × 12','1,200'],0,'Allocate only one month.','仅分配一个月。',[1200/12,1200*12,1200])),
    pair('a-dep','Record one month straight-line depreciation: equipment $12,000, 5 years, no residual.','设备 $12,000、寿命 5 年、残值 0，计一个月折旧。','depe','dep',200,'$12,000 / (5 × 12) = $200. Credit accumulated depreciation, not cash.','月折旧 $200，贷累计折旧。',calc(['12,000 / (5 × 12)','12,000 / 5','12,000 / 12'],0,'Convert years to months.','年限与月份统一。',[12000/(5*12),12000/5,12000/12])),
    pair('a-wages','Workers earned another $900 this month, payable next month.','员工本月另赚工资 $900，下月支付。','wages','wagesp',900,'Accrue the current expense and unpaid liability.','本期费用、期末应付。'),
    pair('a-unearned','One of the three equal service months covered by the $4,800 advance is now complete.','预收 $4,800 的三个月服务已完成一个月。','unearned','revenue',1600,'$4,800 / 3 = $1,600 is earned; $3,200 remains a liability.','赚得 $1,600，剩余负债 $3,200。',calc(['4,800 / 3','4,800','4,800 × 2/3'],0,'Release only the earned part.','只释放已履约部分。',[4800/3,4800,4800*2/3])),
    pair('a-accrued','Complete $1,500 additional services, not yet billed or collected.','另完成 $1,500 服务，尚未开票与收款。','ar','revenue',1500,...explain.sale),
    pair('a-interest','Accrue one month of interest on the $12,000, 12% annual note.','计 $12,000 借款一个月利息，年利率 12%。','intereste','interestp',120,'$12,000 × 12% × 1/12 = $120.','按本金 × 年率 × 月份/12。',calc(['12,000 × 12% × 1/12','12,000 × 12%','12,000 × 12'],0,'Annual rate needs a time fraction.','年率需乘期间比例。',[12000*.12/12,12000*.12,12000*12])),
    pair('a-bad','Total credit sales including accrued services are $10,500. Use percentage-of-credit-sales at 2%. For the alternative bases: gross ending A/R before this adjustment is $7,500; customer cash receipts are $14,300.','含应计服务的赊销 $10,500，按赊销百分比法 2% 计坏账。其他备选基数：本调整前应收总额 $7,500；客户收款合计 $14,300。','bade','ada',210,'This method directly sets expense: $10,500 × 2% = $210.','直接确定本期费用 $210。',calc(['10,500 × 2%','Ending gross A/R × 2%','Customer cash receipts × 2%'],0,'Percentage sales estimates expense, not an ending allowance target.','赊销百分比法先定费用。',[10500*.02,7500*.02,(6500+3000+4800)*.02]))
  ];
  suites.push(makeSuite('studio','Northline Studio','北线设计工作室','FOUNDATION',
    'A new service business. Build the cycle from its first transaction, then handle all four adjusting patterns.',
    '新设服务公司，从第一笔交易走到结账；重点练四类调整、借贷方向和报表联动。',{},e1,a1,commonExtras('s1'),0.2));
  const b2 = {cash:12000,ar:5000,equipment:12000,dep:-1200,ap:-2000,stock:-20000,re:-5800};
  const e2 = [
    pair('j-stock','Issue additional common shares for $8,000 cash.','增发普通股收 $8,000。','cash','stock',8000,...explain.cash),
    pair('j-note','Borrow $6,000 at 12% annually on the first day; principal due in two years.','月初借 $6,000，年率 12%，两年到期。','cash','note',6000,...explain.cash),
    pair('j-equip','Buy new equipment for $6,000 cash; all $18,000 equipment has a 5-year life and zero residual.','现金买新设备 $6,000；全部设备成本 $18,000，寿命 5 年、残值 0。','equipment','cash',6000,'Add to equipment cost; existing accumulated depreciation carries forward.','增加成本，原累计折旧保留。'),
    pair('j-rent','Pay $3,600 for three months of office rent, beginning this month.','预付本月起三个月租金 $3,600。','rent','cash',3600,...explain.prepaid),
    pair('j-supplies','Buy $1,200 supplies on account.','赊购耗材 $1,200。','supplies','ap',1200,'Supplies are initially an asset.','先记耗材资产。'),
    pair('j-subs','Collect $9,600 for six equal subscription modules; two modules will be delivered by reporting date.','收六个等量订阅模块费 $9,600，报告日前完成两个模块。','cash','unearned',9600,...explain.unearned),
    pair('j-service','Deliver one-off services for $4,000 cash.','提供一次性服务，收现金 $4,000。','cash','revenue',4000,...explain.sale),
    pair('j-credit','Provide $7,500 services on account.','提供赊销服务 $7,500。','ar','revenue',7500,...explain.sale),
    pair('j-collect','Collect $4,000 of opening receivables.','收回期初应收 $4,000。','cash','ar',4000,...explain.collect),
    pair('j-wages','Pay $3,600 for current-period wages.','付本期工资 $3,600。','wages','cash',3600,'Recognize current work.','本期劳动记本期费用。'),
    pair('j-ad','Pay $1,000 for an advertising campaign completed this period.','付已完成本期广告 $1,000。','ad','cash',1000,'The campaign benefit is consumed in this exercise.','题设广告服务已耗用。'),
    pair('j-div','Declare and pay $1,200 dividends.','宣告并支付股利 $1,200。','dividends','cash',1200,'Use a temporary dividends account; reduce RE at closing.','先股利账户，结账减 RE。'),
    pair('j-ap','Pay $1,000 accounts payable.','还应付账款 $1,000。','ap','cash',1000,'Remove the existing liability.','减少已有负债。')
  ];
  const a2 = [
    pair('a-rent','One month of the $3,600 three-month rent is consumed.','三个月租金 $3,600，耗用一个月。','rente','rent',1200,'$3,600 / 3 = $1,200.','本月费用 $1,200，预付余 $2,400。',calc(['3,600 / 3','3,600','3,600 × 2/3'],0,'Recognize consumption, not remaining coverage.','计耗用部分。',[3600/3,3600,3600*2/3])),
    pair('a-supplies','Supplies unadjusted $1,200; physical count $300.','耗材账面 $1,200，盘点余 $300。','suppliese','supplies',900,'$1,200 − $300 = $900 consumed.','已用 $900。',calc(['1,200 − 300','300','1,200 + 300'],0,'Use the difference.','倒算耗用。',[1200-300,300,1200+300])),
    pair('a-dep','Record one month depreciation on all $18,000 equipment: 5 years, zero residual.','全部设备 $18,000，5 年残值 0，计一个月折旧。','depe','dep',300,'$18,000 / 60 = $300; accumulated depreciation becomes $1,500 credit.','本月 $300，加原累计 $1,200，期末 $1,500。',calc(['18,000 / 60','6,000 / 60','18,000 / 5'],0,'Use the stated full depreciable cost.','题设全部设备均计提。',[18000/60,6000/60,18000/5])),
    pair('a-wages','Accrue $800 wages earned but unpaid.','计未付已发生工资 $800。','wages','wagesp',800,'Dr expense, Cr payable.','借费用，贷应付。'),
    pair('a-unearned','Two of the six equal subscription modules in the $9,600 advance have been delivered.','预收 $9,600 的六个订阅模块已交付两个。','unearned','revenue',3200,'$9,600 × 2/6 = $3,200 earned; $6,400 remains unearned.','赚得 $3,200，预收负债余 $6,400。',calc(['9,600 × 2/6','9,600 × 4/6','9,600'],0,'Release the delivered modules only.','释放已交付模块。',[9600*2/6,9600*4/6,9600])),
    pair('a-accrued','Provide $1,800 services not yet billed.','提供尚未开票服务 $1,800。','ar','revenue',1800,...explain.sale),
    pair('a-interest','Accrue one month interest on $6,000 at 12% annually.','计 $6,000 借款年率 12% 的一个月利息。','intereste','interestp',60,'$6,000 × 12% / 12 = $60.','利息 $60。',calc(['6,000 × 12% / 12','6,000 × 12%','6,000 / 12'],0,'Match annual rate to one month.','年率换月。',[6000*.12/12,6000*.12,6000/12])),
    pair('a-bad','Aging after the other adjustments: $8,000 at 2%, $2,300 at 10%. Pre-adjustment ADA is zero. Alternative bases: credit sales $9,300; ending gross A/R $10,300; ending cash $27,200.','其他调整后账龄：$8,000 × 2%、$2,300 × 10%；ADA 调整前 0。备选基数：本期赊销 $9,300、期末应收总额 $10,300、期末现金 $27,200。','bade','ada',390,
      'Target ADA = $160 + $230 = $390. With no prebalance, expense is also $390.','准备目标 $390，原余额为 0，所以本期费用也为 $390。',
      calc([['(8,000 × 2% + 2,300 × 10%) − existing credit ADA', '账龄目标 − 原贷余'], ['Credit sales × 2%', '赊销额 × 2%'], ['Ending gross A/R − ending cash', '期末应收总额 − 期末现金']],0,'Aging starts from a balance sheet target.','账龄先定资产负债表目标。',[8000*.02+2300*.10-0,9300*.02,10300-27200]))
  ];
  suites.push(makeSuite('subscription','Orbit Learning','轨道订阅课堂','DEFERRALS',
    'An ongoing subscription business with opening balances. Separate cash collected from services delivered.',
    '带期初余额的订阅公司；重点练递延、期初留存收益、账龄法和加权股数。',b2,e2,a2,commonExtras('s2'),0.25));
  const b3 = {cash:15000,ar:10000,ada:-400,equipment:20000,dep:-2000,ap:-3000,note:-10000,stock:-25000,re:-4600};
  const e3 = [
    pair('j-credit','Deliver $20,000 digital licensing services on account, terms 2/10, n/30.','提供数字授权服务 $20,000，赊销条款 2/10,n/30。','ar','revenue',20000,...explain.sale),
    pair('j-return','Grant a $2,000 service refund/allowance on the credit sale before collection. Ignore product inventory; this company sells services.','收款前给予上述赊销 $2,000 服务退款折让；公司销售服务，无存货成本分录。','returns','ar',2000,'Reduce gross receivables and recognize contra revenue.','减少应收，借收入抵减。'),
    entry('j-discount','Collect the remaining $18,000 within the 2% discount window. Automatically computed discount: $360; cash: $17,640.','折扣期内收剩余 $18,000；自动计算折扣 $360，现金 $17,640。',
      [line('cash','dr',17640),line('discount','dr',360),line('ar','cr',18000)],
      'Discount applies after the allowance: $18,000 × 2%. The credit removes the entire remaining receivable.','先减折让，再算现金折扣，贷方冲全部剩余应收。'),
    entry('j-card','Sell $6,000 services paid by credit card. Processor retains 3% ($180); cash received $5,820. Use the course’s contra-revenue treatment.','信用卡销售 $6,000，手续费 3%=$180，实收 $5,820，按课堂收入抵减口径。',
      [line('cash','dr',5820),line('card','dr',180),line('revenue','cr',6000)],
      'Record full sales; credit card discount reduces net sales under this course convention.','全额收入单列，手续费按课堂口径作为收入抵减。'),
    pair('j-credit2','Provide another $12,000 services on account.','另提供赊销服务 $12,000。','ar','revenue',12000,...explain.sale),
    pair('j-collect','Collect $4,000 of opening receivables.','收回期初应收 $4,000。','cash','ar',4000,...explain.collect),
    pair('j-writeoff','Write off a specific $600 opening receivable using the allowance method. ADA was $400 credit at opening.','用备抵法核销期初某客户 $600；ADA 期初贷余 $400。','ada','ar',600,
      'No new bad debt expense. ADA now has a $200 debit balance before later adjustments.','核销不重复计费用；此后准备暂为借余 $200。'),
    pair('j-supplies','Buy $2,000 supplies for cash.','现金买耗材 $2,000。','supplies','cash',2000,'Record an asset until used.','耗用前列资产。'),
    pair('j-insurance','Pay $2,400 for a twelve-month insurance policy beginning now.','预付全年保险 $2,400。','insurance','cash',2400,...explain.prepaid),
    pair('j-wages','Pay $5,000 current-period wages.','付本期工资 $5,000。','wages','cash',5000,'Current work is expensed.','本期劳动记费用。'),
    pair('j-utilities','Pay $800 for current utilities.','付本期水电 $800。','utilities','cash',800,'Expense current consumption.','本期耗用记费用。'),
    pair('j-unearned','Receive $3,000 for three equal future service units, of which one will be delivered by period end.','预收三个等量服务单元 $3,000，期末前完成一个。','cash','unearned',3000,...explain.unearned),
    pair('j-ap','Pay $1,500 accounts payable.','还应付账款 $1,500。','ap','cash',1500,'Reduce the obligation.','减负债。'),
    pair('j-div','Declare and pay $1,000 dividends.','宣告并付股利 $1,000。','dividends','cash',1000,'A distribution, not an expense.','股东分配，非费用。')
  ];
  const a3 = [
    pair('a-supplies','Unadjusted Supplies $2,000; $500 remain.','耗材账面 $2,000，期末剩 $500。','suppliese','supplies',1500,'$2,000 − $500 = $1,500 used.','费用 $1,500，资产剩 $500。',calc(['2,000 − 500','500','2,000'],0,'Use consumed amount.','转耗用。',[2000-500,500,2000])),
    pair('a-insurance','One month of the twelve-month $2,400 policy has expired.','全年保费 $2,400，到期一个月。','insurancee','insurance',200,'$2,400 / 12 = $200.','月费用 $200。',calc(['2,400 / 12','2,400','2,400 × 11/12'],0,'Expense the expired month.','只记到期月。',[2400/12,2400,2400*11/12])),
    pair('a-dep','Equipment cost $20,000, residual $2,000, useful life 5 years. Record one month depreciation.','设备成本 $20,000，残值 $2,000，5 年寿命，计月折旧。','depe','dep',300,'($20,000 − $2,000) / 60 = $300.','先减残值，月折旧 $300。',calc(['(20,000 − 2,000) / 60','20,000 / 60','(20,000 + 2,000) / 60'],0,'Depreciable cost excludes residual value.','可折旧成本扣残值。',[(20000-2000)/60,20000/60,(20000+2000)/60])),
    pair('a-wages','Accrue another $1,000 earned wages.','计另已发生工资 $1,000。','wages','wagesp',1000,'Accrued expense and liability.','应计费用和负债。'),
    pair('a-unearned','One of the three $3,000 prepaid service units is delivered.','预收三个服务单元 $3,000，完成一个。','unearned','revenue',1000,'$3,000 / 3 = $1,000 earned.','赚得 $1,000。',calc(['3,000 / 3','3,000','3,000 × 2/3'],0,'Release the earned part.','释放履约部分。',[3000/3,3000,3000*2/3])),
    pair('a-accrued','Provide another $2,000 services not yet billed.','完成额外尚未开票服务 $2,000。','ar','revenue',2000,...explain.sale),
    pair('a-interest','Opening note $10,000, annual rate 12%; accrue one month interest.','期初借款 $10,000，年率 12%，计一个月利息。','intereste','interestp',100,'$10,000 × 12% × 1/12 = $100.','应计利息 $100。',calc(['10,000 × 12% / 12','10,000 × 12%','10,000 / 12'],0,'Use period fraction.','年率乘期间比例。',[10000*.12/12,10000*.12,10000/12])),
    pair('a-bad','Adjusted gross A/R before allowance adjustment is $19,400. Aging buckets: $15,000 at 2%, $4,400 at 10%. ADA currently has a $200 debit balance after write-off.','准备调整前应收总额 $19,400；账龄 $15,000 ×2%、$4,400 ×10%；核销后 ADA 借余 $200。','bade','ada',940,
      'Target ADA = $300 + $440 = $740 credit. Expense/credit adjustment = $740 − (−$200) = $940. Ending net A/R = $18,660.',
      '目标贷余 $740，原借余 $200，计提 $940。期末净应收 $19,400−$740=$18,660。',
      calc([['(15,000 × 2% + 4,400 × 10%) + 200', '账龄目标 + 原借余'], ['(15,000 × 2% + 4,400 × 10%) − 200', '账龄目标 − 原借余'], ['740 only', '直接记目标 $740']],0,'Eliminate the debit first, then establish the credit target.','先补原借余，再达目标。',[15000*.02+4400*.10+200,15000*.02+4400*.10-200,740]))
  ];
  suites.push(makeSuite('receivables','Signal Licensing','信号数字授权','RECEIVABLES',
    'Credit sales, returns, card fees and a debit allowance. Complete the entire cycle without inventory costing.',
    '赊销、折让、信用卡手续费和准备借余；完整走到结账，不涉及未学的存货计价。',b3,e3,a3,commonExtras('s3'),0.2));
  // Keep the old shuffled choices only for importing existing answer-index backups.
  const numberQuestion=(id,en,cn,value,unit,why,whyCN)=>({
    id,type:'number',en,cn,correct:String(round(value)),unit,why,whyCN
  });
  const shortQuestion=(id,en,cn,model,modelCN,points)=>({
    id,type:'short',en,cn,model,modelCN,points,why:model,whyCN:modelCN
  });
  function replaceNumber(s,stage,id,en,cn,value,unit,legacyValues) {
    const q=stage.questions.find(q=>q.id===id),oldCorrect=q.correct;
    const legacyChoices=q.options.map(o=>{
      const original=legacyValues.find(([text])=>o.en===text);
      return original?String(round(original[1])):'';
    });
    Object.assign(q,{type:'number',en,cn,unit,correct:String(round(value)),legacyChoices,oldCorrect});
    delete q.options;
  }
  for(const s of suites) {
    const f=s.financials,ratio=s.stages[6];
    for(const q of s.adjustments) {
      q.inputAmount=true;
      q.en=q.en.split(' For the alternative bases:')[0].split(' Alternative bases:')[0]+' Prepare the adjusting entry.';
      q.cn=q.cn.split('其他备选基数：')[0].split('备选基数：')[0]+' 编制调整分录。';
    }
    const wages=s.adjustments.find(q=>q.id==='a-wages'),accrued=s.adjustments.find(q=>q.id==='a-accrued');
    const wagesFacts={studio:[3,300],subscription:[4,200],receivables:[5,200]}[s.id];
    wages.en=`At the reporting date, ${wagesFacts[0]} days of wages are unpaid. Daily payroll is ${money(wagesFacts[1])}. Prepare the adjusting entry.`;
    wages.cn=`报告日尚有 ${wagesFacts[0]} 天工资未付，每日工资 ${money(wagesFacts[1])}。编制调整分录。`;
    accrued.en=`At period end, ${s.id==='subscription'?6:5} completed service jobs at ${money(s.id==='receivables'?400:300)} each have not been billed or recorded. Prepare the adjusting entry.`;
    accrued.cn=`期末有 ${s.id==='subscription'?6:5} 项服务已完成，每项 ${money(s.id==='receivables'?400:300)}，尚未开票或入账。编制调整分录。`;
    replaceNumber(s,ratio,'ros',
      `Net sales are ${money(f.sales)} and net income is ${money(f.ni)}. Compute return on sales (ROS).`,
      `净销售额 ${money(f.sales)}，净利润 ${money(f.ni)}。计算销售净利率（ROS）。`,f.ni/f.sales*100,'%',
      [['Net income / Net sales',f.ni/f.sales*100],['Net sales / Net income',f.sales/f.ni*100],['Net income / Ending assets',f.ni/f.assets*100]]);
    replaceNumber(s,ratio,'roa',
      `Net income is ${money(f.ni)}. Total assets were ${money(f.beginAssets)} at the beginning and ${money(f.assets)} at the end of the period. Compute ROA.`,
      `净利润 ${money(f.ni)}；期初总资产 ${money(f.beginAssets)}，期末 ${money(f.assets)}。计算 ROA。`,f.ni/f.avgAssets*100,'%',
      [['NI / [(Beginning assets + Ending assets) / 2]',f.ni/f.avgAssets*100],['NI / Ending assets',f.ni/f.assets*100],['Net sales / Average assets',f.sales/f.avgAssets*100]]);
    replaceNumber(s,ratio,'eps',
      s.id==='studio'?'Independent annual case: net income $22,000; no preferred dividends. Common shares: 10,000 Jan–Jun and 12,000 Jul–Dec. Compute EPS.':
      s.id==='subscription'?'Independent annual case: net income $33,000; no preferred dividends. Common shares: 10,000 Jan–Mar and 14,000 Apr–Dec. Compute EPS.':
      'Independent annual case: net income $27,000; no preferred dividends. Common shares: 8,000 Jan–Sep and 12,000 Oct–Dec. Compute EPS.',
      s.id==='studio'?'独立年度案例：净利润 $22,000，无优先股股利；1—6 月普通股 10,000 股，7—12 月 12,000 股。求 EPS。':
      s.id==='subscription'?'独立年度案例：净利润 $33,000，无优先股股利；1—3 月普通股 10,000 股，4—12 月 14,000 股。求 EPS。':
      '独立年度案例：净利润 $27,000，无优先股股利；1—9 月普通股 8,000 股，10—12 月 12,000 股。求 EPS。',
      s.id==='studio'?2:s.id==='subscription'?33000/13000:3,'$/share',
      [['10,000 × 6/12 + 12,000 × 6/12 = 11,000',s.id==='studio'?2:s.id==='subscription'?33000/13000:3],
       ['12,000 ending shares',s.id==='studio'?22000/12000:s.id==='subscription'?33000/14000:27000/12000],
       ['10,000 + 12,000 = 22,000',s.id==='studio'?1:s.id==='subscription'?33000/24000:27000/20000]]);
    const eps=ratio.questions.find(q=>q.id==='eps');
    if(s.id!=='studio'){
      eps.why=s.id==='subscription'?'Weighted average shares = 10,000 × 3/12 + 14,000 × 9/12 = 13,000. EPS = $33,000 / 13,000 = $2.54.':
        'Weighted average shares = 8,000 × 9/12 + 12,000 × 3/12 = 9,000. EPS = $27,000 / 9,000 = $3.00.';
      eps.whyCN=s.id==='subscription'?'时间加权股数为 13,000，EPS = $33,000 / 13,000 = $2.54。':'时间加权股数为 9,000，EPS = $27,000 / 9,000 = $3.00。';
    }
    replaceNumber(s,ratio,'turnover',
      'Independent annual case: net sales $120,000; beginning net trade receivables $8,000; ending net trade receivables $12,000. Compute the average collection period using a 360-day year.',
      '独立年度案例：净销售额 $120,000；期初净应收 $8,000，期末 $12,000。按一年 360 天计算平均收账期。',30,'days',
      [['360 / (120,000 / 10,000) = 30 days',30],['365 / (10,000 / 120,000)',4380],['120,000 / 360',120000/360]]);
    ratio.questions.splice(2,0,numberQuestion('asset-turnover',
      `Net sales are ${money(f.sales)}. Beginning assets were ${money(f.beginAssets)} and ending assets were ${money(f.assets)}. Compute total asset turnover.`,
      `净销售额 ${money(f.sales)}，期初总资产 ${money(f.beginAssets)}、期末 ${money(f.assets)}。计算总资产周转率。`,
      f.sales/f.avgAssets,'times',`Average assets = ${money(f.avgAssets)}; asset turnover = ${money(f.sales)} / ${money(f.avgAssets)} = ${(f.sales/f.avgAssets).toFixed(2)} times.`,
      `平均资产 ${money(f.avgAssets)}；总资产周转率 = 净销售额 / 平均资产 = ${(f.sales/f.avgAssets).toFixed(2)} 次。`));
    const prepaid=s.id==='subscription'?'rent':'insurance',expense=prepaid==='rent'?'rente':'insurancee';
    const prepaidAdjustment=s.adjustments.find(q=>q.lines.some(l=>l.account===expense));
    s.stages[3].questions=[...s.adjustments];
    s.stages[3].questions.push(
      numberQuestion('adjusted-prepaid',
        `Using the ${LName(prepaid)} adjustment above, report the period’s ${prepaid==='rent'?'rent':'insurance'} expense on the income statement.`,
        `根据上面的${accounts[prepaid][1]}调整，填写利润表本期${accounts[expense][1]}。`,
        s.adjusted[expense],'USD',`Expense is the portion consumed this period: ${money(s.adjusted[expense])}.`, `本期已耗用部分列费用 ${money(s.adjusted[expense])}。`),
      numberQuestion('remaining-prepaid',
        `After the same adjustment, what ${LName(prepaid)} amount appears on the balance sheet?`,
        `该调整后，资产负债表中${accounts[prepaid][1]}金额是多少？`,s.adjusted[prepaid],'USD',
        `${money(s.unadjusted[prepaid])} − ${money(prepaidAdjustment.lines[0].amount)} = ${money(s.adjusted[prepaid])}; the unused portion remains an asset.`,
        `调整前 ${money(s.unadjusted[prepaid])} 减耗用 ${money(prepaidAdjustment.lines[0].amount)}，剩余 ${money(s.adjusted[prepaid])} 列资产。`),
      shortQuestion('short-accrual','Services have been performed, but the customer has not been billed. Should revenue be recognized? Briefly explain.',
        '服务已完成，但尚未开票。应当确认收入吗？简要解释。',
        'Yes. Revenue is recognized when the service is performed; record Accounts Receivable until payment is collected.',
        '应当确认。服务完成时确认收入，收款前借记应收账款。',['Recognize earned revenue','Record Accounts Receivable']),
      shortQuestion('short-omission',s.id==='subscription'?'If the rent adjustment is omitted, how are assets and net income affected?':
        s.id==='receivables'?'If the allowance adjustment is omitted, how are net receivables and net income affected?':'If accrued wages are omitted, how are liabilities and net income affected?',
        s.id==='subscription'?'漏记租金调整，资产和净利润如何受影响？':s.id==='receivables'?'漏记坏账准备调整，净应收和净利润如何受影响？':'漏记应计工资，负债和净利润如何受影响？',
        s.id==='subscription'?'Assets and net income are overstated because expired rent remains in Prepaid Rent and rent expense is understated.':
        s.id==='receivables'?'Net receivables and net income are overstated because the allowance and bad debt expense are understated.':
        'Liabilities are understated and net income is overstated because Wages Payable and Wages Expense are omitted.',
        s.id==='subscription'?'资产和净利润高估；已耗用租金仍留在预付资产中，费用低估。':s.id==='receivables'?'准备和坏账费用低估，导致净应收和净利润高估。':'应付工资和工资费用漏记，导致负债低估、净利润高估。',
        s.id==='studio'?['Liabilities understated','Net income overstated']:['Assets / net receivables overstated','Net income overstated'])
    );
    const focusCases={
      studio:[
        pair('focus-insurance','Independent case: On October 1, a company paid $3,600 for a one-year insurance policy and debited Prepaid Insurance. No adjustments have been made. Prepare the December 31 adjustment.',
          '独立案例：10 月 1 日支付一年保险 $3,600，借记预付保险，此后未作调整。编制 12 月 31 日调整分录。','insurancee','insurance',900,
          'Three months have expired: $3,600 × 3/12 = $900. Prepaid Insurance remaining is $2,700.','到期 3 个月，费用 $900，预付保险剩余 $2,700。'),
        pair('focus-interest','Independent case: A $18,000 note dated November 1 bears 8% annual interest. No interest has been paid or recorded. Prepare the December 31 adjustment.',
          '独立案例：11 月 1 日借款 $18,000，年利率 8%，利息未付且未入账。编制 12 月 31 日调整分录。','intereste','interestp',240,
          '$18,000 × 8% × 2/12 = $240. Accrue interest for November and December.','计 11—12 月利息：$18,000 × 8% × 2/12 = $240。')
      ],
      subscription:[
        pair('focus-insurance','Independent case: A company paid $2,400 on July 1 for a two-year insurance policy and recorded an asset. No adjustments have been made. Prepare the December 31 adjustment.',
          '独立案例：7 月 1 日支付两年保险 $2,400，记入资产，此后未作调整。编制 12 月 31 日调整分录。','insurancee','insurance',600,
          'Six of 24 months have expired: $2,400 × 6/24 = $600. The remaining asset is $1,800.','24 个月中已到期 6 个月，费用 $600，剩余资产 $1,800。'),
        pair('focus-rent','Independent case: On October 1, a company prepaid $6,000 for five months of rent and recorded Prepaid Rent. Prepare the December 31 adjustment; no prior adjustments were made.',
          '独立案例：10 月 1 日预付五个月租金 $6,000，借记预付租金，此后未调整。编制 12 月 31 日调整分录。','rente','rent',3600,
          'October through December is three months: $6,000 × 3/5 = $3,600. Prepaid Rent remaining is $2,400.','10—12 月共 3 个月，费用 $3,600，预付租金剩余 $2,400。')
      ],
      receivables:[
        pair('focus-unearned','Independent case: On November 1, a company received $6,000 for five equal months of service starting immediately and credited Unearned Revenue. Prepare the December 31 adjustment; no prior adjustments were made.',
          '独立案例：11 月 1 日收取立即开始的五个月等量服务费 $6,000，贷记预收收入，此后未调整。编制 12 月 31 日调整分录。','unearned','revenue',2400,
          'Two months of service have been delivered: $6,000 × 2/5 = $2,400 revenue. Unearned Revenue remaining is $3,600.','已履约 2 个月，收入 $2,400，预收负债剩余 $3,600。'),
        pair('focus-interest','Independent case: A $24,000 note was issued on October 1 at 6% annual interest. No interest has been paid or recorded. Prepare the December 31 adjustment.',
          '独立案例：10 月 1 日借款 $24,000，年利率 6%，利息未付且未入账。编制 12 月 31 日调整分录。','intereste','interestp',360,
          '$24,000 × 6% × 3/12 = $360. Interest Expense and Interest Payable both increase.','计 3 个月利息 $360，同时增加利息费用与应付利息。')
      ]
    };
    const focus=focusCases[s.id].map(q=>({...q,inputAmount:true}));
    s.stages[3].questions.splice(11,0,...focus);
    s.stages[5].questions.push(shortQuestion('short-closing',
      'Why is Dividends closed to Retained Earnings rather than reported as an expense?',
      '为什么股利结转留存收益，而不作为费用报告？',
      'Dividends are distributions to owners, not costs of earning revenue. They reduce Retained Earnings without reducing net income.',
      '股利属于对所有者的分配，不属于取得收入的成本；它减少留存收益，不减少净利润。',
      ['Distribution to owners','Reduces RE, not net income']));
    s.stages[6].questions.push(shortQuestion('short-analysis',
      s.id==='studio'?'A company’s ROS rises, but its asset turnover falls. Must its ROA rise? Briefly explain.':
      s.id==='subscription'?'Why does the course use average total assets, rather than ending total assets, in ROA?':
      'The same employee collects cash, records receivables and reconciles the bank account. Suggest one control improvement.',
      s.id==='studio'?'销售净利率上升、总资产周转率下降，ROA 一定上升吗？简要解释。':
      s.id==='subscription'?'本课 ROA 为什么采用平均总资产而非期末总资产？':'同一员工收款、记应收并核对银行账户。提出一项内控改进。',
      s.id==='studio'?'No. ROA equals ROS multiplied by asset turnover, so the result depends on the relative changes in both ratios.':
      s.id==='subscription'?'Net income is earned throughout the period. Average assets better approximate the assets used to earn that income.':
      'Assign bank reconciliation to an employee who does not handle cash or record receivables. This separates custody, recording and independent checking.',
      s.id==='studio'?'不一定。ROA 等于净利率乘总资产周转率，取决于两者相对变化。':
      s.id==='subscription'?'净利润在整个期间取得；平均资产更接近期间用于取得收入的资产。':'将银行调节交给不收款、不记应收的员工，实现保管、记录与核对的职责分离。',
      s.id==='studio'?['ROA = ROS × asset turnover','Cannot determine without relative changes']:
      s.id==='subscription'?['Income covers a period','Average assets represent resources used']:['Independent reconciliation','Segregate duties']));
    s.stages[7].questions.push(shortQuestion('short-allowance',
      s.id==='subscription'?'Under the percentage-of-credit-sales method, should an existing credit balance in ADA be deducted when calculating bad debt expense?':
      'Under the allowance method, does writing off a specific receivable reduce net income or net receivables? Briefly explain.',
      s.id==='subscription'?'赊销百分比法计算坏账费用时，应减去 ADA 原有贷方余额吗？':'备抵法核销某笔应收，会减少净利润或净应收吗？简要解释。',
      s.id==='subscription'?'No. This method estimates the period’s bad debt expense directly from credit sales; the existing allowance balance is not deducted.':
      'Neither changes at write-off. The entry reduces Accounts Receivable and the allowance by equal amounts, with no new expense.',
      s.id==='subscription'?'不减。该方法按赊销额直接估计本期费用，不扣原准备余额。':'核销时两者均不变。应收与准备等额减少，不再确认费用。',
      s.id==='subscription'?['Expense = credit sales × loss rate','Do not deduct existing ADA']:['No new expense','Gross AR and ADA decrease equally']));
    const extra=s.stages[7],prefix='s'+(suites.indexOf(s)+1);
    for(const [suffix,value,unit,en,cn,values] of [
      ['aging',1400,'USD','ADA should have a $1,200 credit balance. Before adjustment it has a $200 debit balance. Compute bad debt expense.','ADA 目标贷余 $1,200，调整前借余 $200。计算坏账费用。',[1400,1000,1200]],
      ['pct',1000,'USD','Credit sales are $50,000, estimated losses 2%, and existing ADA $300 credit. Compute bad debt expense using the percentage-of-credit-sales method.','赊销 $50,000、坏账率 2%、ADA 原贷余 $300。按赊销百分比法计算坏账费用。',[1000,700,1300]],
      ['bank',5200,'USD','Bank balance $5,500; deposits in transit $500; outstanding checks $800. Book balance $5,300; unrecorded fee $100. Compute adjusted cash.','银行余额 $5,500、在途存款 $500、未兑现支票 $800；账面余额 $5,300、未记手续费 $100。求调节后现金。',[5200,5800,5400]],
      ['discount',8820,'USD','A $10,000 credit sale is followed by a $1,000 return. The customer pays within the 2/10, n/30 discount period. How much cash is collected?','赊销 $10,000 后退货 $1,000，客户在 2/10,n/30 折扣期内付款。实收现金多少？',[8820,8800,9000]]
    ]) {
      const q=extra.questions.find(q=>q.id===prefix+'-'+suffix);
      // Shuffled answer text identifies the old numeric alternatives without relying on indices.
      const oldTexts={
        aging:['1,200 − (−200) = 1,400 credit','1,200 − 200 = 1,000 credit','Exactly 1,200 credit'],
        pct:['50,000 × 2% = 1,000','1,000 − 300 = 700','1,000 + 300 = 1,300'],
        bank:['5,500 + 500 − 800 = 5,300 − 100 = 5,200','5,500 − 500 + 800 = 5,800','5,300 + 100 = 5,400'],
        discount:['(10,000 − 1,000) × 98% = 8,820','10,000 × 98% − 1,000 = 8,800','9,000 (no discount)']
      };
      const map=oldTexts[suffix].map((text,i)=>[text,values[i]]);
      replaceNumber(s,extra,q.id,(suffix==='bank'?'Slide supplement: ':'Independent case: ')+en,cn,value,unit,map);
    }
    s.stages[3].sub='Prepare the adjusting entries and calculate their amounts. Report the expense and remaining prepaid asset. The two dated independent cases do not enter the company ledger. Blank questions may be skipped.';
    s.stages[3].subCN='自行计算金额并编制调整分录，再填写费用和剩余预付资产。另有两道跨月独立案例，不计入公司账本。可以跳过未答题，随时提交已答内容。';
    s.stages[6].sub='Calculate the ratios to two decimal places. Enter percentages as 12.34 for 12.34%. Brief answers need only one or two English sentences.';
    s.stages[6].subCN='比率保留两位小数。12.34% 填 12.34；简答只需一两句英文。';
  }
  function LName(a){return accounts[a][0];}
  const categories = [
    ['asset','BS · Assets (incl. contra assets)','资产负债表 · 资产（含抵减）'],
    ['liability','BS · Liabilities','资产负债表 · 负债'],
    ['equity','BS · Beginning equity','资产负债表 · 原有权益'],
    ['revenue','IS · Revenue / contra revenue','利润表 · 收入 / 收入抵减'],
    ['expense','IS · Expenses','利润表 · 费用'],
    ['dividend','RE · Dividends','留存收益变动 · 股利']
  ];
  function fields(q) {
    if(q.type==='short')return [{key:q.id,correct:q.model,kind:'short',q}];
    if (q.type === 'entry') return [...(q.inputAmount ? [{key:q.id+'.amount',correct:String(q.lines[0].amount),kind:'number',q}] : q.calc ? [{key:q.id+'.calc',correct:q.calc.correct,kind:'calc',q}] : []),
      ...q.lines.flatMap((l,i) => [{key:q.id+'.'+i+'.account',correct:l.account,kind:'account',q,line:i}, {key:q.id+'.'+i+'.side',correct:l.side,kind:'side',q,line:i}, ...(q.inputLines?[{key:q.id+'.'+i+'.amount',correct:String(l.amount),kind:'number',q,line:i}]:[])])];
    return [{key:q.id,correct:q.correct,kind:q.type,q}];
  }
  const allFields = s => s.stages.flatMap(stage => stage.questions.flatMap(fields));
  const hasAnswer=value=>typeof value==='string'&&value.trim()!=='';
  function parseNumber(value) {
    if(!hasAnswer(value))return null;
    const v=value.trim().replace(/^\$\s*/,'').replace(/\s*(%|times|days|USD|\/share)$/i,'').trim();
    if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(v))return null;
    const n=Number(v.replace(/,/g,''));return Number.isFinite(n)?n:null;
  }
  function isCorrect(f,value) {
    if(f.kind==='short')return false;
    if(f.kind==='number'){const n=parseNumber(value);return n!==null&&round(n)===Number(f.correct);}
    return value===f.correct;
  }
  function migrateAnswers(s,raw,legacy=false) {
    const out={};
    for(const f of allFields(s))if(typeof raw?.[f.key]==='string')out[f.key]=raw[f.key].slice(0,4000);
    if(legacy)for(const q of s.stages.flatMap(st=>st.questions)) {
      if(q.inputAmount&&q.calc&&hasAnswer(raw?.[q.id+'.calc'])){
        const value=q.calc.options[Number(raw[q.id+'.calc'])]?.value;
        if(Number.isFinite(value))out[q.id+'.amount']=String(value);
      }
      if(q.legacyChoices&&hasAnswer(raw?.[q.id]))out[q.id]=q.legacyChoices[Number(raw[q.id])]??'';
    }
    return out;
  }
  function checkAttempt(s,a) {
    const checkedAnswers=Object.fromEntries(Object.entries(a.answers).filter(([,v])=>hasAnswer(v)));
    // Equivalent completed rows are canonicalized in the snapshot, leaving the editable draft untouched.
    for(const q of s.stages.flatMap(st=>st.questions).filter(q=>q.type==='entry'&&!q.id.endsWith('-recovery'))){
      const rows=q.lines.map((l,i)=>({account:checkedAnswers[q.id+'.'+i+'.account'],side:checkedAnswers[q.id+'.'+i+'.side'],amount:q.inputLines?parseNumber(checkedAnswers[q.id+'.'+i+'.amount']):l.amount}));
      if(q.lines.every(l=>{const i=rows.findIndex(r=>r.account===l.account&&r.side===l.side&&r.amount===l.amount);if(i<0)return false;rows.splice(i,1);return true;}))
        q.lines.forEach((l,i)=>{checkedAnswers[q.id+'.'+i+'.account']=l.account;checkedAnswers[q.id+'.'+i+'.side']=l.side;if(q.inputLines)checkedAnswers[q.id+'.'+i+'.amount']=String(l.amount);});
    }
    return {...a,checkedAnswers,checkedDraft:{...a.answers},checks:(a.checks||0)+1};
  }
  function grade(s, answers) {
    const details = allFields(s).filter(f=>f.kind!=='short').map(f => ({...f, answer:answers[f.key] ?? '', answered:hasAnswer(answers[f.key]), correctAnswer:f.correct, ok:isCorrect(f,answers[f.key])}));
    const good = details.filter(f => f.ok).length;
    const answered=details.filter(f=>f.answered).length;
    return {score:answered?Math.round(good / answered * 100):null, good, answered,total:details.length, blank:details.length-answered, details,
      stages:s.stages.map(stage => {const keys = new Set(stage.questions.flatMap(fields).map(f=>f.key)); const d=details.filter(f=>keys.has(f.key)); return {title:stage.title,good:d.filter(f=>f.ok).length,answered:d.filter(f=>f.answered).length,total:d.length};})};
  }
  const solution = s => Object.fromEntries(allFields(s).map(f=>[f.key,f.correct]));
  function validate(s) {
    const errors=[];
    for (const e of [...s.events,...s.adjustments,...s.close]) {
      const d=round(e.lines.reduce((v,l)=>v+(l.side==='dr'?l.amount:-l.amount),0));
      if (d !== 0) errors.push(`${e.id} not balanced: ${d}`);
    }
    for (const label of ['begin','unadjusted','adjusted','closed']) if (round(Object.values(s[label]).reduce((a,b)=>a+b,0)) !== 0) errors.push(label+' trial balance not equal');
    const f=s.financials;
    if (round(f.assets-f.liabilities-f.equity)) errors.push('balance sheet not equal');
    if (round(-(s.closed.re || 0)) !== f.endRE) errors.push('RE mismatch');
    for (const [a,v] of Object.entries(s.closed)) if (['revenue','contraRevenue','expense','dividend'].includes(accounts[a][2]) && Math.abs(v)>0.001) errors.push(a+' not closed');
    if (s.adjusted.cash!==s.closed.cash) errors.push('closing changed cash');
    return errors;
  }
  return {accounts, accountOrder, orderedAccounts, suites, categories, money, round, post, tAccount, statements, fields, allFields, grade, solution, validate, entryAmount,hasAnswer,parseNumber,isCorrect,migrateAnswers,checkAttempt};
});
