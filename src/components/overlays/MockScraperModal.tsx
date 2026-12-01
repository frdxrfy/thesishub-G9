import { useState } from 'react'
import { CheckCircle2, Globe2, RefreshCw } from 'lucide-react'
import type { University } from '../../types/thesis'
import { Badge, Button, ModalOverlay } from '../ui/Primitives'

interface CrawlStep {
  source: string
  detail: string
  foundLabel: string
}

const SIMULATED_STEPS: CrawlStep[] = [
  {
    source: 'idsia.ch/research/open-theses',
    detail: '14 groups parsed · 1 new Edge Medical LLM topic',
    foundLabel: '+1 topic',
  },
  {
    source: 'eco.usi.ch/imo/projects',
    detail: 'IMO faculty parsed · 1 new Sustainable AI topic',
    foundLabel: '+1 topic',
  },
  {
    source: 'inf.usi.ch/research/institutes',
    detail: 'Verified PCC, SI & Euler (0 open) slots',
    foundLabel: 'Slots OK',
  },
  {
    source: 'mds.inf.ethz.ch & nlp.epfl.ch',
    detail: 'Synced ETH & EPFL co-supervision dates',
    foundLabel: 'Dates synced',
  },
]

export function MockScraperModal({
  open,
  universities,
  alreadySynced,
  onClose,
  onCompleteSync,
}: {
  open: boolean
  universities: University[]
  alreadySynced: boolean
  onClose: () => void
  onCompleteSync: () => void
}) {
  const [running, setRunning] = useState(false)
  const [completedSteps, setCompletedSteps] = useState<number>(alreadySynced ? SIMULATED_STEPS.length : 0)

  const handleRunSync = () => {
    if (running) return
    setRunning(true)
    setCompletedSteps(0)

    SIMULATED_STEPS.forEach((_, idx) => {
      window.setTimeout(() => {
        setCompletedSteps(idx + 1)
        if (idx === SIMULATED_STEPS.length - 1) {
          setRunning(false)
          onCompleteSync()
        }
      }, (idx + 1) * 260)
    })
  }

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      pending={running}
      title="Sync university pages"
      subtitle="Simulated crawl of USI, IDSIA, ETH & EPFL lab portals"
    >
      <div className="space-y-4">
        <p className="text-xs text-[var(--text-subtle)]">
          Mock scraper indexing open slots, deadlines, and newly posted topics.
        </p>

        <div className="divide-y divide-[var(--border-subtle)] rounded-[6px] border border-[var(--border-subtle)]">
          {universities.map((uni) => (
            <div key={uni.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)]" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-medium text-[var(--text-default)]">{uni.shortName}</div>
                  <div className="truncate font-mono text-[11px] text-[var(--text-subtle)]">
                    {uni.portalUrl}
                  </div>
                </div>
              </div>
              <Badge tone="neutral">{alreadySynced ? 'Just now' : uni.lastIndexedLabel}</Badge>
            </div>
          ))}
        </div>

        {/* Live extraction log */}
        <div className="space-y-2 rounded-[6px] bg-[var(--surface-subtle)] p-3">
          <div className="text-xs font-medium text-[var(--text-default)]">Extraction preview</div>
          {completedSteps === 0 && !running ? (
            <p className="text-xs text-[var(--text-subtle)]">
              Run a simulated sync to fetch newly posted USI & IDSIA thesis topics into your workspace.
            </p>
          ) : (
            <ul className="space-y-2 text-xs">
              {SIMULATED_STEPS.slice(0, completedSteps).map((step) => (
                <li key={step.source} className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-open-text)]"
                      aria-hidden="true"
                    />
                    <div>
                      <span className="font-mono text-[11px] font-medium text-[var(--text-default)]">
                        {step.source}
                      </span>
                      <div className="text-[var(--text-subtle)]">{step.detail}</div>
                    </div>
                  </div>
                  <Badge tone="green" className="shrink-0">
                    {step.foundLabel}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
          <Button variant="ghost" size="md" onClick={onClose} disabled={running}>
            Close
          </Button>
          <Button variant="primary" size="md" pending={running} onClick={handleRunSync}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{alreadySynced ? 'Re-run sync' : 'Run university sync'}</span>
          </Button>
        </div>
      </div>
    </ModalOverlay>
  )
}
