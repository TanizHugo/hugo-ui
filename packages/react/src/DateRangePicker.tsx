import { useEffect, useState, type ReactNode } from 'react'
import * as Popover from '@radix-ui/react-popover'
import {
  DayPicker,
  TZDate,
  getDefaultClassNames,
  useDayPicker,
  type DateRange,
  type MonthCaptionProps,
} from 'react-day-picker'
import { zhCN } from 'react-day-picker/locale'
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'
import { Button } from './Button'
import { useThemePresentation } from './Theme'
import {
  calendarDay,
  datePresets,
  isRangeAllowed,
  rangeLabel,
  shiftMonth,
  type CalendarRange,
} from './calendar'
export type { CalendarRange } from './calendar'
export type DateApplyMode = 'confirm' | 'immediate'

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
  applyMode?: DateApplyMode
  numberOfMonths?: 1 | 2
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

function MonthControls({
  calendarMonth: _calendarMonth,
  displayIndex,
  children,
  ...props
}: MonthCaptionProps) {
  const { months, goToMonth, dayPickerProps } = useDayPicker()
  const timeZone = dayPickerProps.timeZone ?? 'Asia/Shanghai'
  const disabled = dayPickerProps.disabled === true
  const side = displayIndex === 0 ? '左侧' : '右侧'
  function move(delta: number) {
    goToMonth(zonedDate(shiftMonth(calendarDay(months[0].date, timeZone), delta), timeZone))
  }
  return (
    <div {...props}>
      <span className="hui-calendar-navigation">
        <button
          type="button"
          aria-label={`${side}日历上一年`}
          disabled={disabled}
          onClick={() => move(-12)}
        >
          <ChevronsLeft size={15} />
        </button>
        <button
          type="button"
          aria-label={`${side}日历上个月`}
          disabled={disabled}
          onClick={() => move(-1)}
        >
          <ChevronLeft size={15} />
        </button>
      </span>
      {children}
      <span className="hui-calendar-navigation">
        <button
          type="button"
          aria-label={`${side}日历下个月`}
          disabled={disabled}
          onClick={() => move(1)}
        >
          <ChevronRight size={15} />
        </button>
        <button
          type="button"
          aria-label={`${side}日历下一年`}
          disabled={disabled}
          onClick={() => move(12)}
        >
          <ChevronsRight size={15} />
        </button>
      </span>
    </div>
  )
}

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
  applyMode = 'confirm',
  numberOfMonths,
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
  function selectDraft(next: DateRange | undefined) {
    setDraft(next)
    if (applyMode === 'immediate' && !disabled && next?.from && next.to) {
      const selected = {
        from: calendarDay(next.from, timeZone),
        to: calendarDay(next.to, timeZone),
      }
      if (isRangeAllowed(selected, minDate, maxDate)) onChange(selected)
    }
  }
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
                selectDraft({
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
          numberOfMonths={numberOfMonths ?? (compact ? 1 : 2)}
          fixedWeeks
          month={month}
          onMonthChange={setMonth}
          selected={draft}
          onSelect={(next, selectedDay) => {
            if (disabled) return
            selectDraft(!draft?.from || draft.to ? { from: selectedDay, to: undefined } : next)
          }}
          disabled={disabled ? true : matchers}
          classNames={classNames}
          hideNavigation
          components={{ MonthCaption: MonthControls }}
          formatters={{
            formatCaption: (date) => {
              const day = calendarDay(date, timeZone)
              const names = [
                '一月',
                '二月',
                '三月',
                '四月',
                '五月',
                '六月',
                '七月',
                '八月',
                '九月',
                '十月',
                '十一月',
                '十二月',
              ]
              return `${names[Number(day.slice(5, 7)) - 1]}${day.slice(0, 4)}`
            },
          }}
        />
      </div>
      {error && (
        <p className="hui-field-error" role="alert">
          {error}
        </p>
      )}
      <footer
        className={`hui-date-footer${applyMode === 'immediate' ? ' hui-date-footer--immediate' : ''}`}
      >
        <span className="hui-date-selection" aria-live="polite">
          {range
            ? rangeLabel(range)
            : draft?.from
              ? `${calendarDay(draft.from, timeZone).replaceAll('-', '.')} — 选择结束日期`
              : '选择开始与结束日期'}
        </span>
        <span className="hui-date-footer-actions">
          {onCancel && applyMode === 'confirm' && (
            <Button variant="ghost" onClick={onCancel}>
              取消
            </Button>
          )}
          {applyMode === 'confirm' && (
            <Button
              variant="primary"
              disabled={disabled || !valid}
              onClick={() => {
                if (range && valid) onChange(range)
              }}
            >
              应用
            </Button>
          )}
        </span>
      </footer>
    </section>
  )
}

export function DateRangePicker(props: DateRangePickerProps & { prefix?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const theme = useThemePresentation()
  const zone = props.timeZone ?? 'Asia/Shanghai'
  const now = props.now ?? new Date()
  const shortcut = datePresets(calendarDay(now, zone)).find(
    ({ range }) => range.from === props.value?.from && range.to === props.value?.to,
  )
  const zoneLabel =
    new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' })
      .formatToParts(now)
      .find((part) => part.type === 'timeZoneName')?.value ?? zone
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          disabled={props.disabled}
          className="hui-date-trigger"
          aria-label={props.label ?? '选择日期范围'}
          title={rangeLabel(props.value)}
        >
          <CalendarDays size={16} aria-hidden="true" />
          {props.prefix}
          <span className="hui-date-value">{shortcut?.label ?? rangeLabel(props.value)}</span>
          <span className="hui-timezone" title={zone}>
            {zoneLabel}
          </span>
          <ChevronDown size={13} aria-hidden="true" />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className={`hui-scope hui-date-popover ${theme.className}`}
          data-hugo-theme={theme.themeId}
          style={theme.style}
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
