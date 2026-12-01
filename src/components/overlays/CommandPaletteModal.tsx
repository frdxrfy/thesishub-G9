import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Building2, Compass, Search, Sparkles } from 'lucide-react'
import type { ResearchTeam, ThesisTopic, WorkspaceSection } from '../../types/thesis'
import { Badge, ModalOverlay } from '../ui/Primitives'

export function CommandPaletteModal({
  open,
  onClose,
  topics,
  teams,
  onNavigate,
  onInspectTopic,
  onRunNlQuery,
}: {
  open: boolean
  onClose: () => void
  topics: ThesisTopic[]
  teams: ResearchTeam[]
  onNavigate: (section: WorkspaceSection) => void
  onInspectTopic: (topic: ThesisTopic) => void
  onRunNlQuery: (query: string) => void
}) {
  const [input, setInput] = useState('')

  const q = input.trim().toLowerCase()

  const matchedTopics = useMemo(() => {
    if (!q) return topics.slice(0, 4)
    return topics
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.field.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q)),
      )
      .slice(0, 5)
  }, [topics, q])

  const matchedTeams = useMemo(() => {
    if (!q) return teams.slice(0, 3)
    return teams
      .filter(
        (tm) =>
          tm.name.toLowerCase().includes(q) ||
          tm.professor.toLowerCase().includes(q) ||
          tm.researchAreas.some((area) => area.toLowerCase().includes(q)),
      )
      .slice(0, 4)
  }, [teams, q])

  const pages: Array<{ id: WorkspaceSection; label: string; hint: string }> = [
    { id: 'matcher', label: 'Ask & Match', hint: 'Topic & lab finder' },
    { id: 'labs', label: 'Research Labs', hint: 'Logos, sites & contacts' },
    { id: 'topics', label: 'Open Topics', hint: 'Filterable topic table' },
    { id: 'shortlist', label: 'Shortlist', hint: 'Side-by-side compare' },
    { id: 'outreach', label: 'Outreach', hint: 'Requests & quick notes' },
    { id: 'timeline', label: 'Timeline', hint: 'Dates & .ics export' },
    { id: 'rules', label: 'Rules', hint: 'Verified USI FAQ' },
    { id: 'peers', label: 'Peers', hint: 'Alumni & postdocs' },
  ]

  const matchedPages = q
    ? pages.filter((p) => p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q))
    : pages.slice(0, 4)

  const handleClose = () => {
    setInput('')
    onClose()
  }

  return (
    <ModalOverlay open={open} onClose={handleClose} title="Quick search" subtitle="Jump to a page, topic, lab, or ask in plain English">
      <div className="space-y-4">
        <div className="relative">
          <label htmlFor="command-palette-input" className="sr-only">
            Search topics, labs, or enter a thesis idea
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]"
            aria-hidden="true"
          />
          <input
            id="command-palette-input"
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search topics, professors, or type a thesis idea..."
            className="h-[var(--control-md)] w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] pl-9 pr-3 text-sm text-[var(--text-default)]"
          />
        </div>

        {q.length >= 3 && (
          <button
            type="button"
            onClick={() => {
              const query = input.trim()
              handleClose()
              onRunNlQuery(query)
            }}
            className="notion-hover-row flex w-full items-center justify-between gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-3 py-2.5 text-left text-xs font-medium text-[var(--accent-soft-text)]"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Match research teams for “{input.trim()}”</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}

        {matchedPages.length > 0 && (
          <div>
            <div className="mb-1.5 text-xs font-medium text-[var(--text-subtle)]">Pages</div>
            <div className="space-y-0.5">
              {matchedPages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    handleClose()
                    onNavigate(p.id)
                  }}
                  className="notion-hover-row flex w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left text-sm"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--text-default)]">
                    <Compass className="h-3.5 w-3.5 text-[var(--text-subtle)]" aria-hidden="true" />
                    <span>{p.label}</span>
                  </span>
                  <span className="text-xs text-[var(--text-subtle)]">{p.hint}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {matchedTopics.length > 0 && (
          <div>
            <div className="mb-1.5 text-xs font-medium text-[var(--text-subtle)]">Topics</div>
            <div className="space-y-0.5">
              {matchedTopics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => {
                    handleClose()
                    onInspectTopic(topic)
                  }}
                  className="notion-hover-row flex w-full items-start justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left text-xs"
                >
                  <span className="inline-flex items-start gap-2 font-medium text-[var(--text-default)]">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)]" aria-hidden="true" />
                    <span>{topic.title}</span>
                  </span>
                  <Badge tone={topic.openSlots > 0 ? 'green' : 'red'} className="shrink-0">
                    {topic.openSlots > 0 ? `${topic.openSlots} open` : 'Full'}
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {matchedTeams.length > 0 && (
          <div>
            <div className="mb-1.5 text-xs font-medium text-[var(--text-subtle)]">Research labs</div>
            <div className="space-y-0.5">
              {matchedTeams.map((team) => (
                <button
                  key={team.id}
                  type="button"
                  onClick={() => {
                    handleClose()
                    onNavigate('labs')
                  }}
                  className="notion-hover-row flex w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-left text-xs"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[var(--text-default)]">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)]" aria-hidden="true" />
                    <span>{team.name}</span>
                  </span>
                  <span className="text-[var(--text-subtle)]">{team.professor}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {matchedPages.length === 0 && matchedTopics.length === 0 && matchedTeams.length === 0 && (
          <p className="py-4 text-center text-xs text-[var(--text-subtle)]">
            No direct page or topic title matched. Click “Match research teams” above to search in natural language.
          </p>
        )}
      </div>
    </ModalOverlay>
  )
}
