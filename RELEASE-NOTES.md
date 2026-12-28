# Economics Atlas 1.0.0-rc.4 · Public source

**候选版，维护阶段。** 原创代码采用 [MIT](LICENSE)。本快照保留三角色模拟、交易对账、教程、推荐首局、政府情景、顾问、图表、学生题单、实验室、报表、私人合作和本地排行。此次只调整分发范围、构建打包、相关测试及文档。经济规则、联机协议、计分与存档格式均未改动。

- 解压后使用 Node.js 22+ 执行 `node build.js`、`npm test`、`node server.js`。访问 <http://127.0.0.1:8787/>。升级前请备份本地存档。
- 只提供筛选过的源码。无 Git 历史、教师专用讲评、截图、外部史料或预构建文件。
- 教学数据未经现实校准。压力模拟可出现高未就业比例和长期债务累积。实体移动设备与原生 Safari 尚未验收。远程 CI 状态见 [Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml)。

**Release candidate in maintenance.** RC4 reconciles taxes, company profit and household saving with transactions. This distribution changes packaging, associated tests and documentation only. The economic rules, co-op protocol, scoring and save format are unchanged. Build the source with Node.js 22+ following the [English instructions](README.en.md). Back up saves before switching origins or upgrading.

The archive omits Git history, teacher-only material, images and prebuilt files. Simulation results are illustrative. Employment and debt can reach extreme values. Physical devices remain unverified. Check [Actions](https://github.com/fy2v5tpzk4-create/economics-atlas/actions/workflows/check.yml) for CI results.

[发布清单 / Manifest](RELEASE-MANIFEST.md) · [验证及限制 / Checks and limitations](docs/open-source.md) · [Third-party notices](THIRD_PARTY.md)
