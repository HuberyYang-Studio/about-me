<h1 align="center">
<picture>
  <source media="(max-width: 540px)" srcset="./.github/media/cover-small.png">
  <img width="100%" src="./.github/media/cover.png" alt="Hubery Yang · HuberyYang Studio">
</picture>
</h1>

<p align="center">Hubery Yang 的个人主页，分别用 HTML、React 和 Vue 实现。</p>

<p align="center"><a href="./README.md">English</a> · <strong>简体中文</strong>　　<strong><a href="https://html.huberyyang.site/">HTML</a></strong> · <a href="https://react.huberyyang.site/">React</a> · <a href="https://vue3.huberyyang.site/">Vue 3</a></p>

<p align="center"><a href="apps/"><img alt="Apps · 3" src="https://img.shields.io/badge/Apps-3-485366?style=flat"></a> <a href="./package.json"><img alt="Node · 24+" src="https://img.shields.io/badge/Node-24%2B-485366?style=flat"></a> <a href="https://github.com/HuberyYang-Studio/about-me/actions/workflows/ci.yml"><img alt="CI · —" src="https://github.com/HuberyYang-Studio/about-me/actions/workflows/ci.yml/badge.svg"></a> <a href="./LICENSE"><img alt="License · MIT" src="https://img.shields.io/badge/License-MIT-c89627?style=flat"></a></p>

## 对照三份主页

任选一版主页，找一段文字或一个链接，到对应目录查看它的写法。再打开另一版，对照同一处内容由哪个文件负责。

| 实现                 | 访问地址                                                | 本地启动         |
| -------------------- | ------------------------------------------------------- | ---------------- |
| [HTML](apps/html/)   | [html.huberyyang.site](https://html.huberyyang.site/)   | `pnpm dev:html`  |
| [React](apps/react/) | [react.huberyyang.site](https://react.huberyyang.site/) | `pnpm dev:react` |
| [Vue 3](apps/vue3/)  | [vue3.huberyyang.site](https://vue3.huberyyang.site/)   | `pnpm dev:vue3`  |

## 运行其中一版

使用 Node.js 24 或更高版本和 pnpm 11.22.0。从仓库根目录安装依赖，然后启动其中一版。切换版本时，把第二行换成表中的对应命令。

```sh
pnpm install --frozen-lockfile
pnpm dev:html
```

打开终端显示的本地地址。分别在桌面和窄屏查看页面，试着用键盘走一遍链接。

## 检查共用改动

共享改动可能影响全部三个站点。根目录的[检查脚本](package.json)覆盖工作区，测试还需要 Python 3。

```sh
pnpm eslint
pnpm typecheck
pnpm test
pnpm build
```

每次推送和拉取请求都会触发[三站检查](.github/workflows/ci.yml)。[手动工作流](.github/workflows/deploy.yml)可以单独验证一个站点。合入 `main` 的应用改动通过检查后，自动发布到受影响的已接入站点（HTML、React、Vue 3）。纯文档改动和手动检查不会发布。

---

[**HuberyYang Studio**](https://github.com/HuberyYang-Studio) · [MIT](./LICENSE) · [Hubery Yang](https://github.com/Hub-yang)
