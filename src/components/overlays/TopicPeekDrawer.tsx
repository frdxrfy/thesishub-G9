import {
  AlertCircle,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Lock,
  Mail,
  Send,
  XCircle,
} from 'lucide-react'
import type { ResearchTeam, ThesisTopic, University } from '../../types/thesis'
import { FeasibilityGraphic } from '../graphics/FeasibilityGraphic'
import { Badge, Button, ModalOverlay } from '../ui/Primitives'

export function TopicPeekDrawer({
  topic,
  team,
  university,
  isShortlisted,
  onClose,
  onToggleShortlist,
  onStartOutreach,
  onOpenLabDirectory,
}: {
  topic: ThesisTopic | null
  team: ResearchTeam | null
  university?: University
  isShortlisted: boolean
  onClose: () => void
  onToggleShortlist: (topicId: string) => void
  onStartOutreach: (team: ResearchTeam, topic: ThesisTopic) => void
  onOpenLabDirectory: (teamId: string) => void
}) {
  return (
    <ModalOverlay
      open={Boolean(topic && team)}
      onClose={onClose}
      variant="drawer"
      title={topic?.title ?? 'Topic details'}
      subtitle={
        team ? `${university?.shortName ?? ''} · ${team.name} · ${team.professor}` : undefined
      }
    >
      {topic && team && (
        <div className="space-y-5 pb-4">
          {/* Top action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => onStartOutreach(team, topic)}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{topic.openSlots > 0 ? 'Draft structured request' : 'Draft waitlist note'}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-pressed={isShortlisted}
              onClick={() => onToggleShortlist(topic.id)}
            >
              {isShortlisted ? (
                <BookmarkCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              ) : (
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isShortlisted ? 'Shortlisted' : 'Save to shortlist'}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onClose()
                onOpenLabDirectory(team.id)
              }}
            >
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lab profile</span>
            </Button>
          </div>

          {/* Notion-style property table */}
          <div className="divide-y divide-[var(--border-subtle)] rounded-[6px] border border-[var(--border-subtle)] text-sm">
            <div className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-3">
              <span className="text-xs font-medium text-[var(--text-subtle)]">Availability</span>
              <div className="sm:col-span-2">
                {topic.openSlots > 1 ? (
                  <Badge tone="green" icon={<CheckCircle2 className="h-3 w-3" />}>
                    {topic.openSlots} open slots · deadline {topic.selectionDeadline}
                  </Badge>
                ) : topic.openSlots === 1 ? (
                  <Badge tone="amber" icon={<AlertCircle className="h-3 w-3" />}>
                    1 slot left · deadline {topic.selectionDeadline}
                  </Badge>
                ) : (
                  <Badge tone="red" icon={<XCircle className="h-3 w-3" />}>
                    Currently full (0 slots open)
                  </Badge>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-3">
              <span className="text-xs font-medium text-[var(--text-subtle)]">Supervisor</span>
              <div className="sm:col-span-2">
                <div className="font-medium text-[var(--text-default)]">{team.professor}</div>
                {team.coSupervisor && (
                  <div className="text-xs text-[var(--text-subtle)]">Day-to-day: {team.coSupervisor}</div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-3">
              <span className="text-xs font-medium text-[var(--text-subtle)]">Method & timeframe</span>
              <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
                <Badge tone="blue">{topic.method}</Badge>
                <Badge tone="neutral">{topic.timeframeMonths} months</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-subtle)]">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  Replies in {team.typicalReplyDays}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-3">
              <span className="text-xs font-medium text-[var(--text-subtle)]">Needed skills</span>
              <div className="flex flex-wrap gap-1 sm:col-span-2">
                {topic.skillsRequired.map((skill) => (
                  <Badge key={skill} tone="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-3">
              <span className="text-xs font-medium text-[var(--text-subtle)]">Data & resources</span>
              <div className="text-xs leading-relaxed text-[var(--text-default)] sm:col-span-2">
                {topic.dataNeeds}
              </div>
            </div>
          </div>

          {/* Feasibility Graphic */}
          <div>
            <h3 className="mb-2 text-xs font-semibold text-[var(--text-subtle)]">
              Feasibility & scope signal
            </h3>
            <FeasibilityGraphic topic={topic} team={team} />
          </div>

          {/* Overview & Gap */}
          <div className="space-y-2.5">
            <p className="text-sm text-[var(--text-default)]">{topic.description}</p>
            <div className="flex items-start gap-2 rounded-md bg-[var(--surface-subtle)] p-2.5 text-xs text-[var(--text-default)]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                <strong>Gap:</strong> {topic.researchGapHint}
              </span>
            </div>
          </div>

          {/* Contact etiquette */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] p-3 text-xs space-y-1.5">
            <div className="font-semibold text-[var(--text-default)]">Lab contact</div>
            <p className="text-[var(--text-subtle)]">{team.contactEtiquette}</p>
            <div className="flex flex-wrap items-center gap-3 text-[var(--text-subtle)]">
              <a href={`mailto:${team.email}`} className="notion-link inline-flex items-center gap-1 font-mono text-[11px]">
                <Mail className="h-3 w-3" aria-hidden="true" />
                <span>{team.email}</span>
              </a>
              <span>{team.office}</span>
              <a href={team.sourceUrl} target="_blank" rel="noreferrer" className="notion-link inline-flex items-center gap-1">
                <span>Lab site</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Starter literature */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-subtle)]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Starter literature</span>
            </div>
            <div className="space-y-2">
              {topic.starterLiterature.map((paper) => (
                <div key={paper.title} className="rounded-md border border-[var(--border-subtle)] p-2.5 text-xs">
                  <a href={paper.url} target="_blank" rel="noreferrer" className="notion-link font-medium">
                    {paper.title}
                  </a>
                  <div className="mt-0.5 text-[var(--text-subtle)]">
                    {paper.authors} ({paper.year}) · {paper.whyRead}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Past theses */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-subtle)]">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Past theses ({topic.pastTheses.length})</span>
            </div>
            {topic.pastTheses.length > 0 ? (
              <div className="space-y-2">
                {topic.pastTheses.map((pt) => (
                  <div key={pt.id} className="rounded-md border border-[var(--border-subtle)] p-2.5 text-xs space-y-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span className="font-medium text-[var(--text-default)]">{pt.title}</span>
                      {pt.consentShared ? (
                        <Badge tone="green">Shared</Badge>
                      ) : (
                        <Badge tone="neutral" icon={<Lock className="h-3 w-3" />}>
                          Restricted
                        </Badge>
                      )}
                    </div>
                    <div className="tabular-nums text-[var(--text-subtle)]">
                      {pt.author} ({pt.year}) · {pt.pages} pp · {pt.scopeNote}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--text-subtle)]">No public examples linked yet.</p>
            )}
          </div>
        </div>
      )}
    </ModalOverlay>
  )
}
