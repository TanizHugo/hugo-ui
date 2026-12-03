import { ActionBar, Button } from '@hugo-ui/react'
import { useState } from 'react'

export function ActionBarExample({ initialInvalid = false }: { initialInvalid?: boolean }) {
  const [start, setStart] = useState(2)
  const [end, setEnd] = useState(initialInvalid ? 1 : 8)
  const [message, setMessage] = useState('')
  const valid =
    Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end <= 12 && start < end
  return (
    <div className="action-example">
      <div className="abstract-preview" aria-label="示例预览区">
        <div className="preview-shape" />
        <span>预览区域 · 示例</span>
      </div>
      <ActionBar
        summary={`${valid ? (end - start).toFixed(3) : '—'} 秒`}
        primary={
          <Button
            variant="primary"
            disabled={!valid}
            onClick={() => setMessage('示例范围已确认，未调用视频服务')}
          >
            确认范围
          </Button>
        }
      >
        <label className="compact-field">
          开始（秒）
          <input
            aria-label="开始秒数"
            type="number"
            min="0"
            max="12"
            value={Number.isFinite(start) ? start : ''}
            onChange={(e) => {
              setStart(e.target.valueAsNumber)
              setMessage('')
            }}
          />
        </label>
        <label className="compact-field">
          结束（秒）
          <input
            aria-label="结束秒数"
            type="number"
            min="0"
            max="12"
            value={Number.isFinite(end) ? end : ''}
            onChange={(e) => {
              setEnd(e.target.valueAsNumber)
              setMessage('')
            }}
          />
        </label>
      </ActionBar>
      {!valid && (
        <p role="alert" className="example-error">
          范围须在0至12秒内，结束时间须晚于开始时间。
        </p>
      )}
      {message && (
        <p role="status" className="example-status">
          {message}
        </p>
      )}
    </div>
  )
}
