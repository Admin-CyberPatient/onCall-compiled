// What the professor says when asked (25 Nov, 16 §9). Two kinds of help, one person:
// - How do I…: how the simulation works. Every patient, every phase, every replay. Never about the patient.
// - Help me think: how to think about this step, never the answer. The Guided patient (patient 2), first attempt only.
// Lines are generic per step, written once for every case (16 §4): they never name a diagnosis, test or drug.
// Production: per-case lines become an authoring field; typed questions go to an AI that only answers about the
// interface (11_Backend_Handoff).
import { PATIENT, type Step } from './data'
import { PATIENTS, ROTATIONS } from '../data/catalog'
import { phaseSetup, type Phase as RotationPhase, type PhaseSetup } from '../types'
import { visitPatient } from './briefingEdits'
import type { HistoryMode } from './state'

/** The patient by first name. The professor always speaks in the first person and names the patient rather than
 *  saying "he" or "she", so a line can never read as him talking about himself (Samyak, 25 Nov). */
const P = PATIENT.name.split(' ')[0]

/** 3 Dec (Samyak): a rotation is 1 Baseline · 1 Guided · 2 Supervised · 2 Independent (was 2 Guided · 2 · 2; the old
 *  Guided 1 is now Baseline, the old Guided 2 is now the one Guided patient). Ids were g1 · g2 · g2r. */
export type Phase = 'base' | 'guided' | 'guidedR' | 'sup' | 'ind'
export const PHASES: { id: Phase; label: string }[] = [
  { id: 'base', label: 'Baseline · interface help only' },
  { id: 'guided', label: 'Guided · interface + medical' },
  { id: 'guidedR', label: 'Guided · replay' },
  { id: 'sup', label: 'Supervised' },
  { id: 'ind', label: 'Independent' },
]
/** Tries per question (01 §7): Baseline 1 · Guided 3 · Supervised 2 · Independent 1. History taking has none.
 *  3 Dec: Baseline has no mistake rule; it plays like Independent (one try, no "have another look"). */
export const TRIES: Record<Phase, number> = { base: 1, guided: 3, guidedR: 3, sup: 2, ind: 1 }
/** 3 Dec (Samyak): each rotation sets its phases' tries and debrief (Admin → the rotation → Patients, the four phase
 *  boxes); TRIES are the defaults. The visit's rotation is its patient's (#visit-<id>); a shift patient, or a visit
 *  opened outside OnCall, uses the defaults. */
const ROTATION_PHASE: Record<Phase, RotationPhase> = { base: 'Baseline', guided: 'Guided', guidedR: 'Guided', sup: 'Supervised', ind: 'Independent' }
export function setupFor(p: Phase): PhaseSetup {
  const pt = PATIENTS[visitPatient() ?? '']
  const r = pt?.role === 'rotation' ? ROTATIONS.find((x) => x.id === pt.rotation) : null
  return r ? phaseSetup(r, ROTATION_PHASE[p]) : { tries: TRIES[p], debrief: true }
}
/** Tries at each answer in this visit's phase. */
export const triesFor = (p: Phase) => setupFor(p).tries
/** Medical help (Help me think, hints after a miss): the Guided patient, first attempt only. */
export const medical = (p: Phase) => p === 'guided'

export type HowTo = { q: string; a: string; show?: string[] }

const CHART: HowTo = { q: 'Where is the patient chart?', a: 'On the right. Write in it as you go. I read it afterwards.', show: ['#oc-chart', '.oc-chart-fab'] }
const BACK: HowTo = { q: 'Can I go back to a page?', a: 'No. Once you submit a page, it’s saved and the visit moves on.' }
const SUBMIT: HowTo = { q: 'How do I move on?', a: 'Use the button at the bottom of the panel on the left.', show: ['.cp-panel-f .cp-big', '.cp-panel-f'] }

const COUNT = ['', 'One try', 'Two tries', 'Three tries', 'Four tries', 'Five tries']
/** At the defaults these are the recorded lines word for word (profClips.ts); another count plays in the browser voice. */
function triesLine(p: Phase): string {
  const { tries, debrief } = setupFor(p)
  const c = `${COUNT[tries] ?? `${tries} tries`} on each question.`
  if (p === 'ind') return debrief ? `${c} I’ll go through everything with you afterwards.` : `${c} History taking has none.`
  if (p === 'base') return debrief ? `${c} This visit shows what you already know, so I’ll go through it all with you afterwards.` : `${c} This visit shows what you already know.`
  if (p === 'guidedR') return `${c} On a replay I don’t give hints.`
  return `${c} History taking has none.`
}

/** The questions offered on a step, most useful first. */
export function howTos(step: Step, mode: HistoryMode, phase: Phase): HowTo[] {
  const tries: HowTo = { q: 'How do tries work?', a: triesLine(phase) }
  switch (step.kind) {
    case 'history':
      return mode === 'ai'
        ? // 3 Dec (Samyak: it didn't highlight anything): before you start, there's no .oc-ask, only the Talk button row
          // (.oc-ask-idle); and there's no Talk | Type switch since 1 Dec, so the line names the button and the keyboard.
          [{ q: `How do I talk to ${P}?`, a: `Press Talk to ${P} and ask out loud, or use the keyboard beside it to type. ${P} answers like a person would.`, show: ['.oc-ask-idle', '.oc-ask-call', '.oc-ask'] },
          { q: 'How do I finish?', a: 'When you’ve asked enough, use Finish patient history at the bottom of the panel.', show: ['.oc-ai-foot .cp-big', '.cp-panel-f'] }, CHART, BACK]
        : [{ q: 'How do I ask a question?', a: `Pick a topic, then a question. ${P}’s answer shows on the picture.`, show: ['.cp-cats', '.cp-tabs2', '.cp-panel-b'] },
          { q: 'How do I finish?', a: 'When you’ve asked enough, use the button at the bottom of the panel.', show: ['.cp-panel-f'] }, CHART, BACK]
    case 'exam':
      return [{ q: 'How do I use a tool?', a: `Pick a tool, then click where on ${P} to use it.`, show: ['.cp-exam-wrap', '.cp-exam', '.cp-panel-b'] },
        { q: 'Where do my findings go?', a: 'Vital signs go into the chart by themselves. Everything else, you write in Findings.', show: ['#oc-chart', '.oc-chart-fab'] },
        { q: `How do I turn ${P} or lie ${P} down?`, a: 'Use Rotate and Lie down, on the left of the tools.', show: ['.cp-exam-1', '.cp-exam'] },
        SUBMIT]
    case 'radio': case 'either':
      return [{ q: 'How do I answer?', a: 'Pick one, then submit.', show: ['.cp-options', '.cp-either-b', '.cp-panel-b'] }, tries, CHART, BACK]
    case 'check':
      return [{ q: 'How many do I pick?', a: 'The line above the list says how many. Submit opens once you’ve picked that many.', show: ['.oc-count', '.cp-options'] }, tries, CHART, BACK]
    case 'orders':
      return [{ q: 'How do I place an order?', a: 'Open each one, choose, then save it. Continue opens when every order is set.', show: ['.cp-panel-b'] }, SUBMIT, CHART]
    case 'inputs': case 'meds':
      return [{ q: 'How do I add one?', a: 'Find it in the list, set how much and how often, then add it.', show: ['.cp-panel-b'] }, SUBMIT, CHART]
    case 'labs':
      return [{ q: 'How do I see a result?', a: 'Order a test, then open it. The result shows in the middle.', show: ['.cp-panel-b'] }, SUBMIT, CHART]
    case 'tags':
      return [{ q: 'How do I add one?', a: 'Type it or pick it from the list, then submit.', show: ['.cp-panel-b'] }, SUBMIT, CHART]
  }
}

const THINK: Record<string, string> = {
  history: `Think back over what ${P} has said. Is there anything ${P} mentioned that you haven’t asked more about?`,
  'pod2-history': 'What’s changed since yesterday, and what hasn’t?',
  exam: `Start from ${P}’s complaint. Which systems does it point to?`,
  'pod2-exam': `What would tell you ${P} is getting better, or worse?`,
  emergent: 'Is anything you’ve found an immediate danger?',
  ddx: 'Which conditions would explain most of what you’ve found?',
  labs: 'Which results would change what you do next?',
  'pod2-labs': `Which results would tell you ${P} is on track?`,
  working: 'Which option explains all of the findings?',
  plan: `How unwell is ${P} right now, and what does that call for?`,
  hospital: `Is ${P} safe to go home today? What would make you keep ${P} in?`,
  ancillary: `Does anything about ${P}’s life at home call for extra support?`,
  followup: `Who should see ${P} next, and how soon?`,
}
const THINK_KIND: Partial<Record<Step['kind'], string>> = {
  radio: `How closely does ${P} need watching, given what you’ve found?`,
  orders: `What does ${P} need, and what would be too much?`,
  inputs: `What does ${P} need now, and what can wait?`,
  meds: 'What needs treating now, and what can wait?',
  tags: 'Who else needs to be involved, given what you’ve found?',
  either: 'What would you gain by doing it today?',
}
/** Help me think: one question that points at the reasoning. */
/** Day 3 and later ask the same as Day 2. */
const dayId = (id: string) => id.replace(/^pod([3-9]|\d\d)-/, 'pod2-')
export const thinkLine = (step: Step) => THINK[dayId(step.id)] ?? THINK_KIND[step.kind] ?? 'Go back over what you’ve found so far. What matters most?'

/** What he says as each step opens, in the Guided patient: what this step is for, medically. Never the answer. */
const INTRO: Record<string, string> = {
  history: `First, find out what brought ${P} in. Let ${P} tell it in their own words, then fill in the gaps.`,
  'pod2-history': `New day. Find out how ${P} has been since yesterday.`,
  exam: `Now examine ${P}. Take the vital signs, then examine what the story points to. Write what you find in the chart.`,
  'pod2-exam': `Check how ${P} is doing today compared with yesterday.`,
  emergent: 'Before going further: does anything need doing right now?',
  ddx: 'Time to narrow it down. Which conditions fit what you’ve heard and found?',
  labs: 'Order the tests that answer the questions you still have. You won’t need all of them.',
  'pod2-labs': `Which results do you need to see how ${P} is doing?`,
  working: 'Now commit to one diagnosis. Your results can help.',
  plan: `Decide how you’ll manage ${P} from here.`,
  hospital: `Where should ${P} be looked after: in hospital, under observation, or at home?`,
  ancillary: `Think about ${P}’s life outside the clinic. Is extra support needed?`,
  followup: `Last step: who should see ${P} next, and when?`,
}
const INTRO_KIND: Partial<Record<Step['kind'], string>> = {
  radio: `Where should ${P} stay today? It depends on how closely ${P} needs watching.`,
  orders: `These are ${P}’s orders: diet, activity, and how often to check in.`,
  inputs: `Fluids and anything else going into ${P}.`,
  meds: `Choose ${P}’s medicines: what, how much and how often.`,
  tags: `Who else should be involved in ${P}’s care?`,
  either: 'A choice about today. Think about what it would add.',
}
export const introLine = (step: Step) => INTRO[dayId(step.id)] ?? INTRO_KIND[step.kind] ?? 'New step. Take a moment to read what it’s asking.'

/** Help me think, the second time: a little closer to the reasoning, still never the answer. */
const DEEPER: Record<string, string> = {
  history: `Cover the symptoms, past illnesses, medicines, family and how ${P} lives.`,
  exam: 'Vital signs first. Then look most closely at the part of the body the symptoms point to.',
  emergent: `Look at ${P}’s vital signs again. Are any of them dangerous?`,
  ddx: 'Look at your chart. Which findings stand out? Pick the conditions that would explain them.',
  labs: 'For each test, ask yourself: would the result change what I do?',
  working: 'Which of your possibilities do the results not support? Rule those out.',
  hospital: `How stable is ${P}? Could ${P} be looked after safely at home?`,
  ancillary: `Does ${P} live alone, work, care for anyone? What would help at home?`,
  followup: 'Think about what still needs checking, and who is best placed to check it.',
}
export const deeperLine = (step: Step) => DEEPER[dayId(step.id)] ?? 'Read the question again, then check your chart for what you’ve found.'

/** The hint after a miss (the Guided patient only): the step's question first, then the kind of mistake. */
export function missHint(step: Step, miss: number): string {
  if (miss <= 1) return thinkLine(step)
  return step.kind === 'check' || step.kind === 'orders' || step.kind === 'tags' ? 'At least one of your choices isn’t right.' : 'Put the history and the exam together. What fits all of it?'
}

const MEDICAL = /(diagnos|what('?s| is) wrong|what does he have|should i|which (test|drug|medicine|medication|answer|one)|dose|treat|right answer|correct answer|is it )/i
/** A typed question: answered from the step's How do I list, or politely turned away when it's about the patient. */
export function answerTyped(text: string, list: HowTo[], phase: Phase): { a: string; show?: string[] } {
  if (MEDICAL.test(text)) {
    return { a: medical(phase) ? 'That’s one for Help me think, below.' : 'That one’s yours to work out. I’ll go through it with you afterwards.' }
  }
  const words = text.toLowerCase().match(/[a-z]{3,}/g) ?? []
  const all = [...list, CHART, BACK, { q: 'How do I stop?', a: 'Use Pause visit, finish later, at the foot of this menu. I’ll keep your place.' }]
  let best: HowTo | null = null, top = 0
  for (const h of all) {
    const hay = (h.q + ' ' + h.a).toLowerCase()
    const n = words.filter((w) => !['how', 'the', 'can', 'what', 'where', 'does', 'this', 'and'].includes(w) && hay.includes(w)).length
    if (n > top) { top = n; best = h }
  }
  return best ? { a: best.a, show: best.show } : { a: 'I don’t have an answer for that one yet. Try one of the questions above.' }
}
