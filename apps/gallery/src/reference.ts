import componentData from '../../../registry/components.json'
import type { ThemeTokens } from '@hugo-ui/react'

export type ComponentRecord = (typeof componentData)[number]
export const components = componentData
export const statusLabels: Record<string, string> = {
  experimental: '试验中',
  approved: '已认可',
  deprecated: '已替代',
}
export function buildReference(
  component: ComponentRecord,
  mode: 'reuse' | 'reference',
  tokens: ThemeTokens,
  designOptions: Record<string, string> = {},
): string {
  const root = 'D:/.code/hugo-ui'
  return [
    `# Hugo UI · ${component.name}`,
    `意图：${mode === 'reuse' ? '直接复用组件，连接目标项目业务数据，不另写相似组件' : '参考视觉与交互，在目标技术栈中实现；不要声称已复用 React 组件'}`,
    `组件：${component.id} / ${component.exportName} / v${component.version}`,
    `状态：${statusLabels[component.status]}。本实现尚未获用户逐组件认可，不得称为正式设计标准。`,
    `仓库：https://github.com/Treasure-Secret-Base/hugo-ui`,
    component.version.includes('-dev')
      ? `源码状态：v${component.version} 是本机开发版本；接入前核对实际Git提交与工作区差异，不能凭版本号推断推送状态。旧 v0.1.0 不包含本次设计，不得用旧标签冒充。`
      : `固定源码：git tag v${component.version}（如标签无法访问须说明，不能假定可用）`,
    `本机根目录：${root}`,
    `源码：${root}/${component.source}`,
    `示例：${root}/${component.example}`,
    `规范：${root}/${component.spec}`,
    `公共规则：${root}/docs/design-principles.md`,
    `AI接入：${root}/docs/ai-integration.md`,
    '要求：',
    ...component.rules.map((rule) => `- ${rule}`),
    '需要确认的场景选择：',
    ...component.decisions.map((decision) => `- ${decision}`),
    `当前展示参数（本机试验，非正式版本变更）：${JSON.stringify(tokens)}`,
    `当前交互选择：${JSON.stringify({ ...(component.id === 'date-range' ? { applyMode: 'confirm' } : {}), ...designOptions })}`,
    '先检查目标项目的技术栈、CSS边界和依赖，再选择接入方式。此 React 包首版要求 React 19。',
    mode === 'reuse'
      ? `入口：import { ${component.exportName}, ThemeProvider } from '@hugo-ui/react'; 并引入 '@hugo-ui/react/styles.css'。按接入文档安装构建包。`
      : '保持规范中的布局与交互，不强制更换目标项目既有框架。',
    '若无法读取本地文件或私有仓库，明确报告缺少哪些来源；不要仅凭名称、截图或链接猜测实现。',
    '展示数据均为示例，不代表真实业务。保留必要字段、错误反馈、键盘与窄屏能力。',
  ].join('\n')
}
