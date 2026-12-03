import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'

export interface ThemeTokens {
  accent: string
  radius: number
  density: 'compact' | 'comfortable'
}
export const defaultTokens: ThemeTokens = { accent: '#d83d28', radius: 6, density: 'compact' }
const ThemeContext = createContext<ThemeTokens>(defaultTokens)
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
}: {
  tokens?: ThemeTokens
  children: ReactNode
  className?: string
}) {
  return (
    <ThemeContext.Provider value={tokens}>
      <div className={`hui-scope ${className}`} style={themeStyle(tokens)}>
        {children}
      </div>
    </ThemeContext.Provider>
  )
}
export function useThemeTokens() {
  return useContext(ThemeContext)
}
