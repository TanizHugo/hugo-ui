import {
  defaultThemeId,
  defaultTokens,
  isThemeId,
  type ThemeId,
  type ThemeTokens,
} from '@hugo-ui/react'

export function readTokens(): ThemeTokens {
  try {
    const candidate = JSON.parse(localStorage.getItem('hugo-ui:tokens:v1') ?? 'null')
    if (
      candidate &&
      /^#[\da-f]{6}$/i.test(candidate.accent) &&
      Number.isInteger(candidate.radius) &&
      candidate.radius >= 0 &&
      candidate.radius <= 16 &&
      ['dense', 'compact', 'comfortable'].includes(candidate.density)
    )
      return candidate
  } catch {
    /* blocked storage and invalid values fall back to defaults */
  }
  return defaultTokens
}

export function saveTokens(tokens: ThemeTokens): boolean {
  try {
    localStorage.setItem('hugo-ui:tokens:v1', JSON.stringify(tokens))
    return true
  } catch {
    return false
  }
}

export function readThemeId(): ThemeId {
  try {
    const value = localStorage.getItem('hugo-ui:theme-id:v1')
    if (value && isThemeId(value)) return value
  } catch {
    /* ignore storage error */
  }
  return defaultThemeId
}

export function saveThemeId(themeId: ThemeId): boolean {
  try {
    localStorage.setItem('hugo-ui:theme-id:v1', themeId)
    return true
  } catch {
    return false
  }
}

export function downloadJson(filename: string, value: unknown) {
  downloadText(filename, JSON.stringify(value, null, 2), 'application/json')
}

export function downloadText(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
