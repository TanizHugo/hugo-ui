import { AlertCircle, Check, Filter, Trash2, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { Button } from './Button'
import {
  mergeBatchTags,
  parseBatchTokens,
  type BatchTagItem,
  type BatchTagStatus,
} from './batch-tokens'

export { mergeBatchTags, parseBatchTokens }
export type { BatchTagItem, BatchTagStatus }

export interface BatchTagInputProps {
  tags: BatchTagItem[]
  onTagsChange: (next: BatchTagItem[]) => void
  maxCount?: number
  placeholder?: string
  itemUnit?: string
  disabled?: boolean
  applyLabel?: string
  filterLabel?: string
  clearLabel?: string
  onApply?: (tags: BatchTagItem[]) => void
  onFilter?: (tags: BatchTagItem[]) => void
  onClear?: () => void
  unmatchedItems?: string[]
  error?: string
  ariaLabel?: string
  className?: string
}

export function BatchTagInput({
  tags,
  onTagsChange,
  maxCount = 100,
  placeholder = '粘贴多行名称或 @用户名，按回车生成标签',
  itemUnit = '项',
  disabled = false,
  applyLabel = '应用勾选',
  filterLabel = '筛选',
  clearLabel = '全部清除',
  onApply,
  onFilter,
  onClear,
  unmatchedItems = [],
  error,
  ariaLabel = '批量标签输入',
  className = '',
}: BatchTagInputProps) {
  const [draft, setDraft] = useState('')
  const [limitNotice, setLimitNotice] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const countId = useId()

  function commitRaw(raw: string): BatchTagItem[] {
    if (!raw.trim()) return tags
    const { next, overflow } = mergeBatchTags(tags, raw, maxCount)
    if (overflow > 0) {
      setLimitNotice(`最多输入 ${maxCount} ${itemUnit}，已跳过超出的 ${overflow} ${itemUnit}`)
    } else {
      setLimitNotice('')
    }
    if (next !== tags) onTagsChange(next)
    setDraft('')
    return next
  }

  function removeTag(id: string) {
    if (disabled) return
    setLimitNotice('')
    onTagsChange(tags.filter((tag) => tag.id !== id))
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (disabled) return
    if (event.key === 'Enter') {
      event.preventDefault()
      commitRaw(draft)
    } else if (event.key === 'Backspace' && !draft && tags.length > 0) {
      event.preventDefault()
      setLimitNotice('')
      onTagsChange(tags.slice(0, -1))
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    if (disabled) return
    const pasted = event.clipboardData.getData('text')
    if (/[\r\n,，;；]/.test(pasted)) {
      event.preventDefault()
      commitRaw(`${draft}\n${pasted}`)
    }
  }

  function handleClear() {
    if (disabled) return
    setDraft('')
    setLimitNotice('')
    onTagsChange([])
    onClear?.()
    inputRef.current?.focus()
  }

  function handleApply() {
    if (disabled) return
    const latest = draft.trim() ? commitRaw(draft) : tags
    onApply?.(latest)
  }

  function handleFilter() {
    if (disabled) return
    const latest = draft.trim() ? commitRaw(draft) : tags
    onFilter?.(latest)
  }

  const activeError = error || limitNotice
  const hasContent = tags.length > 0 || draft.trim().length > 0

  return (
    <div className={`hui-batch-input ${disabled ? 'is-disabled' : ''} ${className}`}>
      <div
        className={`hui-batch-box ${activeError ? 'is-invalid' : ''}`}
        onClick={() => {
          if (!disabled) inputRef.current?.focus()
        }}
      >
        <div className="hui-batch-chips">
          {tags.map((tag) => (
            <span
              key={tag.id}
              className={`hui-batch-chip hui-batch-chip--${tag.status}`}
              data-status={tag.status}
            >
              {tag.status === 'matched' && <Check size={12} aria-hidden="true" />}
              {tag.status === 'unmatched' && <AlertCircle size={12} aria-hidden="true" />}
              <span className="hui-batch-chip-text">{tag.text}</span>
              <button
                type="button"
                disabled={disabled}
                className="hui-batch-chip-remove"
                aria-label={`移除 ${tag.text}`}
                onClick={(event) => {
                  event.stopPropagation()
                  removeTag(tag.id)
                }}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            type="text"
            value={draft}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-describedby={activeError ? `${countId} ${errorId}` : countId}
            aria-invalid={!!activeError}
            placeholder={tags.length === 0 ? placeholder : '继续输入或粘贴，回车添加'}
            className="hui-batch-text"
            onChange={(event) => {
              setDraft(event.target.value)
              if (limitNotice) setLimitNotice('')
            }}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
          />
        </div>
      </div>

      <div className="hui-batch-bar">
        <span id={countId} className="hui-batch-count">
          已输入 {tags.length}/{maxCount} {itemUnit}
        </span>
        <div className="hui-batch-actions">
          <Button variant="ghost" disabled={disabled || !hasContent} onClick={handleClear}>
            <Trash2 size={13} />
            {clearLabel}
          </Button>
          {onFilter && (
            <Button disabled={disabled || !hasContent} onClick={handleFilter}>
              <Filter size={13} />
              {filterLabel}
            </Button>
          )}
          {onApply && (
            <Button variant="primary" disabled={disabled || !hasContent} onClick={handleApply}>
              {applyLabel}
            </Button>
          )}
        </div>
      </div>

      {activeError && (
        <p id={errorId} role="alert" className="hui-batch-alert">
          {activeError}
        </p>
      )}

      {unmatchedItems.length > 0 && (
        <div className="hui-batch-unmatched" role="status">
          <strong>
            以下 {unmatchedItems.length} {itemUnit}未找到或暂无权限：
          </strong>
          <span>{unmatchedItems.join('、')}</span>
        </div>
      )}
    </div>
  )
}
