# 经济内容与任务 / Content and challenges

30 种商品与服务分属 15 个产业。每种商品指定一种中间品和一个家庭支出类别。价格和需求弹性仅为教学参数。50 个事件中，前 20 个分别是 20 个情景的初始冲击。冲击到期后停止乘数作用，已发生的交易、债务和库存变化继续保留。

150 项任务自动跟踪。每 30 天采样一次当日值，三方达标率采用引擎的移动窗口。情景复苏 20 项从第 90 日起检查，其余包括产业专精 30 项，以及公共政策、企业战略、家庭选择、宏观协调各 25 项。多企业时，同一任务的单厂条件须同时由同一家玩家企业达成。列表显示最接近达标的企业数据。已达成任务保留首次完成日，数值仍显示当前状态。任务是额外目标，不改变生存规则。单身份时 AI 的行为也会计入任务。

Goods have one upstream input and one consumption basket each. Prices and demand elasticities are illustrative. The first twenty event indices correspond to the scenarios. Shocks expire without reversing past transactions or restoring inventories.

Tasks are automatic milestones, evaluated simultaneously every 30 days on current values, with trailing ratios from the engine. Scenario milestones open on day 90. Firm-level conditions must hold on a single active player firm. The checklist shows the best matching firm's current values, retaining the first completion day. AI actions count in single-role games. Milestones have no effect on survival rules.

For maintainers, array positions for goods, events, scenarios and task rows are persistent identifiers. Append new items or migrate existing saves. Task expressions are conjunctions of simple numeric comparisons. Percentages use points, money and credit multipliers use factors. Ratios with no denominator fail their test.
