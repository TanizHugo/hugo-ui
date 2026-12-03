import { useEffect, useState, type ReactNode } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { DayPicker, TZDate, getDefaultClassNames, type DateRange } from 'react-day-picker'
import { zhCN } from 'react-day-picker/locale'
import { CalendarDays, ChevronDown } from 'lucide-react'
import { Button } from './Button'
import { themeStyle, useThemeTokens } from './Theme'
import {
  calendarDay,
  datePresets,
  isRangeAllowed,
  rangeLabel,
  type CalendarRange,
} from './calendar'
export type { CalendarRange } from './calendar'

export interface DateRangePickerProps {
  value?: CalendarRange
  onChange: (range: CalendarRange) => void
  minDate?: string
  maxDate?: string
  timeZone?: string
  disabled?: boolean
  error?: string
  now?: Date
  label?: string
}
function zonedDate(value: string, timeZone: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new TZDate(year, month - 1, day, 12, 0, 0, timeZone)
}
function useCompactCalendar() {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return compact
}
const classNames = Object.fromEntries(
  Object.keys(getDefaultClassNames()).map((key) => [key, `hui-cal-${key}`]),
)

export function DateRangePanel({
  value,
  onChange,
  minDate,
  maxDate,
  timeZone = 'Asia/Shanghai',
  disabled,
  error,
  now = new Date(),
  onCancel,
}: DateRangePickerProps & { onCancel?: () => void }) {
  const today = calendarDay(now, timeZone)
  const initial = () =>
    value ? { from: zonedDate(value.from, timeZone), to: zonedDate(value.to, timeZone) } : undefined
  const [draft, setDraft] = useState<DateRange | undefined>(initial)
  const [month, setMonth] = useState(() => zonedDate(value?.from ?? today, timeZone))
  const compact = useCompactCalendar()
  useEffect(() => {
    setDraft(initial())
    setMonth(zonedDate(value?.from ?? today, timeZone))
  }, [value?.from, value?.to, timeZone])
  const range =
    draft?.from && draft?.to
      ? { from: calendarDay(draft.from, timeZone), to: calendarDay(draft.to, timeZone) }
      : undefined
  const valid = !!range && isRangeAllowed(range, minDate, maxDate)
  const matchers = [
    ...(minDate ? [{ before: zonedDate(minDate, timeZone) }] : []),
    ...(maxDate ? [{ after: zonedDate(maxDate, timeZone) }] : []),
  ]
  const presets = datePresets(today)
  return (
    <section
      className="hui-date-panel"
      aria-label="日期范围面板"
      aria-disabled={disabled || undefined}
    >
      <div className="hui-date-body">
        <nav className="hui-date-presets" aria-label="快捷日期范围">
          {presets.map(({ label, range: shortcut }) => (
            <button
              key={label}
              type="button"
              disabled={disabled || !isRangeAllowed(shortcut, minDate, maxDate)}
              aria-pressed={range?.from === shortcut.from && range?.to === shortcut.to}
              onClick={() => {
                setDraft({
                  from: zonedDate(shortcut.from, timeZone),
                  to: zonedDate(shortcut.to, timeZone),
                })
                setMonth(zonedDate(shortcut.from, timeZone))
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <DayPicker
          mode="range"
          locale={zhCN}
          timeZone={timeZone}
          today={zonedDate(today, timeZone)}
          weekStartsOn={0}
          numberOfMonths={compact ? 1 : 2}
          fixedWeeks
          month={month}
          onMonthChange={setMonth}
          selected={draft}
          onSelect={(next, selectedDay) => {
            if (disabled) return
            setDraft(draft?.from && draft.to ? { from: selectedDay, to: undefined } : next)
          }}
          disabled={disabled ? true : matchers}
          classNames={classNames}
          navLayout="around"
          formatters={{
            formatCaption: (date) =>
              new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', timeZone }).format(
                date,
              ),
          }}
        />
      </div>
      {error && (
        <p className="hui-field-error" role="alert">
          {error}
        </p>
      )}
      <footer className="hui-date-footer">
        <span className="hui-date-selection" aria-live="polite">
          {range
            ? rangeLabel(range)
            : draft?.from
              ? `${calendarDay(draft.from, timeZone).replaceAll('-', '.')} — 选择结束日期`
              : '选择开始与结束日期'}
        </span>
        <span className="hui-date-footer-actions">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              取消
            </Button>
          )}
          <Button
            variant="primary"
            disabled={disabled || !valid}
            onClick={() => {
              if (range && valid) onChange(range)
            }}
          >
            应用
          </Button>
        </span>
      </footer>
    </section>
  )
}

export function DateRangePicker(props: DateRangePickerProps & { prefix?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const tokens = useThemeTokens()
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          disabled={props.disabled}
          className="hui-date-trigger"
          aria-label={props.label ?? '选择日期范围'}
        >
          <CalendarDays size={16} aria-hidden="true" />
          {props.prefix}
          {rangeLabel(props.value)}
          <span className="hui-timezone">{props.timeZone ?? 'Asia/Shanghai'}</span>
          <ChevronDown size={13} aria-hidden="true" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="hui-scope hui-date-popover"
          style={themeStyle(tokens)}
          align="start"
          sideOffset={8}
          collisionPadding={12}
        >
          <DateRangePanel
            {...props}
            onChange={(range) => {
              props.onChange(range)
              setOpen(false)
            }}
            onCancel={() => setOpen(false)}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
