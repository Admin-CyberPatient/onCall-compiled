// Visit statistics for Progress and Portfolio (18 Nov, Samyak: the two charts from CyberPatient's course statistics,
// "score regression" and "time regression" over every attempt, and the "how scores get better with attempts" curve).
// Pure helpers over the learner's attempts. Time per visit isn't recorded in the prototype: minutesFor() makes an
// illustrative figure (11 Backend Handoff: production records the real time in the simulation).
import type { Learner, PatientId } from '../types'
import { PATIENTS, ROTATIONS, overall } from './catalog'

export interface VisitPoint {
  id: PatientId
  /** 1 for a first visit with that patient, 2 for the second… */
  n: number
  date: string
  score: number
  minutes: number
}

/** A small stable number from a string (so the illustrative minutes don't change between renders). */
const hash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h }

/** Prototype only: minutes a visit took. More help (Guided) takes longer; repeat visits go faster. */
export function minutesFor(id: PatientId, n: number): number {
  const p = PATIENTS[id]
  const r = ROTATIONS.find((x) => x.id === p?.rotation)
  const slot = r ? r.patients.indexOf(id) : -1
  const base = p?.role === 'pool' ? 38 : slot < 0 ? 42 : slot < 2 ? 58 : slot < 4 ? 46 : 40
  const jitter = (hash(id + n) % 25) - 12
  return Math.max(12, Math.round(base - (n - 1) * 9 + jitter))
}

/** Every visit on the account, oldest first. */
export function everyVisit(l: Learner): VisitPoint[] {
  return Object.entries(l.attempts)
    .filter(([id]) => PATIENTS[id])
    .flatMap(([id, as]) => as.map((a, i) => ({ id, n: i + 1, date: a.date, score: overall(a.scores) ?? 0, minutes: minutesFor(id, i + 1) })))
    .sort((a, b) => a.date.localeCompare(b.date) || a.n - b.n)
}

export interface AttemptStep { n: number; score: number; patients: number }

/** The score at each visit number, for one patient or on average. The average uses only patients seen more than once
 *  (when there are any), so the 1st and 2nd visits compare the same people: thirteen first visits against two second
 *  visits would hide the gain. */
export function byVisitNumber(l: Learner, who: PatientId | 'all'): AttemptStep[] {
  const seen = Object.entries(l.attempts).filter(([id, as]) => PATIENTS[id] && as.length && (who === 'all' || id === who)).map(([, as]) => as)
  const again = seen.filter((as) => as.length > 1)
  const lists = who === 'all' && again.length ? again : seen
  const most = Math.max(0, ...lists.map((x) => x.length))
  const steps = Array.from({ length: most }, (_, k) => {
    const at = lists.filter((x) => x[k]).map((x) => overall(x[k].scores) ?? 0)
    return { n: k + 1, score: Math.round(at.reduce((a, b) => a + b, 0) / at.length), patients: at.length }
  })
  // 18 Nov: on the average, a visit number only one patient has reached is that patient's score, not an average, so it
  // stops where fewer than two patients remain (one patient seen ten times would otherwise drive the tail alone).
  if (who !== 'all') return steps
  const shared = steps.filter((s) => s.patients >= 2)
  return shared.length >= 2 ? shared : steps.slice(0, 2)
}

/** Least-squares line through (x, y). Null with fewer than two different x values. */
export function trendLine(pts: { x: number; y: number }[]): { slope: number; at: (x: number) => number } | null {
  if (pts.length < 2) return null
  const n = pts.length
  const mx = pts.reduce((a, p) => a + p.x, 0) / n
  const my = pts.reduce((a, p) => a + p.y, 0) / n
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0)
  if (!sxx) return null
  const slope = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / sxx
  return { slope, at: (x) => my + slope * (x - mx) }
}

export const dayNo = (iso: string) => Math.round(new Date(iso + 'T12:00:00').getTime() / 86400000)
export const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`)
