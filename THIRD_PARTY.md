# 第三方清单 / Third-party inventory

**适用范围 / Scope** · Economics Atlas 1.0.0-rc.4 · Public-Source.zip

项目原创代码采用 [MIT](LICENSE)，保留 Copyright (c) 2026 Economics Atlas contributors 及完整许可声明。原有资料链接、外部工具版权和各自条款保持独立。公开快照只选取项目原创模块、虚构参数、自产模拟记录、原创练习、文档及维护文件。具体文件见 `SOURCE.sha256`。

Original project code is under MIT. Keep the copyright and permission notice with copies or substantial portions. Third-party rights and terms remain with their holders. The references below identify sources and tools, without granting permission to redistribute them.

## 随包交付 / Distributed material

| 范围 | 清点结果与兼容性 / Findings |
|---|---|
| 浏览器与服务器 | 本地 ES 模块、内联 SVG、CSS、DOCX/ZIP 导出实现和原生浏览器接口。仅依赖 Node 内置模块。锁文件中外部 npm 包为零。未发现捆绑的第三方框架、库、压缩脚本或 CDN 资源。 |
| 模型、题目与数据 | `engine.js` 与 `learning.js` 采用显式公式和规则，`content.js` 为模拟参数与关卡。无训练权重、外部推理 API、商业数据库、考纲附件、音频或视频。来源链接用于概念核对。 |
| 图像、字体和图标 | 仅使用项目源码绘制的内联 SVG 和设备系统字体。无截图、地图、史料、外部图像、字体文件或图标包。 |
| 文档引用与文件格式 | OpenStax、联合国、BLS、Cambridge 链接只作参考。名称和商标归各自所有者，无背书关系。DOCX 中的 OOXML 命名空间为格式标识，未附 Microsoft 软件。 |

No third-party code, pretrained models, font files, music, sound effects, stock artwork or reference publications were identified in the delivered application. The reviewed code and lockfile show no bundled third-party runtime packages. No additional third-party copyright notice was identified in the selected files. This assessment is limited to the material reviewed.

## 课堂附件 / Classroom supplements

Three original bilingual exercises use fictional schedules and project-drawn SVG axes. No exam papers, official marking schemes, teacher-only answers, logos or PDFs are supplied. Browser print output depends on system fonts. Earlier local PDF checks identified Noto Sans, Noto Sans CJK and Liberation Sans under the SIL [Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/). Check embedding rights separately for the fonts in any future document distribution.

## 构建、测试与 CI 工具 / Tools installed separately

These tools and dependencies are **not bundled**. Versions refer to the RC4 development environment. The current snapshot checks are listed in docs/open-source.md. Running tools does not relicense them under MIT. If a future distributor bundles executables, browser engines, operating system fonts, tool dependencies or third-party assets, collect the corresponding license texts, notices and source obligations before shipping.

| Tool | Version / reference | Terms and evidence | Use |
|---|---|---|---|
| [Node.js](https://github.com/nodejs/node/blob/main/LICENSE) | 22+ · tested 24.22.3 | MIT and component notices | Built-in modules, build, tests, private server |
| [npm CLI](https://github.com/npm/cli/blob/latest/LICENSE) | 11.19.1 | Artistic-2.0 and component terms | Script runner and dependency audit |
| [CPython](https://docs.python.org/3/license.html) | 3.12.14 | PSF-2.0 and component notices | Packaging and test scripts |
| [Playwright Python](https://pypi.org/project/playwright/1.62.0/) | 1.62.0 | Apache-2.0, wheel LICENSE, driver has separate notices | Browser automation |
| [pyee](https://pypi.org/project/pyee/13.0.1/) | 13.0.1 | MIT, wheel LICENSE | Event emitter |
| [greenlet](https://pypi.org/project/greenlet/3.5.5/) | 3.5.5 | MIT AND PSF-2.0, wheel LICENSE and LICENSE.PSF | Sync adapter |
| [typing_extensions](https://pypi.org/project/typing-extensions/4.16.0/) | 4.16.0 | PSF-2.0, wheel license history | Type declarations |
| [Chromium](https://chromium.googlesource.com/chromium/src/+/main/LICENSE) | 156.0.8078.79 | BSD-style and component licenses | Browser checks and captures |
| [WebKit](https://webkit.org/licensing-webkit/) | 26.5, Playwright build 2336 | BSD and LGPL family, component-specific | Browser checks |
| [actions/checkout](https://github.com/actions/checkout/blob/d23441a48e516b6c34aea4fa41551a30e30af803/LICENSE) | v6, d23441a | MIT at repository level | CI only |
| [actions/setup-node](https://github.com/actions/setup-node/blob/249970729cb0ef3589644e2896645e5dc5ba9c38/LICENSE) | v6, 2499707 | MIT at repository level | CI only |
| [actions/setup-python](https://github.com/actions/setup-python/blob/ece7cb06caefa5fff74198d8649806c4678c61a1/LICENSE) | v6, ece7cb0 | MIT at repository level | CI only |

核验依据包括文件树和 Git 历史、模块导入、构建产物、npm 锁文件、已安装 Python wheel 许可文件、PyPI 版本记录及 GitHub Actions 的仓库许可元数据。浏览器和 CI 工具未随包分发，其内部组件未逐个完成再分发审查。此次判断限于独立安装和使用这些工具。上游链接的条款可能变化，依赖变动时须重新核查。

## GitHub CI · 公开仓库的测试工具

上表保留原快照所用工具的声明。下表记录 GitHub CI 后续更新的版本，仍由运行环境单独安装。测试工具不随代码分发。
The original notices above remain in place. The following pins supersede the earlier CI versions. Actions are pinned to verified upstream release commits. Wheel hashes are checked against PyPI. The browser binaries follow the pinned Playwright release.

| Tool | Version | Terms | Use |
|---|---|---|---|
| [actions/checkout](https://github.com/actions/checkout/blob/3d3c42e5aac5ba805825da76410c181273ba90b1/LICENSE) | v7.0.1, 3d3c42e | MIT at repository level | CI only |
| [actions/setup-node](https://github.com/actions/setup-node/blob/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce/LICENSE) | v7.2.0, 8fccf15 | MIT at repository level | CI only |
| [actions/setup-python](https://github.com/actions/setup-python/blob/6d4fd22b20465ccc0f7354476588e8df7c9ca0e0/LICENSE) | v7.1.0, 6d4fd22 | MIT at repository level | CI only |
| [playwright](https://pypi.org/project/playwright/1.66.1/) | 1.66.1 | Apache-2.0 · PyPI metadata | Browser tests only |
| [greenlet](https://pypi.org/project/greenlet/3.5.6/) | 3.5.6 | MIT AND PSF-2.0 · PyPI metadata | Browser tests only |
| [pyee](https://pypi.org/project/pyee/16.1.2/) | 16.1.2 | MIT · PyPI metadata | Browser tests only |

## RC4 核对

审计代码使用标准库。长期模拟表及统计数据由项目引擎生成。两份 Cambridge Version 2 考纲仅用于核对主题，未收录原文。引用机构名称仅用于识别资料，不表示认证或背书。外部工具及参考文献未按本项目 MIT 许可证重新授权。
