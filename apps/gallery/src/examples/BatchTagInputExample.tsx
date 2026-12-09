import { AlertTriangle, Check, ClipboardPaste, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { BatchTagInput, Button, mergeBatchTags, type BatchTagItem } from '@hugo-ui/react'

interface SampleAccount {
  id: string
  name: string
  handle: string
  expired?: boolean
}

const catalog: SampleAccount[] = [
  { id: 'acc-1', name: '北区精选号', handle: '@north_studio' },
  { id: 'acc-2', name: '手作工坊', handle: '@craft_lab' },
  { id: 'acc-3', name: '视觉实验室', handle: '@visual_hub' },
  { id: 'acc-4', name: '轻剪辑日常', handle: '@echo_clips' },
  { id: 'acc-5', name: '像素工场', handle: '@pixel_forge' },
  { id: 'acc-6', name: '动态海湾', handle: '@motion_bay' },
]

const expiredSample: SampleAccount = {
  id: 'acc-expired',
  name: '历史旧号',
  handle: '@legacy_expired',
  expired: true,
}

export function BatchTagInputExample({ state = '默认' }: { state?: string }) {
  const [tags, setTags] = useState<BatchTagItem[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>(
    state === '含失效项' ? ['acc-expired', 'acc-1'] : ['acc-1'],
  )
  const [expiredList, setExpiredList] = useState<SampleAccount[]>(
    state === '含失效项' ? [expiredSample] : [],
  )
  const [filterKeywords, setFilterKeywords] = useState<string[]>([])
  const [unmatched, setUnmatched] = useState<string[]>([])
  const [notice, setNotice] = useState('')

  const loading = state === '加载中'
  const allAccounts = useMemo(() => [...expiredList, ...catalog], [expiredList])

  const visibleAccounts = useMemo(() => {
    if (!filterKeywords.length) return allAccounts
    return allAccounts.filter((item) =>
      filterKeywords.some(
        (kw) =>
          item.name.toLowerCase().includes(kw) ||
          item.handle.toLowerCase().includes(kw) ||
          item.id.toLowerCase() === kw,
      ),
    )
  }, [allAccounts, filterKeywords])

  function fillDemoLines() {
    const sample = '@north_studio\n手作工坊\n@missing_demo\n@visual_hub'
    const { next } = mergeBatchTags(tags, sample, 100)
    setTags(next)
    setUnmatched([])
    setNotice('已填入 4 项示例，点击「应用勾选」查看命中与未命中反馈')
  }

  function matchAccount(token: string): SampleAccount | undefined {
    const key = token.trim().toLowerCase()
    return catalog.find(
      (item) =>
        item.handle.toLowerCase() === key ||
        item.name.toLowerCase() === key ||
        item.id.toLowerCase() === key,
    )
  }

  function handleApply(currentTags: BatchTagItem[]) {
    const matchedIds = new Set(selectedIds)
    const missing: string[] = []
    const updated: BatchTagItem[] = currentTags.map((tag) => {
      const hit = matchAccount(tag.text)
      if (hit) {
        matchedIds.add(hit.id)
        return { ...tag, status: 'matched' }
      }
      missing.push(tag.text)
      return { ...tag, status: 'unmatched' }
    })
    setTags(updated)
    setSelectedIds(Array.from(matchedIds))
    setUnmatched(missing)
    setNotice(
      missing.length
        ? `已匹配勾选 ${updated.length - missing.length} 项，${missing.length} 项未命中`
        : `全部 ${updated.length} 项已匹配并勾选`,
    )
  }

  function handleFilter(currentTags: BatchTagItem[]) {
    setFilterKeywords(currentTags.map((t) => t.text.toLowerCase()))
    setNotice(currentTags.length ? `已按 ${currentTags.length} 个标签筛选列表` : '已恢复全部列表')
  }

  function toggleAccount(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  function removeExpired() {
    const expiredIds = new Set(expiredList.map((e) => e.id))
    setSelectedIds((prev) => prev.filter((id) => !expiredIds.has(id)))
    setExpiredList([])
    setNotice('已一键移除失效项，可保存恢复正常运行')
  }

  const hasExpired = expiredList.length > 0
  const disableSaveReason = loading
    ? '正在加载可用项'
    : hasExpired
      ? '请先移除上方失效项'
      : selectedIds.length === 0
        ? '请至少勾选 1 个可用项'
        : ''

  return (
    <div className="batch-demo">
      <div className="batch-demo-head">
        <span className="batch-demo-summary">已选 {selectedIds.length} 项</span>
        <Button variant="ghost" disabled={loading} onClick={fillDemoLines}>
          <ClipboardPaste size={13} />
          填入示例多行
        </Button>
      </div>

      <BatchTagInput
        tags={tags}
        onTagsChange={(next) => {
          setTags(next)
          if (!next.length) {
            setUnmatched([])
            setFilterKeywords([])
          }
        }}
        maxCount={state === '错误' ? 3 : 100}
        itemUnit="个账号"
        placeholder="粘贴多行账号名或 @用户名，按回车生成标签"
        disabled={loading}
        onApply={handleApply}
        onFilter={handleFilter}
        onClear={() => {
          setUnmatched([])
          setFilterKeywords([])
          setNotice(`已清空输入框标签，下方已勾选的 ${selectedIds.length} 项保持不变`)
        }}
        unmatchedItems={unmatched}
        error={
          state === '错误' ? '单次最多输入 3 个账号（错误态演示），超出部分已提示拦截' : undefined
        }
      />

      {loading ? (
        <div className="batch-demo-loading" aria-busy="true">
          <div className="batch-demo-loading-row">
            <Loader2 size={15} className="hui-spin" />
            <span>正在加载可用账号…</span>
          </div>
          <div className="batch-demo-skeletons">
            <span />
            <span />
            <span />
          </div>
        </div>
      ) : (
        <div className="batch-demo-list">
          {hasExpired && (
            <div className="batch-demo-expired-banner" role="alert">
              <div className="batch-demo-expired-info">
                <AlertTriangle size={15} />
                <span>
                  {expiredList.map((item) => `${item.name}（${item.handle}）`).join('、')}
                  授权已失效，已置顶标红
                </span>
              </div>
              <Button variant="danger" onClick={removeExpired}>
                一键移除失效项
              </Button>
            </div>
          )}

          {visibleAccounts.map((item) => {
            const checked = selectedIds.includes(item.id)
            return (
              <label
                key={item.id}
                className={`batch-demo-item ${item.expired ? 'is-expired' : ''} ${
                  checked ? 'is-checked' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={item.expired}
                  onChange={() => toggleAccount(item.id)}
                />
                <span className="batch-demo-item-name">{item.name}</span>
                <span className="batch-demo-item-handle">{item.handle}</span>
                {item.expired && <span className="batch-demo-tag-err">授权已失效</span>}
                {checked && !item.expired && (
                  <Check size={14} className="batch-demo-item-check" aria-hidden="true" />
                )}
              </label>
            )
          })}
        </div>
      )}

      <div className="batch-demo-footer">
        <span className="batch-demo-reason" role="status">
          {disableSaveReason || notice || '所有勾选正常，可直接保存'}
        </span>
        <Button
          variant="primary"
          disabled={!!disableSaveReason}
          onClick={() => setNotice(`示例已保存（共 ${selectedIds.length} 项）`)}
        >
          保存设置
        </Button>
      </div>
    </div>
  )
}
