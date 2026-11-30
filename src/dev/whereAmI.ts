// "Where am I" for the prototype controls (12 Nov, Samyak: "change the learner, plan, and jump to state… based on what
// screen I am on… so I can know where I am going"). Works out which learner scenario and which jump state best
// describe what's on screen right now, so the controls follow the app as you click around. Prototype only.
import type { Learner, Route } from '../types'
import type { View } from '../state/app'
import { ALL_PRESETS } from './states'
import { SCENARIOS } from './scenarios'

/** The parts of a learner that make one scenario different from another. Plan, settings and tips are left out:
 *  the Plan control shows the plan, and settings don't change where you are. */
const progress = (l: Learner) => JSON.stringify([
  l.week, l.current, l.attempts, l.paused?.id ?? null, l.certificates, l.shift, l.pastShifts,
  l.weekVisits, l.days, l.backAfterBreak,
])
const SCENARIO_KEYS = SCENARIOS.map((s) => { const l = s.build(); return { id: s.id, plan: l.plan, key: progress(l) } })

/** The scenario the learner matches, or null once clicking around has changed them (a visit finished, say). Ties
 *  (two scenarios with the same progress) go to the one on the same plan, then to the one last picked. */
export function matchScenario(l: Learner, last: string): string | null {
  const key = progress(l)
  const hits = SCENARIO_KEYS.filter((s) => s.key === key)
  if (!hits.length) return null
  return (hits.find((s) => s.id === last && s.plan === l.plan) ?? hits.find((s) => s.plan === l.plan) ?? hits.find((s) => s.id === last) ?? hits[0]).id
}

// Empty, null and false all mean "not set" (0 stays a value: onboarding step 0 is a real step).
const norm = (v: unknown) => (v === undefined || v === null || v === false || v === '' ? null : JSON.stringify(v))
const shown = (v: View | undefined) => Object.fromEntries(Object.entries(v ?? {}).filter(([k]) => !k.startsWith('_')))

export interface StateMatch { id: string; exact: boolean }

/** The jump state that best describes the screen: same page, then the same patient, then the same view details
 *  (which tab, which pop-up, which step), then the same learner. Exact when everything lines up. */
export function matchState(route: Route, view: View, scenario: string | null, last: string): StateMatch | null {
  const onPage = ALL_PRESETS.filter((p) => p.r.page === route.page)
  if (!onPage.length) return null
  // Only the view keys that tell this page's states apart are compared; the rest of the view is the page's own memory.
  const keys = [...new Set(onPage.flatMap((p) => Object.keys(shown(p.v))))]
  let best: { id: string; cost: number; exact: boolean } | null = null
  for (const p of onPage) {
    const v = shown(p.v)
    const viewMiss = keys.filter((k) => norm(v[k]) !== norm(view[k])).length
    const idMiss = p.r.id && p.r.id !== route.id ? 1 : 0
    const sMiss = scenario !== p.s ? 1 : 0
    const cost = idMiss * 100 + viewMiss * 10 + sMiss + (p.id === last ? -0.5 : 0)
    if (!best || cost < best.cost) best = { id: p.id, cost, exact: idMiss + viewMiss + sMiss === 0 }
  }
  return best && { id: best.id, exact: best.exact }
}
