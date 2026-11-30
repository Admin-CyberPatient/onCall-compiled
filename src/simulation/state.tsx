// Shared state for the prototype: answers per step, chart text, and helpers that turn an answer into lines of text
// (used by the patient chart and the feedback page). Nothing is saved; a reload starts over.
import { createContext, useContext } from 'react'
import { CASE, FREQ_LABEL, type Step } from './data'

export type MedOrder = { id: number; name: string; strength: string; freq: string; iv: boolean; ivDur: string; note?: string }
export type InputOrder = { item: string; rate: string; duration: string }
export type Answers = Record<string, unknown>

export type Sim = {
  answers: Answers
  setAnswer: (id: string, v: unknown) => void
  chart: Record<string, string>
  setChart: (k: string, v: string) => void
  labFocus: string | null
  setLabFocus: (t: string | null) => void
  doctor: string
  /** How History Taking works: the click-through question list, or typed/spoken questions to an AI patient. */
  historyMode: HistoryMode
  /** Which design: CyberPatient's simulation as it is today, or the OnCall redesign (24 Nov). */
  look: Look
}
export type HistoryMode = 'click' | 'ai'
/** 26 Nov (Samyak): a hospital day's history is Inquiry, and Inquiry is click-through only, never the AI conversation. */
export const modeFor = (step: Step, mode: HistoryMode): HistoryMode => (/^POD\d+$/.test(step.section) ? 'click' : mode)
export type Look = 'oncall' | 'cp'

// Words that stay as written in sentence case: abbreviations and codes.
const KEEP = /^(AI|IV|RPO|NPO|CBC|ECG|EKG|BID|TID|QID|PRN|POD\d*|[A-Z]{2,}\d*|Dr\.?)$/
/** Sentence case for the OnCall look ("Finish Patient History" → "Finish patient history"). */
export const sentence = (s: string) => s.split(' ').map((w, i) => (i === 0 || KEEP.test(w) ? w : w.toLowerCase())).join(' ')
/** Copy as the current look writes it: CyberPatient's Title Case, or OnCall's sentence case. */
export const useCopy = () => {
  const { look } = useSim()
  return (s: string) => (look === 'oncall' ? sentence(s) : s)
}
export const SimCtx = createContext<Sim | null>(null)
export const useSim = () => useContext(SimCtx)!

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : [])
const rec = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})

/** What the learner did on a step, as short lines. */
export function yours(step: Step, v: unknown): string[] {
  switch (step.kind) {
    case 'history': case 'check': case 'labs': case 'tags': return arr(v)
    case 'exam': { const e = rec(v); return [...arr(e.general), ...arr(e.additional)] }
    case 'radio': case 'either': return typeof v === 'string' ? [v] : []
    case 'orders': return Object.entries(rec(v)).map(([k, x]) => `${k}: ${x}`)
    case 'inputs': return Object.values(rec(v)).flatMap((l) => (l as InputOrder[]).map((i) => [i.item, i.rate && `rate ${i.rate}`, i.duration && `duration ${i.duration}`].filter(Boolean).join(', ')))
    // 26 Nov (Samyak): the chart keeps each medicine's own instructions too.
    case 'meds': return ((v as MedOrder[] | undefined) ?? []).map((m) => [`${m.name} ${m.strength}`, (FREQ_LABEL[m.freq] ?? m.freq).toLowerCase(), m.iv && (m.ivDur ? `IV for ${m.ivDur} hours` : 'IV'), m.note?.trim() && `“${m.note.trim()}”`].filter(Boolean).join(', '))
  }
}

/** The made-up answer key for a step; empty when the prototype has none. */
export function expected(step: Step): string[] {
  switch (step.kind) {
    case 'history': return step.categories.flatMap((c) => c.questions.filter((q) => q.required).map((q) => q.q))
    case 'exam': return CASE.examRequired
    case 'radio': return [step.correct]
    case 'check': return step.correct
    case 'orders': return step.categories.filter((c) => c.correct).map((c) => `${c.name}: ${c.correct}`)
    case 'labs': return step.correct ?? step.tests.slice(0, step.applicable)
    case 'tags': return step.correct ?? []
    default: return []
  }
}

/** 0–100, or null when the step has no key. */
export function score(step: Step, v: unknown): number | null {
  const key = expected(step)
  if (!key.length) return null
  const mine = new Set(yours(step, v))
  return Math.round((key.filter((k) => mine.has(k)).length / key.length) * 1000) / 10
}

export const isRight = (step: Step, v: unknown) => score(step, v) === 100
