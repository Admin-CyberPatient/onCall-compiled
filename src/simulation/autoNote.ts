// What the system writes into a hospital day's progress note by itself (26 Nov, Samyak: "everything else can be
// appropriately put inside the SOAP note section for every day… quantitative [is filled in], qualitative they have to
// write down"). Objective gets the numbers: vital signs taken that day, monitoring readings, lab results. Plan gets
// what was ordered: room, general orders, fluids, medicines with their instructions, tests, consultations. Subjective
// (Inquiry) and Assessment stay the learner's own, and so do exam findings other than vital signs, which the learner
// works out on the patient. The filled-in lines sit apart from the learner's text, so the note is scored on what
// they wrote (19 §2, item 4: "key findings interpreted (not the vitals copied out)").
import { CASE, EXAM, FREQ_ROWS, LABS, STEPS } from './data'
import { yours, type Answers } from './state'

export const MON_UNIT: Record<string, string> = { SBP: 'mmHg', DBP: 'mmHg', RR: '/min', Temperature: '°C', Pulse: '/min', O2Sat: '%', GCS: '/15' }
export const MON_NAME: Record<string, string> = { SBP: 'Systolic BP', DBP: 'Diastolic BP', RR: 'Respiratory rate', Temperature: 'Temperature', Pulse: 'Pulse', O2Sat: 'Oxygen saturation', GCS: 'GCS' }
export const MON_TIMES: Record<string, string[]> = { QD: ['08:00'], BID: ['08:00', '20:00'], TID: ['08:00', '14:00', '20:00'] }
export const CONT_TIMES = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
const MON_BASE = (() => {
  const src = [...(CASE.body?.flatMap((r) => r.actions) ?? []), ...EXAM.vitals] as { id: string; finding?: string }[]
  const f = (...ids: string[]) => src.find((a) => ids.includes(a.id))?.finding ?? ''
  const n = (t: string, re: RegExp, d: number) => { const m = t.match(re); return m ? parseFloat(m[1]) : d }
  const bp = f('bp').match(/(\d+)\s*\/\s*(\d+)/)
  return { SBP: bp ? +bp[1] : 120, DBP: bp ? +bp[2] : 80, RR: n(f('resp'), /(\d+)/, 16), Temperature: n(f('temp'), /(\d+(?:\.\d+)?)/, 36.8), Pulse: n(f('pulse'), /(\d+)/, 76), O2Sat: n(f('spo2', 'ecg'), /(\d+)\s*%/, 97), GCS: 15 } as Record<string, number>
})()
const MON_SPREAD: Record<string, number> = { SBP: 6, DBP: 4, RR: 2, Temperature: 0.3, Pulse: 5, O2Sat: 1, GCS: 0 }
export const monReading = (row: string, day: number, time: string) => {
  let h = 7; for (const ch of `${row}${day}${time}`) h = (h * 31 + ch.charCodeAt(0)) % 9973
  const v = MON_BASE[row] + ((h % 201) / 100 - 1) * MON_SPREAD[row]
  return row === 'Temperature' ? v.toFixed(1) : String(Math.round(row === 'O2Sat' ? Math.min(100, v) : v))
}


export function outOfRange(value: string, standard: string): 'High' | 'Low' | null {
  const v = parseFloat(value)
  if (Number.isNaN(v) || !standard) return null
  const sexed = standard.match(/([\d.]+)\s*-\s*([\d.]+)\s*\(Male\)/)
  const range = sexed ?? standard.match(/^([\d.]+)\s*-\s*([\d.]+)/)
  if (range) { const lo = parseFloat(range[1]), hi = parseFloat(range[2]); return v > hi ? 'High' : v < lo ? 'Low' : null }
  const lt = standard.match(/^<\s*([\d.]+)/); if (lt) return v >= parseFloat(lt[1]) ? 'High' : null
  const gt = standard.match(/^>\s*([\d.]+)/); if (gt) return v <= parseFloat(gt[1]) ? 'Low' : null
  return null
}

const VITALS = [...(CASE.body?.find((r) => r.id === 'vitals')?.actions ?? []), ...EXAM.vitals] as { label: string; finding?: string }[]
const SHORT: Record<string, string> = { SBP: 'SBP', DBP: 'DBP', RR: 'RR', Temperature: 'Temp', Pulse: 'Pulse', O2Sat: 'SpO2', GCS: 'GCS' }

/** Monitoring as one line per measure: "Pulse 72, 64 /min (08:00, 20:00)". */
export function monitorLines(order: string, freq: Record<string, string>, day: number): string[] {
  const continuous = order.startsWith('Continuous')
  const rows = continuous ? FREQ_ROWS.filter((r) => r !== 'GCS') : FREQ_ROWS.filter((r) => (freq[r] ?? 'None') !== 'None')
  return rows.map((r) => {
    const times = continuous ? CONT_TIMES : MON_TIMES[freq[r]] ?? []
    return `${SHORT[r]} ${times.map((t) => monReading(r, day, t)).join(', ')} ${MON_UNIT[r]}${continuous ? '' : ` at ${times.join(', ')}`}`
  })
}

const has = (id: string) => STEPS.some((s) => s.id === id)
const lines = (id: string, answers: Answers) => { const st = STEPS.find((s) => s.id === id); return st && answers[id] !== undefined ? yours(st, answers[id]).map((l) => l.replace(/ \| /g, ' · ')) : [] }

export type AutoGroup = { title: string; lines: string[]; readings?: { order: string; freq: Record<string, string>; day: number } }
export function autoNote(n: number, answers: Answers): { o: AutoGroup[]; p: AutoGroup[] } {
  const pod = `pod${n}`
  const o: AutoGroup[] = [], p: AutoGroup[] = []
  // O · vital signs taken on today's exam
  const exam = answers[`${pod}-exam`] as { general?: string[] } | undefined
  const found = (answers[`${pod}-exam:findings`] as Record<string, string> | undefined) ?? {}
  const vit = (exam?.general ?? []).map((l) => VITALS.find((v) => v.label === l)).filter((v): v is { label: string; finding?: string } => !!v)
  if (vit.length) o.push({ title: 'Vital signs', lines: vit.map((v) => `${v.label}: ${(found[v.label] ?? v.finding ?? '').replace(/\.$/, '')}`) })
  // O · monitoring ordered today
  const orders = answers[`${pod}-orders`] as Record<string, string> | undefined
  const mon = orders?.Monitoring
  if (mon && mon !== 'Not Required') {
    const freq = (answers[`${pod}-orders:freq`] as Record<string, Record<string, string>> | undefined)?.Monitoring ?? {}
    // 26 Nov (Samyak): the readings themselves open in a pop-up from the note; here, only what was monitored.
    const ml = monitorLines(mon, freq, n)
    if (ml.length) o.push({ title: 'Monitoring', lines: [mon.startsWith('Continuous') ? 'Continuous, every 4 hours' : `Manual, ${ml.length} ${ml.length === 1 ? 'measure' : 'measures'}`], readings: { order: mon, freq, day: n } })
  }
  // O · lab results: out-of-range values, or that the test was within range
  const labs = (answers[`${pod}-labs`] as string[] | undefined) ?? []
  if (labs.length) o.push({ title: 'Lab results', lines: labs.map((t) => {
    const r = LABS[t]
    if (!r) return t
    if (r.kind === 'image') return `${t}: ${(r.report ?? 'image taken').split('. ')[0].replace(/\.$/, '')}`
    const out = r.rows.map(([f, v, std, u]) => { const fl = outOfRange(v, std); return fl ? `${f} ${v}${u ? ` ${u}` : ''} (${fl.toLowerCase()})` : null }).filter(Boolean)
    return out.length ? `${t}: ${out.join(', ')}` : `${t}: within normal range`
  }) })
  // P · what was ordered today
  const plan: [string, string][] = [[`${pod}-room`, 'Room'], [`${pod}-orders`, 'General orders'], [`${pod}-inputs`, 'Fluids and blood'], [`${pod}-meds`, 'Medicines'], [`${pod}-labs`, 'Tests ordered'], [`${pod}-consults`, 'Consultations']]
  for (const [id, title] of plan) if (has(id)) { const l = lines(id, answers); if (l.length) p.push({ title, lines: id.endsWith('-labs') ? [l.join(', ')] : l }) }
  return { o, p }
}
