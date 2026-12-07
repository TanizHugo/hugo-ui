import { useMemo, useState } from 'react'
import {
  Copy,
  Download,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Edit3,
  Plus,
  PanelRight,
} from 'lucide-react'
import {
  ActionBar,
  Button,
  DateRangePicker,
  DesignCaseScope,
  Dialog,
  Drawer,
  Panel,
  buildSingleThemeCss,
  getThemePack,
  themePacks,
  type CalendarRange,
  type ThemeId,
} from '@hugo-ui/react'
import { buildPageStyleReference } from '../reference'
import { downloadText } from '../storage'

interface SampleRow {
  id: string
  sku: string
  name: string
  channel: string
  amount: number
  updatedAt: string
  status: '正常' | '待核对' | '已归档'
}

const TOTAL_RECORDS = 128

function buildSampleRows(): SampleRow[] {
  const channels = ['独立站', '国内仓', '跨境直邮', '自营工单']
  const statuses: SampleRow['status'][] = ['正常', '正常', '待核对', '正常', '已归档']
  const names = [
    '主力素材切片批次',
    '核心 SKU 采购核对单',
    '视频封面模板同步',
    '库存预警补货清单',
    '达人投流归因明细',
    '周度利润对账流水',
    '店铺主图批量生成任务',
    '多渠道运费校准表',
  ]
  return Array.from({ length: TOTAL_RECORDS }, (_, index) => {
    const seq = String(1001 + index)
    const day = String(1 + (index % 28)).padStart(2, '0')
    const hour = String(9 + (index % 11)).padStart(2, '0')
    const minute = String((index * 7) % 60).padStart(2, '0')
    return {
      id: `REC-${seq}`,
      sku: `HG-${seq}`,
      name: `${names[index % names.length]} #${index + 1}`,
      channel: channels[index % channels.length],
      amount: Number((186.5 + ((index * 73.25) % 4800)).toFixed(2)),
      updatedAt: `2026-12-${day} ${hour}:${minute}`,
      status: statuses[index % statuses.length],
    }
  })
}

const ALL_ROWS = buildSampleRows()

export function WorkbenchShowcase({
  themeId,
  onSelectTheme,
  notify,
  onCopyFallback,
}: {
  themeId: ThemeId
  onSelectTheme: (next: ThemeId) => void
  notify: (text: string) => void
  onCopyFallback: (text: string) => void
}) {
  const [range, setRange] = useState<CalendarRange>({ from: '2026-12-01', to: '2026-12-03' })
  const [statusFilter, setStatusFilter] = useState<string>('全部')
  const [pageSize, setPageSize] = useState(5)
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string>(ALL_ROWS[0].id)
  const [detailOpen, setDetailOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<SampleRow | null>(null)
  const [editNote, setEditNote] = useState('按紧凑工具标准复核，保持字段对齐')
  const [batchLimit, setBatchLimit] = useState(20)

  const pack = getThemePack(themeId)
  const filteredRows = useMemo(
    () =>
      statusFilter === '全部' ? ALL_ROWS : ALL_ROWS.filter((row) => row.status === statusFilter),
    [statusFilter],
  )
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const startIndex = (safePage - 1) * pageSize
  const pageRows = filteredRows.slice(startIndex, startIndex + pageSize)
  const activeRow = filteredRows.find((r) => r.id === selectedId) ?? pageRows[0] ?? ALL_ROWS[0]

  async function copyPageStyle() {
    const text = buildPageStyleReference(themeId)
    try {
      await navigator.clipboard.writeText(text)
      notify(`已复制「${pack.name}」整页风格指令包，可直接粘贴给 AI`)
    } catch {
      onCopyFallback(text)
    }
  }

  return (
    <div className="workbench-showcase">
      <div className="showcase-switcher">
        <div className="showcase-switcher-cards" role="group" aria-label="6 套个人风格快速切换">
          {themePacks.map((item) => {
            const active = item.id === themeId
            return (
              <button
                key={item.id}
                type="button"
                className={`showcase-theme-card ${active ? 'is-active' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectTheme(item.id)}
              >
                <div className="showcase-theme-swatch">
                  <span style={{ background: item.palette.canvas }} />
                  <span style={{ background: item.palette.surface }} />
                  <span style={{ background: item.palette.accent }} />
                </div>
                <div className="showcase-theme-meta">
                  <strong>{item.name}</strong>
                  <span>{item.keywords.slice(0, 2).join(' · ')}</span>
                </div>
              </button>
            )
          })}
        </div>

        <div className="showcase-summary-bar">
          <div>
            <strong>{pack.name}</strong>
            <span>{pack.tagline}</span>
          </div>
          <div className="showcase-summary-actions">
            <Button
              onClick={() => {
                downloadText(`hugo-ui-${pack.id}.css`, buildSingleThemeCss(pack), 'text/css')
                notify(`已导出 ${pack.name} 纯 CSS 皮肤（React / Vue 通用）`)
              }}
            >
              <Download size={14} />
              导出 CSS 皮肤
            </Button>
            <Button variant="primary" onClick={() => void copyPageStyle()}>
              <Copy size={14} />
              按此风格画新页 · 复制给 AI
            </Button>
          </div>
        </div>
      </div>

      {/* 单层主画布工作台：严格遵守“反套娃画布”与“超长数据分页纪律” */}
      <DesignCaseScope theme={themeId} className="showcase-canvas">
        <Panel
          title="运营任务工作台 · 整页样板间"
          description="单层主画布 · 按钮语义统一 · 数字等宽右对齐 · 标准分页（禁止全量堆叠）"
          headerActions={
            <>
              <Button variant="ghost" onClick={() => setDetailOpen(true)}>
                <PanelRight size={14} />
                查看详情
              </Button>
              <Button variant="ghost" onClick={() => setEditOpen(true)}>
                <Edit3 size={14} />
                编辑选中项
              </Button>
              <Button
                variant="primary"
                onClick={() => notify('示例：新建任务入口（主确认语义统一）')}
              >
                <Plus size={14} />
                新建任务
              </Button>
            </>
          }
          footerStatus={`当前风格：${pack.name} · 选中 ${activeRow.id}`}
          footer={
            <ActionBar
              summary={`已筛选 ${filteredRows.length} 条 · 单批上限 ${batchLimit} 条`}
              primary={
                <Button
                  variant="primary"
                  onClick={() =>
                    notify(`示例：已按 ${range.from} ~ ${range.to} 口径提交 ${batchLimit} 条处理`)
                  }
                >
                  确认执行
                </Button>
              }
            >
              <label className="compact-field">
                单批上限
                <input
                  type="number"
                  min={5}
                  max={50}
                  value={batchLimit}
                  onChange={(e) =>
                    setBatchLimit(Math.max(5, Math.min(50, Number(e.target.value) || 5)))
                  }
                />
              </label>
            </ActionBar>
          }
        >
          {/* 1. 顶部紧凑筛选条（靠 1px 底线分隔，不套卡片） */}
          <div className="wb-filter-row">
            <DateRangePicker
              label="工作台筛选时间范围"
              value={range}
              onChange={setRange}
              now={new Date('2026-12-03T04:00:00Z')}
              maxDate="2026-12-03"
            />
            <div className="wb-status-pills" role="group" aria-label="状态筛选">
              {['全部', '正常', '待核对', '已归档'].map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={statusFilter === label}
                  onClick={() => {
                    setStatusFilter(label)
                    setPage(1)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="wb-filter-right">
              <Button variant="danger" onClick={() => setDeleteTarget(activeRow)}>
                <Trash2 size={14} />
                删除选中
              </Button>
            </div>
          </div>

          {/* 2. 主体紧凑数据表（等宽数字、右对齐金额、统一时间格式） */}
          <div className="wb-table-wrap">
            <table className="wb-table">
              <thead>
                <tr>
                  <th>编号</th>
                  <th>任务 / 单据名称</th>
                  <th>业务渠道</th>
                  <th>状态</th>
                  <th className="num">金额（¥）</th>
                  <th className="num">更新时间</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.id === activeRow.id ? 'is-selected' : ''}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <td className="mono">{row.id}</td>
                    <td>{row.name}</td>
                    <td className="muted">{row.channel}</td>
                    <td>
                      <span
                        className={`wb-badge wb-badge--${
                          row.status === '正常'
                            ? 'success'
                            : row.status === '待核对'
                              ? 'warning'
                              : 'muted'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="num mono">{row.amount.toFixed(2)}</td>
                    <td className="num mono muted">{row.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3. 标准分页栏（示范“严禁 100+ 条一口气堆叠”） */}
          <div className="wb-pagination" aria-label="数据分页栏">
            <span className="wb-page-info">
              第 {startIndex + 1}–{Math.min(startIndex + pageSize, filteredRows.length)} 条 / 共{' '}
              {filteredRows.length} 条
            </span>
            <div className="wb-page-controls">
              <label className="wb-page-size">
                每页
                <select
                  aria-label="每页条数"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                >
                  <option value={5}>5 条</option>
                  <option value={10}>10 条</option>
                  <option value={20}>20 条</option>
                </select>
              </label>
              <Button
                variant="ghost"
                disabled={safePage <= 1}
                aria-label="上一页"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
                上一页
              </Button>
              <span className="wb-page-num">
                {safePage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                disabled={safePage >= totalPages}
                aria-label="下一页"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                下一页
                <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        </Panel>

        {/* 纯查看详情抽屉：mode="view" 默认支持 Esc + 点击遮罩关闭，与弹窗分工明确 */}
        <Drawer
          open={detailOpen}
          onOpenChange={setDetailOpen}
          title={`单据详情 · ${activeRow.id}`}
          description="长详情使用右侧抽屉（纯查看模式默认支持 Esc 与点击空白处关闭）。"
          mode="view"
          size="medium"
          footerStatus="只读详情 · 零套娃 1px 分割线分区"
          footer={
            <>
              <Button
                onClick={() => {
                  setDetailOpen(false)
                  setEditOpen(true)
                }}
              >
                去编辑备注
              </Button>
              <Button variant="primary" onClick={() => setDetailOpen(false)}>
                关闭
              </Button>
            </>
          }
        >
          <div className="drawer-detail-sections">
            <section className="drawer-detail-group">
              <h3>单据核心属性</h3>
              <dl className="drawer-kv-grid">
                <div>
                  <dt>单据编号</dt>
                  <dd className="mono">{activeRow.id}</dd>
                </div>
                <div>
                  <dt>SKU 编码</dt>
                  <dd className="mono">{activeRow.sku}</dd>
                </div>
                <div>
                  <dt>业务渠道</dt>
                  <dd>{activeRow.channel}</dd>
                </div>
                <div>
                  <dt>当前状态</dt>
                  <dd>{activeRow.status}</dd>
                </div>
                <div>
                  <dt>核对金额</dt>
                  <dd className="mono">¥ {activeRow.amount.toFixed(2)}</dd>
                </div>
                <div>
                  <dt>更新时间</dt>
                  <dd className="mono">{activeRow.updatedAt}</dd>
                </div>
              </dl>
            </section>
            <section className="drawer-detail-group">
              <h3>单据名称与备注</h3>
              <p className="drawer-detail-text">
                {activeRow.name} —— {editNote}
              </p>
            </section>
          </div>
        </Drawer>

        {/* 含表单的编辑弹窗：严格遵循 explicit 默认策略（防误触丢数据） */}
        <Dialog
          open={editOpen}
          onOpenChange={setEditOpen}
          title={`编辑 ${activeRow.id}`}
          description="含表单输入的弹窗默认仅明确按钮关闭（explicit），防止误点空白丢数据。"
          dismissPolicy="explicit"
          footer={
            <>
              <Button onClick={() => setEditOpen(false)}>取消</Button>
              <Button
                variant="primary"
                onClick={() => {
                  setEditOpen(false)
                  notify(`示例：已保存 ${activeRow.id} 的备注`)
                }}
              >
                确认保存
              </Button>
            </>
          }
        >
          <label className="example-field">
            核对备注
            <input value={editNote} onChange={(e) => setEditNote(e.target.value)} />
          </label>
        </Dialog>

        {/* 破坏性操作二次确认：明确写清受影响对象，统一 danger 语义 */}
        <Dialog
          open={!!deleteTarget}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null)
          }}
          title="确认删除单据"
          dismissPolicy="explicit"
          footer={
            <>
              <Button onClick={() => setDeleteTarget(null)}>取消</Button>
              <Button
                variant="danger"
                onClick={() => {
                  const id = deleteTarget?.id
                  setDeleteTarget(null)
                  notify(`示例：已确认删除 ${id}（演示数据未真实变更）`)
                }}
              >
                确认删除
              </Button>
            </>
          }
        >
          <p className="wb-delete-copy">
            即将删除 <strong>{deleteTarget?.id}</strong>（{deleteTarget?.name}
            ）。该操作不可撤销，请确认影响对象无误后再继续。
          </p>
        </Dialog>
      </DesignCaseScope>
    </div>
  )
}
