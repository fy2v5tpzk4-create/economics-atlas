# 逐日交易与资金流 / Transaction and cash ledger

**审计边界**　一次日结从上次结算后、第一次手动操作前的余额开始，包含两次日结间的借款、还本和设立子公司。记账前拍摄期初快照，再提交操作和推进一天。查看报表时若刚提交即时操作，现金已变，损益仍是上一次完整日结。待到下一次日结再对账。存档中的 flows 是最近结算及此后即时操作，settled 指已结算的前缀，trades 是最近一日的商品成交。它们不保存全部历史分录。

Use opening balances before player actions. Compare them to the next completed settlement. Principal transfers can change cash while the clock is paused. Reconcile after the next step. Older flows roll off. The game keeps aggregate series and a daily ledger, not a permanent transaction archive.

| 类型 / Key | 付款 → 收款 | 经济处理 |
|---|---|---|
| loan / repay | 发行端 ↔ 政府、企业、家庭 | 同额改变现金与本金。发行端是记账标识，不是可消费账户。 |
| interest | 借款人 → 银行，银行 → 家庭 | 按实付记息。存款利息受银行现金约束。 |
| wage / tax | 企业 → 样本家庭或其他居民、政府 | 企业负担毛工资，到手额与代扣税分列。 |
| purchase / input | 家庭、政府或企业 → 国内企业 | 卖方记营业收入。买方原料先入库，下一次生产按移动平均成本结转。 |
| import / export | 国内买家 ↔ 国外账户 | 国外收到不含关税的进口价。政府不向自己缴纳关税。国外购买国内商品记出口。 |
| tax | 企业或家庭 → 政府 | 另含关税、消费税、碳税及企业所得税，只计实收。 |
| benefit / subsidy | 政府 → 居民或企业 | 转移支付和补贴计财政支出，不再计一次产出。 |
| investment | 企业 → 其他居民 | 实际购买研发、自动化和扩张服务。企业费用当期确认，产出侧视为资本形成。 |
| marketing / service | 企业 → 其他居民 | 营销、经营服务先记提供者收入，作为中间服务在生产核算中抵消。 |
| equity | 母公司 → 新公司 | 注资 50,000，新公司无初始存货。集团内不产生销售或产出。 |
| dividend | 企业 → 其他居民 | 利润分配不再扣一次利润。受可用现金限制。 |

## 核对顺序

1. 将 gov、bank、foreign、home、public 及每家企业视为单独持有人。按每条流水给付款方减、收款方加。只有 loan 和 repay 可连到 mint。核对每户现金与债务，另核对累计发行和回笼。国外储备计入封闭账本，故外贸不会凭空改变总现金。初始现金和债务是外生禀赋。
2. 每笔商品记录数量、单价与买卖方。家庭支付成交额乘以 1 + 消费税率。进口交易额含关税，国内采购政府自身不产生税收。原料增加额等于含关税买入成本，耗用取期初原料单位账面价。成品期末量 = 期初量 + 产量 − 销量。没有成交的市场沿用上次报价。
3. 政府税收 = 所有收款人为政府的 tax 之和。税收 − 实付支出 = 国库现金变化 − 政府债务变化。支出包括债息、福利、采购及企业补贴。政府发债不填入税收。
4. 每家企业利润 = 销售 + 补贴 − 毛薪 − 借款利息 − 耗用原料 − 经营服务 − 营销 − 资本服务 − 碳税 − 企业所得税。交叉核对为现金增量 − 净借款 + 已付股息 − 净收到的股权资金 + 原料账面值变化。按集团成员合计，不加入竞争企业。生产成本当日入账，未出售成品不按未来售价计入企业利润。
5. 样本家庭净储蓄 = 到手工资 + 补助 + 存款利息 − 含税消费 − 贷款利息 = 现金增量 − 净借款。其他居民是独立合并账户。没有家庭财富分布样本。
6. GDP 同时从生产与最终支出复核。生产估值为完工量乘以封顶报价，减耗用原料，加实际资本服务和消费税、实收关税。支出侧从交易重新计算家庭含税消费 C、政府实际采购 G、实付资本服务 K、出口 X、进口净价 M。

~~~text
Δ存货 = Σ(成品数量变化 × 当日企业报价 + 原料账面值变化)
估值调整 = Σ(当日产量 × max(0, 报价 − 2 × 基价))
模拟 GDP = C + K + Δ存货 + G + X − M − 估值调整
~~~

这里使用数量变化乘以当日报价，避免把期初成品涨价当作新产出。估值调整使支出桥接和生产侧的封顶规则相同。原料采用历史成本，资本服务当期费用化，未扣固定资本消耗。该桥接只验证本模型内部一致性，不能替代国民账户核算。第 33 个实验单独讲解标准支出恒等式。

## English verification note

Rebuild each account from paid transfers, matching loan or bond issuance and retirement to principal. Government revenue excludes financing. Household net saving equals the change in cash less the change in debt. Firm profit equals that net cash change plus dividends paid, minus net equity received, plus the change in input book value. Finished goods do not enter firm profit until sold, while their production costs are expensed daily.

Reconcile GDP from tax-inclusive household purchases, paid capital services, actual government orders, net exports and inventory change. Value the change in finished units at each firm's current asking price and include the change in input book value. Subtract the current production valuation above twice the base price. This last term explicitly reconciles the simulation's price cap. This is an internal teaching convention. Marketing and other intermediate services net out. Imported purchases use foreign receipts before duties for M.

可执行复核见 [ledger.js](../test/ledger.js)、[专项测试](../test/graduation.test.js) 和 [长期报告](long-run.md)。
