import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useThemePresentation } from './Theme'

export type GroupedSelectTone = 'emerald' | 'amber' | 'indigo' | 'blue' | 'rose' | 'slate'

export interface GroupedSelectOption {
  value: string
  label: string
  meta?: string
  disabled?: boolean
}

export interface GroupedSelectGroup {
  id: string
  label: string
  description?: string
  tone?: GroupedSelectTone
  options: GroupedSelectOption[]
}

export interface GroupedSelectProps {
  groups: GroupedSelectGroup[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  emptyText?: string
  variant?: 'ghost' | 'outline'
  surface?: 'light' | 'dark'
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  disabled?: boolean
  error?: string
  ariaLabel?: string
  className?: string
}

interface FlatItem {
  option: GroupedSelectOption
  group: GroupedSelectGroup
}

export function GroupedSelect({
  groups,
  value,
  onChange,
  placeholder = '请选择',
  emptyText = '暂无可选项目',
  variant = 'outline',
  surface = 'light',
  side = 'bottom',
  align = 'start',
  disabled = false,
  error,
  ariaLabel = '分组选择',
  className = '',
}: GroupedSelectProps) {
  const theme = useThemePresentation()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listboxId = useId()
  const errorId = useId()
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])

  const visibleGroups = useMemo(() => groups.filter((group) => group.options.length > 0), [groups])

  const flatItems = useMemo<FlatItem[]>(
    () =>
      visibleGroups.flatMap((group) =>
        group.options.map((option) => ({
          option,
          group,
        })),
      ),
    [visibleGroups],
  )

  const selected = useMemo(
    () => flatItems.find((item) => item.option.value === value),
    [flatItems, value],
  )

  const enabledIndices = useMemo(
    () => flatItems.map((item, idx) => (item.option.disabled ? -1 : idx)).filter((idx) => idx >= 0),
    [flatItems],
  )

  useEffect(() => {
    if (!open) return
    const selectedIndex = flatItems.findIndex(
      (item) => item.option.value === value && !item.option.disabled,
    )
    const initial = selectedIndex >= 0 ? selectedIndex : (enabledIndices[0] ?? -1)
    setActiveIndex(initial)
  }, [open, flatItems, value, enabledIndices])

  useEffect(() => {
    if (open && activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
    }
  }, [open, activeIndex])

  function moveActive(direction: 1 | -1) {
    if (!enabledIndices.length) return
    const currentPos = enabledIndices.indexOf(activeIndex)
    if (currentPos < 0) {
      setActiveIndex(enabledIndices[0])
      return
    }
    const nextPos = (currentPos + direction + enabledIndices.length) % enabledIndices.length
    setActiveIndex(enabledIndices[nextPos])
  }

  function selectOption(option: GroupedSelectOption) {
    if (option.disabled) return
    onChange(option.value)
    setOpen(false)
  }

  function handleMenuKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      moveActive(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      moveActive(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      if (enabledIndices.length) setActiveIndex(enabledIndices[0])
    } else if (event.key === 'End') {
      event.preventDefault()
      if (enabledIndices.length) setActiveIndex(enabledIndices[enabledIndices.length - 1])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const current = flatItems[activeIndex]
      if (current && !current.option.disabled) selectOption(current.option)
    }
  }

  const tone = selected?.group.tone ?? 'slate'

  let runningIndex = 0

  return (
    <div className={`hui-gselect-wrap ${className}`}>
      <Popover.Root
        open={disabled ? false : open}
        onOpenChange={(next) => {
          if (!disabled) setOpen(next)
        }}
      >
        <Popover.Trigger asChild>
          <button
            type="button"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listboxId : undefined}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            className={`hui-gselect-trigger hui-gselect-trigger--${variant} hui-gselect-surface--${surface} ${
              error ? 'is-invalid' : ''
            }`}
            onKeyDown={(event) => {
              if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !open && !disabled) {
                event.preventDefault()
                setOpen(true)
              }
            }}
          >
            {selected && (
              <span className={`hui-gselect-dot hui-gselect-tone--${tone}`} aria-hidden="true" />
            )}
            <span className={`hui-gselect-label ${selected ? '' : 'is-placeholder'}`}>
              {selected ? selected.option.label : placeholder}
            </span>
            <ChevronDown
              size={14}
              className={`hui-gselect-chevron ${open ? 'is-open' : ''}`}
              aria-hidden="true"
            />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side={side}
            align={align}
            sideOffset={6}
            collisionPadding={12}
            data-hugo-theme={theme.themeId}
            className={`hui-scope hui-gselect-menu hui-gselect-surface--${surface} ${theme.className}`}
            style={theme.style}
            onKeyDown={handleMenuKeyDown}
          >
            {visibleGroups.length === 0 ? (
              <div className="hui-gselect-empty">{emptyText}</div>
            ) : (
              <div
                id={listboxId}
                role="listbox"
                aria-label={ariaLabel}
                className="hui-gselect-list"
              >
                {visibleGroups.map((group) => {
                  const groupTone = group.tone ?? 'slate'
                  return (
                    <div
                      key={group.id}
                      role="group"
                      aria-label={group.label}
                      className="hui-gselect-group"
                    >
                      <div className="hui-gselect-group-head">
                        <span
                          className={`hui-gselect-dot hui-gselect-tone--${groupTone}`}
                          aria-hidden="true"
                        />
                        <span className={`hui-gselect-badge hui-gselect-tone--${groupTone}`}>
                          {group.label}
                        </span>
                        {group.description && (
                          <span className="hui-gselect-group-desc">{group.description}</span>
                        )}
                      </div>
                      {group.options.map((option) => {
                        const idx = runningIndex++
                        const isSelected = option.value === value
                        const isActive = idx === activeIndex
                        return (
                          <button
                            key={option.value}
                            ref={(el) => {
                              optionRefs.current[idx] = el
                            }}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            disabled={option.disabled}
                            className={`hui-gselect-option ${isSelected ? 'is-selected' : ''} ${
                              isActive ? 'is-active' : ''
                            }`}
                            onMouseEnter={() => {
                              if (!option.disabled) setActiveIndex(idx)
                            }}
                            onClick={() => selectOption(option)}
                          >
                            <span className="hui-gselect-option-main">
                              <span className="hui-gselect-option-label">{option.label}</span>
                              {option.meta && (
                                <span className="hui-gselect-option-meta">{option.meta}</span>
                              )}
                            </span>
                            <span className="hui-gselect-check" aria-hidden="true">
                              {isSelected && <Check size={14} />}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {error && (
        <p id={errorId} role="alert" className="hui-gselect-error">
          {error}
        </p>
      )}
    </div>
  )
}
