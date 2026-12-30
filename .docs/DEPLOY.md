# 发布与回滚

## 检查与发布状态

生产发布已暂停。推送到任意分支和提交拉取请求都会触发 [CI](../.github/workflows/ci.yml)，对三个站点运行全仓验证。将 `dev` 合入 `main` 需要先通过拉取请求的 `studio-verify` 检查。

保留原有单站命令 `pnpm run deploy:html`、`pnpm run deploy:react` 和 `pnpm run deploy:vue3`。这些命令通过 GitHub CLI 调用主分支的[手动工作流](../.github/workflows/deploy.yml)，只检查选中的站点。请在 [Actions](https://github.com/HuberyYang-Studio/about-me/actions/workflows/deploy.yml) 查看结果。

下文记录服务器现有结构与恢复方式。当前工作流不会上传文件或切换站点。

[公共构建插件](../tooling/vite/homepage.ts)按应用目录自动标记站点。全仓验证与服务器切换前使用同一函数检查站点归属、公共许可证和实际引用的静态资源。切换脚本按 Manifest 所在目录检查安装图标。图标应为同目录的 PNG，漏传、空文件或越界引用都会阻止切换。

## 切换与回滚

[HTML](../deploy/html/homepage.conf)、[React](../deploy/react/homepage.conf)、[Vue3](../deploy/vue3/homepage.conf) 各自维护 a、b 两个目录。产物与当前版本相同时只复验公网首页，保留备用版本。内容变化时写入备用目录，原子切换 `current`，再比对公网首页。

检查失败时脚本尝试恢复该站原有目录和指向，停止后续发布。已成功的站点保持不变。若中断或恢复失败留下 `.switch-*`，脚本会阻止再次切换。先核对两个槽位和暂存内容，再恢复现场。

手动回退前确认发布队列空闲，核对目标站 `current` 和另一槽位的 `site` 内容。在服务器将 `current` 原子切回上一槽位并复验公网首页。
