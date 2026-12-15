# 给 AI 使用

## 先读设计宪法，再选复用意图

无论目标项目使用 React、Vue 还是原生 HTML，在生成界面前均须先阅读 [AI 设计宪法](ai-design-constitution.md)，严格遵守 7 条防跑偏红线（色域锁死、按钮语义统一、容器家族统一、严禁套娃画布与无理由居中、超长数据分页纪律、表格数字等宽右对齐、破坏性操作明确二次确认）。

展示馆顶部「复制给 AI」提供 **3 种意图**：

1. **直接复用（React）**：适用于 React 19 兼容项目，安装 `@hugo-ui/react`、用 `<ThemeProvider theme="...">` 接入业务回调，不复制重写组件。
2. **参考设计（Vue / 跨栈）**：适用于 Vue 或其他前端技术栈，**直接引入框架无关的 `@hugo-ui/tokens/themes.css` 纯 CSS 变量皮肤**（或在展示馆一键导出单主题 CSS），再按组件槽位、状态矩阵与反模式禁区复刻实现；不要声称已直接运行 React 组件。
3. **按此风格画新页**：输出当前风格的完整 CSS 变量皮肤 + 7 条防跑偏红线，用于按个人品味从零搭建新业务页。

## 来源可达性

- 同一电脑的编码 Agent 可在权限允许时读取仓库本地目录（本地开发时展示馆复制引用会自动注入当前仓库真实路径；GitHub Pages 公开构建中已脱敏为相对路径 `.`）；其他电脑或网页 AI 不保证能访问本地路径。
- 本仓库现为个人公开仓库 [TanizHugo/hugo-ui](https://github.com/TanizHugo/hugo-ui)，在线展示馆托管于 GitHub Pages（<https://tanizhugo.github.io/hugo-ui/>），推送 `main` 自动构建发布；外部 AI 在网络允许时可直接读取公开源码与规范，但仍不得在无法访问时凭组件名称猜测实现。
- 路径不可用时应由 AI 报告缺失来源，用户可提供必要源码、规范或截图，不能要求 AI 仅凭组件名称猜测。
- 正式接入选择固定 tag 或 commit，避免跟随变化中的 main。初始 tag 为 `v0.1.0`；工作区的未提交修改和浏览器试调不属于该 tag。

## 生成本地安装包

### 1. React 19 组件包（含内联主题运行时）

```powershell
npm run pack:ui
```

输出 `.local/packs/hugo-ui-react-0.3.0-dev.0.tgz`。在目标 React 项目中安装：

```powershell
npm install G:/.Code/hugo-ui/.local/packs/hugo-ui-react-0.3.0-dev.0.tgz
```

```tsx
import { ThemeProvider, DateRangePicker } from '@hugo-ui/react'
import '@hugo-ui/react/styles.css'

;<ThemeProvider theme="compact-tool">
  <DateRangePicker value={range} onChange={setRange} timeZone="Asia/Shanghai" />
</ThemeProvider>
```

### 2. Vue / 跨框架共享皮肤包（零 React 依赖）

```powershell
npm run pack:tokens
```

输出 `.local/packs/hugo-ui-tokens-0.3.0-dev.0.tgz`（也可直接复制 `packages/tokens/dist/themes.css` 或在展示馆「外观与密度」页点击「导出 CSS」）：

```html
<!-- 引入 themes.css 后，在页面或组件根容器设置风格代号即可一键换肤 -->
<div data-hugo-theme="dark-workbench">
  <!-- 样式统一消费 --hui-canvas / --hui-surface / --hui-ink / --hui-line / --hui-accent / --hui-danger / --hui-radius -->
</div>
```

## 组件与风格状态

当前开发版 `0.3.0-dev.0` 的 5 个组件与 6 套风格包均为 `experimental`。测试通过说明实现经过检查，不能代替用户审美或交互认可。下一步由用户在展示馆（及 `#workbench` 整页样板间）体验后，将认可版本及依据登记到 `registry/`。

## 单组件独立实验与日期案例隔离

- **通用单组件微调**：所有非日期组件均可通过 `<DesignCaseScope theme="..." overrides={...}>` 在不污染外层宿主的情况下试调风格与参数，微调结果自动写入「复制给 AI」。
- **日期独立案例（iframe 沙箱）**：三个内置起点登记在 `registry/cases.json`。在独立 iframe 文档预览，不执行导入的 HTML 或任意 CSS。导出 JSON 为 `schemaVersion: 1`，导入限制 128KB，验证枚举、尺寸边界、颜色与版本。

```tsx
import { DateRangeCase, parseDateCase } from '@hugo-ui/react'
import '@hugo-ui/react/styles.css'
import exportedCase from './my-date-case.json'

const design = parseDateCase(exportedCase)
;<DateRangeCase design={design} value={range} onChange={setRange} />
```
