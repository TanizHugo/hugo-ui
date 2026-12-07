# @hugo-ui/tokens

Hugo UI 的框架无关视觉皮肤层，供 React、Vue 和原生 HTML 项目共享同一套个人风格变量。

## 使用方式（Vue / React / 原生 HTML 通用）

1. 引入纯 CSS 变量文件：`@hugo-ui/tokens/themes.css`
2. 在页面或局部容器上设置 `data-hugo-theme="compact-tool"`（可选 6 套：`compact-tool`、`dark-workbench`、`minimal-linear`、`dense-industrial`、`soft-card`、`refined-studio`）。
3. 业务样式直接消费 `--hui-canvas`、`--hui-surface`、`--hui-ink`、`--hui-line`、`--hui-accent`、`--hui-danger`、`--hui-radius`、`--hui-control-height` 等标准变量。
