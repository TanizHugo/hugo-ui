import { useId, type HTMLAttributes, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from './Button'

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string
  description?: ReactNode
  headerActions?: ReactNode
  footer?: ReactNode
  footerStatus?: ReactNode
  onBack?: () => void
  busy?: boolean
}

/** 标题、可滚动主体与底部操作保持各自边界。 */
export function Panel({
  title,
  description,
  headerActions,
  footer,
  footerStatus,
  onBack,
  busy = false,
  className = '',
  children,
  ...props
}: PanelProps) {
  const headingId = useId()
  return (
    <section
      {...props}
      className={`hui-panel ${className}`}
      aria-labelledby={headingId}
      aria-busy={busy || undefined}
    >
      <header className="hui-panel-header">
        {onBack && (
          <Button
            variant="ghost"
            className="hui-icon-button"
            aria-label="返回上一层"
            onClick={onBack}
            disabled={busy}
          >
            <ArrowLeft size={17} />
          </Button>
        )}
        <div className="hui-panel-heading">
          <h2 id={headingId}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {headerActions && <div className="hui-panel-header-actions">{headerActions}</div>}
      </header>
      <div className="hui-panel-body">{children}</div>
      {(footer || footerStatus) && (
        <footer className="hui-panel-footer">
          {footerStatus && (
            <div className="hui-panel-status" role="status">
              {footerStatus}
            </div>
          )}
          <div className="hui-panel-actions">{footer}</div>
        </footer>
      )}
    </section>
  )
}
