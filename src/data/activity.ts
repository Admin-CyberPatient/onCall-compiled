// Clinical habits: the activity index (team showcase, 9 Nov 2026; Karim's idea, his formula still to come).
// Working draft, so it's easy to change in one place.
// Changed 9 Nov (Samyak): the target is the learner's own, from the onboarding time question, so the hours in
// onboarding, the weekly goal and Clinical habits all say the same thing.
//   - Time counted is time inside patients (the simulation), not time on the site.
//   - A visit takes about an hour (HOURS_PER_VISIT), so the weekly target in hours = the weekly goal in visits.
//     Onboarding: less than 1 hour → 1 visit (1 h) · 1–3 hours → 3 (3 h) · 3–6 hours → 5 (5 h) · more than 6 → 10 (10 h).
//   - Index = hours with patients in the last 7 days ÷ the weekly target, as 0–100 (capped at 100).
//   - Karim's per-day cap (so cramming can't replace a steady week) is parked: with small goals it would mark a learner
//     who met their visit goal in one sitting as below target. Question for Karim (04_Open_Questions.md, S7a).
// Prototype: hours are illustrative, made from the learner's visits. Production reads real time-in-case events.
import type { Learner } from '../types'

export const HOURS_PER_VISIT = 1
export const weeklyTarget = (l: Learner) => Math.max(1, l.goal) * HOURS_PER_VISIT

const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
/** Monday 2 Nov 2026 is this demo's current week. */
const WEEK_START = 2

export interface DayHours { date: number; label: string; dow: string; hours: number | null; today: boolean }

const wobble = (n: number) => ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1
/** About an hour a visit, sometimes a little longer, so meeting the visit goal also meets the hours goal. */
const visitHours = (visits: number, seed: number) => Math.round(visits * HOURS_PER_VISIT * (1 + wobble(seed) * 0.3) * 10) / 10

/** Fourteen days: last week and this week. Days after today are null. Hours only on days with a visit. */
export function dailyHours(l: Learner): DayHours[] {
  const todayIdx = Math.max(0, l.days.findIndex((d) => d.startsWith('today')))
  const out: DayHours[] = []
  // Last week: the learner's goal, spread over the week (anyone past week 1).
  const spread = [0, 2, 4, 6, 1, 3, 5]
  const lastVisits = Array(7).fill(0) as number[]
  if (l.week > 1) for (let v = 0; v < l.goal; v++) lastVisits[spread[v % 7]] += 1
  for (let i = 0; i < 7; i++) {
    const date = WEEK_START - 7 + i
    out.push({ date, label: date <= 0 ? `${31 + date} Oct` : `${date} Nov`, dow: DOW[i], hours: lastVisits[i] ? visitHours(lastVisits[i], date + 40) : 0, today: false })
  }
  // This week: the visit days in the week row, sharing this week's visits between them.
  const visitDays = l.days.map((d, i) => (d === 'visit' || d === 'today-visit' ? i : -1)).filter((i) => i >= 0)
  l.days.forEach((_, i) => {
    const date = WEEK_START + i
    const k = visitDays.indexOf(i)
    const n = k < 0 ? 0 : Math.floor(l.weekVisits / visitDays.length) + (k < l.weekVisits % visitDays.length ? 1 : 0)
    out.push({ date, label: `${date} Nov`, dow: DOW[i], hours: i > todayIdx ? null : n ? visitHours(n, date) : 0, today: i === todayIdx })
  })
  return out
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Every day since the learner's first week (week 1 starts on a Monday), for the zoomable chart (Samyak's comment, 9 Nov).
 *  The last 14 days are dailyHours(); earlier weeks are illustrative: the weekly goal, a little lighter in the first weeks
 *  and in the odd busy week. Days after today are null. */
export function historyHours(l: Learner): DayHours[] {
  const recent = l.week > 1 ? dailyHours(l) : dailyHours(l).slice(7)
  const earlierWeeks = Math.max(0, l.week - 2)
  const out: DayHours[] = []
  const spread = [0, 2, 4, 6, 1, 3, 5]
  for (let w = 0; w < earlierWeeks; w++) {
    const ramp = w === 0 ? 2 : w === 1 ? 1 : 0
    const visits = Math.max(1, l.goal - ramp - (wobble(w + 7) < 0.3 ? 1 : 0))
    const per = Array(7).fill(0) as number[]
    for (let v = 0; v < visits; v++) per[spread[(v + w) % 7]] += 1
    for (let i = 0; i < 7; i++) {
      const offset = (w - earlierWeeks - 1) * 7 + i // days from Mon 2 Nov
      const d = new Date(Date.UTC(2026, 10, WEEK_START + offset))
      out.push({ date: d.getUTCDate(), label: `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, dow: DOW[i], hours: per[i] ? visitHours(per[i], offset + 90) : 0, today: false })
    }
  }
  return [...out, ...recent]
}

/** Hours in the 7 days up to and including each day (what the activity index reads). Null after today. */
export const rollingWeek = (days: DayHours[]) =>
  days.map((d, i) => (d.hours == null ? null : Math.round(days.slice(Math.max(0, i - 6), i + 1).reduce((a, x) => a + (x.hours ?? 0), 0) * 10) / 10))

/** The index for the 7 days ending today, plus the numbers behind it. */
export function activityIndex(days: DayHours[], target: number) {
  const t = days.findIndex((d) => d.today)
  const window = days.slice(Math.max(0, t - 6), t + 1)
  const hours = window.reduce((a, d) => a + (d.hours ?? 0), 0)
  const index = Math.min(100, Math.round((hours / target) * 100))
  const active = window.filter((d) => (d.hours ?? 0) > 0).length
  return { index, hours: Math.round(hours * 10) / 10, active, average: active ? Math.round((hours / active) * 10) / 10 : 0 }
}

/** Words for the index. Encouraging, never a warning. */
export const habitWord = (i: number) => (i >= 90 ? 'Strong' : i >= 60 ? 'Steady' : i >= 30 ? 'Building' : 'Getting started')

/** The line a certificate shows when the learner opts in. */
export const habitsLine = (l: Learner) => { const a = activityIndex(dailyHours(l), weeklyTarget(l)); return `${a.index} · ${habitWord(a.index)}` }

export const fmtHours = (h: number) => {
  const whole = Math.floor(h), min = Math.round((h - whole) * 60)
  return min ? (whole ? `${whole} h ${min} min` : `${min} min`) : `${whole} h`
}
