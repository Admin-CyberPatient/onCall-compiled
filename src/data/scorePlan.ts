// "How to score higher": builds the professor's plan from one visit (09 §6). Used by the learner's debrief and the
// Admin's preview, so both show the same plan. Prototype logic; in production the professor answers from the same
// fields (11_Backend_Handoff.md §21).
import type { PlanSkill, PlanStep } from '../components/ScorePlan'
import type { Rotation } from '../types'
import type { CaseBreakdown } from './breakdowns'
import { COMPETENCIES, targetFor } from './catalog'
import { materialsFor, splitMaterials, type DebriefContent } from './content'

const KIND: Record<string, string> = { missed: 'Missed', wrong: 'Wrong choice', extra: 'Not needed' }
/** Word stems, so "examination" finds "Examining the abdomen". No match, no reading: never a wrong link. */
const words = (t: string) => t.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 4 && !['which', 'their', 'about', 'patient'].includes(w)).map((w) => w.slice(0, 5))

export interface Plan { skills: PlanSkill[]; more: { title: string; note?: string }[]; hints: boolean }

/** Each skill under target in this visit (lowest first, up to 3): the takeaway, the coaching note, the two items worth
 *  most points that cost points, and a reading tagged with that skill (else matched by words). */
export function planFor(c: DebriefContent, bd: CaseBreakdown, scores: (number | null)[], r: Rotation, materials = materialsFor(r)): Plan {
  const hints = c.reveal === 'hints'
  const readings = [...c.reading, ...splitMaterials(materials).study]
  const used = new Set<string>()
  const TARGET = targetFor(r.id) // 16 Nov: the rotation's own target
  const weak = scores.map((sc0, i) => ({ sc0, i })).filter((x) => x.sc0 != null && (x.sc0 as number) < TARGET).sort((x, y) => (x.sc0 as number) - (y.sc0 as number)).slice(0, 3)
  const stepsOf = (i: number): PlanStep[] => {
    const costly = bd.comps[i].groups
      .flatMap((g) => g.items.map((x) => ({ x, group: g.title.split(' · ')[0] })))
      .filter(({ x }) => KIND[x.mark])
      .sort((p, q) => (q.x.points ?? 1) - (p.x.points ?? 1))
    if (!hints) return costly.slice(0, 2).map(({ x }) => ({ kind: KIND[x.mark], text: x.text, note: x.note }))
    // Hints only: say where points went, never the answer.
    const n = new Map<string, number>()
    costly.forEach(({ x, group }) => n.set(`${KIND[x.mark]}|${group}`, (n.get(`${KIND[x.mark]}|${group}`) ?? 0) + 1))
    return [...n].slice(0, 2).map(([k, count]) => { const [kind, group] = k.split('|'); return { kind, text: `${count === 1 ? 'one item' : `${count} items`} under “${group}”` } })
  }
  const picks = new Map<number, { title: string; note?: string }>()
  const take = (i: number, m?: { title: string; note?: string }) => { if (m && !picks.has(i)) { used.add(m.title); picks.set(i, m) } }
  // 1. A reading tagged with the skill. 2. The skill's own name. 3. The words of the steps that cost points.
  weak.forEach(({ i }) => take(i, readings.find((x) => !used.has(x.title) && x.skills?.includes(COMPETENCIES[i].name))))
  const byWords = (i: number, key: Set<string>) => take(i, readings.find((x) => !used.has(x.title) && words(x.title + ' ' + (x.note ?? '')).some((w) => key.has(w))))
  weak.forEach(({ i }) => byWords(i, new Set(words(COMPETENCIES[i].name))))
  weak.forEach(({ i }) => byWords(i, new Set(stepsOf(i).flatMap((x) => words(x.text)))))
  const skills: PlanSkill[] = weak.map(({ sc0, i }) => {
    const coach = c.coaching?.[i]?.trim() || undefined
    return {
      name: COMPETENCIES[i].name, score: sc0 as number, target: TARGET, steps: stepsOf(i), reading: picks.get(i), coach,
      // Hints only: the takeaway names the answers, so the coaching note (or a plain line) stands in for it.
      takeaway: hints ? coach ?? `Some steps cost points in ${COMPETENCIES[i].name.toLowerCase()}. Look again on your next visit.` : bd.comps[i].takeaway,
    }
  })
  return { skills: skills.map((k) => (hints && k.takeaway === k.coach ? { ...k, coach: undefined } : k)), more: c.reading.filter((x) => !used.has(x.title)), hints }
}
