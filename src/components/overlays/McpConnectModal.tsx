import { useState } from 'react'
import {
  ArrowRight,
  BookMarked,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Mail,
  Play,
  Plug,
} from 'lucide-react'
import { Badge, Button, ModalOverlay } from '../ui/Primitives'

export interface McpConnectionState {
  aiClients: Record<'claude' | 'chatgpt' | 'gemini', boolean>
  tools: Record<'calendar' | 'zotero' | 'mail', boolean>
}

const AI_CLIENTS: Array<{ id: 'claude' | 'chatgpt' | 'gemini'; name: string; role: string }> = [
  { id: 'claude', name: 'Claude', role: 'Scope & draft review' },
  { id: 'chatgpt', name: 'ChatGPT', role: 'Topic brainstorming' },
  { id: 'gemini', name: 'Gemini', role: 'Workspace & Calendar' },
]

const PERSONAL_TOOLS: Array<{
  id: 'calendar' | 'zotero' | 'mail'
  name: string
  detail: string
  icon: 'calendar' | 'zotero' | 'mail'
}> = [
  { id: 'calendar', name: 'Google / Apple Calendar', detail: 'Syncs deadlines & check-ins', icon: 'calendar' },
  { id: 'zotero', name: 'Zotero Library', detail: 'Saves starter literature', icon: 'zotero' },
  { id: 'mail', name: 'University Mail', detail: 'Prefills lab outreach drafts', icon: 'mail' },
]

const MCP_ENDPOINT = 'https://mcp.thesishub.usi.ch/sse'

export function McpConnectModal({
  open,
  state,
  onToggleAi,
  onToggleTool,
  onClose,
}: {
  open: boolean
  state: McpConnectionState
  onToggleAi: (id: 'claude' | 'chatgpt' | 'gemini') => void
  onToggleTool: (id: 'calendar' | 'zotero' | 'mail') => void
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResults, setTestResults] = useState<string[]>([])

  const activeAiNames = AI_CLIENTS.filter((c) => state.aiClients[c.id]).map((c) => c.name)
  const activeToolCount = Object.values(state.tools).filter(Boolean).length

  const handleCopy = () => {
    void navigator.clipboard?.writeText(MCP_ENDPOINT).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleRunTest = () => {
    if (testing) return
    setTesting(true)
    setTestResults([])

    const steps = [
      `MCP connected via ${activeAiNames[0] ?? 'Personal AI'}: matched open USI labs`,
      state.tools.calendar
        ? 'Calendar tool: synced 5 thesis deadlines to your calendar'
        : 'Calendar tool skipped (toggle on to sync dates)',
      state.tools.zotero
        ? 'Zotero tool: exported starter papers to Thesis folder'
        : 'Zotero tool skipped (toggle on to sync papers)',
    ]

    steps.forEach((msg, idx) => {
      window.setTimeout(() => {
        setTestResults((prev) => [...prev, msg])
        if (idx === steps.length - 1) setTesting(false)
      }, (idx + 1) * 220)
    })
  }

  return (
    <ModalOverlay
      open={open}
      onClose={onClose}
      pending={testing}
      title="Powered by MCP (Your Own AI)"
      subtitle="Bring your own AI as the engine. ThesisHub connects it to USI labs and your tools."
    >
      <div className="space-y-4">
        {/* Clean 3-node architecture strip */}
        <div
          role="img"
          aria-label="MCP architecture: Your personal AI connects through ThesisHub MCP to USI labs and your calendar"
          className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-3 text-xs sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-center"
        >
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] px-2.5 py-2">
            <div className="font-semibold text-[var(--text-default)]">Your AI</div>
            <div className="text-[11px] text-[var(--text-subtle)]">
              {activeAiNames.length > 0 ? activeAiNames.join(', ') : 'None selected'}
            </div>
          </div>

          <div className="hidden justify-center text-[var(--text-subtle)] sm:flex">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          <div className="rounded-md border border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2.5 py-2">
            <div className="inline-flex items-center gap-1 font-semibold text-[var(--accent-soft-text)]">
              <Plug className="h-3 w-3" aria-hidden="true" />
              <span>ThesisHub MCP</span>
            </div>
            <div className="text-[11px] text-[var(--accent-soft-text)]">Live lab & rule tools</div>
          </div>

          <div className="hidden justify-center text-[var(--text-subtle)] sm:flex">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] px-2.5 py-2">
            <div className="font-semibold text-[var(--text-default)]">Your Tools</div>
            <div className="text-[11px] text-[var(--text-subtle)] tabular-nums">
              {activeToolCount} connected
            </div>
          </div>
        </div>

        {/* Personal AI Fuel toggles */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-default)]">
            Personal AI fuel
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {AI_CLIENTS.map((client) => {
              const active = state.aiClients[client.id]
              return (
                <button
                  key={client.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleAi(client.id)}
                  className={`flex flex-col items-start gap-1 rounded-md border p-2.5 text-left text-xs ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-base)]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-default)]">
                      <Cpu className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      <span>{client.name}</span>
                    </span>
                    <Badge tone={active ? 'green' : 'neutral'}>{active ? 'On' : 'Off'}</Badge>
                  </div>
                  <span className="text-[11px] text-[var(--text-subtle)]">{client.role}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Personal Tools toggles */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-default)]">
            Connected personal tools
          </div>
          <div className="divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)]">
            {PERSONAL_TOOLS.map((tool) => {
              const enabled = state.tools[tool.id]
              const Icon =
                tool.icon === 'calendar' ? Calendar : tool.icon === 'zotero' ? BookMarked : Mail
              return (
                <div
                  key={tool.id}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--text-subtle)]" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-medium text-[var(--text-default)]">{tool.name}</div>
                      <div className="text-[11px] text-[var(--text-subtle)]">{tool.detail}</div>
                    </div>
                  </div>
                  <Button
                    variant={enabled ? 'secondary' : 'ghost'}
                    size="sm"
                    aria-pressed={enabled}
                    onClick={() => onToggleTool(tool.id)}
                  >
                    {enabled ? 'Connected' : 'Connect'}
                  </Button>
                </div>
              )
            })}
          </div>
        </div>

        {/* MCP Server Endpoint copy box */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-2 text-xs">
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-subtle)]">MCP Server URL (mock)</div>
            <div className="truncate font-mono text-[11px] text-[var(--text-default)]">
              {MCP_ENDPOINT}
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--status-open-text)]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy URL</span>
              </>
            )}
          </Button>
        </div>

        {/* Simulated MCP tool test output */}
        {testResults.length > 0 && (
          <ul className="space-y-1.5 rounded-md bg-[var(--surface-subtle)] p-3 text-xs">
            {testResults.map((line) => (
              <li key={line} className="flex items-start gap-2 text-[var(--text-default)]">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-open-text)]"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <Button variant="secondary" size="sm" pending={testing} onClick={handleRunTest}>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Test MCP flow</span>
          </Button>
          <Button variant="primary" size="sm" onClick={onClose} disabled={testing}>
            Done
          </Button>
        </div>
      </div>
    </ModalOverlay>
  )
}
