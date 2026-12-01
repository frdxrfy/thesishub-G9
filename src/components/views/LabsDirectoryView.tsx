import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Send,
  XCircle,
} from 'lucide-react'
import type { ResearchTeam, ThesisTopic, University, UniversityId } from '../../types/thesis'
import { UniversityLogo } from '../brand/BrandMarks'
import { Badge, Button } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

export function LabsDirectoryView({
  teams,
  topics,
  universities,
  highlightTeamId,
  onInspectTopic,
  onStartOutreach,
}: {
  teams: ResearchTeam[]
  topics: ThesisTopic[]
  universities: University[]
  highlightTeamId?: string
  onInspectTopic: (topic: ThesisTopic) => void
  onStartOutreach: (team: ResearchTeam, topic?: ThesisTopic) => void
}) {
  const [selectedUni, setSelectedUni] = useState<UniversityId | 'all'>('all')
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const uniMap = useMemo(() => new Map(universities.map((u) => [u.id, u])), [universities])

  const filteredTeams = useMemo(() => {
    return teams.filter((team) => {
      if (selectedUni !== 'all' && team.universityId !== selectedUni) return false
      if (onlyOpen && team.openSlots === 0) return false
      return true
    })
  }, [teams, selectedUni, onlyOpen])

  const handleCopyEmail = (teamId: string, email: string) => {
    void navigator.clipboard?.writeText(email).catch(() => {})
    setCopiedId(teamId)
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === teamId ? null : cur))
    }, 1800)
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Research Labs & Contacts
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Direct links, supervisor contacts, and open thesis slots.
        </p>
      </header>

      <SectionTip
        id="labs"
        text="Filter by university or open slots, copy a lab email in one click, or open their official research page."
      />

      {/* Clean Text-Only University Filter Bar (logos live cleanly on the cards below) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter labs by university">
          <button
            type="button"
            aria-pressed={selectedUni === 'all'}
            onClick={() => setSelectedUni('all')}
            className={`inline-flex h-[32px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium ${
              selectedUni === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-subtle)]'
            }`}
          >
            <span>All ({teams.length})</span>
          </button>

          {universities.map((uni) => {
            const active = selectedUni === uni.id
            const count = teams.filter((t) => t.universityId === uni.id).length
            return (
              <button
                key={uni.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedUni(uni.id)}
                className={`inline-flex h-[32px] items-center gap-1.5 rounded-md border px-3 text-xs font-medium ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-soft-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--surface-base)] text-[var(--text-default)]'
                }`}
              >
                <span>{uni.shortName}</span>
                <span className="tabular-nums text-[var(--text-subtle)]">({count})</span>
              </button>
            )
          })}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-subtle)] select-none">
          <input
            type="checkbox"
            checked={onlyOpen}
            onChange={(e) => setOnlyOpen(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
          />
          <span>Open slots only</span>
        </label>
      </div>

      {/* Lab Cards Grid */}
      {filteredTeams.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 text-center text-xs text-[var(--text-subtle)]">
          No labs match this filter. Uncheck “Open slots only” to see all labs.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filteredTeams.map((team) => {
            const uni = uniMap.get(team.universityId)
            const labTopics = topics.filter((t) => t.teamId === team.id)
            const isHighlighted = highlightTeamId === team.id
            const isCopied = copiedId === team.id

            return (
              <article
                key={team.id}
                className={`flex flex-col justify-between rounded-lg border bg-[var(--surface-base)] p-4 ${
                  isHighlighted ? 'border-[var(--accent-primary)]' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="space-y-3">
                  {/* Header with University Emblem + Name + Slot Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <UniversityLogo universityId={team.universityId} variant="card" />
                      <div className="min-w-0">
                        <div className="text-xs text-[var(--text-subtle)]">
                          {uni?.shortName} · {team.faculty}
                        </div>
                        <h2 className="mt-0.5 text-sm font-semibold leading-snug text-[var(--text-default)]">
                          <a
                            href={team.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline"
                          >
                            {team.name}
                            <ExternalLink
                              className="ml-1 inline h-3 w-3 align-[-1px] text-[var(--text-subtle)]"
                              aria-hidden="true"
                            />
                          </a>
                        </h2>
                      </div>
                    </div>

                    {team.openSlots > 1 ? (
                      <Badge tone="green" icon={<CheckCircle2 className="h-3 w-3" />} className="shrink-0">
                        {team.openSlots} open
                      </Badge>
                    ) : team.openSlots === 1 ? (
                      <Badge tone="amber" icon={<AlertCircle className="h-3 w-3" />} className="shrink-0">
                        1 left
                      </Badge>
                    ) : (
                      <Badge tone="red" icon={<XCircle className="h-3 w-3" />} className="shrink-0">
                        Full
                      </Badge>
                    )}
                  </div>

                  <p className="text-xs text-[var(--text-subtle)]">{team.summary}</p>

                  {/* Direct Lab Contacts Box */}
                  <div className="space-y-1.5 rounded-md bg-[var(--surface-subtle)] p-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[var(--text-default)]">
                        {team.professor}
                        {team.coSupervisor ? ` · ${team.coSupervisor}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[var(--text-subtle)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {team.typicalReplyDays}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={`mailto:${team.email}`}
                        className="notion-link inline-flex items-center gap-1.5 font-mono text-[11px]"
                      >
                        <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{team.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyEmail(team.id, team.email)}
                        aria-label={`Copy email for ${team.shortName}`}
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-[var(--status-open-text)]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-[var(--text-subtle)]">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{team.office}</span>
                    </div>
                  </div>

                  {/* Research tags */}
                  <div className="flex flex-wrap gap-1">
                    {team.researchAreas.map((area) => (
                      <Badge key={area} tone="neutral">
                        {area}
                      </Badge>
                    ))}
                  </div>

                  {/* Published topics quick links */}
                  {labTopics.length > 0 && (
                    <div className="space-y-1 border-t border-[var(--border-subtle)] pt-2.5">
                      {labTopics.map((topic) => (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => onInspectTopic(topic)}
                          className="notion-hover-row flex w-full items-center justify-between gap-2 rounded px-2 py-1 text-left text-xs text-[var(--text-default)]"
                        >
                          <span className="truncate">{topic.title}</span>
                          <span className="shrink-0 text-[11px] text-[var(--text-subtle)]">Peek</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                  <a
                    href={team.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="notion-link inline-flex items-center gap-1 text-xs"
                  >
                    <span>Lab site</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                  <Button
                    variant={team.openSlots > 0 ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => onStartOutreach(team, labTopics[0])}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{team.openSlots > 0 ? 'Draft outreach' : 'Waitlist'}</span>
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
