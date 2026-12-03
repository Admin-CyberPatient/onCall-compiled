// Shared types. Screens and components depend on these, never on the mock data files directly.

export type RotationId = string
export type PatientId = string

export interface Rotation {
  id: RotationId
  name: string
  blurb: string
  objectives: string[]
  /** Six patients in order (3 Dec): Baseline, Guided, Supervised 1, Supervised 2, Independent 1, Independent 2. */
  patients: PatientId[]
  /** Patients that join the learner's shifts once the rotation's certificate is earned. (13 Nov: no sign-off patient.) */
  pool: PatientId[]
  presentations: string[]
  /** false = taken off the learner site (Admin → the rotation → Unpublish). Missing = on the site. */
  live?: boolean
  /** The rotation's competency target, 0–100. Missing = 80 (TARGET). */
  target?: number
  /** Per-phase settings (Admin → the rotation → Patients, 3 Dec). A phase left out uses PHASE_DEFAULTS. */
  phases?: Partial<Record<Phase, PhaseSetup>>
}

/** One phase box's settings: how many tries at each answer, and whether the professor's debrief is shown. */
export interface PhaseSetup {
  /** Tries at each answer, 1–5. 1 = one try: a mistake is pointed out and the learner moves on. */
  tries: number
  /** false = no professor debrief after this phase's patients (the scores still count). */
  debrief: boolean
}

export interface Patient {
  id: PatientId
  name: string
  age: number | string
  sex: string
  rotation: RotationId
  role: 'rotation' | 'pool'
  /** Learner-facing presentation, never a diagnosis. */
  presentation: string | null
  /** The patient's opening words. */
  complaint: string
  portrait: string | null
  /** Shift patients show a setting instead of a rotation. */
  setting: string | null
  inpatient: boolean
}

/** 3 Dec (Samyak): a rotation is 1 Baseline · 1 Guided · 2 Supervised · 2 Independent (was 2 · 2 · 2). Baseline is
 *  always the first patient: interface help only, no medical help, no tries rule (it plays like Independent). */
export type Phase = 'Baseline' | 'Guided' | 'Supervised' | 'Independent'
export const PHASES: Phase[] = ['Baseline', 'Guided', 'Supervised', 'Independent']
/** Where each phase sits in a rotation's six patients: [first index, one past the last]. */
export const PHASE_SLOTS: Record<Phase, [number, number]> = { Baseline: [0, 1], Guided: [1, 2], Supervised: [2, 4], Independent: [4, 6] }
/** How many patients each phase has. */
export const phaseSize = (ph: Phase) => PHASE_SLOTS[ph][1] - PHASE_SLOTS[ph][0]
/** Settings a phase has unless its rotation says otherwise (Samyak, 3 Dec): tries 1 · 3 · 2 · 1, debrief on. */
export const PHASE_DEFAULTS: Record<Phase, PhaseSetup> = {
  Baseline: { tries: 1, debrief: true },
  Guided: { tries: 3, debrief: true },
  Supervised: { tries: 2, debrief: true },
  Independent: { tries: 1, debrief: true },
}
/** A rotation's settings for one phase, defaults filled in. */
export const phaseSetup = (r: Pick<Rotation, 'phases'> | null | undefined, ph: Phase): PhaseSetup => ({ ...PHASE_DEFAULTS[ph], ...r?.phases?.[ph] })

/** Six competency scores, 0–100, in this order. null = not tested by this patient. */
export type Scores = (number | null)[]

export interface Attempt {
  /** ISO date. Only shown as a date on debrief lists, never as a duration. */
  date: string
  scores: Scores
  /** Prototype only: the score band picked in the simulation (data/bands.ts). Production records what was done. */
  band?: 'excellent' | 'strong' | 'average' | 'weak'
}

export type PlanTier = 'free' | 'trial' | 'premium' | 'institution'

/** One item on a rotation's reading list (09 §2). No list = the four generic titles. */
export type MaterialKind = 'Guide' | 'Reading' | 'Video' | 'Grading' | 'Reference'
/** A reading item. A Reference is a paper or guideline: it also has a source (journal, publisher) and a year. */
/** `skills`: the competencies (full names) a reading helps; the debrief's "How to score higher" plan picks readings by it (09 §6). */
export interface Material { kind: MaterialKind; title: string; note: string; url?: string; source?: string; year?: string; skills?: string[] }
/** What a rotation's certificate says. Learner-facing; set in Admin → Certificates. */
export interface CertificateWording { kind: string; title: string; rule: string; stampTop: string; stampMain: string }
export type DayMark = 'visit' | 'today' | '' | 'today-visit'

export interface ShiftPatient {
  id: PatientId
  /** Overall score once seen. */
  seen?: number
  returning?: boolean
  swapped?: boolean
}

export interface PastShift {
  label: string
  patients: { id: PatientId; score: number; comesBack?: string }[]
}

export interface Learner {
  name: string
  fullName: string
  initial: string
  week: number
  stage: string
  plan: PlanTier
  trialEnds?: string
  goal: number
  weekVisits: number
  days: DayMark[]
  current: RotationId
  /** Every finished attempt, by patient. Best attempt counts. */
  attempts: Record<PatientId, Attempt[]>
  paused: { id: PatientId; where: string; closedTab?: boolean; thought?: string } | null
  /** Rotations whose certificate is earned. A certificate puts the learner on call for that rotation (13 Nov). */
  certificates: RotationId[]
  shift: { patients: ShiftPatient[]; extra: number }
  pastShifts: PastShift[]
  firstVisit: boolean
  checklistDismissed: boolean
  backAfterBreak: boolean
  tipsQuiet: boolean
  /** The nurse reads her messages aloud as well as showing them. Off = text only. */
  nurseVoice?: boolean
  /** Show the activity index (Clinical habits) on certificates and the e-portfolio. Off by default. */
  habitsOnCertificates?: boolean
  voice: 'Female' | 'Male'
  portfolioPublic: boolean
  /** E-portfolio: show rotations not yet certified (on by default). */
  portfolioInProgress?: boolean
  nameOnCertificate: string
  email: string
  career: string
  /** Asked when the account is made (10 Nov): country (prices, and later the region) and an optional school. */
  country?: string
  institution?: string
}

export type PatientStatus = 'new' | 'paused' | 'seen' | 'locked' | 'premium'

export interface Route {
  page: string
  id?: string
}
