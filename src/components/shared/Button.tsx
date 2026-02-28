import { type ButtonHTMLAttributes, type ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 hover:bg-accent-cyan/20 hover:shadow-[0_0_20px_-5px_var(--color-glow-primary)]',
  secondary:
    'bg-bg-surface text-text-primary border border-border-default hover:bg-bg-hover hover:border-border-glow',
  ghost:
    'bg-transparent text-text-secondary border border-transparent hover:text-text-primary hover:bg-bg-hover',
  danger:
    'bg-status-error/10 text-status-error border border-status-error/30 hover:bg-status-error/20',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-2 py-1 text-[length:var(--font-size-xs)]',
  md: 'px-3 py-1.5 text-[length:var(--font-size-sm)]',
  lg: 'px-4 py-2 text-[length:var(--font-size-base)]',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] font-mono uppercase tracking-wider transition-all duration-[var(--duration-base)] ease-[var(--ease-out-expo)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
