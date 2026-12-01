import { Bookmark, Send, Trash2 } from 'lucide-react'
import type { ResearchTeam, ThesisTopic, University } from '../../types/thesis'
import { Badge, Button, EmptyValue } from '../ui/Primitives'
import { SectionTip } from '../ui/SectionTip'

export function ShortlistCompareView({
  shortlistedTopics,
  teams,
  universities,
  onRemoveShortlist,
  onInspectTopic,
  onStartOutreach,
  onBrowseTopics,
}: {
  shortlistedTopics: ThesisTopic[]
  teams: ResearchTeam[]
  universities: University[]
  onRemoveShortlist: (topicId: string) => void
  onInspectTopic: (topic: ThesisTopic) => void
  onStartOutreach: (team: ResearchTeam, topic: ThesisTopic) => void
  onBrowseTopics: () => void
}) {
  const teamMap = new Map(teams.map((t) => [t.id, t]))
  const uniMap = new Map(universities.map((u) => [u.id, u]))

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="font-[var(--font-serif)] text-2xl font-semibold tracking-tight text-[var(--text-default)]">
          Shortlist & Compare
        </h1>
        <p className="text-sm text-[var(--text-subtle)]">
          Compare saved topics side by side.
        </p>
      </header>

      <SectionTip
        id="shortlist"
        text="Weigh feasibility, reply speed, data readiness, and deadlines before contacting a supervisor."
      />

      {shortlistedTopics.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 text-center">
          <Bookmark className="mx-auto h-5 w-5 text-[var(--text-subtle)]" aria-hidden="true" />
          <h2 className="mt-2 text-sm font-semibold text-[var(--text-default)]">
            Shortlist is empty
          </h2>
          <p className="mt-1 text-xs text-[var(--text-subtle)]">
            Save 2–3 topics to compare slots, scope, and reply speed.
          </p>
          <div className="mt-3">
            <Button variant="primary" size="sm" onClick={onBrowseTopics}>
              Browse open topics
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[8px] border border-[var(--border-subtle)] bg-[var(--surface-base)]">
          <table className="notion-table min-w-[680px]">
            <thead>
              <tr>
                <th scope="col" className="w-[170px]">Criterion</th>
                {shortlistedTopics.map((topic) => (
                  <th key={topic.id} scope="col" className="min-w-[230px] whitespace-normal align-top">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onInspectTopic(topic)}
                        className="text-left text-xs font-semibold leading-snug text-[var(--text-default)] hover:underline"
                      >
                        {topic.title}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${topic.title} from shortlist`}
                        onClick={() => onRemoveShortlist(topic.id)}
                        className="shrink-0 rounded-[4px] p-1 text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-xs">
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">University & Lab</th>
                {shortlistedTopics.map((topic) => {
                  const team = teamMap.get(topic.teamId)!
                  const uni = uniMap.get(topic.universityId)
                  return (
                    <td key={topic.id}>
                      <div className="font-medium text-[var(--text-default)]">{team.shortName}</div>
                      <div className="text-[var(--text-subtle)]">{uni?.shortName}</div>
                    </td>
                  )
                })}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Supervisor & Reply</th>
                {shortlistedTopics.map((topic) => {
                  const team = teamMap.get(topic.teamId)!
                  return (
                    <td key={topic.id}>
                      <div className="font-medium text-[var(--text-default)]">{team.professor}</div>
                      <div className="text-[var(--text-subtle)]">Replies in {team.typicalReplyDays}</div>
                    </td>
                  )
                })}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Slots & Deadline</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id} className="space-y-1">
                    <Badge tone={topic.openSlots > 1 ? 'green' : topic.openSlots === 1 ? 'amber' : 'red'}>
                      {topic.openSlots > 0 ? `${topic.openSlots} open` : 'Full'}
                    </Badge>
                    <div className="tabular-nums text-[var(--text-subtle)]">Due {topic.selectionDeadline}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Method & Timeframe</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id}>
                    <div className="flex flex-wrap gap-1">
                      <Badge tone="blue">{topic.method}</Badge>
                      <Badge tone="neutral">{topic.timeframeMonths} mo</Badge>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Feasibility</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id}>
                    <Badge tone={topic.feasibility === 'High' ? 'green' : topic.feasibility === 'Moderate' ? 'amber' : 'purple'}>
                      {topic.feasibility}
                    </Badge>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Data readiness</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id} className="leading-relaxed text-[var(--text-default)]">
                    {topic.dataNeeds}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Needed skills</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id}>
                    <div className="flex flex-wrap gap-1">
                      {topic.skillsRequired.map((skill) => (
                        <Badge key={skill} tone="neutral">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Past thesis examples</th>
                {shortlistedTopics.map((topic) => (
                  <td key={topic.id}>
                    {topic.pastTheses.length > 0 ? (
                      <span className="tabular-nums text-[var(--text-default)]">
                        {topic.pastTheses.length} linked ({topic.pastTheses[0].pages} pp.)
                      </span>
                    ) : (
                      <EmptyValue />
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="font-medium text-[var(--text-subtle)]">Next step</th>
                {shortlistedTopics.map((topic) => {
                  const team = teamMap.get(topic.teamId)!
                  return (
                    <td key={topic.id}>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onStartOutreach(team, topic)}
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Draft outreach</span>
                      </Button>
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
