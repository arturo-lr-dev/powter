interface SkeletonProps {
  className?: string
  width?: string
  height?: string
}

export function Skeleton({ className = '', width, height }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse rounded-[var(--radius-sm)] bg-accent-cyan/5 ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  )
}
