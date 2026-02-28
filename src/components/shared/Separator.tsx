interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
  className?: string
}

export function Separator({
  orientation = 'horizontal',
  decorative = false,
  className = '',
}: SeparatorProps) {
  if (decorative) {
    return (
      <div
        className={`font-mono text-border-default select-none ${
          orientation === 'horizontal' ? 'w-full text-center' : 'h-full'
        } ${className}`}
        aria-hidden="true"
      >
        {orientation === 'horizontal' ? '\u2500'.repeat(40) : '\u2502'}
      </div>
    )
  }

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={`${
        orientation === 'horizontal'
          ? 'h-px w-full bg-border-default'
          : 'h-full w-px bg-border-default'
      } ${className}`}
    />
  )
}
