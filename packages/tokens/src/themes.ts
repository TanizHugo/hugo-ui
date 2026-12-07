import type { FontPresetId, ShadowLevel, ThemeDensity, ThemeId, ThemePack } from './types.js'

export const fontStacks: Record<FontPresetId, { label: string; stack: string }> = {
  system: {
    label: '系统无衬线',
    stack: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
  },
  humanist: {
    label: '人文无衬线',
    stack: '"Trebuchet MS", "Segoe UI", "Microsoft YaHei", sans-serif',
  },
  serif: {
    label: '衬线',
    stack: 'Georgia, "Noto Serif SC", "Songti SC", SimSun, serif',
  },
  mono: {
    label: '等宽',
    stack: '"Cascadia Code", Consolas, "Microsoft YaHei", monospace',
  },
}

export const defaultThemeId: ThemeId = 'compact-tool'

export const themePacks: readonly ThemePack[] = [
  {
    schemaVersion: 1,
    id: 'compact-tool',
    name: '紧凑实用工具',
    englishName: 'Compact Tool',
    tone: 'light',
    status: 'experimental',
    tagline: '默认主线：浅白干净、利落高效，把空间留给核心内容与高频动作。',
    keywords: ['纯白表面', '朱红主操作', '6px微圆角', '34px紧凑'],
    bestFor: ['通用业务后台', '高频运营工具', '默认日常项目基线'],
    avoidFor: ['长时间暗光盯屏剪辑', '强氛围展示型官网'],
    palette: {
      accent: '#d83d28',
      accentText: '#ffffff',
      accentSoft: '#fdf1ef',
      canvas: '#f6f7f9',
      surface: '#ffffff',
      surfaceSubtle: '#f8f9fb',
      ink: '#22262e',
      muted: '#6c7380',
      line: '#e5e7ec',
      lineStrong: '#cdd2dc',
      hover: '#f2f4f7',
      disabled: '#a3aab6',
      success: '#1c7c54',
      successBg: '#eef8f3',
      warning: '#b76b00',
      warningBg: '#fef6e7',
      danger: '#b32921',
      dangerBg: '#fff5f4',
      dangerLine: '#f3d0cd',
    },
    geometry: {
      font: 'system',
      fontSize: 13,
      radius: 6,
      radiusSm: 4,
      controlHeight: 34,
      density: 'compact',
      shadow: 'none',
      backdropBlur: 0,
    },
  },
  {
    schemaVersion: 1,
    id: 'dark-workbench',
    name: '效率深色工作台',
    englishName: 'Dark Workbench',
    tone: 'dark',
    status: 'experimental',
    tagline: '低眩光深蓝灰画布配冷静高亮，专注媒体/剪辑与长时间盯屏操作。',
    keywords: ['深蓝灰底', '低眩光高可读', '冷静蓝高亮', '悬浮层级'],
    bestFor: ['视频与图像工作台', '暗光长时间盯屏', '参数调试与预览器'],
    avoidFor: ['强日光户外移动浏览', '需要打印输出的表单页'],
    palette: {
      accent: '#5ea1ff',
      accentText: '#0b1422',
      accentSoft: '#1b2c47',
      canvas: '#0f141c',
      surface: '#18202c',
      surfaceSubtle: '#1f2938',
      ink: '#e7edf7',
      muted: '#9aa7bc',
      line: '#2e3b4e',
      lineStrong: '#43546d',
      hover: '#253245',
      disabled: '#616f85',
      success: '#46c68e',
      successBg: '#163128',
      warning: '#e6a84c',
      warningBg: '#362916',
      danger: '#f2726c',
      dangerBg: '#381d20',
      dangerLine: '#6b3237',
    },
    geometry: {
      font: 'system',
      fontSize: 13,
      radius: 8,
      radiusSm: 5,
      controlHeight: 34,
      density: 'compact',
      shadow: 'floating',
      backdropBlur: 0,
    },
  },
  {
    schemaVersion: 1,
    id: 'minimal-linear',
    name: '极简克制线性',
    englishName: 'Minimal Linear',
    tone: 'light',
    status: 'experimental',
    tagline: '极低色彩噪音、1px冷灰细边框与石墨黑主动作，强调秩序与专注。',
    keywords: ['冷灰细边框', '石墨黑主色', '极低噪音', '现代秩序'],
    bestFor: ['现代效率 SaaS', '系统设置与规则配置', '文档与知识管理工具'],
    avoidFor: ['需要强烈色彩分区的监控大屏'],
    palette: {
      accent: '#181c23',
      accentText: '#ffffff',
      accentSoft: '#eef0f4',
      canvas: '#f9fafb',
      surface: '#ffffff',
      surfaceSubtle: '#f4f6f8',
      ink: '#16191f',
      muted: '#666e7d',
      line: '#e2e6ec',
      lineStrong: '#c7ced8',
      hover: '#f1f3f6',
      disabled: '#a0a7b4',
      success: '#16794f',
      successBg: '#eff8f4',
      warning: '#a86506',
      warningBg: '#fdf6ea',
      danger: '#c2312a',
      dangerBg: '#fdf2f2',
      dangerLine: '#f0cecc',
    },
    geometry: {
      font: 'system',
      fontSize: 13,
      radius: 6,
      radiusSm: 4,
      controlHeight: 34,
      density: 'compact',
      shadow: 'none',
      backdropBlur: 0,
    },
  },
  {
    schemaVersion: 1,
    id: 'dense-industrial',
    name: '硬核高密工业',
    englishName: 'Dense Industrial',
    tone: 'light',
    status: 'experimental',
    tagline: '锐利小直角、强分割线与极紧凑密度，专为 ERP 与高密度表格数据而生。',
    keywords: ['2px锐利直角', '30px高密行高', '强对比边界', '钢蓝工程色'],
    bestFor: ['ERP 与供应链后台', '多列数据报表与订单核对', '键盘密集录入'],
    avoidFor: ['休闲阅读', '面向首次使用者的轻量卡片页'],
    palette: {
      accent: '#1e5aa8',
      accentText: '#ffffff',
      accentSoft: '#e9f1fb',
      canvas: '#edf0f4',
      surface: '#ffffff',
      surfaceSubtle: '#f3f5f8',
      ink: '#1a222d',
      muted: '#5c6675',
      line: '#cfd6df',
      lineStrong: '#a9b4c3',
      hover: '#e8edf4',
      disabled: '#98a3b3',
      success: '#157347',
      successBg: '#e8f5ee',
      warning: '#9e5d00',
      warningBg: '#fcf2df',
      danger: '#b42318',
      dangerBg: '#fef1f0',
      dangerLine: '#ebbcb8',
    },
    geometry: {
      font: 'system',
      fontSize: 12,
      radius: 2,
      radiusSm: 1,
      controlHeight: 30,
      density: 'dense',
      shadow: 'none',
      backdropBlur: 0,
    },
  },
  {
    schemaVersion: 1,
    id: 'soft-card',
    name: '温润轻盈卡片',
    englishName: 'Soft Card',
    tone: 'light',
    status: 'experimental',
    tagline: '暖灰微底与柔和圆角、轻柔阴影和黛青色点缀，适合长期轻量浏览与决策。',
    keywords: ['暖白底色', '12px柔和圆角', '轻柔阴影', '黛青低饱和'],
    bestFor: ['个人看板与概览', '知识整理与清单', '轻量决策与审批流'],
    avoidFor: ['超宽多列高密表格'],
    palette: {
      accent: '#237864',
      accentText: '#ffffff',
      accentSoft: '#eaf5f2',
      canvas: '#f5f3ef',
      surface: '#fffefb',
      surfaceSubtle: '#f7f5f0',
      ink: '#292724',
      muted: '#736e66',
      line: '#e7e2da',
      lineStrong: '#d2cbc0',
      hover: '#f2eee8',
      disabled: '#ada69c',
      success: '#237864',
      successBg: '#eaf5f2',
      warning: '#b06a0b',
      warningBg: '#fdf5e6',
      danger: '#bf362e',
      dangerBg: '#fdf2f1',
      dangerLine: '#f0cfcc',
    },
    geometry: {
      font: 'humanist',
      fontSize: 14,
      radius: 12,
      radiusSm: 8,
      controlHeight: 38,
      density: 'comfortable',
      shadow: 'soft',
      backdropBlur: 0,
    },
  },
  {
    schemaVersion: 1,
    id: 'refined-studio',
    name: '精致层次创意',
    englishName: 'Refined Studio',
    tone: 'light',
    status: 'experimental',
    tagline: '清透表面层次、微妙高光与立体悬浮景深，适合工具首页与创意入口。',
    keywords: ['清透层次', '靛蓝聚焦', '10px精致圆角', '立体景深'],
    bestFor: ['工具首页与创意工作流', '灵感画板与产品展示入口'],
    avoidFor: ['需要极低视觉干扰的纯财务对账表'],
    palette: {
      accent: '#4f46e5',
      accentText: '#ffffff',
      accentSoft: '#eef0ff',
      canvas: '#f0f3fa',
      surface: '#ffffff',
      surfaceSubtle: '#f6f8fd',
      ink: '#1b2135',
      muted: '#646e87',
      line: '#dde3f1',
      lineStrong: '#c0cae3',
      hover: '#edf1fb',
      disabled: '#9ca6bf',
      success: '#17825a',
      successBg: '#eaf7f1',
      warning: '#b56d06',
      warningBg: '#fef6e6',
      danger: '#c9333c',
      dangerBg: '#fef1f2',
      dangerLine: '#f2cbd0',
    },
    geometry: {
      font: 'humanist',
      fontSize: 13,
      radius: 10,
      radiusSm: 6,
      controlHeight: 36,
      density: 'compact',
      shadow: 'floating',
      backdropBlur: 10,
    },
  },
] as const

export const themeIds: readonly ThemeId[] = themePacks.map((item) => item.id)

export function isThemeId(value: string): value is ThemeId {
  return themePacks.some((item) => item.id === value)
}

export function getThemePack(id: string | undefined): ThemePack {
  return themePacks.find((item) => item.id === id) ?? themePacks[0]
}

export function accentText(accent: string): string {
  if (!/^#[\da-f]{6}$/i.test(accent)) return '#ffffff'
  const values = accent
    .slice(1)
    .match(/../g)!
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  const luminance = values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722
  return 1.05 / (luminance + 0.05) >= 4.5 ? '#ffffff' : '#101722'
}

export function densityControlHeight(density: ThemeDensity): number {
  if (density === 'dense') return 30
  if (density === 'comfortable') return 40
  return 34
}

export function shadowValue(shadow: ShadowLevel, tone: 'light' | 'dark'): string {
  if (shadow === 'none') return 'none'
  if (shadow === 'soft') {
    return tone === 'dark' ? '0 8px 22px rgba(0, 0, 0, 0.34)' : '0 6px 18px rgba(24, 30, 42, 0.07)'
  }
  return tone === 'dark' ? '0 16px 40px rgba(0, 0, 0, 0.52)' : '0 14px 34px rgba(25, 36, 68, 0.12)'
}

export function themePackToCssVars(pack: ThemePack): Record<string, string> {
  const { palette, geometry, tone } = pack
  return {
    '--hui-accent': palette.accent,
    '--hui-accent-text': palette.accentText,
    '--hui-accent-soft': palette.accentSoft,
    '--hui-canvas': palette.canvas,
    '--hui-surface': palette.surface,
    '--hui-surface-subtle': palette.surfaceSubtle,
    '--hui-ink': palette.ink,
    '--hui-muted': palette.muted,
    '--hui-line': palette.line,
    '--hui-line-strong': palette.lineStrong,
    '--hui-hover': palette.hover,
    '--hui-disabled': palette.disabled,
    '--hui-success': palette.success,
    '--hui-success-bg': palette.successBg,
    '--hui-warning': palette.warning,
    '--hui-warning-bg': palette.warningBg,
    '--hui-danger': palette.danger,
    '--hui-danger-bg': palette.dangerBg,
    '--hui-danger-line': palette.dangerLine,
    '--hui-font': fontStacks[geometry.font].stack,
    '--hui-font-size': `${geometry.fontSize}px`,
    '--hui-radius': `${geometry.radius}px`,
    '--hui-radius-sm': `${geometry.radiusSm}px`,
    '--hui-control-height': `${geometry.controlHeight}px`,
    '--hui-shadow': shadowValue(geometry.shadow, tone),
    '--hui-shadow-floating': shadowValue('floating', tone),
    '--hui-color-scheme': tone,
  }
}

export function buildSingleThemeCss(pack: ThemePack): string {
  const vars = themePackToCssVars(pack)
  const lines = Object.entries(vars).map(([key, value]) => `  ${key}: ${value};`)
  lines.push(`  color-scheme: ${pack.tone};`)
  const selector =
    pack.id === defaultThemeId
      ? `:root, [data-hugo-theme="${pack.id}"]`
      : `[data-hugo-theme="${pack.id}"]`
  return `/* Hugo UI Theme: ${pack.name} (${pack.id}) */\n${selector} {\n${lines.join('\n')}\n}\n`
}

export function buildAllThemesCss(): string {
  const header = [
    '/*',
    ' * Hugo UI · 框架无关主题皮肤 CSS 变量表',
    ' * 适用于 React / Vue / 原生 HTML：在根节点或容器上设置 data-hugo-theme="<themeId>" 即可整站切肤。',
    ' */',
    '',
  ].join('\n')
  return header + themePacks.map((pack) => buildSingleThemeCss(pack)).join('\n')
}
