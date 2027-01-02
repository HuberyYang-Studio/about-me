<h1 align="center">
<picture>
  <source media="(max-width: 540px)" srcset="./.github/media/cover-small.png">
  <img width="100%" src="./.github/media/cover.png" alt="Hubery Yang · HuberyYang Studio">
</picture>
</h1>

<p align="center">One personal homepage, built three ways with HTML, React and Vue.</p>

<p align="center"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>　　<strong><a href="https://html.huberyyang.site/">HTML</a></strong> · <a href="https://react.huberyyang.site/">React</a> · <a href="https://vue3.huberyyang.site/">Vue 3</a></p>

<p align="center"><a href="apps/"><img alt="Apps · 3" src="https://img.shields.io/badge/Apps-3-485366?style=flat"></a> <a href="./package.json"><img alt="Node · 24+" src="https://img.shields.io/badge/Node-24%2B-485366?style=flat"></a> <a href="https://github.com/HuberyYang-Studio/about-me/actions/workflows/ci.yml"><img alt="CI · —" src="https://github.com/HuberyYang-Studio/about-me/actions/workflows/ci.yml/badge.svg"></a> <a href="./LICENSE"><img alt="License · MIT" src="https://img.shields.io/badge/License-MIT-c89627?style=flat"></a></p>

## Compare the three homepages

Open one version, pick a link or a piece of text, and find it under the matching app directory. Then look for the same detail in a second implementation.

| Implementation       | Website                                                 | Local command    |
| -------------------- | ------------------------------------------------------- | ---------------- |
| [HTML](apps/html/)   | [html.huberyyang.site](https://html.huberyyang.site/)   | `pnpm dev:html`  |
| [React](apps/react/) | [react.huberyyang.site](https://react.huberyyang.site/) | `pnpm dev:react` |
| [Vue 3](apps/vue3/)  | [vue3.huberyyang.site](https://vue3.huberyyang.site/)   | `pnpm dev:vue3`  |

## Run one app

Use Node.js 24 or later and pnpm 11.22.0. Install from the repository root, then start one app. Replace the second line with a command from the table to switch versions.

```sh
pnpm install --frozen-lockfile
pnpm dev:html
```

Open the local address printed in the terminal. Compare a desktop window with a narrow one and check that links still work with the keyboard.

## Check a shared change

A shared change can affect all three sites. The root [scripts](package.json) cover the workspace. The test suite also uses Python 3.

```sh
pnpm eslint
pnpm typecheck
pnpm test
pnpm build
```

[CI](.github/workflows/ci.yml) checks all three sites on every push and pull request. The [manual workflow](.github/workflows/deploy.yml) checks one site at a time. On `main`, verified app changes publish automatically to the affected sites (HTML, React, Vue 3). Documentation changes and manual checks never publish.

---

[**HuberyYang Studio**](https://github.com/HuberyYang-Studio) · [MIT](./LICENSE) · [Hubery Yang](https://github.com/Hub-yang)
