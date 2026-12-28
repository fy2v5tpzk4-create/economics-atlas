# Economics Atlas · 1.0.0-rc.4

## 运行包 / Runtime

解压整个运行包。本地脚本可用时，可直接打开 `dist/index.html` 单机游戏。更可靠的方法是安装 Node.js 22 或更新版本，在包含 `server.js` 的目录执行以下命令。源码用户先执行 `node build.js`。

Extract the complete runtime. Open `dist/index.html` for local play where local scripts are allowed. For persistent storage and private rooms, install Node.js 22+ and run the following command beside `server.js`. From source, build with `node build.js` first.

```sh
node server.js
```

用浏览器打开 <http://127.0.0.1:8787/>。点击「新手教程」或「推荐首局」，顶栏控制时间和语言。选「换个身份」尝试政策选择。用 Ctrl+C 停止服务。初始服务只监听本机。不要直接暴露到公网。

Visit <http://127.0.0.1:8787/>. Select EN, then Tutorial or First game. Use the top bar to start time. Try Switch roles for a policy exercise. Stop with Ctrl+C. The default server listens on loopback. Keep it off the public internet.

## 经济图表与课堂讲评 / Classroom

游戏菜单可直接使用拖拽供需图、政策表和可打印空白题单。课堂图表不会暂停正在运行的游戏。刷新前导出 SVG 和 CSV。公开版不含教师讲评。Choose Classroom in the menu. Export SVG and CSV before refreshing. Teacher-only commentary is excluded.

## 常见问题 / Troubleshooting

- 白屏或不能保存时，请使用上面的本机地址。文件预览可能不执行脚本。浏览器禁用存储时，进度可能随页面关闭而丢失。For a blank preview or unavailable storage, try the server and a persistent browser profile. File origins vary between browsers.
- 首次缓存只在本机安全来源或 HTTPS 工作。更新时保留 `dist/index.html` 和 `dist/sw.js` 的相对路径，关闭所有旧标签页再重新打开。Offline reload requires a successful first load on localhost or HTTPS. Keep the HTML and service worker together. Close old tabs after updating.
- 同一浏览器的协议、主机名或端口变化都会切换存储来源。先在「存档与排名」导出正式局。恢复将替换选中槽且不参榜。Changing origin or profile changes the visible saves. Export regular runs in Saves & ranks before changing origin. Restoring replaces the active slot and excludes that run from ranks.
- 房间在服务停止或 30 分钟无请求后丢失。不要公开邀请码、会话令牌和备份。Rooms expire on restart or after 30 minutes without requests. Keep invitations, seat credentials and backups private.
- 本候选版未经实体设备验证。授权与安全说明见包内 LICENSE、THIRD_PARTY.md 和 SECURITY.md。Physical devices remain unverified. See the accompanying notices and security policy.

暂停后等「已保存」提示再刷新或关闭。写入结束前强制关闭可能丢失进度。After pausing, wait for **Saved** before reloading or closing. A forced exit can interrupt a pending write.
