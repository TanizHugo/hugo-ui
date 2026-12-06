import { caseFonts, type DateCaseDesign } from '../../../../packages/react/src/case-design.ts'

export function buildCaseReference(
  design: DateCaseDesign,
  mode: 'reuse' | 'reference',
  saved: boolean,
): string {
  return [
    `# Hugo UI 独立案例：${design.name}`,
    `案例编号：${design.id}；修订：${design.revision}；基础组件：v${design.baseComponentVersion}`,
    '状态：试验中，未声明用户已认可；此为本机开发版本，不等于任何远端发布标签。',
    `意图：${mode === 'reuse' ? '直接复用组件 DateRangeCase（React），连接业务数据' : '参考视觉与交互，在目标技术栈中实现；不要声称已复用 React 组件或已兼容Vue'}`,
    '外观要求：默认保持案例原貌，不把展示馆或目标宿主的字体、颜色、圆角直接套入案例。',
    `来源：${saved ? '本机浏览器保存的案例；没有自动写入源码仓库' : '当前案例快照；可能包含未另存的微调'}`,
    '仓库：https://github.com/Treasure-Secret-Base/hugo-ui（私有，访问需要已有权限）',
    '本机根目录：D:/.code/hugo-ui',
    '基础源码：D:/.code/hugo-ui/packages/react/src/DateRangePicker.tsx',
    '案例组件：D:/.code/hugo-ui/packages/react/src/DateRangeCase.tsx',
    '案例样式：D:/.code/hugo-ui/packages/react/src/case-styles.css',
    '结构与校验：D:/.code/hugo-ui/packages/react/src/case-design.ts',
    '交互规范：D:/.code/hugo-ui/docs/components/date-range.md',
    '接入与隔离边界：D:/.code/hugo-ui/docs/ai-integration.md',
    '内置案例：D:/.code/hugo-ui/registry/cases.json；本机另存案例以本段JSON为准。',
    `字体：${caseFonts[design.appearance.font].label}；字体栈：${caseFonts[design.appearance.font].stack}。未附带字体文件，目标机器缺字库时会回退。`,
    'React接入：ThemeProvider与DateRangeCase来自@hugo-ui/react，显式导入@hugo-ui/react/styles.css，design传入下方完整快照。',
    '完整案例JSON：',
    JSON.stringify(design, null, 2),
    '保留范围选择、快捷日期、键盘、异常和响应式能力；案例预览使用独立iframe，业务接入不强制使用iframe。',
    '路径或私有仓库不可读时，报告缺失来源；不要凭名称猜测，也不要用旧v0.1.0冒充本机开发实现。',
  ].join('\n')
}
