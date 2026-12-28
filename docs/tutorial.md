# 面包厂的库存积压 · A bakery with too much stock

版本 `1.0.0-rc.1+tutorial.1` 在原有单身份企业局中引导操作。教学脚本使用种子 39，开局面包售价 9、生产倍数 1.1、企业现金 180,000。先由引擎正常结算 10 天，玩家接手时暂停。政府与家庭由原有 AI 负责。

## 建议节奏

| 预计用时 | 操作 |
|---|---|
| 2 分钟 | 根据生产和成交计算新增库存，区分当日利润与可用现金。可展开市场和 AI 动态。 |
| 1 分钟 | 打开售价建议，查找原因及代价。 |
| 1 分钟 | 练习采纳一半的降价幅度，再独立选择生产调整。 |
| 2 分钟 | 在两份副本上试算 15 天，比较期末库存和日利润。可取消草案后重新选择。 |
| 1 分钟 | 采纳或维持原设置，两种选择都可以完成。 |
| 2 分钟 | 让教学局按原实时引擎推进，在第 5 和第 10 天核对库存和实际日薪。 |
| 1 分钟 | 第 15 天查看复盘，对照两组预测、所选方案的实际结果和期间事件。 |

教程不设置倒计时。所有金额显示至小数点后两位，变化量先按原始精度计算。试算沿用顾问的种子 2026，不追加随机冲击。真实教学局保留原随机序列，期间会遇到集体加薪协议。复盘只报告所选路径的实局数据。另一条路径仍为试算。

## 隔离与验证

- 教学进度和带校验的世界快照单独放在本浏览器的 `atlas.tutorial.v1`，不调用正式存档写入函数。预览与取消只改教学界面的进度和草案。任意时刻可从右上角退出，再从主菜单继续或重玩。清理浏览器数据会移除本地进度。
- `node --test test/tutorial.test.js` 对照直接调用原引擎的结果，检查种子、积压、AI、暂停、正式排行榜排除、试算和取消的完整世界一致性，以及五档生产比例与两种决定共十组结果。
- `python test/tutorial.py` 在构建后使用 Chromium 和 WebKit 的触摸上下文。关闭本地静态服务器后，从主菜单开始，测试跳过、答错后停留、取消、退出和重载续玩、拒绝、重玩、确认、暂停、运行中退出及复盘。先创建真实正式存档与排名，再逐字比较数据库记录和当前槽位。视口为 1024×768 和 390×844。未在实体 iPad、Windows 或 macOS 上运行，未对真人学习用时作统计。
- 正式引擎 `engine.js` 未改动。顾问的 `project` 可选返回企业现金，原调用的报告字段保持不变。

## English notes

The tutorial starts from ten days of real settlement, with the enterprise role locked. The two projected worlds use the existing advisor assumptions. Only the chosen path is then run in the lesson. Checkpoints pause the live lesson after five and ten days. At day fifteen, compare actual balances, changes from opening and deviations from the selected estimate. The other path is hypothetical.

The ten-minute duration is a suggested reading and practice budget. There is no timer. Browser tests use touch emulation, not physical devices. The unranked save is separate from all regular slots and is local to the current browser origin.
