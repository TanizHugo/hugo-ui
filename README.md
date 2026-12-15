# Hugo UI · 个人设计系统与组件库

面向熟练用户的个人前端设计系统、6 套个人风格矩阵与纯前端组件展示馆。把设计宪法、框架无关 CSS 皮肤、React 组件、AI 防跑偏契约和整页样板间放在同一处，服务 React 与 Vue 双栈高频复用。

- 本机：`G:\.Code\hugo-ui`
- 仓库：[TanizHugo/hugo-ui](https://github.com/TanizHugo/hugo-ui)
- 在线展示馆：<https://tanizhugo.github.io/hugo-ui/>
- 知识库：`F:\my_obsidian\项目\Hugo UI`
- 当前开发版本：`0.3.0-dev.0`；源码按 Git 提交固定，接入前核对实际 commit，不将开发版当作已有发布标签。当前组件与风格均为**试验中**。

## 启动

需要 Node.js 22+（推荐 24+）、npm 和可用的 npm 网络。

```powershell
cd G:\.Code\hugo-ui
npm install
npm run build
npm run dev
```

打开 <http://127.0.0.1:51860>（整页样板间：<http://127.0.0.1:51860/#workbench>）。仅绑定本机；不连接真实业务、数据库、用户账号或 AI 生成接口。示例日期固定为 2026-12-03 北京时间，便于重复比较，组件实际默认使用调用时的当前日期。

预览端口统一在 `config/preview.json` 配置：开发 `51860`、构建预览 `51861`，均严格占用指定端口。启动后可运行 `npm run check:preview` 核对项目目录、版本和身份；浏览器测试也会在开始前进行同样校验。

## 在线预览与自动部署（GitHub Pages）

- **永久在线展示馆**：<https://tanizhugo.github.io/hugo-ui/>（零后端纯静态站点，手机与桌面随时访问，无需启动本地服务）。
- **自动部署链路**：仓库为个人公开仓库 [TanizHugo/hugo-ui](https://github.com/TanizHugo/hugo-ui)，每次推送至 `main` 时由 `.github/workflows/deploy-pages.yml` 自动构建并发布至 GitHub Pages（亦可手动 `workflow_dispatch` 触发）。
- **子路径与公开脱敏**：Pages 构建自动注入 `VITE_BASE_PATH=/hugo-ui/`（适配独立 iframe `case-preview.html` 与示例视频 `samples/*.webm`）和 `VITE_HUGO_UI_ROOT=.`（不暴露本机盘符路径，纯前端脱敏示例数据）。

## 核心能力与三层架构

- **6 套个人风格矩阵（React / Vue 共享皮肤）**：`compact-tool`（紧凑实用工具 · 默认）、`dark-workbench`（效率深色工作台）、`minimal-linear`（极简克制线性）、`dense-industrial`（硬核高密工业）、`soft-card`（温润轻盈卡片）、`refined-studio`（精致层次创意）。
- **整页样板间（`#workbench`）**：一键切换 6 套风格，直观验证单层主画布（严禁套娃画布）、按钮语义统一、等宽右对齐数字表与标准分页栏。
- **通用单组件实验 + 日期独立沙箱**：所有组件均支持按 6 套风格即时切换与局部参数微调；时间范围选择保留独立 `iframe` 文档隔离案例工作室。
- **3 模式「复制给 AI」**：支持 `直接复用 (React)`、`参考设计 (Vue / 跨栈，自动附带纯 CSS 主题皮肤与反模式禁区)`、`按此风格画新页` 三种结构化指令包。
- **AI 设计宪法与通用模板**：沉淀 7 条防跑偏红线（[AI 设计宪法](docs/ai-design-constitution.md)）与标准化扩展模板（[扩展模板指南](docs/templates/adding-guide.md)），后续新增组件与风格由清单自动装配。

## 目录

| 目录              | 作用                                                                                                  |
| :---------------- | :---------------------------------------------------------------------------------------------------- |
| `packages/tokens` | 框架无关的 6 套风格真源、JSON 与纯 CSS 主题皮肤（React / Vue 共享）                                   |
| `packages/react`  | 独立的 React 19 组件、样式、通用 `DesignCaseScope` 隔离容器与类型声明                                 |
| `apps/gallery`    | 注册表驱动的纯前端展示馆、整页样板间与单组件风格实验台                                                |
| `registry/`       | `themes.json`（风格清单）、`components.json`（组件契约清单）、`cases.json`（案例库）                  |
| `docs/`           | AI 设计宪法、设计原则、场景范式（`docs/patterns/`）、组件规范、AI 接入与扩展模板（`docs/templates/`） |
| `.github/`        | GitHub Pages 自动构建与发布工作流（`workflows/deploy-pages.yml`）                                     |
| `tests/`          | 日历边界、清单/主题一致性、案例校验与 Playwright 浏览器验证                                           |

## 验证与打包

```powershell
npm run build
npm test
npm run install:browsers
npm run test:e2e
npm run pack:ui
npm run pack:tokens
npm run check:package
```

- `pack:ui` 生成 `.local/packs/hugo-ui-react-0.3.0-dev.0.tgz`（供 React 19 项目安装）。
- `pack:tokens` 生成 `.local/packs/hugo-ui-tokens-0.3.0-dev.0.tgz`（纯 CSS 皮肤与风格 JSON，供 Vue / 原生 HTML 项目复用）。
- Windows 浏览器测试工具默认安装到 `G:\.Code\playwright-browsers`，脚本自动复用；已有 `PLAYWRIGHT_BROWSERS_PATH` 时尊重该设置。

开始修改前请先阅读 [项目约定](AGENTS.md)、[AI 设计宪法](docs/ai-design-constitution.md) 和 [扩展模板指南](docs/templates/adding-guide.md)。本项目不是桌面 APP，不引入 Tauri 骨架。
