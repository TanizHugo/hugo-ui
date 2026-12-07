# 给 AI 与维护者的扩展模板指南

当你（或用户给你截图/想法）需要往 Hugo UI 新增一个**组件**或一套**风格**时，严格按下面最短路径操作，无需改动展示馆路由或写重复胶水代码。

---

## 一、新增一个组件（只需 4 步，展示馆自动装配）

1. **写组件规范**：复制 `docs/templates/component-spec.template.md` 为 `docs/components/<id>.md`，填清用途边界、槽位、状态矩阵、交互铁律与 Do/Don't 禁区。
2. **写 React 实现与样式**：
   - 在 `packages/react/src/<ExportName>.tsx` 实现组件，并在 `packages/react/src/index.ts` 导出；
   - 样式全部写在 `packages/react/src/styles.css`（或独立样式引入），**全部消费 `--hui-*` CSS 变量**，严禁写死颜色（确保 6 套风格一键换肤生效）。
3. **写展示馆示例并挂接 1 行注册**：
   - 在 `apps/gallery/src/examples/<ExportName>Example.tsx` 写可交互示例（接收 `state`、`notify`）；
   - 在 `apps/gallery/src/registry/componentDemos.tsx` 注册 `<id>` 对应的示例组件。
4. **登记组件清单真源**：
   - 在 `registry/components.json` 新增一条记录（含 `id`、`name`、`exportName`、`category`、`icon`、`status: "experimental"`、`anatomy`、`rules`、`antiPatterns`、`decisions`、`snippet`、`vueHints`）。
   - 展示馆侧边栏、路由、状态切换、接入示例、组件契约、通用单组件微调实验与 3 模式「复制给 AI」将**全部自动生效**。

> **验收命令**：`npm run build && npm test && npm run test:e2e`

---

## 二、新增一套个人风格包（只需 2 步）

1. 参考 `docs/templates/theme-pack.template.json`，在 `packages/tokens/src/themes.ts` 的 `themePacks` 数组新增该风格包（同步更新 `packages/tokens/src/types.ts` 中的 `ThemeId` 联合类型）。
2. 运行 `npm run build -w @hugo-ui/tokens`：
   - 自动刷新 `packages/tokens/dist/themes.css`（React / Vue 通用皮肤）；
   - 自动刷新 `registry/themes.json`；
   - 展示馆顶部风格切换器、整页样板间与“风格与外观”页**自动出现新风格**。
