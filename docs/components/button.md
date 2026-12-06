# 按钮与位置

- 编号button；当前包0.3.0-dev.0，行为沿用0.1.0基线；状态experimental。
- Button支持primary/secondary/ghost/danger、loading、disabled；BackButton用于返回当前流程上一层。
- loading显示忙碌状态并禁用重复点击，不自动生成异步成功结果。
- 确认右下、返回左上、关闭弹窗右上是语义化布局约定，Button本身不强行position:fixed。由Dialog和ActionBar等布局组件落实位置。
- 图标按钮保留可访问名称，常用文字不做主题化替换。删除不默认突出为主要动作。
