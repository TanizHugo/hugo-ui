export type ThemeId =
  | 'compact-tool'
  | 'dark-workbench'
  | 'minimal-linear'
  | 'dense-industrial'
  | 'soft-card'
  | 'refined-studio'

export type ThemeTone = 'light' | 'dark'
export type ThemeDensity = 'dense' | 'compact' | 'comfortable'
export type FontPresetId = 'system' | 'humanist' | 'serif' | 'mono'
export type ShadowLevel = 'none' | 'soft' | 'floating'

export interface ThemePaletteTokens {
  accent: string
  accentText: string
  accentSoft: string
  canvas: string
  surface: string
  surfaceSubtle: string
  ink: string
  muted: string
  line: string
  lineStrong: string
  hover: string
  disabled: string
  success: string
  successBg: string
  warning: string
  warningBg: string
  danger: string
  dangerBg: string
  dangerLine: string
}

export interface ThemeGeometryTokens {
  font: FontPresetId
  fontSize: number
  radius: number
  radiusSm: number
  controlHeight: number
  density: ThemeDensity
  shadow: ShadowLevel
  backdropBlur: number
}

export interface ThemePack {
  schemaVersion: 1
  id: ThemeId
  name: string
  englishName: string
  tone: ThemeTone
  status: 'experimental' | 'approved' | 'deprecated'
  tagline: string
  keywords: string[]
  bestFor: string[]
  avoidFor: string[]
  palette: ThemePaletteTokens
  geometry: ThemeGeometryTokens
}

export interface ComponentStyleOverride {
  accent?: string
  radius?: number
  density?: ThemeDensity
  font?: FontPresetId
  fontSize?: number
  shadow?: ShadowLevel
}
