import React, { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  MessageSquare,
  Send,
  XCircle,
} from 'lucide-react'
import type { OutreachRequest, OutreachStatus } from '../../types/thesis'
import { Badge, Button } from '../ui/Primitives'
import type { BadgeTone } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

const STATUS_META: Record<
  OutreachStatus,
  { label: string; tone: BadgeTone; icon: React.ReactNode }
> = {
  draft: { label: 'Draft', tone: 'neutral', icon: <FileEdit className="h-3 w-3" /> },
  sent: { label: 'Sent', tone: 'blue', icon: <Send className="h-3 w-3" /> },
  read: { label: 'Read by lab', tone: 'purple', icon: <Eye className="h-3 w-3" /> },
  accepted: { label: 'Accepted', tone: 'green', icon: <CheckCircle2 className="h-3 w-3" /> },
  declined: { label: 'Declined', tone: 'red', icon: <XCircle className="h-3 w-3" /> },
}

export function OutreachTrackerView({
  requests,
  onUpdateStatus,
  onAddQuickQuestion,
  onExploreLabs,
}: {
  requests: OutreachRequest[]
  onUpdateStatus: (requestId: string, status: OutreachStatus) => void
  onAddQuickQuestion: (requestId: string, question: string) => void
  onExploreLabs: () => void
}) {
  const [questionDrafts, setQuestionDrafts] = useState<Record<string, string>>({})

  const handleQuestionSubmit = (requestId: string, event: React.FormEvent) => {
    event.preventDefault()
    const text = (questionDrafts[requestId] ?? '').trim()
    if (!text) return
    onAddQuickQuestion(requestId, text)
    setQuestionDrafts((prev) => ({ ...prev, [requestId]: '' }))
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Outreach Tracker
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Track professor requests and send short questions.
        </p>
      </header>

      <SectionTip
        id="outreach"
        text="Update reply status in one place instead of spreadsheets, and ask quick scope questions without formal emails."
      />

      {requests.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 text-center">
          <Send className="mx-auto h-5 w-5 text-[var(--text-subtle)]" aria-hidden="true" />
          <h2 className="mt-2 text-sm font-semibold text-[var(--text-default)]">
            No outreach yet
          </h2>
          <p className="mt-1 text-xs text-[var(--text-subtle)]">
            Match a lab first to draft a structured request.
          </p>
          <div className="mt-3">
            <Button variant="primary" size="sm" onClick={onExploreLabs}>
              Find a lab
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const meta = STATUS_META[req.status]
            return (
              <article
                key={req.id}
                className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-[var(--text-default)]">
                        {req.professorName}
                      </h2>
                      <Badge tone={meta.tone} icon={meta.icon}>
                        {meta.label}
                      </Badge>
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--text-subtle)]">
                      {req.labName} · Target start {req.targetStart} · Updated {req.updatedAt}
                    </div>
                  </div>

                  {/* Clean status selector for tracking or demoing transitions */}
                  <div className="flex items-center gap-2">
                    <label htmlFor={`status-${req.id}`} className="text-xs text-[var(--text-subtle)]">
                      Status
                    </label>
                    <select
                      id={`status-${req.id}`}
                      value={req.status}
                      onChange={(e) => onUpdateStatus(req.id, e.target.value as OutreachStatus)}
                      className="h-[var(--control-sm)] rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-2 text-xs text-[var(--text-default)]"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="read">Read by lab</option>
                      <option value="accepted">Accepted</option>
                      <option value="declined">Declined</option>
                    </select>
                  </div>
                </div>

                <div className="rounded-[6px] bg-[var(--surface-subtle)] p-3 text-xs space-y-1.5">
                  <div>
                    <span className="font-medium text-[var(--text-default)]">Idea: </span>
                    <span className="text-[var(--text-default)]">{req.researchIdea}</span>
                  </div>
                  <div>
                    <span className="font-medium text-[var(--text-subtle)]">Background: </span>
                    <span className="text-[var(--text-subtle)]">{req.backgroundSummary}</span>
                  </div>
                  {req.attachments && req.attachments.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="font-medium text-[var(--text-subtle)]">PDFs:</span>
                      {req.attachments.map((file) => (
                        <Badge key={file} tone="blue">
                          {file}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {req.status === 'declined' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] bg-[var(--status-full-bg)] px-3 py-2 text-xs text-[var(--status-full-text)]">
                    <span>
                      This lab declined or ran out of slots. Jump back to Ask & Match to pick your next best fit without starting over.
                    </span>
                    <Button variant="secondary" size="sm" onClick={onExploreLabs}>
                      Find next lab
                    </Button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-xs text-[var(--text-subtle)]">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{req.etiquetteTip}</span>
                </div>

                {/* Low-friction quick questions thread (Req 5.3) */}
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-default)]">
                    <MessageSquare className="h-3.5 w-3.5 text-[var(--text-subtle)]" aria-hidden="true" />
                    <span>Quick questions (no formal email needed)</span>
                  </div>

                  {req.quickQuestions.length > 0 && (
                    <div className="space-y-2">
                      {req.quickQuestions.map((qq) => (
                        <div
                          key={qq.id}
                          className="rounded-[6px] border border-[var(--border-subtle)] p-2.5 text-xs space-y-1"
                        >
                          <div className="font-medium text-[var(--text-default)]">
                            You ({qq.askedAt}): {qq.question}
                          </div>
                          {qq.reply && (
                            <div className="text-[var(--text-subtle)]">
                              Reply: {qq.reply}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleQuestionSubmit(req.id, e)}
                    className="flex flex-col gap-2 sm:flex-row"
                  >
                    <label htmlFor={`qq-input-${req.id}`} className="sr-only">
                      Ask a short question to {req.professorName}
                    </label>
                    <input
                      id={`qq-input-${req.id}`}
                      type="text"
                      value={questionDrafts[req.id] ?? ''}
                      onChange={(e) =>
                        setQuestionDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                      }
                      placeholder="Ask a quick scope, dataset, or timeline question..."
                      className="h-[var(--control-sm)] flex-1 rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 text-xs text-[var(--text-default)]"
                    />
                    <Button type="submit" variant="secondary" size="sm">
                      Send quick note
                    </Button>
                  </form>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
