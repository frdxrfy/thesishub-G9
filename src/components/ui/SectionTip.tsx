import { useState } from 'react'
import { HelpCircle, X } from 'lucide-react'

/**
 * Minimalist 1-line Notion-style tutorial hint explaining what a section provides.
 * Dismissible with a single click, and re-openable via a subtle "?" button.
 */
export function SectionTip({
  id,
  text,
}: {
  id: string
  text: string
}) {
  const [visible, setVisible] = useState(true)

  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        aria-label={`Show guide for ${id}`}
        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
      >
        <HelpCircle className="h-3 w-3" aria-hidden="true" />
        <span>Guide</span>
      </button>
    )
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs text-[var(--text-subtle)]">
      <span className="inline-flex items-center gap-2 min-w-0">
        <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
        <span>{text}</span>
      </span>
      <button
        type="button"
        aria-label={`Hide guide for ${id}`}
        onClick={() => setVisible(false)}
        className="shrink-0 rounded p-0.5 text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
      >
        <X className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  )
}
