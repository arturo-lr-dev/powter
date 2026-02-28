import { type InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label
            htmlFor={inputId}
            className="font-mono text-[length:var(--font-size-xs)] uppercase tracking-wider text-text-secondary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`rounded-[var(--radius-sm)] border border-border-default bg-bg-surface px-3 py-1.5 font-mono text-[length:var(--font-size-sm)] text-text-primary caret-accent-cyan outline-none transition-all duration-[var(--duration-base)] placeholder:text-text-muted focus:border-border-active focus:shadow-[0_0_0_1px_var(--color-glow-primary),0_0_15px_-3px_var(--color-glow-primary)] ${error ? 'border-status-error' : ''} ${className}`}
          {...props}
        />
        {error && (
          <span className="font-mono text-[length:var(--font-size-xs)] text-status-error">
            {error}
          </span>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
