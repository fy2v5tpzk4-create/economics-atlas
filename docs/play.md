# Economics Atlas · 玩家手册 / Play guide


## 换个身份 · Switch roles

解压后打开 `dist/index.html`，在主菜单或推荐首局第 30 天复盘中点「换个身份」。两个入口使用同一段固定种子的独立回放，保留你自己的首局。先看面包厂调价前后两天的三方数据，再以政府身份比较维持现状、降低消费税、提高个人所得税三种方案。试算可取消，确认后再推进到第 45 天。展开复盘可查看同期 AI 调整、就业与事件。

每个新情景有独立的本地教学存档，不占正式槽位，不计排名。创建、确认和实际推进后保存。再次进入「换个身份」可以继续、查看已有复盘或另开一局。关闭浏览器前请留意存档提示，浏览器禁止本地存储时只能在当前页面体验。

Choose **Switch roles** in the main menu or the day-30 first-game review. Both entries replay the same first-market price change in an independent save. Take over government, compare three choices from one snapshot, then confirm one and advance to day 45. Reopen **Switch roles** to resume or review. The exercise uses the existing unranked teaching category and leaves the four regular slots available.

[政策试算口径 / Policy comparison](classroom.md)

## 推荐首局 · First game

打开 `dist/index.html`，在主菜单或教程结束页点「推荐首局」。这是简单难度的正式企业局，使用空闲存档槽，四槽已满时可选择替换或取消。开局暂停。政府和家庭由 AI 管理。首页显示面包厂库存、日净利润、现金和前 30 天集团累计净利润目标。可随时关闭引导、直接运行。第 30 天复盘后可以继续经营，在首页可再次查看复盘。

Choose **First game** from the menu or **Recommended first game** at the end of the tutorial. The game starts paused in an available regular save slot. Run the bakery on Easy while AI manages government and households. Aim for 10,000 in cumulative group profit over 30 days. The guide is optional. Save a forecast without applying it, confirm a plan, or run with no changes. Review your decisions on day 30 and keep playing regardless of the result.

[首局操作 / First game](../README.md#第一节课)

## 新手教程 · Tutorial

解压后打开 `dist/index.html`，点主菜单的「新手教程」。窄屏可先点左上角 ☰。约 10 分钟，自定节奏，不限时。进入教学时正式局暂停，退出后可自行恢复。教学存档保存在当前浏览器的独立本地键中，不占用正式槽位，不进排行榜。切换语言、退出、重玩与跳过均无需联网。浏览器禁用持久存储时仍可在本页完成。已加入合作房间时先退出房间再开始教程。

Open `dist/index.html` and choose **Tutorial** from the main menu (☰ on small screens). The self-paced bakery lesson is designed for about ten minutes. It pauses regular local play and uses a separate unranked save in this browser. Resume the regular clock manually after leaving. Exit any co-op room before starting. You can finish in either language, with or without accepting the plan.

[教学流程与验收 / Tutorial walkthrough and checks](tutorial.md)

## 顾问版 · Advisor edition

教程沿用 `v1.0.0-rc.1+advisor.1` 的顾问系统。从左侧「经济顾问」进入。全部建议默认忽略，请先逐项选择、查看组合试算，再点击确认执行。困难模式不会自动展示建议。排行榜默认显示相同辅助类别。详见 [顾问操作与试算假设](controls.md)。

Select Advisor from the navigation menu. Recommendations default to ignored. Review changes, conflicts and the paired simulation before confirming. Hard mode offers advice on request. The local board defaults to matching assistance categories.

## 快速开始

解压源码后先用 Node.js 22+ 执行 `node build.js`。桌面浏览器可直接打开 `dist/index.html`。浏览器若限制本地文件、存储或脚本，使用下面的本机服务器。iPad Safari 建议通过可信 HTTPS 地址加载，首次联网打开后等待缓存完成，再断网刷新确认。iOS 文件预览可能不执行 JavaScript。单文件已包含游戏、图表和公开教学内容，无 CDN、字体下载、遥测或账号。联机使用独立服务器。

1. 初始世界为暂停的普通难度政府练习局。「选择身份与模式」可新建存档，指定种子、身份、难度或情景。单身份锁定，另外两方由 AI 接管。其他本地模式在决策中心切换三方，沙盒危机到期仅记录警告。
2. 顶栏运行或暂停，1–5 档每秒约推进 1、3、7、15、30 日。后台自动暂停单机，不追赶休眠时间。顶部百分比依次为税收、净利润和净储蓄的近 30 日达标率。普通局两方不足即进入 30 天倒计时。查看右侧日志、产业库存、家庭需求和财政余额，再决定干预。
3. 例如进入三方联动，降低企业生产强度、增加家庭教育预算，或下调央行利率。前两项在下次日结体现，利率 7 日后生效。统计报告记录打开时的快照，点击更新后可切换频率、基期、指标，下载 CSV、JSON、HTML、Word 或选择打印保存 PDF。经济实验室的曲线使用独立参数，调节滑块不会影响世界。
4. 四个 IndexedDB 槽位按浏览器来源隔离。每 15 个游戏日、决策后、暂停和切到后台时尝试自动保存。关闭前可手动保存并导出 JSON。换设备、清空浏览器、切换域名或升级前请保留备份。备份恢复覆盖当前槽且不参与排名。打开同一存档的标签页以先写入者为准，后写入者停止自动保存，可先导出再重新加载。浏览器或设备突然终止可能丢失最后一次成功保存之后的进度。
5. 本地竞技可按模式、身份、难度筛选，按年数、得分或平衡排序。每局保留最高得分快照。三方达标率各限制在 0–1，平衡取最低百分比，得分为存活日数乘以（1 + 平均达标率 + 平衡 / 100），四舍五入。自定义沙盒、备份恢复和合作房间均不参与。离线成绩由本机保存，不能作为可信的全球竞赛成绩。

## Run and build

Use Node.js 22+ in the project directory. There are no third-party production dependencies. The offline edition is a single self-contained HTML file. Double-click it in a desktop browser that permits local scripts and storage, or run the local server. On iPad use Safari over trusted HTTPS and verify offline reload once the service worker is installed. Local play works without a connection. Co-op requires a reachable server.

```sh
node build.js
npm test
node server.js
```

Open http://127.0.0.1:8787/ on the host. The build emits deterministic `dist/index.html` and `dist/sw.js`. Keep both for HTTP hosting. The service worker caches only the entry page on this origin. Close all tabs to activate an updated cache. No automated publishing is configured.

Select **Choose role & mode** before running to change the default government practice world. Single role locks the choice. Linked, scenario and sandbox worlds share one clock and switch roles in Decisions. The top bar shows 30-day attainment for tax receipts, group net profit and household net saving. A sustained shortfall across three, two or one roles on easy, normal or hard starts a 30-day crisis. Restore performance to cancel. Sandbox continues after a warning. Speed changes never alter daily equations. Reports capture a dated snapshot. Refresh before exporting.

Four IndexedDB slots autosave every 15 days, on actions, pause and backgrounding. A stale tab stops saving on conflict. Export a backup before switching browsers, clearing storage or closing a conflicting tab. The previous snapshot is retained for recovery. Version 1 unwrapped world envelopes migrate to version 2 with a checksum at the next save. Checksums detect corruption and do not authenticate files. Only open trusted saves. Local ranks retain the best score per standard run. Imported runs, custom settings and co-op are excluded.

暂停后等「已保存」提示再刷新或关闭。写入结束前强制关闭可能丢失进度。After pausing, wait for **Saved** before reloading or closing. A forced exit can interrupt a pending write.
