export type UniversityId = 'usi' | 'idsia' | 'eth' | 'epfl'

export type ThesisMethod =
  | 'Empirical'
  | 'Design & Build'
  | 'Theoretical'
  | 'Qualitative'
  | 'Mixed Methods'

export type FeasibilityLevel = 'High' | 'Moderate' | 'Ambitious'

export type CampusZone = 'campus-est' | 'campus-ovest' | 'bellinzona' | 'zurich' | 'lausanne'

export interface University {
  id: UniversityId
  shortName: string
  name: string
  city: string
  canton: string
  portalUrl: string
  lastIndexedLabel: string
  accentTone: 'blue' | 'purple' | 'green' | 'amber'
}

export interface ResearchTeam {
  id: string
  name: string
  shortName: string
  universityId: UniversityId
  faculty: string
  professor: string
  professorTitle: string
  coSupervisor?: string
  email: string
  office: string
  campusZone: CampusZone
  /** Coordinates on the USI Lugano interactive campus map (0-1000 x 0-560), optional for non-USI */
  campusCoords?: { x: number; y: number; building: string }
  /** Coordinates on the Switzerland interactive map (0-1000 x 0-620) */
  swissCoords: { x: number; y: number }
  researchAreas: string[]
  keywords: string[]
  summary: string
  openSlots: number
  totalSlots: number
  typicalReplyDays: string
  contactEtiquette: string
  sourceUrl: string
  lastScrapedAt: string
  pastThesesCount: number
  acceptsInterdisciplinary: boolean
}

export interface LiteratureItem {
  title: string
  authors: string
  year: number
  venue: string
  url: string
  whyRead: string
}

export interface PastThesis {
  id: string
  title: string
  author: string
  year: number
  method: ThesisMethod
  pages: number
  summary: string
  consentShared: boolean
  scopeNote: string
}

export interface ThesisTopic {
  id: string
  title: string
  teamId: string
  universityId: UniversityId
  faculty: string
  field: string
  method: ThesisMethod
  feasibility: FeasibilityLevel
  timeframeMonths: number
  skillsRequired: string[]
  dataNeeds: string
  description: string
  researchGapHint: string
  starterLiterature: LiteratureItem[]
  pastTheses: PastThesis[]
  openSlots: number
  selectionDeadline: string // YYYY-MM-DD
  tags: string[]
  isNewFromSync?: boolean
}

export type OutreachStatus = 'draft' | 'sent' | 'read' | 'accepted' | 'declined'

export interface QuickQuestion {
  id: string
  question: string
  reply?: string
  askedAt: string
}

export interface UploadedPdfDoc {
  id: string
  name: string
  sizeLabel: string
  extractedQuery: string
  addedAt: string
}

export interface OutreachRequest {
  id: string
  topicId?: string
  teamId: string
  professorName: string
  labName: string
  researchIdea: string
  backgroundSummary: string
  targetStart: string
  status: OutreachStatus
  updatedAt: string
  etiquetteTip: string
  attachments?: string[]
  quickQuestions: QuickQuestion[]
}

export interface TimelineStep {
  id: string
  phase: 'Explore' | 'Proposal' | 'Research' | 'Submit'
  title: string
  dueDate: string // YYYY-MM-DD
  relativeNote: string
  whatToSubmit: string
  officialLabel: string
  officialUrl: string
  status: 'done' | 'in_progress' | 'upcoming'
  reminderEnabled: boolean
  serviceHelp: {
    name: string
    detail: string
    url: string
  }
}

export interface RuleItem {
  id: string
  category: 'Formatting' | 'Deadlines' | 'Supervision' | 'Etiquette'
  question: string
  answer: string
  programmeScope: string
  verifiedBy: string
  officialUrl: string
}

export interface PeerContact {
  id: string
  name: string
  role: 'Current MSc' | 'Alumni' | 'Postdoc mentor'
  programme: string
  labName: string
  stage: string
  thesisTitle: string
  canHelpWith: string[]
  agreedToBeContacted: boolean
  responseStyle: string
}

export type PersonaId = 'sofia' | 'nina'

export interface PersonaProfile {
  id: PersonaId
  name: string
  age: number
  programme: string
  semester: string
  university: string
  avatarInitials: string
  broadInterest: string
  suggestedQueries: string[]
  goal: string
  painSummary: string
  defaultShortlistIds: string[]
  defaultOutreach: OutreachRequest[]
}

export type WorkspaceSection =
  | 'matcher'
  | 'labs'
  | 'topics'
  | 'shortlist'
  | 'outreach'
  | 'timeline'
  | 'rules'
  | 'peers'

export interface ResearchQuestionDraft {
  id: string
  question: string
  angle: string
  method: ThesisMethod
  feasibility: FeasibilityLevel
  weeksEstimate: number
  scopeAdvice: string
}

export interface TeamMatchResult {
  team: ResearchTeam
  score: number // 0..100
  matchedTerms: string[]
  reason: string
  matchingTopics: ThesisTopic[]
}

export interface MatchAnalysis {
  query: string
  normalizedTerms: string[]
  teamMatches: TeamMatchResult[]
  topicMatches: Array<{
    topic: ThesisTopic
    team: ResearchTeam
    score: number
    matchedTerms: string[]
  }>
  suggestedQuestions: ResearchQuestionDraft[]
  interdisciplinaryNote?: string
  hasExactSignal: boolean
}
