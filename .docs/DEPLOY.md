# 发布与回滚

## 检查与发布状态

推送到任意分支和提交拉取请求都会触发 [CI](../.github/workflows/ci.yml)，对三个站点运行全仓验证。将 `dev` 合入 `main` 需要先通过拉取请求的 `studio-verify` 检查。

保留原有单站命令 `pnpm run deploy:html`、`pnpm run deploy:react` 和 `pnpm run deploy:vue3`。这些命令通过 GitHub CLI 调用主分支的[手动工作流](../.github/workflows/deploy.yml)，只检查选中的站点。请在 [Actions](https://github.com/HuberyYang-Studio/about-me/actions/workflows/deploy.yml) 查看结果。

自动发布已接入 HTML、React、Vue 3。仅首次推送到 `main` 且检查通过的应用改动可发布。单站改动只发本站，共享资源按站依次执行，失败即停。每次合入前检查上一轮主分支任务，未完成时等它结束再重跑当前拉取请求检查，失败时先核实各站回执并完成恢复。纯文档、手动检查和历史重跑均不发布。工作流或部署配置改动须审查，新站接入首轮只核对原站制品。

上轮失败、取消或已重跑时，普通改动一律拦截。核对每站回执，恢复已知健康版本后，用单独的部署修复 PR 处理。必须等上轮任务结束，审核合并结果时临时设置 `STUDIO_REVIEWED_PAIR`（基线 SHA、PR 合并 SHA）和 `STUDIO_RECOVERED_RUN`（基线 SHA、上轮运行 ID、尝试号、PR 合并 SHA）。各字段用英文冒号连接，检查结束即删除。业务与文档 PR 不走此例外。

## 发布与恢复

每站使用独立的 `production-站点名` 环境，仅允许 `main`，不设人工审批。构建阶段检验站点标识、字体许可和资源依赖，接收端复核完整制品指纹、来源版本和运行号。首次切换只给首页添加协议标识，保留现役静态资源，Vue 的首页压缩版随正文更新。后续整包发布，内容一致时不换版。

[HTML](../deploy/html/homepage.conf)、[React](../deploy/react/homepage.conf)、[Vue3](../deploy/vue3/homepage.conf) 的公开路径保持不变。接收端用同一个指针切换当前网页和上一版资源。首页、脚本、样式或旧资源检查失败时恢复原版。正常状态只保留两个托管版本与一份回执。旧系统的未接管槽留作历史恢复，禁止再用旧脚本直接切换。

若回执显示未完成或回退，先停发并核对版本和队列。管理员经授权后可用本站接收器的 `rollback` 命令指定待撤回版本的完整提交号。回退前核实备用版整树，回退后复验首页和静态资源。未接入的站点仍沿用旧双槽，保持停发。
