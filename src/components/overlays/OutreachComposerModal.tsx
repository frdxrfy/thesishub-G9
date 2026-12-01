import React, { useEffect, useState } from 'react'
import { Info, Send } from 'lucide-react'
import type {
  OutreachRequest,
  PersonaProfile,
  ResearchTeam,
  ThesisTopic,
  UploadedPdfDoc,
} from '../../types/thesis'
import { PdfDropZone } from '../ui/PdfDropZone'
import { Button, ModalOverlay } from '../ui/Primitives'

export function OutreachComposerModal({
  open,
  team,
  topic,
  persona,
  initialIdea,
  uploadedPdfs,
  onAddPdf,
  onRemovePdf,
  onClose,
  onSubmit,
}: {
  open: boolean
  team: ResearchTeam | null
  topic?: ThesisTopic | null
  persona: PersonaProfile
  initialIdea?: string
  uploadedPdfs: UploadedPdfDoc[]
  onAddPdf: (doc: UploadedPdfDoc) => void
  onRemovePdf: (id: string) => void
  onClose: () => void
  onSubmit: (request: OutreachRequest) => void
}) {
  const [researchIdea, setResearchIdea] = useState('')
  const [background, setBackground] = useState('')
  const [targetStart, setTargetStart] = useState('2027-02-15')
  const [touched, setTouched] = useState<{ idea?: boolean; background?: boolean }>({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open || !team) return
    setResearchIdea(
      initialIdea ||
        (topic
          ? `Interested in "${topic.title}". Would like to discuss scoping it for a ${topic.timeframeMonths}-month Master's thesis.`
          : `Exploring a thesis on ${persona.broadInterest.toLowerCase()} aligned with ${team.shortName}.`),
    )
    setBackground(
      `${persona.semester} ${persona.programme} at ${persona.university}. Goal: ${persona.goal}`,
    )
    setTargetStart('2027-02-15')
    setTouched({})
    setSubmitting(false)
  }, [open, team, topic, persona, initialIdea])

  const ideaError =
    touched.idea && researchIdea.trim().length < 15
      ? 'Write at least 15 characters describing your topic interest or question.'
      : undefined
  const backgroundError =
    touched.background && background.trim().length < 10
      ? 'Add a brief sentence about your study programme and skills.'
      : undefined

  const handleSave = (asDraft: boolean, event?: React.FormEvent) => {
    event?.preventDefault()
    if (!team || submitting) return

    setTouched({ idea: true, background: true })
    if (researchIdea.trim().length < 15 || background.trim().length < 10) {
      return
    }

    setSubmitting(true)
    const todayIso = '2026-12-01'
    const newReq: OutreachRequest = {
      id: `out-${Date.now()}`,
      topicId: topic?.id,
      teamId: team.id,
      professorName: team.professor,
      labName: team.name,
      researchIdea: researchIdea.trim(),
      backgroundSummary: background.trim(),
      targetStart,
      status: asDraft ? 'draft' : 'sent',
      updatedAt: todayIso,
      etiquetteTip: team.contactEtiquette,
      attachments: uploadedPdfs.map((d) => d.name),
      quickQuestions: [],
    }
    onSubmit(newReq)
    setSubmitting(false)
    onClose()
  }

  return (
    <ModalOverlay
      open={open && Boolean(team)}
      onClose={onClose}
      pending={submitting}
      title={team ? `Contact ${team.professor}` : 'Structured contact request'}
      subtitle={team ? `${team.name} · replies in ${team.typicalReplyDays}` : undefined}
    >
      {team && (
        <form onSubmit={(e) => handleSave(false, e)} className="space-y-4" noValidate>
          <div className="flex items-start gap-2.5 rounded-[6px] bg-[var(--surface-subtle)] p-3 text-xs">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <div>
              <div className="font-medium text-[var(--text-default)]">Lab etiquette note</div>
              <p className="mt-0.5 text-[var(--text-subtle)]">{team.contactEtiquette}</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="outreach-idea"
              className="mb-1 block text-xs font-medium text-[var(--text-default)]"
            >
              Topic interest or draft research question
            </label>
            <textarea
              id="outreach-idea"
              rows={3}
              value={researchIdea}
              onChange={(e) => setResearchIdea(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, idea: true }))}
              aria-invalid={Boolean(ideaError)}
              aria-describedby={ideaError ? 'outreach-idea-error' : undefined}
              className="w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-2 text-sm text-[var(--text-default)]"
            />
            {ideaError && (
              <p id="outreach-idea-error" className="mt-1 text-xs text-[var(--status-danger)]">
                {ideaError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="outreach-background"
              className="mb-1 block text-xs font-medium text-[var(--text-default)]"
            >
              Short background (prefilled from your profile)
            </label>
            <textarea
              id="outreach-background"
              rows={2}
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, background: true }))}
              aria-invalid={Boolean(backgroundError)}
              aria-describedby={backgroundError ? 'outreach-bg-error' : undefined}
              className="w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-2 text-sm text-[var(--text-default)]"
            />
            {backgroundError && (
              <p id="outreach-bg-error" className="mt-1 text-xs text-[var(--status-danger)]">
                {backgroundError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="outreach-start"
              className="mb-1 block text-xs font-medium text-[var(--text-default)]"
            >
              Target start date (optional)
            </label>
            <input
              id="outreach-start"
              type="date"
              value={targetStart}
              onChange={(e) => setTargetStart(e.target.value)}
              className="h-[var(--control-md)] rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 text-sm tabular-nums text-[var(--text-default)]"
            />
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-[var(--text-default)]">
              Attach PDFs (optional)
            </div>
            <PdfDropZone
              compact
              docs={uploadedPdfs}
              onAddDoc={onAddPdf}
              onRemoveDoc={onRemovePdf}
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
            <Button variant="ghost" size="md" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="md"
              pending={submitting}
              onClick={() => handleSave(true)}
            >
              Save draft
            </Button>
            <Button type="submit" variant="primary" size="md" pending={submitting}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send request</span>
            </Button>
          </div>
        </form>
      )}
    </ModalOverlay>
  )
}
