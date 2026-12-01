import React, { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  Bookmark,
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  Database,
  HelpCircle,
  Moon,
  Plug,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react'
import {
  INITIAL_TIMELINE,
  INITIAL_TOPICS,
  PEER_CONTACTS,
  PERSONAS,
  RESEARCH_TEAMS,
  RULES_FAQ,
  SYNCED_BONUS_TOPICS,
  UNIVERSITIES,
} from './data/mockUniversityData'
import type {
  OutreachRequest,
  OutreachStatus,
  PersonaId,
  ResearchTeam,
  ThesisTopic,
  TimelineStep,
  UploadedPdfDoc,
  WorkspaceSection,
} from './types/thesis'
import { analyzeNaturalLanguageQuery } from './utils/nlMatcher'
import { SidebarToggleIcon, ThesisHubLogo } from './components/brand/BrandMarks'
import { CommandPaletteModal } from './components/overlays/CommandPaletteModal'
import { McpConnectModal } from './components/overlays/McpConnectModal'
import type { McpConnectionState } from './components/overlays/McpConnectModal'
import { MockScraperModal } from './components/overlays/MockScraperModal'
import { OutreachComposerModal } from './components/overlays/OutreachComposerModal'
import { TopicPeekDrawer } from './components/overlays/TopicPeekDrawer'
import { Badge, Button } from './components/ui/Primitives'
import { AskMatcherView } from './components/views/AskMatcherView'
import { PeersCommunityView, RulesFaqView, TimelineGuideView } from './components/views/GuidePagesView'
import { LabsDirectoryView } from './components/views/LabsDirectoryView'
import { OutreachTrackerView } from './components/views/OutreachTrackerView'
import { ShortlistCompareView } from './components/views/ShortlistCompareView'
import { TopicsDatabaseView } from './components/views/TopicsDatabaseView'

const SECTION_LABELS: Record<WorkspaceSection, string> = {
  matcher: 'Ask & Match',
  labs: 'Research Labs',
  topics: 'Open Topics',
  shortlist: 'Shortlist',
  outreach: 'Outreach',
  timeline: 'Timeline',
  rules: 'Rules',
  peers: 'Peers',
}

type ThemeMode = 'light' | 'dark'

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem('thesishub-theme')
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // ignore storage errors
    }
    return 'light'
  })

  const [personaId, setPersonaId] = useState<PersonaId>('sofia')
  const [section, setSection] = useState<WorkspaceSection>('matcher')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true)

  // Live topics state (grows when simulated university sync runs)
  const [topics, setTopics] = useState<ThesisTopic[]>(INITIAL_TOPICS)
  const [synced, setSynced] = useState(false)
  const [syncBannerVisible, setSyncBannerVisible] = useState(false)

  // Start clean so Ask & Match builds progressively through user requests
  const [queryByPersona, setQueryByPersona] = useState<Record<PersonaId, string>>({
    sofia: '',
    nina: '',
  })
  const [activeQueryByPersona, setActiveQueryByPersona] = useState<Record<PersonaId, string>>({
    sofia: '',
    nina: '',
  })
  const [shortlistsByPersona, setShortlistsByPersona] = useState<Record<PersonaId, string[]>>({
    sofia: PERSONAS.sofia.defaultShortlistIds,
    nina: PERSONAS.nina.defaultShortlistIds,
  })
  const [outreachByPersona, setOutreachByPersona] = useState<Record<PersonaId, OutreachRequest[]>>({
    sofia: PERSONAS.sofia.defaultOutreach,
    nina: PERSONAS.nina.defaultOutreach,
  })
  const [pdfsByPersona, setPdfsByPersona] = useState<Record<PersonaId, UploadedPdfDoc[]>>({
    sofia: [],
    nina: [],
  })

  const [timelineSteps, setTimelineSteps] = useState<TimelineStep[]>(INITIAL_TIMELINE)

  // Overlays & focus helpers
  const [peekTopicId, setPeekTopicId] = useState<string | null>(null)
  const [highlightTeamId, setHighlightTeamId] = useState<string | undefined>(undefined)
  const [composerState, setComposerState] = useState<{
    open: boolean
    team: ResearchTeam | null
    topic?: ThesisTopic | null
    draftIdea?: string
  }>({ open: false, team: null })
  const [scraperOpen, setScraperOpen] = useState(false)
  const [mcpOpen, setMcpOpen] = useState(false)
  const [mcpState, setMcpState] = useState<McpConnectionState>({
    aiClients: { claude: true, chatgpt: false, gemini: true },
    tools: { calendar: true, zotero: true, mail: false },
  })
  const [commandOpen, setCommandOpen] = useState(false)
  const [inlineNotice, setInlineNotice] = useState<string | null>(null)

  const mcpConnectedCount =
    Object.values(mcpState.aiClients).filter(Boolean).length +
    Object.values(mcpState.tools).filter(Boolean).length
  const activeMcpSummary = [
    mcpState.aiClients.claude ? 'Claude' : null,
    mcpState.aiClients.chatgpt ? 'ChatGPT' : null,
    mcpState.aiClients.gemini ? 'Gemini' : null,
    mcpState.tools.calendar ? 'Calendar' : null,
  ]
    .filter(Boolean)
    .join(', ')

  const persona = PERSONAS[personaId]
  const shortlistIds = shortlistsByPersona[personaId]
  const outreachRequests = outreachByPersona[personaId]
  const uploadedPdfs = pdfsByPersona[personaId]
  const queryInput = queryByPersona[personaId]
  const activeQuery = activeQueryByPersona[personaId]

  const teamMap = useMemo(() => new Map(RESEARCH_TEAMS.map((t) => [t.id, t])), [])
  const uniMap = useMemo(() => new Map(UNIVERSITIES.map((u) => [u.id, u])), [])

  const analysis = useMemo(() => {
    if (!activeQuery.trim()) return null
    return analyzeNaturalLanguageQuery(activeQuery, RESEARCH_TEAMS, topics)
  }, [activeQuery, topics])

  const peekTopic = useMemo(
    () => topics.find((t) => t.id === peekTopicId) ?? null,
    [topics, peekTopicId],
  )
  const peekTeam = peekTopic ? teamMap.get(peekTopic.teamId) ?? null : null

  const shortlistedTopics = useMemo(
    () => topics.filter((t) => shortlistIds.includes(t.id)),
    [topics, shortlistIds],
  )

  const totalOpenTopics = useMemo(() => topics.filter((t) => t.openSlots > 0).length, [topics])
  const openTeamsCount = useMemo(() => RESEARCH_TEAMS.filter((t) => t.openSlots > 0).length, [])

  // Sync theme to document root without hover transition flicker (trap/theme-transition)
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('theme-switching')
    if (theme === 'dark') {
      root.setAttribute('data-theme', 'dark')
    } else {
      root.removeAttribute('data-theme')
    }
    try {
      window.localStorage.setItem('thesishub-theme', theme)
    } catch {
      // ignore storage errors
    }
    const raf = window.requestAnimationFrame(() => {
      root.classList.remove('theme-switching')
    })
    return () => window.cancelAnimationFrame(raf)
  }, [theme])

  // Keyboard shortcuts: Cmd/Ctrl+K opens Quick Search, Cmd/Ctrl+\ toggles desktop sidebar (Notion-style)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setCommandOpen((prev) => !prev)
      }
      if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
        event.preventDefault()
        setDesktopSidebarOpen((prev) => !prev)
      }
      if (event.key === 'Escape' && mobileNavOpen) {
        setMobileNavOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileNavOpen])

  const showNotice = (message: string) => {
    setInlineNotice(message)
    window.setTimeout(() => {
      setInlineNotice((current) => (current === message ? null : current))
    }, 3500)
  }

  const navigateTo = (next: WorkspaceSection) => {
    setSection(next)
    setMobileNavOpen(false)
  }

  const goHome = () => {
    setHighlightTeamId(undefined)
    navigateTo('matcher')
  }

  const handleToggleShortlist = (topicId: string) => {
    setShortlistsByPersona((prev) => {
      const current = prev[personaId]
      const exists = current.includes(topicId)
      const next = exists ? current.filter((id) => id !== topicId) : [...current, topicId]
      return { ...prev, [personaId]: next }
    })
  }

  const handleAddPdf = (doc: UploadedPdfDoc) => {
    setPdfsByPersona((prev) => ({
      ...prev,
      [personaId]: [doc, ...prev[personaId]],
    }))
    showNotice(`Added ${doc.name}. Ready to match labs or attach to outreach.`)
  }

  const handleRemovePdf = (docId: string) => {
    setPdfsByPersona((prev) => ({
      ...prev,
      [personaId]: prev[personaId].filter((d) => d.id !== docId),
    }))
  }

  const handleStartOutreach = (team: ResearchTeam, topic?: ThesisTopic, draftIdea?: string) => {
    setComposerState({ open: true, team, topic: topic ?? null, draftIdea })
  }

  const handleSaveOutreach = (request: OutreachRequest) => {
    setOutreachByPersona((prev) => ({
      ...prev,
      [personaId]: [request, ...prev[personaId]],
    }))
    showNotice(
      request.status === 'draft'
        ? `Saved draft for ${request.professorName}`
        : `Sent request to ${request.professorName}`,
    )
    setSection('outreach')
  }

  const handleUpdateOutreachStatus = (requestId: string, status: OutreachStatus) => {
    setOutreachByPersona((prev) => ({
      ...prev,
      [personaId]: prev[personaId].map((req) =>
        req.id === requestId ? { ...req, status, updatedAt: '2026-12-01' } : req,
      ),
    }))
  }

  const handleAddQuickQuestion = (requestId: string, question: string) => {
    setOutreachByPersona((prev) => ({
      ...prev,
      [personaId]: prev[personaId].map((req) =>
        req.id === requestId
          ? {
              ...req,
              quickQuestions: [
                ...req.quickQuestions,
                {
                  id: `qq-${Date.now()}`,
                  question,
                  reply: 'Received by lab co-advisor. Replies within 24-48h.',
                  askedAt: '2026-12-01',
                },
              ],
            }
          : req,
      ),
    }))
  }

  const handleCompleteSync = () => {
    if (!synced) {
      setTopics((prev) => [...SYNCED_BONUS_TOPICS, ...prev])
      setSynced(true)
    }
    setSyncBannerVisible(true)
    showNotice('Indexed 2 new topics from idsia.ch and eco.usi.ch')
  }

  const handleOpenLabDirectory = (teamId: string) => {
    setHighlightTeamId(teamId)
    navigateTo('labs')
  }

  const handleRunNlFromCommand = (query: string) => {
    setQueryByPersona((prev) => ({ ...prev, [personaId]: query }))
    setActiveQueryByPersona((prev) => ({ ...prev, [personaId]: query }))
    navigateTo('matcher')
  }

  const primaryNav: Array<{
    id: WorkspaceSection
    label: string
    icon: React.ReactNode
    count?: number
  }> = [
    { id: 'matcher', label: 'Ask & Match', icon: <Sparkles className="h-4 w-4" /> },
    { id: 'labs', label: 'Research Labs', icon: <Building2 className="h-4 w-4" />, count: RESEARCH_TEAMS.length },
    { id: 'topics', label: 'Open Topics', icon: <Database className="h-4 w-4" />, count: topics.length },
    { id: 'shortlist', label: 'Shortlist', icon: <Bookmark className="h-4 w-4" />, count: shortlistIds.length },
    { id: 'outreach', label: 'Outreach', icon: <Send className="h-4 w-4" />, count: outreachRequests.length },
  ]

  const guideNav: Array<{
    id: WorkspaceSection
    label: string
    icon: React.ReactNode
  }> = [
    { id: 'timeline', label: 'Timeline', icon: <Calendar className="h-4 w-4" /> },
    { id: 'rules', label: 'Rules', icon: <HelpCircle className="h-4 w-4" /> },
    { id: 'peers', label: 'Peers', icon: <Users className="h-4 w-4" /> },
  ]

  const allQuickNav = [...primaryNav, ...guideNav]

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--surface-sidebar)] text-[var(--text-default)]">
      <div className="scroll-panel flex-1 px-2.5 py-3 space-y-4">
        {/* Clickable Brand Home Button */}
        <div className="flex items-center justify-between gap-1 px-1">
          <button
            type="button"
            onClick={goHome}
            aria-label="Go to ThesisHub home"
            className="notion-hover-row flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1.5 py-1 text-left"
          >
            <ThesisHubLogo size={28} />
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold leading-tight text-[var(--text-default)]">
                ThesisHub
              </div>
              <div className="truncate text-[11px] text-[var(--text-subtle)]">
                USI Lugano Workspace
              </div>
            </div>
          </button>

          <button
            type="button"
            aria-label="Close navigation sidebar"
            onClick={() => setMobileNavOpen(false)}
            className="rounded p-1 text-[var(--text-subtle)] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick utilities */}
        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false)
              setCommandOpen(true)
            }}
            className="notion-hover-row flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-subtle)]"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quick search</span>
            </span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-base)] px-1.5 py-0.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false)
              setScraperOpen(true)
            }}
            className="notion-hover-row flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-subtle)]"
          >
            <span className="inline-flex items-center gap-2">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sync university pages</span>
            </span>
            {synced && <Badge tone="green">+2</Badge>}
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false)
              setMcpOpen(true)
            }}
            className="notion-hover-row flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-subtle)]"
          >
            <span className="inline-flex items-center gap-2">
              <Plug className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>Personal AI (MCP)</span>
            </span>
            <Badge tone="green">{mcpConnectedCount} on</Badge>
          </button>
        </div>

        {/* Workspace pages */}
        <nav aria-label="Workspace pages" className="space-y-4">
          <div className="space-y-0.5">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--text-subtle)]">
              Workspace
            </div>
            {primaryNav.map((item) => {
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`notion-hover-row flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] ${
                    active
                      ? 'bg-[var(--surface-hover)] font-medium text-[var(--text-default)]'
                      : 'text-[var(--text-subtle)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="ml-2 shrink-0 text-[11px] tabular-nums text-[var(--text-subtle)]">
                      {item.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="space-y-0.5">
            <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--text-subtle)]">
              Guide
            </div>
            {guideNav.map((item) => {
              const active = section === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigateTo(item.id)}
                  className={`notion-hover-row flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] ${
                    active
                      ? 'bg-[var(--surface-hover)] font-medium text-[var(--text-default)]'
                      : 'text-[var(--text-subtle)]'
                  }`}
                >
                  <span className="shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>

        {/* Urgent Slot Alert */}
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] p-2.5 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-[var(--text-default)]">
            <Bell className="h-3.5 w-3.5 text-[var(--status-limited-text)]" aria-hidden="true" />
            <span>Slot alert</span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-subtle)]">
            ITDxC Lab · 1 slot left (2027-01-12)
          </p>
          <button
            type="button"
            onClick={() => {
              const urgentTopic = topics.find((t) => t.id === 'topic-ai-greenwashing-comm')
              if (urgentTopic) {
                setMobileNavOpen(false)
                setPeekTopicId(urgentTopic.id)
              }
            }}
            className="notion-link mt-1 text-[11px] font-medium"
          >
            Inspect
          </button>
        </div>
      </div>

      {/* Demo Persona Switcher */}
      <div className="border-t border-[var(--border-subtle)] p-2.5 space-y-2">
        <div className="px-1 text-[11px] font-medium text-[var(--text-subtle)]">
          Demo persona
        </div>
        <div
          className="grid grid-cols-2 gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-base)] p-0.5"
          role="group"
          aria-label="Switch demo student persona"
        >
          {(['sofia', 'nina'] as PersonaId[]).map((pid) => {
            const p = PERSONAS[pid]
            const selected = personaId === pid
            return (
              <button
                key={pid}
                type="button"
                aria-pressed={selected}
                onClick={() => setPersonaId(pid)}
                className={`rounded px-2 py-1 text-xs font-medium ${
                  selected
                    ? 'bg-[var(--surface-inverse)] text-[var(--text-inverse)]'
                    : 'text-[var(--text-subtle)]'
                }`}
              >
                {p.name.split(' ')[0]}
              </button>
            )
          })}
        </div>
        <div className="px-1 text-[11px] text-[var(--text-subtle)]">
          {persona.name} · {persona.programme}
        </div>
        <div className="border-t border-[var(--border-subtle)] px-1 pt-1.5 text-[10px] text-[var(--text-placeholder)]">
          Team G9 · Prototype by Ferdinando Giordano
        </div>
      </div>
    </div>
  )

  return (
    <div className="app-shell">
      {/* Smoothly Collapsible Desktop Notion Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        aria-hidden={!desktopSidebarOpen}
        data-open={desktopSidebarOpen}
        className="desktop-sidebar-shell hidden h-full shrink-0 overflow-hidden border-r border-[var(--border-subtle)] lg:block"
      >
        <div
          className="desktop-sidebar-inner h-full"
          // @ts-expect-error inert is standard in modern browsers and keeps Tab out when collapsed
          inert={!desktopSidebarOpen ? '' : undefined}
        >
          {sidebarContent}
        </div>
      </aside>

      {/* Smooth Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden animate-overlay">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close navigation menu backdrop"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 border-0 p-0"
            style={{ backgroundColor: 'var(--surface-backdrop)' }}
          />
          <aside
            aria-label="Mobile workspace navigation"
            className="animate-mobile-drawer relative z-10 h-full w-64 max-w-[85vw] border-r border-[var(--border-subtle)] bg-[var(--surface-sidebar)]"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Notion Page Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[var(--surface-base)]">
        {/* Top Notion Breadcrumb & Controls Bar */}
        <header className="flex h-[var(--topbar-height)] shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)] lg:hidden"
            >
              <SidebarToggleIcon open={mobileNavOpen} />
            </button>

            <button
              type="button"
              aria-label={desktopSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={desktopSidebarOpen}
              title={desktopSidebarOpen ? 'Collapse sidebar (⌘\\)' : 'Expand sidebar (⌘\\)'}
              onClick={() => setDesktopSidebarOpen((prev) => !prev)}
              className="hidden h-8 w-8 items-center justify-center rounded-md text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)] lg:inline-flex"
            >
              <SidebarToggleIcon open={desktopSidebarOpen} />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={goHome}
                className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)]"
              >
                <span className={desktopSidebarOpen ? 'lg:hidden' : ''}>
                  <ThesisHubLogo size={18} />
                </span>
                <span>ThesisHub</span>
              </button>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-placeholder)]" aria-hidden="true" />
              <span className="truncate font-medium text-[var(--text-default)]">
                {SECTION_LABELS[section]}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMcpOpen(true)}
              className="hidden md:inline-flex"
            >
              <Plug className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="tabular-nums">MCP ({mcpConnectedCount})</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setScraperOpen(true)}
              className="hidden sm:inline-flex"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{synced ? 'Synced' : 'Sync pages'}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="px-2 text-[var(--text-default)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--status-limited-text)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-default)]" aria-hidden="true" />
              )}
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigateTo('shortlist')}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                <span className="hidden sm:inline">Shortlist </span>({shortlistIds.length})
              </span>
            </Button>

            <button
              type="button"
              onClick={() => setPersonaId(personaId === 'sofia' ? 'nina' : 'sofia')}
              title="Switch demo persona between Sofia Rossi and Nina Weber"
              className="inline-flex h-[var(--control-sm)] items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 text-xs font-medium text-[var(--text-default)]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[10px] font-semibold text-[var(--accent-soft-text)]">
                {persona.avatarInitials}
              </span>
              <span className="hidden md:inline">{persona.name.split(' ')[0]}</span>
            </button>
          </div>
        </header>

        {/* Effortless 1-Click Page Switcher Strip (makes moving between pages instant on all viewports) */}
        <nav
          aria-label="Quick page navigation"
          className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1.5 sm:px-5"
        >
          {allQuickNav.map((item) => {
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => navigateTo(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  active
                    ? 'bg-[var(--surface-base)] text-[var(--text-default)] shadow-xs border border-[var(--border-subtle)]'
                    : 'text-[var(--text-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-default)] border border-transparent'
                }`}
              >
                <span className="shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Scrollable Page Canvas */}
        <main className="scroll-panel flex-1">
          <div className="mx-auto w-full max-w-[var(--page-max-width)] px-4 py-5 sm:px-8 sm:py-7">
            {inlineNotice && (
              <div
                role="status"
                aria-live="polite"
                className="mb-4 flex items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--status-open-bg)] px-3.5 py-2 text-xs text-[var(--status-open-text)]"
              >
                <span>{inlineNotice}</span>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setInlineNotice(null)}
                  className="rounded p-0.5"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {syncBannerVisible && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--status-purple-bg)] px-3.5 py-2 text-xs text-[var(--status-purple-text)]">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>2 new topics indexed from IDSIA & USI IMO.</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSyncBannerVisible(false)
                      navigateTo('topics')
                    }}
                  >
                    View topics
                  </Button>
                  <button
                    type="button"
                    aria-label="Dismiss sync banner"
                    onClick={() => setSyncBannerVisible(false)}
                    className="rounded p-1"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {section === 'matcher' && (
              <AskMatcherView
                queryInput={queryInput}
                onQueryInputChange={(value) =>
                  setQueryByPersona((prev) => ({ ...prev, [personaId]: value }))
                }
                onSubmitQuery={(query) =>
                  setActiveQueryByPersona((prev) => ({ ...prev, [personaId]: query }))
                }
                onClearQuery={() => {
                  setQueryByPersona((prev) => ({ ...prev, [personaId]: '' }))
                  setActiveQueryByPersona((prev) => ({ ...prev, [personaId]: '' }))
                }}
                analysis={analysis}
                persona={persona}
                universities={UNIVERSITIES}
                shortlistIds={shortlistIds}
                uploadedPdfs={uploadedPdfs}
                onAddPdf={handleAddPdf}
                onRemovePdf={handleRemovePdf}
                totalOpenTopics={totalOpenTopics}
                openTeamsCount={openTeamsCount}
                outreachCount={outreachRequests.length}
                onToggleShortlist={handleToggleShortlist}
                onInspectTopic={(topic) => setPeekTopicId(topic.id)}
                onStartOutreach={handleStartOutreach}
                onOpenLabDirectory={handleOpenLabDirectory}
                onOpenAllTopics={() => navigateTo('topics')}
                mcpSummary={activeMcpSummary}
                onOpenMcp={() => setMcpOpen(true)}
              />
            )}

            {section === 'labs' && (
              <LabsDirectoryView
                teams={RESEARCH_TEAMS}
                topics={topics}
                universities={UNIVERSITIES}
                highlightTeamId={highlightTeamId}
                onInspectTopic={(topic) => setPeekTopicId(topic.id)}
                onStartOutreach={(team, topic) => handleStartOutreach(team, topic)}
              />
            )}

            {section === 'topics' && (
              <TopicsDatabaseView
                topics={topics}
                teams={RESEARCH_TEAMS}
                universities={UNIVERSITIES}
                shortlistIds={shortlistIds}
                onToggleShortlist={handleToggleShortlist}
                onInspectTopic={(topic) => setPeekTopicId(topic.id)}
              />
            )}

            {section === 'shortlist' && (
              <ShortlistCompareView
                shortlistedTopics={shortlistedTopics}
                teams={RESEARCH_TEAMS}
                universities={UNIVERSITIES}
                onRemoveShortlist={handleToggleShortlist}
                onInspectTopic={(topic) => setPeekTopicId(topic.id)}
                onStartOutreach={handleStartOutreach}
                onBrowseTopics={() => navigateTo('topics')}
              />
            )}

            {section === 'outreach' && (
              <OutreachTrackerView
                requests={outreachRequests}
                onUpdateStatus={handleUpdateOutreachStatus}
                onAddQuickQuestion={handleAddQuickQuestion}
                onExploreLabs={() => navigateTo('matcher')}
              />
            )}

            {section === 'timeline' && (
              <TimelineGuideView
                steps={timelineSteps}
                onToggleStepStatus={(stepId) =>
                  setTimelineSteps((prev) =>
                    prev.map((step) =>
                      step.id === stepId
                        ? { ...step, status: step.status === 'done' ? 'upcoming' : 'done' }
                        : step,
                    ),
                  )
                }
                onToggleReminder={(stepId) =>
                  setTimelineSteps((prev) =>
                    prev.map((step) =>
                      step.id === stepId
                        ? { ...step, reminderEnabled: !step.reminderEnabled }
                        : step,
                    ),
                  )
                }
              />
            )}

            {section === 'rules' && <RulesFaqView rules={RULES_FAQ} />}

            {section === 'peers' && <PeersCommunityView peers={PEER_CONTACTS} />}
          </div>
        </main>
      </div>

      {/* Overlays */}
      <TopicPeekDrawer
        topic={peekTopic}
        team={peekTeam}
        university={peekTopic ? uniMap.get(peekTopic.universityId) : undefined}
        isShortlisted={peekTopic ? shortlistIds.includes(peekTopic.id) : false}
        onClose={() => setPeekTopicId(null)}
        onToggleShortlist={handleToggleShortlist}
        onStartOutreach={(team, topic) => {
          setPeekTopicId(null)
          handleStartOutreach(team, topic)
        }}
        onOpenLabDirectory={handleOpenLabDirectory}
      />

      <OutreachComposerModal
        open={composerState.open}
        team={composerState.team}
        topic={composerState.topic}
        persona={persona}
        initialIdea={composerState.draftIdea}
        uploadedPdfs={uploadedPdfs}
        onAddPdf={handleAddPdf}
        onRemovePdf={handleRemovePdf}
        onClose={() => setComposerState({ open: false, team: null })}
        onSubmit={handleSaveOutreach}
      />

      <MockScraperModal
        open={scraperOpen}
        universities={UNIVERSITIES}
        alreadySynced={synced}
        onClose={() => setScraperOpen(false)}
        onCompleteSync={handleCompleteSync}
      />

      <McpConnectModal
        open={mcpOpen}
        state={mcpState}
        onToggleAi={(id) =>
          setMcpState((prev) => ({
            ...prev,
            aiClients: { ...prev.aiClients, [id]: !prev.aiClients[id] },
          }))
        }
        onToggleTool={(id) =>
          setMcpState((prev) => ({
            ...prev,
            tools: { ...prev.tools, [id]: !prev.tools[id] },
          }))
        }
        onClose={() => setMcpOpen(false)}
      />

      <CommandPaletteModal
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        topics={topics}
        teams={RESEARCH_TEAMS}
        onNavigate={navigateTo}
        onInspectTopic={(topic) => setPeekTopicId(topic.id)}
        onRunNlQuery={handleRunNlFromCommand}
      />
    </div>
  )
}
