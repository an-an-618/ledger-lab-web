# Quiz 3 · 复习手册

Sales, receivables, cash & inventory · 2026-11-23

主范围 Chapter 6、7。课堂第七节先结束 Chapter 6，再进入 Chapter 7；第八节前半段补完存货。LIFO reserve、盘存系统与毛利法作为已出现于资料的补充，不代表确定考题。Chapter 8、9 已同步到笔记，但不纳入本手册主线。

## 复习路线

- **先辨认 · 15 min**：净销售、两种坏账估计、银行两端、成本流转与盘存系统。
- **做计算链 · 35 min**：Sales & Receivables 前三组 + Inventory 的涨价、跌价与 NRV。
- **练解释 · 15 min**：先读一句英文答案，关掉答案，再用同一话术回答相似小问。
- **查边界 · 10 min**：360 / 365、净应收、COGS 分子、退货后折扣、准备变动、银行账簿更正。

## 公式与口径速查

| Concept | Formula | 关键口径 |
| --- | --- | --- |
| Net sales | Gross sales − returns/allowances − sales discounts − course card discounts | 本课卡费为收入抵减；不要重复扣收款本金。 |
| Sales-method BDE | Credit sales × estimated loss rate | 直接得到费用，不减现有 ADA。 |
| Aging-method BDE | Target ending ADA − unadjusted ADA (credit + / debit −) | 先确定准备目标，再计算调整额。 |
| Net trade receivables | Gross trade AR − ADA | 准备贷余抵减，借余要先正确调整。 |
| Receivables turnover | Net sales / average NET trade receivables | 期初期末分别取净额后平均。 |
| Collection period | 360 / receivables turnover | 本课应收用 360；天数题设优先。 |
| Bank side | Statement + deposits in transit − outstanding checks ± bank errors | 银行端时间差通常不记企业分录。 |
| Book side | Book cash + unrecorded inflows − unrecorded outflows ± book errors | 逐项判断是否需要更正企业账。 |
| Inventory / COGS | COGS = BI + net purchase cost − EI | 同一个成本池，成本与资产相互钩稽。 |
| Periodic weighted average | Unit cost = full-period pool cost / full-period available units | 保留完整均价精度，按题目指定最终舍入。 |
| NRV | Estimated selling price − completion/selling costs | 逐项 min(cost, NRV)，不抵销升值。 |
| Inventory turnover | COGS / average inventory | 分子是 COGS，不是净销售。 |
| Days in inventory | 365 / inventory turnover | 本课存货用 365，不要混成 360。 |
| FIFO inventory conversion | LIFO inventory + ending LIFO reserve | 准备 = FIFO − LIFO。 |
| FIFO COGS conversion | LIFO COGS + beginning reserve − ending reserve | 用准备变动，而非只加期末准备。 |
| FIFO NI conversion | LIFO NI + (ending reserve − beginning reserve) × (1 − tax rate) | 假定只有 COGS 差异，税率一致。 |
| Gross-profit estimate | Estimated COGS = sales × (1 − GP % of sales) | 先确认毛利率分母是售价。 |

## Net sales & dated collections · 净销售与日期链

Revenue is recognized when earned. Returns, cash discounts and course card discounts reduce net sales; collection of an existing receivable is not new revenue.

先分清销售与收款。退货后余额才是折扣基数；折扣是否有效要看付款日期。本课卡费按 contra revenue。

1. Credit sale: Dr AR / Cr Sales Revenue.
2. Return: Dr Sales Returns / Cr AR.
3. Within discount: Dr Cash + Dr Sales Discounts / Cr remaining AR.
4. After discount: Dr Cash / Cr AR, full remaining balance.

**Worked example**

Nov 2: 80 × $150 = $12,000, 3/10, n/30. Nov 5: return 8 × $150 = $1,200. Nov 10: pay within discount; discount = $10,800 × 3% = $324, cash = $10,476. Card sales $6,000, fee 2.5% = $150, cash $5,850. Add another $4,000 sale: net sales = $22,000 − $1,200 − $324 − $150 = $20,326.

付款分录：Dr Cash 10,476；Dr Sales Discounts 324；Cr AR 10,800。卡销售：Dr Cash 5,850；Dr Credit Card Discounts 150；Cr Sales 6,000。跨月收款不再确认销售。

- 3/10 means 3% within 10 days; n/30 means full amount due in 30 days.
- 折扣不对退货部分重复计提；手续费分类以本课规则为准。

资料：HW6 E6-3；Chapter 6 slides 6–7（信用卡费）

## Allowance, write-off & recovery · 准备、核销与收回

Estimated losses are recognized as expense before specific write-offs. Write-off reduces gross AR and ADA equally, leaving net AR and income unchanged at that time.

估计时记费用；具体核销时消耗准备，不重复计费用。收回先恢复应收与准备，再记收现。

1. Estimate: Dr Bad Debt Expense / Cr ADA.
2. Write-off: Dr ADA / Cr AR.
3. Reinstate: Dr AR / Cr ADA.
4. Collect reinstated AR: Dr Cash / Cr AR.

**Worked example**

Beginning AR $18,000; credit sales $96,000; ordinary collections $81,000; write-offs $2,400; prior-year recovery $500 reinstated and collected. Ending gross AR = $30,600. Beginning ADA $1,100 credit → after write-off/recovery: $800 debit. Sales-method expense at 1.5% = $1,440 → ending ADA $640 credit → net AR $29,960.

恢复及收款对应收净影响为零，但恢复会把准备加回 500。不要把 recovery 当新收入；本例收回未计入普通收款 81,000。

- A debit ADA is a signed balance, not a negative loss estimate.
- 核销当时不改 NI；发生损失的预期已在估计时记费用。

资料：HW6 E6-10、E6-21；第六、七节笔记

## Sales percentage versus aging · 赊销法与账龄法

The sales method estimates expense directly; aging estimates ending ADA. Always identify what the method targets before subtracting an existing balance.

先写目标是什么：费用还是期末准备。只有账龄法要减原准备余额。

1. Sales method: credit sales × rate → BDE.
2. Aging: sum each age-group AR × loss rate → target ADA.
3. Aging adjustment: target − unadjusted ADA, with credit positive and debit negative.

**Worked example**

Aging: $24,000×1% + $10,000×4% + $6,000×12% + $2,000×45% = $2,260 required ADA. Existing ADA is $350 debit: expense = $2,260 − (−$350) = $2,610. Net AR = $42,000 − $2,260 = $39,740. A separate sales method on $90,000 at 2% gives expense $1,800, regardless of that debit balance.

先弥补借余 350，再形成贷余 2,260，需要贷记准备 2,610。账龄表不是把逾期的总额直接全部当坏账。

- Target ADA ≠ the adjusting entry amount.
- 赊销百分比法不能机械地套“目标减原余额”。

资料：HW6 E6-21；Chapter 6 bad-debt estimation

## Ratios with net receivables · 净应收比率及解释

Compare a period’s net sales with average net trade receivables. A longer collection period may indicate slower collections; the ratio alone does not establish the cause.

应收先净额，分母取平均；收账天数用 360。解释可给“可能原因 + 不能仅凭比率断言”。

1. Beginning net AR = gross AR − beginning ADA.
2. Ending net AR = gross AR − ending ADA.
3. Average the two net balances.
4. Use unrounded turnover to calculate days.

**Worked example**

Beginning gross AR $52,000, ADA $2,000 → net $50,000. Ending gross AR $68,000, ADA $4,000 → net $64,000. Average $57,000. Net sales $499,000 → turnover 8.75 times; collection period 360×57,000/499,000 = 41.12 days.

不要用 360/8.75 提前舍入。净应收下降在间接法 CFO 常是调整项，但推断具体客户收现前要排除估计、核销及其他非现金变化。

- Ending gross AR is not the course denominator.
- 41.12 天变长可能催收变慢，也可能信用条款放宽。

资料：Chapter 6 slides 68–69；第六节笔记；HW6 E6-26

## Bank reconciliation & correcting entries · 银行调节与更正分录

Reconcile the bank side and book side to the same correct cash balance. Only unrecorded or incorrect company-book items require company entries.

先列两端，再对平。不要把所有事项都做企业分录；企业错误要看原来借贷哪个账户、记了多少。

1. Bank: add deposits in transit; deduct outstanding checks; correct bank errors.
2. Books: record interest/collections, deduct fees and NSF, correct posting errors.
3. NSF that reversed an AR collection: Dr AR / Cr Cash.
4. Outstanding checks and deposits in transit: no new book entry.

**Worked example**

Bank $14,280 + transit $2,100 − outstanding checks $1,760 + wrong bank charge $450 = $15,070. Books $14,810 + interest $120 − fee $60 − NSF $340 − payment error $540 = $15,070.

企业实际付供应商 900，却 Dr AP 360 / Cr Cash 360：补 Dr AP 540 / Cr Cash 540。另记利息 Dr Cash / Cr Interest Revenue 120；手续费 Dr Bank Expense / Cr Cash 60；退票 Dr AR / Cr Cash 340。

- 银行误扣调银行端并通知银行；不是企业费用。
- 常规应计递延通常不碰 Cash，但银行账簿更正可以。

资料：第七节笔记；Chapter 6 bank reconciliation

## Internal control in one sentence · 内控简答的核心句

Separate cash custody, recording and independent reconciliation. Controls provide reasonable assurance, subject to limitations such as collusion and management override.

看到“同一个人收款、记账、对账”，写职责分离即可；不用写长篇企业治理方案。

1. Name the weakness: incompatible duties are combined.
2. Give one concrete change: independent reconciliation.
3. State the effect: independent check / reduced opportunity to conceal errors.

**Worked example**

Question: A cashier records AR and reconciles the bank account. Model: “Assign bank reconciliation to someone who does not handle cash or record receivables. This provides an independent check.”

句型：Assign [task] to an independent employee. This separates [custody] from [recording/checking].

- 不要承诺内控保证没有任何舞弊。
- 题目要 one improvement，就写一项明确做法。

资料：Chapter 6 internal control；第七节笔记

## Inventory ownership & cost bridge · 存货归属与成本桥接

Inventory cost includes necessary acquisition costs and freight-in. Freight-out is a selling expense. Inventory ownership depends on title and stated shipping terms.

先问“是谁的存货”，再算“多少钱”。可供销售成本分到 COGS 与 EI。

1. Net purchases = invoice purchases − returns − discounts + freight-in.
2. Goods available = BI + net purchases.
3. COGS = goods available − EI.
4. Infer purchases = COGS + EI − BI.

**Worked example**

Invoice $24,000; return $3,000; 2% discount on remainder; freight-in $600: net purchase cost $21,180. Freight-out $450 stays in selling expense. Independent case: BI $18,500, EI $22,700, COGS $136,800 → purchases $141,000.

FOB shipping point 通常发货转移；FOB destination 到达转移，按题设控制转移处理。寄销品位置与归属可能不同。

- Net sales is a distractor when inferring purchases from BI/EI/COGS.
- 不要把运出费加进存货。

资料：HW7 E7-4；Chapter 7 inventory cost；第七节笔记

## Periodic FIFO / LIFO / weighted average · 成本流转：涨价与跌价

FIFO assigns oldest costs to sold units and leaves newest costs in EI. LIFO does the reverse. Periodic weighted average uses one cost pool for the whole period.

主观题先写价格方向，再写 COGS 与利润方向。HW7 特意有跌价题，不可默认涨价。

1. Units available − units sold = ending units.
2. FIFO EI: retain newest layers. LIFO EI: retain oldest layers.
3. Periodic WA: total cost / total units × ending units.
4. COGS = pool − EI; pretax income = sales − COGS − operating expenses.

| Periodic case | FIFO EI / COGS / pretax | LIFO EI / COGS / pretax | WA EI / COGS / pretax |
| --- | --- | --- | --- |
| Rising: 120@$20 + 100@$24 + 80@$28; sell 180@$50; OpEx $1,600 | $3,200 / $3,840 / $3,560 | $2,400 / $4,640 / $2,760 | $2,816 / $4,224 / $3,176 |
| Falling: 100@$30 + 120@$26 + 80@$22; sell 170@$48; OpEx $1,500 | $3,060 / $4,820 / $1,840 | $3,780 / $4,100 / $2,560 | $3,414.67 / $4,465.33 / $2,194.67 |

**Worked example**

Rising case: pool cost $7,040, ending units 120. FIFO EI = 80×28 + 40×24 = $3,200. LIFO EI = 120×20 = $2,400. WA EI = $7,040/300×120 = $2,816. At 25% tax LIFO pays $690, the lowest here. Falling case: FIFO has the highest COGS, so at 20% tax it pays $368, the lowest here.

表内 WA 均为 periodic，全精度均价；最终 EI 四舍五入到分，COGS = 总成本减已舍入 EI。四舍五入规则已在练习中明示。

- Cost-flow assumptions need not match physical movement.
- LIFO is not always the lowest-tax method: prices can fall.

资料：HW7 E7-10；Chapter 7 costing；第七节笔记

## Item-by-item lower of cost and NRV · 逐项成本与 NRV 孰低

Report each item at the lower of cost and NRV. NRV is estimated selling price less the costs needed to complete and sell it.

是按照较低者计量，不能说“为了谨慎故意低估到 NRV”。本手册采用 HW7 的逐项 NRV 测试。

1. Calculate unit NRV.
2. Compare unit cost and unit NRV.
3. Multiply the lower amount by quantity; sum all items.
4. Write-down = original cost − measured amount; charge COGS if specified.

| Item | Qty | Cost | Selling price − selling cost = NRV | Carrying total | Loss |
| --- | --- | --- | --- | --- | --- |
| A | 50 | $30 | $38 − $3 = $35 | $1,500 | $0 |
| B | 80 | $24 | $25 − $4 = $21 | $1,680 | $240 |
| C | 40 | $45 | $42 − $5 = $37 | $1,480 | $320 |
| D | 60 | $18 | $22 − $2 = $20 | $1,080 | $0 |

**Worked example**

Inventory at cost $6,300 → lower-of-cost-and-NRV amount $5,740; write-down $560. Entry: Dr COGS $560 / Cr Inventory $560. Pretax income and assets fall by $560.

A、D 的 NRV 高于成本也不能上调来抵销 B、C。课件中的 LCM、replacement cost 与 NRV 有不同定义，按题目指定口径作答。

- NRV is not simply selling price.
- Item-by-item testing does not permit offsetting gains.

资料：HW7 E7-13；第七节笔记；Chapter 7 valuation

## LIFO reserve: stock versus flow · LIFO 准备：存量与流量

The ending reserve converts ending inventory. The change in reserve converts COGS because COGS depends on both beginning and ending inventory.

库存转换加期末准备；费用转换看准备变动；净利润转换还要扣税。

1. FIFO EI = LIFO EI + ending reserve.
2. FIFO COGS = LIFO COGS + beginning reserve − ending reserve.
3. FIFO NI = LIFO NI + reserve increase × (1 − tax rate), under stated assumptions.

**Worked example**

All amounts in thousands: LIFO EI 480; reserve 30 → 42; LIFO COGS 2,100; LIFO NI 180; tax 25%. FIFO EI 522; FIFO COGS 2,088; FIFO NI 189.

准备增加 12 → FIFO COGS 低 12 → 税前利润高 12 → 税后利润高 9。保留题目金额单位，不把千美元与美元混用。

- Adding only ending reserve to COGS gives the wrong direction.
- 这是课堂与 HW7 中出现的延伸，不代表考试一定出。

资料：HW7 E7-19；Chapter 7 slides 71–72；第八节的 Chapter 7 部分

## Inventory ratios & errors · 周转比率与错报方向

Inventory turnover uses COGS, not sales. Overstated EI reduces current COGS and raises current income; carried into next BI, the direction reverses if the next EI is correct.

平均存货用期初期末；本课天数 365。错报先写 COGS 公式再判断方向，别凭记忆猜。

1. Average inventory = (BI + EI)/2.
2. Turnover = COGS / average inventory.
3. Days = 365 / unrounded turnover.
4. Error chain: EI ↑ → COGS ↓ → NI ↑; next BI ↑ → COGS ↑ → NI ↓.

**Worked example**

BI $32,000; EI $40,000; COGS $216,000 → turnover 6.00; days 60.83. Separate error: Year 1 EI overstated $3,600 → Year 1 NI overstated $3,600; Year 2 NI understated $3,600 if Year 2 EI is correct and no earlier correction is made. Ignore tax.

两年累计利润可能抵销，但两年的单年利润仍错误。高周转可能效率高，也可能缺货；解释一两句即可。

- Receivables days use 360; inventory days use 365.
- Ending inventory error affects both balance sheet and income.

资料：Chapter 7 slides 67–68；第八节笔记

## Perpetual / periodic & moving average · 盘存系统及移动平均

Perpetual inventory records both revenue and COGS at each sale. Periodic inventory determines COGS at period-end. Moving average updates after each purchase.

系统与成本流转方法是两个维度。题中写 WA 还不够，须知道 periodic WA 还是 perpetual moving average。

1. Perpetual purchase: Dr Inventory / Cr AP or Cash.
2. Periodic purchase: Dr Purchases / Cr AP or Cash.
3. Perpetual sale: revenue entry + Dr COGS / Cr Inventory.
4. Saleable return under perpetual: Dr Inventory / Cr COGS at cost.

**Worked example**

Moving average: begin 100@$20, buy 100@$24 → average $22; sell 120 → COGS $2,640, 80 units cost $1,760 remain. Buy 100@$30 → pool $4,760/180 units. Sell 60 → COGS $1,586.67; EI reconciles to $3,173.33.

定期 WA 会把整期 300 件总成本一起算，结果可能不同。本题按最终成本舍入，再从成本池扣除，以保持 EI/COGS 钩稽。

- A $500 sales return can restore inventory at $300 cost, not $500 selling price.
- 损坏货物不能默认恢复为原可销售成本。

资料：Chapter 7 systems；第八节笔记（补充）

## Gross-profit estimate & exam routine · 毛利估计与读题顺序

A gross-profit percentage of sales implies COGS equals sales times one minus that rate. Estimates do not replace normal inventory records and counts.

先看 percentage of sales 还是 markup on cost；再检查金额单位、时间、系统和需要回答什么。

1. Underline the system, price trend, method, dates and unit.
2. List Required parts before calculating.
3. Keep unrounded ratio/average values until the final output.
4. For “briefly explain”, give one claim and one reason.

**Worked example**

BI $20,000 + net purchases $90,000 = pool $110,000. Sales $120,000, GP 35% of sales → COGS $78,000. Estimated inventory $32,000. With no surviving goods after a fire, this is the estimated loss.

考前检查：退货后折扣；赊销法不减 ADA；账龄法目标减原余额；核销不重记费用；银行端不重复入账；存货天数 365；NRV 减销售费用；LIFO reserve 用变动。

- Do not calculate COGS as 35% of sales when 35% is gross profit.
- Read “in thousands” and “ignore tax” before entering amounts.

资料：Chapter 7 gross-profit estimate；第八节笔记（补充）

## 英文读题词组

| Read this | 理解为 |
| --- | --- |
| on account / on credit | 赊账，不是已经收现 |
| within the discount period | 仍在现金折扣期内 |
| net of returns | 先扣退货 |
| write off | 核销具体应收 |
| reinstate | 恢复已核销应收 |
| before adjustment | 调整前，不是目标期末余额 |
| credit / debit balance | 余额在贷／借方；不要与应收是否收回混同 |
| outstanding checks | 已开出但银行未兑现支票 |
| deposit in transit | 企业已记、银行尚未记的存款 |
| FOB shipping point / destination | 装运点／目的地交货 |
| goods available for sale | 期初存货加净购货 |
| periodic / perpetual | 定期／永续盘存 |
| rising / falling prices | 涨价／跌价，决定方法排序 |
| net realizable value | 售价扣完成及销售费用后的净额 |
| briefly explain / justify | 用一两句说明判断与原因 |
| effect on net income | 问利润方向与金额，不只是分录 |

## 一两句英文，把核心说清楚

### 判断 + 原因

X increases/decreases because Y increases/decreases.

X 增／减，因为 Y 增／减。

Example: COGS decreases because ending inventory increases.

### 不变 + 原因

X does not change because A and B decrease equally.

A、B 等额减少，X 不变。

Example: Net receivables do not change because AR and ADA decrease equally.

### 确认时点

Revenue is recognized when earned, not simply when cash is received.

收入在赚得时确认，不单凭收现。

Example: The advance is a liability because the goods have not been delivered.

### 核销

No new expense is recognized at write-off.

核销时不确认新的费用。

Example: The loss was estimated earlier under the allowance method.

### 账龄调整

The adjustment brings the existing balance to the required ending balance.

调整使原余额达到目标期末余额。

Example: Aging estimates ending ADA, not expense directly.

### 折扣基数

The discount applies only to the remaining balance after the return.

折扣只对退货后余额计算。

Example: The return reduces the amount owed.

### 银行时间差

No book entry is needed because the company has already recorded it.

企业已记账，无需再记。

Example: Outstanding checks adjust only the bank side.

### 更正分录

This is a book correction, so Cash must be adjusted.

账簿更正需要调整现金。

Example: The payment was understated by $540 in the books.

### NSF

The customer still owes the amount, so restore the receivable.

客户仍欠款，恢复应收。

Example: An NSF check is not automatically a bad debt.

### 内控建议

Assign reconciliation to an independent employee.

让独立员工做对账。

Example: This separates cash custody from recording and checking.

### 内控边界

Internal control provides reasonable assurance, not a guarantee.

内控提供合理保证。

Example: Collusion can still defeat the control.

### 比率解释

A higher/lower ratio may indicate X. More evidence is needed to identify the cause.

比率可能提示 X，原因需更多证据。

Example: A longer collection period may indicate slower collections.

### 有条件结论

This holds only if there are no other changes in X.

仅在 X 没有其他变化时成立。

Example: An AR change alone does not prove cash collected.

### 取得成本

The cost is necessary to bring the goods to a saleable location and condition.

使商品达到可销售地点及状态所需的成本。

Example: Freight-in is included in inventory cost.

### 价格与方法

Under rising/falling prices, X gives higher COGS and lower taxable income.

按涨／跌价说明成本与应税利润方向。

Example: Under falling prices, FIFO gives the highest COGS here.

### NRV

Inventory is reported at the lower of cost and NRV.

存货按成本与 NRV 孰低计量。

Example: NRV is selling price less selling costs.

### 逐项测试

Gains on one item cannot offset losses on another under an item-by-item test.

逐项测试下升值不能抵销别项减值。

Example: Inventory is not written up above cost.

### 准备变动

COGS depends on both beginning and ending inventory.

COGS 取决于期初与期末存货。

Example: Therefore the conversion uses the change in reserve.

### 存货错报

Overstating ending inventory understates COGS and overstates income.

期末存货高估 → COGS 低估 → 利润高估。

Example: The direction reverses when it becomes next year’s beginning inventory.

### 盘存系统

Under periodic inventory, COGS is determined at period-end.

定期盘存下 COGS 期末确定。

Example: Perpetual inventory updates cost at each sale.

### 均价差异

The result depends on when average cost is recalculated.

结果取决于重算均价时点。

Example: Moving average is recalculated after each purchase.

## 考前自测

**Target ADA $1,200 credit; existing $200 debit. What is aging expense?**

$1,400. Target − (−200).

账龄法减有符号原余额。

**Credit sales $50,000, loss rate 2%, existing ADA $300 credit. Expense?**

$1,000. Do not deduct existing ADA.

赊销法锁定费用。

**Does allowance-method write-off reduce net receivables?**

No. AR and ADA decrease equally.

核销当时净额不变。

**Who records deposits in transit again?**

Neither side makes a new company entry; add them to the bank reconciliation side.

企业已记，银行端调节。

**Falling purchase prices: which method gives the lowest tax in the periodic case?**

FIFO: highest COGS, lowest taxable income here.

不要默认 LIFO 省税。

**Inventory turnover is 6. Which days formula?**

365 / 6 = 60.83 days.

应收另用 360。

**Item cost $24; sale price $25; selling cost $4. Measured at?**

$21 per unit.

NRV 为 21，不是售价 25。

**Reserve rises from 30 to 42; LIFO COGS 2,100. FIFO COGS?**

2,100 + 30 − 42 = 2,088.

COGS 用准备变动。

**Perpetual cash sale at $3,000; cost $1,800. What entries?**

Dr Cash 3,000 / Cr Sales 3,000; Dr COGS 1,800 / Cr Inventory 1,800.

售价与成本两笔。

## 来源与边界

依据 Chapter 6/7 课件、第六至第八节笔记、云盘 Quiz 3 串讲及 HW6/HW7。本文演算为原创改编，非老师原答案。

已校订 NRV 表述，并明确 periodic weighted average 与 360/365 天数口径。主范围 Chapter 6、7；课堂第八节的存货补充不代表确定考题。
