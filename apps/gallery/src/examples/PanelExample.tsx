import { useId, useState } from 'react'
import { Button, DateRangePicker, Panel, type CalendarRange } from '@hugo-ui/react'
import { RotateCcw, FolderOpen } from 'lucide-react'

const original = { name: '我的组件库', range: { from: '2026-12-01', to: '2026-12-03' }, notes: '' }
type Draft = { name: string; range: CalendarRange; notes: string }

export function PanelExample({ state = '默认' }: { state?: string }) {
  const nameId = useId()
  const errorId = useId()
  const [open, setOpen] = useState(true)
  const [hasContent, setHasContent] = useState(state !== '空数据')
  const [saved, setSaved] = useState<Draft>(original)
  const [draft, setDraft] = useState<Draft>(state === '错误' ? { ...original, name: '' } : original)
  const [message, setMessage] = useState('')
  const busy = state === '加载中'
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const nameError = !draft.name.trim()
    ? '请输入项目名称'
    : draft.name.trim().length > 40
      ? '项目名称不超过40字'
      : ''
  const reset = () => {
    setDraft(saved)
    setMessage('')
  }
  if (!open)
    return (
      <div className="panel-example-entrance">
        <FolderOpen size={26} />
        <Button onClick={() => setOpen(true)}>打开内容面板</Button>
      </div>
    )
  return (
    <Panel
      title="项目设置"
      className="panel-example"
      busy={busy}
      onBack={() => setOpen(false)}
      headerActions={
        <Button
          variant="ghost"
          aria-label="重置面板设置"
          disabled={busy || !hasContent || !dirty}
          onClick={reset}
        >
          <RotateCcw size={14} />
          重置
        </Button>
      }
      footerStatus={
        busy
          ? '正在加载…'
          : message || (dirty ? '有未保存的修改' : hasContent ? '未修改' : '暂无内容')
      }
      footer={
        hasContent && (
          <>
            <Button onClick={reset} disabled={busy || !dirty}>
              取消
            </Button>
            <Button
              variant="primary"
              loading={busy}
              disabled={!!nameError || !dirty}
              onClick={() => {
                const next = { ...draft, name: draft.name.trim() }
                setSaved(next)
                setDraft(next)
                setMessage('示例已保存')
              }}
            >
              确认
            </Button>
          </>
        )
      }
    >
      {busy ? (
        <div className="panel-example-skeleton" aria-label="面板加载中">
          <span />
          <span />
          <span />
          <span />
        </div>
      ) : !hasContent ? (
        <div className="panel-example-empty">
          <FolderOpen size={30} />
          <p>暂无项目设置</p>
          <Button
            onClick={() => {
              setHasContent(true)
              setDraft(original)
              setSaved(original)
            }}
          >
            添加示例内容
          </Button>
        </div>
      ) : (
        <div className="panel-example-form">
          <div className="panel-example-fields">
            <div className="example-field">
              <label htmlFor={nameId}>项目名称</label>
              <input
                id={nameId}
                value={draft.name}
                aria-invalid={!!nameError}
                aria-describedby={nameError ? errorId : undefined}
                onChange={(event) => {
                  setDraft({ ...draft, name: event.target.value })
                  setMessage('')
                }}
              />
              {nameError && (
                <span id={errorId} role="alert" className="example-error">
                  {nameError}
                </span>
              )}
            </div>
            <div className="example-field">
              <span>时间范围</span>
              <DateRangePicker
                label="面板时间范围"
                value={draft.range}
                onChange={(range) => {
                  setDraft({ ...draft, range })
                  setMessage('')
                }}
                now={new Date('2026-12-03T04:00:00Z')}
                maxDate="2026-12-03"
              />
            </div>
          </div>
          <label className="example-field">
            项目备注
            <textarea
              placeholder="填写备注（可选）"
              value={draft.notes}
              onChange={(event) => {
                setDraft({ ...draft, notes: event.target.value })
                setMessage('')
              }}
            />
          </label>
        </div>
      )}
    </Panel>
  )
}
