import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { CalendarDays } from 'lucide-react'
import { DateRangePanel, DateRangePicker, type DateRangePickerProps } from './DateRangePicker'
import { ThemeProvider } from './Theme'
import { caseFonts, casePalette, accentText, type DateCaseDesign } from './case-design'

export interface DateRangeCaseProps extends Omit<
  DateRangePickerProps,
  'applyMode' | 'numberOfMonths'
> {
  design: DateCaseDesign
  view?: 'panel' | 'trigger'
}

export function DateRangeCase({ design, view = 'panel', ...props }: DateRangeCaseProps) {
  const measure = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  useEffect(() => {
    const element = measure.current
    if (!element) return
    const update = () => setWidth(element.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const a = design.appearance
  const palette = casePalette(a.tone)
  const compactLayout = design.layout === 'top' || width < 340
  const sidebar = !compactLayout ? (width < 440 ? 82 : 106) : 0
  const requested = 14 * a.daySize + sidebar + a.spacing * 3 + 24
  const months = width >= requested ? 2 : 1
  const actualDay = Math.max(
    24,
    Math.min(a.daySize, Math.floor((width - sidebar - a.spacing * 2 - 16) / (months * 7))),
  )
  const style = {
    '--case-font': caseFonts[a.font].stack,
    '--case-font-size': `${a.fontSize}px`,
    '--case-font-weight': a.fontWeight,
    '--case-radius': `${a.radius}px`,
    '--case-day-radius': `${a.dayRadius}px`,
    '--case-spacing': `${a.spacing}px`,
    '--case-day-size': `${actualDay}px`,
    '--case-sidebar': `${sidebar || 106}px`,
    '--case-accent-ink': accentText(a.accent),
    '--case-surface': palette.surface,
    '--case-ink': palette.ink,
    '--case-muted': palette.muted,
    '--case-line': palette.line,
    '--case-hover': palette.hover,
    '--case-disabled': palette.disabled,
    '--case-error': a.tone === 'dark' ? '#ff9c91' : '#b24032',
    '--case-shadow':
      a.shadow === 'none'
        ? 'none'
        : a.shadow === 'soft'
          ? '0 10px 35px #27314612'
          : '0 16px 44px #00000040',
    colorScheme: a.tone,
  } as CSSProperties
  const themeClass = `hui-case-scope hui-case-layout-${compactLayout ? 'top' : 'side'}`
  const tokens = { accent: a.accent, radius: a.radius, density: 'compact' as const }
  return (
    <div ref={measure} className="hui-date-case" data-case-id={design.id}>
      <ThemeProvider
        className={themeClass}
        portalClassName={themeClass}
        tokens={tokens}
        style={style}
      >
        {view === 'panel' ? (
          <div className="hui-date-case-card">
            <header className="hui-date-case-heading">
              <CalendarDays size={15} />
              <span>日期范围</span>
              <span>北京时间 · GMT+8</span>
            </header>
            <DateRangePanel
              {...props}
              applyMode={design.interaction.applyMode}
              numberOfMonths={months}
            />
          </div>
        ) : (
          <DateRangePicker
            {...props}
            applyMode={design.interaction.applyMode}
            numberOfMonths={months}
          />
        )}
      </ThemeProvider>
    </div>
  )
}
