import { useState } from 'react'
import { ArrowUpRight, PanelRight } from 'lucide-react'
import { Button, Drawer, type DrawerMode, type DrawerSize } from '@hugo-ui/react'

export function DrawerExample({
  state = '默认',
  notify,
}: {
  state?: string
  notify?: (text: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<DrawerMode>('view')
  const [size, setSize] = useState<DrawerSize>('medium')
  const [skuName, setSkuName] = useState('主力素材切片批次 #1')
  const [owner, setOwner] = useState('Hugo 运营组')
  const [remark, setRemark] = useState('遵循单层主画布与 1px 细分割线分区，禁止画布内套画布。')
  const busy = state === '加载中'

  return (
    <div className="drawer-demo">
      <div className="drawer-miniature" aria-hidden="true">
        <div className="drawer-mini-backdrop">
          <span />
          <span />
        </div>
        <div className="drawer-mini-sheet">
          <header>
            <b />
            <PanelRight size={12} />
          </header>
          <section>
            <i />
            <i />
            <i />
          </section>
          <footer>
            <b />
          </footer>
        </div>
      </div>

      <div className="dialog-demo-controls">
        <label>
          语义模式（区分轻重）
          <select
            aria-label="抽屉语义模式"
            value={mode}
            onChange={(event) => setMode(event.target.value as DrawerMode)}
          >
            <option value="view">纯查看（默认 Esc + 空白处关闭）</option>
            <option value="edit">含表单编辑（默认仅明确按钮关闭）</option>
          </select>
        </label>
        <label>
          宽度档位
          <select
            aria-label="抽屉宽度档位"
            value={size}
            onChange={(event) => setSize(event.target.value as DrawerSize)}
          >
            <option value="narrow">紧凑 · 420px</option>
            <option value="medium">标准 · 560px</option>
            <option value="wide">宽栏 · 760px</option>
          </select>
        </label>
        <Button variant="primary" onClick={() => setOpen(true)}>
          打开右侧抽屉
          <ArrowUpRight size={15} />
        </Button>
      </div>

      <Drawer
        open={open}
        onOpenChange={setOpen}
        title={mode === 'view' ? '单据详情 · REC-1001' : '编辑任务配置 · REC-1001'}
        description={
          mode === 'view'
            ? '纯查看抽屉：支持 Esc 或点击左侧遮罩顺手关闭。'
            : '含编辑表单：默认锁定遮罩与 Esc，仅明确按钮关闭防丢数据。'
        }
        mode={mode}
        size={size}
        busy={busy}
        footerStatus={
          busy
            ? '正在保存配置…'
            : mode === 'view'
              ? '只读详情 · 点击空白处或 Esc 可关闭'
              : '编辑态 · explicit 防误触保护已开启'
        }
        footer={
          mode === 'view' ? (
            <>
              <Button onClick={() => setMode('edit')}>切为编辑模式</Button>
              <Button variant="primary" onClick={() => setOpen(false)}>
                关闭
              </Button>
            </>
          ) : (
            <>
              <Button disabled={busy} onClick={() => setOpen(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                loading={busy}
                onClick={() => {
                  setOpen(false)
                  notify?.('示例配置已保存，未写入业务系统')
                }}
              >
                确认保存
              </Button>
            </>
          )
        }
      >
        {mode === 'view' ? (
          <div className="drawer-detail-sections">
            <section className="drawer-detail-group">
              <h3>基础信息</h3>
              <dl className="drawer-kv-grid">
                <div>
                  <dt>单据编号</dt>
                  <dd className="mono">REC-1001</dd>
                </div>
                <div>
                  <dt>业务渠道</dt>
                  <dd>独立站</dd>
                </div>
                <div>
                  <dt>核对金额</dt>
                  <dd className="mono">¥ 186.50</dd>
                </div>
                <div>
                  <dt>更新时间</dt>
                  <dd className="mono">2026-12-01 09:00</dd>
                </div>
              </dl>
            </section>
            <section className="drawer-detail-group">
              <h3>执行摘要</h3>
              <p className="drawer-detail-text">{remark}</p>
            </section>
          </div>
        ) : (
          <div className="drawer-form-stack">
            <label className="example-field">
              任务名称
              <input
                value={skuName}
                disabled={busy}
                onChange={(event) => setSkuName(event.target.value)}
              />
            </label>
            <label className="example-field">
              负责人 / 分组
              <input
                value={owner}
                disabled={busy}
                onChange={(event) => setOwner(event.target.value)}
              />
            </label>
            <label className="example-field">
              配置说明
              <textarea
                rows={4}
                value={remark}
                disabled={busy}
                onChange={(event) => setRemark(event.target.value)}
              />
            </label>
            {state === '错误' && (
              <p role="alert" className="example-error">
                示例：负责人分组权限校验失败，请核对后重试（已保留当前输入）。
              </p>
            )}
          </div>
        )}
      </Drawer>
    </div>
  )
}
