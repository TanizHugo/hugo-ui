export type BatchTagStatus = 'pending' | 'matched' | 'unmatched'

export interface BatchTagItem {
  id: string
  text: string
  status: BatchTagStatus
}

export function parseBatchTokens(raw: string): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const part of raw.split(/[\r\n,，;；]+/)) {
    const trimmed = part.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}

export function mergeBatchTags(
  existing: BatchTagItem[],
  raw: string,
  maxCount: number,
): { next: BatchTagItem[]; overflow: number } {
  const incoming = parseBatchTokens(raw)
  if (!incoming.length) return { next: existing, overflow: 0 }
  const seen = new Set(existing.map((tag) => tag.text.toLowerCase()))
  const next = [...existing]
  let overflow = 0
  for (const text of incoming) {
    const key = text.toLowerCase()
    if (seen.has(key)) continue
    if (next.length >= maxCount) {
      overflow += 1
      continue
    }
    seen.add(key)
    next.push({
      id: `${key}-${next.length}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      status: 'pending',
    })
  }
  return { next, overflow }
}
