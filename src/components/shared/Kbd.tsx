interface KbdProps {
  keys: string[]
}

export function Kbd({ keys }: KbdProps) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {keys.map((key, i) => (
        <kbd
          key={i}
          className="inline-flex min-w-[1.5em] items-center justify-center rounded-[var(--radius-sm)] border border-border-default bg-bg-deep px-1 py-0.5 font-mono text-[length:var(--font-size-xs)] text-text-muted"
        >
          {key}
        </kbd>
      ))}
    </span>
  )
}
