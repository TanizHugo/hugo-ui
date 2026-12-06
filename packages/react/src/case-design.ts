export const caseFonts = {
  system: {
    label: '系统无衬线',
    stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
  },
  humanist: {
    label: '人文无衬线',
    stack: '"Trebuchet MS", "Segoe UI", "Microsoft YaHei", sans-serif',
  },
  serif: { label: '衬线', stack: 'Georgia, "Noto Serif SC", "Songti SC", SimSun, serif' },
  mono: { label: '等宽', stack: '"Cascadia Code", Consolas, "Microsoft YaHei", monospace' },
} as const

export interface DateCaseDesign {
  schemaVersion: 1
  id: string
  name: string
  revision: number
  component: 'date-range'
  framework: 'react'
  baseComponentVersion: string
  sourceId: string
  status: 'experimental'
  appearance: {
    font: keyof typeof caseFonts
    fontSize: number
    fontWeight: 400 | 500 | 600
    radius: number
    dayRadius: number
    daySize: number
    spacing: number
    accent: string
    tone: 'light' | 'dark'
    shadow: 'none' | 'soft' | 'floating'
  }
  layout: 'side' | 'top'
  interaction: { applyMode: 'confirm' | 'immediate' }
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('案例结构必须为对象')
  return value as Record<string, unknown>
}
function text(value: unknown, label: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max)
    throw new Error(`${label}格式不正确`)
  return value.trim()
}
function integer(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max)
    throw new Error(`${label}须在${min}至${max}之间`)
  return value
}
function choice<T extends string | number>(value: unknown, values: readonly T[], label: string): T {
  if (!values.includes(value as T)) throw new Error(`${label}不受支持`)
  return value as T
}
function identifier(value: unknown): string {
  const result = text(value, '案例编号', 80)
  if (!/^[a-z0-9][a-z0-9-]*$/.test(result)) throw new Error('案例编号仅允许小写字母、数字和连字符')
  return result
}
/** 导入只接受数据，丢弃未知字段，不执行HTML、脚本或任意CSS。 */
export function parseDateCase(value: unknown): DateCaseDesign {
  const data = object(value)
  if (
    data.schemaVersion !== 1 ||
    data.component !== 'date-range' ||
    data.framework !== 'react' ||
    data.status !== 'experimental'
  )
    throw new Error('仅支持版本1的React日期试验案例')
  const appearance = object(data.appearance)
  const interaction = object(data.interaction)
  const accent = text(appearance.accent, '强调色', 7)
  if (!/^#[\da-f]{6}$/i.test(accent)) throw new Error('强调色须为六位十六进制颜色')
  const baseComponentVersion = text(data.baseComponentVersion, '组件版本', 40)
  if (!/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(baseComponentVersion))
    throw new Error('组件版本格式不正确')
  return {
    schemaVersion: 1,
    id: identifier(data.id),
    name: text(data.name, '案例名称', 50),
    revision: integer(data.revision, '案例修订号', 1, 100000),
    component: 'date-range',
    framework: 'react',
    baseComponentVersion,
    sourceId: identifier(data.sourceId),
    status: 'experimental',
    appearance: {
      font: choice(appearance.font, ['system', 'humanist', 'serif', 'mono'], '字体'),
      fontSize: integer(appearance.fontSize, '字号', 11, 18),
      fontWeight: choice(appearance.fontWeight, [400, 500, 600], '字重'),
      radius: integer(appearance.radius, '面板圆角', 0, 24),
      dayRadius: integer(appearance.dayRadius, '日期圆角', 0, 16),
      daySize: integer(appearance.daySize, '日期格尺寸', 28, 44),
      spacing: integer(appearance.spacing, '间距', 6, 24),
      accent,
      tone: choice(appearance.tone, ['light', 'dark'], '明暗'),
      shadow: choice(appearance.shadow, ['none', 'soft', 'floating'], '阴影'),
    },
    layout: choice(data.layout, ['side', 'top'], '布局'),
    interaction: { applyMode: choice(interaction.applyMode, ['confirm', 'immediate'], '应用方式') },
  }
}

export function accentText(accent: string): string {
  const values = accent
    .slice(1)
    .match(/../g)!
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  const luminance = values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
  return 1.05 / (luminance + 0.05) >= 4.5 ? '#ffffff' : '#101722'
}

export function casePalette(tone: DateCaseDesign['appearance']['tone']) {
  return tone === 'dark'
    ? {
        canvas: '#11151e',
        surface: '#1c2431',
        ink: '#e8edf5',
        muted: '#a4afc0',
        line: '#354153',
        hover: '#2b3749',
        disabled: '#667286',
      }
    : {
        canvas: '#f1f3f7',
        surface: '#ffffff',
        ink: '#263247',
        muted: '#6d7a8c',
        line: '#dfe5ee',
        hover: '#f0f3f8',
        disabled: '#a4afbd',
      }
}
