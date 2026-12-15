import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Download, Upload, Save, RotateCcw, Check, SlidersHorizontal } from 'lucide-react'
import {
  Button,
  Dialog,
  caseFonts,
  casePalette,
  parseDateCase,
  type DateCaseDesign,
  type CalendarRange,
} from '@hugo-ui/react'
import {
  builtInCases,
  readCaseLibrary,
  readCaseDrafts,
  writeCaseDrafts,
  writeCaseLibrary,
  decodeCaseFile,
} from './repository'
import { downloadJson } from '../storage'
import './studio.css'

const channel = 'hugo-ui-case-v1'
function loadLibrary() {
  try {
    return readCaseLibrary(localStorage)
  } catch {
    return { items: [], error: '浏览器未允许读取本机案例，可继续试调并导出JSON。' }
  }
}
function loadDrafts() {
  try {
    return readCaseDrafts(localStorage)
  } catch {
    return {}
  }
}
function loadActive() {
  try {
    return localStorage.getItem('hugo-ui:case-active:v1') ?? builtInCases[0].id
  } catch {
    return builtInCases[0].id
  }
}

export function CaseStudio({
  state,
  onDesignChange,
}: {
  state: string
  onDesignChange: (selection: { design: DateCaseDesign; saved: boolean }) => void
}) {
  const [library, setLibrary] = useState(loadLibrary)
  const [selected, setSelected] = useState(loadActive)
  const [drafts, setDrafts] = useState<Record<string, DateCaseDesign>>(loadDrafts)
  const [view, setView] = useState<'panel' | 'trigger'>('panel')
  const [viewport, setViewport] = useState('auto')
  const [range, setRange] = useState<CalendarRange | undefined>({
    from: '2026-12-01',
    to: '2026-12-03',
  })
  const [frameHeight, setFrameHeight] = useState(440)
  const [frameReady, setFrameReady] = useState(false)
  const [error, setError] = useState(library.error)
  const [message, setMessage] = useState('')
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [saveError, setSaveError] = useState('')
  const iframe = useRef<HTMLIFrameElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const ticket = useRef(0)
  const cases = [...builtInCases, ...library.items]
  const baseline = cases.find((item) => item.id === selected) ?? builtInCases[0]
  const design = drafts[baseline.id] ?? baseline
  const dirty = JSON.stringify(design) !== JSON.stringify(baseline)
  const saved = library.items.some((item) => item.id === baseline.id) && !dirty
  const payload = useRef({ design, state, view })
  payload.current = { design, state, view }
  function renderFrame() {
    ticket.current += 1
    iframe.current?.contentWindow?.postMessage(
      { channel, type: 'render', ticket: ticket.current, ...payload.current },
      window.location.origin,
    )
  }
  useEffect(() => {
    function receive(event: MessageEvent) {
      if (
        event.origin !== window.location.origin ||
        event.source !== iframe.current?.contentWindow ||
        event.data?.channel !== channel
      )
        return
      const data = event.data
      if (data.type === 'ready') renderFrame()
      if (data.type === 'rendered' && data.ticket === ticket.current) setFrameReady(true)
      if (data.type === 'height' && Number.isFinite(data.height))
        setFrameHeight(Math.max(220, Math.min(850, data.height)))
      if (data.type === 'error' && typeof data.message === 'string') setError(data.message)
      if (data.type === 'selection' && data.caseId === payload.current.design.id) {
        const value = data.range
        if (!value || (typeof value.from === 'string' && typeof value.to === 'string'))
          setRange(value)
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])
  useEffect(() => {
    renderFrame()
  }, [design, state, view])
  useEffect(() => {
    onDesignChange({ design, saved })
  }, [design, saved, onDesignChange])
  useEffect(() => {
    try {
      if (!writeCaseDrafts(drafts, localStorage)) setError('草稿暂未写入浏览器，可导出JSON保留。')
    } catch {
      setError('草稿暂未写入浏览器，可导出JSON保留。')
    }
  }, [drafts])
  function select(id: string) {
    setSelected(id)
    setMessage('')
    try {
      localStorage.setItem('hugo-ui:case-active:v1', id)
    } catch {
      /* 会话中仍可使用 */
    }
  }
  function change(next: DateCaseDesign) {
    try {
      const checked = parseDateCase(next)
      setDrafts((previous) => ({ ...previous, [baseline.id]: checked }))
      setMessage('')
    } catch (cause) {
      setError((cause as Error).message)
    }
  }
  function appearance<K extends keyof DateCaseDesign['appearance']>(
    key: K,
    value: DateCaseDesign['appearance'][K],
  ) {
    change({ ...design, appearance: { ...design.appearance, [key]: value } })
  }
  function save() {
    const name = saveName.trim()
    if (!name || name.length > 50) {
      setSaveError('请输入1至50字的案例名称')
      return
    }
    if (cases.some((item) => item.name === name)) {
      setSaveError('名称已存在，请给新案例换一个名称')
      return
    }
    try {
      const next = parseDateCase({
        ...design,
        id: `case-${crypto.randomUUID()}`,
        name,
        sourceId: baseline.id,
        revision: design.revision + 1,
      })
      const items = [...library.items, next]
      writeCaseLibrary(items, localStorage)
      setLibrary({ items, error: '' })
      setSaveOpen(false)
      select(next.id)
      setMessage('已另存到本机浏览器，未写入源码仓库')
    } catch (cause) {
      setSaveError((cause as Error).message)
    }
  }
  async function importFile(file: File | undefined) {
    if (!file) return
    try {
      if (file.size > 128 * 1024) throw new Error('案例文件不能超过128KB')
      const imported = decodeCaseFile(await file.text())
      let name = imported.name
      let suffix = 1
      while (cases.some((item) => item.name === name))
        name = `${imported.name.slice(0, 40)}（导入${suffix++}）`
      const next = parseDateCase({ ...imported, id: `case-${crypto.randomUUID()}`, name })
      const items = [...library.items, next]
      writeCaseLibrary(items, localStorage)
      setLibrary({ items, error: '' })
      select(next.id)
      setError('')
      setMessage('已导入为新的本机案例，原案例未覆盖')
    } catch (cause) {
      setError((cause as Error).message)
    }
  }
  const a = design.appearance
  return (
    <div className="case-studio">
      <div className="case-presets" role="group" aria-label="独立风格案例">
        {builtInCases.map((item) => {
          const palette = casePalette(item.appearance.tone)
          return (
            <button
              key={item.id}
              type="button"
              className="case-preset"
              aria-label={item.name}
              aria-pressed={baseline.id === item.id}
              onClick={() => select(item.id)}
            >
              <span
                className="case-preset-swatch"
                style={
                  {
                    '--preset-surface': palette.surface,
                    '--preset-ink': palette.ink,
                    '--preset-accent': item.appearance.accent,
                    '--preset-radius': `${item.appearance.radius}px`,
                    fontFamily: caseFonts[item.appearance.font].stack,
                  } as CSSProperties
                }
              >
                <span>日期范围</span>
                <span className="case-preset-days">
                  <b>1</b>
                  <i>2</i>
                  <b>3</b>
                </span>
              </span>
              <span className="case-preset-label">
                {item.name}
                {baseline.id === item.id && <Check size={13} />}
              </span>
            </button>
          )
        })}
      </div>
      <div className="case-actions">
        <div className="case-current">
          <strong>{design.name}</strong>
          <span>{dirty ? '未另存的微调' : saved ? '本机案例' : '内置起点'}</span>
        </div>
        <div className="case-action-buttons">
          <Button
            variant="ghost"
            disabled={!dirty}
            aria-label="还原当前案例"
            onClick={() => {
              setDrafts((previous) => {
                const next = { ...previous }
                delete next[baseline.id]
                return next
              })
              setError('')
              setMessage('已还原到所选案例')
            }}
          >
            <RotateCcw size={14} />
            还原
          </Button>
          <Button onClick={() => upload.current?.click()}>
            <Upload size={14} />
            导入
          </Button>
          <Button onClick={() => downloadJson(`${design.id}-r${design.revision}.json`, design)}>
            <Download size={14} />
            导出
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setSaveName(`${design.name.slice(0, 44)}副本`)
              setSaveError('')
              setSaveOpen(true)
            }}
          >
            <Save size={14} />
            另存为案例
          </Button>
          <input
            ref={upload}
            type="file"
            accept=".json,application/json"
            aria-label="导入案例文件"
            className="case-file-input"
            onChange={(event) => {
              void importFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>
      </div>
      {library.items.length > 0 && (
        <label className="case-library-picker">
          本机案例
          <select
            aria-label="选择本机案例"
            value={library.items.some((item) => item.id === selected) ? selected : ''}
            onChange={(event) => select(event.target.value)}
          >
            <option value="" disabled>
              选择已另存的案例
            </option>
            {library.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · r{item.revision}
              </option>
            ))}
          </select>
          <span>只保存在此浏览器</span>
        </label>
      )}
      {(error || message) && (
        <p role={error ? 'alert' : 'status'} className={`case-notice ${error ? 'is-error' : ''}`}>
          {error || message}
        </p>
      )}
      <div className="case-workbench">
        <div className="case-preview-pane">
          <div className="case-preview-tools">
            <div className="case-view-buttons">
              <button aria-pressed={view === 'panel'} onClick={() => setView('panel')}>
                展开面板
              </button>
              <button aria-pressed={view === 'trigger'} onClick={() => setView('trigger')}>
                筛选入口
              </button>
            </div>
            <select
              aria-label="案例预览尺寸"
              value={viewport}
              onChange={(event) => setViewport(event.target.value)}
            >
              <option value="auto">自适应</option>
              <option value="desktop">桌面 820</option>
              <option value="mobile">手机 390</option>
            </select>
          </div>
          <div className="case-preview-scroll">
            <div
              className="case-frame-width"
              style={{
                width: viewport === 'desktop' ? 820 : viewport === 'mobile' ? 390 : '100%',
                maxWidth: viewport === 'auto' ? '100%' : undefined,
              }}
            >
              <iframe
                ref={iframe}
                title="日期案例独立预览"
                src={`${import.meta.env.BASE_URL}case-preview.html`}
                onLoad={renderFrame}
                style={{ height: frameHeight }}
              />
            </div>
          </div>
          <div className="case-preview-status">
            <span>{frameReady ? '独立文档预览' : '正在载入案例…'}</span>
            <div className="applied-value">
              <span>已应用</span>
              <output>{range ? `${range.from} — ${range.to}` : '未选择'}</output>
            </div>
          </div>
        </div>
        <aside className="case-inspector" aria-label="当前案例设计参数">
          <div className="case-inspector-heading">
            <SlidersHorizontal size={14} />
            仅调整当前案例
          </div>
          <details open>
            <summary>字体</summary>
            <label>
              字体
              <select
                aria-label="案例字体"
                value={a.font}
                onChange={(event) => appearance('font', event.target.value as typeof a.font)}
              >
                {Object.entries(caseFonts).map(([key, font]) => (
                  <option key={key} value={key}>
                    {font.label}
                  </option>
                ))}
              </select>
            </label>
            <Range
              label="字号"
              value={a.fontSize}
              min={11}
              max={18}
              onChange={(value) => appearance('fontSize', value)}
            />
            <label>
              字重
              <select
                aria-label="案例字重"
                value={a.fontWeight}
                onChange={(event) =>
                  appearance('fontWeight', Number(event.target.value) as 400 | 500 | 600)
                }
              >
                <option value="400">常规 400</option>
                <option value="500">中等 500</option>
                <option value="600">加重 600</option>
              </select>
            </label>
          </details>
          <details open>
            <summary>形状与间距</summary>
            <Range
              label="面板圆角"
              value={a.radius}
              min={0}
              max={24}
              onChange={(value) => appearance('radius', value)}
            />
            <Range
              label="日期圆角"
              value={a.dayRadius}
              min={0}
              max={16}
              onChange={(value) => appearance('dayRadius', value)}
            />
            <Range
              label="日期格尺寸"
              value={a.daySize}
              min={28}
              max={44}
              onChange={(value) => appearance('daySize', value)}
            />
            <Range
              label="内容间距"
              value={a.spacing}
              min={6}
              max={24}
              onChange={(value) => appearance('spacing', value)}
            />
          </details>
          <details open>
            <summary>颜色与布局</summary>
            <label className="case-color-label">
              强调色
              <span>
                <input
                  aria-label="案例强调色"
                  type="color"
                  value={a.accent}
                  onChange={(event) => appearance('accent', event.target.value)}
                />
                <code>{a.accent}</code>
              </span>
            </label>
            <label>
              明暗
              <select
                aria-label="案例明暗"
                value={a.tone}
                onChange={(event) => appearance('tone', event.target.value as typeof a.tone)}
              >
                <option value="light">浅色</option>
                <option value="dark">深色</option>
              </select>
            </label>
            <label>
              阴影
              <select
                aria-label="案例阴影"
                value={a.shadow}
                onChange={(event) => appearance('shadow', event.target.value as typeof a.shadow)}
              >
                <option value="none">无阴影</option>
                <option value="soft">柔和</option>
                <option value="floating">悬浮</option>
              </select>
            </label>
            <label>
              快捷范围
              <select
                aria-label="案例快捷范围布局"
                value={design.layout}
                onChange={(event) =>
                  change({ ...design, layout: event.target.value as typeof design.layout })
                }
              >
                <option value="side">左侧</option>
                <option value="top">顶部</option>
              </select>
            </label>
            <label>
              应用方式
              <select
                aria-label="日期应用方式"
                value={design.interaction.applyMode}
                onChange={(event) =>
                  change({
                    ...design,
                    interaction: { applyMode: event.target.value as 'confirm' | 'immediate' },
                  })
                }
              >
                <option value="confirm">点击应用</option>
                <option value="immediate">选完即生效</option>
              </select>
            </label>
          </details>
          <details className="case-font-note">
            <summary>字体与保存说明</summary>
            <p>
              字体使用本机字体栈，缺失时会回退，未附带字体文件。另存仅写浏览器；导出JSON可跨机器保存，源码仓库不会自动改变。
            </p>
          </details>
        </aside>
      </div>
      <Dialog
        open={saveOpen}
        onOpenChange={setSaveOpen}
        title="另存为设计案例"
        footer={
          <>
            <Button onClick={() => setSaveOpen(false)}>取消</Button>
            <Button variant="primary" onClick={save}>
              保存到本机
            </Button>
          </>
        }
      >
        <label className="example-field">
          案例名称
          <input
            aria-label="案例名称"
            maxLength={50}
            value={saveName}
            onChange={(event) => {
              setSaveName(event.target.value)
              setSaveError('')
            }}
          />
        </label>
        {saveError && (
          <p role="alert" className="example-error">
            {saveError}
          </p>
        )}
        <p className="case-save-note">保存完整参数快照，内置案例和原案例都不会覆盖。</p>
      </Dialog>
    </div>
  )
}
function Range({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <label className="case-range">
      <span>
        {label}
        <output>{value}px</output>
      </span>
      <input
        aria-label={`案例${label}`}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  )
}
