// Admin content store. Loads today's content and keeps it. Every edit goes live at once (3 Dec: no Review or Publish).
// Prototype: browser storage only, no server. The learner site reads the same storage on load (data/catalog.ts).
// Production: the developers replace this file's saving with the real API (10_Admin_Tool_Brief.md §6).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Material, Patient, PatientId, Phase, PhaseSetup, Rotation, RotationId } from '../types'
import { PHASES, PHASE_DEFAULTS, PHASE_SLOTS } from '../types'
import { ADMIN_KEY, SEED, TARGET, dropSignoff, renameOld } from '../data/catalog'
import { ROTATION_LOOK, mendLook, type RotationLook } from '../data/rotationLook'
import { DEFAULT_CERTIFICATE, DEFAULT_ONBOARDING, DEFAULT_TOUR, WRITTEN_DEBRIEFS, genericMaterials, type CertificateSetup, type DebriefContent, type Onboarding, type TourSetup } from '../data/content'
import { check, slug, type Problem } from './rules'
import { suggestSetting } from './hospital'
import { applyRotationFile, type RotationFile } from './rotationFile'
import rosterRaw from './roster.json'
import type { BriefingEdits } from '../simulation/briefingEdits'
import { DEFAULT_EMAILS, type EmailTemplate } from './emailTemplates'

// The Admin always starts from the imported content, never from its own saved edits.
const { rotations: ROTATIONS, patients: PATIENTS, firstShift: FIRST_SHIFT } = SEED

export type Status = 'draft' | 'review' | 'published' | 'retired'
export type Role = 'author' | 'reviewer' | 'admin'
export const ROLES: { id: Role; label: string }[] = [
  { id: 'author', label: 'Author' },
  { id: 'reviewer', label: 'Reviewer' },
  { id: 'admin', label: 'Admin' },
]

/** One CyberPatient case from the roster. Faculty only: never sent to the learner site (A10). */
export interface RosterCase { caseId: string; name: string; age: number | string; sex: string; category: string; inpatient: boolean; qa: 'active' | 'unverified'; diagnosis: string; complaint: string }
const ROSTER = rosterRaw as { cases: RosterCase[]; links: Record<PatientId, string>; portraits: string[] }
/** Patient ids with a portrait file in app/public/patients/. */
export const PORTRAITS = new Set(ROSTER.portraits)
export const CASES: RosterCase[] = ROSTER.cases
export const caseById = new Map(CASES.map((c) => [c.caseId, c]))

/** Roster category that matches each rotation, for the case picker's default filter. */
export const CATEGORY_FOR: Record<RotationId, string> = {
  gastro: 'Gastrointestinal', resp: 'Respirology', cardio: 'Cardiac', endo: 'Endocrinology', derm: 'Dermatology', surgery: 'Surgery',
  peds: 'Pediatrics', msk: 'Musculoskeletal', neuro: 'CNS', eyes: 'Ophthalmology', uro: 'Genitourinary', obgyn: 'OBGYN',
}

export interface Meta { status: Status; updatedBy: string; updatedAt: string; /** true once learners could see it: the id is then locked (rule 1) */ everPublished: boolean }
/** What learners see. Since 3 Dec every edit is copied here at once (no Review or Publish). */
export type Snapshot = Pick<AdminContent, 'rotations' | 'patients' | 'firstShift' | 'looks' | 'materials' | 'debriefs' | 'onboarding' | 'certificate' | 'tour' | 'briefings'>

export interface AdminContent {
  rotations: Rotation[]
  patients: Record<PatientId, Patient>
  firstShift: PatientId[]
  looks: Record<RotationId, RotationLook>
  /** Reading lists written in the Admin. A rotation with none shows the four generic titles. */
  materials: Record<RotationId, Material[]>
  /** Written debriefs by patient. A patient with none gets the generic template. */
  debriefs: Record<PatientId, DebriefContent>
  /** The onboarding answers learners pick from (Settings). */
  onboarding: Onboarding
  /** What every certificate says, and any rotation's own title (Certificates). */
  certificate: CertificateSetup
  /** The charge nurse's first-visit tips and Show me around stops, per learner page (Show me around). */
  tour: TourSetup
  /** Edits to the professor's briefings: slides, script, motion, uploaded decks (Admin → Briefings, 3 Dec). */
  briefings: BriefingEdits
  /** Email templates (Admin → Emails, 3 Dec). Admin only: never sent to the learner site. */
  emails: EmailTemplate[]
  meta: { rotations: Record<RotationId, Meta> }
  /** Faculty-only link from an OnCall patient to its CyberPatient case. */
  caseOf: Record<PatientId, string>
  /** When the last edit went live. */
  publishedAt: string | null
  published: Snapshot
}

export type Place = { kind: 'slot'; index: number } | { kind: 'pool' }
export const SLOTS = 6
/** The four phase boxes (3 Dec): Baseline 1, Guided 1, Supervised 2, Independent 2. */
export const PHASE_NAMES = PHASES
/** "Baseline", "Guided", "Supervised 1" … "Independent 2". */
export const slotLabel = (i: number) => {
  const ph = PHASES.find((x) => i >= PHASE_SLOTS[x][0] && i < PHASE_SLOTS[x][1]) ?? 'Independent'
  const [from, to] = PHASE_SLOTS[ph]
  return to - from > 1 ? `${ph} ${i - from + 1}` : ph
}

const KEY = ADMIN_KEY
const DEMO_USER: Record<Role, string> = { author: 'Samyak', reviewer: 'Dr Reviewer', admin: 'Mohib' }
const today = () => new Date().toISOString().slice(0, 10)
/** The written debriefs, without the legacy breakdown lines the learner site fills in. */
const writtenDebriefs = () => Object.fromEntries(Object.entries(WRITTEN_DEBRIEFS).map(([id, d]) => [id, { ...structuredClone(d), breakdown: [] }]))

function seed(): AdminContent {
  const now = '2026-11-09'
  return structuredClone({
    rotations: ROTATIONS,
    patients: PATIENTS,
    firstShift: FIRST_SHIFT,
    looks: ROTATION_LOOK,
    materials: {},
    debriefs: writtenDebriefs(),
    onboarding: DEFAULT_ONBOARDING,
    certificate: DEFAULT_CERTIFICATE,
    tour: DEFAULT_TOUR,
    briefings: {},
    emails: DEFAULT_EMAILS,
    meta: { rotations: Object.fromEntries(ROTATIONS.map((r) => [r.id, { status: 'published' as Status, updatedBy: 'Content import', updatedAt: now, everPublished: true }])) },
    caseOf: ROSTER.links,
    publishedAt: now,
    published: { rotations: ROTATIONS, patients: PATIENTS, firstShift: FIRST_SHIFT, looks: ROTATION_LOOK, materials: {}, debriefs: writtenDebriefs(), onboarding: DEFAULT_ONBOARDING, certificate: DEFAULT_CERTIFICATE, tour: DEFAULT_TOUR, briefings: {} },
  })
}
const snapshot = (c: AdminContent): Snapshot => structuredClone({ rotations: c.rotations, patients: c.patients, firstShift: c.firstShift, looks: c.looks, materials: c.materials, debriefs: c.debriefs, onboarding: c.onboarding, certificate: c.certificate, tour: c.tour, briefings: c.briefings })
function load(): AdminContent {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const c = JSON.parse(renameOld(raw)) as AdminContent // renamed rotations (10 Nov)
      // Saved before 13 Nov: each rotation's sign-off patient joins its pool, in both copies (no sign-off any more).
      dropSignoff(c); dropSignoff(c.published)
      // Saved before reading lists existed.
      c.materials ??= {}
      c.published.materials ??= {}
      c.debriefs ??= writtenDebriefs()
      c.published.debriefs ??= writtenDebriefs()
      c.onboarding ??= structuredClone(DEFAULT_ONBOARDING)
      c.published.onboarding ??= structuredClone(DEFAULT_ONBOARDING)
      c.certificate ??= structuredClone(DEFAULT_CERTIFICATE)
      c.published.certificate ??= structuredClone(DEFAULT_CERTIFICATE)
      // Saved before tips and tours were editable (10 Nov).
      c.tour ??= structuredClone(DEFAULT_TOUR)
      c.published.tour ??= structuredClone(DEFAULT_TOUR)
      // Saved before 3 Dec: briefings and emails, and the review flow, AI prompt and version list that were removed.
      c.briefings ??= {}
      c.emails ??= structuredClone(DEFAULT_EMAILS)
      const old = c as AdminContent & { changes?: unknown; version?: unknown; versions?: unknown; aiPrompt?: unknown }
      delete old.changes; delete old.version; delete old.versions; delete old.aiPrompt
      delete (c.published as Snapshot & { aiPrompt?: unknown }).aiPrompt
      // Working copy and published copy are one again: edits go live at once.
      c.published = snapshot(c)
      // Saved before every patient had a setting (9 Nov): today's setting from cases.json, else one suggested from the
      // case. Both copies, so it isn't shown as a change.
      for (const ps of [c.patients, c.published.patients]) {
        for (const p of Object.values(ps)) if (!p.setting) p.setting = SEED.patients[p.id]?.setting ?? suggestSetting(p)
        // Saved before the 10 Nov portraits: today's portrait where the saved copy has none, in both copies.
        for (const p of Object.values(ps)) if (!p.portrait && SEED.patients[p.id]?.portrait) p.portrait = SEED.patients[p.id].portrait
      }
      // Saved with the purple the old App navy toggle left behind (9 Nov): the rotation's own colours again, in both copies.
      for (const ls of [c.looks, c.published.looks]) for (const id of Object.keys(ls)) ls[id] = mendLook(id, ls[id])
      // Saved before skill tags and coaching (9 Nov): take them from the written content, in both copies, so nothing shows as a change.
      for (const ds of [c.debriefs, c.published.debriefs]) {
        for (const [id, d] of Object.entries(ds)) {
          const w = WRITTEN_DEBRIEFS[id]
          if (!w) continue
          if (!d.coaching && w.coaching) d.coaching = [...w.coaching]
          d.reading = d.reading.map((r) => (r.skills ? r : { ...r, skills: w.reading.find((x) => x.title === r.title)?.skills }))
        }
      }
      for (const ms of [c.materials, c.published.materials]) {
        for (const [rid, list] of Object.entries(ms)) {
          const rot = c.rotations.find((x) => x.id === rid)
          const gen = rot ? genericMaterials(rot) : []
          ms[rid] = list.map((m) => (m.skills ? m : { ...m, skills: gen.find((x) => x.title === m.title)?.skills }))
        }
      }
      return c
    }
  } catch { /* storage blocked or corrupt: start from today's content */ }
  return seed()
}
function save(c: AdminContent) {
  try { localStorage.setItem(KEY, JSON.stringify(c)) } catch { /* private mode: keep in memory */ }
}

/** Where a patient is listed in its rotation. */
export function placeOf(c: AdminContent, id: PatientId): { rotation: Rotation; place: Place } | null {
  for (const r of c.rotations) {
    const i = r.patients.indexOf(id)
    if (i >= 0) return { rotation: r, place: { kind: 'slot', index: i } }
    if (r.pool.includes(id)) return { rotation: r, place: { kind: 'pool' } }
  }
  return null
}
/** The OnCall patient made from a case, if any. */
export const patientForCase = (c: AdminContent, caseId: string) => Object.keys(c.caseOf).find((pid) => c.caseOf[pid] === caseId && c.patients[pid])

// --- pure edits on a cloned draft ---

function unlist(r: Rotation, id: PatientId) {
  r.patients = r.patients.map((x) => (x === id ? '' : x))
  r.pool = r.pool.filter((x) => x !== id)
}
function put(r: Rotation, place: Place, id: PatientId) {
  if (place.kind === 'slot') r.patients[place.index] = id
  else r.pool.push(id)
}
/** Sets role, rotation, and the fields that depend on role (rules 10, 11, 13). */
function fitRole(p: Patient, r: Rotation, place: Place) {
  p.rotation = r.id
  p.role = place.kind === 'slot' ? 'rotation' : place.kind
  if (p.role === 'pool') p.presentation = null
  else p.presentation = p.presentation ?? '' // the setting stays: every patient has one (9 Nov)
}
/** A7: the rotation's presentations list is always written from its patients. */
function syncPresentations(c: AdminContent, r: Rotation) {
  r.presentations = r.patients.map((id) => c.patients[id]?.presentation ?? '')
}
function newPatientId(c: AdminContent, name: string) {
  const base = slug(name)
  if (!c.patients[base]) return base
  let n = 2
  while (c.patients[`${base}-${n}`]) n++
  return `${base}-${n}`
}

interface Ctx {
  content: AdminContent
  problems: Problem[]
  role: Role
  user: string
  diagnosisOf: (id: PatientId) => string | undefined
  setRole: (r: Role) => void
  moveRotation: (id: RotationId, by: -1 | 1) => void
  createRotation: (name: string) => RotationId
  updateRotation: (id: RotationId, patch: Partial<Pick<Rotation, 'name' | 'blurb' | 'objectives' | 'target'>>) => void
  /** Put a rotation on the learner site, or take it off (Unpublish). Applies at once. */
  setLive: (id: RotationId, live: boolean) => void
  /** One phase box's tries and debrief switch. null goes back to the defaults. */
  setPhase: (id: RotationId, phase: Phase, s: PhaseSetup | null) => void
  /** The briefing edits (Briefings page). */
  setBriefings: (b: BriefingEdits, summary?: string) => void
  /** The email templates (Emails page). */
  setEmails: (e: EmailTemplate[]) => void
  /** Only before the rotation has ever been published (rule 1). Returns the id actually used. */
  changeRotationId: (id: RotationId, next: string) => RotationId
  /** Put a roster case in a place. A case already in this rotation moves (swapping with whoever is there). Returns an error sentence or null. */
  placeCase: (rotationId: RotationId, place: Place, caseId: string) => string | null
  /** Swap two of the six slots. */
  swapSlots: (rotationId: RotationId, a: number, b: number) => void
  /** Take a patient out of its rotation. Learners who saw them keep their visits (retire, §5); nobody new gets them. */
  removePatient: (id: PatientId) => void
  /** Icon and colours (rule 17). */
  updateLook: (id: RotationId, look: RotationLook) => void
  /** The rotation's own reading list. null goes back to the generic titles. */
  setMaterials: (id: RotationId, list: Material[] | null) => void
  /** The certificate wording (Certificates). */
  setCertificate: (s: CertificateSetup) => void
  /** The nurse's first-visit tips and Show me around stops (Show me around). */
  setTour: (t: TourSetup) => void
  /** Upload a rotation file (rotationFile.ts): one draft change, "<name> · imported from JSON". */
  importRotation: (f: RotationFile) => void
  /** The onboarding answers (Settings). */
  setOnboarding: (o: Onboarding) => void
  /** A patient's debrief. null goes back to the generic template. */
  setDebrief: (id: PatientId, d: DebriefContent | null) => void
  updatePatient: (id: PatientId, patch: Partial<Pick<Patient, 'name' | 'age' | 'presentation' | 'complaint' | 'setting' | 'sex' | 'portrait'>>) => void
  /** Set many shift settings at once (bulk fill). null clears one. */
  setSettings: (patch: Record<PatientId, string | null>, summary: string) => void
  /** Replace the first shift's three patients. */
  setFirstShift: (ids: PatientId[]) => void
  /** Prototype only: back to the original imported content. */
  reset: () => void
  /** cases.json in exactly the 09 section 2 shape, from the published version or the working copy. */
  exportCases: (which?: 'published' | 'working') => string
}

const AdminCtx = createContext<Ctx | null>(null)
export const useAdmin = () => {
  const c = useContext(AdminCtx)
  if (!c) throw new Error('useAdmin outside AdminProvider')
  return c
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<AdminContent>(load)
  const [role, setRole] = useState<Role>('author')
  const user = DEMO_USER[role]
  useEffect(() => save(content), [content])

  const diagnoses = useMemo(() => Object.fromEntries(Object.entries(content.caseOf).map(([pid, cid]) => [pid, caseById.get(cid)?.diagnosis ?? ''])), [content.caseOf])
  // Debrief checks are left out: debriefs are written in the case authoring tool.
  const problems = useMemo(() => check({ ...content, diagnoses }).filter((p) => p.field !== 'debrief'), [content, diagnoses])
  const diagnosisOf = useCallback((id: PatientId) => diagnoses[id] || undefined, [diagnoses])

  /** Apply an edit to a cloned copy. It goes live at once (3 Dec): the published copy is the working copy.
   *  area and summary name the edit for the backend's audit log (11_Backend_Handoff.md); the prototype keeps no log. */
  const edit = useCallback((_area: string, rotation: RotationId | undefined, _summary: string, fn: (c: AdminContent) => void | false, _patient?: PatientId) => {
    setContent((prev) => {
      const c = structuredClone(prev)
      if (fn(c) === false) return prev
      if (rotation && c.meta.rotations[rotation]) c.meta.rotations[rotation] = { ...c.meta.rotations[rotation], updatedBy: user, updatedAt: today() }
      for (const r of c.rotations) {
        const m = c.meta.rotations[r.id]
        if (!m) continue
        m.status = r.live === false ? 'retired' : 'published'
        if (r.live !== false) m.everPublished = true
      }
      c.published = snapshot(c)
      c.publishedAt = today()
      return c
    })
  }, [user])

  const rotName = (c: AdminContent, id: RotationId) => c.rotations.find((r) => r.id === id)?.name ?? id

  const moveRotation = useCallback((id: RotationId, by: -1 | 1) => {
    edit('Rotation order', undefined, 'New site order', (c) => {
      const i = c.rotations.findIndex((r) => r.id === id)
      const j = i + by
      if (i < 0 || j < 0 || j >= c.rotations.length) return false
      ;[c.rotations[i], c.rotations[j]] = [c.rotations[j], c.rotations[i]]
    })
  }, [edit])

  const createRotation = useCallback((name: string) => {
    const taken = new Set(content.rotations.map((r) => r.id))
    const base = slug(name).replace(/[0-9]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '') || 'rotation'
    let id = base
    for (let n = 2; taken.has(id); n++) id = base + '-' + 'abcdefghij'[n - 2]
    edit(`${name} · new rotation`, id, `New rotation “${name}”`, (c) => {
      // Starts off the learner site: Publish puts it on once its patients are in (edits go live at once, 3 Dec).
      c.rotations.push({ id, name, blurb: '', objectives: [], patients: Array(SLOTS).fill(''), pool: [], presentations: Array(SLOTS).fill(''), live: false })
      c.meta.rotations[id] = { status: 'draft', updatedBy: user, updatedAt: today(), everPublished: false }
      c.looks[id] = { image: null }
    })
    return id
  }, [content.rotations, edit, user])

  const updateRotation = useCallback((id: RotationId, patch: Partial<Pick<Rotation, 'name' | 'blurb' | 'objectives' | 'target'>>) => {
    const scores = 'target' in patch
    edit(`${rotName(content, id)} · ${scores ? 'scores' : 'details'}`, id, scores ? 'Target edited' : 'Name, blurb or objectives edited', (c) => {
      const r = c.rotations.find((x) => x.id === id)
      if (!r) return false
      Object.assign(r, patch)
      // The default (80) isn't written down, so a rotation left at it follows any change to the default.
      if (r.target == null || r.target === TARGET) delete r.target
    })
  }, [content, edit])

  const setLive = useCallback((id: RotationId, live: boolean) => {
    edit(`${rotName(content, id)} · on the site`, id, live ? 'Put back on the learner site' : 'Unpublished: taken off the learner site', (c) => {
      const r = c.rotations.find((x) => x.id === id)
      if (!r) return false
      if (live) delete r.live
      else r.live = false
    })
  }, [content, edit])

  const setPhase = useCallback((id: RotationId, phase: Phase, s: PhaseSetup | null) => {
    edit(`${rotName(content, id)} · ${phase}`, id, `${phase} settings edited`, (c) => {
      const r = c.rotations.find((x) => x.id === id)
      if (!r) return false
      const d = PHASE_DEFAULTS[phase]
      const next = { ...(r.phases ?? {}) }
      // Only what differs from the defaults is written down, so a rotation at the defaults follows any change to them.
      if (!s || (s.tries === d.tries && s.debrief === d.debrief)) delete next[phase]
      else next[phase] = { tries: Math.max(1, Math.min(5, Math.round(s.tries))), debrief: s.debrief }
      if (Object.keys(next).length) r.phases = next
      else delete r.phases
    })
  }, [content, edit])

  const setBriefings = useCallback((b: BriefingEdits, summary = 'Briefing edited') => {
    edit('Briefings', undefined, summary, (c) => { c.briefings = b })
  }, [edit])

  const setEmails = useCallback((e: EmailTemplate[]) => {
    // Admin only: emails never reach the learner site, so this skips the published copy's bookkeeping.
    setContent((prev) => ({ ...prev, emails: e }))
  }, [])

  const changeRotationId = useCallback((id: RotationId, next: string) => {
    if (content.meta.rotations[id]?.everPublished || id === next || !next || content.rotations.some((r) => r.id === next)) return id
    edit(`${rotName(content, id)} · details`, next, `Id changed from ${id} to ${next}`, (c) => {
      const r = c.rotations.find((x) => x.id === id)
      if (!r) return false
      r.id = next
      c.meta.rotations[next] = c.meta.rotations[id]; delete c.meta.rotations[id]
      c.looks[next] = c.looks[id] ?? { image: null }; delete c.looks[id]
      if (c.materials[id]) { c.materials[next] = c.materials[id]; delete c.materials[id] }
      for (const p of Object.values(c.patients)) if (p.rotation === id) p.rotation = next
    })
    return next
  }, [content, edit])

  const placeCase = useCallback((rotationId: RotationId, place: Place, caseId: string) => {
    const kase = caseById.get(caseId)
    if (!kase) return 'That case isn’t in the roster.'
    if (kase.qa !== 'active') return `${kase.name} hasn’t passed QA, so it can’t be assigned yet.`
    const existing = patientForCase(content, caseId)
    const from = existing ? placeOf(content, existing) : null
    if (from && from.rotation.id !== rotationId) return `${kase.name} is already in ${from.rotation.name}. One case, one rotation.`
    const where = place.kind === 'slot' ? slotLabel(place.index) : 'the pool'
    edit(`${rotName(content, rotationId)} · patients`, rotationId, `${kase.name} placed in ${where}`, (c) => {
      const r = c.rotations.find((x) => x.id === rotationId)!
      let pid = existing
      if (!pid) {
        pid = newPatientId(c, kase.name)
        c.patients[pid] = { id: pid, name: kase.name, age: kase.age, sex: kase.sex, rotation: rotationId, role: 'pool', presentation: null, complaint: kase.complaint, portrait: PORTRAITS.has(pid) ? `patients/${pid}.png` : null, setting: null, inpatient: kase.inpatient }
        c.patients[pid].setting = suggestSetting(c.patients[pid]) // a start from the case; the author changes it on Shifts or in Cases
        c.caseOf[pid] = caseId
      }
      // Who is in the target place now?
      const occupant = place.kind === 'slot' ? r.patients[place.index] : ''
      const fromPlace = from?.place
      unlist(r, pid)
      if (occupant && occupant !== pid) {
        unlist(r, occupant)
        if (fromPlace) { put(r, fromPlace, occupant); fitRole(c.patients[occupant], r, fromPlace) } // swap within the rotation
        else { delete c.patients[occupant]; delete c.caseOf[occupant] } // replaced by a new case: back to unassigned
      }
      put(r, place, pid)
      fitRole(c.patients[pid], r, place)
      syncPresentations(c, r)
    })
    return null
  }, [content, edit])

  const swapSlots = useCallback((rotationId: RotationId, a: number, b: number) => {
    edit(`${rotName(content, rotationId)} · patients`, rotationId, `${slotLabel(a)} and ${slotLabel(b)} swapped`, (c) => {
      const r = c.rotations.find((x) => x.id === rotationId)
      if (!r || b < 0 || b >= SLOTS) return false
      ;[r.patients[a], r.patients[b]] = [r.patients[b], r.patients[a]]
      syncPresentations(c, r)
    })
  }, [content, edit])

  const removePatient = useCallback((id: PatientId) => {
    const p = content.patients[id]
    if (!p) return
    edit(`${rotName(content, p.rotation)} · patients`, p.rotation, `${p.name} removed`, (c) => {
      for (const r of c.rotations) { unlist(r, id); syncPresentations(c, r) }
      c.firstShift = c.firstShift.filter((x) => x !== id)
      delete c.patients[id]
      delete c.caseOf[id]
    })
  }, [content, edit])

  const updateLook = useCallback((id: RotationId, look: RotationLook) => {
    edit(`${rotName(content, id)} · look`, id, 'Icon or colour changed', (c) => { c.looks[id] = look })
  }, [content, edit])

  const setMaterials = useCallback((id: RotationId, list: Material[] | null) => {
    edit(`${rotName(content, id)} · reading`, id, list ? 'Reading list edited' : 'Back to the generic reading titles', (c) => {
      if (list) c.materials[id] = list
      else delete c.materials[id]
    })
  }, [content, edit])

  const importRotation = useCallback((f: RotationFile) => {
    const isNew = !content.rotations.some((r) => r.id === f.rotation.id)
    edit(`${f.rotation.name.trim()} · imported from JSON`, f.rotation.id, isNew ? 'New rotation from a JSON file' : 'Updated from a JSON file', (c) => {
      applyRotationFile(c, f)
      c.meta.rotations[f.rotation.id] ??= { status: 'draft', updatedBy: user, updatedAt: today(), everPublished: false }
    })
  }, [content.rotations, edit, user])

  const setCertificate = useCallback((s: CertificateSetup) => {
    edit('Certificates', undefined, 'Certificate wording edited', (c) => { c.certificate = s })
  }, [edit])

  const setTour = useCallback((t: TourSetup) => {
    edit('Show me around', undefined, 'Tips or tour stops edited', (c) => { c.tour = t })
  }, [edit])

  const setOnboarding = useCallback((o: Onboarding) => {
    edit('Onboarding', undefined, 'Onboarding answers edited', (c) => { c.onboarding = o })
  }, [edit])

  const setDebrief = useCallback((id: PatientId, d: DebriefContent | null) => {
    const p = content.patients[id]
    if (!p) return
    edit(`${p.name} · debrief`, p.rotation, d ? 'Debrief edited' : 'Back to the generic debrief', (c) => {
      if (d) c.debriefs[id] = d
      else delete c.debriefs[id]
    }, id)
  }, [content, edit])

  const updatePatient = useCallback((id: PatientId, patch: Partial<Pick<Patient, 'name' | 'age' | 'presentation' | 'complaint' | 'setting' | 'sex' | 'portrait'>>) => {
    const p = content.patients[id]
    if (!p) return
    // Named by the published name, so renaming a patient keeps one change rather than one per keystroke.
    const nm = content.published.patients[id]?.name ?? p.name
    edit(`${nm} · patient`, p.rotation, `${nm}’s details edited`, (c) => {
      Object.assign(c.patients[id], patch)
      const r = c.rotations.find((x) => x.id === p.rotation)
      if (r) syncPresentations(c, r)
    }, id)
  }, [content, edit])

  const setSettings = useCallback((patch: Record<PatientId, string | null>, summary: string) => {
    edit('Shift settings', undefined, summary, (c) => {
      const ids = Object.keys(patch).filter((id) => c.patients[id])
      if (!ids.length) return false
      for (const id of ids) c.patients[id].setting = patch[id] || null
    })
  }, [edit])

  const setFirstShift = useCallback((ids: PatientId[]) => {
    edit('First shift', undefined, 'First shift: ' + ids.map((id) => content.patients[id]?.name ?? id).join(', '), (c) => { c.firstShift = ids })
  }, [content, edit])

  const reset = useCallback(() => setContent(seed()), [])

  const exportCases = useCallback((which: 'published' | 'working' = 'published') => {
    const src = which === 'published' ? content.published : content
    return JSON.stringify({ rotations: src.rotations, patients: src.patients, firstShift: src.firstShift }, null, 2)
  }, [content])

  const value = useMemo<Ctx>(() => ({
    content, problems, role, user, diagnosisOf, setRole, moveRotation, createRotation, updateRotation, changeRotationId,
    placeCase, swapSlots, removePatient, updateLook, setMaterials, setDebrief, setOnboarding, setTour, setCertificate, setLive, setPhase, setBriefings, setEmails, importRotation, updatePatient, setSettings, setFirstShift, reset, exportCases,
  }), [content, problems, role, user, diagnosisOf, moveRotation, createRotation, updateRotation, changeRotationId, placeCase, swapSlots, removePatient, updateLook, setMaterials, setDebrief, setOnboarding, setTour, setCertificate, setLive, setPhase, setBriefings, setEmails, importRotation, updatePatient, setSettings, setFirstShift, reset, exportCases])
  return <AdminCtx.Provider value={value}>{children}</AdminCtx.Provider>
}
