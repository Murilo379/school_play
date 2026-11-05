import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({
  icon = <Inbox size={22} />,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="empty">
      <span className="icon-tile">{icon}</span>
      <h4>{title}</h4>
      <p>{description}</p>
      {action}
    </div>
  )
}
