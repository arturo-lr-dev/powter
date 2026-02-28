type BadgeVariant = 'running' | 'done' | 'error' | 'waiting' | 'paused' | 'idle'

interface BadgeProps {
  variant: BadgeVariant
  className?: string
}

const config: Record<BadgeVariant, { label: string; icon: string; classes: string }> = {
  running: {
    label: 'RUNNING',
    icon: '\u25CF',
    classes: 'text-glow-success glow-pulse',
  },
  done: {
    label: 'DONE',
    icon: '\u2713',
    classes: 'text-glow-success',
  },
  error: {
    label: 'ERROR',
    icon: '\u2717',
    classes: 'text-glow-error glow-error',
  },
  waiting: {
    label: 'WAITING',
    icon: '\u25C9',
    classes: 'text-glow-warning glow-breathe',
  },
  paused: {
    label: 'PAUSED',
    icon: '\u275A\u275A',
    classes: 'text-accent-blue',
  },
  idle: {
    label: 'IDLE',
    icon: '\u25CB',
    classes: 'text-text-muted',
  },
}

export function Badge({ variant, className = '' }: BadgeProps) {
  const { label, icon, classes } = config[variant]

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[length:var(--font-size-xs)] uppercase tracking-[0.05em] ${classes} ${className}`}
    >
      <span aria-hidden="true">{icon}</span>
      {label}
    </span>
  )
}
