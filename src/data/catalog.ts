// Read-only case data and derived helpers. Swap this file for the real API later.
import raw from './cases.json'
import type { Attempt, Learner, Material, Patient, PatientId, PatientStatus, Phase, Rotation, RotationId, Scores } from '../types'
import { PHASES, PHASE_SLOTS } from '../types'
import type { RotationLook } from './rotationLook'
import type { CertificateSetup, DebriefContent, Onboarding, TourSetup } from './content'

const data = raw as unknown as { rotations: Rotation[]; patients: Record<string, Patient>; firstShift: string[] }

/** The imported content, before any Admin edits. The Admin starts from this. */
export const SEED = { rotations: data.rotations, patients: data.patients, firstShift: data.firstShift }

/** Where the prototype's Admin keeps its content (browser storage, no server). */
export const ADMIN_KEY = 'oncall-admin-v3'

/**
 * Prototype only: the learner site shows the Admin's latest edits, read once when the page loads.
 * A rotation that's half-edited (an empty slot, no name) falls back to its last published version.
 * In production the learner site reads only the published version, from the API.
 */
type Saved = { rotations: Rotation[]; patients: Record<string, Patient>; firstShift: string[]; published?: typeof SEED; looks?: Record<RotationId, RotationLook>; materials?: Record<RotationId, Material[]>; debriefs?: Record<PatientId, DebriefContent>; onboarding?: Onboarding; certificate?: CertificateSetup; tour?: TourSetup; aiPrompt?: string }
let saved: Saved | null = null
/** Renamed rotations (10 Nov, Samyak: "Obstetrics and gynecology" is "OB-GYN" everywhere). Saved Admin data from before
 *  the rename takes the new name when it loads (names, reading titles, version notes). */
export const renameOld = (raw: string) => raw.replace(/Obstetrics and gynecology/g, 'OB-GYN').replace(/obstetrics and gynecology/g, 'OB-GYN')
/** 13 Nov (Samyak): there is no sign-off patient any more; the certificate puts a learner on call. Content saved before
 *  that (Admin copies, rotation files) moves each rotation's sign-off patient into its pool and drops the pass mark. */
export function dropSignoff<T extends { rotations: Rotation[]; patients: Record<string, Patient> }>(c: T | null | undefined): T | null | undefined {
  if (!c?.rotations) return c
  for (const r of c.rotations as (Rotation & { signoff?: string; signoffPass?: number })[]) {
    if (r.signoff && !r.pool.includes(r.signoff)) r.pool.push(r.signoff)
    delete r.signoff
    delete r.signoffPass
  }
  for (const p of Object.values(c.patients ?? {}) as { role: string; presentation: string | null }[]) if (p.role === 'signoff') { p.role = 'pool'; p.presentation = null }
  return c
}
try { saved = JSON.parse(renameOld(localStorage.getItem(ADMIN_KEY) ?? 'null')); dropSignoff(saved); dropSignoff(saved?.published) } catch { /* storage blocked: use the seed */ }

/** Prototype only: the Admin's icons and colours, and its reading lists, when it has saved any. */
export const ADMIN_LOOKS: Record<RotationId, RotationLook> | null = saved?.looks ?? null
export const ADMIN_MATERIALS: Record<RotationId, Material[]> = saved?.materials ?? {}
/** Prototype only: every debrief as the Admin has it (null = the Admin hasn't saved, use the written ones). */
export const ADMIN_DEBRIEFS: Record<PatientId, DebriefContent> | null = saved?.debriefs ?? null
/** Prototype only: the onboarding answers as the Admin has them (Settings). */
export const ADMIN_ONBOARDING: Onboarding | null = saved?.onboarding ?? null
/** Prototype only: the certificate wording as the Admin has it (Certificates). */
export const ADMIN_CERTIFICATE: CertificateSetup | null = saved?.certificate ?? null
/** Prototype only: the nurse's first-visit tips and Show me around stops as the Admin has them. */
export const ADMIN_TOUR: TourSetup | null = saved?.tour ?? null
/** Prototype only: the Progress AI prompt's wording as the Admin has it (Admin → AI prompt). */
export const ADMIN_AI_PROMPT: string | null = saved?.aiPrompt ?? null

function fromAdmin(): typeof SEED {
  if (!saved?.rotations || !saved.patients) return SEED
  const pub = saved.published ?? SEED
  // 17 Nov: patients added in code after the Admin data was saved (the student attempts' ENT patients) still load.
  const patients = { ...SEED.patients, ...pub.patients, ...saved.patients }
  // Admin data saved before every patient had a setting (9 Nov): keep the authored one, else today's.
  for (const [id, p] of Object.entries(patients)) if (!p.setting && SEED.patients[id]?.setting) patients[id] = { ...p, setting: SEED.patients[id].setting }
  // And before the 10 Nov portraits: today's portrait where the saved copy has none.
  for (const [id, p] of Object.entries(patients)) if (!p.portrait && SEED.patients[id]?.portrait) patients[id] = { ...p, portrait: SEED.patients[id].portrait }
  const complete = (r: Rotation) => r.patients.length === 6 && r.patients.every((id) => patients[id]) && !!r.name
  const rotations = saved.rotations
    .map((r) => (complete(r) ? r : pub.rotations.find((x) => x.id === r.id && complete(x))))
    .filter((r): r is Rotation => !!r)
  const firstShift = saved.firstShift?.filter((id) => patients[id]).length === 3 ? saved.firstShift : pub.firstShift
  return rotations.length ? { rotations, patients, firstShift } : SEED
}
const live = fromAdmin()

export const ROTATIONS: Rotation[] = live.rotations
/** Unpublished rotations (Admin, 12 Nov) stay in ROTATIONS so learners already in one can finish it; nobody new is
 *  offered it. Use this wherever a learner chooses a rotation to start. */
export const isOpen = (r: Rotation) => r.live !== false
export const OPEN_ROTATIONS: Rotation[] = ROTATIONS.filter(isOpen)
export const PATIENTS: Record<PatientId, Patient> = live.patients
export const FIRST_SHIFT: PatientId[] = live.firstShift

export const rotation = (id: RotationId) => ROTATIONS.find((r) => r.id === id) ?? ROTATIONS[0]
export const patient = (id: PatientId) => PATIENTS[id]

// 16 Nov (Samyak): six competencies. Discharge and follow-up is gone (its items now score as Treatment, Management or
// Decision making, as the agreed competency map says) and Documentation takes its place. Still a hexagon.
export const COMPETENCIES = [
  { name: 'History taking', short: 'History', meaning: 'Asking the right questions, in a sensible order, and hearing what matters.' },
  { name: 'Physical exam', short: 'Physical exam', meaning: 'Choosing the right examination and reading the findings correctly.' },
  { name: 'Decision making', short: 'Decisions', meaning: 'Building a differential and choosing the tests that narrow it.' },
  { name: 'Management', short: 'Management', meaning: 'Deciding what happens next: admit, refer, monitor or escalate.' },
  { name: 'Treatment', short: 'Treatment', meaning: 'Choosing safe, evidence-based treatment at the right dose.' },
  { name: 'Documentation', short: 'Documentation', meaning: 'Writing a note the next clinician can trust and act on.' },
]
export const TARGET = 80
/** Each rotation can set its own target (Admin, 12 Nov); this is the default. */
export const targetFor = (rid: RotationId) => ROTATIONS.find((r) => r.id === rid)?.target ?? TARGET
/** The target a patient is measured against: its rotation's own (set in Admin), else TARGET (shift patients). 16 Nov. */
export const targetOfPatient = (id: string) => (PATIENTS[id]?.role === 'rotation' ? targetFor(PATIENTS[id].rotation) : TARGET)

/** The phase of a rotation patient by its place (0–5): Baseline · Guided · Supervised ×2 · Independent ×2 (3 Dec). */
export const phaseOf = (index: number): Phase => PHASES.find((ph) => index >= PHASE_SLOTS[ph][0] && index < PHASE_SLOTS[ph][1]) ?? 'Independent'
/** The phase before this one (null for Baseline). */
export const phaseBefore = (ph: Phase): Phase | null => PHASES[PHASES.indexOf(ph) - 1] ?? null
/** The patients of one phase of a rotation, in order. */
export const phaseIds = (r: Rotation, ph: Phase) => r.patients.slice(...PHASE_SLOTS[ph])
export const rotationIndex = (p: Patient) => rotation(p.rotation).patients.indexOf(p.id)

export const overall = (s: Scores) => {
  const v = s.filter((x): x is number => x != null)
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0
}
export const best = (attempts: Attempt[] | undefined): Attempt | null =>
  attempts && attempts.length ? attempts.reduce((a, b) => (overall(b.scores) > overall(a.scores) ? b : a)) : null

export const pronoun = (p: Patient) => (p.sex === 'Male' ? 'him' : p.sex === 'Female' ? 'her' : 'them')
export const possessive = (p: Patient) => (p.sex === 'Male' ? 'His' : p.sex === 'Female' ? 'Her' : 'Their')
/** How learner copy names a patient. 10 Nov, Samyak: always the full name ("Nino Akobia"), never title and surname
 *  ("Ms Akobia"). The name `honorific` is kept so callers don't change. */
export const honorific = (p: Patient) => p.name

export const isPremiumPlan = (l: Learner) => l.plan !== 'free'

/** Status of a rotation patient for this learner, including the phase lock and the plan lock. */
export function statusOf(l: Learner, id: PatientId): PatientStatus {
  const p = PATIENTS[id]
  if (l.paused?.id === id) return 'paused'
  if (l.attempts[id]?.length) return 'seen'
  if (p.role !== 'rotation') return 'new'
  const r = rotation(p.rotation)
  const i = r.patients.indexOf(id)
  const phaseStart = PHASE_SLOTS[phaseOf(i)][0]
  // Free covers Baseline and Guided (the first two patients, as before 3 Dec); Supervised onwards is Premium.
  if (phaseStart >= PHASE_SLOTS.Supervised[0] && !isPremiumPlan(l)) return 'premium'
  const earlierDone = r.patients.slice(0, phaseStart).every((x) => l.attempts[x]?.length)
  return earlierDone ? 'new' : 'locked'
}

export const doneCount = (l: Learner, r: Rotation) => r.patients.filter((x) => l.attempts[x]?.length).length

export function phaseState(l: Learner, r: Rotation) {
  return PHASES.map((ph) => {
    const ids = phaseIds(r, ph)
    const done = ids.filter((x) => l.attempts[x]?.length).length
    return { phase: ph, ids, done, total: ids.length, complete: done === ids.length }
  })
}

/** Average of each competency across each patient's best attempt (only patients that test it). */
export function rotationScores(l: Learner, r: Rotation) {
  return COMPETENCIES.map((_, ci) => {
    const vals = r.patients.map((id) => best(l.attempts[id])?.scores[ci]).filter((x): x is number => x != null)
    return { score: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null, n: vals.length }
  })
}
/** Where you started: the first attempt at the Baseline patient (patient 1). */
export function startScores(l: Learner, r: Rotation): Scores | null {
  return l.attempts[r.patients[0]]?.[0]?.scores ?? null
}
/** Everything combined: rotation best attempts plus shift patients. */
export function combinedScores(l: Learner, filter: string) {
  const ids = Object.keys(l.attempts).filter((id) => {
    const p = PATIENTS[id]
    if (!p) return false
    const isShift = p.role === 'pool'
    if (filter === 'all') return true
    if (filter === 'rotations') return p.role === 'rotation'
    if (filter === 'shifts') return isShift
    return p.rotation === filter && p.role === 'rotation'
  })
  return COMPETENCIES.map((_, ci) => {
    const vals = ids.map((id) => best(l.attempts[id])?.scores[ci]).filter((x): x is number => x != null)
    return { score: vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null, n: vals.length }
  })
}

/** Patients sorted by one competency, lowest first, for "who to see again". `belowTarget` keeps only patients under
 *  its rotation's target on it (11 Nov, Samyak: a patient already above target isn't worth seeing again for that skill). */
export function whoToSeeAgain(l: Learner, ci: number, rotationId?: RotationId, belowTarget = false) {
  return Object.keys(l.attempts)
    .filter((id) => PATIENTS[id]?.role === 'rotation' && (!rotationId || PATIENTS[id].rotation === rotationId))
    .map((id) => ({ id, score: best(l.attempts[id])?.scores[ci] ?? null }))
    .filter((x): x is { id: string; score: number } => x.score != null && (!belowTarget || x.score < targetOfPatient(x.id)))
    .sort((a, b) => a.score - b.score)
}

/** The next patient the nurse would suggest in the current rotation. */
export function nextPatient(l: Learner): PatientId | null {
  const r = rotation(l.current)
  return r.patients.find((id) => !l.attempts[id]?.length && statusOf(l, id) !== 'locked' && statusOf(l, id) !== 'premium') ?? null
}

export const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('')

/** The date of the learner's latest visit with any patient in a rotation (ISO), for the certificate's issue date. */
export const lastVisitIn = (l: Learner, rotationId: string): string | null =>
  rotation(rotationId as RotationId).patients.flatMap((id) => (l.attempts[id] ?? []).map((a) => a.date)).sort().pop() ?? null
