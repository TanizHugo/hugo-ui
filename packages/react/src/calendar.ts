export interface CalendarRange {
  from: string
  to: string
}

export function calendarDay(date: Date, timeZone = 'Asia/Shanghai'): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const part = (type: string) => parts.find((p) => p.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}
export function isCalendarDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}
export function shiftDay(value: string, delta: number): string {
  if (!isCalendarDay(value)) throw new Error('日期必须为有效的 YYYY-MM-DD')
  const date = new Date(`${value}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + delta)
  return date.toISOString().slice(0, 10)
}
export function shiftMonth(value: string, delta: number): string {
  if (!isCalendarDay(value)) throw new Error('日期必须为有效的 YYYY-MM-DD')
  const date = new Date(`${value}T12:00:00Z`)
  const day = date.getUTCDate()
  date.setUTCDate(1)
  date.setUTCMonth(date.getUTCMonth() + delta)
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
  date.setUTCDate(Math.min(day, end))
  return date.toISOString().slice(0, 10)
}
export function datePresets(today: string): { label: string; range: CalendarRange }[] {
  return [
    { label: '今天', range: { from: today, to: today } },
    { label: '昨天', range: { from: shiftDay(today, -1), to: shiftDay(today, -1) } },
    { label: '过去7天', range: { from: shiftDay(today, -6), to: today } },
    { label: '过去30天', range: { from: shiftDay(today, -29), to: today } },
    { label: '过去3个月', range: { from: shiftDay(shiftMonth(today, -3), 1), to: today } },
  ]
}
export function isRangeAllowed(range: CalendarRange, min?: string, max?: string): boolean {
  return (
    isCalendarDay(range.from) &&
    isCalendarDay(range.to) &&
    range.from <= range.to &&
    (!min || range.from >= min) &&
    (!max || range.to <= max)
  )
}
export function rangeLabel(range?: CalendarRange) {
  return range
    ? `${range.from.replaceAll('-', '.')} — ${range.to.replaceAll('-', '.')}`
    : '选择日期范围'
}
