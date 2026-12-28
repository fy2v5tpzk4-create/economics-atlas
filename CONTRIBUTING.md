# 参与开发 / Contributing

先阅读 [架构](docs/architecture.md)、[模型约定](docs/model.md) 和 [安全报告方式](SECURITY.md)。普通问题请用 Issue 表单，附操作步骤、种子、日期、设置、预期及实测结果。请勿提交真实存档或凭据。

Discuss substantial changes before implementing them. Use a focused branch and explain the user-visible effect in a pull request. State the origin and license of every added asset or dependency. Contribute only material you have the right to distribute under the project’s MIT license or explicitly documented compatible terms.

## Local checks

Use Node.js 22+ and run at repository root. The application and Node tests have no external package dependencies.

```sh
node build.js
npm test
node test/long-run.js
python scripts/preflight.py
```

For browser checks use Python 3.12 in an isolated environment. The install steps require a connection. CI uses Linux. Set CHROMIUM to an installed Chromium executable if needed. The tests start loopback servers and use disposable profiles.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install --require-hashes --only-binary=:all: -r requirements-test.txt
python -m pip check
python -m playwright install --with-deps chromium webkit
python test/browser.py
python test/tutorial.py
python test/first.py
python test/perspective.py
python test/classroom.py
python test/room.py
python test/packaged.py
python test/upgrade.py /path/to/previous/dist/index.html
```

On Windows activate with `.venv\Scripts\Activate.ps1` in PowerShell. Use the actual prior delivered HTML for the upgrade test. Keep private materials, student data, screenshots and generated documents out of this source snapshot.

## 变更检查 / Review checklist

- 同时更新中英文界面和说明。检查触控、窄屏、深色模式以及无网络时的主流程。
- 修复缺陷时加入回归用例。改变模型时说明公式、单位、假设与极端值。记录固定种子对照结果和未测范围。
- 商品、事件、情景和任务的索引关联旧存档。保持标识稳定，必要时提供迁移与升级验证。
- Preserve the real settlement path for forecasts and the authoritative room clock. Document changes to scoring, timing, saved state or API contracts.
- Keep generated builds, package caches and local backups out of commits. For release checks follow [the release procedure](docs/releasing.md). Publication requires separate authorization.

## Maintenance / 维护阶段

Follow [the code of conduct](CODE_OF_CONDUCT.md). Prioritize reproducible accounting issues, save compatibility, classroom accuracy, accessibility and security. 提交最小化的虚构参数、种子、结算日和可核对的账目。请勿提交真实存档、令牌或学生个人信息。

For accounting changes, compare independent production and expenditure results. Document any changed rule before regenerating the report. Review all changed series, including extreme outcomes. Use the release procedure in [docs/releasing.md](docs/releasing.md).

~~~sh
node scripts/parameters.js | diff -u docs/policies.md -
node test/long-run.js > ../long.json
node scripts/simulation-report.js ../long.json > ../long.md
diff -u docs/long-run.md ../long.md
~~~

## Dependency reviews / 依赖更新

Compare proposed Action pins with the upstream tag and license. Check Python wheel hashes, compatibility and advisories for the CI platform. Keep the original notices and update the tool inventory. After review, refresh the notice fingerprint in the workflow and the file list in [the release procedure](docs/releasing.md). A dependency proposal alone will fail the integrity check until its manifest is updated.

依赖更新必须同时复核来源、版本、许可与校验值。自动提案缺少更新后的清单时，先审核并补齐清单，再运行完整检查。
