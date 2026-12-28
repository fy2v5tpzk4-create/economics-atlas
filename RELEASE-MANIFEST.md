# Economics Atlas · 公开源码发布清单 / Public source manifest

**1.0.0-rc.4** · `Public-Source.zip` · 候选版 / Release candidate

本仓库从已审核的 `Public-Source.zip` 建立新历史。原始快照的 SHA-256 为 `71584b4e0f8f3d05c1f17370f78303c69a11e4d225f705db794dfe75e4ec1098`。仓库中的校验表对应当前提交。打开 [中文说明](README.md) 或 [English README](README.en.md) 开始。原私有仓库历史未导入。下文的历史审查记录对应原始快照。当前提交的自动化检查见 [GitHub Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml)。

## 文件范围 / Contents

共 97 个普通 UTF-8 文件，含隐藏的 GitHub 配置。根目录下的 `SOURCE.sha256` 逐项列出其余 96 个文件的路径和 SHA-256。校验表不包含自身。清单用于核对文件完整性，未使用数字签名。

| 位置 | 数量 | 用途和来源 |
|---|---:|---|
| 根目录，不含校验表 | 41 | 现有游戏与服务器源码、项目绘制图形、虚构情景及参数、原创空白题、包元数据、构建入口、许可证、双语说明和维护文件 |
| `docs/` | 18 | 项目说明、模型与资金流、政策、运行指南、课程对照、历史模拟记录及本次核查范围 |
| `scripts/` | 5 | 参数与报告生成、测试工具检查、本地公开打包与校验 |
| `test/` | 26 | 项目测试、合成样本、浏览器操作与对账程序 |
| `.github/` | 6 | 只读 CI、依赖更新配置、Issue 与 PR 模板 |
| `SOURCE.sha256` | 1 | 本包逐文件摘要 |

**许可依据**　项目从初版沿用的标准 [MIT 许可证](LICENSE) 与原版权署名完整保留，原创代码按 MIT 分发。保留第三方来源和许可说明，见 [THIRD_PARTY.md](THIRD_PARTY.md)。选取项目自有实现、说明、原创练习和由本模型生成的模拟记录。锁文件仅列项目自身。未发现需随本包分发的第三方运行库。外部资料仅以引用及链接说明来源，引用不授予再分发权。系统字体、浏览器、CI 动作及测试工具需另行取得，适用各自条款。

## 隔离和核验 / Review boundary

1. 从 RC4 标签的 103 个跟踪文件中按清单提取 95 个。排除教师讲评模块、五张截图、截图生成工具和旧内部交接记录。新增本清单及校验表。调整包元数据、文档、构建、发包与课堂测试。游戏、经济引擎、服务器、存档及联机实现不变。
2. 本地历史检查覆盖 22 个提交、239 个可达文件对象及另外 4 个无引用文件对象。检查了文件名、提交说明、标签、提交者信息、常见凭据、联系方式及内部路径。规则未检出需移除的凭据或真实个人联系方式。模式扫描有漏报风险，不能证明完整权属或绝对安全。
3. 历史包含教师专用讲评及课堂测试中的解题算式。公开版剔除了相关源码、断言和教师打包步骤。将 18 段双语讲评及两条答案算式与公开文件和五项构建输出比对，无匹配。保留学生用空白题单、完整游戏的公开自测解析及实验验证代码。后两者与教师专用答案分开。
4. 无 Git 对象库、历史归档、私人存档、房间记录、环境文件、密钥文件、构建目录、第三方教材或考卷、史料库、地图、外部图片、字体文件、音视频或 PDF。保留原创内联 SVG 绘图代码。生成的打印件需自行复核字体及元数据。
5. 运行 `sha256sum -c SOURCE.sha256` 后按 [构建及复核步骤](docs/releasing.md) 操作。见[本次验证和已知限制](docs/open-source.md)。成功构建不等于正式版验收。

This repository starts from a history-free snapshot. See [Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml) for current checks. The tree contains 96 reviewed entries plus their checksum list. The MIT notice for original code is unchanged. Separately installed tools, referenced publications and names remain subject to their own terms. No upstream source archive, third-party library, screenshot, font, map, historical collection, private answer key, saved user state or generated PDF is supplied. Public self-checks remain part of the learning lab.

The local review examined 22 commits, 239 reachable blobs and four additional unreferenced blobs. Historical teacher material was isolated by selecting files for a new source tree. Pattern checks have limits. Keep original repository history separate. See the [local checks and known limitations](docs/open-source.md) before using this release candidate.
