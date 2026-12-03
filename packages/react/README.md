# @hugo-ui/react 0.1.0

Hugo UI的React19组件包。导出Button、BackButton、Dialog、DateRangePicker、DateRangePanel、ActionBar和ThemeProvider。

在workspace根目录运行`npm run pack:ui`，将生成的tgz安装到目标项目。引入`@hugo-ui/react/styles.css`并用ThemeProvider提供作用域和主题参数。CSS使用hui前缀，不给宿主body/button/input设置全局样式。

所有0.1.0组件为试验中，尚待用户逐项认可。包不包含展示馆，也不包含业务数据、登录、FFmpeg或AI接口。接口和接入见仓库`docs/ai-integration.md`与`docs/components/`。
