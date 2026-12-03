import { defaultTokens, type ThemeTokens } from '@hugo-ui/react'

export function readTokens(): ThemeTokens {
  try {
    const candidate = JSON.parse(localStorage.getItem('hugo-ui:tokens:v1') ?? 'null')
    if (
      candidate &&
      /^#[\da-f]{6}$/i.test(candidate.accent) &&
      Number.isInteger(candidate.radius) &&
      candidate.radius >= 0 &&
      candidate.radius <= 16 &&
      ['compact', 'comfortable'].includes(candidate.density)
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
export function downloadJson(filename: string, value: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  )
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
