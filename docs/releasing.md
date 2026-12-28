# 公开快照复核 / Public snapshot procedure

解压至新建空目录，保留 `.github`、`.gitignore` 与 `.gitattributes`。目录根部应直接包含 README、LICENSE、THIRD_PARTY.md、RELEASE-MANIFEST.md 及 SOURCE.sha256。只使用核对过的快照启动新的公开历史。不要从私有仓库推送分支、标签、镜像或打包历史。另行确认发布权限及提交者的公开署名。

Use Node.js 22+ and Python 3.12. Run the following in the extracted root on Linux. Inspect the file list against [the manifest](../RELEASE-MANIFEST.md). Checksums detect changes but provide no publisher authentication. macOS users can use `shasum -a 256 -c` and Windows users can compare `Get-FileHash -Algorithm SHA256`.

~~~sh
sha256sum -c SOURCE.sha256
node build.js
npm test
python scripts/preflight.py
python scripts/release.py
(cd release/1.0.0-rc.4 && sha256sum -c SHA256SUMS)
~~~

For a local launch run `node server.js` then open <http://127.0.0.1:8787/>. Stop with Ctrl+C. From a new Git checkout, use `python scripts/preflight.py --history` after building. Review all refs, author details, notices and non-text material separately. Follow [CONTRIBUTING](../CONTRIBUTING.md) for browser and extended checks. The upgrade test needs an approved previous build. With no prior tag the workflow warns and skips that step. Never import private history to satisfy it.

The local release script checks the reviewed list and file digests before preparing source, runtime and student archives in `release/1.0.0-rc.4/`. Extract each into a separate empty folder and check its own manifest. Runtime files use RUNTIME.sha256. The standalone student tool and two worksheets use FILES.sha256. No PDF or teacher-only edition is collected. The new timestamps inside archives are fixed for reproducibility.

## 后续维护 / Maintenance

修改后先审查差异及每个文件的来源。公开清单只包含逐项批准的文件。更新清单及授权资料，复核文件名与 UTF-8 文本，确认不含私有答案、凭据、备份、图像或未授权内容。用新清单替换旧摘要前检查增删项。不要从工作目录递归收集文件。

For changes in a reviewed Git checkout, stage only approved paths. Inspect the index and ensure the worktree matches it. Generate the sorted UTF-8 list from reviewed files, excluding the checksum file itself. Inspect the result before committing. For example on Linux, after reviewing `git ls-files`:

~~~sh
git ls-files -z -- . ':(exclude)SOURCE.sha256' | LC_ALL=C sort -z | xargs -0 sha256sum > SOURCE.sha256
~~~

Run checks from a clean checkout. Confirm the status of browser checks, advisories, private vulnerability reporting and hosted CI. Keep RC4 marked as a pre-release. This workflow only prepares local files. A public repository or release requires separate approval.
