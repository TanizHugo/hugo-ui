import componentData from '../../../registry/components.json' with { type: 'json' }
import {
  buildSingleThemeCss,
  defaultThemeId,
  getThemePack,
  type ComponentStyleOverride,
  type ThemeId,
  type ThemeTokens,
} from '@hugo-ui/react'

export type ComponentRecord = (typeof componentData)[number]
export type CopyMode = 'reuse' | 'reference' | 'page-style'
export const components = componentData
export const statusLabels: Record<string, string> = {
  experimental: '试验中',
  approved: '已认可',
  deprecated: '已替代',
}

export function resolveWorkspaceRoot(): string {
  if (typeof __HUGO_UI_ROOT__ === 'string' && __HUGO_UI_ROOT__) return __HUGO_UI_ROOT__
  return 'G:/.Code/hugo-ui'
}

export const constitutionRedLines = [
  '色域锁死：只使用风格包内色阶；接入原业务项目时必须继承原项目色系，严禁引入野生跳色',
  '按钮语义统一：确定/保存/提交统一 primary（同一操作区最多 1 个），删除/清空统一 danger，取消/归档统一 secondary/ghost',
  '容器家族统一：面板/弹窗/右侧抽屉统一骨架；含表单默认 explicit 仅按钮关闭，纯查看允许 Esc+外部关闭；长表单用抽屉不用弹窗',
  '严禁套娃画布与无理由居中：主画布内优先用留白与 1px 细线区分，禁止画布内套画布；工具页默认铺满靠左对齐',
  '超长数据分页纪律：严禁一次性全量渲染 100+ 条或无上限堆叠；表格用标准分页栏，时间流用带总量/上限的显式加载更多',
  '数字与表格纪律：金额/数量/时间/编号开启 tabular-nums 等宽对齐，数字右对齐，时间格式统一',
  '破坏性操作与报错纪律：不可逆删除必须二次确认并写清受影响对象；表单报错紧贴字段下方不顶乱布局',
  '原生控件与滚动条红线：常规滚动区统一 6px 极简细圆角滚动条、轻浮层隐藏；禁裸系统蓝 select 与点击粗蓝框（保留键盘 :focus-visible）；禁重复原生拖拽角',
  '业务人话与克制语义色：去技术黑话；正常排队/等待确认用温和蓝严禁误标红；仅真正故障时标红点名并可一键恢复；按钮禁用旁写明原因、加载有动画与重试',
  '容器缩放与交互一致性：拉大容器时内容区同步扩展底栏贴底；弹层独立顶层防裁切；入口语义一致且单步撤销；不擅自抢改用户手动选择',
] as const

export function buildPageStyleReference(
  themeId: ThemeId = defaultThemeId,
  tokens?: Partial<ThemeTokens>,
): string {
  const root = resolveWorkspaceRoot()
  const pack = getThemePack(themeId)
  return [
    `# Hugo UI 整页风格指令包 · ${pack.name}（${pack.id}）`,
    `意图：按当前风格体系与 Hugo UI 设计宪法开发新页面（支持 React 与 Vue，共享同一套 CSS 变量皮肤）`,
    `风格定位：${pack.tagline}`,
    `适用场景：${pack.bestFor.join('、')}`,
    `避免用于：${pack.avoidFor.join('、')}`,
    `仓库：https://github.com/Treasure-Secret-Base/hugo-ui`,
    `本机根目录：${root}`,
    `设计宪法：${root}/docs/ai-design-constitution.md`,
    `场景范式：${root}/docs/patterns/（按需查阅：dropdown-and-grouping.md、batch-tag-input.md、canvas-and-media.md）`,
    `框架无关皮肤包：${root}/packages/tokens/dist/themes.css`,
    `风格清单真源：${root}/registry/themes.json`,
    '必须遵守的 10 条防跑偏红线：',
    ...constitutionRedLines.map((line) => `- ${line}`),
    tokens ? `当前本机试调参数：${JSON.stringify(tokens)}` : '',
    '可直接引入或内联的主题 CSS 变量皮肤（React / Vue 通用）：',
    buildSingleThemeCss(pack).trim(),
    '如接入已有业务项目，须先检查原项目色系与布局体系，不得把演示用占位数据接入生产接口。',
  ]
    .filter(Boolean)
    .join('\n')
}

export function buildReference(
  component: ComponentRecord,
  mode: CopyMode,
  tokens: ThemeTokens,
  designOptions: Record<string, unknown> = {},
  themeId: ThemeId = defaultThemeId,
  studioOverride?: ComponentStyleOverride,
): string {
  if (mode === 'page-style') return buildPageStyleReference(themeId, tokens)
  const root = resolveWorkspaceRoot()
  const pack = getThemePack(themeId)
  const lines = [
    `# Hugo UI · ${component.name}`,
    `意图：${
      mode === 'reuse'
        ? '直接复用组件，连接目标项目业务数据，不另写相似组件'
        : '参考视觉与交互，在目标技术栈（如 Vue 或其他框架）中复刻实现；复用框架无关 CSS 变量皮肤，但不要声称已直接运行 React 组件'
    }`,
    `组件：${component.id} / ${component.exportName} / v${component.version}`,
    `状态：${statusLabels[component.status]}。本实现尚未获用户逐组件认可，不得称为正式设计标准。`,
    `当前风格主题：${pack.name}（${pack.id}，${pack.tone === 'dark' ? '深色' : '浅色'}）`,
    `仓库：https://github.com/Treasure-Secret-Base/hugo-ui`,
    component.version.includes('-dev')
      ? `源码状态：v${component.version} 是本机开发版本；接入前核对实际Git提交与工作区差异，不能凭版本号推断推送状态。旧 v0.1.0 不包含本次设计，不得用旧标签冒充。`
      : `固定源码：git tag v${component.version}（如标签无法访问须说明，不能假定可用）`,
    `本机根目录：${root}`,
    `源码：${root}/${component.source}`,
    `示例：${root}/${component.example}`,
    `规范：${root}/${component.spec}`,
    `设计宪法：${root}/docs/ai-design-constitution.md`,
    `公共规则：${root}/docs/design-principles.md`,
    `场景范式：${root}/docs/patterns/（按需查阅：dropdown-and-grouping.md、batch-tag-input.md、canvas-and-media.md）`,
    `共享皮肤 CSS：${root}/packages/tokens/dist/themes.css`,
    `AI接入：${root}/docs/ai-integration.md`,
    '结构槽位（Anatomy）：',
    ...component.anatomy.map((item) => `- ${item}`),
    '布局与交互要求：',
    ...component.rules.map((rule) => `- ${rule}`),
    'AI 反模式禁区（严禁违背）：',
    ...component.antiPatterns.map((item) => `- 禁止：${item}`),
    '需要确认的场景选择：',
    ...component.decisions.map((decision) => `- ${decision}`),
    `当前展示参数（本机试验，非正式版本变更）：${JSON.stringify({ theme: themeId, ...tokens })}`,
    studioOverride && Object.keys(studioOverride).length > 0
      ? `当前单组件实验覆写：${JSON.stringify(studioOverride)}`
      : '',
    `当前交互选择：${JSON.stringify({ ...(component.id === 'date-range' ? { applyMode: 'confirm' } : {}), ...designOptions })}`,
    '先检查目标项目的技术栈、色域、CSS边界和依赖，再选择接入方式。此 React 包首版要求 React 19。',
    mode === 'reuse'
      ? `入口：import { ${component.exportName}, ThemeProvider } from '@hugo-ui/react'; 并引入 '@hugo-ui/react/styles.css'，使用 <ThemeProvider theme="${themeId}"> 包裹。`
      : `Vue / 跨栈复刻要点：\n${component.vueHints.map((hint) => `- ${hint}`).join('\n')}\n推荐直接引入 @hugo-ui/tokens/themes.css 并在容器标注 data-hugo-theme="${themeId}"，保持与 React 端同款视觉变量：\n${buildSingleThemeCss(pack).trim()}`,
    '若无法读取本地文件或私有仓库，明确报告缺少哪些来源；不要仅凭名称、截图或链接猜测实现。',
    '展示数据均为示例，不代表真实业务。保留必要字段、错误反馈、键盘与窄屏能力，严禁画布内套画布。',
  ]
  return lines.filter(Boolean).join('\n')
}
