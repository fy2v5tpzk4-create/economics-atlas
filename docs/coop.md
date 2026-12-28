# 私人联机 / Private co-op

使用 Node.js 22 或更新版本。在项目目录构建后启动，默认只监听本机。打开 http://127.0.0.1:8787/ 。从联机面板创建房间，把同一服务器地址和邀请码私下交给另两位玩家，各选一个身份。加入时难度由房主决定。离线 HTML 文件不包含服务器。

Build in the project directory with Node.js 22+. Open http://127.0.0.1:8787/ . Create a room in the multiplayer panel and share the server URL and private invitation with the other players. Each selects a different seat. The creator sets difficulty. A downloaded HTML file alone cannot host a room.

```sh
node build.js
node --test test/coop.test.js
node server.js
```

绑定可通过 HOST 和 PORT 修改。跨设备建议在同一主机通过带访问控制的 HTTPS 反向代理转发，保留原 Host，禁用请求正文记录和缓存，并设置限流和连接数限制。不要将开发服务器直接暴露到公网。仅支持单进程。未做公开部署或大规模压力测试。

HOST and PORT override loopback and port 8787. For remote devices, use an access-controlled HTTPS reverse proxy on the same host preserving Host. Disable body logging and caching. Limit requests and connections at the proxy. Do not expose this development server directly to the internet. Use one process only. Public deployment and load testing are separate. Example Caddy configuration inside a protected network (replace the domain):

```
atlas.example.org {
    reverse_proxy 127.0.0.1:8787
}
```

- 服务器生成随机种子、验证身份令牌、操作序号和参数并统一结算。每位在线玩家可调整速度。全体在线成员确认后暂停或继续，30 秒投票失效，在线人数变化清票。断线 8 秒后 AI 接管，无人在线即暂停。
- The server owns the seed, simulation, clock and result. Snapshots are polled roughly every 700 ms, with unchanged worlds omitted. Players can change speed. Pause/resume requires unanimous online votes within 30 seconds. Membership changes clear votes. AI substitutes after 8 seconds offline. Empty rooms pause.
- 房间和凭证只存在服务器内存中，最多 32 个房间，无请求 30 分钟或进程重启后丢失。刷新后在原标签页点重新连接，关闭前点退出释放席位。丢失凭证时不能恢复原席位。不要分享标签页存储或令牌。所有成员都能查看完整经济数据。
- Rooms and credentials live in memory only, limited to 32 rooms. Restart or 30 minutes of inactivity deletes the room. Reconnect from the same tab after reload using the saved sessionStorage credential. Leave explicitly before closing. A lost credential cannot reclaim a reserved seat. Keep invitations, tokens and tab storage private. All players see the full economic state. No accounts, chat, analytics or online rankings. Server validation and sequence checks prevent submitting edited worlds or replaying accepted commands. They cannot prevent token sharing or collusion.
