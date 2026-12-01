import type { FeasibilityLevel, ResearchTeam, ThesisTopic } from '../../types/thesis'

function levelToScore(level: FeasibilityLevel): number {
  if (level === 'High') return 88
  if (level === 'Moderate') return 68
  return 48
}

export function FeasibilityGraphic({
  topic,
  team,
}: {
  topic: ThesisTopic
  team: ResearchTeam
}) {
  const scopeScore = levelToScore(topic.feasibility)
  const dataReady =
    topic.dataNeeds.toLowerCase().includes('already') ||
    topic.dataNeeds.toLowerCase().includes('provided') ||
    topic.dataNeeds.toLowerCase().includes('ready') ||
    topic.dataNeeds.toLowerCase().includes('compiled')
      ? 92
      : 66
  const capacityScore =
    team.openSlots === 0 ? 12 : team.openSlots === 1 ? 58 : Math.min(95, 65 + team.openSlots * 10)

  const overall = Math.round((scopeScore + dataReady + capacityScore) / 3)
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (overall / 100) * circumference

  const rows = [
    { label: 'Scope', value: scopeScore, note: `${topic.timeframeMonths} mo · ${topic.feasibility}` },
    { label: 'Data', value: dataReady, note: dataReady >= 85 ? 'Ready' : 'Setup needed' },
    {
      label: 'Slots',
      value: capacityScore,
      note: team.openSlots > 0 ? `${team.openSlots}/${team.totalSlots} open` : 'Full',
    },
  ]

  return (
    <div
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3.5"
      role="img"
      aria-label={`Feasibility ${overall}%. Scope ${scopeScore}%, data ${dataReady}%, slots ${capacityScore}%.`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center">
          <svg viewBox="0 0 64 64" className="h-[64px] w-[64px] -rotate-90" aria-hidden="true">
            <circle cx="32" cy="32" r={radius} fill="none" stroke="var(--border-subtle)" strokeWidth="5.5" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={
                overall >= 75
                  ? 'var(--status-open-text)'
                  : overall >= 55
                    ? 'var(--status-limited-text)'
                    : 'var(--status-full-text)'
              }
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <span className="absolute text-sm font-semibold tabular-nums text-[var(--text-default)]">
            {overall}%
          </span>
        </div>

        <div className="min-w-[180px] flex-1 space-y-2">
          {rows.map((row) => (
            <div key={row.label}>
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-default)]">{row.label}</span>
                <span className="tabular-nums text-[var(--text-subtle)]">{row.note}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${row.value}%`,
                    backgroundColor:
                      row.value >= 75
                        ? 'var(--status-open-text)'
                        : row.value >= 50
                          ? 'var(--status-limited-text)'
                          : 'var(--status-full-text)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function MatchSignalStrip({
  totalOpenTopics,
  openTeamsCount,
  shortlistCount,
  outreachCount,
}: {
  totalOpenTopics: number
  openTeamsCount: number
  shortlistCount: number
  outreachCount: number
}) {
  const items = [
    { label: 'Open topics', value: totalOpenTopics },
    { label: 'Open labs', value: openTeamsCount },
    { label: 'Shortlist', value: shortlistCount },
    { label: 'Outreach', value: outreachCount },
  ]

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2"
        >
          <div className="text-lg font-semibold leading-tight tabular-nums text-[var(--text-default)]">
            {item.value}
          </div>
          <div className="text-xs text-[var(--text-subtle)]">{item.label}</div>
        </div>
      ))}
    </div>
  )
}
