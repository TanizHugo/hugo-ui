import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'

export interface ThemeTokens {
  accent: string
  radius: number
  density: 'compact' | 'comfortable'
}
export const defaultTokens: ThemeTokens = { accent: '#d83d28', radius: 6, density: 'compact' }
interface ThemePresentation {
  tokens: ThemeTokens
  style?: CSSProperties
  portalClassName?: string
}
const ThemeContext = createContext<ThemePresentation>({ tokens: defaultTokens })
export function themeStyle(tokens: ThemeTokens): CSSProperties {
  return {
    '--hui-accent': tokens.accent,
    '--hui-radius': `${tokens.radius}px`,
    '--hui-control-height': tokens.density === 'compact' ? '34px' : '40px',
  } as CSSProperties
}
export function ThemeProvider({
  tokens = defaultTokens,
  children,
  className = '',
  style,
  portalClassName,
}: {
  tokens?: ThemeTokens
  children: ReactNode
  className?: string
  style?: CSSProperties
  portalClassName?: string
}) {
  return (
    <ThemeContext.Provider value={{ tokens, style, portalClassName }}>
      <div className={`hui-scope ${className}`} style={{ ...themeStyle(tokens), ...style }}>
        {children}
      </div>
    </ThemeContext.Provider>
  )
}
export function useThemeTokens() {
  return useContext(ThemeContext).tokens
}
export function useThemePresentation(): { className: string; style: CSSProperties } {
  const theme = useContext(ThemeContext)
  return {
    className: theme.portalClassName ?? '',
    style: { ...themeStyle(theme.tokens), ...theme.style },
  }
}
