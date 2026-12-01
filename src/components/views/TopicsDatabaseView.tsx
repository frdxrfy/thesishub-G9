import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  LayoutGrid,
  RotateCcw,
  Search,
  Table2,
  XCircle,
} from 'lucide-react'
import type { ResearchTeam, ThesisMethod, ThesisTopic, University, UniversityId } from '../../types/thesis'
import { Badge, Button } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

const METHODS: ThesisMethod[] = ['Empirical', 'Design & Build', 'Mixed Methods', 'Qualitative', 'Theoretical']

export function TopicsDatabaseView({
  topics,
  teams,
  universities,
  shortlistIds,
  onToggleShortlist,
  onInspectTopic,
}: {
  topics: ThesisTopic[]
  teams: ResearchTeam[]
  universities: University[]
  shortlistIds: string[]
  onToggleShortlist: (topicId: string) => void
  onInspectTopic: (topic: ThesisTopic) => void
}) {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table')
  const [searchText, setSearchText] = useState('')
  const [selectedUni, setSelectedUni] = useState<UniversityId | ''>('')
  const [selectedMethod, setSelectedMethod] = useState<ThesisMethod | ''>('')
  const [onlyOpen, setOnlyOpen] = useState(false)

  const teamMap = useMemo(() => new Map(teams.map((t) => [t.id, t])), [teams])
  const uniMap = useMemo(() => new Map(universities.map((u) => [u.id, u])), [universities])

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    return topics.filter((topic) => {
      if (selectedUni && topic.universityId !== selectedUni) return false
      if (selectedMethod && topic.method !== selectedMethod) return false
      if (onlyOpen && topic.openSlots === 0) return false
      if (!q) return true
      const team = teamMap.get(topic.teamId)
      const haystack = [
        topic.title,
        topic.field,
        topic.description,
        topic.faculty,
        ...topic.tags,
        ...topic.skillsRequired,
        team?.name ?? '',
        team?.professor ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [topics, teamMap, searchText, selectedUni, selectedMethod, onlyOpen])

  const hasFilters = Boolean(searchText.trim() || selectedUni || selectedMethod || onlyOpen)

  const resetFilters = () => {
    setSearchText('')
    setSelectedUni('')
    setSelectedMethod('')
    setOnlyOpen(false)
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Open Topics & Labs
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Indexed USI, IDSIA, ETH & EPFL projects.
        </p>
      </header>

      <SectionTip
        id="topics"
        text="Switch between Table and Cards, filter by open slots, or click any title to inspect feasibility and starter papers."
      />

      {/* Notion Database Toolbar */}
      <div className="flex flex-col gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* View tabs */}
          <div
            className="inline-flex rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-0.5"
            role="group"
            aria-label="Database layout"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
              className={`inline-flex h-[28px] items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-medium ${
                viewMode === 'table'
                  ? 'bg-[var(--surface-hover)] text-[var(--text-default)]'
                  : 'text-[var(--text-subtle)]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Table</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => setViewMode('cards')}
              className={`inline-flex h-[28px] items-center gap-1.5 rounded-[4px] px-2.5 text-xs font-medium ${
                viewMode === 'cards'
                  ? 'bg-[var(--surface-hover)] text-[var(--text-default)]'
                  : 'text-[var(--text-subtle)]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-subtle)]">
            <span className="tabular-nums">
              Showing {filtered.length} of {topics.length} topics
            </span>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filters</span>
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <label htmlFor="db-search" className="sr-only">
              Filter topics by keyword
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-subtle)]"
              aria-hidden="true"
            />
            <input
              id="db-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter keyword, professor, skill..."
              className="h-[var(--control-sm)] w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] pl-8 pr-2.5 text-xs text-[var(--text-default)]"
            />
          </div>

          <div>
            <label htmlFor="db-uni" className="sr-only">
              Filter by university
            </label>
            <select
              id="db-uni"
              value={selectedUni}
              onChange={(e) => setSelectedUni(e.target.value as UniversityId | '')}
              className="h-[var(--control-sm)] w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-2.5 text-xs text-[var(--text-default)]"
            >
              <option value="">All universities</option>
              {universities.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.shortName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="db-method" className="sr-only">
              Filter by research method
            </label>
            <select
              id="db-method"
              value={selectedMethod}
              onChange={(e) => setSelectedMethod(e.target.value as ThesisMethod | '')}
              className="h-[var(--control-sm)] w-full rounded-[6px] border border-[var(--border-default)] bg-[var(--surface-base)] px-2.5 text-xs text-[var(--text-default)]"
            >
              <option value="">All methods</option>
              {METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <label className="flex h-[var(--control-sm)] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-base)] px-3 text-xs text-[var(--text-default)] select-none">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(e) => setOnlyOpen(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
            />
            <span>Open slots only</span>
          </label>
        </div>
      </div>

      {/* Empty Filter Result */}
      {filtered.length === 0 ? (
        <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-8 text-center">
          <p className="text-sm font-medium text-[var(--text-default)]">
            No topics match these filters
          </p>
          <p className="mt-1 text-xs text-[var(--text-subtle)]">
            Clear one or more filters to view all indexed USI and Swiss partner thesis topics.
          </p>
          <div className="mt-3">
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* Authentic Notion Database Table (real <table>, responsive scroller) */
        <div className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)]">
          <table className="notion-table min-w-[740px]">
            <thead>
              <tr>
                <th scope="col" className="w-[38%]">Topic</th>
                <th scope="col">Lab & Supervisor</th>
                <th scope="col">Method</th>
                <th scope="col">Feasibility</th>
                <th scope="col">Slots & Deadline</th>
                <th scope="col" className="text-right">Shortlist</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((topic) => {
                const team = teamMap.get(topic.teamId)!
                const uni = uniMap.get(topic.universityId)
                const saved = shortlistIds.includes(topic.id)

                return (
                  <tr key={topic.id} className="notion-hover-row">
                    <td>
                      <button
                        type="button"
                        onClick={() => onInspectTopic(topic)}
                        className="text-left text-sm font-medium leading-snug text-[var(--text-default)] hover:underline"
                      >
                        {topic.title}
                      </button>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {topic.isNewFromSync && <Badge tone="purple">Newly scraped</Badge>}
                        {topic.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} tone="neutral">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="text-xs">
                      <div className="font-medium text-[var(--text-default)]">{team.shortName}</div>
                      <div className="text-[var(--text-subtle)]">{team.professor}</div>
                      <div className="text-[11px] text-[var(--text-subtle)]">{uni?.shortName}</div>
                    </td>
                    <td>
                      <Badge tone="blue">{topic.method}</Badge>
                    </td>
                    <td className="text-xs">
                      <Badge
                        tone={
                          topic.feasibility === 'High'
                            ? 'green'
                            : topic.feasibility === 'Moderate'
                              ? 'amber'
                              : 'purple'
                        }
                      >
                        {topic.feasibility} · {topic.timeframeMonths}m
                      </Badge>
                    </td>
                    <td className="text-xs">
                      <div className="space-y-1">
                        {topic.openSlots > 1 ? (
                          <Badge tone="green" icon={<CheckCircle2 className="h-3 w-3" />}>
                            {topic.openSlots} open
                          </Badge>
                        ) : topic.openSlots === 1 ? (
                          <Badge tone="amber" icon={<AlertCircle className="h-3 w-3" />}>
                            1 left
                          </Badge>
                        ) : (
                          <Badge tone="red" icon={<XCircle className="h-3 w-3" />}>
                            Full
                          </Badge>
                        )}
                        <div className="whitespace-nowrap tabular-nums text-[11px] text-[var(--text-subtle)]">
                          Due {topic.selectionDeadline}
                        </div>
                      </div>
                    </td>
                    <td className="text-right">
                      <Button
                        variant={saved ? 'secondary' : 'ghost'}
                        size="sm"
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${topic.title} from shortlist` : `Save ${topic.title} to shortlist`}
                        onClick={() => onToggleShortlist(topic.id)}
                      >
                        {saved ? (
                          <BookmarkCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                        ) : (
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{saved ? 'Saved' : 'Save'}</span>
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Notion Gallery / Cards View */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((topic) => {
            const team = teamMap.get(topic.teamId)!
            const uni = uniMap.get(topic.universityId)
            const saved = shortlistIds.includes(topic.id)

            return (
              <article
                key={topic.id}
                className="flex flex-col justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)] p-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[var(--text-subtle)]">
                      {uni?.shortName} · {team.shortName}
                    </span>
                    {topic.openSlots > 1 ? (
                      <Badge tone="green" icon={<CheckCircle2 className="h-3 w-3" />}>
                        {topic.openSlots} open
                      </Badge>
                    ) : topic.openSlots === 1 ? (
                      <Badge tone="amber" icon={<AlertCircle className="h-3 w-3" />}>
                        1 left
                      </Badge>
                    ) : (
                      <Badge tone="red" icon={<XCircle className="h-3 w-3" />}>
                        Full
                      </Badge>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onInspectTopic(topic)}
                    className="text-left text-sm font-semibold leading-snug text-[var(--text-default)] hover:underline"
                  >
                    {topic.title}
                  </button>

                  <p className="text-xs leading-relaxed text-[var(--text-subtle)]">
                    {topic.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    <Badge tone="blue">{topic.method}</Badge>
                    <Badge tone="neutral">{topic.timeframeMonths} months</Badge>
                    <Badge tone={topic.feasibility === 'High' ? 'green' : 'amber'}>
                      {topic.feasibility} feasibility
                    </Badge>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <span className="text-xs text-[var(--text-subtle)]">{team.professor}</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-pressed={saved}
                      onClick={() => onToggleShortlist(topic.id)}
                    >
                      {saved ? (
                        <BookmarkCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => onInspectTopic(topic)}>
                      <span>Inspect</span>
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
