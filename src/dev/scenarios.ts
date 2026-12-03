// Fake learner states for the demo bar. Prototype only: never imported by components or screens.
import type { Attempt, Learner, PlanTier, Scores } from '../types'
import { ROTATIONS, FIRST_SHIFT, rotation } from '../data/catalog'

const a = (date: string, scores: Scores): Attempt => ({ date, scores })
const resp = rotation('resp')
const gastro = rotation('gastro')

// Respirology: finished, certificate, so on call (illustrative scores).
const RESP: Record<string, Attempt[]> = {}
const RESP_SCORES: Scores[] = [
  [58, 50, 54, 55, 60, 48], [82, 76, 80, 78, 84, 80], [86, 80, 84, 82, 86, 82],
  [88, 82, 86, 84, 88, 84], [90, 84, 86, 86, 90, 86], [88, 86, 88, 86, 90, 84],
]
resp.patients.forEach((id, i) => { RESP[id] = i === 0 ? [a('2026-09-14', RESP_SCORES[0]), a('2026-09-28', [84, 80, 82, 80, 86, 82])] : [a('2026-09-' + (15 + i * 2), RESP_SCORES[i])] })

const PAST = resp.pool.filter((id) => !FIRST_SHIFT.includes(id)).slice(0, 3)
PAST.forEach((id, i) => { RESP[id] = [a('2026-11-0' + (1 + i), [[84, 78, 80, 78, 82, 80], [70, 64, 66, 62, 68, 66], [86, 82, 84, 80, 86, 84]][i])] })

const G = {
  shadi: [a('2026-10-20', [55, 48, 50, 52, 57, 45]), a('2026-10-27', [72, 60, 66, 64, 70, 62])],
  nino: [a('2026-11-02', [84, 68, 76, 74, 78, 70])],
  adha: [a('2026-11-05', [76, 70, 72, 70, 76, 70])],
  donna: [a('2026-11-06', [80, 74, 78, 76, 80, 74])],
  larry: [a('2026-11-07', [84, 80, 82, 82, 84, 80])],
  mary: [a('2026-11-08', [86, 82, 84, 84, 86, 82])],
}
const gIds = gastro.patients
const NINO10: Attempt[] = ([['2026-09-12', 0], ['2026-09-19', 6], ['2026-09-30', 4], ['2026-10-06', 11], ['2026-10-14', 9], ['2026-10-21', 15], ['2026-10-29', 13], ['2026-11-02', 18], ['2026-11-06', 22], ['2026-11-10', 20]] as const)
  .map(([d, k]) => a(d, [62, 50, 56, 54, 60, 52].map((v) => Math.min(96, v + k)) as Scores))
// Six visits with one patient: a quick rise, a dip on the fourth, then the best on the sixth.
const TOM6: Attempt[] = ([['2026-08-03', 0], ['2026-08-17', 10], ['2026-09-02', 16], ['2026-09-21', 9], ['2026-10-12', 20], ['2026-11-09', 27]] as const)
  .map(([d, k]) => a(d, [58, 52, 55, 50, 60, 46].map((v) => Math.min(96, v + k)) as Scores))
const gastroUpTo = (n: number, high = true): Record<string, Attempt[]> => {
  const list = [G.shadi, G.nino, G.adha, G.donna, G.larry, G.mary]
  const out: Record<string, Attempt[]> = {}
  for (let i = 0; i < n; i++) {
    out[gIds[i]] = list[i]
    // For the certificate, raise every best attempt to target.
    if (high && n === 6) out[gIds[i]] = [...list[i], a('2026-11-08', (list[i][list[i].length - 1].scores).map((s) => (s == null ? null : Math.max(s, 84))))]
  }
  return out
}

// 18 Nov (Samyak: "more attempts… I want to see how it visually looks when you have more attempts"): about 90 visits
// from late July to now, for the Portfolio and Progress charts. Three rotations finished (on call), a fourth under way,
// shift patients from the finished ones, two to five visits with most patients. A fixed seed, so it's the same every
// time. Scores climb with each visit and slowly over the months; harder (later) patients start lower.
const BUSY: Record<string, Attempt[]> = (() => {
  let seed = 20261118
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const offs = [4, -4, 0, -2, 3, -6]
  const raw: { id: string; t: number }[] = []
  const plan: [string, number][] = []
  for (const rid of ['resp', 'gastro', 'cardio'] as const) {
    const r = rotation(rid)
    // 18 Nov, second ask ("how this visually changes when a student has a lot of different visits"): each rotation's
    // first patient is seen six to nine times, so the average on Better with each visit runs well past the 4th.
    r.patients.forEach((id, i) => { const times = i === 0 ? 6 + Math.floor(rnd() * 4) : 2 + Math.floor(rnd() * 3) - (i > 3 && rnd() < 0.4 ? 1 : 0); for (let k = 0; k < times; k++) plan.push([id, 56 - i * 2]) })
    r.pool.slice(0, 6).forEach((id) => { const times = rnd() < 0.35 ? 2 : 1; for (let k = 0; k < times; k++) plan.push([id, 60]) })
  }
  rotation('neuro').patients.slice(0, 3).forEach((id, i) => { for (let k = 0; k < (i === 0 ? 3 : 2); k++) plan.push([id, 54 - i * 2]) })
  // Visits with one patient stay in order but are spread out among the others.
  const queue = [...plan]
  let t = 0
  const base: Record<string, number> = {}
  while (queue.length) {
    const pick = Math.min(queue.length - 1, Math.floor(rnd() * Math.min(6, queue.length)))
    const [id, b] = queue.splice(pick, 1)[0]
    base[id] = b
    raw.push({ id, t })
    t += rnd() < 0.3 ? 0 : 1 + Math.floor(rnd() * 2.5)
  }
  const tMax = Math.max(1, raw[raw.length - 1].t)
  const start = Date.UTC(2026, 6, 27), span = 113 // 27 Jul to 17 Nov
  const out: Record<string, Attempt[]> = {}
  raw.forEach(({ id, t: when }) => {
    const n = out[id]?.length ?? 0
    const date = new Date(start + Math.round((when / tMax) * span) * 86400000).toISOString().slice(0, 10)
    // Big gains on the first few repeats, then smaller ones (a curve that bends, not a straight climb to 98).
    const lift = 26 * (1 - Math.pow(0.68, n)) + (when / tMax) * 10
    const sc = offs.map((o) => Math.max(30, Math.min(98, Math.round(base[id] + lift + o + (rnd() - 0.5) * 18)))) as Scores
    out[id] = [...(out[id] ?? []), a(date, sc)]
  })
  // A patient's visits at least four days apart, never past 17 Nov.
  const last = Date.UTC(2026, 10, 17)
  Object.values(out).forEach((as) => as.forEach((x, i) => {
    if (!i) return
    const min = Date.parse(as[i - 1].date + 'T00:00:00Z') + 4 * 86400000
    if (Date.parse(x.date + 'T00:00:00Z') < min) x.date = new Date(Math.min(min, last)).toISOString().slice(0, 10)
  }))
  return out
})()

export function baseLearner(): Learner {
  return {
    name: 'Priya', fullName: 'Priya Raman', initial: 'P', week: 6, stage: 'Medical student, year 3', plan: 'premium',
    goal: 3, weekVisits: 2, days: ['visit', '', '', 'visit', '', 'today', ''],
    current: 'gastro',
    attempts: { ...RESP, ...gastroUpTo(2) },
    paused: { id: 'adha-hunt', where: 'the physical exam' },
    certificates: ['resp'],
    shift: { patients: FIRST_SHIFT.map((id) => ({ id })), extra: 0 },
    pastShifts: [{ label: 'Week of 2 Nov', patients: PAST.map((id, i) => ({ id, score: [80, 66, 84][i], comesBack: i === 1 ? '8 Dec' : undefined })) }],
    firstVisit: false, checklistDismissed: true, backAfterBreak: false, tipsQuiet: false, voice: 'Female',
    portfolioPublic: false, nameOnCertificate: 'Priya Raman', email: 'priya@example.com', career: 'Medical student',
  }
}

const fresh = (l: Learner): Learner => ({ ...l, week: 1, attempts: {}, paused: null, certificates: [], shift: { patients: [], extra: 0 }, pastShifts: [], weekVisits: 0, days: ['', '', '', '', '', 'today', ''], checklistDismissed: false })

export interface Scenario { id: string; label: string; build: () => Learner }
export const SCENARIOS: Scenario[] = [
  { id: 'new', label: 'New learner, first visit', build: () => ({ ...fresh(baseLearner()), firstVisit: true }) },
  // 1 Dec (Samyak: "see what it would look like if somebody who has a long name makes an account with us"): the welcome
  // badge shows the full name, so two new learners with long ones.
  { id: 'new-long', label: 'New learner, long name (Oluwaseun Adebayo-Okonkwo)', build: () => ({ ...fresh(baseLearner()), firstVisit: true, name: 'Oluwaseun', fullName: 'Oluwaseun Adebayo-Okonkwo', initial: 'O' }) },
  { id: 'new-longer', label: 'New learner, long surname (María Fernanda González de la Cruz)', build: () => ({ ...fresh(baseLearner()), firstVisit: true, name: 'María', fullName: 'María Fernanda González de la Cruz', initial: 'M' }) },
  // 3 Dec: the Baseline patient up next, welcome already seen (Home, Rotations and the patient page show Baseline).
  { id: 'baseline', label: 'New learner, Baseline next', build: () => ({ ...fresh(baseLearner()), checklistDismissed: true }) },
  { id: 'week1', label: 'Week 1, Baseline seen, Guided next', build: () => ({ ...fresh(baseLearner()), attempts: { [gIds[0]]: [G.shadi[0]] }, weekVisits: 1, days: ['', '', '', '', '', 'today-visit', ''] }) },
  { id: 'locked', label: 'Week 3, shifts locked', build: () => ({ ...fresh(baseLearner()), week: 3, checklistDismissed: true, attempts: gastroUpTo(2), weekVisits: 1, days: ['', 'visit', '', '', '', 'today', ''] }) },
  { id: 'paused', label: 'Week 6, patient paused (default)', build: () => baseLearner() },
  // 11 Nov: one patient seen ten times, for the visit history.
  { id: 'many-visits', label: 'Ten visits with one patient', build: () => ({ ...baseLearner(), attempts: { ...RESP, ...gastroUpTo(2), [gIds[1]]: NINO10 } }) },
  // 18 Nov (Samyak: "how does the system handle if a person has multiple attempts of the same patient"): Nino Akobia
  // ten times (the same ten visits as 'many-visits') and Tom Simpson six times, among the rest.
  { id: 'busy', label: '110 visits since July, three rotations done', build: () => ({ ...baseLearner(), week: 17, goal: 5, weekVisits: 4, days: ['visit', 'visit', '', 'visit', 'visit', 'today', ''], paused: null, current: 'neuro', attempts: { ...BUSY, [gIds[1]]: NINO10, [resp.patients[1]]: TOM6 }, certificates: ['resp', 'gastro', 'cardio'] }) },
  { id: 'ready', label: 'Shift ready, nothing paused', build: () => ({ ...baseLearner(), paused: null, attempts: { ...RESP, ...gastroUpTo(3) } }) },
  { id: 'independent', label: 'Independent phase next', build: () => ({ ...baseLearner(), paused: null, attempts: { ...RESP, ...gastroUpTo(4) } }) },
  { id: 'break', label: 'Back after a break', build: () => ({ ...baseLearner(), backAfterBreak: true, weekVisits: 0, days: ['', '', '', '', '', 'today', ''] }) },
  { id: 'goal', label: 'Weekly goal met', build: () => ({ ...baseLearner(), paused: null, attempts: { ...RESP, ...gastroUpTo(3) }, weekVisits: 3, days: ['visit', '', '', 'visit', '', 'today-visit', ''] }) },
  { id: 'below', label: 'Rotation done, below target', build: () => ({ ...baseLearner(), paused: null, attempts: { ...RESP, ...gastroUpTo(6, false) } }) },
  { id: 'certified', label: 'Certificate earned, on call', build: () => ({ ...baseLearner(), paused: null, attempts: { ...RESP, ...gastroUpTo(6) }, certificates: ['resp', 'gastro'] }) },
  { id: 'first-cert', label: 'First certificate (shifts open)', build: () => ({ ...fresh(baseLearner()), week: 4, checklistDismissed: true, attempts: gastroUpTo(6), certificates: ['gastro'], weekVisits: 2, days: ['visit', '', '', '', '', 'today-visit', ''] }) },
  { id: 'shift-progress', label: 'Shift: 1 seen, 2 waiting', build: () => { const l = baseLearner(); return { ...l, paused: null, attempts: { ...l.attempts, [FIRST_SHIFT[0]]: [a('2026-11-08', [72, 66, 70, 64, 62, 70])] }, shift: { patients: FIRST_SHIFT.map((id, i) => ({ id, seen: i === 0 ? 67 : undefined })), extra: 0 } } } },
  { id: 'shift-returning', label: 'Shift: returning patient, one swapped', build: () => { const l = baseLearner(); const extra = resp.pool.filter((x) => !FIRST_SHIFT.includes(x) && !PAST.includes(x)); return { ...l, paused: null, shift: { patients: [{ id: PAST[1], returning: true }, { id: FIRST_SHIFT[0] }, { id: extra[0], swapped: true }, { id: FIRST_SHIFT[2] }], extra: 0 } } } },
  { id: 'week-done', label: 'Week’s shifts done', build: () => { const l = baseLearner(); const sc: Record<string, Attempt[]> = {}; FIRST_SHIFT.forEach((id, i) => { sc[id] = [a('2026-11-0' + (6 + i), [[78, 72, 76, 70, 74, 76], [86, 80, 82, 80, 84, 82], [70, 66, 68, 64, 66, 70]][i])] }); return { ...l, paused: null, attempts: { ...l.attempts, ...sc }, weekVisits: 3, days: ['visit', '', '', 'visit', '', 'today-visit', ''], shift: { patients: FIRST_SHIFT.map((id, i) => ({ id, seen: [73, 82, 67][i] })), extra: 0 } } } },
  { id: 'pool-empty', label: 'On-call pool used up', build: () => { const l = SCENARIOS.find((s) => s.id === 'week-done')!.build(); const all: Record<string, Attempt[]> = {}; resp.pool.forEach((id) => { all[id] = l.attempts[id] ?? [a('2026-10-20', [80, 76, 78, 74, 80, 78])] }); return { ...l, attempts: { ...l.attempts, ...all } } } },
  { id: 'guided-free', label: 'Free learner, Guided finished', build: () => ({ ...fresh(baseLearner()), week: 2, plan: 'free', checklistDismissed: true, attempts: gastroUpTo(2), weekVisits: 2, days: ['visit', '', '', '', '', 'today-visit', ''] }) },
  { id: 'trial', label: 'Premium trial running', build: () => ({ ...baseLearner(), plan: 'trial', trialEnds: '15 Nov' }) },
]

export const PLANS: { id: PlanTier; label: string }[] = [
  { id: 'premium', label: 'Premium' }, { id: 'free', label: 'Free' }, { id: 'trial', label: 'Trial' }, { id: 'institution', label: 'Institution' },
]

export const ALL_ROTATIONS = ROTATIONS
