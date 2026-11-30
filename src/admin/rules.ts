// The content checks from docs/current/09_Content_Model_and_Authoring.md §3.
// Pure functions: content in, problems out. Every Admin page shows these the same way.
import type { Material, Patient, PatientId, Rotation, RotationId } from '../types'
import type { RotationLook } from '../data/rotationLook'
import { HOSPITAL_PLACES } from './hospital'
import { BREAKDOWNS, breakdownFor } from '../data/breakdowns'
import { TOUR_PAGES, tourPlacesFor, type CertificateSetup, type DebriefContent, type Onboarding, type TourSetup } from '../data/content'

export type Level = 'block' | 'warn'
export interface Problem {
  rule: number
  level: Level
  text: string
  rotation?: RotationId
  patient?: PatientId
  field?: string
  /** Show me around: the learner page the problem is on. */
  page?: string
}

export interface CheckInput {
  rotations: Rotation[]
  patients: Record<PatientId, Patient>
  firstShift: PatientId[]
  looks: Record<RotationId, RotationLook>
  /** Reading lists written in the Admin (none = generic titles). */
  materials?: Record<RotationId, Material[]>
  /** Written debriefs by patient (none = generic template). */
  debriefs?: Record<PatientId, DebriefContent>
  /** The onboarding answers (Settings). */
  onboarding?: Onboarding
  /** The certificate wording (Certificates). */
  certificate?: CertificateSetup
  /** The nurse's tips and tour stops (Show me around). */
  tour?: TourSetup
  /** The Progress AI prompt's wording (AI prompt). */
  aiPrompt?: string
  /** Faculty-only diagnoses by patient id, when the roster is loaded (A10). Used for rule 18. */
  diagnoses?: Record<PatientId, string>
}

// Brief §4: these only warn. Rule 13 warns until the first content job (pool settings) is done.
// Rule 13 blocks since every pool patient got a setting (9 Nov).
const WARN_ONLY = new Set([5, 15, 17])
export const APP_NAVY = '#113358'
const lvl = (rule: number): Level => (WARN_ONLY.has(rule) ? 'warn' : 'block')

export const slug = (name: string) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const ID_RE = /^[a-z]+(-[a-z]+)*$/
// Rule 20: a shift setting is a place, never a clue. It starts with one of the kinds the learner site understands.
const SETTING_KIND = /^(Emergency|Ward|Clinic)\b/i
export const settingKind = (s: string | null | undefined) => (s?.match(SETTING_KIND)?.[1].toLowerCase() ?? '')
const SETTING_GIVEAWAYS = ['cardi', 'heart', 'respir', 'pulmon', 'lung', 'chest', 'gastro', 'gi ', 'liver', 'neuro', 'stroke', 'derm', 'skin', 'ortho', 'fracture', 'msk', 'musculo', 'endocrin', 'diabet', 'thyroid', 'surg', 'theatre', 'paed', 'pediat', 'child', 'eye', 'ophthal', 'uro', 'renal', 'kidney', 'gyn', 'obstet', 'maternity', 'labour', 'labor', 'oncol', 'cancer', 'psych']
const TIME_RE = /\b\d+\s*(?:-\s*\d+\s*)?(?:min|mins|minutes?|hrs?|hours?)\b/i

// WCAG contrast
const lum = (hex: string) => {
  const n = hex.replace('#', '')
  const c = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

/** Hue (0–360) and saturation (0–1) of a hex colour, to spot rotations that look alike. */
export function hueSat(hex: string) {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
  const l = (max + min) / 2
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s }
}
/** True when two colours would read as the same hue. Greys never clash. */
export function looksAlike(a: string, b: string) {
  const x = hueSat(a), y = hueSat(b)
  if (x.s < 0.25 || y.s < 0.25) return false
  const dh = Math.min(Math.abs(x.h - y.h), 360 - Math.abs(x.h - y.h))
  return dh < 10
}
const HEX = /^#[0-9a-f]{6}$/i
const URL_RE = /^https?:\/\/[^\s.]+\.[^\s]+$/i

// Rule 18: words that qualify a diagnosis rather than name it ("Spontaneous Pneumothorax" → "pneumothorax").
const DX_QUALIFIERS = new Set(['acute', 'chronic', 'spontaneous', 'exacerbation', 'reaction', 'disease', 'syndrome', 'disorder', 'infection', 'left', 'right', 'bilateral', 'primary', 'secondary', 'severe', 'mild', 'with', 'without', 'and', 'of', 'the', 'in', 'type', 'early', 'late', 'onset', 'recurrent', 'simple', 'complex', 'related', 'induced', 'due', 'to'])
/** 'full' when the text names the whole diagnosis (blocks), 'part' when it names its one core word (warns). */
export function namesDiagnosis(text: string | null | undefined, dx: string): 'full' | 'part' | null {
  const t = (text ?? '').toLowerCase()
  if (!t || !dx) return null
  if (t.includes(dx.toLowerCase())) return 'full'
  const core = dx.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 5 && !DX_QUALIFIERS.has(w))
  return core.length === 1 && new RegExp(`\\b${core[0]}`).test(t) ? 'part' : null
}

export function check(c: CheckInput): Problem[] {
  const out: Problem[] = []
  const add = (rule: number, text: string, where: Omit<Problem, 'rule' | 'level' | 'text'> = {}, level?: Level) => out.push({ rule, level: level ?? lvl(rule), text, ...where })
  const listedIn = new Map<PatientId, { rotation: RotationId; role: Patient['role'] }[]>()
  const list = (id: PatientId, rotation: RotationId, role: Patient['role']) => listedIn.set(id, [...(listedIn.get(id) ?? []), { rotation, role }])
  const learnerText = (s: string | null | undefined) => s ?? ''

  // Rotations
  const seenIds = new Set<string>()
  for (const r of c.rotations) {
    const at = { rotation: r.id }
    if (seenIds.has(r.id)) add(1, `Two rotations use the id "${r.id}". Ids must be unique.`, { ...at, field: 'id' })
    seenIds.add(r.id)
    // Rule 29 (12 Nov): each rotation's target. (Its sign-off pass mark went on 13 Nov, with the sign-off patient.)
    const tg = r.target ?? 80
    if (!Number.isInteger(tg) || tg < 50 || tg > 100) add(29, `The target must be a whole number from 50 to 100 (it's ${r.target}).`, { ...at, field: 'scores' })
    if (!ID_RE.test(r.id)) add(1, `The id "${r.id}" must be lowercase letters, with hyphens if needed.`, { ...at, field: 'id' })
    const filled = r.patients.filter(Boolean)
    if (filled.length !== 6 || r.patients.length !== 6) add(2, `Has ${filled.length} of 6 patients. A rotation needs exactly 6: 2 Guided, 2 Supervised, 2 Independent.`, { ...at, field: 'patients' })
    if (!r.name.trim()) add(7, 'Needs a name.', { ...at, field: 'name' })
    if (!r.blurb.trim()) add(7, 'Needs a one-sentence blurb for learners.', { ...at, field: 'blurb' })
    // Rule 4 (one sign-off patient) was retired on 13 Nov: the certificate puts a learner on call.
    if (r.pool.length === 0 && filled.length) add(5, 'The pool is empty, so learners on call for it get no new patients from this rotation on shifts.', { ...at, field: 'pool' })
    const pres = r.patients.map((id) => c.patients[id]?.presentation ?? '')
    if (r.presentations.length !== r.patients.length || pres.some((p, i) => p !== (r.presentations[i] ?? ''))) add(6, 'The presentations list doesn’t match the patients’ presentations.', { ...at, field: 'presentations' })
    if (!r.objectives.some((o) => o.trim())) add(8, 'Needs at least one learning objective.', { ...at, field: 'objectives' })
    for (const [field, text] of [['name', r.name], ['blurb', r.blurb], ...r.objectives.map((o) => ['objectives', o])] as [string, string][]) {
      if (TIME_RE.test(text)) add(19, `“${text}” mentions time. Visits are the only measure.`, { ...at, field })
    }
    // Rule 18 for objectives: warn only. They come from the faculty curriculum (07) and name topics; faculty decide (F13).
    const rotDx = r.patients.map((pid) => c.diagnoses?.[pid]).filter((d): d is string => !!d)
    r.objectives.forEach((o, i) => {
      const full = rotDx.find((d) => namesDiagnosis(o, d) === 'full')
      const dx = full ?? rotDx.find((d) => namesDiagnosis(o, d) === 'part')
      if (dx) add(18, `Objective ${i + 1} ${full ? 'names' : 'may give away'} ${dx}, a diagnosis of a patient in this rotation. Learners see it ${i < 4 ? 'on the rotation page' : 'under “All objectives”'} before they meet the patient.`, { ...at, field: 'objectives' }, 'warn')
    })
    filled.forEach((id) => list(id, r.id, 'rotation'))
    r.pool.forEach((id) => list(id, r.id, 'pool'))
  }

  // Patients
  for (const [id, p] of Object.entries(c.patients)) {
    const at = { patient: id, rotation: p.rotation }
    if (id !== p.id) add(9, `Stored under "${id}" but its id is "${p.id}".`, { ...at, field: 'id' })
    const base = slug(p.name)
    if (!new RegExp(`^${base}(-\\d+)?$`).test(p.id)) add(9, `The id "${p.id}" should be "${base}" (a slug of the name).`, { ...at, field: 'id' })
    const where = listedIn.get(id) ?? []
    if (where.length === 0) add(10, `${p.name} isn’t listed in any rotation.`, at)
    if (where.length > 1) add(10, `${p.name} is listed in ${where.length} places. One case, one rotation, one role.`, at)
    if (where.length === 1 && (where[0].rotation !== p.rotation || where[0].role !== p.role)) add(10, `${p.name} is listed as ${where[0].role} in ${where[0].rotation}, but recorded as ${p.role} in ${p.rotation}.`, at)
    if (p.role !== 'pool' && !p.presentation) add(11, `${p.name} needs a presentation.`, { ...at, field: 'presentation' })
    if (p.role === 'pool' && p.presentation) add(11, `${p.name} is a pool patient, so the presentation must be empty (shifts never show it).`, { ...at, field: 'presentation' })
    if (!p.complaint.trim()) add(12, `${p.name} needs a complaint in their own words.`, { ...at, field: 'complaint' })
    // Every patient has a setting (Samyak, 9 Nov): where in the OnCall hospital the learner meets them, rotations and shifts alike.
    if (!p.setting) add(13, p.role === 'pool' ? `${p.name} has no setting, so their shift card shows an empty location line.` : `${p.name} has no setting. Every patient is met somewhere in the hospital.`, { ...at, field: 'setting' })
    if (p.setting) {
      const hit = SETTING_GIVEAWAYS.find((w) => p.setting!.toLowerCase().includes(w))
      if (hit) add(20, `${p.name}’s setting “${p.setting}” gives away the rotation or body system (“${hit}”). A setting is a place, never a clue.`, { ...at, field: 'setting' })
      else if (!SETTING_KIND.test(p.setting)) add(20, `${p.name}’s setting should start with Emergency, Ward or Clinic. The shift reads “Emergency” as the most urgent.`, { ...at, field: 'setting' }, 'warn')
      else if (!HOSPITAL_PLACES.includes(p.setting.trim())) add(20, `${p.name}’s setting “${p.setting}” isn’t a place in the OnCall hospital. Pick one from the list, or add it to the hospital first.`, { ...at, field: 'setting' }, 'warn')
    }
    if (p.portrait && p.portrait !== `patients/${p.id}.png`) add(14, `${p.name}’s portrait should be "patients/${p.id}.png".`, { ...at, field: 'portrait' })
    const dx = c.diagnoses?.[id]
    if (dx) {
      for (const [field, text] of [['presentation', p.presentation], ['complaint', p.complaint], ['setting', p.setting]] as [string, string | null][]) {
        const hit = namesDiagnosis(learnerText(text), dx)
        if (hit === 'full') add(18, `${p.name}’s ${field} names the diagnosis (${dx}). Learners must never see it outside the debrief.`, { ...at, field })
        else if (hit === 'part') add(18, `${p.name}’s ${field} may give away the diagnosis (${dx}).`, { ...at, field }, 'warn')
      }
    }
  }

  // First shift
  if (c.firstShift.length !== 3) add(16, `The first shift has ${c.firstShift.length} patients. It needs exactly 3.`, { field: 'firstShift' })
  for (const id of c.firstShift) {
    const p = c.patients[id]
    if (!p) add(16, `The first shift lists "${id}", which doesn’t exist.`, { field: 'firstShift' })
    else if (p.role !== 'pool') add(16, `${p.name} is on the first shift but isn’t a pool patient.`, { patient: id, field: 'firstShift' })
    else if (!p.setting) add(16, `${p.name} is on the first shift but has no setting.`, { patient: id, field: 'firstShift' })
  }
  if (new Set(c.firstShift).size !== c.firstShift.length) add(16, 'The same patient is on the first shift twice.', { field: 'firstShift' })
  const kinds = new Set(c.firstShift.map((id) => settingKind(c.patients[id]?.setting)).filter(Boolean))
  if (c.firstShift.length === 3 && kinds.size < 2) add(16, 'The first shift should mix settings (emergency, ward, clinic).', { field: 'firstShift' }, 'warn')

  // Debriefs (rule 22). They may name the diagnosis: learners only see them after the visit.
  for (const [id, d] of Object.entries(c.debriefs ?? {})) {
    const p = c.patients[id]
    if (!p) continue
    const at = { patient: id, rotation: p.rotation, field: 'debrief' }
    if (!d.happened.trim()) add(22, `${p.name}’s debrief needs “What happened”.`, at)
    if (!d.worked.some((x) => x.trim())) add(22, `${p.name}’s debrief has nothing under “What worked”.`, at, 'warn')
    if (!d.better.some((x) => x.trim())) add(22, `${p.name}’s debrief has nothing under “What to do better”.`, at, 'warn')
    d.didnt.forEach((m, i) => { if (!m.chose.trim() || !m.why.trim() || !m.should.trim()) add(22, `${p.name}’s mistake ${i + 1} needs all three parts: what they chose, why it was wrong, what to do.`, at) })
    d.reading.forEach((r, i) => { if (!r.title.trim()) add(22, `${p.name}’s debrief reading ${i + 1} needs a title.`, at) })
    // No rule 19 here: clinical timings (“review within 48 hours”) belong in a debrief.
    // Rule 26: readings are picked for "How to score higher" by the skills they're tagged with.
    d.reading.forEach((r) => { if (r.title.trim() && !r.skills?.length) add(26, `${p.name}’s debrief reading “${r.title}” isn’t tagged with the skills it helps.`, at, 'warn') })
    if (d.reveal === 'hints' && !d.coaching?.some((x) => x.trim())) add(25, `${p.name}’s plan gives hints only but has no coaching notes, so it says little. Write a coaching note for the skills learners miss.`, at, 'warn')
  }

  // Answer keys (rule 25). "How to score higher" reads each item's note to learners, so every item that can cost
  // points in a visit needs one; points are whole numbers 0–10. Keys come from the case; the Admin adds notes and points.
  for (const id of Object.keys(BREAKDOWNS)) {
    const p = c.patients[id]
    if (!p || !c.rotations.some((r) => [...r.patients, ...r.pool].includes(id))) continue
    const d = c.debriefs?.[id]
    const bd = breakdownFor(id, { worked: [], didnt: [], key: d?.key }, [], 80)
    const at = { patient: id, rotation: p.rotation, field: 'debrief' }
    const items = bd.comps.flatMap((x) => x.groups.flatMap((g) => g.items))
    const missing = items.filter((x) => ['missed', 'wrong', 'extra'].includes(x.mark) && !x.note?.trim())
    if (missing.length) add(25, `${p.name}’s answer key: ${missing.length === 1 ? `“${missing[0].text}” needs` : `${missing.length} items that cost points need`} a “why it matters” note. Learners hear it in How to score higher.`, at)
    for (const x of items) if (x.points != null && (!Number.isInteger(x.points) || x.points < 0 || x.points > 10)) add(25, `${p.name}’s answer key: “${x.text}” has ${x.points} points. Use a whole number from 0 to 10.`, at)
  }

  // Certificates (rule 24). Learners see them after finishing a rotation, so a diagnosis can't leak; time words still can't appear.
  if (c.certificate) {
    const k = c.certificate, at = { field: 'certificate' }
    if (!k.kind.trim()) add(24, 'The certificate needs its heading (“Certificate of completion”).', at)
    if (!k.rule.trim()) add(24, 'The certificate needs the line that says what it was awarded for.', at)
    else if (!k.rule.includes('{target}')) add(24, 'The award line doesn’t include {target}, so the target score won’t show.', at, 'warn')
    if (!k.stampTop.trim() || !k.stampMain.trim()) add(24, 'The on-call stamp needs both lines.', at)
    for (const t of [k.kind, k.rule, k.stampTop, k.stampMain]) if (TIME_RE.test(t)) add(19, `The certificate mentions time (“${t}”). Visits are the only measure.`, at)
    for (const [id, t] of Object.entries(k.titles)) {
      const r = c.rotations.find((x) => x.id === id)
      if (r && t.trim().length > 40) add(24, `${r.name}’s certificate title is ${t.trim().length} characters. Keep it to 40 so it fits on one line.`, { ...at, rotation: id }, 'warn')
    }
  }

  // Show me around (rule 28): the nurse's first-visit tips and tour stops. Learners see them before any patient, and the
  // nurse never talks about time or medicine; she's calm, so no exclamation marks.
  if (c.tour) {
    for (const pg of TOUR_PAGES) {
      const t = c.tour[pg.id]
      if (!t) continue
      const at = { field: 'tour', page: pg.id }
      const places = tourPlacesFor(pg.id)
      const said = [t.tip, ...t.stops.map((x) => x.text)].filter((x) => x.trim())
      if (t.tip.trim().length > 120) add(28, `${pg.label}’s tip is ${t.tip.trim().length} characters. Keep it to 120 so it fits beside the nurse.`, at, 'warn')
      t.stops.forEach((x, i) => {
        const where = places.find((p) => p.id === x.target)
        if (!x.text.trim()) add(28, `${pg.label}, stop ${i + 1}: write what the nurse says there.`, at)
        else if (x.text.trim().length > 140) add(28, `${pg.label}, stop ${i + 1} is ${x.text.trim().length} characters. Keep it to 140 so the card stays small.`, at, 'warn')
        if (!where) add(28, `${pg.label}, stop ${i + 1} points at a place that isn’t on this page.`, at)
        if (t.stops.findIndex((y) => y.target === x.target) !== i) add(28, `${pg.label}: ${where?.label ?? x.target} has two stops. Use one.`, at)
      })
      if (t.stops.length > 8) add(28, `${pg.label} has ${t.stops.length} stops. Keep the tour to 8 or fewer.`, at, 'warn')
      if (t.stops.length && t.stops.every((x) => places.find((p) => p.id === x.target)?.desktop)) add(28, `${pg.label}: every stop is hidden on phones, so phone learners get no tour.`, at, 'warn')
      for (const x of said) {
        if (TIME_RE.test(x)) add(19, `${pg.label}: “${x}” mentions time. Visits are the only measure.`, at)
        if (x.includes('!')) add(28, `${pg.label}: “${x}” has an exclamation mark. The nurse is calm.`, at, 'warn')
      }
    }
  }

  // Every rotation off the site leaves learners nothing (rule 29).
  if (c.rotations.length && c.rotations.every((r) => r.live === false)) add(29, 'Every rotation is unpublished. Learners need at least one.', { field: 'live' })

  // The Progress AI prompt (rule 30, 12 Nov).
  if (c.aiPrompt != null) {
    const t = c.aiPrompt, at = { field: 'aiPrompt' }
    const known = new Set(['training_stage', 'rotations', 'patients_seen', 'visits', 'target', 'scores', 'focus', 'focus_skills', 'data'])
    if (!t.trim()) add(30, 'The AI prompt is empty. Learners would copy nothing.', at)
    else {
      for (const m of t.matchAll(/\{\{\s*([^}]*?)\s*\}\}/g)) if (!known.has(m[1])) add(30, `{{${m[1]}}} isn’t a placeholder the site knows, so learners would see it as written.`, at)
      if (!/\{\{\s*data\s*\}\}/.test(t)) add(30, 'The prompt has no {{data}}, so the AI won’t get the learner’s visits and mistakes.', at, 'warn')
      if (!/\{\{\s*scores\s*\}\}/.test(t)) add(30, 'The prompt has no {{scores}}, so the AI won’t see the learner’s skill scores.', at, 'warn')
      const p = t.lastIndexOf('{{data}}')
      if (p >= 0 && t.slice(p + 8).trim().length > 0) add(30, 'Keep {{data}} at the end: text after a long JSON block is easy for the AI to miss.', at, 'warn')
    }
  }

  // Onboarding answers (rule 23). The time answers are the one place learners see time (rule 19 doesn't apply).
  if (c.onboarding) {
    const o = c.onboarding, at = { field: 'onboarding' }
    const dupes = (l: string[]) => l.filter((x, i) => x.trim() && l.findIndex((y) => y.trim().toLowerCase() === x.trim().toLowerCase()) !== i)
    if (o.careers.length < 2) add(23, 'Onboarding needs at least 2 careers.', at)
    o.careers.forEach((x, i) => {
      if (!x.label.trim()) add(23, `Career ${i + 1} needs a name.`, at)
      else if (!x.reply.trim()) add(23, `“${x.label}” has no reply. The charge nurse says nothing after it.`, at, 'warn')
    })
    for (const d of dupes(o.careers.map((x) => x.label))) add(23, `“${d}” is listed twice under careers.`, at)
    if (o.reasons.length < 2) add(23, 'Onboarding needs at least 2 reasons.', at)
    o.reasons.forEach((x, i) => { if (!x.label.trim()) add(23, `Reason ${i + 1} needs a name.`, at) })
    for (const d of dupes(o.reasons.map((x) => x.label))) add(23, `“${d}” is listed twice under reasons.`, at)
    if (o.reasons.filter((x) => x.placement).length !== 1) add(23, 'Exactly one reason must ask about the placement.', at)
    if (o.times.length < 2) add(23, 'Onboarding needs at least 2 time answers.', at)
    o.times.forEach((x, i) => {
      if (!x.label.trim()) add(23, `Time answer ${i + 1} needs a label.`, at)
      if (!Number.isInteger(x.visits) || x.visits < 1 || x.visits > 20) add(23, `“${x.label || `Time answer ${i + 1}`}” needs a weekly goal of 1 to 20 patients.`, at)
      else if (i > 0 && x.visits <= o.times[i - 1].visits) add(23, `“${x.label}” should be a bigger goal than the answer above it.`, at, 'warn')
    })
    if (o.sources) {
      if (o.sources.length < 2) add(23, 'How did you find us? needs at least 2 answers.', at)
      o.sources.forEach((x, i) => { if (!x.trim()) add(23, `Source ${i + 1} needs a name.`, at) })
      for (const d of dupes(o.sources)) add(23, `“${d}” is listed twice under How did you find us?`, at)
    }
  }

  // Reading lists (rule 21)
  for (const [id, list] of Object.entries(c.materials ?? {})) {
    const r = c.rotations.find((x) => x.id === id)
    if (!r) continue
    const at = { rotation: id, field: 'material' }
    const dxs = r.patients.map((pid) => c.diagnoses?.[pid]).filter((d): d is string => !!d)
    list.forEach((m, i) => {
      const label = m.title.trim() ? `“${m.title}”` : `Item ${i + 1}`
      if (!m.title.trim()) add(21, `Reading item ${i + 1} needs a title.`, at)
      if (m.kind === 'Reference') {
        if (!m.source?.trim()) add(21, `${label} is a reference without a source (journal, publisher or guideline body).`, at)
        if (!m.year?.trim()) add(21, `${label} has no year.`, at, 'warn')
        else if (!/^(19|20)\d\d$/.test(m.year.trim())) add(21, `${label} has a year that doesn’t look right (“${m.year}”).`, at, 'warn')
        if (!m.url) add(21, `${label} has no link. Learners can’t open it.`, at, 'warn')
      } else if (!m.note.trim()) add(21, `${label} needs a one-line note.`, at, 'warn')
      if (m.url && !URL_RE.test(m.url.trim())) add(21, `${label} has a link that doesn’t look right. It should start with https://.`, at, 'warn')
      if (m.kind !== 'Grading' && m.title.trim() && !m.skills?.length) add(26, `${label} isn’t tagged with the skills it helps, so How to score higher can’t offer it.`, at, 'warn')
      for (const text of [m.title, m.note]) {
        if (TIME_RE.test(text)) add(19, `${label} mentions time. Visits are the only measure.`, at)
        const full = dxs.find((d) => namesDiagnosis(text, d) === 'full')
        const part = dxs.find((d) => namesDiagnosis(text, d) === 'part')
        if (full) add(18, `${label} names a diagnosis from this rotation (${full}). Learners see the reading before their patients.`, at)
        else if (part) add(18, `${label} may give away a diagnosis from this rotation (${part}).`, at, 'warn')
      }
    })
  }

  // Looks
  for (const [id, l] of Object.entries(c.looks)) {
    for (const [k, v] of Object.entries(l)) if (k !== 'image' && v && !HEX.test(v)) add(17, `The ${k} colour “${v}” isn’t a 6-digit hex colour like #0062c4.`, { rotation: id, field: 'look' }, 'block')
    if (Object.entries(l).some(([k, v]) => k !== 'image' && v && !HEX.test(v))) continue
    if (l.accent && looksAlike(l.accent, APP_NAVY)) add(17, 'The colour is close to the app navy, so the rotation won’t stand out from the rest of OnCall.', { rotation: id, field: 'look' })
    const twin = Object.entries(c.looks).find(([o, x]) => o !== id && x.accent && l.accent && looksAlike(x.accent, l.accent) && c.rotations.some((r) => r.id === o))
    if (twin) add(17, `The colour is close to ${c.rotations.find((r) => r.id === twin[0])?.name ?? twin[0]}’s.`, { rotation: id, field: 'look' })
    if (l.learn && contrast(l.learn, '#ffffff') < 4.5) add(17, `White text on the button colour is ${contrast(l.learn, '#ffffff').toFixed(1)}:1. It needs 4.5:1.`, { rotation: id, field: 'look' })
    if (l.ink && l.soft && contrast(l.ink, l.soft) < 4.5) add(17, `Text on the light tint is ${contrast(l.ink, l.soft).toFixed(1)}:1. It needs 4.5:1.`, { rotation: id, field: 'look' })
  }

  return out
}

export const problemsFor = (all: Problem[], rotation: RotationId) => all.filter((p) => p.rotation === rotation)
export const countLevels = (ps: Problem[]) => ({ block: ps.filter((p) => p.level === 'block').length, warn: ps.filter((p) => p.level === 'warn').length })
