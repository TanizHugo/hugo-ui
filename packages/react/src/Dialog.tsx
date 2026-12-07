import * as Primitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { useRef, useId, type ReactNode } from 'react'
import { Button } from './Button'
import { useThemePresentation } from './Theme'

export type DismissPolicy = 'explicit' | 'escape' | 'outside'
export interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
  description?: string
  footer?: ReactNode
  dismissPolicy?: DismissPolicy
  busy?: boolean
  size?: 'medium' | 'large'
}
/** explicit: only buttons; escape: buttons + Esc; outside: buttons + Esc + backdrop. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  dismissPolicy = 'explicit',
  busy = false,
  size = 'medium',
}: DialogProps) {
  const theme = useThemePresentation()
  const previousFocus = useRef<HTMLElement | null>(null)
  const descriptionId = useId()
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
          className={`hui-scope hui-dialog hui-dialog--${size} ${theme.className}`}
          data-hugo-theme={theme.themeId}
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
            if (busy || dismissPolicy === 'explicit') event.preventDefault()
          }}
          onInteractOutside={(event) => {
            if (busy || dismissPolicy !== 'outside') event.preventDefault()
          }}
        >
          <header className="hui-dialog-heading">
            <Primitive.Title>{title}</Primitive.Title>
            <Primitive.Close asChild>
              <Button
                variant="ghost"
                disabled={busy}
                className="hui-icon-button"
                aria-label="关闭弹窗"
              >
                <X size={18} />
              </Button>
            </Primitive.Close>
          </header>
          {description && (
            <Primitive.Description id={descriptionId} className="hui-dialog-description">
              {description}
            </Primitive.Description>
          )}
          <div className="hui-dialog-body">{children}</div>
          {footer && <footer className="hui-dialog-footer">{footer}</footer>}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
