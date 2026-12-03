import type { ReactNode } from 'react'

export function ActionBar({
  children,
  summary,
  primary,
}: {
  children?: ReactNode
  summary?: ReactNode
  primary: ReactNode
}) {
  return (
    <div className="hui-action-bar">
      <div className="hui-action-fields">{children}</div>
      {summary && <div className="hui-action-summary">{summary}</div>}
      <div className="hui-action-primary">{primary}</div>
    </div>
  )
}
