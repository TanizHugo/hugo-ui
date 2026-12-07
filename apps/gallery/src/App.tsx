import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Ban,
  BookOpen,
  Box,
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  Copy,
  Download,
  LayoutDashboard,
  Layers2,
  Menu,
  Palette,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import {
  Button,
  DateRangePanel,
  DesignCaseScope,
  Dialog,
  ThemeProvider,
  buildAllThemesCss,
  buildSingleThemeCss,
  defaultThemeId,
  defaultTokens,
  getThemePack,
  themePacks,
  type CalendarRange,
  type ComponentStyleOverride,
  type DateCaseDesign,
  type ThemeId,
  type ThemeTokens,
} from '@hugo-ui/react'
import {
  buildReference,
  components,
  constitutionRedLines,
  statusLabels,
  type ComponentRecord,
  type CopyMode,
} from './reference'
import {
  downloadJson,
  downloadText,
  readThemeId,
  readTokens,
  saveThemeId,
  saveTokens,
} from './storage'
import { ButtonExample } from './examples/ButtonExample'
import { CaseStudio } from './cases/CaseStudio'
import { buildCaseReference } from './cases/reference'
import { componentDemoRegistry, resolveComponentIcon } from './registry/componentDemos'
import { GenericComponentStudio } from './components/GenericComponentStudio'
import { WorkbenchShowcase } from './pages/WorkbenchShowcase'
import uiPackage from '../../../packages/react/package.json'

const demoNow = new Date('2026-12-03T04:00:00Z')
const sampleRange: CalendarRange = { from: '2026-12-01', to: '2026-12-03' }
const specialPages = ['workbench', 'tokens', 'principles'] as const

type Page = string
type Tab = 'preview' | 'code' | 'rules'

function readPage(): Page {
  const id = window.location.hash.slice(1)
  return components.some((item) => item.id === id) ||
    (specialPages as readonly string[]).includes(id)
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
  const [themeId, setThemeId] = useState<ThemeId>(readThemeId)
  const [tokens, setTokens] = useState<ThemeTokens>(readTokens)
  const [tab, setTab] = useState<Tab>('preview')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [state, setState] = useState('默认')
  const [mobileNav, setMobileNav] = useState(false)
  const [message, setMessage] = useState('')
  const [copyFallback, setCopyFallback] = useState('')
  const [copyMode, setCopyMode] = useState<CopyMode>('reuse')
  const [caseSelection, setCaseSelection] = useState<{ design: DateCaseDesign; saved: boolean }>()
  const [studioOverride, setStudioOverride] = useState<
    ComponentStyleOverride & { theme?: ThemeId }
  >({})
  const messageTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const current = components.find((item) => item.id === page)
  const filtered = components.filter(
    (item) => item.name.includes(query.trim()) && (filter === 'all' || item.status === filter),
  )

  const caseReference = caseSelection
    ? buildCaseReference(caseSelection.design, copyMode, caseSelection.saved)
    : ''

  useEffect(() => {
    setState('默认')
    setTab('preview')
    setMobileNav(false)
    setStudioOverride({})
  }, [page])

  useEffect(() => () => clearTimeout(messageTimer.current), [])

  function notify(text: string) {
    clearTimeout(messageTimer.current)
    setMessage(text)
    messageTimer.current = setTimeout(() => setMessage(''), 3500)
  }

  function updateTokens(next: ThemeTokens) {
    setTokens(next)
    if (!saveTokens(next)) notify('浏览器未允许保存，外观调整仅在本次会话有效')
  }

  function selectGlobalTheme(next: ThemeId) {
    const pack = getThemePack(next)
    setThemeId(next)
    saveThemeId(next)
    const nextTokens: ThemeTokens = {
      accent: pack.palette.accent,
      radius: pack.geometry.radius,
      density: pack.geometry.density,
    }
    setTokens(nextTokens)
    saveTokens(nextTokens)
    notify(`已切换全局风格：${pack.name}`)
  }

  const effectiveThemeForCurrent = studioOverride.theme ?? themeId
  const currentReference = current
    ? current.id === 'date-range' && copyMode !== 'page-style'
      ? caseReference
      : buildReference(current, copyMode, tokens, {}, effectiveThemeForCurrent, studioOverride)
    : ''

  async function copy() {
    if (!current || !currentReference) return
    try {
      await navigator.clipboard.writeText(currentReference)
      notify('已复制组件引用，可粘贴给 AI')
    } catch {
      setCopyFallback(currentReference)
    }
  }

  const title =
    current?.name ??
    (page === 'workbench' ? '整页样板间' : page === 'tokens' ? '外观与密度' : '设计宪法与约定')

  const subtitle =
    current?.description ??
    (page === 'workbench'
      ? '一键切换 6 套个人风格，直观检验整页层次、按钮语义、无套娃画布与标准分页。'
      : page === 'tokens'
        ? '切换 6 套全局风格包或微调公共参数，支持导出纯 CSS 皮肤供 React / Vue 共享。'
        : '把面向熟练用户的效率偏好与防跑偏红线，沉淀为 AI 必读的设计宪法。')

  const DemoComponent = current ? componentDemoRegistry[current.id] : undefined

  return (
    <ThemeProvider theme="compact-tool" tokens={tokens} className="gallery-shell">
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
          <span className="brand-caption">个人组件与风格体系</span>
        </a>
        <div className="header-right">
          <label className="header-theme-select">
            <span>全局风格</span>
            <select
              aria-label="全局风格主题"
              value={themeId}
              onChange={(event) => selectGlobalTheme(event.target.value as ThemeId)}
            >
              {themePacks.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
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
              const Icon = resolveComponentIcon(component.icon)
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
                    <span className="experimental-dot" title={statusLabels[component.status]} />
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
          <div className="nav-category">风格与设计体系</div>
          <a
            href="#workbench"
            className={page === 'workbench' ? 'is-active' : ''}
            onClick={() => navigate('workbench')}
          >
            <LayoutDashboard size={17} />
            整页样板间
          </a>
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
          本地展示 · React / Vue 共享皮肤
        </div>
      </aside>
      <main className="workspace">
        <div className="breadcrumbs">
          <span>{current ? '组件' : '风格与设计体系'}</span>
          <ChevronRight size={12} />
          <span>{current?.category ?? title}</span>
        </div>
        <div className="page-heading">
          <div>
            <div className="title-line">
              <h1>{title}</h1>
              {current && <span className="status-chip">{statusLabels[current.status]}</span>}
            </div>
            <p>{subtitle}</p>
          </div>
          {current && (
            <div className="copy-actions">
              <select
                aria-label="AI引用方式"
                value={copyMode}
                onChange={(event) => setCopyMode(event.target.value as CopyMode)}
              >
                <option value="reuse">直接复用 (React)</option>
                <option value="reference">参考设计 (Vue / 跨栈)</option>
                <option value="page-style">按此风格画新页</option>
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
                    {current.studioMode === 'date-case-iframe' ? (
                      <CaseStudio state={state} onDesignChange={setCaseSelection} />
                    ) : DemoComponent ? (
                      <GenericComponentStudio
                        globalTheme={themeId}
                        globalTokens={tokens}
                        override={studioOverride}
                        onOverrideChange={setStudioOverride}
                      >
                        <DemoComponent state={state} notify={notify} />
                      </GenericComponentStudio>
                    ) : (
                      <div className="nav-empty">
                        尚未在 componentDemos.tsx 注册 {current.id} 示例
                      </div>
                    )}
                  </div>
                  <div className="preview-bottom">
                    <span>
                      <span className="status-dot" />
                      React 复用 · Vue 共享皮肤 · 桌面 / 手机
                    </span>
                    {current.studioMode !== 'date-case-iframe' && (
                      <button onClick={() => navigate('tokens')}>
                        调整全局风格
                        <ArrowUpRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ) : tab === 'code' ? (
                <CodePanel component={current} themeId={effectiveThemeForCurrent} />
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
              <pre>{currentReference}</pre>
            </details>
          </>
        ) : page === 'workbench' ? (
          <WorkbenchShowcase
            themeId={themeId}
            onSelectTheme={selectGlobalTheme}
            notify={notify}
            onCopyFallback={setCopyFallback}
          />
        ) : page === 'tokens' ? (
          <TokensPage
            themeId={themeId}
            onSelectTheme={selectGlobalTheme}
            tokens={tokens}
            onChange={updateTokens}
            notify={notify}
          />
        ) : (
          <PrinciplesPage onOpenWorkbench={() => navigate('workbench')} />
        )}
        <footer className="workspace-footer">
          <span>Hugo UI · 6 套风格矩阵</span>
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

function CodePanel({ component, themeId }: { component: ComponentRecord; themeId: ThemeId }) {
  const pack = getThemePack(themeId)
  return (
    <div className="code-panel">
      <div className="code-heading">
        <Code2 size={16} />
        <span>{component.exportName}</span>
        <span>React 19 直接复用</span>
      </div>
      <pre>
        <code>{component.snippet}</code>
      </pre>
      <div className="code-heading code-heading--secondary">
        <Sparkles size={15} />
        <span>Vue / 跨栈共享皮肤（{pack.name}）</span>
        <span>@hugo-ui/tokens/themes.css</span>
      </div>
      <pre>
        <code>{`<!-- 在 Vue 根容器或局部节点标注风格代号 -->\n<div data-hugo-theme="${pack.id}">\n  <!-- 直接消费 --hui-surface / --hui-ink / --hui-accent / --hui-line / --hui-radius -->\n</div>`}</code>
      </pre>
      <div className="source-location">
        <span>完整示例</span>
        <code>{component.example}</code>
      </div>
      <p className="code-note">
        项目根目录运行 npm run pack:ui（React 组件包）或 npm run pack:tokens（框架无关 CSS
        皮肤包），接入详情见 docs/ai-integration.md。
      </p>
    </div>
  )
}

function RulesPanel({ component }: { component: ComponentRecord }) {
  return (
    <div className="rules-panel">
      <h2>结构槽位（Anatomy · 跨框架通用）</h2>
      {component.anatomy.map((item) => (
        <div className="rule-line" key={item}>
          <Box size={15} />
          <span>{item}</span>
        </div>
      ))}
      <h2>布局与交互</h2>
      {component.rules.map((rule) => (
        <div className="rule-line" key={rule}>
          <Check size={16} />
          <span>{rule}</span>
        </div>
      ))}
      <h2>AI 反模式禁区（Don&apos;ts）</h2>
      {component.antiPatterns.map((item) => (
        <div className="rule-line rule-line--danger" key={item}>
          <Ban size={15} />
          <span>{item}</span>
        </div>
      ))}
      <h2>Vue / 跨栈复刻要点</h2>
      {component.vueHints.map((hint) => (
        <p key={hint}>• {hint}</p>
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
  themeId,
  onSelectTheme,
  tokens,
  onChange,
  notify,
}: {
  themeId: ThemeId
  onSelectTheme: (next: ThemeId) => void
  tokens: ThemeTokens
  onChange: (tokens: ThemeTokens) => void
  notify: (text: string) => void
}) {
  const pack = getThemePack(themeId)
  return (
    <div className="tokens-page-stack">
      <section className="theme-matrix-section">
        <div className="theme-matrix-head">
          <h2>6 套个人风格包（一键切换 · React / Vue 共享）</h2>
          <Button
            onClick={() => {
              downloadText('hugo-ui-themes.css', buildAllThemesCss(), 'text/css')
              notify('已导出全部 6 套风格的纯 CSS 皮肤文件')
            }}
          >
            <Download size={14} />
            导出全套 CSS 皮肤
          </Button>
        </div>
        <div className="theme-matrix-grid" role="group" aria-label="6 套全局风格选择">
          {themePacks.map((item) => {
            const active = item.id === themeId
            return (
              <button
                key={item.id}
                type="button"
                className={`theme-pack-card ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectTheme(item.id)}
              >
                <div className="theme-pack-top">
                  <strong>{item.name}</strong>
                  <span className="theme-tone-tag">{item.tone === 'dark' ? '深色' : '浅色'}</span>
                </div>
                <p>{item.tagline}</p>
                <div className="theme-pack-swatches" aria-hidden="true">
                  <span style={{ background: item.palette.canvas }} title="画布" />
                  <span style={{ background: item.palette.surface }} title="表面" />
                  <span style={{ background: item.palette.line }} title="边框" />
                  <span style={{ background: item.palette.accent }} title="主强调" />
                  <span style={{ background: item.palette.danger }} title="危险" />
                </div>
                <div className="theme-pack-meta">
                  <span>{item.geometry.radius}px 圆角</span>
                  <span>{item.geometry.controlHeight}px 高度</span>
                  <span>{item.bestFor[0]}</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <div className="tokens-layout">
        <section className="token-controls">
          <h2>公共样式微调（基于：{pack.name}）</h2>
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
              <option value="dense">高密 · 30px</option>
              <option value="compact">紧凑 · 34px</option>
              <option value="comfortable">舒适 · 40px</option>
            </select>
          </label>
          <div className="token-actions">
            <Button
              onClick={() => {
                onSelectTheme(defaultThemeId)
                onChange(defaultTokens)
                notify('已恢复基础样式')
              }}
            >
              <RotateCcw size={14} />
              重置
            </Button>
            <Button
              onClick={() => {
                downloadText(`hugo-ui-${pack.id}.css`, buildSingleThemeCss(pack), 'text/css')
                notify(`已导出 ${pack.name} 纯 CSS 皮肤`)
              }}
            >
              <Download size={14} />
              导出 CSS
            </Button>
            <Button
              variant="primary"
              onClick={() =>
                downloadJson('hugo-ui-tokens.json', {
                  schemaVersion: 1,
                  themeId,
                  status: 'local-experiment',
                  ...tokens,
                })
              }
            >
              <Download size={14} />
              导出参数
            </Button>
          </div>
          <p>试调不会修改源码或已认可版本；导出 CSS 可直接给 Vue 项目引入。</p>
        </section>
        <DesignCaseScope
          theme={themeId}
          overrides={{
            accent: tokens.accent,
            radius: tokens.radius,
            density: tokens.density,
          }}
          className="token-preview"
        >
          <div className="token-preview-heading">
            组件联动预览 · {pack.name}
            <span>本机试验</span>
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
        </DesignCaseScope>
      </div>
    </div>
  )
}

function PrinciplesPage({ onOpenWorkbench }: { onOpenWorkbench: () => void }) {
  return (
    <div className="principles-page">
      <section>
        <span className="principle-number">01</span>
        <div>
          <h2>灵魂不变，皮肤多变</h2>
          <p>
            无论切换到 6
            套风格中的哪一套，底层都守住「面向熟练用户的紧凑工具」底线：主内容优先、克制无废话、保留完整状态与键盘窄屏能力。
          </p>
        </div>
      </section>
      <section>
        <span className="principle-number">02</span>
        <div>
          <h2>色域锁死 &amp; 按钮语义统一</h2>
          <p>
            严禁引入风格包或原项目色系之外的野生跳色。主确认动作全局统一 primary（每区最多 1
            个），删除/清空统一 danger，取消/归档统一 secondary 或 ghost。
          </p>
        </div>
      </section>
      <section>
        <span className="principle-number">03</span>
        <div>
          <h2>容器家族统一 &amp; 严禁套娃画布</h2>
          <p>
            面板、弹窗、右侧抽屉统一骨架；含表单默认仅明确按钮关闭，纯查看允许 Esc +
            外部关闭；长表单用抽屉不用弹窗。主画布内禁止再套带边框阴影的套娃画布，工具页默认铺满靠左对齐。
          </p>
        </div>
      </section>
      <section>
        <span className="principle-number">04</span>
        <div>
          <h2>超长数据分页纪律 &amp; 数字对齐</h2>
          <p>
            严禁一口气全量渲染 100+
            条数据或无限叠加。管理表格默认标准分页栏（含当前区间/总量/每页条数），时间流采用带总量上限的显式加载更多；金额、时间、编号开启等宽数字右对齐。
          </p>
        </div>
      </section>

      <div className="redlines-box">
        <div className="redlines-head">
          <h2>AI 防跑偏 7 条红线（复制给 AI 时自动携带）</h2>
          <Button onClick={onOpenWorkbench}>
            去整页样板间验收效果
            <ArrowUpRight size={14} />
          </Button>
        </div>
        <ul>
          {constitutionRedLines.map((line) => (
            <li key={line}>
              <Ban size={14} />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <aside>
        <BookOpen size={16} />
        <span>
          宪法真源：docs/ai-design-constitution.md · 风格真源：registry/themes.json ·
          组件清单：registry/components.json
        </span>
      </aside>
    </div>
  )
}
