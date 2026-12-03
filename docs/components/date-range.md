# 时间范围选择

- 编号：date-range；导出DateRangePicker、DateRangePanel；版本0.1.0；状态experimental。
- 来源：用户提供的时间筛选截图，左侧快捷范围＋相邻双月布局。React DayPicker9负责日期与键盘基础。
- value为`{from: 'YYYY-MM-DD', to: 'YYYY-MM-DD'}`，表示所选时区中的日历日期，不是UTC瞬间或时间戳。
- timeZone默认Asia/Shanghai。minDate/maxDate为同类日期字符串，边界包含在可选范围内；调用方应提供有效且有序的日期，组件不转换业务UTC查询边界。
- 输入范围先在面板暂存，应用时调用onChange；取消不提交。再次打开从已应用值开始。完整范围之后再次点日期会重新开始选区。
- 快捷范围不绕过边界，超出允许范围时禁用。过去7/30天包含今天；过去3个月从三个月前对应日期次日开始（按月底夹取），包括今天。
- 桌面双月，760px以下单月。禁用态不可改范围；错误仍可读，标签和键盘能力保留。
- 截图中的双重年月箭头未逐像素复制；首版支持前后月导航，是否增加快速年跳转由实际体验决定。
- 示例：`apps/gallery/src/examples/DateRangeExample.tsx`。固定示例日期不是组件的生产默认日期。
