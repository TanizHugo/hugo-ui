import * as Primitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { Button } from './Button'
import type { DismissPolicy } from './Dialog'
import { useThemePresentation } from './Theme'

export type DrawerMode = 'view' | 'edit'
export type DrawerSize = 'narrow' | 'medium' | 'wide'

export interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
  description?: string
  headerActions?: ReactNode
  footer?: ReactNode
  footerStatus?: ReactNode
  /** 语义模式：view（纯查看，默认 outside 顺手关）或 edit（含编辑表单，默认 explicit 防误触）。 */
  mode?: DrawerMode
  /** 显式指定关闭策略时优先于 mode 默认策略。 */
  dismissPolicy?: DismissPolicy
  busy?: boolean
  size?: DrawerSize
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  headerActions,
  children,
  footer,
  footerStatus,
  mode = 'edit',
  dismissPolicy,
  busy = false,
  size = 'medium',
}: DrawerProps) {
  const theme = useThemePresentation()
  const previousFocus = useRef<HTMLElement | null>(null)
  const descriptionId = useId()
  const resolvedPolicy: DismissPolicy = dismissPolicy ?? (mode === 'view' ? 'outside' : 'explicit')

  return (
    <Primitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
    >
      <Primitive.Portal>
        <Primitive.Overlay className="hui-overlay" />
        <Primitive.Content
          className={`hui-scope hui-drawer hui-drawer--${size} ${theme.className}`.trim()}
          data-hugo-theme={theme.themeId}
          data-drawer-mode={mode}
          data-dismiss-policy={resolvedPolicy}
          aria-busy={busy || undefined}
          style={theme.style}
          aria-describedby={description ? descriptionId : undefined}
          onOpenAutoFocus={() => {
            previousFocus.current = document.activeElement as HTMLElement
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            previousFocus.current?.focus()
          }}
          onEscapeKeyDown={(event) => {
            if (busy || resolvedPolicy === 'explicit') event.preventDefault()
          }}
          onInteractOutside={(event) => {
            if (busy || resolvedPolicy !== 'outside') event.preventDefault()
          }}
        >
          <header className="hui-drawer-heading">
            <div className="hui-drawer-title-group">
              <Primitive.Title>{title}</Primitive.Title>
              {description && (
                <Primitive.Description id={descriptionId} className="hui-drawer-description">
                  {description}
                </Primitive.Description>
              )}
            </div>
            <div className="hui-drawer-header-actions">
              {headerActions}
              <Primitive.Close asChild>
                <Button
                  variant="ghost"
                  disabled={busy}
                  className="hui-icon-button"
                  aria-label="关闭抽屉"
                >
                  <X size={18} />
                </Button>
              </Primitive.Close>
            </div>
          </header>
          <div className="hui-drawer-body">{children}</div>
          {(footer || footerStatus) && (
            <footer className="hui-drawer-footer">
              <div className="hui-drawer-status">{footerStatus}</div>
              {footer && <div className="hui-drawer-actions">{footer}</div>}
            </footer>
          )}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
