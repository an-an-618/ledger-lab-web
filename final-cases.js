/* Complete case data and eight independently graded subparts per case. */
(() => {
  'use strict';
  const F=window.FINAL;
  const num=(en,cn,answer,working,workingCN,unit='USD')=>({en,cn,answer,working,workingCN,unit,type:'number',points:1});
  const choose=(en,cn,opts,answer,working,workingCN)=>({en,cn,options:opts.map(s=>{const [en,cn]=s.split('|');return {en,cn:cn||en};}),answer:String(answer),working,workingCN,type:'choice',points:1});
  function add(paper,id,topic,en,cn,data,parts,chain){F.questions.push({id:'final-'+paper+'-case-'+id,paper,type:'case',topic,en,cn,data,parts:parts.map((p,i)=>({...p,id:'p'+(i+1)})),chain,points:8});}
  add('a','cycle','adjustments','Northlight Services: transaction → adjustment → statements','北光服务：交易、调整与报表',[
    ['Basis','New company, Jan 1–Dec 31. USD. Accrual basis. All opening balances zero; ignore tax.','新公司，全年，美元，权责制，期初全零，忽略税。'],
    ['Financing','Issue shares for cash 80,000 Jan 1; borrow 20,000 July 1 at annual 6%, interest unpaid at year-end.','1月1日发行股票收80,000；7月1日借20,000年率6%，年末利息未付。'],
    ['Assets','Jan 1 pay 12,000 for 12 months rent; buy equipment for 30,000, residual 3,000, life 3 years, SL, usable Jan 1; buy supplies for cash 4,000, ending unused 1,000.','1月1日付全年租金12,000；设备30,000、残值3,000、寿命3年、直线全年可用；耗材付4,000，剩1,000。'],
    ['Operations','Earn services 100,000: cash 70,000 and AR 30,000. Collect 20,000 of that AR. Pay wages 40,000; additional wages 5,000 incurred but unpaid. Utilities 3,000 incurred and unpaid.','服务收入100,000＝收现70,000＋赊销30,000；另收AR20,000。付工资40,000，另未付5,000；水电3,000未付。'],
    ['Distribution','Pay dividends 6,000. No other transactions, payments or adjustments. Close directly to RE.','付股利6,000，无其他交易或调整，直接结转RE。']
  ],[
    num('Annual rent expense','全年租金费用',12000,'12,000 × 12/12 = 12,000.','全年租期全部耗用；Dr Rent Expense / Cr Prepaid Rent。'),
    num('Supplies expense','耗材费用',3000,'4,000 − 1,000 = 3,000.','可用减剩余，借费用贷耗材。'),
    num('Depreciation expense','全年折旧费用',9000,'(30,000 − 3,000)/3 = 9,000.','先扣残值；借折旧费贷累计折旧。'),
    num('Accrued interest expense/payable','应计利息费用及应付',600,'20,000 × 6% × 6/12 = 600.','7月1日至12月31日6个月，借利息费贷应付息。'),
    num('Net income after all adjustments','全部调整后净利润',27400,'100,000 − (12,000+3,000+9,000+45,000+3,000+600) = 27,400.','工资45,000包含已付40,000与应计5,000；总费用72,600。'),
    num('Ending retained earnings after closing','结账后期末RE',21400,'0 + 27,400 − 6,000 = 21,400.','股利不是费用，但减少RE。'),
    num('Ending total assets, net of depreciation','期末净资产总额',130000,'Cash 98,000 + AR 10,000 + supplies 1,000 + equipment net 21,000 = 130,000.','现金按所有收付款逐项汇总；预付租金全耗用。'),
    num('Ending total liabilities','期末负债总额',28600,'Note 20,000 + wages payable 5,000 + utilities payable 3,000 + interest payable 600 = 28,600.','权益80,000＋21,400＝101,400；负债加权益130,000，与资产勾稽。')
  ],['Record cash and credit events separately → post balances.','Adjust prepaid items, depreciation and unpaid costs → NI 27,400.','Close revenue/expenses/dividends → RE 21,400.','BS equality: 130,000 = 28,600 + 101,400. CFO 34,000, CFI −30,000, CFF 94,000 → cash 98,000.']);
  add('b','cycle','adjustments','Willow Services: prepaid assets, deferred revenue and closing','柳岸服务：预付、预收与结账',[
    ['Basis','New company, calendar year. USD; no tax. All balances start at zero.','新公司，全年，美元，不考虑税，期初为零。'],
    ['Financing','Shares issued Jan 1 for cash 120,000. Borrow 30,000 Oct 1 at annual 8%; interest unpaid at Dec 31. Dividends paid 10,000.','1月1日股东投入120,000；10月1日借30,000年率8%，年末未付息；付股利10,000。'],
    ['Assets','Equipment 48,000 bought and usable Jan 1, residual 8,000, life 5 years, SL. Supplies bought for cash 6,000; unused 2,000. Insurance prepaid Oct 1: 12,000 for 12 months.','1月1日设备48,000、残值8,000、5年直线；耗材付6,000剩2,000；10月1日预付全年保险12,000。'],
    ['Operations','Earn services 140,000: cash 90,000 and credit 50,000. Collect 35,000 from AR. Cash advance for future services 18,000; 6,000 of this earned by Dec 31.','服务140,000＝现金90,000＋赊销50,000；收AR35,000。另预收18,000，其中年末已赚6,000。'],
    ['Expenses','Cash wages 65,000; accrued unpaid wages 7,000. Cash utilities 6,000; unpaid utilities 1,000. No other events.','付工资65,000，另应计7,000；付水电6,000，另应计1,000；无其他事项。']
  ],[
    num('Revenue adjustment for the advance','预收款转收入调整额',6000,'Dr Unearned Revenue 6,000 / Cr Revenue 6,000.','只转已完成部分；剩余预收12,000。'),
    num('Expired insurance expense','保险费用',3000,'12,000 × 3/12 = 3,000.','剩余预付9,000。'),
    num('Supplies expense','耗材费用',4000,'6,000 − 2,000 = 4,000.','剩余2,000仍是资产。'),
    num('Annual depreciation','全年折旧',8000,'(48,000 − 8,000)/5 = 8,000.','期末设备净值40,000。'),
    num('Accrued interest','应计利息',600,'30,000 × 8% × 3/12 = 600.','仅10月至12月3个月。'),
    num('Adjusted net income','调整后NI',51400,'146,000 − (72,000+7,000+8,000+4,000+3,000+600) = 51,400.','收入含原140,000及已赚预收6,000；工资72,000，水电7,000。'),
    num('Ending RE','期末RE',41400,'51,400 − 10,000 = 41,400.','直接结转后临时账户归零。'),
    num('Ending total assets','期末资产总额',212000,'Cash146,000 + AR15,000 + insurance9,000 + supplies2,000 + net equipment40,000 = 212,000.','负债50,600，权益161,400，合计212,000。')
  ],['Separate earned revenue from cash advance → 146,000 revenue.','Allocate costs and accrue unpaid amounts → 94,600 expense.','NI 51,400 → RE 41,400 → equity 161,400.','Check Cash 146,000 and BS: assets212,000 = liabilities50,600 + equity161,400.']);

  add('a','receivables','receivables','Harbor Retail: revenue, allowance roll-forward and bank reconciliation','港湾零售：收入、准备滚动与银行对账',[
    ['Sales','Gross sales 260,000, returns 10,000, discounts 5,000. Credit sales 200,000.','总销售260,000、退货10,000、折扣5,000；赊销200,000。'],
    ['Allowance','Beginning ADA 1,200 credit; write-offs 3,000; recoveries restored 1,000. No earlier bad-debt estimate this year.','期初ADA贷1,200，核销3,000，收回先恢复1,000，本年尚未估计坏账。'],
    ['Aging','Final gross AR after write-offs, recoveries and bank corrections: current 30,000 at 2%; overdue 16,000 at 6%; old 4,000 at 40%.','核销、收回与银行更正后最终AR：30,000×2%；16,000×6%；4,000×40%。'],
    ['Bank','Bank statement 19,000; deposits in transit 3,000; outstanding checks 1,200; bank erroneously deducted 200 belonging to another customer.','银行19,000，在途3,000，未兑现1,200，银行误扣他人200。'],
    ['Books','Book cash 21,800; unrecorded fee 300; NSF customer check 500. No other reconciling items.','账簿现金21,800，未记手续费300、客户NSF500，无其他差异。']
  ],[
    num('Net sales','净销售',245000,'260,000−10,000−5,000 =245,000.','坏账费用不作为销售退货扣减。'),
    num('Unadjusted ADA, credit positive/debit negative','调整前ADA（贷正借负）',-800,'1,200−3,000+1,000 =−800.','恢复会贷ADA，核销借ADA。'),
    num('Required ending ADA','目标期末ADA',3160,'30,000×2%+16,000×6%+4,000×40%=3,160.','分层相乘求和。'),
    num('Aging bad-debt adjustment','账龄法坏账费用调整额',3960,'3,160−(−800)=3,960.','借Bad Debt Expense贷ADA。'),
    num('Ending net AR','期末净应收',46840,'50,000−3,160=46,840.','使用目标准备，不是调整额。'),
    num('Adjusted bank balance','调整后银行余额',21000,'19,000+3,000−1,200+200=21,000.','银行误扣应加回。'),
    num('Adjusted book cash','调整后账簿现金',21000,'21,800−300−500=21,000.','两端一致才调节完成。'),
    choose('Entry for the NSF check','NSF补记分录',['Dr Cash500 / Cr AR500|借现金贷应收','Dr AR500 / Cr Cash500|借应收贷现金','Dr Sales Returns500 / Cr Cash500|借退货贷现金','No entry|不记'],1,'Restore the unpaid customer receivable; reverse cash collection.','客户尚欠款，不是退货。')
  ],['Net sales determines revenue; aging determines net AR.','Roll ADA before estimating: 1,200−3,000+1,000=−800.','Target3,160 → expense3,960 → netAR46,840.','Reconcile bank and books to21,000; only book corrections need company entries.']);
  add('b','receivables','receivables','Cedar Trading: two allowance estimates and cash corrections','杉木贸易：两种坏账估计与现金更正',[
    ['Sales','Gross sales500,000; returns16,000; discounts4,000. Credit sales400,000. Compare aging with 2% of credit sales independently.','总销售500,000，退货16,000，折扣4,000，赊销400,000；独立比较账龄与赊销2%。'],
    ['Allowance','Beginning ADA1,500 credit; write-offs6,000; recoveries restored2,000; no earlier estimate.','期初ADA贷1,500，核销6,000，恢复收回2,000，尚未估计。'],
    ['Aging','Final AR after all corrections:55,000 at2%;10,000 at16%;5,000 at80%.','全部更正后AR：55,000×2%；10,000×16%；5,000×80%。'],
    ['Bank','Bank33,000; deposits in transit4,500; outstanding checks3,000.','银行33,000；在途4,500；未兑现3,000。'],
    ['Books','Books34,000; bank collected note principal1,000 and interest300; fee200; NSF600. None yet recorded.','账簿34,000；银行代收票据本金1,000与利息300；手续费200；NSF600；都未记。']
  ],[
    num('Net sales','净销售',480000,'500,000−16,000−4,000=480,000.','先区分收入抵减与坏账费用。'),
    num('Unadjusted ADA, signed credit balance','调整前ADA（贷正借负）',-2500,'1,500−6,000+2,000=−2,500.','借余额为负。'),
    num('Bad debt expense under aging','账龄法费用',9200,'Target6,700−(−2,500)=9,200.','目标=1,100+1,600+4,000。'),
    num('Bad debt expense under 2% credit-sales method, independent alternative','独立改用赊销2%的费用',8000,'400,000×2%=8,000.','不同方案独立比较，不把两种调整叠加。'),
    num('Net AR under the aging alternative','账龄方案净AR',63300,'70,000−6,700=63,300.','扣目标ADA。'),
    num('Adjusted bank cash','银行端调后现金',34500,'33,000+4,500−3,000=34,500.','未兑现减，在途加。'),
    num('Adjusted book cash','账簿端调后现金',34500,'34,000+1,000+300−200−600=34,500.','代收本金减少票据，利息增加收入，手续费增加费用，NSF恢复AR。'),
    choose('NSF correction of 600','NSF600的更正',['Dr Cash / Cr Revenue|借现金贷收入','Dr AR / Cr Cash|借应收贷现金','Dr ADA / Cr AR|借准备贷应收','Dr Interest Expense / Cr Cash|借利息费贷现金'],1,'An NSF reverses a failed collection, not a write-off.','退票不等于坏账核销。')
  ],['Compute revenue480,000 and signed ADA−2,500.','Compare aging expense9,200 versus credit-sales expense8,000 as separate policies.','Aging target6,700 → net AR63,300.','Both cash reconciliations34,500; distinguish principal, interest, fee and NSF entries.']);

  add('a','inventory-assets','inventory','Peak Goods: cost layers → margins → asset disposal','峰谷商品：成本层、毛利与资产处置',[
    ['Inventory','Periodic system: BI100 units at20; buy100 at24 and200 at30. Sell250 units. No returns, freight or other inventory transactions.','定期：期初100×20；购100×24及200×30；卖250件；无其他存货事项。'],
    ['NRV','For the FIFO ending inventory as a whole, expected selling price4,800 and selling costs600. Apply LCNRV to this group.','FIFO期末整组存货预计售价4,800、销售费用600，按该组比较成本与NRV。'],
    ['Equipment','A separate machine: purchase38,000, freight2,000, installation4,000; residual4,000; life4 years; SL. Sold for26,000 exactly after two full years, depreciation updated.','另一设备购价38,000、运费2,000、安装4,000，残值4,000，4年直线；整2年后卖26,000，已补折旧。']
  ],[
    num('FIFO COGS before NRV write-down','减值前FIFO COGS',5900,'100×20+100×24+50×30=5,900.','最旧成本先计销售。'),
    num('FIFO EI at cost','FIFO成本EI',4500,'150×30=4,500.','总池10,400减COGS5,900。'),
    num('LIFO COGS','LIFO COGS',7200,'200×30+50×24=7,200.','最新成本先流出。'),
    num('Periodic weighted-average COGS','定期WA COGS',6500,'10,400/400=26 per unit;250×26=6,500.','均价不提前取整。'),
    num('FIFO EI after LCNRV','FIFO减值后EI',4200,'NRV4,800−600=4,200; min(4,500,4,200)=4,200.','减值300增加费用或COGS，依题设政策。'),
    num('Capitalized equipment cost','设备资本化成本',44000,'38,000+2,000+4,000=44,000.','必要准备均归设备。'),
    num('Annual SL depreciation','年直线折旧',10000,'(44,000−4,000)/4=10,000.','两年累计20,000。'),
    num('Disposal gain, positive for gain / negative for loss','处置损益（利得正、损失负）',2000,'26,000−(44,000−20,000)=2,000.','CFO减利得2,000；CFI列收款26,000。')
  ],['Available cost10,400 → cost-flow choice → COGS / EI and margin.','FIFO EI4,500 → NRV4,200 → write-down300.','Equipment cost44,000 → accumulated depreciation20,000 → BV24,000.','Proceeds26,000 → gain2,000 → remove gain from CFO and classify all proceeds in CFI.']);
  add('b','inventory-assets','inventory','River Goods: falling prices and a changed depreciation estimate','江流商品：跌价成本层与折旧估计变更',[
    ['Inventory','Periodic: BI100 units at30; buy200 at24 and100 at20; sell250 units. No other transactions.','定期：期初100×30；购200×24及100×20；卖250，无其他事项。'],
    ['NRV','For FIFO EI as one group, expected selling price3,000, selling costs300.','FIFO整组期末预计售价3,000、销售费用300。'],
    ['Equipment','Separate equipment cost50,000, residual5,000, original SL life5 years. After two full years, remaining life revised to4 years, residual3,000. Sell for26,000 at the end of the next full year.','另设备50,000，残值5,000，原5年直线。整2年后剩余寿命改4年、残值3,000；再整1年后卖26,000。']
  ],[
    num('FIFO COGS','FIFO COGS',6600,'100×30+150×24=6,600.','跌价时旧成本更高。'),
    num('LIFO COGS','LIFO COGS',5600,'100×20+150×24=5,600.','最近低价成本先流出。'),
    num('Periodic WA COGS','WA COGS',6125,'9,800/400=24.5;250×24.5=6,125.','总成本9,800。'),
    num('FIFO EI after LCNRV','减值后FIFO EI',2700,'Cost EI3,200; NRV3,000−300=2,700.','比较较低值，减值500。'),
    num('Equipment BV immediately before estimate change','估计变更前设备BV',32000,'50,000−2×9,000=32,000.','原年折旧(50,000−5,000)/5=9,000。'),
    num('Revised annual depreciation','变更后年折旧',7250,'(32,000−3,000)/4=7,250.','向未来分配剩余成本。'),
    num('Equipment BV at disposal','处置日设备BV',24750,'32,000−7,250=24,750.','先补一整年折旧。'),
    num('Disposal gain (loss negative)','处置损益（损失负）',1250,'26,000−24,750=1,250.','收款全额为CFI，利得从间接CFO扣除。')
  ],['Falling prices reverse the usual FIFO/LIFO margin comparison.','Cost allocation and LCNRV are separate steps.','Original depreciation9,000/year → BV32,000 → revised7,250/year.','Disposal BV24,750 → gain1,250 → different profit and cash-flow amounts.']);

  add('a','bonds-equity','bonds','Summit Finance: discount bonds and shareholder distributions','山巅融资：折价债券与股东分配',[
    ['Bond pricing','Face100,000; annual coupon8%; 2 years; semiannual. Annual market10%. Provided factors at5% for4 periods: PV0.82270, PVA3.54595. Round issuance and each interest expense to whole USD.','面值100,000，年票面8%，2年半年付；市场年10%。每期5%、4期，PV0.82270、PVA3.54595。发行价及每期费用取整美元。'],
    ['Retirement','After the second coupon and its amortization, redeem at101% of face, no separate accrued interest. Use the rounded carrying schedule.','第二次付息并摊销后按面值101%赎回，无另计应计息，使用逐期取整表。'],
    ['Equity, independent','Issue2,000 common shares at12, par2. Later a small10% stock dividend is declared on10,000 outstanding shares, par2, market12. Separately, cumulative preferred:2,000 shares, par20, annual6%, two prior years in arrears; total cash dividend8,000.','独立权益小问：发2,000股售价12面值2。另10,000流通股宣告小额10%股票股利，面值2市价12。另累积优先股2,000×面值20×年6%，欠两年，本次现金股利8,000。']
  ],[
    num('Bond issue price, whole USD','债券发行价（整美元）',96454,'4,000×3.54595+100,000×0.82270=96,453.8 →96,454.','票息4,000与本金都按市场率折现。'),
    num('First-period interest expense, whole USD','首期利息费（整美元）',4823,'96,454×5%=4,822.7 →4,823.','Dr Interest Expense4,823 / Cr Cash4,000 / Cr Discount823。'),
    num('First-period ending carrying amount','首期末BV',97277,'96,454+4,823−4,000=97,277.','折价摊销使净负债增加。'),
    num('Retirement loss after period two','第二期后赎回损失',2859,'Period2 expense97,277×5%=4,864; BV98,141; price101,000−98,141=2,859.','先摊销，再比赎回价。'),
    num('APIC from common share issue','普通股发行APIC',20000,'2,000×(12−2)=20,000.','现金24,000，股本4,000。'),
    num('RE decrease for small stock dividend','小额股票股利RE转出',12000,'10,000×10%×12=12,000.','新股1,000，股本增加2,000，APIC增加10,000。'),
    num('Cash dividend allocated to common','本次普通股现金股利',800,'Preferred2,000×20×6%×3=7,200;8,000−7,200=800.','两年积欠加本年，先满足优先。'),
    choose('US GAAP classification of coupon cash and dividends paid','US GAAP票息付现与现金股利分类',['Both CFF|都筹资','Coupon CFO; dividends CFF|票息经营，股利筹资','Coupon CFI; dividends CFO|票息投资，股利经营','Both CFO|都经营'],1,'Interest paid is operating; owner distribution is financing.','本金赎回另为CFF，勿混进票息。')
  ],['Market discounting → issue96,454 → first expense4,823/BV97,277.','Second expense4,864 → BV98,141 → retirement loss2,859.','Share proceeds split into par and APIC; stock dividend transfers RE internally.','Cash couponCFO, bond principalCFF, share issueCFF, cash dividendsCFF.']);
  add('b','bonds-equity','bonds','Aurora Finance: premium bonds, treasury stock and split-adjusted EPS','曙光融资：溢价债券、库存股与EPS',[
    ['Bonds','Face100,000, annual coupon10%, two years, semiannual; market annual8%. Factors4%,4 periods: PV0.85480, PVA3.62990. Round issue price and each interest expense to whole USD. After second coupon retire at102% of face.','面值100,000，年票面10%，2年半年付，市场年8%。4%、4期因子PV0.85480，PVA3.62990。发行及各期费用整美元；第二次付息后102%赎回。'],
    ['Treasury, independent','Repurchase500 shares at16; resell200 of these shares at19. Cost method; no other treasury transactions.','独立库存股：回购500股每股16，再售其中200股每股19；成本法，无其他库存股。'],
    ['EPS, independent','20,000 common shares outstanding Jan1; issue10,000 Jul1; no treasury shares in this EPS scenario. 2-for-1 split Nov1. NI80,000; preferred dividends5,000. Apply retrospective split adjustment.','独立EPS：1月1日20,000股，7月1日增10,000，无库存股；11月1日1拆2；NI80,000，优先股利5,000，拆股追溯调整。']
  ],[
    num('Bond issuance price','债券发行价',103630,'5,000×3.62990+100,000×0.85480=103,629.5 →103,630.','因子按题给精度。'),
    num('First-period interest expense','首期利息费',4145,'103,630×4%=4,145.2 →4,145.','现金票息5,000，溢价摊销855。'),
    num('First ending carrying amount','首期末BV',102775,'103,630+4,145−5,000=102,775.','溢价下降。'),
    num('Retirement loss after second coupon (gain negative)','第二次付息后赎回损失（利得负）',114,'Period2 expense4,111; endingBV101,886;102,000−101,886=114.','先摊销第二期889，再赎回。'),
    num('APIC—Treasury from resale','再售库存股APIC',600,'200×(19−16)=600.','无净利润利得。'),
    num('Ending treasury stock cost','期末库存股成本',4800,'(500−200)×16=4,800.','权益抵减，不是资产。'),
    num('Split-adjusted weighted average common shares','拆股后时间加权均股',50000,'20,000×2×6/12+30,000×2×6/12=50,000.','拆股对拆前股数追溯翻倍，增发仍按半年权重。','shares'),
    num('Basic EPS','基本EPS',1.5,'(80,000−5,000)/50,000=1.50.','权益发行／回购与拆股不能当作收入。','USD/share')
  ],['Premium issue103,630 → expense below coupon → declining BV.','Second BV101,886 → retirement loss114.','Treasury resale difference600 goes to APIC, not NI.','Split-adjusted weighted shares50,000 → common earnings75,000 → EPS1.50.']);

  add('a','cashflow','cashflow','Fieldstone: rebuild all three cash-flow sections','田石公司：还原三段现金流',[
    ['Income statement','Sales300,000; COGS180,000; other operating expenses45,000 (includes depreciation12,000); interest expense3,000; income tax expense12,000; equipment disposal gain5,000. NI65,000.','销售300,000、COGS180,000、其他经营费用45,000含折旧12,000、利息费3,000、税费12,000、设备利得5,000；NI65,000。'],
    ['Operating changes','AR +10,000; inventory +8,000; operating AP +6,000; wages payable +2,000; tax payable −1,000. No other operating balance changes. No write-offs or noncash operating exchanges.','经营变动：AR＋10,000、存货＋8,000、AP＋6,000、应付工资＋2,000、应付税−1,000；无其他变动、核销或经营非现金交换。'],
    ['Investing','Sell equipment for cash15,000; buy equipment for cash40,000. Separately acquire land25,000 by issuing shares (noncash).','卖设备收15,000，买设备付40,000；另股份换土地25,000非现金。'],
    ['Financing','Cash share issue30,000; borrow20,000; repay loan principal10,000; pay dividends8,000. Opening cash50,000. Use course US GAAP.','现金发行股票30,000、借20,000、还本金10,000、付股利8,000；期初现金50,000，US GAAP。']
  ],[
    num('Customer collections','收客户现金',290000,'300,000−10,000=290,000.','没有预收和核销，AR增加需扣。'),
    num('Cash paid to suppliers','付供应商现金（填正付款额）',182000,'180,000+8,000−6,000=182,000.','采购188,000，AP增加部分未付。'),
    num('Cash paid for other operating expenses, excluding interest and tax','其他经营费用现金付款（不含利息税）',31000,'45,000−12,000−2,000=31,000.','先除非现金折旧，再减应付工资增加。'),
    num('CFO, signed net amount','CFO净额（流出负）',61000,'65,000+12,000−5,000−10,000−8,000+6,000+2,000−1,000=61,000.','直接法：290,000−182,000−31,000−3,000−13,000＝61,000。'),
    num('CFI, signed','CFI净额',-25000,'15,000−40,000=−25,000.','股份换土地不计现金。'),
    num('CFF, signed','CFF净额',32000,'30,000+20,000−10,000−8,000=32,000.','本金和股利均筹资。'),
    num('Ending cash','期末现金',118000,'50,000+61,000−25,000+32,000=118,000.','现金净增68,000。'),
    num('Course FCF','课程FCF',13000,'61,000−40,000−8,000=13,000.','CapEx为购买设备的现金40,000，不包括非现金土地。')
  ],['Accrual sales/COGS/expenses → collections and cash payments.','IndirectNI65,000 → remove noncash/disposal effects → CFO61,000.','CFI−25,000 and CFF32,000; disclose noncash land25,000 separately.','Opening50,000 + net68,000 = closing118,000; FCF13,000.']);
  add('b','cashflow','cashflow','Bluehaven: working capital, disposal loss and noncash exchange','蓝湾公司：营运资本、处置损失与非现金交换',[
    ['Income statement','Sales420,000; COGS250,000; other operating expenses60,000 including depreciation18,000; interest6,000; tax18,000; disposal loss4,000; NI82,000.','销售420,000，COGS250,000，其他费用60,000含折旧18,000，利息6,000，税18,000，处置损失4,000，NI82,000。'],
    ['Operating changes','AR −12,000; inventory +15,000; operating AP −5,000; prepaid operating expenses +3,000; wages payable +4,000; tax payable +2,000. These inventory movements EXCLUDE a separate noncash exchange below. No other changes.','AR−12,000，经营存货＋15,000，AP−5,000，经营预付＋3,000，工资应付＋4,000，税应付＋2,000。存货变动已排除下面非现金交换，无其他变动。'],
    ['Investing','Sell equipment for11,000 cash (loss already in NI). Buy equipment55,000 cash. Separately exchange inventory carrying cost10,000 for equipment with no gain/loss and no cash.','设备卖11,000（损失已计NI），买设备付55,000；另库存成本10,000换设备，无损益无现金。'],
    ['Financing','New loan40,000; principal repaid15,000; repurchase shares12,000; cash dividends10,000. Opening cash30,000. US GAAP.','借40,000，还本金15,000，回购12,000，股利10,000，期初现金30,000，US GAAP。']
  ],[
    num('Cash collections','客户收款',432000,'420,000−(−12,000)=432,000.','应收减少说明收款超本期销售。'),
    num('Supplier cash payments','付供应商（正付款额）',270000,'250,000+15,000−(−5,000)=270,000.','AP减少说明还了以前的赊购款。'),
    num('Other operating expense cash paid, excluding tax/interest','其他经营费用现金付款（不含税息）',41000,'60,000−18,000+3,000−4,000=41,000.','预付增加加付款，应付增加减付款。'),
    num('CFO','CFO净额',99000,'82,000+18,000+4,000+12,000−15,000−5,000−3,000+4,000+2,000=99,000.','直接：432,000−270,000−41,000−6,000−16,000=99,000。'),
    num('CFI','CFI净额',-44000,'11,000−55,000=−44,000.','非现金存货换设备10,000不再计入CFO/CFI。'),
    num('CFF','CFF净额',3000,'40,000−15,000−12,000−10,000=3,000.','借还本金、回购和付股利都是筹资。'),
    num('Ending cash','期末现金',88000,'30,000+99,000−44,000+3,000=88,000.','与资产负债表现金核对。'),
    num('Course FCF','课程FCF',34000,'99,000−55,000−10,000=34,000.','非现金设备取得不能重复当现金CapEx。')
  ],['Remove noncash exchange from the operating inventory movement.','Direct and indirect methods both give CFO99,000.','Disposal loss4,000 added back; cash proceeds11,000 classified CFI.','Cash88,000 reconciles; FCF34,000 after cashCapEx and dividends.']);

  add('a','analysis','analysis','Maple Group: ratios, liquidity and income quality','枫叶集团：效率、偿债与利润质量',[
    ['Income / position','Net sales600,000; COGS360,000; NI60,000. Assets beginning250,000/ending350,000; net AR40,000/60,000; inventory30,000/50,000.','净销售600,000，COGS360,000，NI60,000；资产250,000→350,000；净AR40,000→60,000；存货30,000→50,000。'],
    ['Liquidity / debt','Ending current assets150,000 (cash20,000, netAR60,000, inventory50,000, prepaid20,000); current liabilities100,000; total liabilities210,000.','期末CA150,000＝现金20,000＋净AR60,000＋存货50,000＋预付20,000；CL100,000，总负债210,000。'],
    ['Cash / shares','CFO75,000; cash CapEx40,000; cash dividends15,000. Weighted common shares20,000; preferred dividends0.','CFO75,000，现金CapEx40,000，股利15,000，均普通股20,000，无优先股利。'],
    ['Conventions','Use NI/average assets for ROA; net sales/average NET AR; 360 days for collection;365 for inventory days. Ratios not annualized.','ROA用NI/均资产；AR周转用净销售/平均净AR；收账360、存货365天；不年化。']
  ],[
    num('ROS / net profit margin, enter percent value','ROS（百分数填10而非0.10）',10,'60,000/600,000×100=10%.','以净销售为分母。','%'),
    num('ROA under stated NI definition, percent','题设NI口径ROA百分数',20,'60,000/300,000×100=20%.','均资产(250,000+350,000)/2。','%'),
    num('Total asset turnover','总资产周转',2,'600,000/300,000=2.00.','ROS×周转=ROA。','times'),
    num('Collection period','平均收账期',30,'AR turnover600,000/50,000=12;360/12=30.','平均净应收50,000。','days'),
    num('Inventory days','存货天数',40.56,'Turnover360,000/40,000=9;365/9=40.56.','COGS分子与365天。','days'),
    num('Current ratio','流动比率',1.5,'150,000/100,000=1.50.','应检查CA组成，不只看总值。','times'),
    num('Debt-to-assets ratio, percent','负债资产比百分数',60,'210,000/350,000×100=60%.','采用期末存量对期末存量。','%'),
    num('Quality of income ratio','利润质量比率',1.25,'75,000/60,000=1.25.','需解释折旧、应收、存货、应付的现金驱动；不自动断言优质。','times')
  ],['Sales and margin → NI; averaged assets → ROA and turnover.','AR12 turns/30 days and inventory9 turns/40.56 days → working capital.','Current1.5 and debt60% → examine composition and maturities.','CFO/NI1.25; FCF20,000; EPS3.00. Compare definitions and notes before concluding.']);
  add('b','analysis','analysis','Seabright Group: common-size, payroll and cash coverage','海明集团：共同比、工资与现金覆盖',[
    ['Performance','Net sales800,000; COGS520,000; NI80,000. Assets400,000→600,000; netAR60,000→100,000; inventory50,000→80,000.','净销售800,000，COGS520,000，NI80,000；资产400,000→600,000；净AR60,000→100,000；存货50,000→80,000。'],
    ['Cash / equity','CFO120,000; cashCapEx80,000; cash dividends20,000. Preferred dividend8,000; weighted common shares30,000.','CFO120,000，CapEx80,000，现金股利20,000；优先股利8,000；均普通股30,000。'],
    ['Payroll, independent','Gross wages86,000, income tax withheld10,000, employeeFICA6,000, employerFICA6,000; no other taxes. Payroll data is already included in the NI above, do not subtract again.','独立工资：总86,000，代扣税10,000，员工FICA6,000，雇主FICA6,000，无其他税；该工资已计上面NI，不再重复减。'],
    ['Conventions','ROA=NI/average assets; AR days360; inventory days365. Round final answers to2 decimals.','ROA用NI/均资产，AR360天，存货365天，末步保留两位。']
  ],[
    num('Gross profit margin, percent','毛利率百分数',35,'(800,000−520,000)/800,000×100=35%.','COGS占比65%，毛利占比35%。','%'),
    num('ROA, percent','ROA百分数',16,'80,000/500,000×100=16%.','均资产500,000。','%'),
    num('Collection days','收账天数',36,'800,000/80,000=10;360/10=36.','平均净AR80,000。','days'),
    num('Inventory days','存货天数',45.63,'520,000/65,000=8;365/8=45.625→45.63.','未提前舍入均值或周转。','days'),
    num('Capital acquisition coverage','资本支出覆盖比率',1.5,'120,000/80,000=1.50.','分母现金CapEx，不是固定资产余额。','times'),
    num('Basic EPS','基本EPS',2.4,'(80,000−8,000)/30,000=2.40.','减优先股利，不减普通现金股利。','USD/share'),
    num('Net employee cash pay','员工净实收',70000,'86,000−10,000−6,000=70,000.','个人代扣归负债，雇主FICA不扣员工工资。'),
    num('Total employer payroll cost','企业总人工成本',92000,'86,000+6,000=92,000.','不再加代扣16,000；期末解释现金、费用与负债差异。')
  ],['Common-size margin35% → ROA16%; definitions specify comparison basis.','Net AR10 turns/36 days; inventory8 turns/45.63 days.','CapEx coverage1.5 and courseFCF20,000; EPS2.40 after preferred dividends.','Gross wages86,000 → net pay70,000; employer cost92,000 → separate cash and payable entries.']);

  const short=(paper,id,topic,en,cn,model,modelCN,criteria)=>F.questions.push({id:'final-'+paper+'-short-'+id,paper,topic,type:'short',en,cn,model,modelCN,criteria,points:3});
  short('a','accrual','adjustments','Why can a profitable company run short of cash? Give two mechanisms and one check.','为什么盈利公司仍可能缺现金？举两种机制和一个检查方法。','Profit is measured on an accrual basis. Credit sales and inventory investment can absorb cash; compare CFO with NI and inspect receivable and inventory changes.','利润按权责发生制确认；赊销和增加存货会占用现金。比较CFO与NI，检查应收与存货变动。',['Explain accrual profit versus cash / 区分权责利润与现金','Give two concrete mechanisms / 两个具体占款机制','Name a relevant cash-flow or working-capital check / 给出核验方法']);
  short('a','allowance','receivables','Why does a write-off not create a new expense under the allowance method?','为什么准备法核销不再确认新的费用？','The expected loss was recognized when the allowance was estimated. A write-off reduces gross receivables and the allowance by the same amount, leaving net receivables unchanged.','预计损失已在估计准备时确认；核销同时减少AR与ADA，净应收不变。',['Expense recognized at estimate / 费用在估计时确认','AR and ADA both decrease / AR与ADA等额减少','Net AR unchanged / 净应收不变']);
  short('a','equity','equity','Compare a small stock dividend, a stock split and a cash dividend in total equity and cash.','比较小额股票股利、拆股与现金股利对权益及现金的影响。','A small stock dividend transfers RE to share capital/APIC; a split changes share units and par without an entry. Neither changes total equity or cash. A cash dividend reduces equity at declaration and cash when paid.','小额股利在RE与股本/APIC间转移；拆股改变股数面值，无分录。两者不改总权益与现金；现金股利宣告减权益，支付减现金。',['Stock dividend transfer / 股票股利内部转移','Split changes shares/par only / 拆股只变股数面值','Cash dividend timing / 现金股利宣告与支付时点']);
  short('a','control','statements','Design two controls for a cashier who both collects cash and records customer accounts. Explain one limitation.','出纳同时收款与记客户账，设计两项控制并说明一项限制。','Separate cash custody from receivable recording and require independent bank reconciliation. Controls provide reasonable assurance, but collusion or management override can still defeat them.','分离现金保管与应收记账，要求独立银行对账；控制提供合理保证，串通或管理层凌驾仍可能绕过。',['Separate incompatible duties / 分离不相容职责','Independent reconciliation or review / 独立对账复核','Reasonable assurance limitation / 保证有限及具体限制']);
  short('b','bond','bonds','Explain why a discount bond has interest expense greater than its cash coupon and why BV rises.','解释折价债券费用为何高于现金票息、BV为何上升。','The issue-date market yield exceeds the coupon rate. Expense uses beginning BV times the effective rate, while cash uses face times the coupon rate; the difference amortizes the discount and raises BV toward face value.','发行市场率高于票面率；费用用期初BV×实际率，现金用面值×票面率；差额摊销折价，BV向面值上升。',['Market yield versus coupon / 市场率与票面率','Two correct calculation bases / 两个正确计算基数','Discount amortization increases BV / 摊销与BV上升']);
  short('b','inventory','inventory','During rising prices, compare FIFO and LIFO for COGS, NI and EI; state one caveat.','涨价时比较FIFO与LIFO的COGS、NI及EI，并给一个边界。','FIFO normally reports lower COGS, higher NI and higher EI than LIFO during rising prices. The comparison assumes the same transactions and costing system; falling prices can reverse it.','涨价时FIFO通常COGS低、NI和EI高；前提是相同交易及计价体系，跌价时方向可反转。',['COGS direction / COGS方向','NI and EI directions / NI和EI方向','Comparable conditions or falling-price caveat / 条件或跌价边界']);
  short('b','cashflow','cashflow','Why is a disposal gain removed from indirect CFO while the whole proceeds enter CFI?','为何间接CFO扣处置利得、CFI计全额售价？','NI includes only the gain, but selling a long-lived asset is investing activity. Remove the gain from CFO to avoid an operating distortion; report all cash proceeds in CFI.','NI只包含利得，出售长期资产属投资；从CFO剔除利得避免经营歪曲，CFI列全额收款。',['NI contains gain only / NI只含利得','Remove investing profit from CFO / 剔除投资损益','Full proceeds in CFI / CFI全额收款']);
  short('b','analysis','analysis','A company has CFO/NI of 2.0. Why is this not sufficient to conclude high earnings quality?','CFO/NI为2，为什么不能只据此判断利润质量很好？','The ratio can rise because NI is small or payments are delayed. Inspect depreciation, working-capital changes, receivable collections and notes, and compare several periods before drawing a conclusion.','可能因NI低或推迟付款而升高；结合折旧、营运资本、回款、附注和多期趋势判断。',['NI denominator risk / NI分母失真','Working-capital or payment driver / 营运资本或付款驱动','Additional evidence before conclusion / 补证据再判断']);
  F.papers=['a','b'].map((id,i)=>({id,name:i?'B卷 · 应用与辨析':'A卷 · 全范围串联',minutes:150,points:100,sections:[{id:'mc',name:'Single choice / 单选',points:30,minutes:30},{id:'tf',name:'True / False / 判断',points:10,minutes:15},{id:'case',name:'Comprehensive cases / 综合题',points:48,minutes:85},{id:'short',name:'Short responses / 简答',points:12,minutes:20}],questions:F.questions.filter(q=>q.paper===id)}));
})();
