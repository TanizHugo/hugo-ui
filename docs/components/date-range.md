# 时间范围选择

- 编号：date-range；导出DateRangePicker、DateRangePanel；当前为0.3.0-dev.0本机开发版本，状态experimental。
- 来源：用户提供的时间筛选截图，左侧快捷范围＋相邻双月布局。React DayPicker9负责日期与键盘基础。
- value为`{from: 'YYYY-MM-DD', to: 'YYYY-MM-DD'}`，表示所选时区中的日历日期，不是UTC瞬间或时间戳。
- timeZone默认Asia/Shanghai。minDate/maxDate为同类日期字符串，边界包含在可选范围内；调用方应提供有效且有序的日期，组件不转换业务UTC查询边界。
- applyMode默认confirm：输入先暂存，点击应用时调用onChange，取消不提交。immediate：手动选择须点完两个端点后生效，快捷范围一次点击生效；浮层随后关闭。再次打开从已应用值开始。
- 快捷范围不绕过边界，超出允许范围时禁用。过去7/30天包含今天；过去3个月从三个月前对应日期次日开始（按月底夹取），包括今天。
- 桌面双月，760px以下单月。禁用态不可改范围；错误仍可读，标签和键盘能力保留。
- 月份标题按截图使用“十二月2026”形式，每个月两侧提供上一年、上个月、下个月、下一年。双月共享导航状态，始终相邻；导航不提交或改变选择。
- 入口对匹配的快捷范围显示“今天”“昨天”等短标签，并显示当前时区的GMT偏移；完整日期仍保留在面板与标题中，不把时区当成UTC查询转换。
- 示例：`apps/gallery/src/examples/DateRangeExample.tsx`。固定示例日期不是组件的生产默认日期。

## 独立案例（0.3.0-dev.0）

- DateRangeCase复用DateRangePanel/DateRangePicker，design传入完整DateCaseDesign，view为panel或trigger。DateRangePicker/Panel仍可独立使用，新增numberOfMonths允许调用方显式选1或2。
- 案例按容器实际可用宽度和日期格尺寸计算单双月，极窄时快捷范围移至顶部，日期格可适度缩小以保留完整功能。前文760px规则只适用于未传numberOfMonths的基础组件。
- 直角紧凑、圆角细致、深色工具为未认可的设计起点，不是三个复制的日期实现；各自字体、大小、圆角、间距、色板、阴影、布局可独立微调。
- 展示馆预览入口为独立case-preview.html，父页面样式与预览样式不互相级联。浮层继承同一案例变量，必要错误保持错误色；强调色端点文字按对比度选择深或浅。
- 页面支持本机另存、恢复草稿、导入/导出、AI完整快照。浏览器保存与仓库版本分开；内置真源registry/cases.json，校验真源case-design.ts。
