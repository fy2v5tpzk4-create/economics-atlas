# Economics Atlas

[GitHub Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml) · [文件校验表](SOURCE.sha256) · [MIT](LICENSE)

[English](README.en.md) · **1.0.0-rc.4** · [版本说明](RELEASE-NOTES.md) · [验收报告](docs/open-source.md)

面包厂提价，利润一定会增加吗？同一次调价，家庭和政府会看到什么？Economics Atlas 是一款可离线运行的双语经济模拟游戏。你可以经营企业、管理家庭预算、制定政策，或把三种身份交给不同玩家。每个游戏日都能查到库存、交易和资金去向。

**维护阶段 · 候选版本**　RC4 从原始成交重算政府税收、企业利润和家庭净储蓄，修正营销服务在 GDP 中的处理。教学模拟仍存在极端就业波动和长期债务压力。升级前请导出存档。

[经济模型审计](docs/economic-audit.md) · [长期模拟](docs/long-run.md) · [交易与资金流](docs/flows.md) · [政策参数](docs/policies.md) · [教学覆盖](docs/teaching-coverage.md) · [行为准则](CODE_OF_CONDUCT.md)

## 开始游戏

用 Git 克隆仓库，或解压源码包并保留隐藏文件。

```sh
git clone https://github.com/fy2v5tpzk4-create/economics-atlas.git
cd economics-atlas
```

安装 Node.js 22 或更高版本，在含 `package.json` 的目录执行以下命令。构建与 Node 测试均可离线进行，无需安装 npm 依赖。

```sh
node build.js
npm test
node server.js
```

打开 <http://127.0.0.1:8787/>。按 Ctrl+C 停止服务。首次通过本机服务或 HTTPS 加载后，等待离线缓存安装，再停止服务并刷新验证。暂停后请等「已保存」提示再刷新。升级前导出存档，更新时同时替换两个构建文件并关闭旧标签页。合作需要可达的同源服务器。[安装与故障排查](docs/run.md) · [私人房间](docs/coop.md)

## 经济图表与课堂讲评

从菜单进入同名面板。选定一条曲线拖拽，或让点沿曲线移动。用限价线检查短缺与过剩，保存 SVG。切到政策表，给两项税收方案分别记录判断并导出 CSV。[课堂操作与数据口径](docs/classroom.md)

独立工具在 `dist/student.html`。打印空白题单请打开 `dist/worksheet-zh.html` 或 `dist/worksheet-en.html`。公开源码不含教师专用讲评。完整游戏仍有实验室自测解析。

## 第一节课

1. **新手教程**　约十分钟，练习从面包库存积压判断经营压力，尝试采纳一半建议，比较两个 15 天试算。可以跳过或拒绝建议。教程保存在独立位置。
2. **推荐首局**　简单难度，政府和家庭由 AI 管理。开局暂停，点「展开建议与试算」将售价建议设为 50%，检查方案，确认或忽略后运行。前 30 天集团累计净利润目标为 10,000，未达标也能继续。本局使用正式槽位。
3. **换个身份**　从菜单或第 30 天复盘接管政府。固定市场回放让两种税率调整和维持现状从同一起点比较。确认后推进到第 45 天，核对三方实际变化与其他调整。使用独立教学存档。

## 功能与操作

| 入口 | 操作 |
|---|---|
| 新建世界 | 单身份、三方联动、自由沙盒、20 个情景，三种难度。可设置随机种子。 |
| 总览与决策 | 顶栏控制暂停与五档速度。企业与家庭操作通常影响下一日，央行政策等待 7 天，其他政府政策等待 14 天。 |
| 经济顾问 | 连续建议有五档采纳比例，离散建议可接受或拒绝。查看代价并试算，确认前不应用。 |
| 产业与任务 | 15 个产业、30 种商品与服务、20 项政策、50 个事件、150 项里程碑。 |
| 经济实验室 | 调节曲线参数，尝试 50 个交互模型和 60 道附解析练习。实验不改变游戏存档。 |
| 统计报告 | 日、月、季、年视图，导出 CSV、JSON、HTML、DOCX 或调用系统打印保存 PDF。 |
| 存档与排名 | 四个本地槽位。先导出 JSON 备份再切换设备。导入会替换当前槽且不计分。 |
| 私人房间 | 三席位协作、暂停投票与掉线 AI 接管。房间只存于服务进程内存。 |

手机宽度可点 ☰ 打开菜单。使用顶栏 EN 切换为英文。数据及参数用于教学，单次模拟不能证明因果或预测现实经济。

[玩家手册](docs/play.md) · [教程](docs/tutorial.md) · [顾问与决策](docs/controls.md) · [任务](docs/content.md) · [实验与课程](docs/learning.md)

## 研究与维护

- [模型假设和公式](docs/model.md) · [实验公式表](docs/formulas.md) · [系统架构](docs/architecture.md) · [接口](API.md) · [存档结构](SCHEMA.md)
- [贡献与测试](CONTRIBUTING.md) · [安全报告](SECURITY.md) · [变更记录](CHANGELOG.md)
- [许可证文本](LICENSE) · [第三方清单](THIRD_PARTY.md) · [发布流程](docs/releasing.md)

原创代码采用 [MIT 许可证](LICENSE)。请保留版权及许可声明。详见[发布清单](RELEASE-MANIFEST.md)和[第三方清单](THIRD_PARTY.md)。本快照不带原仓库历史。未做实体设备验收。
