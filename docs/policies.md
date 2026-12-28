# 政策参数 / Policy parameters

来源为 bounds.js 和 engine.js。百分数按界面显示，内部除以 100。预算及净发债按每人每日本币计，最低日薪和失业补助另见说明。第 d 日提交，第 d + 时滞日的日结开始生效。同一字段的新决定替换旧队列，手动提交现值可撤销。步长供编辑器使用，顾问按比例插值可能更细。

These are fictional starting settings. The editor shows percentages. Budgets and net bond issues use currency per capita per day. The delay counts settlements after submission. Actual orders depend on funds and supply. Government AI may change settings only while managing that seat.

| 字段 | 政策 / Policy | 范围 | 默认 | 步长 | 延迟天数 | 传导 / Channel |
|---|---|---:|---:|---:|---:|---|
| incomeTax | 个人所得税 % / Income tax % | 0 … 80 | 12 | 1 | 14 | 从毛工资代扣，减少到手工资 / Withheld from gross pay |
| corporateTax | 企业所得税 % / Corporate tax % | 0 … 80 | 20 | 1 | 14 | 对正的税前盈余计征 / Positive surplus after the carbon levy |
| salesTax | 消费税 % / Sales tax % | 0 … 50 | 5 | 1 | 14 | 家庭购买额加税，进入 CPI / Household purchases and CPI |
| tariff | 进口关税 % / Import tariff % | 0 … 80 | 5 | 1 | 14 | 加到进口报价，国外账户收净价 / Import offer markup, foreign seller receives net value |
| carbonTax | 碳税 % / Carbon tax % | 0 … 30 | 0.5 | 0.5 | 14 | 企业销售额比例，非实际排放量 / Revenue proxy for carbon, no emissions data |
| spending | 公共采购 / Public purchases | 0 … 25 | 4 | 1 | 14 | 各商品均分的基础订单 / Equal base orders per good |
| welfare | 福利 / Welfare | 0 … 20 | 2 | 1 | 14 | 每人转移支付 / Transfer to each person |
| education | 教育 / Education | 0 … 20 | 3 | 1 | 14 | 教育类订单 / Education orders |
| health | 医疗 / Healthcare | 0 … 20 | 3 | 1 | 14 | 医疗类订单，实际交付影响生活水平 / Health orders and living standards |
| infrastructure | 基建 / Infrastructure | 0 … 20 | 4 | 1 | 14 | 各商品均分，实际交付影响次日生产率 / All goods, next-day productivity |
| training | 职业培训 / Job training | 0 … 20 | 1 | 1 | 14 | 教育类订单，实际交付影响次日生产率 / Education orders, next-day productivity |
| unemploymentBenefit | 每位失业者补助 / Per unemployed person | 0 … 70 | 18 | 1 | 14 | 每名未就业者补助，含未求职者 / Benefit per non-employed person including inactive people |
| bonds | 净发债（负值偿还） / Net bond issue (− to repay) | -50 … 50 | 0 | 1 | 14 | 正值逐日发行，负值逐日还本 / Daily issue or negative principal repayment |
| subsidy | 企业补贴 % / Business subsidy % | 0 … 30 | 1 | 1 | 14 | 按营业额支付，受国库限制 / Revenue share subject to available treasury cash |
| minimumWage | 最低日薪 / Minimum daily wage | 30 … 200 | 75 | 1 | 14 | 每名工人的日薪下限 / Daily wage floor before hours and career adjustments |
| environment | 环保力度 % / Environmental standards % | 0 … 100 | 20 | 5 | 14 | 提高单位经营服务费，也进入生活水平指数 / Service costs and living standards |
| regulation | 监管力度 % / Regulatory intensity % | 0 … 100 | 20 | 5 | 14 | 提高单位经营服务费 / Raises operating service cost |
| rate | 基准年利率 % / Annual policy rate % | 0 … 30 | 3 | 0.5 | 7 | 公债年息，私人贷款另加 2.5 个百分点，存息取一半 / Annual rate, private loans add 2.5 points, deposits earn half |
| money | 货币乘数 × / Money multiplier × | 0.1 … 3 | 1 | 0.1 | 7 | 只缩放借款与公债上限 / Scales borrowing ceilings only |
| credit | 信贷乘数 × / Credit multiplier × | 0.1 … 3 | 1 | 0.1 | 7 | 与货币乘数相乘，另受信贷冲击 / Multiplies the money factor, subject to credit shocks |

培训、基建和医疗按实际公共采购额与计划总额的比率统一折算，最高 100%。预算不保证成交。债券、贷款本金、转移支付不算最终产出。消费税是家庭从价税，和题单中的从量税不同。

Public training, infrastructure and health share a delivery ratio capped at one. Benefits and financing are excluded from output. The market sales tax is ad valorem, unlike the separate worksheet on a specific tax.
