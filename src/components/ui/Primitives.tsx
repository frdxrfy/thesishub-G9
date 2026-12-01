import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md'
  pending?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    pending = false,
    type = 'button',
    className = '',
    onClick,
    children,
    disabled,
    ...rest
  },
  ref,
) {
  const isBlocked = Boolean(disabled || pending)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isBlocked) {
      event.preventDefault()
      return
    }
    onClick?.(event)
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={pending ? 'true' : undefined}
      aria-busy={pending ? 'true' : undefined}
      onClick={handleClick}
      className={`btn-base btn-${variant} btn-${size} ${className}`.trim()}
      {...rest}
    >
      {pending && <span className="spinner-ring" aria-hidden="true" />}
      {children}
    </button>
  )
})

export type BadgeTone = 'neutral' | 'blue' | 'green' | 'amber' | 'red' | 'purple'

const BADGE_STYLES: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: 'var(--surface-hover)', fg: 'var(--text-default)' },
  blue: { bg: 'var(--accent-soft)', fg: 'var(--accent-soft-text)' },
  green: { bg: 'var(--status-open-bg)', fg: 'var(--status-open-text)' },
  amber: { bg: 'var(--status-limited-bg)', fg: 'var(--status-limited-text)' },
  red: { bg: 'var(--status-full-bg)', fg: 'var(--status-full-text)' },
  purple: { bg: 'var(--status-purple-bg)', fg: 'var(--status-purple-text)' },
}

export function Badge({
  tone = 'neutral',
  icon,
  children,
  className = '',
}: {
  tone?: BadgeTone
  icon?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const palette = BADGE_STYLES[tone]
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] px-2 py-0.5 text-xs font-medium leading-tight tabular-nums ${className}`.trim()}
      style={{ backgroundColor: palette.bg, color: palette.fg }}
    >
      {icon && <span className="inline-flex shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  )
}

export function EmptyValue() {
  return (
    <span className="text-[var(--text-placeholder)]" aria-label="None">
      None
    </span>
  )
}

export function ModalOverlay({
  open,
  onClose,
  title,
  subtitle,
  variant = 'modal',
  pending = false,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  variant?: 'modal' | 'drawer'
  pending?: boolean
  children: React.ReactNode
}) {
  const openerRef = useRef<HTMLElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const titleId = `overlay-title-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  useEffect(() => {
    if (!open) return
    openerRef.current = document.activeElement as HTMLElement | null

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.requestAnimationFrame(() => {
      panelRef.current?.focus()
    })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (openerRef.current && document.contains(openerRef.current)) {
        openerRef.current.focus()
      }
    }
  }, [open, onClose, pending])

  if (!open) return null

  const isDrawer = variant === 'drawer'

  return (
    <div
      className={`fixed inset-0 z-50 flex ${
        isDrawer ? 'justify-end' : 'items-center justify-center p-4'
      } animate-overlay`}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={`Dismiss ${title}`}
        disabled={pending}
        onClick={onClose}
        className="fixed inset-0 border-0 p-0"
        style={{ backgroundColor: 'var(--surface-backdrop)' }}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative z-10 flex flex-col bg-[var(--surface-raised)] text-[var(--text-default)] focus:outline-none ${
          isDrawer
            ? 'h-[100dvh] w-full max-w-[600px] animate-drawer'
            : 'w-full max-w-[580px] rounded-lg animate-modal'
        }`}
        style={{
          boxShadow: 'var(--shadow-overlay)',
          maxHeight: isDrawer ? '100dvh' : 'calc(100dvh - 2rem)',
        }}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="text-base font-semibold leading-snug text-[var(--text-default)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-subtle)]">{subtitle}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Close ${title}`}
            disabled={pending}
            onClick={onClose}
            className="shrink-0 px-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className="scroll-panel flex-1 px-5 py-4">{children}</div>
      </div>
    </div>
  )
}
