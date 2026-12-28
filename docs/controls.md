# 决策与编辑器 / Decisions and editor

在决策面板逐项修改，用「执行」或 Enter 提交。字段下方显示当前值。政府的一般政策需 14 天，央行政策需 7 天。箭头后显示待生效值与剩余天数，重新提交当前值可撤销等待中的政策。百分数框填 12 表示 12%。企业下拉菜单用于切换集团成员，新企业由当前企业出资。借款和偿债可能只执行部分金额，请核对现金与债务。

Change one setting and press Set or Enter. The value below the label is active. Government decisions take 14 days and central bank decisions take 7 days. An arrow shows the pending setting and days left. Submit the active value to cancel a pending change. Enter 12 for 12%. Select a group company before funding a new firm. Credit and repayments can be partially filled. Check cash and debt after submission.

沙盒编辑器使用独立 JSON 格式 `atlas-config-1`。改变商品价格后，可单独设置玩家企业的售价。开局冲击与随机事件开关独立。目标按每日绝对金额设定，调整人口后请检查税收目标。

Sandbox presets use a separate `atlas-config-1` JSON format. Player firms have individual asking prices. Opening shocks are independent of the random event switch. Targets are absolute daily amounts. Review the tax target when changing population.

## 动态经济顾问 / Economic advisors

打开「经济顾问」查看当前身份的建议。联动、情景、沙盒可切换身份。集团可选择任一在营企业。简单模式在总览主动说明建议、效果、风险与延迟，顾问页有操作指引。普通模式显示精简提示，顾问页最多列三项。困难模式仅在主动打开顾问页时提供分析。三种难度使用相同经济模型。

- 每张卡片均显示引发建议的数据、调整方向、幅度、预期、风险和日结延迟。顾问不会覆盖尚未生效的同名政策。政府财政政策延迟 14 天，央行延迟 7 天，企业和家庭设置在确认后更新，影响下次日结。
- 选择百分比后，最终值等于原值加上建议变动量乘以采纳比例。例如利率从 3% 建议降到 2.5%，采纳 25% 后为 2.875%。求职开关、职业和整数招聘目标只能接受或拒绝。「全部半采纳」将这些离散项设为拒绝，可随后逐项改为接受。
- 首次选择会锁定草案，避免日历推进时改写个人选择。顶部显示分析日和当前日。点击「重新分析」丢弃草案并重算。切换页面、企业、身份或语言也会清除未确认的选择。游戏继续运行，必要时可先暂停。只有「确认执行」会提交更改。原值、权限或排队政策发生冲突时整组拒绝。
- 最终组合提示紧缩与刺激相抵、偿债和开支争用资金、价格与库存冲突、家庭支出超限等。试算以调整选择时的当前世界为起点，复制两份，分别保持原计划与提交所选组合，调用同一日结引擎推进 15 天。两组均使用独立于实局的固定种子 2026，保留已有事件、待生效政策和 AI，不追加随机事件或其他玩家决策。任一组提前结束时在同一天比较。表中为期末当日数值，不代表累计收益。试算不会改变实局随机数、日历、资金或成就，也不保证收益。
- 排行榜按本局获得的最高辅助程度记录无辅助、自动提示、查看方案、已采纳，默认筛选同类记录，旧成绩单独标记。打开顾问即属于查看，即使全部忽略也不会恢复无辅助类别。最高分与原计分公式不变。辅助标记保存在本机槽位元数据中，导入备份的对局仍不排名。

Open **Advisor** for the active role and choose a trading group member if needed. Easy gives detailed proactive tips, normal offers a short brief and up to three recommendations, and hard waits for an explicit request. Settings are independent. Percentages scale the proposed change. Job search, career and whole headcounts are binary. Half adoption leaves those actions rejected. Edit them separately before confirming.

The first selection locks the draft. Reassess to discard it and refresh the analysis. Navigation, language and role changes clear drafts. Only confirmation submits the batch. Stale settings, conflicting queued policies and lost permissions invalidate it as a whole. A paired 15-day simulation compares final daily indicators on two copies using seed 2026. Both preserve AI, active shocks and existing orders, without new random shocks or further player actions. Neither affects the live economy. Results are illustrative. Ranks default to matching assistance levels, recording the highest level reached in the run even if a better score was earned earlier.
