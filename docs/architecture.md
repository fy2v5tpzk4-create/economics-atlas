# 架构 / Architecture

The browser runs the local world. A private Node process advances a room for all seats. Both import the same settlement logic. No database server, inference service, frontend framework or third-party package is required to build or play.

```mermaid
flowchart TD
  UI[main.js / browser] --> C[controls.js]
  UI --> A[advisor.js]
  A -->|two copies| E[engine.js]
  C -->|validated actions| E
  E --> B[bounds.js and content.js]
  UI -->|local clock and checkpoints| S[runtime.js / IndexedDB]
  UI --> L[learning.js]
  UI --> D[classroom.js]
  D --> P
  D --> G[diagram.js and worksheets.js]
  UI --> R[reports.js]
  UI --> T[tutorial.js and first.js]
  UI --> P[switchview.js and perspective.js]
  T --> A
  P --> A
  UI --> H[coop.js]
  H <-->|same-origin JSON| N[server.js]
  N --> E
```

| 目录或组件 | 责任与边界 / Responsibility |
|---|---|
| `index.html`, `style.css`, `main.js` | 导航、语言、时间和活动面板。Local tabs render a shared world. Reports and drafts take snapshots. |
| `bounds.js`, `content.js` | 输入范围、商品、事件、情景和任务。Array positions are persistent identifiers. |
| `engine.js` | 创建世界、动作校验、计划提交、日结和规则 AI。No browser globals. The same module runs in Node. |
| `advisor.js`, `controls.js` | 规则建议、冲突提示、两份隔离试算、手动操作与编辑器。Actions reach the engine only on submission. |
| `tutorial.js`, `first.js` | 独立教程与正式首局记录。Day-30 review uses completed history and a fixed closing snapshot. |
| `perspective.js`, `switchview.js` | 政府接手回放、决策、调整记录和独立界面。Each new run receives a separate key. |
| `classroom.js`, `diagram.js`, `student.js` | 读取成交参照点，单独调用政府情景的 compare 和 project，临时保存练习状态。No action dispatch, clock, network or save writes. |
| `worksheets.js`, `classroom.css` | 共用题干和坐标轴。The game and student build share the same three blank worksheets as the print files. |
| `runtime.js`, `sw.js` | 时钟、排名、存档与离线缓存。Cache Storage holds the entry document. IndexedDB stores games separately. |
| `learning.js`, `reports.js` | 独立教学曲线与导出。SVG and the DOCX ZIP writer are implemented locally. |
| `coop.js`, `server.js` | 同源轮询、权限校验、投票和服务器时钟。No server-side persistent storage. |
| `test/`, `scripts/`, `.github/` | 自动化测试、交付检查、问题模板与只读 CI。No publication step. |
| `docs/`, `dist/`, `release/` | Documentation is tracked. Builds and release artifacts are generated locally. |

## 运行时约束 / Invariants

1. 单机按已完成的日结计时。暂停不消耗时间，速度只改变调用频率。Before applying a plan the engine checks ownership, old values, conflicts and bounds on temporary state. Accepted government policy enters a delayed queue.
2. 试算只使用世界副本。The test seed, active shocks, pending policies and role AI feed both branches. The original random sequence is preserved. The saved comparison covers daily endpoints.
3. 正式槽位 1–4 与本地榜单共用一个 IndexedDB 事务，更新前比较版本。The fallback snapshot and FNV checksum support recovery. They do not authenticate saves. The tutorial has its own localStorage key. Government exercises use separate IndexedDB keys.
4. 合作房间由服务器统一推进。The client sends actions and votes, never a replacement world. The room and seat secret stay outside offline saves. See [private hosting](coop.md).
5. `build.js` 按声明顺序内联命名导入，生成自包含 HTML，并将该文件的 SHA-256 写入缓存名。The bundler only supports the project's named exports and simple relative named imports. Add a module after its dependencies and exercise both Node and the browser. Keep the cache pair together on a dedicated origin. Old Atlas caches with the same prefix are cleared on activation.

[Module API](../API.md) · [State fields](../SCHEMA.md) · [Model](model.md)
