# 安全与隐私 / Security and privacy

本项目目前只有候选版本。请先在最新候选版复核问题。尚无长期支持版本或承诺的响应时限。

## 私下报告 / Private reporting

When the repository owner has enabled GitHub private vulnerability reporting, use **Security → Report a vulnerability**. Until then use an existing private channel to the project owner. If no such channel is available, request a private contact without disclosing details. No public security mailbox is claimed here.

请勿在公开 Issue、讨论或 PR 中披露漏洞细节。若尚未启用私密报告，只请求安全联络方式。私下提供版本号、操作系统、浏览器、影响范围、最小复现条件和已脱敏的记录。移除访问令牌、房间邀请、个人信息、真实存档和内部网址。遇到泄露请停止相关房间、轮换受影响凭据，再联系所有者。

## 使用边界 / Operating boundaries

- Run the development server on loopback. Private cross-device use requires a trusted network, access-controlled HTTPS, limits on requests and connections, preserved Host, and no request-body logging or response caching. Public exposure and adversarial testing remain outside this RC.
- All room members see the simulated world. Invitations and seat credentials are sensitive. Room state lives in memory. Closing the server ends the rooms. The browser keeps reconnection details in session storage.
- Use a dedicated origin. The offline cache is separate from the save database. Back up regular slots before clearing site data or changing origin. JSON checksums detect accidental damage only. Import only trusted saves. Local scores cannot authenticate a competition.
- 本地运行没有遥测或外部模型调用。浏览器存储和下载的备份不提供应用级加密。请不要把个人信息、真实财务资料或生产密钥放入模拟、附件或日志。
- Review dependency changes and run the release checks before distributing. A clean advisory query or pattern scan cannot rule out every defect.
