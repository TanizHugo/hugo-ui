import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import {
  accentText,
  defaultThemeId,
  densityControlHeight,
  fontStacks,
  getThemePack,
  shadowValue,
  themePackToCssVars,
  type ComponentStyleOverride,
  type ThemeDensity,
  type ThemeId,
} from '@hugo-ui/tokens'

export interface ThemeTokens {
  accent: string
  radius: number
  density: ThemeDensity
}

export const defaultTokens: ThemeTokens = { accent: '#d83d28', radius: 6, density: 'compact' }

interface ThemePresentation {
  themeId: ThemeId
  tokens: ThemeTokens
  overrides?: ComponentStyleOverride
  style?: CSSProperties
  portalClassName?: string
}

const ThemeContext = createContext<ThemePresentation>({
  themeId: defaultThemeId,
  tokens: defaultTokens,
})

export function themeStyle(
  tokens?: Partial<ThemeTokens>,
  themeId: ThemeId = defaultThemeId,
  overrides?: ComponentStyleOverride,
): CSSProperties {
  const pack = getThemePack(themeId)
  const vars: Record<string, string> = { ...themePackToCssVars(pack) }
  const accent = overrides?.accent ?? tokens?.accent
  if (accent) {
    vars['--hui-accent'] = accent
    vars['--hui-accent-text'] = accentText(accent)
    vars['--hui-accent-soft'] =
      `color-mix(in srgb, ${accent} ${pack.tone === 'dark' ? '22%' : '10%'}, ${pack.palette.surface})`
  }
  const radius = overrides?.radius ?? tokens?.radius
  if (typeof radius === 'number') {
    vars['--hui-radius'] = `${radius}px`
    vars['--hui-radius-sm'] = `${Math.max(0, radius - 2)}px`
  }
  const density = overrides?.density ?? tokens?.density
  if (density) {
    vars['--hui-control-height'] = `${densityControlHeight(density)}px`
  }
  if (overrides?.font) {
    vars['--hui-font'] = fontStacks[overrides.font].stack
  }
  if (typeof overrides?.fontSize === 'number') {
    vars['--hui-font-size'] = `${overrides.fontSize}px`
  }
  if (overrides?.shadow) {
    vars['--hui-shadow'] = shadowValue(overrides.shadow, pack.tone)
  }
  return {
    ...vars,
    colorScheme: pack.tone,
  } as CSSProperties
}

export function ThemeProvider({
  theme = defaultThemeId,
  tokens,
  overrides,
  children,
  className = '',
  style,
  portalClassName,
}: {
  theme?: ThemeId
  tokens?: Partial<ThemeTokens>
  overrides?: ComponentStyleOverride
  children: ReactNode
  className?: string
  style?: CSSProperties
  portalClassName?: string
}) {
  const pack = getThemePack(theme)
  const resolvedTokens: ThemeTokens = {
    accent: overrides?.accent ?? tokens?.accent ?? pack.palette.accent,
    radius: overrides?.radius ?? tokens?.radius ?? pack.geometry.radius,
    density: overrides?.density ?? tokens?.density ?? pack.geometry.density,
  }
  const computedStyle = { ...themeStyle(tokens, theme, overrides), ...style }
  return (
    <ThemeContext.Provider
      value={{
        themeId: theme,
        tokens: resolvedTokens,
        overrides,
        style: computedStyle,
        portalClassName,
      }}
    >
      <div
        className={`hui-scope ${className}`.trim()}
        data-hugo-theme={theme}
        style={computedStyle}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  )
}

/** 通用单组件隔离实验容器：任何组件都可独立套用风格包或局部参数覆写，不污染外层宿主。 */
export function DesignCaseScope({
  theme = defaultThemeId,
  overrides,
  children,
  className = '',
  style,
}: {
  theme?: ThemeId
  overrides?: ComponentStyleOverride
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <ThemeProvider
      theme={theme}
      overrides={overrides}
      className={`hui-design-scope ${className}`.trim()}
      portalClassName="hui-design-scope"
      style={style}
    >
      {children}
    </ThemeProvider>
  )
}

export function useThemeId() {
  return useContext(ThemeContext).themeId
}

export function useThemeTokens() {
  return useContext(ThemeContext).tokens
}

export function useThemePresentation(): {
  themeId: ThemeId
  className: string
  style: CSSProperties
} {
  const theme = useContext(ThemeContext)
  return {
    themeId: theme.themeId,
    className: theme.portalClassName ?? '',
    style: theme.style ?? themeStyle(theme.tokens, theme.themeId, theme.overrides),
  }
}
