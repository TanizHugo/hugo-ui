# @hugo-ui/react 0.3.0-dev.0

Hugo UI的React19组件包。导出Button、BackButton、Dialog、DateRangePicker、DateRangePanel、ActionBar、Panel和ThemeProvider。

在workspace根目录运行`npm run pack:ui`，将生成的tgz安装到目标项目。引入`@hugo-ui/react/styles.css`并用ThemeProvider提供作用域和主题参数。CSS使用hui前缀，不给宿主body/button/input设置全局样式。

所有0.3.0-dev.0组件为试验中，尚待用户逐项认可。包不包含展示馆，也不包含业务数据、登录、FFmpeg或AI接口。接口和接入见仓库`docs/ai-integration.md`与`docs/components/`。

DateRangeCase在原日期组件上应用DateCaseDesign快照；parseDateCase负责结构校验，caseFonts/casePalette公开受支持的字体栈与色板。案例样式也在同一styles.css内，按hui-case-scope限定，不修改宿主全局元素。字体未打包，按机器字库回退。组件不会自行创建iframe；展示馆另用独立文档隔离，业务接入需检查宿主CSS或按需自行隔离。
