# 彩色分组下拉

- 编号`grouped-select`；导出`GroupedSelect`及类型；当前为`0.3.0-dev.0`本机开发版本，状态`experimental`。
- 落地范式：[彩色分组下拉与决策备注](../patterns/dropdown-and-grouping.md)。

## 结构与行为

- 基于`@radix-ui/react-popover`顶层 Portal 渲染，放在圆角、毛玻璃或`overflow: hidden`容器内不会被父容器裁切。
- 支持`variant="ghost"`（轻量参数栏无底块透亮触发器）与`variant="outline"`（常规表单触发器），以及`surface="light" | "dark"`双主题适配。
- 触发器自动同步当前选中分组的色点；下拉菜单内按分组展示色点、分组标签、简短说明，每项右侧以等宽数字展示价格或关键决策备注，选中项使用柔和半透明高亮与勾选图标，不用系统亮蓝原生下拉。
- 保留完整键盘导航（`ArrowDown`/`ArrowUp`/`Home`/`End`/`Enter`/`Escape`），点击不出现浏览器默认粗蓝焦点框，键盘聚焦保留`:focus-visible`焦点环。
- 展示馆使用脱敏示例数据演示深色毛玻璃参数栏与浅色表单两种场景，不接入任何真实业务模型或账号。
