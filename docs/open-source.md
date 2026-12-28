# Economics Atlas 1.0.0-rc.4 · 公开源码核查 / Snapshot checks

> 本页记录原始快照的本地检查。仓库各次提交的验收状态见 [GitHub Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml)。 This page records the original local checks. See Actions for per-commit results.

**范围**　为公开源码准备的独立快照。保持 RC4 和维护状态，未发布仓库、标签或服务。[文件边界与授权](../RELEASE-MANIFEST.md) · [本地复核步骤](releasing.md)

## 本次实测 / Local checks

Linux · Node.js 24.22.3 · Python 3.12.14 · Playwright 1.62.0 · Chromium 156.0.8078.79。使用本机预装浏览器与测试环境，跳过了 Playwright 宿主依赖预检。五项产物均与 RC4 对应的公开构建结果逐字节一致。

| 检查 | 实测结果 |
|---|---|
| `node build.js` | 构建游戏、缓存脚本、独立学生工具和中英空白题单。全部带 MIT 声明。 |
| `npm test` | 69 项通过，失败与跳过均为 0。课堂测试保留空白图、题目数量和无讲评断言，不含教师版校对。 |
| `python test/packaged.py chromium` | 从本机服务进入首局后停止服务，离线推进到第 30 天、保存、刷新、读取复盘。未观察到外部页面请求。 |
| `python test/classroom.py chromium` | 离线重载、拖动与触控模拟、窄屏、价格管制边界、SVG 和 CSV 导出、存档隔离通过。游戏内及中英独立题单各生成 3 页 A4，使用浏览器内存中的打印结果。 |
| `python scripts/preflight.py` | 校验源码、链接、外部资源模式、锁文件、版本、许可、缓存哈希及五项构建输出。 |

The local build produced the same five public files as RC4. All 69 Node tests passed. Chromium checks covered offline startup after caching, saving, reloading, the day-30 review, classroom controls, exports and blank worksheet pagination. The checks do not cover the private teaching edition.

## 已知限制 / Known limitations

- **经济模型**　[RC4 既有审计](economic-audit.md)与[长期模拟记录](long-run.md)保留原结论，未为本次打包重跑长期试验。模拟的单日未就业比例曾达到 81.02%，国债长期累积。它与现实统计的失业率口径不同。资金核对通过不能证明现实校准、因果关系或偿债能力。
- **存档与离线**　此前 Chromium 直接打开本地文件曾返回 ERR_BLOCKED_BY_ADMINISTRATOR。推荐使用固定的本机 HTTP 来源，首次加载后等缓存安装完成。存档受来源、浏览器配置、配额和隐私模式影响，切换设备或升级前先导出。
- **合作与排名**　房间保存在进程内存中，停服或超时后失效。排名只保存在本地。默认仅监听本机，未做公网压测、独立安全审计或部署。不要直接暴露服务。
- **教学与设备**　只覆盖部分课程主题。未获考试机构认证，未做独立教师或经济学家评审。未验证实体手机、平板、原生 Safari、Windows、macOS、屏幕阅读器、实体打印机及 Word 逐页排版。
- **未重跑**　本次未执行远端 GitHub Actions、WebKit、旧版升级、完整多人浏览器套件或联网公告复查。未签署制品。源码保留这些检查所需的测试和流程，旧版对照需自备已获授权的构建。

This is a teaching simulation. RC4 stress runs showed a peak simulated non-employment share of 81.02% and substantial debt growth. The model has no real-world calibration or independent academic validation. Use loopback HTTP when file URLs are blocked. Browser storage is origin-specific. Rankings are local and rooms are ephemeral. No public deployment or external security assessment was performed. Physical devices, native Safari, Windows, macOS, accessibility and physical printing remain unverified. This packaging check did not repeat long simulations, WebKit, prior-version upgrades, full browser co-op, remote advisory checks or hosted CI.
