import React, { useEffect, useState } from 'react'
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Info,
  Mail,
  Plug,
  Plus,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react'
import type {
  MatchAnalysis,
  PersonaProfile,
  ResearchTeam,
  ThesisTopic,
  University,
  UploadedPdfDoc,
} from '../../types/thesis'
import { UniversityLogo } from '../brand/BrandMarks'
import { PdfDropZone } from '../ui/PdfDropZone'
import { Badge, Button } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

export function AskMatcherView({
  queryInput,
  onQueryInputChange,
  onSubmitQuery,
  onClearQuery,
  analysis,
  persona,
  universities,
  shortlistIds,
  uploadedPdfs,
  onAddPdf,
  onRemovePdf,
  totalOpenTopics,
  openTeamsCount,
  outreachCount,
  onToggleShortlist,
  onInspectTopic,
  onStartOutreach,
  onOpenLabDirectory,
  onOpenAllTopics,
  mcpSummary,
  onOpenMcp,
}: {
  queryInput: string
  onQueryInputChange: (value: string) => void
  onSubmitQuery: (query: string) => void
  onClearQuery: () => void
  analysis: MatchAnalysis | null
  persona: PersonaProfile
  universities: University[]
  shortlistIds: string[]
  uploadedPdfs: UploadedPdfDoc[]
  onAddPdf: (doc: UploadedPdfDoc) => void
  onRemovePdf: (id: string) => void
  totalOpenTopics: number
  openTeamsCount: number
  outreachCount: number
  onToggleShortlist: (topicId: string) => void
  onInspectTopic: (topic: ThesisTopic) => void
  onStartOutreach: (team: ResearchTeam, topic?: ThesisTopic, draftIdea?: string) => void
  onOpenLabDirectory: (teamId: string) => void
  onOpenAllTopics: () => void
  mcpSummary: string
  onOpenMcp: () => void
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showQuestions, setShowQuestions] = useState(false)
  const [showTopics, setShowTopics] = useState(false)
  const [showPdfDrop, setShowPdfDrop] = useState(false)

  const uniMap = new Map(universities.map((u) => [u.id, u]))

  // Reset progressive sections whenever the active query changes so the page builds cleanly step by step
  useEffect(() => {
    setShowQuestions(false)
    setShowTopics(false)
  }, [analysis?.query])

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    onSubmitQuery(queryInput)
  }

  const handleCopyEmail = (teamId: string, email: string) => {
    void navigator.clipboard?.writeText(email).catch(() => {})
    setCopiedId(teamId)
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === teamId ? null : cur))
    }, 1800)
  }

  const hasResults = Boolean(analysis && analysis.query && analysis.hasExactSignal)

  return (
    <div className="space-y-6">
      {/* Calm Header */}
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)] sm:text-[30px]">
            What do you want to research?
          </h1>
          <p className="text-sm text-[var(--text-subtle)]">
            Ask a topic or drop a PDF. Results build step by step.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMcp}
          className="notion-hover-row inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-default)]"
        >
          <Plug className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            <strong>MCP:</strong> {mcpSummary || 'Connect your AI'}
          </span>
        </button>
      </header>

      {/* Progressive Step Breadcrumb (visible once user starts searching) */}
      {hasResults && (
        <div
          aria-label="Matching progress"
          className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-subtle)]"
        >
          <Badge tone="blue">1. Topic</Badge>
          <span>/</span>
          <Badge tone="green">2. Labs ({analysis?.teamMatches.length})</Badge>
          <span>/</span>
          <Badge tone={showQuestions ? 'purple' : 'neutral'}>
            3. Questions {showQuestions ? '(open)' : ''}
          </Badge>
          <span>/</span>
          <Badge tone={showTopics ? 'blue' : 'neutral'}>
            4. Topics {showTopics ? '(open)' : ''}
          </Badge>
        </div>
      )}

      {/* Primary Natural-Language Prompt Card */}
      <section aria-label="Thesis topic search">
        <form
          onSubmit={handleFormSubmit}
          className="rounded-lg border border-[var(--border-default)] bg-[var(--surface-base)] p-3.5 space-y-3"
        >
          <label htmlFor="nl-thesis-query" className="sr-only">
            Thesis topic or interest
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-subtle)]"
                aria-hidden="true"
              />
              <input
                id="nl-thesis-query"
                type="text"
                value={queryInput}
                onChange={(e) => onQueryInputChange(e.target.value)}
                placeholder="e.g. LLMs and medical data, or sustainability & AI..."
                className="h-[var(--control-md)] w-full rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] pl-9 pr-3 text-sm text-[var(--text-default)] placeholder:text-[var(--text-placeholder)]"
              />
            </div>
            <div className="flex items-center gap-2">
              {queryInput.trim().length > 0 && (
                <Button variant="ghost" size="md" onClick={onClearQuery} aria-label="Clear thesis query">
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </Button>
              )}
              <Button type="submit" variant="primary" size="md">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Match labs</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {persona.suggestedQueries.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    onQueryInputChange(suggestion)
                    onSubmitQuery(suggestion)
                  }}
                  className="notion-hover-row rounded border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1 text-left text-xs text-[var(--text-default)]"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-expanded={showPdfDrop || uploadedPdfs.length > 0}
              onClick={() => setShowPdfDrop((prev) => !prev)}
              className="notion-link text-xs font-medium"
            >
              {showPdfDrop || uploadedPdfs.length > 0
                ? 'Hide PDF drop'
                : '+ Drop CV or paper PDF'}
            </button>
          </div>

          {(showPdfDrop || uploadedPdfs.length > 0) && (
            <PdfDropZone
              compact
              docs={uploadedPdfs}
              onAddDoc={onAddPdf}
              onRemoveDoc={onRemovePdf}
              onMatchFromPdf={(extracted) => {
                onQueryInputChange(extracted)
                onSubmitQuery(extracted)
              }}
            />
          )}
        </form>
      </section>

      {/* Stage 0: Calm Onboarding Tutorial (shown before user runs a search) */}
      {!analysis || !analysis.query ? (
        <section aria-label="How Ask & Match works" className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
              <div className="text-xs font-semibold text-[var(--text-default)]">
                1. Ask or drop a PDF
              </div>
              <p className="text-xs text-[var(--text-subtle)]">
                Matches open USI, IDSIA, ETH & EPFL labs.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
              <div className="text-xs font-semibold text-[var(--text-default)]">
                2. Unlock question ideas
              </div>
              <p className="text-xs text-[var(--text-subtle)]">
                Turns broad interests into 1-semester scopes.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5 space-y-1">
              <div className="text-xs font-semibold text-[var(--text-default)]">
                3. Contact directly
              </div>
              <p className="text-xs text-[var(--text-subtle)]">
                Copy lab emails or send a structured request.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-subtle)]">
            <span className="tabular-nums">
              {totalOpenTopics} open topics · {openTeamsCount} open labs · {shortlistIds.length} shortlisted · {outreachCount} outreach
            </span>
            <button
              type="button"
              onClick={onOpenAllTopics}
              className="notion-link font-medium"
            >
              Browse all topics
            </button>
          </div>
        </section>
      ) : !analysis.hasExactSignal ? (
        <section
          role="status"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-limited-text)]" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[var(--text-default)]">
                  No labs matched “{analysis.query.slice(0, 60)}
                  {analysis.query.length > 60 ? '...' : ''}”
                </h2>
                <p className="text-xs text-[var(--text-subtle)]">
                  Try broader terms like LLMs, medical, sustainability, HCI, or software.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={onClearQuery}>
                Reset
              </Button>
              <Button variant="ghost" size="sm" onClick={onOpenAllTopics}>
                All topics
              </Button>
            </div>
          </div>
        </section>
      ) : (
        /* Progressive Result Stages */
        <div className="space-y-5">
          {analysis.interdisciplinaryNote && (
            <div className="flex items-center gap-2 rounded-md bg-[var(--accent-soft)] px-3 py-2 text-xs text-[var(--accent-soft-text)]">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{analysis.interdisciplinaryNote}</span>
            </div>
          )}

          {/* Stage 1: Best-Fit Labs & Contacts */}
          <section className="space-y-2.5" aria-labelledby="matched-teams-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="matched-teams-heading" className="text-sm font-semibold text-[var(--text-default)]">
                Best-fit labs & contacts ({analysis.teamMatches.length})
              </h2>
            </div>

            <SectionTip
              id="matched-labs"
              text="Ranked by fit and open slots. Copy a lab email, draft outreach, or unlock question ideas below."
            />

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {analysis.teamMatches.slice(0, 4).map(({ team, score, matchedTerms, matchingTopics }) => {
                const uni = uniMap.get(team.universityId)
                const isCopied = copiedId === team.id
                const slotBadge =
                  team.openSlots > 1 ? (
                    <Badge tone="green" icon={<CheckCircle2 className="h-3 w-3" />}>
                      {team.openSlots} open
                    </Badge>
                  ) : team.openSlots === 1 ? (
                    <Badge tone="amber" icon={<AlertCircle className="h-3 w-3" />}>
                      1 left
                    </Badge>
                  ) : (
                    <Badge tone="red" icon={<XCircle className="h-3 w-3" />}>
                      Full
                    </Badge>
                  )

                return (
                  <article
                    key={team.id}
                    className="flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-base)] p-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-1">
                          <UniversityLogo universityId={team.universityId} variant="card" />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs text-[var(--text-subtle)]">
                              {uni?.shortName} · {team.faculty}
                            </div>
                            <h3 className="mt-0.5 text-sm font-semibold leading-snug text-[var(--text-default)]">
                              <a
                                href={team.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="hover:underline"
                              >
                                {team.name}
                                <ExternalLink className="ml-1 inline h-3 w-3 align-[-1px] text-[var(--text-subtle)]" aria-hidden="true" />
                              </a>
                            </h3>
                          </div>
                        </div>
                        <Badge tone="blue" className="shrink-0">
                          {score}% fit
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-subtle)]">
                        {slotBadge}
                        <span className="font-medium text-[var(--text-default)]">{team.professor}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {team.typicalReplyDays}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs">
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

                      <div className="flex flex-wrap gap-1">
                        {matchedTerms.map((term) => (
                          <Badge key={term} tone="neutral">
                            {term}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                      <Button variant="ghost" size="sm" onClick={() => onOpenLabDirectory(team.id)}>
                        <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Lab profile</span>
                      </Button>
                      <Button
                        variant={team.openSlots > 0 ? 'primary' : 'secondary'}
                        size="sm"
                        onClick={() => onStartOutreach(team, matchingTopics[0])}
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{team.openSlots > 0 ? 'Draft outreach' : 'Waitlist'}</span>
                      </Button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          {/* Progressive Action Strip: Build Stage 2 & Stage 3 on demand */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {analysis.suggestedQuestions.length > 0 && (
              <Button
                variant={showQuestions ? 'secondary' : 'primary'}
                size="sm"
                aria-expanded={showQuestions}
                onClick={() => setShowQuestions((prev) => !prev)}
              >
                {showQuestions ? (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {showQuestions
                    ? 'Hide question ideas'
                    : `Draft 1-semester questions (${analysis.suggestedQuestions.length})`}
                </span>
              </Button>
            )}

            {analysis.topicMatches.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={showTopics}
                onClick={() => setShowTopics((prev) => !prev)}
              >
                {showTopics ? (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {showTopics
                    ? 'Hide matching topics'
                    : `Show matching topics (${analysis.topicMatches.length})`}
                </span>
              </Button>
            )}
          </div>

          {/* Stage 2: 1-Semester Research Question Ideas (revealed on demand) */}
          {showQuestions && analysis.suggestedQuestions.length > 0 && (
            <section className="space-y-2.5" aria-labelledby="rq-scaffolder-heading">
              <h2 id="rq-scaffolder-heading" className="text-sm font-semibold text-[var(--text-default)]">
                1-semester question ideas
              </h2>

              <SectionTip
                id="question-ideas"
                text="Scoped for one semester. Click Use to prefill a professor outreach draft."
              />

              <div className="space-y-2">
                {analysis.suggestedQuestions.map((rq) => (
                  <div
                    key={rq.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-medium leading-snug text-[var(--text-default)]">
                        “{rq.question}”
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-subtle)]">
                        <Badge tone="purple">{rq.method}</Badge>
                        <Badge tone={rq.feasibility === 'High' ? 'green' : 'amber'}>
                          {rq.feasibility} · ~{rq.weeksEstimate}w
                        </Badge>
                        <span>{rq.scopeAdvice}</span>
                      </div>
                    </div>
                    {analysis.teamMatches[0] && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          onStartOutreach(
                            analysis.teamMatches[0].team,
                            analysis.teamMatches[0].matchingTopics[0],
                            rq.question,
                          )
                        }
                      >
                        Use
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Stage 3: Matching Open Topics (revealed on demand) */}
          {showTopics && analysis.topicMatches.length > 0 && (
            <section className="space-y-2.5" aria-labelledby="matched-topics-heading">
              <h2 id="matched-topics-heading" className="text-sm font-semibold text-[var(--text-default)]">
                Matching topics ({analysis.topicMatches.length})
              </h2>

              <SectionTip
                id="matched-topics"
                text="Click Peek to check feasibility, starter papers, and past theses, or Save to compare."
              />

              <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-base)]">
                {analysis.topicMatches.map(({ topic, team, score }) => {
                  const saved = shortlistIds.includes(topic.id)
                  return (
                    <div
                      key={topic.id}
                      className="flex flex-col justify-between gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone="blue">{score}%</Badge>
                          <Badge tone="neutral">{topic.method}</Badge>
                          {topic.isNewFromSync && <Badge tone="purple">New</Badge>}
                          <span className="text-xs text-[var(--text-subtle)]">{team.shortName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspectTopic(topic)}
                          className="text-left text-sm font-medium leading-snug text-[var(--text-default)] hover:underline"
                        >
                          {topic.title}
                        </button>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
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
                          Peek
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
