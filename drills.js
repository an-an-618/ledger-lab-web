/* Homework-style original questions. Source IDs identify the design reference, not teacher originals. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'));
  else factory(root.LAB);
})(typeof globalThis!=='undefined'?globalThis:this,function(L){
  'use strict';
  const r=L.round;
  Object.assign(L.accounts,{
    inventory:['Inventory','存货','asset'],cogs:['Cost of Goods Sold','销售成本','expense'],
    purchases:['Purchases','购货','expense'],freightout:['Delivery Expense','销售运费','expense'],
    interestRevenue:['Interest Revenue','利息收入','revenue']
  });
  L.accountOrder.splice(L.accountOrder.indexOf('supplies'),0,'inventory');
  L.accountOrder.splice(L.accountOrder.indexOf('returns'),0,'interestRevenue');
  L.accountOrder.push('cogs','purchases','freightout');
  const ctx=(id,title,cn,headers,headersCN,rows,note,noteCN,ref)=>({id,title,cn,headers,headersCN,rows,note,noteCN,ref});
  const num=(id,en,cn,value,why,whyCN,unit='USD')=>({id,type:'number',en,cn,correct:String(r(value)),unit,why,whyCN});
  const mc=(id,en,cn,opts,correct,why,whyCN)=>({id,type:'mc',en,cn,options:opts.map(o=>({en:o[0],cn:o[1]})),correct:String(correct),why,whyCN});
  const je=(id,en,cn,lines,why,whyCN)=>({id,type:'entry',en,cn,inputLines:true,lines:lines.map(([account,side,amount])=>({account,side,amount:r(amount)})),why,whyCN});
  const pair=(id,en,cn,dr,cr,amount,why,whyCN)=>je(id,en,cn,[[dr,'dr',amount],[cr,'cr',amount]],why,whyCN);
  const short=(id,en,cn,model,modelCN,points,phrase,phraseCN)=>({id,type:'short',en,cn,model,modelCN,points,phrase,phraseCN});
  function stage(target,title,cn,c,qs){
    target.push({title,cn,sub:'Use the case data below. Answer any parts; each result is checked independently. Amounts and ratios: two decimals. Short answers: one or two English sentences, optional.',
      subCN:'依据下方案例资料作答；各小问独立核验，可以随时提交。金额和比率保留两位小数；简答一两句英文即可，也可留空直接看答案。',
      questions:qs.map(q=>({...q,context:c}))});
  }
  const sales=[];
  const s1=ctx('sales-dated','Maple Goods · November sales','Maple Goods · 11 月销售',
    ['Date','Transaction'],['日期','交易'],[
      ['Nov 2','Sold 80 units at $150 on credit; terms 3/10, n/30.'],
      ['Nov 5','Customer returned 8 units; reverse selling price only.'],
      ['Nov 10','Customer paid the entire remaining balance.'],
      ['Nov 16','Card sales $6,000; processor withheld a 2.5% fee.'],
      ['Nov 20','Sold $4,000 on credit; terms 2/10, n/30.'],
      ['Dec 5','Collected the Nov 20 invoice in full.']
    ],'Ignore inventory entries and sales taxes. Use the gross method. Card fees are contra revenue under this course. Compute NOVEMBER net sales; Dec 5 is outside its discount period.',
    '忽略存货分录和销售税；总额法。信用卡费按本课列收入抵减。计算 11 月净销售；12 月 5 日已超折扣期。','HW6 E6-3 · Chapter 6 slides 6–7');
  stage(sales,'Sales chain','销售、退货与收款',s1,[
    pair('sale-first','Record the Nov 2 credit sale.','记录 11 月 2 日赊销。','ar','revenue',12000,'80 × 150 = 12,000; recognize revenue when earned.','80 × 150 = 12,000；销售时确认收入。'),
    pair('sale-return','Record the Nov 5 sales return.','记录 11 月 5 日销售退回。','returns','ar',1200,'8 × 150 = 1,200; the return reduces receivables and net sales.','退回售价 1,200；冲应收，记收入抵减。'),
    num('sale-disc','Compute the discount taken on Nov 10.','计算 11 月 10 日享受的折扣。',324,'(12,000 − 1,200) × 3% = 324.','按退货后净应收 10,800 计算 3%。'),
    je('sale-collection','Record the Nov 10 collection (three lines).','记录 11 月 10 日收款（三行）。',[['cash','dr',10476],['discount','dr',324],['ar','cr',10800]],'Cash 10,476 + discount 324 = receivable 10,800.','现金 10,476 加折扣 324，结清应收 10,800。'),
    je('sale-card','Record the Nov 16 card sale and withheld fee (three lines).','记录 11 月 16 日信用卡销售及扣费（三行）。',[['cash','dr',5850],['card','dr',150],['revenue','cr',6000]],'Fee = 6,000 × 2.5% = 150. Record gross sales and a separate contra revenue.','扣费 150；总销售 6,000，现金 5,850，收入抵减 150。'),
    num('sale-netsales','Report November net sales.','报告 11 月净销售收入。',20326,'12,000 + 6,000 + 4,000 − 1,200 − 324 − 150 = 20,326.','总销售 22,000，减退回 1,200、销售折扣 324、卡费 150。'),
    pair('sale-late','Record the Dec 5 collection of the Nov 20 invoice.','记录 12 月 5 日收取 11 月 20 日货款。','cash','ar',4000,'The 2% discount has expired; collect 4,000, with no new sales revenue.','折扣期已过，全额收 4,000；收款不再次确认收入。'),
    short('sale-why','Why is the discount based on the balance after the return?','为什么折扣按退货后的余额计算？','The return reduces the amount owed. The cash discount applies only to the remaining receivable.','退货减少欠款；现金折扣仅适用于剩余应收。',['Reduced invoice','Remaining receivable'],'The discount applies only to the remaining balance.','折扣仅适用于剩余余额。')
  ]);
  const s2=ctx('ar-rollforward','Pine Services · allowance rollforward','Pine Services · 坏账准备滚动',
    ['Item','Amount / assumption'],['项目','金额／假设'],[
      ['Beginning gross AR','$18,000'],['Beginning ADA','$1,100 credit'],['Credit sales','$96,000'],
      ['Total sales','$180,000'],['Collections of ordinary receivables','$81,000'],['Write-offs','$2,400'],
      ['Recovery of previously written-off AR','$500, reinstated then collected; NOT in the $81,000'],
      ['Loss estimate','1.5% of CREDIT sales']
    ],'Allowance method; ignore other AR changes. Prepare write-off, two-step recovery, and the year-end estimate. Recovery was written off in a prior year.',
    '备抵法；无其他应收变动。核销、收回分两步，最后年末估计；收回的是上年已核销应收。','HW6 E6-10 / E6-21');
  stage(sales,'Allowance rollforward','核销、收回与赊销百分比法',s2,[
    pair('ar-writeoff','Record the $2,400 write-off.','记录核销 2,400。','ada','ar',2400,'Debit ADA and credit AR; no new expense is recognized.','借准备贷应收，核销时不重复记费用。'),
    pair('ar-reinstate','Record only the reinstatement of the recovered receivable.','仅记录收回前恢复应收。','ar','ada',500,'Restore AR and ADA before collecting.','先借应收、贷准备恢复。'),
    pair('ar-recovercash','Record collection of the reinstated receivable.','记录恢复后的收款。','cash','ar',500,'Collection clears the reinstated AR; it is not revenue.','收款结清恢复的应收，不是收入。'),
    num('ar-gross','Compute ending gross Accounts Receivable.','计算期末应收账款总额。',30600,'18,000 + 96,000 − 81,000 − 2,400 + 500 − 500 = 30,600.','收回两步对应收净影响为零。'),
    num('ar-unadjada','Compute ADA before the estimate; enter credit as positive, debit as negative.','求估计前 ADA 余额，贷正借负。',-800,'1,100 − 2,400 + 500 = −800: a debit balance.','原贷余 1,100，核销减 2,400，恢复加 500，形成借余 800。'),
    pair('ar-estimate','Record the percentage-of-credit-sales estimate.','记录赊销百分比法估计。','bade','ada',1440,'96,000 × 1.5% = 1,440; do not adjust this expense for the existing ADA balance.','费用由赊销额直接决定，不减现有准备。'),
    num('ar-endada','Compute adjusted ending ADA, credit-positive.','计算调整后 ADA，贷正借负。',640,'−800 + 1,440 = 640 credit.','借余 800 加贷记 1,440，得到贷余 640。'),
    num('ar-net','Report ending net receivables.','报告期末应收净额。',29960,'Gross AR 30,600 − ADA 640 = 29,960.','净应收 = 总应收减准备。'),
    short('ar-why','Does the write-off reduce net income or net receivables at that date?','核销当日减少净利润或净应收吗？','Neither changes at write-off. Gross receivables and the allowance decrease by the same amount.','核销时均不变；总应收与准备等额减少。',['No new expense','Equal reductions'],'X does not change because A and B decrease equally.','A、B 等额减少，因此 X 不变。'),
    short('ar-rate','Does the debit balance before adjustment prove the estimate was unreasonable?','调整前准备出现借余，就能证明原估计不合理吗？','No. It may indicate that earlier losses were underestimated, but more evidence is needed to assess the estimate.','不一定，可能低估了损失，但还需要更多证据。',['Possible underestimation','Not conclusive'],'This may indicate X, but more evidence is needed.','这可能说明 X，但需要更多证据。')
  ]);
  const s3=ctx('aging-target','Cedar Retail · year-end aging','Cedar Retail · 年末账龄分析',
    ['Age group','Gross AR','Estimated loss rate'],['账龄组','应收总额','损失率'],
    [['Current','$24,000','1%'],['1–30 days overdue','$10,000','4%'],['31–90 days overdue','$6,000','12%'],['Over 90 days','$2,000','45%']],
    'ADA has a $350 DEBIT balance before adjustment. No further write-offs. Net credit sales for a separate sales-method comparison are $90,000; sales-method rate 2%.',
    '调整前 ADA 借余 350；不再核销。另供方法比较：净赊销额 90,000，赊销百分比法 2%。','HW6 E6-21 · Chapter 6 aging schedule');
  stage(sales,'Aging & reporting','账龄目标与报表影响',s3,[
    num('age-target','Compute required ending ADA.','计算期末 ADA 目标余额。',2260,'240 + 400 + 720 + 900 = 2,260 credit.','各账龄组应收乘损失率并加总。'),
    pair('age-entry','Record the year-end aging adjustment.','记录年末账龄法调整。','bade','ada',2610,'Target 2,260 − existing (−350) = 2,610 expense.','先弥补借余 350，再达到贷余 2,260。'),
    num('age-net','Report net receivables after aging.','报告账龄法调整后净应收。',39740,'42,000 − 2,260 = 39,740.','总应收 42,000 减期末准备。'),
    num('age-salesmethod','For comparison only, calculate expense using 2% of credit sales.','仅作比较：按赊销额 2% 计算坏账费用。',1800,'90,000 × 2% = 1,800; the existing debit balance does not change this expense.','赊销法直接锁定费用，原借余不加进费用。'),
    num('age-difference','How much lower is pretax income under aging than under the sales method?','账龄法税前利润比赊销法低多少？',810,'2,610 − 1,800 = 810 more expense.','账龄法多计费用 810，因此利润低 810。'),
    short('age-why','What does aging estimate directly: expense or the ending allowance?','账龄法直接估计费用还是期末准备？','Aging estimates the required ending allowance. Bad debt expense is the amount needed to bring the existing balance to that target.','先确定期末准备目标，费用是从现有余额调整到目标的差额。',['Ending target','Adjust existing balance'],'The adjustment brings the existing balance to the required ending balance.','调整使现有余额达到期末目标。')
  ]);
  const s4=ctx('ar-ratios','Oak Trading · receivables analysis','Oak Trading · 应收分析',
    ['Item','Prior year','Current year'],['项目','上年','本年'],[
      ['Gross trade AR','$52,000','$68,000'],['ADA (credit)','$2,000','$4,000'],
      ['Gross sales','—','$520,000'],['Returns and allowances','—','$14,000'],['Sales discounts','—','$6,000'],['Card discounts','—','$1,000']
    ],'Use average NET trade receivables and a 360-day year. All sales are included in the course numerator. Compare with a prior-year collection period of 32 days.',
    '分母用平均净贸易应收，全年 360 天；按本课净销售口径。上年平均收账期 32 天。','HW6 E6-26 · Chapter 6 slides 68–69');
  stage(sales,'Receivables ratios','净应收、周转率与收账期',s4,[
    num('ratio-sales','Compute current net sales.','计算本年净销售。',499000,'520,000 − 14,000 − 6,000 − 1,000 = 499,000.','净销售扣除各项收入抵减。'),
    num('ratio-average','Compute average net trade receivables.','计算平均净贸易应收。',57000,'[(52,000 − 2,000) + (68,000 − 4,000)] / 2 = 57,000.','先分别减准备，再对期初期末取平均。'),
    num('ratio-turnover','Compute receivables turnover.','计算应收周转率。',499000/57000,'499,000 / 57,000 = 8.754386… times.','净销售除平均净贸易应收。','times'),
    num('ratio-days','Compute average collection period using the unrounded turnover.','用未舍入周转率计算平均收账期。',360*57000/499000,'360 × 57,000 / 499,000 = 41.12224… days.','不要用已舍入的 8.75 反算；结果 41.12 天。','days'),
    short('ratio-interpret','Collection period rose from 32 days. Give one possible explanation.','收账期从 32 天上升，给出一种可能解释。','Collection has become slower, which may indicate weaker collection control or more generous credit terms. The ratio alone cannot identify the cause.','收款更慢，可能是催收变弱或信用期放宽；比率本身不能确定原因。',['Slower collection','Possible cause only'],'A higher X may indicate Y; it does not prove Z.','X 上升可能说明 Y，不能据此证明 Z。'),
    short('ratio-cfo','If net AR falls by $8,000, must customer cash collections exceed sales by $8,000?','净应收减少 8,000，客户收款一定比销售多 8,000 吗？','Only if there are no write-offs or other noncash changes affecting net receivables. A balance change alone does not prove cash collected.','须排除核销及其他影响净应收的非现金变动，余额变化本身不能证明收款金额。',['Exclude noncash changes','Balance is not cash flow'],'This holds only if there are no other changes in X.','仅在 X 没有其他变动时成立。')
  ]);
  const s5=ctx('cutoff','Juniper Store · sales cutoff','Juniper Store · 销售截止',
    ['Event','Facts'],['事项','资料'],[
      ['A','$9,000 cash advance on Dec 28; goods will be delivered Jan 8.'],
      ['B','$7,500 credit sale shipped Dec 30 FOB shipping point; customer receives Jan 3.'],
      ['C','$6,000 sale shipped Dec 29 FOB destination; delivered Jan 4.']
    ],'Assume revenue is earned when title and control pass under the stated shipping terms. For C, no cash collected before year-end. Ignore inventory entries.',
    '按题设运输条款，所有权及控制转移时赚得收入。C 年末前未收款；忽略存货分录。','Chapter 6 revenue recognition · HW3 E3-3 / E3-4');
  stage(sales,'Cutoff & adjustments','截止与期末调整',s5,[
    pair('cutoff-advance','Record the Dec 28 cash advance.','记录 12 月 28 日预收款。','cash','unearned',9000,'The goods have not been delivered; recognize a liability.','未履约形成预收负债，不是收入。'),
    pair('cutoff-shipping','Record event B at Dec 30.','记录 B 在 12 月 30 日的事项。','ar','revenue',7500,'FOB shipping point transfers title on shipment.','装运点交货，在发货时转移所有权。'),
    num('cutoff-revenue','How much December revenue arises from A, B and C combined?','A、B、C 合计确认多少 12 月收入？',7500,'Only B meets the stated year-end recognition condition.','只有 B 在年末前满足题设确认条件。'),
    short('cutoff-why','Why is the cash advance not December revenue?','为什么预收现金不是 12 月收入？','Revenue has not yet been earned because the goods have not been delivered. The advance is reported as Unearned Revenue.','尚未交货，收入未赚得，预收款列负债。',['Not earned','Liability'],'Revenue is recognized when earned, not simply when cash is received.','收入在赚得时确认，不单凭收现。'),
    mc('cutoff-dest','For event C, what year-end entry is required for sales revenue?','C 在年末需要什么销售收入分录？',
      [['No sales revenue entry in December','12 月不记销售收入'],['Debit AR; credit Revenue $6,000','借应收贷收入 6,000'],['Debit Cash; credit Revenue $6,000','借现金贷收入 6,000']],0,'Destination delivery occurs Jan 4, so no December sale under the stated assumption.','目的地交货在 1 月 4 日完成，12 月尚未赚得收入。')
  ]);
  const bank=[];
  const b1=ctx('bank-full','Elm Company · November bank reconciliation','Elm Company · 11 月银行调节',
    ['Item','Amount / facts'],['项目','金额／资料'],[
      ['Bank statement balance','$14,280'],['Deposits in transit','$2,100'],['Outstanding checks','$1,760'],
      ['Bank error','Bank wrongly charged Elm $450 for another company’s check'],
      ['Book cash balance','$14,810'],['Interest collected by bank','$120, not recorded in books'],
      ['Service charge','$60, not recorded in books'],['NSF customer check','$340, originally recorded as collection of AR'],
      ['Company error','A $900 supplier payment was recorded Dr AP $360 / Cr Cash $360']
    ],'All amounts refer to November 30. No additional reconciling items. Record only items requiring changes to company books.',
    '均为 11 月 30 日事项，无其他调节项目；只对企业账簿需要变动的事项记分录。','Lesson 7 bank reconciliation · Chapter 6');
  stage(bank,'Bank reconciliation','银行端与账簿端',b1,[
    num('bank-adjustedbank','Compute adjusted bank balance.','计算调节后银行余额。',15070,'14,280 + 2,100 − 1,760 + 450 = 15,070.','在途加、未兑现减、银行误扣加回。'),
    num('bank-erroramount','Compute the additional reduction to book cash for the supplier-payment error.','供应商付款错记需再减少账面现金多少？',540,'900 − 360 = 540 additional payment.','实际支付 900，仅记 360，少记 540。'),
    num('bank-adjustedbooks','Compute adjusted book cash.','计算调节后账面现金。',15070,'14,810 + 120 − 60 − 340 − 540 = 15,070.','账簿端加利息、减费用与 NSF，再纠错。'),
    pair('bank-interest','Record the bank-collected interest.','记录银行收取的利息。','cash','interestRevenue',120,'Interest increases cash and interest revenue.','现金与利息收入增加。'),
    pair('bank-fee','Record the service charge.','记录银行手续费。','banke','cash',60,'The unrecorded fee reduces cash and creates an expense.','未记手续费增加费用、减少现金。'),
    pair('bank-nsf','Record the NSF check.','记录退票 NSF。','ar','cash',340,'Restore the customer receivable; the earlier collection did not clear.','先前收款失败，恢复客户欠款，不是坏账核销。'),
    pair('bank-companyerror','Correct the supplier-payment entry.','更正供应商付款分录。','ap','cash',540,'The original entry understated both AP reduction and cash reduction by 540.','原分录的应付冲减与现金减少均少记 540。'),
    short('bank-timing','Why are outstanding checks not entered again in the company books?','未兑现支票为什么不再记企业分录？','The company has already recorded the checks. They adjust the bank side because the bank has not yet processed them.','企业已记录支票；银行尚未处理，因此调银行端。',['Already recorded','Bank timing difference'],'No book entry is needed because the company has already recorded it.','企业已经入账，因此无需再记账。')
  ]);
  const b2=ctx('bank-classify','Reconciling items · which side?','调节事项 · 调哪一端？',
    ['Item','Description'],['项目','说明'],[['Deposit in transit','Company recorded a deposit; bank has not.'],['Outstanding check','Company recorded a payment; bank has not.'],['Bank error','Bank credited $200 belonging to another customer.'],['Book error','Company recorded a $725 cash expense payment as $752.']],
    'Choose the treatment from the company’s perspective. For the book error both Utilities Expense and Cash were recorded at $752.',
    '按企业视角判断。账簿错误中水电费用与现金都按 752 记账。','Chapter 6 / Lesson 7 internal control');
  stage(bank,'Corrections & control','纠错及内部控制',b2,[
    mc('bank-side-deposit','How should the deposit in transit be treated?','在途存款如何处理？',[['Add to bank side; no book entry','加银行端，不记企业分录'],['Add to book side; debit Cash','加账簿端，借现金'],['Deduct from bank side','减银行端']],0,'Books include it; bank does not.','企业已记，银行未记。'),
    mc('bank-side-error','How should the $200 bank error be treated?','银行误加 200 怎么调？',[['Deduct from bank side; notify bank','银行端减 200，通知银行'],['Deduct from books; record expense','账簿减，记费用'],['Add to bank side','银行端加']],0,'The statement is overstated by a bank error; company books are correct.','银行对账单高估，企业账无误。'),
    pair('bank-bookerror','Correct the $725 utilities payment that was recorded at $752.','更正实际水电费付款 725 却记成 752。','cash','utilities',27,'Reverse the excess 27 from expense and restore cash.','多记 27，借现金贷水电费冲回。'),
    short('bank-cashboundary','Can a bank reconciliation correction affect Cash?','银行调节更正能涉及 Cash 吗？','Yes. Corrections for unrecorded book-side items change Cash; ordinary accrual and deferral adjustments usually do not.','可以。账簿端漏记及错记更正会变现金；常规应计递延调整通常不涉及现金。',['Book correction','Accrual/deferral boundary'],'This is a book correction, so Cash must be adjusted.','这是账簿更正，需要调整现金。'),
    short('bank-duties','A cashier also records AR and prepares bank reconciliations. Suggest one control.','出纳同时记应收并做银行调节，提出一项内控。','Assign bank reconciliation to someone who does not handle cash or record receivables. This provides an independent check.','交由不管现金、不记应收的人对账，形成独立核对。',['Separate duties','Independent check'],'Separate cash custody from recording and reconciliation.','将现金保管与记录、对账分离。'),
    short('bank-limit','Does strong internal control guarantee that no fraud will occur?','强内控能保证没有舞弊吗？','No. Internal control provides reasonable assurance, but collusion or management override can still defeat it.','不能，只提供合理保证；串通或管理层凌驾仍可绕过。',['Reasonable assurance','Limitations'],'Internal control provides reasonable assurance, not a guarantee.','内控提供合理保证，不能保证一切。')
  ]);
  const b3=ctx('bank-missing','Ash Trading · missing reconciling item','Ash Trading · 缺失调节项',
    ['Item','Amount'],['项目','金额'],[['Bank balance','$8,400'],['Deposits in transit','$1,200'],['Outstanding checks','$900'],['Book balance','$9,050'],['Interest not in books','$80'],['Bank fee not in books','$30'],['One unrecorded NSF check','Unknown']],
    'No bank errors or company posting errors. Both adjusted balances must agree. NSF was previously recorded as collection of AR.',
    '无银行及企业记账错误；两端应一致。NSF 先前按应收收款入账。','Lesson 7 · linked calculation extension');
  stage(bank,'Missing item','用调节表反推漏项',b3,[
    num('bank-missing-cash','Compute the reconciled cash balance.','计算正确现金余额。',8700,'8,400 + 1,200 − 900 = 8,700.','先从银行端算正确现金。'),
    num('bank-missing-nsf','Find the missing NSF amount.','反推 NSF 金额。',400,'9,050 + 80 − 30 − NSF = 8,700, so NSF = 400.','账面调节到 8,700，退票应为 400。'),
    pair('bank-missing-entry','Record the missing NSF.','记录缺失的退票。','ar','cash',400,'Debit AR and credit cash 400; no revenue reversal is needed.','恢复应收，减少现金；不是销售退回。'),
    short('bank-nsfwhy','Why is an NSF check not automatically bad debt expense?','NSF 为什么不直接成为坏账费用？','The check failed to clear, but the customer still owes the amount. Restore the receivable and assess collectibility separately.','支票未兑现，但客户仍欠款；先恢复应收，再另行评估可收回性。',['Restore AR','Separate credit assessment'],'The customer still owes the amount, so restore the receivable.','客户仍欠款，因此恢复应收。')
  ]);
  const inv=[];
  const i1=ctx('inv-cost','Birch Goods · acquiring inventory','Birch Goods · 取得存货',
    ['Item','Amount / facts'],['项目','金额／资料'],[
      ['Invoice','$24,000; 2/10, n/30'],['Return before payment','$3,000 at invoice price'],
      ['Payment','Within discount period'],['Freight-in','$600, paid cash'],['Delivery to customers','$450, paid cash']
    ],'Use PERIODIC inventory and the gross purchase method. Returns and discounts reduce inventory purchase cost. Ignore taxes. Do not combine freight-in with freight-out.',
    '定期盘存、购货总额法；退货折扣减少购货成本。忽略税。运入与运出分别处理。','HW7 E7-4 · Chapter 7 cost accumulation');
  stage(inv,'Inventory cost','购货成本与 COGS 桥接',i1,[
    num('inv-discount','Compute the purchase discount taken.','计算享受的购货折扣。',420,'(24,000 − 3,000) × 2% = 420.','退货后金额乘折扣率。'),
    num('inv-payment','Compute cash paid to the supplier.','计算付供应商现金。',20580,'21,000 − 420 = 20,580.','运费不是付供应商货款，单独计入。'),
    num('inv-netpurchase','Compute net purchase cost including freight-in.','计算含运入费的净购货成本。',21180,'24,000 − 3,000 − 420 + 600 = 21,180.','运入费计购货成本，运出费不计。'),
    pair('inv-deliveryentry','Record the customer-delivery cost.','记录送货给客户的运费。','freightout','cash',450,'Freight-out is a selling expense, not inventory cost.','运出费是销售费用。'),
    num('inv-infer','Independent case: BI $18,500, EI $22,700, COGS $136,800. Find net purchase cost.','独立小题：期初存货 18,500，期末 22,700，COGS 136,800。求净购货成本。',141000,'Purchases = COGS + EI − BI = 141,000.','由存货桥接反推；不需要销售收入。'),
    short('inv-freightwhy','Why is freight-in included in inventory cost?','运入费为何计入存货？','Freight-in is necessary to bring goods to their location and condition for sale. It becomes COGS when the goods are sold.','为达到可销售地点及状态所必需，出售时转 COGS。',['Acquisition cost','Expense when sold'],'The cost is needed to bring the goods to a saleable condition.','成本用于使货物达到可销售状态。')
  ]);
  function costing(id,title,cn,layers,sold,price,opex,tax){
    const units=layers.reduce((s,l)=>s+l[0],0),cost=layers.reduce((s,l)=>s+l[0]*l[1],0),eiunits=units-sold;
    const consume=(order,n)=>{let value=0;for(const [qty,unit] of order){const used=Math.min(qty,n);value+=used*unit;n-=used;if(!n)break;}return value;};
    const fifo=consume([...layers].reverse(),eiunits),lifo=consume(layers,eiunits),wa=r(cost/units*eiunits);
    const c=ctx(id,title,cn,['Layer','Units','Unit cost'],['成本层','数量','单位成本'],
      layers.map(([q,p],i)=>[i===0?'Beginning inventory':'Purchase '+i,String(q),'$'+p]),
      `PERIODIC inventory. Sold ${sold} units at $${price} each; operating expenses $${opex}; income tax ${tax*100}%. No returns, impairment or other items. Weighted average uses the full-period pool; keep full precision, round ending inventory to cents, then COGS = pool cost − rounded EI.`,
      `定期盘存；销售 ${sold} 件，每件 ${price}，经营费用 ${opex}，税率 ${tax*100}%；无其他事项。加权平均用整期成本池，不提前舍入单位成本；期末存货保留分，再用总成本减期末存货得 COGS。`,'HW7 E7-10 · added third cost layer');
    const qs=[num(id+'-pool','Compute cost of goods available for sale.','计算可供销售商品总成本。',cost,'Sum units × cost in all layers.','所有成本层数量乘单价后相加。')];
    for(const [method,ei] of [['FIFO',fifo],['LIFO',lifo],['Weighted average',wa]]){
      const key=method==='Weighted average'?'wa':method.toLowerCase(),cogs=r(cost-ei),pretax=r(sold*price-cogs-opex);
      qs.push(num(id+'-'+key+'-ei',`Compute ending inventory under ${method}.`,`按 ${method} 计算期末存货。`,ei,
        method==='FIFO'?`Retain the newest ${eiunits} units.`:method==='LIFO'?`Retain the oldest ${eiunits} units.`:`${cost} / ${units} × ${eiunits}; round only the final inventory total.`,
        method==='FIFO'?'期末留最新成本层。':method==='LIFO'?'期末留最旧成本层。':'整期加权单位成本乘期末数量，最后舍入。'));
      qs.push(num(id+'-'+key+'-cogs',`Compute COGS under ${method}.`,`按 ${method} 计算 COGS。`,cogs,`${cost} − ${ei} = ${cogs}.`,'可供销售总成本减期末存货。'));
      qs.push(num(id+'-'+key+'-profit',`Compute pretax income under ${method}.`,`按 ${method} 计算税前利润。`,pretax,`${sold} × ${price} − ${cogs} − ${opex} = ${pretax}.`,'销售收入减 COGS 减经营费用；所得税尚未扣。'));
    }
    const rising=layers.at(-1)[1]>layers[0][1],minMethod=rising?'LIFO':'FIFO',profit=sold*price-(cost-(rising?lifo:fifo))-opex;
    qs.push(num(id+'-tax',`Compute income tax under ${minMethod}.`,`计算 ${minMethod} 下所得税。`,profit*tax,`${profit} × ${tax*100}% = ${r(profit*tax)}.`,'本题假设会计税前利润等于应税利润。'));
    qs.push(short(id+'-why','Which method produces the lowest tax here, and why?','本题哪种方法所得税最低，为什么？',
      `${minMethod} produces the lowest tax because it gives the highest COGS and lowest taxable income under ${rising?'rising':'falling'} prices.`,
      `${rising?'涨价时 LIFO':'跌价时 FIFO'} 的 COGS 最高，应税利润最低，因此税最低。`,['Price direction','COGS → taxable income'],
      'Under rising/falling prices, X gives higher COGS and lower taxable income.','涨价／跌价下，X 导致较高 COGS 和较低应税利润。'));
    stage(inv,title,cn,c,qs);
  }
  costing('rising','Rising prices','涨价：三种成本流转',[[120,20],[100,24],[80,28]],180,50,1600,.25);
  costing('falling','Falling prices','跌价：重做方法排序',[[100,30],[120,26],[80,22]],170,48,1500,.20);
  const i4=ctx('nrv','Willow Goods · lower of cost and NRV','Willow Goods · 成本与 NRV 孰低',
    ['Item','Quantity','Unit cost','Unit selling price','Unit selling cost'],['商品','数量','单位成本','单位售价','单位销售费用'],
    [['A','50','$30','$38','$3'],['B','80','$24','$25','$4'],['C','40','$45','$42','$5'],['D','60','$18','$22','$2']],
    'Apply lower of cost and NET REALIZABLE VALUE item by item. No offsetting gains. Charge the write-down to COGS; ignore tax.',
    '逐项按成本与可变现净值孰低，不允许升值抵销减值。减记计入 COGS，忽略税。','HW7 E7-13');
  stage(inv,'NRV write-down','逐项计量与减值',i4,[
    num('nrv-b','Compute unit NRV of item B.','求 B 单位 NRV。',21,'25 − 4 = 21.','预计售价减销售费用。'),
    num('nrv-c','Compute unit NRV of item C.','求 C 单位 NRV。',37,'42 − 5 = 37.','NRV 不是毛售价 42。'),
    num('nrv-total','Report total inventory after the item-by-item test.','逐项测试后报告存货总额。',5740,'50×30 + 80×21 + 40×37 + 60×18 = 5,740.','每项取低后乘数量，再加总。'),
    num('nrv-loss','Compute the total write-down.','计算存货减记总额。',560,'Cost 6,300 − carrying amount 5,740 = 560 (B 240 + C 320).','只有 B 和 C 减值，A、D 不上调。'),
    pair('nrv-entry','Record the write-down charged to COGS.','记录减记计入 COGS。','cogs','inventory',560,'COGS increases and inventory decreases by 560.','借 COGS 贷存货 560。'),
    short('nrv-why','Why can item A’s higher NRV not offset item C’s loss?','A 的 NRV 高于成本为什么不能抵销 C 的损失？','The test is applied item by item. Inventory is not written up above cost to offset losses on other items.','逐项测试，不能上调存货超过成本来抵销其他项损失。',['Item-by-item','No write-up above cost'],'Gains on one item cannot offset losses on another under an item-by-item test.','逐项测试下，一项升值不能抵销另一项减值。')
  ]);
  const i5=ctx('reserve','Spruce Inc. · LIFO reserve conversion','Spruce Inc. · LIFO 准备转换',
    ['Item','Amount (thousands of USD)'],['项目','金额（千美元）'],[['Ending LIFO inventory','480'],['Beginning LIFO reserve','30'],['Ending LIFO reserve','42'],['LIFO COGS','2,100'],['LIFO net income','180'],['Tax rate','25%']],
    'LIFO reserve = FIFO inventory − LIFO inventory. Assume all NI difference comes from COGS and is taxable. Enter monetary answers in THOUSANDS, not dollars.',
    'LIFO 准备 = FIFO 存货减 LIFO 存货；假定净利润差仅来自 COGS 并按题设税率计税。金额回答用千美元。','HW7 E7-19 · Chapter 7 slides 71–72');
  stage(inv,'LIFO reserve','存货、COGS 与净利润转换',i5,[
    num('reserve-ei','Convert ending inventory to FIFO.','转换期末 FIFO 存货。',522,'480 + 42 = 522.','LIFO 存货加期末准备。','USD thousand'),
    num('reserve-change','Compute the increase in LIFO reserve.','计算 LIFO 准备增加额。',12,'42 − 30 = 12.','期末减期初。','USD thousand'),
    num('reserve-cogs','Convert LIFO COGS to FIFO COGS.','把 LIFO COGS 转 FIFO COGS。',2088,'2,100 + 30 − 42 = 2,088.','COGS 用期初准备减期末准备，不是加期末准备。','USD thousand'),
    num('reserve-ni','Compute FIFO net income.','计算 FIFO 净利润。',189,'180 + (42 − 30) × (1 − 25%) = 189.','税前成本减少 12，税后利润增加 9。','USD thousand'),
    short('reserve-why','Why is the change in reserve used for COGS, rather than the ending reserve alone?','COGS 为什么用准备变动而非只用期末准备？','COGS depends on both beginning and ending inventory. Therefore the conversion uses the change in the LIFO reserve.','COGS 同时依赖期初和期末存货，故转换用准备变动。',['Beginning and ending','Change in reserve'],'The period’s expense depends on changes in both beginning and ending balances.','本期费用取决于期初和期末余额的变动。')
  ]);
  const i6=ctx('turnover-errors','Poplar Retail · inventory turnover and errors','Poplar Retail · 周转率与存货错报',
    ['Item','Amount'],['项目','金额'],[['Net sales','$360,000'],['COGS','$216,000'],['Beginning inventory','$32,000'],['Ending inventory','$40,000'],['Separate error case','Year 1 ending inventory is overstated by $3,600']],
    'Use 365 days for inventory days; do not round turnover before computing days. For the error case, ignore tax and assume Year 2 ending inventory is correctly counted and the error is not otherwise corrected.',
    '存货天数用 365 天，不提前舍入周转率。独立错报小题忽略税；第 2 年期末盘点正确，中间未主动更正。','Lesson 8 · Chapter 7 slides 67–68 / inventory errors');
  stage(inv,'Turnover & errors','存货周转和跨年影响',i6,[
    num('inv-turnover','Compute inventory turnover.','计算存货周转率。',6,'216,000 / [(32,000 + 40,000)/2] = 6.','分子用 COGS，不用销售额。','times'),
    num('inv-days','Compute average days in inventory.','计算存货平均周转天数。',365/6,'365 / 6 = 60.833… days.','与应收 360 天口径分开。','days'),
    mc('error-year1','What does overstated Year 1 EI do to Year 1 COGS and net income?','第 1 年期末存货高估如何影响 COGS 和净利润？',
      [['COGS understated; NI overstated by $3,600','COGS 低估、净利润高估 3,600'],['Both COGS and NI overstated','两者都高估'],['No effect on NI','不影响净利润']],0,'Higher EI is subtracted from goods available, reducing COGS.','期末存货是减项，高估使 COGS 低估，利润高估。'),
    mc('error-year2','What is the Year 2 income effect of the carried-over error?','错误结转后第 2 年利润如何受影响？',
      [['NI understated by $3,600','净利润低估 3,600'],['NI overstated by $3,600','净利润高估 3,600'],['No effect even before Year 2 closing','第 2 年结账前也不受影响']],0,'Overstated beginning inventory increases Year 2 COGS; correct EI allows the two-year effect to cancel.','期初高估使第 2 年 COGS 高估，利润低估，两年累计抵销。'),
    short('inv-turnwhy','Is a higher inventory turnover always better?','存货周转率更高一定更好吗？','It may indicate more efficient inventory management. However, very high turnover may also indicate stock shortages.','可能管理更有效率，但过高也可能缺货。',['Efficiency','Stock shortage risk'],'A higher ratio may indicate efficiency, but it can also signal shortages.','比率高可能说明效率，也可能提示短缺。'),
    short('error-why','Why does overstated ending inventory overstate current income?','期末存货高估为什么使本期利润高估？','Ending inventory is deducted when calculating COGS. Overstating it understates COGS and overstates income.','期末存货在 COGS 公式中被减去；高估它导致 COGS 低估、利润高估。',['EI subtraction','COGS → income'],'Overstating X understates Y and therefore overstates income.','高估 X 会低估 Y，从而高估利润。')
  ]);
  const i7=ctx('systems','Hazel Goods · periodic versus perpetual','Hazel Goods · 定期与永续盘存',
    ['Event','Amount'],['事项','金额'],[['Purchase on credit','$2,000'],['Cash sale','Selling price $3,000; cost $1,800'],['Sales return','Refund $500 cash; returned goods cost $300 and are saleable']],
    'Apply each system to the same facts independently. No discounts, freight, tax or impairment. Saleable returns restore inventory only in the perpetual entries.',
    '两种系统分别处理相同资料。无折扣运费税及减值；永续盘存下可销售退回品恢复存货。','Chapter 7 perpetual / periodic inventory');
  stage(inv,'Recording systems','定期、永续与两笔销售分录',i7,[
    pair('system-buyperpetual','Under PERPETUAL inventory, record the credit purchase.','永续盘存，记录赊购。','inventory','ap',2000,'Perpetual purchases go directly to Inventory.','购货直接入存货账户。'),
    pair('system-buyperiodic','Under PERIODIC inventory, record the credit purchase.','定期盘存，记录赊购。','purchases','ap',2000,'Periodic purchases accumulate in Purchases during the period.','期间购货先入 Purchases。'),
    pair('system-sales','Under PERPETUAL inventory, record only the sales revenue entry.','永续盘存，仅记销售收入分录。','cash','revenue',3000,'The selling-price entry records cash and revenue.','售价分录记收现和收入。'),
    pair('system-cost','Under PERPETUAL inventory, record only the sale’s cost entry.','永续盘存，仅记销售成本分录。','cogs','inventory',1800,'Record the cost of goods leaving inventory separately.','另记借 COGS 贷存货。'),
    pair('system-returncost','Under PERPETUAL inventory, restore the saleable returned goods at cost.','永续盘存，按成本恢复可销售退回品。','inventory','cogs',300,'Restore inventory and reverse COGS at 300, not the $500 selling price.','恢复成本 300，不用退款售价 500。'),
    short('system-why','Why is no COGS entry made at each sale under periodic inventory?','定期盘存为什么每次销售不记 COGS？','COGS is calculated at period-end using beginning inventory, net purchases and the physical count. It is not updated at each sale.','期末用期初、净购货和盘点结果算 COGS，不在每次销售更新。',['Period-end calculation','Physical count'],'Under periodic inventory, COGS is determined at period-end.','定期盘存下，COGS 在期末确定。')
  ]);
  const i8=ctx('moving-average','Fir Store · moving average and estimate','Fir Store · 移动平均与估计',
    ['Date','Activity'],['日期','事项'],[['Dec 1','Beginning 100 units @ $20'],['Dec 4','Purchase 100 units @ $24'],['Dec 8','Sell 120 units'],['Dec 15','Purchase 100 units @ $30'],['Dec 20','Sell 60 units']],
    'PERPETUAL moving average; recompute average after each purchase, keep full precision, round final costs to cents. For the separate fire-loss question: BI $20,000; net purchases $90,000; net sales $120,000; gross profit is 35% OF SALES. No surviving inventory.',
    '永续移动平均，每次购货后重算均价，保留完整精度，最后成本舍入到分。独立火灾题：期初 20,000，净购货 90,000，净销售 120,000，毛利率为售价的 35%，无残存存货。','Lecture 8 extension · Chapter 7 systems / gross-profit estimate');
  stage(inv,'Moving average & estimate','移动平均和毛利法补充',i8,[
    num('moving-first','Compute COGS for the Dec 8 sale.','求 12 月 8 日销售 COGS。',2640,'Average after first purchase = 4,400 / 200 = 22; 120 × 22 = 2,640.','第一次均价 22，销 120 件。'),
    num('moving-second','Compute COGS for the Dec 20 sale.','求 12 月 20 日销售 COGS。',r(4760/180*60),'After Dec 8: 80 units cost 1,760. Add 100 units cost 3,000: 4,760 / 180 × 60 = 1,586.67.','剩余 80 件成本 1,760，加购货 3,000 后重算均价。'),
    num('moving-ending','Compute ending inventory; reconcile using rounded COGS for the Dec 20 sale.','求期末存货，按第 2 次销售已舍入的 COGS 钩稽。',r(4760-r(4760/180*60)),'4,760 − 1,586.67 = 3,173.33.','剩余 120 件；以成本池减已舍入 COGS 钩稽。'),
    num('gross-estimate','Estimate inventory destroyed in the fire.','估计火灾损失存货。',32000,'COGS = 120,000 × 65% = 78,000; inventory = 20,000 + 90,000 − 78,000 = 32,000.','毛利率以销售额为分母，COGS 占 65%。'),
    short('moving-why','Must periodic weighted average and perpetual moving average give the same COGS?','定期加权平均与永续移动平均一定给相同 COGS 吗？','No. Moving average recalculates cost after each purchase, while periodic weighted average uses one full-period cost pool.','不一定，移动平均每次购货后更新；定期法用整期成本池。',['Purchase timing','Full-period pool'],'The result depends on when the average cost is recalculated.','结果取决于何时重算平均成本。')
  ]);
  const pack=(id,name,cn,tag,desc,descCN,stages)=>({id,name,cn,tag,desc,descCN,topic:true,stages,usedAccounts:L.accountOrder.slice()});
  L.drills=[
    pack('ch6-sales','Sales & Receivables','Chapter 6 · 销售与应收','CHAPTER 06 / HW6','Dated sales, returns, discounts, allowance rollforwards, aging and receivables analysis.','按 HW6 思路改编：日期链、退货折扣、准备滚动、账龄调整与净应收比率。',sales),
    pack('ch6-bank','Cash & Control','Chapter 6 · 现金与内控','CHAPTER 06 / CLASS NOTES','Reconcile both balances, identify missing items, correct book errors and explain controls.','课堂重点：调节表、漏项反推、账簿更正与精简内控解释。',bank),
    pack('ch7-inventory','Inventory Workshop','Chapter 7 · 存货专项','CHAPTER 07 / HW7','Three-layer rising and falling prices, NRV, LIFO reserve, turnover, errors and recording systems.','仿 HW7 的多问案例；加一层成本、加入涨跌价对比及课堂延伸，难度略有提高。',inv)
  ];
  L.allSessions=[...L.suites,...L.drills];
  const cellCN={
    'Sold 80 units at $150 on credit; terms 3/10, n/30.':'赊销 80 件，每件 $150；条款 3/10, n/30。',
    'Customer returned 8 units; reverse selling price only.':'客户退回 8 件；本题仅处理售价退回。',
    'Customer paid the entire remaining balance.':'客户付清剩余全部欠款。',
    'Card sales $6,000; processor withheld a 2.5% fee.':'信用卡销售 $6,000；平台扣费 2.5%。',
    'Sold $4,000 on credit; terms 2/10, n/30.':'赊销 $4,000；条款 2/10, n/30。',
    'Collected the Nov 20 invoice in full.':'全额收取 11 月 20 日发票欠款。',
    'Beginning gross AR':'期初应收总额','Beginning ADA':'期初坏账准备','Credit sales':'赊销额','Total sales':'总销售',
    'Collections of ordinary receivables':'普通应收收款','Write-offs':'核销','Recovery of previously written-off AR':'收回已核销应收',
    '$500, reinstated then collected; NOT in the $81,000':'$500；先恢复再收款；不在 $81,000 普通收款中',
    'Loss estimate':'坏账估计','1.5% of CREDIT sales':'赊销额的 1.5%','Current':'未逾期',
    '1–30 days overdue':'逾期 1–30 天','31–90 days overdue':'逾期 31–90 天','Over 90 days':'逾期超过 90 天',
    'Gross trade AR':'贸易应收总额','ADA (credit)':'坏账准备（贷余）','Gross sales':'总销售收入',
    'Returns and allowances':'退货与折让','Sales discounts':'销售折扣','Card discounts':'信用卡折扣',
    '$9,000 cash advance on Dec 28; goods will be delivered Jan 8.':'12 月 28 日预收现金 $9,000；1 月 8 日交货。',
    '$7,500 credit sale shipped Dec 30 FOB shipping point; customer receives Jan 3.':'赊销 $7,500；装运点交货，12 月 30 日发货，客户 1 月 3 日收到。',
    '$6,000 sale shipped Dec 29 FOB destination; delivered Jan 4.':'销售 $6,000；目的地交货，12 月 29 日发货，1 月 4 日到达。',
    'Bank statement balance':'银行对账单余额','Deposits in transit':'在途存款','Outstanding checks':'未兑现支票',
    'Bank error':'银行错误','Bank wrongly charged Elm $450 for another company’s check':'银行误扣 Elm $450，属于另一企业支票',
    'Book cash balance':'账面现金余额','Interest collected by bank':'银行收到利息',
    '$120, not recorded in books':'$120，企业未入账','Service charge':'银行手续费','$60, not recorded in books':'$60，企业未入账',
    'NSF customer check':'客户退票 NSF','$340, originally recorded as collection of AR':'$340，原先作为应收收款入账',
    'Company error':'企业错误','A $900 supplier payment was recorded Dr AP $360 / Cr Cash $360':'实际付供应商 $900，错记 Dr AP $360 / Cr Cash $360',
    'Deposit in transit':'在途存款','Company recorded a deposit; bank has not.':'企业已记存款，银行未记。',
    'Outstanding check':'未兑现支票','Company recorded a payment; bank has not.':'企业已记付款，银行未记。',
    'Bank credited $200 belonging to another customer.':'银行误加 $200，实际属于其他客户。',
    'Book error':'企业账簿错误','Company recorded a $725 cash expense payment as $752.':'实际现金付费用 $725，企业错记 $752。',
    'Bank balance':'银行余额','Book balance':'企业账面余额','Interest not in books':'企业未记利息',
    'Bank fee not in books':'企业未记手续费','One unrecorded NSF check':'一笔企业未记退票','Unknown':'待求',
    'Invoice':'购货发票','$24,000; 2/10, n/30':'$24,000；条款 2/10, n/30',
    'Return before payment':'付款前退货','$3,000 at invoice price':'按发票价 $3,000','Payment':'付款',
    'Within discount period':'在折扣期内','Freight-in':'运入费','$600, paid cash':'$600，现金支付',
    'Delivery to customers':'送货给客户','$450, paid cash':'$450，现金支付','Beginning inventory':'期初存货',
    'Ending LIFO inventory':'期末 LIFO 存货','Beginning LIFO reserve':'期初 LIFO 准备','Ending LIFO reserve':'期末 LIFO 准备',
    'LIFO COGS':'LIFO 销售成本','LIFO net income':'LIFO 净利润','Tax rate':'税率',
    'Net sales':'净销售','COGS':'销售成本','Ending inventory':'期末存货','Separate error case':'独立错报题',
    'Year 1 ending inventory is overstated by $3,600':'第 1 年期末存货高估 $3,600',
    'Purchase on credit':'赊购','Cash sale':'现金销售','Selling price $3,000; cost $1,800':'售价 $3,000；成本 $1,800',
    'Sales return':'销售退回','Refund $500 cash; returned goods cost $300 and are saleable':'退现金 $500；退回品成本 $300，可以继续销售',
    'Beginning 100 units @ $20':'期初 100 件，单位成本 $20','Purchase 100 units @ $24':'购入 100 件，单位成本 $24',
    'Sell 120 units':'销售 120 件','Purchase 100 units @ $30':'购入 100 件，单位成本 $30','Sell 60 units':'销售 60 件'
  };
  const translateCell=x=>cellCN[x]||String(x).replace(/^Purchase (\d+)$/,'购货 $1').replace(/ credit$/,' 贷余').replace(/ debit$/,' 借余').replace(/^Nov (\d+)$/,'11 月 $1 日').replace(/^Dec (\d+)$/,'12 月 $1 日');
  for(const s of L.drills)for(const st of s.stages)for(const q of st.questions)q.context.rowsCN=q.context.rows.map(row=>row.map(translateCell));
  return L;
});
