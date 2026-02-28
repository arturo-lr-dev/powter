import { type ReactNode } from 'react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && <div className="mb-3 text-text-muted [&_svg]:h-8 [&_svg]:w-8">{icon}</div>}
      <h3 className="font-mono text-[length:var(--font-size-sm)] font-semibold text-text-secondary">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-xs font-mono text-[length:var(--font-size-xs)] text-text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
