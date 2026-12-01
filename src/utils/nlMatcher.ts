import type {
  MatchAnalysis,
  ResearchQuestionDraft,
  ResearchTeam,
  TeamMatchResult,
  ThesisTopic,
} from '../types/thesis'

const SYNONYM_MAP: Record<string, string[]> = {
  llm: ['llm', 'llms', 'large language model', 'nlp', 'generative', 'rag', 'chatbot', 'transformer', 'prompt', 'foundation models'],
  llms: ['llm', 'llms', 'large language model', 'nlp', 'rag', 'foundation models'],
  gpt: ['llm', 'llms', 'nlp', 'foundation models'],
  nlp: ['nlp', 'llm', 'language', 'text', 'multilingual', 'rag'],
  medical: ['medical', 'clinical', 'health', 'healthcare', 'hospital', 'patient', 'ehr', 'biomedical', 'diagnostics', 'medicina', 'clinico'],
  medicina: ['medical', 'clinical', 'health', 'biomedical', 'patient'],
  clinical: ['clinical', 'medical', 'health', 'patient', 'ehr', 'hospital'],
  health: ['health', 'healthcare', 'medical', 'clinical', 'biomedical', 'public health'],
  sustainability: ['sustainability', 'sustainable', 'esg', 'green', 'climate', 'circular', 'energy', 'carbon', 'sostenibilita', 'sostenibilità'],
  sostenibilita: ['sustainability', 'sustainable', 'esg', 'climate', 'circular'],
  esg: ['esg', 'sustainability', 'business', 'organization', 'climate'],
  climate: ['climate', 'sustainability', 'energy', 'esg', 'green'],
  business: ['business', 'digital business', 'management', 'strategy', 'firm', 'enterprise', 'economics', 'organization', 'sme'],
  economics: ['economics', 'business', 'management', 'policy', 'strategy'],
  ai: ['ai', 'machine learning', 'deep learning', 'llm', 'nlp', 'explainable ai'],
  ml: ['machine learning', 'ai', 'deep learning', 'pytorch', 'multimodal', 'fairness'],
  hci: ['hci', 'ux', 'ui', 'usability', 'interface', 'human-centered', 'design', 'prototype', 'user'],
  ux: ['ux', 'ui', 'hci', 'usability', 'interface', 'design', 'user'],
  design: ['design', 'ux', 'hci', 'prototype', 'interface', 'visualization'],
  software: ['software', 'engineering', 'code', 'developer', 'visualization', 'testing', 'programming'],
  code: ['code', 'software', 'developer', 'programming', 'engineering'],
  communication: ['communication', 'media', 'journalism', 'social media', 'public health', 'comunicazione'],
  comunicazione: ['communication', 'media', 'journalism'],
  media: ['media', 'communication', 'journalism', 'social media'],
  fairness: ['fairness', 'bias', 'trust', 'explainable ai', 'privacy'],
  privacy: ['privacy', 'trust', 'fairness', 'security'],
  energy: ['energy', 'grid', 'climate', 'sustainability', 'optimization'],
  interdisciplinary: ['interdisciplinary', 'business', 'sustainability', 'communication', 'hci'],
}

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'with', 'in', 'on', 'to', 'of', 'my', 'i', 'want', 'would', 'like',
  'something', 'about', 'that', 'this', 'is', 'are', 'be', 'can', 'me', 'help', 'thesis', 'master', 'masters',
  'topic', 'find', 'looking', 'interested', 'interest', 'work', 'working', 'project', 'research', 'how', 'what',
  'into', 'within', 'one', 'semester', 'job', 'land', 'good', 'feasible', 'tesi', 'vorrei', 'fare', 'su', 'con',
])

function tokenize(raw: string): string[] {
  const cleaned = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .slice(0, 500)

  const words = cleaned
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))

  return Array.from(new Set(words))
}

function expandTerms(tokens: string[]): string[] {
  const expanded = new Set<string>()
  for (const token of tokens) {
    expanded.add(token)
    if (SYNONYM_MAP[token]) {
      for (const syn of SYNONYM_MAP[token]) {
        expanded.add(syn)
      }
    }
  }
  return Array.from(expanded)
}

function generateResearchQuestions(
  rawQuery: string,
  tokens: string[],
  expanded: string[],
  topTeam?: ResearchTeam,
): ResearchQuestionDraft[] {
  const hasMed = expanded.some((t) => ['medical', 'clinical', 'health', 'hospital', 'patient', 'biomedical'].includes(t))
  const hasLlm = expanded.some((t) => ['llm', 'llms', 'nlp', 'rag', 'foundation models', 'ai'].includes(t))
  const hasSust = expanded.some((t) => ['sustainability', 'esg', 'climate', 'green', 'circular', 'energy'].includes(t))
  const hasBiz = expanded.some((t) => ['business', 'digital business', 'management', 'strategy', 'organization', 'economics'].includes(t))
  const hasHci = expanded.some((t) => ['hci', 'ux', 'ui', 'usability', 'interface', 'explainable ai', 'trust'].includes(t))
  const hasSw = expanded.some((t) => ['software', 'code', 'developer', 'visualization', 'engineering'].includes(t))

  if (hasMed && hasLlm) {
    return [
      {
        id: 'rq-med-1',
        question: 'How reliably do open-weight LLMs ground citations on clinical discharge notes?',
        angle: 'Empirical benchmark',
        method: 'Empirical',
        feasibility: 'High',
        weeksEstimate: 22,
        scopeAdvice: '1 cleared dataset + 3 models.',
      },
      {
        id: 'rq-med-2',
        question: 'Which confidence UI helps clinicians spot LLM summary errors fastest?',
        angle: 'Medical UX study',
        method: 'Design & Build',
        feasibility: 'High',
        weeksEstimate: 20,
        scopeAdvice: '2 prototypes + 16 users.',
      },
      {
        id: 'rq-med-3',
        question: 'Do multimodal clinical predictors show calibration bias across patient subgroups?',
        angle: 'Fairness audit',
        method: 'Empirical',
        feasibility: 'Moderate',
        weeksEstimate: 24,
        scopeAdvice: 'MIMIC-IV + subgroup eval.',
      },
    ]
  }

  if (hasSust && (hasBiz || hasLlm)) {
    return [
      {
        id: 'rq-sust-1',
        question: 'What barriers shape how Swiss SMEs adopt AI for ESG reporting?',
        angle: 'Business & AI',
        method: 'Mixed Methods',
        feasibility: 'High',
        weeksEstimate: 20,
        scopeAdvice: '10–12 interviews + reports.',
      },
      {
        id: 'rq-sust-2',
        question: 'Can explainable NLP separate real climate targets from greenwashing?',
        angle: 'Applied NLP',
        method: 'Mixed Methods',
        feasibility: 'Moderate',
        weeksEstimate: 22,
        scopeAdvice: 'ClimateBERT + 60 reports.',
      },
      {
        id: 'rq-sust-3',
        question: 'Do live CO2 badges nudge teams toward smaller enterprise AI models?',
        angle: 'Product experiment',
        method: 'Design & Build',
        feasibility: 'High',
        weeksEstimate: 19,
        scopeAdvice: 'Dashboard + 8 PM tests.',
      },
    ]
  }

  if (hasHci) {
    return [
      {
        id: 'rq-hci-1',
        question: 'How do inline uncertainty cues reduce over-reliance on AI assistants?',
        angle: 'UX evaluation',
        method: 'Design & Build',
        feasibility: 'High',
        weeksEstimate: 20,
        scopeAdvice: '2 conditions + 18 users.',
      },
      {
        id: 'rq-hci-2',
        question: 'Which privacy cues help non-experts audit everyday AI tools?',
        angle: 'Usable privacy',
        method: 'Mixed Methods',
        feasibility: 'High',
        weeksEstimate: 21,
        scopeAdvice: 'Figma prototype + 2 rounds.',
      },
    ]
  }

  if (hasSw) {
    return [
      {
        id: 'rq-sw-1',
        question: 'How do AI coding assistants change architectural drift in OSS repos?',
        angle: 'Repo mining',
        method: 'Empirical',
        feasibility: 'High',
        weeksEstimate: 22,
        scopeAdvice: '20 repos + 3 metrics.',
      },
      {
        id: 'rq-sw-2',
        question: 'Do dependency maps help developers review LLM pull requests faster?',
        angle: 'Developer tool',
        method: 'Design & Build',
        feasibility: 'High',
        weeksEstimate: 23,
        scopeAdvice: '3 PR tasks + 10 devs.',
      },
    ]
  }

  const topicPhrase = tokens.slice(0, 4).join(' ') || rawQuery.trim().slice(0, 40)
  return [
    {
      id: 'rq-gen-1',
      question: `How do current ${topicPhrase} methods perform on a focused 1-semester benchmark?`,
      angle: topTeam ? topTeam.shortName : 'Empirical study',
      method: 'Empirical',
      feasibility: 'High',
      weeksEstimate: 20,
      scopeAdvice: '1 dataset + 2–3 baselines.',
    },
    {
      id: 'rq-gen-2',
      question: `What key barrier blocks ${topicPhrase} adoption, and how can a prototype fix it?`,
      angle: 'Design & eval',
      method: 'Mixed Methods',
      feasibility: 'High',
      weeksEstimate: 21,
      scopeAdvice: '8–10 interviews + 1 prototype.',
    },
  ]
}

export function analyzeNaturalLanguageQuery(
  rawQuery: string,
  teams: ResearchTeam[],
  topics: ThesisTopic[],
): MatchAnalysis {
  const trimmed = rawQuery.trim()
  const tokens = tokenize(trimmed)
  const expanded = expandTerms(tokens)

  if (!trimmed || tokens.length === 0) {
    return {
      query: trimmed,
      normalizedTerms: [],
      teamMatches: [],
      topicMatches: [],
      suggestedQuestions: [],
      hasExactSignal: false,
    }
  }

  const teamMap = new Map(teams.map((t) => [t.id, t]))

  const topicMatches = topics
    .map((topic) => {
      const team = teamMap.get(topic.teamId)!
      const corpus = [
        topic.title,
        topic.field,
        topic.description,
        topic.faculty,
        topic.method,
        ...topic.tags,
        ...topic.skillsRequired,
        ...team.researchAreas,
        ...team.keywords,
      ]
        .join(' ')
        .toLowerCase()

      const matchedDirect = tokens.filter((tk) => corpus.includes(tk))
      const matchedExpanded = expanded.filter((tk) => corpus.includes(tk))
      const rawHits = matchedDirect.length * 16 + Math.min(matchedExpanded.length, 6) * 7

      if (matchedDirect.length === 0 && matchedExpanded.length < 2) {
        return null
      }

      const slotAdjustment = topic.openSlots > 0 ? 8 : -10
      const score = Math.max(18, Math.min(98, 28 + rawHits + slotAdjustment))

      const prettyTerms = Array.from(new Set([...matchedDirect, ...matchedExpanded])).slice(0, 4)
      return { topic, team, score, matchedTerms: prettyTerms }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.score - a.score)

  const teamMatches: TeamMatchResult[] = teams
    .map((team) => {
      const corpus = [
        team.name,
        team.faculty,
        team.professor,
        team.summary,
        ...team.researchAreas,
        ...team.keywords,
      ]
        .join(' ')
        .toLowerCase()

      const matchedDirect = tokens.filter((tk) => corpus.includes(tk))
      const matchedExpanded = expanded.filter((tk) => corpus.includes(tk))
      const matchingTopics = topicMatches.filter((m) => m.team.id === team.id).map((m) => m.topic)

      if (matchedDirect.length === 0 && matchedExpanded.length < 2 && matchingTopics.length === 0) {
        return null
      }

      const directWeight = matchedDirect.length * 18
      const expandedWeight = Math.min(matchedExpanded.length, 6) * 7
      const topicBoost = matchingTopics.length > 0 ? 10 : 0
      const slotFactor = team.openSlots > 0 ? 6 : -12
      const score = Math.max(20, Math.min(97, 25 + directWeight + expandedWeight + topicBoost + slotFactor))

      const displayTerms = Array.from(new Set([...matchedDirect, ...matchedExpanded])).slice(0, 3)
      const reason = team.researchAreas.slice(0, 2).join(' · ')

      return {
        team,
        score,
        matchedTerms: displayTerms,
        reason,
        matchingTopics,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => {
      if (Math.abs(b.score - a.score) <= 4) {
        return (b.team.openSlots > 0 ? 1 : 0) - (a.team.openSlots > 0 ? 1 : 0)
      }
      return b.score - a.score
    })

  const hasExactSignal = teamMatches.length > 0
  const facultiesMatched = new Set(teamMatches.slice(0, 3).map((m) => m.team.faculty))
  const interdisciplinaryNote =
    facultiesMatched.size >= 2
      ? `Spans ${facultiesMatched.size} faculties. USI allows co-supervision.`
      : undefined

  return {
    query: trimmed,
    normalizedTerms: tokens,
    teamMatches,
    topicMatches,
    suggestedQuestions: hasExactSignal
      ? generateResearchQuestions(trimmed, tokens, expanded, teamMatches[0]?.team)
      : [],
    interdisciplinaryNote,
    hasExactSignal,
  }
}
