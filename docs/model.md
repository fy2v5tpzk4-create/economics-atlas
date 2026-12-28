# Economics Atlas 模型及自主决策 / Model and AI

本模拟用于课堂实验。参数为虚构校准值，不可用于预测。货币以本币计，商品以标准篮子单位计，利率为年率。人口代表劳动年龄住户数，世界中只有一户由家庭面板控制。其余家庭合并核算。人口和产业结构在开局设定。日期从 2026 年元旦起按公历推进。决策以游戏日为单位，渲染速度不参与计算。

[经济模型审计](economic-audit.md) · [交易及资金流](flows.md) · [政策参数](policies.md) · [长期对照](long-run.md)

RC4 起营销服务在增加值核算中抵消。旧存档保留更新前的 GDP，比较跨版本统计时按 capitalOnlyFrom 识别边界。The accounting change applies prospectively.

## Daily sequence

1. Advance the seeded LCG (1664525 × state + 1013904223 modulo 2³²), expire previous shocks and draw a possible new shock. Multiply overlapping factors, generally bounded to 0.1–5. Removing a shock removes its multiplier. Stocks, debts and skills carry over.
2. Apply queued changes. The latest decision for a field replaces its predecessor. Central bank actions wait 7 days, fiscal and regulatory actions 14 days. The bank and treasury have separate accounts. A single government player directs both policy panels.
3. Service debt, pay deposit interest from the bank's own cash, match funded vacancies to workers and pay benefits and after-tax wages. Representative household eligibility by career requires skill 1, 1.15 or 1.5. Hours divided by 8 and the career premium affect both output and pay. Payroll cannot exceed available funds. Everyone outside the focal household is aggregated. Unemployment is the fraction of potential jobs unfilled from the population's perspective, including inactivity.
4. Buy capital and compliance services from the aggregate household sector. R&D and automation raise productivity with depreciation toward one, expansion increases job capacity, marketing improves attractiveness. Public training and infrastructure increase the next day's productivity in proportion to the share of planned purchases actually funded. The public program mix uses a common funding fraction.
5. Output is the least of labor productivity × hours equivalent × production intensity, available intermediate inputs, affordable overhead, and the resource ceiling. Normal daily productivity is 131 base-price currency units per worker. Each unit requires 0.12 × base price / supplier base price units of the linked good. Inputs carry moving-average cost. Procurement targets two production days times the purchasing multiplier. New orders arrive after production. Opening stocks and cash are endowments. A new subsidiary receives 50,000 from an existing firm and no stock.
6. Clear each good in stable order. Nominal consumer bids vary with yesterday's relative quote raised to 1 − absolute PED. Category budgets are spread over their goods, scaled down for affordability. Suppliers split each bid by available units × marketing quality × relative price raised to −(1 + PED). Quantities are capped by stocks. Unfilled amounts remain with buyers. Input orders precede households, public purchases and exports. Imports face tariffs. The foreign sector pays for exports from finite domestic-currency reserves replenished by imports. Exchange rate moves by exp((imports − exports)/(1000 × population)), daily log change capped at ±0.03 and level bounded to 0.25–4.
7. Pay subsidies, carbon levy and corporation tax on positive surplus, then dividends from available cash. Close the day, append statistics and check survival. The recorded daily ledger includes player loan and subsidiary transactions between ticks. Quantities are in firm and market state. Floating point comparisons should use a tolerance.

## Accounting and timing

- All receipts debit a counterparty. Bank loans and bank purchases of government bonds create matching cash and borrower debt. Principal repayment destroys both. Flows to or from mint identify these entries. Cash across all holders minus cumulative issuance plus cumulative destruction stays at the opening stock. Base credit ceilings are 3,000 per player household, 5,000 per firm capacity unit and 20,000 per person for public bonds. Multiply by monetary and credit settings and credit shocks. Private principal due is outstanding balance / 730 daily. Loan interest is (policy rate + 0.025) / 365 daily, public debt pays the policy rate, deposits earn half the policy rate subject to bank liquidity. Private firms in default or without cash and salable stock for 30 consecutive days close. Their assets and claims remain frozen. The system has no bankruptcy court or debt forgiveness.
- Nominal daily GDP estimates factory output valued at posted prices capped at twice base prices, less consumed intermediate input cost, plus paid capital services, sales taxes and tariffs. Marketing and compliance services enter and leave value added as intermediate costs. Inventory production counts once. Household purchases, wages, subsidies, financial transfers and export sales do not get added again. This simplified measure can diverge from expenditure accounts during price changes. Investment excludes marketing. R&D and other investments are expensed immediately in company accounts.
- CPI is a fixed base-budget weighted average of market transaction prices relative to good base prices, including current sales tax, multiplied by 100. No-sales goods keep their previous quote. Inflation compares to 365 days ago or the first recorded day during startup. Standard of living combines base-price household consumption per person, funded health spending and environmental quality, capped at 100. Daily through annual series use daily averages over completed calendar periods, even for flows. Retention is 730 days and 120 observations per longer frequency.
- 税收按实收额计算，企业净利润等于营业额加补贴减经营成本和税款，家庭净储蓄等于现金增量减新增净债务。达标率使用最近 30 日均值除以每日目标，开局不足 30 日使用已有天数。欠付债务会使相应分数最多为零。政府还须维持生活水平至少 35、通胀绝对值不超过 60%、失业不超过 50%、个税与消费税之和不超过 65%、企业税不超过 70%。在营集团雇员日薪不得低于 65，集团破产也触发约束。家庭平均工时最多 12 小时，基本需求满足率平均至少 80%，按食品、住房、交通、医疗实际购买量折合基价与 10、13、5、3 的最小比值计算，单日封顶 100%。
- 简单、普通、困难分别要求至少 3、2、1 项不足才启动危机。触发日显示 30，随后完整经过 30 个未恢复的游戏日才失败。恢复即取消，沙盒免失败。

## Explainable AI

Government revises decisions every 30 days. A deficit pushes up income tax and reduces expenditure, unemployment increases public spending, inflation relative to slack tightens credit and raises the interest rate. Cash reserves guide net borrowing. Firms revisit policy every three days. A smoothed sales forecast includes unmet bids. Unsold stock moderates production and price. Unit cost anchors price, scarcity supports wage offers, losses restrain them. Employment targets move toward forecast requirements. Firms expand at high utilization with sufficient liquidity and borrow or retire debt according to payroll coverage.

The autonomous focal household reassesses every week. It searches for qualified work, works longer after losses or low liquidity, adjusts saving for debt, unemployment and rates, cuts discretionary expenditure under pressure, studies when affordable and repays debt from surplus balances. Other households adapt daily to income changes, uncertainty, wealth, prices and the damped cycle. All use the same market settlement and finite accounts. Logs summarize recent choices. Run `node --test test/engine.test.js` for the autonomous ten-year simulation and independent accounting checks.

## RC1 复验 · AI 接管与极端值

沙盒中的竞争企业初始产能倍数仅用于生成竞争企业。设为零的产业保留索引占位，初始现金、存货和产出为零。玩家自建企业的启动资金和产能另算。竞争企业开局及 AI 招聘目标均受 100,000 人上限约束。

AI 接管时仍按正常决策周期行动。如果有需求和资源，企业会重启被设为零的采购。需求和销售预期为正且产能足够时，至少尝试招聘两人，避免不足一人的实际用工向下取整为零。家庭每周复核四项基本预算，补回低于标准的部分，需求不足时收回挤占其他项目的超额预算。实际成交仍受现金和库存约束。

The sandbox capacity multiplier initializes rival firms only. A zero-capacity placeholder starts with zero cash and stock. Player firms use separate settings. AI orders restart when demand and resources are positive. Where capacity permits, firms target at least two vacancies when forecast sales and market demand are positive. The weekly household review restores essential budgets after takeover. No extra funding is supplied.

## 公式核对与来源 / Formula guide and evidence

以 `engine.js` 的 `processDay`、`record` 和 `step` 为实现依据。下式中的金额均为游戏本币，流量取当日实际发生额。下标 i 表示商品，j 表示卖方，t 表示已完成日结。规则参数、种子、目标、延迟与事件强度来自本项目，未用实证样本估计。The parameters are illustrative. Each reference below explains a concept or an accounting convention. It does not supply the game's coefficients.

| Quantity | Implemented relation | Reading and limits |
|---|---|---|
| Output 产量 | `min(labour potential, inputs / unit requirement, cash / overhead, resource limit)` | 劳动潜力按技术、工时、公共投入和冲击调整。竞争企业按固定顺序分配岗位。 |
| Supplier share 卖方权重 | `sⱼ = stockⱼ × qualityⱼ × (baseᵢ / priceⱼ)^(1+elasticityᵢ)` | 按权重分摊出价并受可售数量约束。Allocation and rationing can depend on order. An unsold item keeps its last quote. |
| Firm profit 企业净利润 | `revenue + subsidy − cost − carbon levy − corporate tax` | 成本含工资、利息、中间品耗用和当日投资等。未售出库存与债务使利润和现金变动不同。 |
| Sample spending 样本生活支出 | `Σ purchases to home × (1 + salesTax)` | 政府情景只计样本家庭购买，不含贷款利息。Equal spending can buy different quantities. |
| Household net saving 家庭净储蓄 | `Δ(cash − debt)` | 一户明细与其他家庭合计并存，不能由这一户推断收入分布。 |
| Fiscal balance 财政差额 | `tax − spending` | 负号为赤字。发债和还本属融资，利息列支出。 |
| Money check 现金守恒 | `Σ cash − created + destroyed = opening cash` | 持有人包括政府、银行、企业、家庭与国外账户。Floating-point tolerance applies. |
| CPI | `100 × Σ weightᵢ × (1 + salesTax) × quoteᵢ / baseᵢ` | 固定预算权重在类别内平分，六类权重按 18、24、10、8、10、4 归一化。成交价含不同买家，不能替代官方住户样本。 |
| Inflation 通胀 | `CPIₜ / CPIₜ₋₃₆₅ − 1` | 不足 365 天时用首日作基期。Startup observations are not annualized. |
| Unemployment 游戏失业率 | `unfilled population positions / population` | 人口假设为潜在劳动力，包括未求职者。Official unemployment measures use a defined labour force and search criteria. |
| GDP proxy 产出估计 | `Σ(output × min(ask,2 × base) − consumed input cost + funded capital services) + collected sales tax + tariffs` | 按生产侧估值，包括库存生产。The expenditure identity in lab 33 is a separate exercise. Series at longer intervals are daily means, even for flows. |

### 怎样复现 / Reproduce

在推荐首局中只采纳价格建议的 50%，种子 123，确认后让第 1–30 天自然结算。比较累计集团净利润与第 30 天面包厂日利润。再从「换个身份」打开标准化的独立情景。该回放将开局价格建议延至第 29 天结算后执行，故与个人首局的干预日期不同。两项税率调整第 44 天才生效。观察期内有 AI、就业与市场变化，不能从单次回放识别政策净效应。

The advisor uses seed 2026 on copies and suppresses new shocks. The two branches share the starting state, but different later decisions or employment conditions can alter outcomes. Compare identical horizons. The model omits demographics, explicit expectations, market-clearing guarantees, a calibrated banking sector and real-world data. Use it to ask questions about trade-offs, never for investment, tax or policy forecasts.

### 概念参考 / Conceptual references

- [United Nations, System of National Accounts 2008](https://unstats.un.org/unsd/econstats/national-accounts/sna2008), chapter 6, production and intermediate consumption. The game uses a much narrower output proxy.
- [US Bureau of Labor Statistics, CPI calculation](https://www.bls.gov/opub/hom/cpi/calculation.htm), expenditure weights and aggregation. The game fixes a simplified basket and has no hedonic adjustment.
- [US Bureau of Labor Statistics, CPS definitions](https://www.bls.gov/cps/definitions.htm), employment and labour force concepts. Compare the treatment of inactivity above.
- [OpenStax, Principles of Economics 3e](https://openstax.org/details/books/principles-economics-3e), chapters 3, 5, 7 and 24–26 for supply, elasticity, costs, money and trade. The labs use project-specific functions. No textbook pages, illustrations or datasets are included.
- [实验对照表](formulas.md) · [课程范围与考纲链接](learning.md) · [独立算式测试](../test/reference.test.js) · [极端值测试](../test/extremes.test.js)
