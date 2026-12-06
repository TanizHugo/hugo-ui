import { useEffect, useRef, useState, type ComponentType } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Box,
  CalendarDays,
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  Copy,
  Download,
  Layers2,
  LayoutPanelTop,
  Menu,
  MousePointer2,
  PanelBottom,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import {
  BackButton,
  Button,
  DateRangePanel,
  Dialog,
  ThemeProvider,
  defaultTokens,
  type CalendarRange,
  type DateCaseDesign,
  type DismissPolicy,
  type ThemeTokens,
} from '@hugo-ui/react'
import { components, buildReference, statusLabels, type ComponentRecord } from './reference'
import { readTokens, saveTokens, downloadJson } from './storage'
import { ButtonExample } from './examples/ButtonExample'
import { ActionBarExample } from './examples/ActionBarExample'
import { PanelExample } from './examples/PanelExample'
import { CaseStudio } from './cases/CaseStudio'
import { buildCaseReference } from './cases/reference'
import uiPackage from '../../../packages/react/package.json'

const demoNow = new Date('2026-12-03T04:00:00Z')
const sampleRange: CalendarRange = { from: '2026-12-01', to: '2026-12-03' }
const icons: Record<string, ComponentType<{ size?: number; className?: string }>> = {
  'date-range': CalendarDays,
  dialog: LayoutPanelTop,
  button: MousePointer2,
  'action-bar': PanelBottom,
  panel: Box,
}
type Page = string
type Tab = 'preview' | 'code' | 'rules'

function readPage(): Page {
  const id = window.location.hash.slice(1)
  return components.some((item) => item.id === id) || ['tokens', 'principles'].includes(id)
    ? id
    : 'date-range'
}
function usePage() {
  const [page, setPage] = useState(readPage)
  useEffect(() => {
    const update = () => setPage(readPage())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return [
    page,
    (id: string) => {
      window.location.hash = id
      setPage(id)
    },
  ] as const
}
export default function App() {
  const [page, navigate] = usePage()
  const [tokens, setTokens] = useState<ThemeTokens>(readTokens)
  const [tab, setTab] = useState<Tab>('preview')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [state, setState] = useState('默认')
  const [mobileNav, setMobileNav] = useState(false)
  const [message, setMessage] = useState('')
  const [copyFallback, setCopyFallback] = useState('')
  const [copyMode, setCopyMode] = useState<'reuse' | 'reference'>('reuse')
  const [caseSelection, setCaseSelection] = useState<{ design: DateCaseDesign; saved: boolean }>()
  const caseReference = caseSelection
    ? buildCaseReference(caseSelection.design, copyMode, caseSelection.saved)
    : ''
  const [designOptions, setDesignOptions] = useState<Record<string, string>>({})
  const messageTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const current = components.find((item) => item.id === page)
  const filtered = components.filter(
    (item) => item.name.includes(query.trim()) && (filter === 'all' || item.status === filter),
  )
  useEffect(() => {
    setState('默认')
    setTab('preview')
    setMobileNav(false)
    setDesignOptions({})
  }, [page])
  useEffect(() => () => clearTimeout(messageTimer.current), [])
  useEffect(() => {
    setDesignOptions({})
  }, [state])
  function notify(text: string) {
    clearTimeout(messageTimer.current)
    setMessage(text)
    messageTimer.current = setTimeout(() => setMessage(''), 3500)
  }
  function updateTokens(next: ThemeTokens) {
    setTokens(next)
    if (!saveTokens(next)) notify('浏览器未允许保存，外观调整仅在本次会话有效')
  }
  async function copy() {
    if (!current) return
    const text =
      current.id === 'date-range'
        ? caseReference
        : buildReference(current, copyMode, tokens, designOptions)
    try {
      await navigator.clipboard.writeText(text)
      notify('已复制组件引用，可粘贴给 AI')
    } catch {
      setCopyFallback(text)
    }
  }
  const title = current?.name ?? (page === 'tokens' ? '外观与密度' : '设计约定')
  return (
    <ThemeProvider tokens={tokens} className="gallery-shell">
      <header className="app-header">
        <button
          className="mobile-menu plain-icon"
          aria-label="展开组件导航"
          onClick={() => setMobileNav(!mobileNav)}
        >
          <Menu size={20} />
        </button>
        <a className="brand" href="#date-range">
          <span className="brand-mark">
            <Layers2 size={20} />
          </span>
          <strong>Hugo UI</strong>
          <span className="brand-divider" />
          <span className="brand-caption">个人组件库</span>
        </a>
        <div className="header-right">
          <span className="version-chip">v{uiPackage.version}</span>
          <a
            className="repo-link"
            href="https://github.com/Treasure-Secret-Base/hugo-ui"
            target="_blank"
            rel="noreferrer"
          >
            源码
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      {mobileNav && (
        <button
          className="nav-scrim"
          aria-label="收起组件导航"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside className={`sidebar ${mobileNav ? 'is-open' : ''}`}>
        <div className="library-label">
          组件工作室<span>{components.length}</span>
        </div>
        <label className="search-field">
          <Search size={15} />
          <input
            aria-label="搜索组件"
            placeholder="搜索组件"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="sidebar-filter" role="group" aria-label="组件认可状态">
          {[
            { id: 'all', label: '全部' },
            { id: 'approved', label: '已认可' },
            { id: 'experimental', label: '试验中' },
          ].map((item) => (
            <button
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <nav className="component-nav" aria-label="组件导航">
          {filtered.length ? (
            filtered.map((component, index) => {
              const Icon = icons[component.id]
              const groupStart = index === 0 || filtered[index - 1].category !== component.category
              return (
                <div key={component.id}>
                  {groupStart && <div className="nav-category">{component.category}</div>}
                  <a
                    href={`#${component.id}`}
                    className={page === component.id ? 'is-active' : ''}
                    aria-current={page === component.id ? 'page' : undefined}
                    onClick={() => navigate(component.id)}
                  >
                    <Icon size={17} />
                    <span>{component.name}</span>
                    <span className="experimental-dot" title="试验中" />
                  </a>
                </div>
              )
            })
          ) : (
            <div className="nav-empty">
              {filter === 'approved' ? '尚无已认可组件' : '没有匹配的组件'}
            </div>
          )}
        </nav>
        <div className="sidebar-secondary">
          <div className="nav-category">设计基础</div>
          <a
            href="#tokens"
            className={page === 'tokens' ? 'is-active' : ''}
            onClick={() => navigate('tokens')}
          >
            <Palette size={17} />
            外观与密度
          </a>
          <a
            href="#principles"
            className={page === 'principles' ? 'is-active' : ''}
            onClick={() => navigate('principles')}
          >
            <BookOpen size={17} />
            设计约定
          </a>
        </div>
        <div className="sidebar-footer">
          <span className="local-dot" />
          本地展示 · 无业务连接
        </div>
      </aside>
      <main className="workspace">
        <div className="breadcrumbs">
          <span>{current ? '组件' : '设计基础'}</span>
          <ChevronRight size={12} />
          <span>{current?.category ?? title}</span>
        </div>
        <div className="page-heading">
          <div>
            <div className="title-line">
              <h1>{title}</h1>
              {current && <span className="status-chip">{statusLabels[current.status]}</span>}
            </div>
            <p>
              {current?.description ??
                (page === 'tokens'
                  ? '在真实组件上试调，参数仅保存到本机浏览器。'
                  : '把已经明确的偏好，落实为可复用的布局与交互。')}
            </p>
          </div>
          {current && (
            <div className="copy-actions">
              <select
                aria-label="AI引用方式"
                value={copyMode}
                onChange={(event) => setCopyMode(event.target.value as 'reuse' | 'reference')}
              >
                <option value="reuse">直接复用</option>
                <option value="reference">参考设计</option>
              </select>
              <Button variant="primary" onClick={() => void copy()}>
                <Copy size={15} />
                复制给 AI
              </Button>
            </div>
          )}
        </div>
        {current ? (
          <>
            <div className="section-tabs" role="tablist" aria-label="组件内容">
              {(
                [
                  { id: 'preview', label: '交互预览', icon: Box },
                  { id: 'code', label: '接入示例', icon: Code2 },
                  { id: 'rules', label: '组件约定', icon: SlidersHorizontal },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  onClick={() => setTab(id)}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </div>
            <section
              role="tabpanel"
              id={`panel-${tab}`}
              aria-labelledby={`tab-${tab}`}
              className="tab-panel"
            >
              {tab === 'preview' ? (
                <div className="preview-frame">
                  <div className="preview-toolbar">
                    <span className="toolbar-label">预览</span>
                    <div className="state-tabs" role="group" aria-label="组件示例状态">
                      {current.states.map((item) => (
                        <button
                          key={item}
                          aria-pressed={state === item}
                          onClick={() => setState(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <span className="sample-label">示例数据</span>
                  </div>
                  <div className={`demo-stage demo-stage--${current.id}`}>
                    {current.id === 'date-range' && (
                      <CaseStudio state={state} onDesignChange={setCaseSelection} />
                    )}
                    {current.id === 'panel' && <PanelExample key={state} state={state} />}
                    {current.id === 'dialog' && <DialogDemo state={state} notify={notify} />}
                    {current.id === 'button' && <ButtonsDemo state={state} notify={notify} />}
                    {current.id === 'action-bar' && (
                      <ActionBarExample key={state} initialInvalid={state === '错误'} />
                    )}
                  </div>
                  <div className="preview-bottom">
                    <span>
                      <span className="status-dot" />
                      React · 桌面 / 手机
                    </span>
                    {current.id !== 'date-range' && (
                      <button onClick={() => navigate('tokens')}>
                        调整外观
                        <ArrowUpRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ) : tab === 'code' ? (
                <CodePanel component={current} />
              ) : (
                <RulesPanel component={current} />
              )}
            </section>
            <div className="component-meta">
              <span>
                {current.exportName}
                <span className="meta-separator">/</span>v{current.version}
              </span>
              <span>尚待体验认可，当前实现保持试验状态</span>
            </div>
            <details className="reference-details">
              <summary>
                <CircleHelp size={14} />
                AI 将获得哪些信息？
              </summary>
              <pre>
                {current.id === 'date-range'
                  ? caseReference
                  : buildReference(current, copyMode, tokens, designOptions)}
              </pre>
            </details>
          </>
        ) : page === 'tokens' ? (
          <TokensPage tokens={tokens} onChange={updateTokens} notify={notify} />
        ) : (
          <PrinciplesPage />
        )}
        <footer className="workspace-footer">
          <span>Hugo UI</span>
          <span>
            {components.length} 个组件 · v{uiPackage.version}
          </span>
        </footer>
      </main>
      {message && (
        <div className="toast" role="status">
          <Check size={16} />
          {message}
        </div>
      )}
      <Dialog
        open={!!copyFallback}
        onOpenChange={(open) => {
          if (!open) setCopyFallback('')
        }}
        title="复制组件引用"
        description="浏览器未允许自动复制，请选择以下内容后复制。"
        footer={
          <Button variant="primary" onClick={() => setCopyFallback('')}>
            完成
          </Button>
        }
      >
        <textarea
          className="copy-fallback"
          aria-label="组件引用内容"
          readOnly
          value={copyFallback}
          onFocus={(event) => event.currentTarget.select()}
        />
      </Dialog>
    </ThemeProvider>
  )
}

function DialogDemo({ state, notify }: { state: string; notify: (text: string) => void }) {
  const [policy, setPolicy] = useState<DismissPolicy>('explicit')
  const [open, setOpen] = useState(false)
  return (
    <div className="dialog-demo">
      <div className="dialog-miniature" aria-hidden="true">
        <div>
          <span />
          <X size={12} />
        </div>
        <section>
          <i />
          <i />
        </section>
        <footer>
          <b />
        </footer>
      </div>
      <div className="dialog-demo-controls">
        <label>
          关闭策略
          <select
            aria-label="关闭策略"
            value={policy}
            onChange={(event) => setPolicy(event.target.value as DismissPolicy)}
          >
            <option value="explicit">仅明确按钮</option>
            <option value="escape">按钮 + Esc</option>
            <option value="outside">按钮 + Esc + 空白处</option>
          </select>
        </label>
        <Button variant="primary" onClick={() => setOpen(true)}>
          打开弹窗
          <ArrowUpRight size={15} />
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="修改项目名称"
        dismissPolicy={policy}
        busy={state === '加载中'}
        footer={
          <>
            <Button disabled={state === '加载中'} onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              loading={state === '加载中'}
              onClick={() => {
                setOpen(false)
                notify('示例名称已确认，未写入业务系统')
              }}
            >
              确认
            </Button>
          </>
        }
      >
        <label className="example-field">
          项目名称
          <input defaultValue="我的组件示例" disabled={state === '加载中'} />
        </label>
        {state === '错误' && (
          <p role="alert" className="example-error">
            示例：名称已存在，请换一个名称。
          </p>
        )}
        {state === '加载中' && <p className="loading-demo-note">加载状态演示，3秒后结束。</p>}
      </Dialog>
      {open && state === '加载中' && (
        <LoadingEnd
          onDone={() => {
            setOpen(false)
            notify('加载状态演示已结束')
          }}
        />
      )}
    </div>
  )
}
function LoadingEnd({ onDone }: { onDone: () => void }) {
  const callback = useRef(onDone)
  callback.current = onDone
  useEffect(() => {
    const timer = setTimeout(() => callback.current(), 3000)
    return () => clearTimeout(timer)
  }, [])
  return null
}
function ButtonsDemo({ state, notify }: { state: string; notify: (text: string) => void }) {
  return (
    <div className="buttons-demo">
      <div className="example-layout">
        <header>
          <BackButton onClick={() => notify('这是返回操作示例')} />
          <span>示例编辑页</span>
        </header>
        <div className="example-layout-body">
          <div className="example-field">
            <span>名称</span>
            <input aria-label="示例名称" defaultValue="组件示例" disabled={state === '禁用'} />
          </div>
        </div>
        <footer>
          <Button disabled={state !== '默认'} onClick={() => notify('示例已取消')}>
            取消
          </Button>
          <Button
            variant="primary"
            loading={state === '加载中'}
            disabled={state === '禁用'}
            onClick={() => notify('示例已确认')}
          >
            确认
          </Button>
        </footer>
      </div>
      <div className="button-variants">
        <span>基础样式</span>
        <Button variant="primary">主要操作</Button>
        <Button>次要操作</Button>
        <Button variant="ghost">文字操作</Button>
        <Button variant="danger">删除</Button>
      </div>
    </div>
  )
}
function CodePanel({ component }: { component: ComponentRecord }) {
  const snippets: Record<string, string> = {
    panel: `import { Button, Panel, ThemeProvider } from '@hugo-ui/react'\nimport '@hugo-ui/react/styles.css'\n\n<ThemeProvider>\n  <Panel title="项目设置" onBack={goBack}\n    footerStatus={dirty ? '有未保存的修改' : '未修改'}\n    footer={<Button variant="primary" disabled={!dirty} onClick={save}>确认</Button>}>\n    <label>项目名称<input value={name} onChange={changeName} /></label>\n  </Panel>\n</ThemeProvider>`,
    'date-range': `import { DateRangeCase, parseDateCase } from '@hugo-ui/react'\nimport '@hugo-ui/react/styles.css'\nimport exportedCase from './my-date-case.json'\n\n// 从案例编辑器导出JSON，或使用“复制给 AI”的完整快照\nconst design = parseDateCase(exportedCase)\n;<DateRangeCase design={design} value={range} onChange={setRange} />`,
    dialog: `import { Button, Dialog, ThemeProvider } from '@hugo-ui/react'\nimport '@hugo-ui/react/styles.css'\n\n<ThemeProvider>\n  <Dialog open={open} onOpenChange={setOpen}\n    title="修改名称" dismissPolicy="explicit"\n    footer={<Button variant="primary" onClick={save}>确认</Button>}>\n    <label>名称<input value={name} onChange={changeName} /></label>\n  </Dialog>\n</ThemeProvider>`,
    button: `import { BackButton, Button } from '@hugo-ui/react'\n\n<BackButton onClick={goBack} />\n<Button variant="primary" loading={saving} onClick={save}>确认</Button>`,
    'action-bar': `import { ActionBar, Button } from '@hugo-ui/react'\n\n<ActionBar\n  summary="6.000 秒"\n  primary={<Button variant="primary" onClick={confirm}>确认范围</Button>}>\n  <label>开始（秒）<input value={start} onChange={changeStart} /></label>\n  <label>结束（秒）<input value={end} onChange={changeEnd} /></label>\n</ActionBar>`,
  }
  return (
    <div className="code-panel">
      <div className="code-heading">
        <Code2 size={16} />
        <span>{component.exportName}</span>
        <span>React 19 · TypeScript</span>
      </div>
      <pre>
        <code>{snippets[component.id]}</code>
      </pre>
      <div className="source-location">
        <span>完整示例</span>
        <code>{component.example}</code>
      </div>
      <p className="code-note">
        项目根目录运行 npm run pack:ui 生成本地安装包，接入步骤见 docs/ai-integration.md。
      </p>
    </div>
  )
}
function RulesPanel({ component }: { component: ComponentRecord }) {
  return (
    <div className="rules-panel">
      <h2>布局与交互</h2>
      {component.rules.map((rule) => (
        <div className="rule-line" key={rule}>
          <Check size={16} />
          <span>{rule}</span>
        </div>
      ))}
      <h2>实现选择 · 待体验确认</h2>
      {component.decisions.map((decision) => (
        <p key={decision}>{decision}</p>
      ))}
      <div className="spec-path">
        <BookOpen size={15} />
        <code>{component.spec}</code>
      </div>
    </div>
  )
}
function TokensPage({
  tokens,
  onChange,
  notify,
}: {
  tokens: ThemeTokens
  onChange: (tokens: ThemeTokens) => void
  notify: (text: string) => void
}) {
  return (
    <div className="tokens-layout">
      <section className="token-controls">
        <h2>公共样式</h2>
        <label className="token-field">
          <span>强调色</span>
          <span className="color-input">
            <input
              type="color"
              aria-label="强调色"
              value={tokens.accent}
              onChange={(event) => onChange({ ...tokens, accent: event.target.value })}
            />
            <code>{tokens.accent}</code>
          </span>
        </label>
        <div className="swatches">
          {['#d83d28', '#3368d8', '#22816b', '#7b4fd1'].map((color) => (
            <button
              key={color}
              aria-label={`强调色 ${color}`}
              aria-pressed={tokens.accent === color}
              style={{ background: color }}
              onClick={() => onChange({ ...tokens, accent: color })}
            >
              {tokens.accent === color && <Check size={13} />}
            </button>
          ))}
        </div>
        <label className="token-field">
          <span>
            圆角 <output>{tokens.radius}px</output>
          </span>
          <input
            aria-label="圆角"
            type="range"
            min="0"
            max="16"
            value={tokens.radius}
            onChange={(event) => onChange({ ...tokens, radius: Number(event.target.value) })}
          />
        </label>
        <label className="token-field">
          <span>控件密度</span>
          <select
            aria-label="控件密度"
            value={tokens.density}
            onChange={(event) =>
              onChange({ ...tokens, density: event.target.value as ThemeTokens['density'] })
            }
          >
            <option value="compact">紧凑 · 34px</option>
            <option value="comfortable">舒适 · 40px</option>
          </select>
        </label>
        <div className="token-actions">
          <Button
            onClick={() => {
              onChange(defaultTokens)
              notify('已恢复基础样式')
            }}
          >
            <RotateCcw size={14} />
            重置
          </Button>
          <Button
            variant="primary"
            onClick={() =>
              downloadJson('hugo-ui-tokens.json', {
                schemaVersion: 1,
                status: 'local-experiment',
                ...tokens,
              })
            }
          >
            <Download size={14} />
            导出参数
          </Button>
        </div>
        <p>试调不会修改源码或已认可版本。</p>
      </section>
      <section className="token-preview">
        <div className="token-preview-heading">
          组件联动预览<span>本机试验</span>
        </div>
        <ButtonExample />
        <div className="token-date">
          <DateRangePanel
            value={sampleRange}
            onChange={() => notify('样式预览：范围已确认')}
            now={demoNow}
            maxDate="2026-12-03"
          />
        </div>
      </section>
    </div>
  )
}
function PrinciplesPage() {
  return (
    <div className="principles-page">
      <section>
        <span className="principle-number">01</span>
        <div>
          <h2>主要对象优先</h2>
          <p>预览、编辑对象或核心操作获得主要空间。先取舍信息、归组控件，再调整容器和间距。</p>
        </div>
      </section>
      <section>
        <span className="principle-number">02</span>
        <div>
          <h2>熟练用户，紧凑工具</h2>
          <p>
            字段标签短而明确，常用操作集中。教程与重复说明不默认常驻，必要错误、状态与操作能力保留。
          </p>
        </div>
      </section>
      <section>
        <span className="principle-number">03</span>
        <div>
          <h2>位置与行为一致</h2>
          <p>
            返回流程在左上，弹窗关闭在右上，确认在底部右侧。遮罩和 Esc
            行为明确配置，不由页面临时猜测。
          </p>
        </div>
      </section>
      <section>
        <span className="principle-number">04</span>
        <div>
          <h2>先试验，再认可</h2>
          <p>
            新组件默认试验中。只有用户明确认可的版本才能登记为已认可；版本变化须重新核对，不能用本机试调覆盖来源。
          </p>
        </div>
      </section>
      <aside>
        <BookOpen size={16} />
        <span>规范真源：docs/design-principles.md · 组件清单：registry/components.json</span>
      </aside>
    </div>
  )
}
