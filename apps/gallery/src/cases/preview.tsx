import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  DateRangeCase,
  parseDateCase,
  casePalette,
  type CalendarRange,
  type DateCaseDesign,
} from '@hugo-ui/react'
import { builtInCases } from './repository'
import '@hugo-ui/react/styles.css'
import './preview.css'

const channel = 'hugo-ui-case-v1'
const allowedStates = ['默认', '空数据', '禁用', '错误']
type Input = { design: DateCaseDesign; state: string; view: 'panel' | 'trigger'; ticket: number }
function send(value: Record<string, unknown>) {
  if (window.parent !== window)
    window.parent.postMessage({ channel, ...value }, window.location.origin)
}

function Preview() {
  const [input, setInput] = useState<Input>({
    design: builtInCases[0],
    state: '默认',
    view: 'panel',
    ticket: 0,
  })
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== window.parent ||
        event.data?.channel !== channel ||
        event.data.type !== 'render'
      )
        return
      try {
        const design = parseDateCase(event.data.design)
        if (
          !allowedStates.includes(event.data.state) ||
          !['panel', 'trigger'].includes(event.data.view) ||
          !Number.isSafeInteger(event.data.ticket)
        )
          return
        setInput({
          design,
          state: event.data.state,
          view: event.data.view,
          ticket: event.data.ticket,
        })
      } catch {
        send({ type: 'error', message: '案例参数校验未通过，预览未执行。' })
      }
    }
    window.addEventListener('message', receive)
    send({ type: 'ready' })
    return () => window.removeEventListener('message', receive)
  }, [])
  useLayoutEffect(() => {
    document.body.style.backgroundColor = casePalette(input.design.appearance.tone).canvas
    document.documentElement.style.colorScheme = input.design.appearance.tone
  }, [input.design.appearance.tone])
  useEffect(() => {
    const element = content.current
    if (!element) return
    const report = () =>
      send({ type: 'height', height: Math.ceil(element.getBoundingClientRect().height) })
    const observer = new ResizeObserver(report)
    observer.observe(element)
    report()
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    send({ type: 'rendered', ticket: input.ticket, caseId: input.design.id })
  }, [input])
  return (
    <div ref={content} className={`case-preview-document case-preview-document--${input.view}`}>
      <CaseContent key={`${input.design.id}:${input.state}`} {...input} />
    </div>
  )
}
function CaseContent({ design, state, view }: Input) {
  const [range, setRange] = useState<CalendarRange | undefined>(
    state === '空数据' ? undefined : { from: '2026-12-01', to: '2026-12-03' },
  )
  useEffect(() => {
    send({ type: 'selection', caseId: design.id, range })
  }, [range, design.id])
  return (
    <DateRangeCase
      design={design}
      value={range}
      onChange={setRange}
      view={view}
      now={new Date('2026-12-03T04:00:00Z')}
      maxDate="2026-12-03"
      disabled={state === '禁用'}
      error={state === '错误' ? '示例：日期范围不可用，请重新选择。' : undefined}
    />
  )
}
createRoot(document.getElementById('root')!).render(<Preview />)
