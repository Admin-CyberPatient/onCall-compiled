// The professor in AI history taking, after his briefing (25 Nov, v53). Samyak: "tell them how to do something, and then
// we can help them if they are stuck… short nudges on slips". So after each answer he says at most one short line,
// and only when something slipped: no praise, no plan, no next steps (those were "a huge wall of text… extremely
// confusing", v51–52, dropped). How to take the history is in his briefing before the first question (profBrief.ts).
// Prototype: questions are read with word patterns. In production the AI that scores the history tags each question
// as it's asked, with the same checks (11_Backend_Handoff.md).
import { PATIENT } from './data'

const P = PATIENT.name.split(' ')[0]

export type HistState = { n: number; met: Set<string>; said: Set<string>; topic: string | null }
export const freshHist = (): HistState => ({ n: 0, met: new Set(), said: new Set(), topic: null })

/* What each check looks like in a question (word patterns stand in for the AI). */
const RX = {
  introduce: /\b(i am|i'?m|im|my name is|this is)\b.*\b(doctor|dr|student|resident|clerk|medical)\b|\bmy name is\b/i,
  open: /^(so,?\s*|and\s*|okay,?\s*|hi,?\s*|hello,?\s*)*(what (brings|brought|can i do)|how can i help|tell me|what('?s| is| has) (been )?(going on|happening|wrong)|how (are|have) you been|can you tell me|what seems|in your own words|start from the beginning)/i,
  signpost: /\b(now i'?d like to|now i would like to|i'?m going to ask|i'?d like to ask|moving on|let'?s (talk|move|turn|go)|next,? i|switch(ing)? to|a few (more )?questions about|change (the )?topic)\b/i,
  empathy: /\b(sorry to hear|that (must|sounds)|sounds (hard|difficult|stressful|worrying|scary|tough)|i (can )?(understand|imagine)|that'?s (hard|tough|a lot|understandable))\b/i,
  jargon: /\b(dyspn|polyuri|polydips|nocturi|syncop|paraesthe|paresthe|myocard|hypertens|hyperglyc|diaphores|orthopn|ha?ematur|dysuri|pyrex|febrile|malaise|letharg|hypothyr|hyperthyr|goit|euthyr|tachycard|dysphag|odynoph|intoleran|anorexi|haemopty|hemopty)\w*/i,
  leading: /\b(you don'?t|you haven'?t|you aren'?t|you'?re not|you didn'?t)\b.*\?\s*$|,\s*(right|isn'?t (it|that)|don'?t you|aren'?t you|correct|have you)\?\s*$/i,
  cue: /\b(worr(y|ied)|scared|afraid|anxious|stress(ed|ful)?|nervous|frighten(ed|ing)|upset)\b/i,
}
// Two questions in one: two question marks, or a second clause with its own "do you / have you…". A list in one
// question ("Any fever, chills or sweats?") is fine.
const isDouble = (q: string) => (q.match(/\?/g) ?? []).length >= 2 || /\b(and|or) (do|does|did|have|has|are|is|was|were|can|could|would) you\b/i.test(q)

export type Turn = { q: string; category: string | null; repeat: boolean; answer: string }

/** One short line when something slipped, or nothing. Each kind is said once, except repeats and double questions. */
export function coachTurn(h: HistState, t: Turn): string | null {
  const first = h.n === 0
  h.n++
  for (const k of ['introduce', 'open', 'signpost', 'empathy'] as const) if (RX[k].test(t.q)) h.met.add(k)
  const prev = h.topic
  if (t.category) h.topic = t.category
  const once = (key: string, text: string) => { if (h.said.has(key)) return null; h.said.add(key); return text }
  const lines = [
    t.repeat && `You’ve asked ${P} that already.`,
    isDouble(t.q) && `That was two questions at once. ${P} will probably only answer one.`,
    RX.jargon.test(t.q) && once('jargon', `Try that in everyday words, the way ${P} would say it.`),
    RX.leading.test(t.q) && once('leading', `Try asking that without suggesting the answer.`),
    first && !h.met.has('introduce') && once('intro', `Tell ${P} who you are first.`),
    !first && h.n <= 3 && !h.met.has('open') && once('open', `Try an open question first, and let ${P} talk.`),
    prev && t.category && t.category !== prev && !h.met.has('signpost') && h.n > 4 && once('sign', `Tell ${P} when you change topic.`),
    RX.cue.test(t.answer) && !RX.empathy.test(t.q) && once('cue', `${P} mentioned feeling stressed. Say something about that before you move on.`),
  ]
  return lines.find((l): l is string => !!l) ?? null
}

/* ---------- Help me think in history taking: the case ladder (Q-H4, 25 Nov, Samyak: "Yes, name the area") ----------
   First a question about the reasoning (profHelp thinkLine), then the area of history that still holds something
   this patient needed: named, never the question itself. It updates as you ask, so it always points at what's left. */
const AREA: Record<string, string> = {
  'Patient Information': `who ${P} is`,
  'Chief Complaint': `why ${P} came in`,
  'History of Present Illness': `how ${P} has been lately`,
  'Past Medical History': `${P}’s past health`,
  'Family History': `${P}’s family`,
  'Social History': `how ${P} lives`,
  'Review of Systems': 'the other body systems',
  Inquiry: `how ${P} is today`,
}
type Cat = { name: string; questions: { q: string; required?: boolean }[] }
/** The first area, in history order, with a required item not yet asked; null when the case marks none. */
export function areaHint(categories: Cat[], asked: string[]): string | null {
  if (!categories.some((c) => c.questions.some((q) => q.required))) return null
  const gap = categories.find((c) => c.questions.some((q) => q.required && !asked.includes(q.q)))
  if (!gap) return `You’ve found out what matters for ${P}. Sum it up, ask if there’s anything else, then finish.`
  return `There’s something about ${AREA[gap.name] ?? gap.name.toLowerCase()} you haven’t found out yet.`
}
