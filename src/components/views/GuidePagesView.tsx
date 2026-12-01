import React, { useState } from 'react'
import {
  Bell,
  BellOff,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Download,
  ExternalLink,
  HelpCircle,
  MessageCircle,
  Search,
  Users,
} from 'lucide-react'
import type { PeerContact, RuleItem, TimelineStep } from '../../types/thesis'
import { Badge, Button } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

export function TimelineGuideView({
  steps,
  onToggleStepStatus,
  onToggleReminder,
}: {
  steps: TimelineStep[]
  onToggleStepStatus: (stepId: string) => void
  onToggleReminder: (stepId: string) => void
}) {
  const [exported, setExported] = useState(false)
  const doneCount = steps.filter((s) => s.status === 'done').length
  const progressPct = Math.round((doneCount / Math.max(steps.length, 1)) * 100)

  const handleExportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ThesisHub USI//Master Thesis Timeline//EN',
      ...steps.flatMap((step) => {
        const ymd = step.dueDate.replace(/-/g, '')
        return [
          'BEGIN:VEVENT',
          `UID:${step.id}@thesishub.usi.ch`,
          `DTSTART;VALUE=DATE:${ymd}`,
          `SUMMARY:ThesisHub: ${step.title}`,
          `DESCRIPTION:${step.whatToSubmit}`,
          'END:VEVENT',
        ]
      }),
      'END:VCALENDAR',
    ]

    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'usi-thesis-timeline.ics'
    link.click()
    URL.revokeObjectURL(url)
    setExported(true)
    window.setTimeout(() => setExported(false), 2500)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
            Timeline & Deadlines
          </h1>
          <p className="text-sm text-[var(--text-subtle)]">
            Exact USI dates with the right campus help at each step.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExportIcs}>
          {exported ? (
            <Check className="h-3.5 w-3.5 text-[var(--status-open-text)]" aria-hidden="true" />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{exported ? 'Calendar exported' : 'Export .ics calendar'}</span>
        </Button>
      </header>

      <SectionTip
        id="timeline"
        text="Check off milestones, toggle reminders, or export all exact dates straight into your calendar."
      />

      {/* Progress graphic bar */}
      <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text-default)]">Overall thesis progress</span>
          <span className="tabular-nums text-[var(--text-subtle)]">
            {doneCount} of {steps.length} milestones completed ({progressPct}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Milestone cards */}
      <div className="space-y-3">
        {steps.map((step) => {
          const isDone = step.status === 'done'
          return (
            <div
              key={step.id}
              className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    aria-pressed={isDone}
                    aria-label={`Mark "${step.title}" as ${isDone ? 'not done' : 'done'}`}
                    onClick={() => onToggleStepStatus(step.id)}
                    className="mt-0.5 shrink-0 text-[var(--accent-primary)]"
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--status-open-text)]" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5 text-[var(--text-subtle)]" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={step.phase === 'Explore' ? 'blue' : step.phase === 'Submit' ? 'green' : 'neutral'}>
                        {step.phase}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-medium tabular-nums text-[var(--text-default)]">
                        <Calendar className="h-3.5 w-3.5 text-[var(--text-subtle)]" aria-hidden="true" />
                        Due {step.dueDate}
                      </span>
                      <span className="text-xs text-[var(--text-subtle)]">({step.relativeNote})</span>
                    </div>
                    <h2
                      className={`text-sm font-semibold ${
                        isDone ? 'line-through text-[var(--text-subtle)]' : 'text-[var(--text-default)]'
                      }`}
                    >
                      {step.title}
                    </h2>
                    <p className="text-xs text-[var(--text-subtle)]">{step.whatToSubmit}</p>
                    <div className="pt-1">
                      <a
                        href={step.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="notion-link inline-flex items-center gap-1 text-xs"
                      >
                        <span>{step.officialLabel}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  aria-pressed={step.reminderEnabled}
                  onClick={() => onToggleReminder(step.id)}
                >
                  {step.reminderEnabled ? (
                    <Bell className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{step.reminderEnabled ? 'Reminder on' : 'Remind me'}</span>
                </Button>
              </div>

              {/* Contextual university service (Req 6.1) */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-subtle)] px-3 py-2 text-xs">
                <div>
                  <span className="font-medium text-[var(--text-default)]">
                    Right help for this step: {step.serviceHelp.name}:{' '}
                  </span>
                  <span className="text-[var(--text-subtle)]">{step.serviceHelp.detail}</span>
                </div>
                <a
                  href={step.serviceHelp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="notion-link shrink-0"
                >
                  Open service
                </a>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function RulesFaqView({ rules }: { rules: RuleItem[] }) {
  const [filterText, setFilterText] = useState('')
  const [category, setCategory] = useState<string>('')

  const visible = rules.filter((r) => {
    if (category && r.category !== category) return false
    if (!filterText.trim()) return true
    const q = filterText.trim().toLowerCase()
    return (
      r.question.toLowerCase().includes(q) ||
      r.answer.toLowerCase().includes(q) ||
      r.programmeScope.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Rules & Formats
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Verified USI guidelines, formatting, and outreach etiquette.
        </p>
      </header>

      <SectionTip
        id="rules"
        text="Quick verified answers to rules normally buried in faculty PDFs. Filter by category or keyword."
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="rules-search" className="sr-only">
            Search thesis rules and FAQ
          </label>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-subtle)]"
            aria-hidden="true"
          />
          <input
            id="rules-search"
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search formatting, parallel emails, co-supervision..."
            className="h-[var(--control-sm)] w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] pl-8 pr-3 text-xs text-[var(--text-default)]"
          />
        </div>
        <select
          aria-label="Filter rules by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-[var(--control-sm)] rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-2.5 text-xs text-[var(--text-default)]"
        >
          <option value="">All categories</option>
          <option value="Etiquette">Etiquette</option>
          <option value="Formatting">Formatting</option>
          <option value="Supervision">Supervision</option>
          <option value="Deadlines">Deadlines</option>
        </select>
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 text-center text-xs text-[var(--text-subtle)]">
            No rule entries matched “{filterText}”. Try clearing the search.
          </div>
        ) : (
          visible.map((rule) => (
            <article
              key={rule.id}
              className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue" icon={<HelpCircle className="h-3 w-3" />}>
                  {rule.category}
                </Badge>
                <span className="text-xs text-[var(--text-subtle)]">{rule.programmeScope}</span>
              </div>
              <h2 className="text-sm font-semibold text-[var(--text-default)]">{rule.question}</h2>
              <p className="reading-measure text-xs leading-relaxed text-[var(--text-default)]">
                {rule.answer}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--text-subtle)]">
                <span>{rule.verifiedBy}</span>
                <a
                  href={rule.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="notion-link inline-flex items-center gap-1"
                >
                  <span>Official source</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}

export function PeersCommunityView({ peers }: { peers: PeerContact[] }) {
  const [sentNotes, setSentNotes] = useState<Record<string, string>>({})
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const handleSendNote = (peerId: string, event: React.FormEvent) => {
    event.preventDefault()
    const msg = (drafts[peerId] ?? '').trim()
    if (!msg) return
    setSentNotes((prev) => ({ ...prev, [peerId]: msg }))
    setDrafts((prev) => ({ ...prev, [peerId]: '' }))
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Peers & Mentors
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Opt-in alumni, current students, and postdocs open to quick questions.
        </p>
      </header>

      <SectionTip
        id="peers"
        text="Every mentor here opted in. Send a short question about lab culture, scope, or first emails."
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {peers.map((peer) => (
          <article
            key={peer.id}
            className="flex flex-col justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-4 space-y-3"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-default)]">{peer.name}</h2>
                  <div className="text-xs text-[var(--text-subtle)]">
                    {peer.programme} · {peer.labName}
                  </div>
                </div>
                <Badge tone={peer.role === 'Postdoc mentor' ? 'purple' : 'green'} icon={<Users className="h-3 w-3" />}>
                  {peer.role}
                </Badge>
              </div>

              <div className="rounded-[6px] bg-[var(--surface-subtle)] p-2.5 text-xs">
                <div className="font-medium text-[var(--text-default)]">Thesis: {peer.thesisTitle}</div>
                <div className="mt-0.5 text-[var(--text-subtle)]">{peer.stage}</div>
              </div>

              <div className="flex flex-wrap gap-1">
                {peer.canHelpWith.map((item) => (
                  <Badge key={item} tone="neutral">
                    {item}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-[var(--text-subtle)]">{peer.responseStyle}</p>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3">
              {sentNotes[peer.id] ? (
                <div className="flex items-center gap-1.5 rounded-[6px] bg-[var(--status-open-bg)] px-2.5 py-2 text-xs text-[var(--status-open-text)]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Note sent: “{sentNotes[peer.id]}”</span>
                </div>
              ) : (
                <form onSubmit={(e) => handleSendNote(peer.id, e)} className="flex gap-2">
                  <label htmlFor={`peer-msg-${peer.id}`} className="sr-only">
                    Send a short question to {peer.name}
                  </label>
                  <input
                    id={`peer-msg-${peer.id}`}
                    type="text"
                    value={drafts[peer.id] ?? ''}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [peer.id]: e.target.value }))}
                    placeholder={`Ask ${peer.name.split(' ')[0]} a quick question...`}
                    className="h-[var(--control-sm)] flex-1 rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-2.5 text-xs text-[var(--text-default)]"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ask</span>
                  </Button>
                </form>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
