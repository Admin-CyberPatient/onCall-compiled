// The professor's guidance on one competency, across patients (Samyak's comment on the competency panel, 9 Nov):
// what keeps costing points, one habit to build, and who to practise on. Shown in the competency side panel next to the
// reading. Presented as the professor, never as an "AI" feature.
// Prototype: built from the learner's best attempts and each patient's breakdown and coaching notes (the same content
// the debrief's "How to score higher" uses). Production: the professor writes it from the learner's per-criterion
// scores across attempts (11_Backend_Handoff.md §21 and §23).
import type { Learner, RotationId } from '../types'
import { breakdownFor } from './breakdowns'
import { COMPETENCIES, PATIENTS, TARGET as DEFAULT_TARGET, best, honorific, targetFor, targetOfPatient, whoToSeeAgain } from './catalog'
import { debriefFor } from './content'

const KIND: Record<string, string> = { missed: 'Missed', wrong: 'Wrong choice', extra: 'Not needed' }

/** One rule of thumb per competency, in COMPETENCIES order: the habit that lifts it on any patient. */
const HABIT = [
  'Before any test, ask the questions that would change your plan: red flags, every medicine, and what worries the patient most.',
  'Name the examination you need before you start, and say each finding out loud, normal ones too.',
  'Say your leading diagnosis and the one test that would change it, before ordering anything.',
  'Decide where the patient should be looked after, who else needs to know, and, before they leave, the two signs that should bring them back.',
  'For every medicine you start or send home, check the dose, the route and one thing that could go wrong.',
  'Write down what you looked for and didn’t find as well as what you found.',
]

export interface GuidanceStep { kind: string; text: string; note?: string; patient: string }
export interface SkillGuidance {
  /** The professor's one-line read of where the skill stands. */
  line: string
  /** Up to three items that cost points, one per patient, lowest score first. */
  steps: GuidanceStep[]
  /** A coaching note from the weakest patient's case if there is one, else the competency's habit. */
  habit: string
  /** Who to practise on next. */
  next: { id: string; name: string; score: number } | null
  /** For "Ask your professor": everything above as one paragraph. */
  explain: string
  /** For the typeset panel (11 Nov): the average, how many patients, how many under target, and the pattern line. */
  avg: number
  count: number
  under: number
  pattern: string
  /** The target the panel compares with (16 Nov). */
  target: number
}

export function guidanceFor(l: Learner, ci: number, rotationId?: RotationId): SkillGuidance | null {
  const c = COMPETENCIES[ci]
  const all = whoToSeeAgain(l, ci, rotationId)
  // 16 Nov: one rotation's panel uses that rotation's target; everything combined keeps the default.
  const TARGET = rotationId ? targetFor(rotationId) : DEFAULT_TARGET
  if (!all.length) return null
  const avg = Math.round(all.reduce((a, x) => a + x.score, 0) / all.length)
  const under = all.filter((x) => x.score < targetOfPatient(x.id)).slice(0, 3)
  const steps: GuidanceStep[] = []
  let coach = ''
  for (const w of under) {
    const p = PATIENTS[w.id]
    const d = debriefFor(p)
    const a = best(l.attempts[w.id])
    if (!a) continue
    if (!coach && d.coaching?.[ci]) coach = d.coaching[ci]
    const items = breakdownFor(w.id, d, a.scores, targetOfPatient(w.id)).comps[ci].groups
      .flatMap((g) => g.items.map((x) => ({ x, group: g.title.split(' · ')[0] })))
      .filter(({ x }) => KIND[x.mark])
      .sort((m, n) => (n.x.points ?? 1) - (m.x.points ?? 1))
    const top = items[0]
    if (!top) continue
    // A patient set to hints only: say where the points went, never the answer.
    steps.push(d.reveal === 'hints'
      ? { kind: KIND[top.x.mark], text: `an item under “${top.group}”`, patient: honorific(p) }
      : { kind: KIND[top.x.mark], text: top.x.text, note: top.x.note, patient: honorific(p) })
  }
  const kinds = steps.map((x) => x.kind)
  const common = ['Missed', 'Wrong choice', 'Not needed'].map((k) => [k, kinds.filter((x) => x === k).length] as const).sort((a, b) => b[1] - a[1])[0]
  const pattern = common && common[1] > 1
    ? common[0] === 'Missed' ? ' Most of the points went on things left out, not wrong choices.' : common[0] === 'Wrong choice' ? ' Most of the points went on choices that didn’t fit the patient.' : ' Most of the points went on steps the patient didn’t need.'
    : ''
  const who = under.length === all.length ? (all.length === 1 ? 'that patient is' : all.length === 2 ? 'both are' : 'all of them are') : under.length === 1 ? 'one patient is' : `${under.length} patients are`
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
  const head = `Your ${c.name.toLowerCase()} averages ${avg}% across ${all.length} ${all.length === 1 ? 'patient' : 'patients'}`
  const line = !under.length
    ? `Your ${c.name.toLowerCase()} is at target with every patient so far (${avg}% on average). To push it higher, keep one habit going.`
    : avg >= TARGET
      ? `${head}, at target overall, but ${who} below ${TARGET}%.${pattern}`
      : `${head}, ${TARGET - avg} points under target. ${cap(who)} below ${TARGET}%.${pattern}`
  const habit = coach || HABIT[ci]
  const low = under[0] ?? null
  const next = low ? { id: low.id, name: PATIENTS[low.id].name, score: low.score } : null
  const explain = `${line} ${steps.map((x) => `With ${x.patient}: ${x.kind.toLowerCase()}, ${x.text}.`).join(' ')} The habit to build: ${habit}${next ? ` Then see ${honorific(PATIENTS[next.id])} again and try it there.` : ''}`
  return { line, steps, habit, next, explain, avg, count: all.length, under: under.length, pattern: pattern.trim(), target: TARGET }
}
