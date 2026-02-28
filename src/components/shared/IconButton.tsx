import { type ButtonHTMLAttributes, type ReactNode, useState } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode
  label: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'h-6 w-6',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
}

const iconSizeClasses = {
  sm: '[&_svg]:h-3.5 [&_svg]:w-3.5',
  md: '[&_svg]:h-4 [&_svg]:w-4',
  lg: '[&_svg]:h-5 [&_svg]:w-5',
}

export function IconButton({
  icon,
  label,
  size = 'md',
  className = '',
  ...props
}: IconButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false)

  return (
    <div className="relative inline-flex">
      <button
        aria-label={label}
        className={`inline-flex cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-transparent bg-transparent text-text-secondary transition-all duration-[var(--duration-base)] ease-[var(--ease-out-expo)] hover:bg-bg-hover hover:text-text-primary active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${sizeClasses[size]} ${iconSizeClasses[size]} ${className}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        {...props}
      >
        {icon}
      </button>
      {showTooltip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-sm)] bg-[var(--color-glass-heavy)] px-2 py-1 font-mono text-[length:var(--font-size-xs)] text-text-secondary shadow-[var(--shadow-md)] backdrop-blur-2xl"
        >
          {label}
        </div>
      )}
    </div>
  )
}
