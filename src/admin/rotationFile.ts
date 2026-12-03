// One JSON file per rotation (Samyak, 9 Nov): everything about a rotation in one place, kept in content/rotations/.
// Download it from a rotation in the Admin, edit it (or ask Claude to), upload it on Rotations. Like any edit, the
// upload goes live at once (3 Dec: no Review or Publish). Format: 09 §2a.
// Pure functions, no React: the export script (scripts/export-rotations.mjs) uses them too.
import type { Material, MaterialKind, Patient, PatientId, Phase, PhaseSetup, Rotation, RotationId } from '../types'
import { PHASES, PHASE_DEFAULTS, phaseSetup } from '../types'
import type { RotationLook } from '../data/rotationLook'
import { genericMaterials, type CertificateSetup, type DebriefContent } from '../data/content'

export const FORMAT = 'oncall-rotation'
export const FORMAT_VERSION = 1
const SLOT_NAMES = ['Baseline', 'Guided', 'Supervised 1', 'Supervised 2', 'Independent 1', 'Independent 2']
const KINDS: MaterialKind[] = ['Guide', 'Reading', 'Video', 'Grading', 'Reference']
const HEX = /^#[0-9a-f]{6}$/i
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
/** The default (data/catalog.ts TARGET), repeated here so the export script needs no app code. */
export const DEFAULT_TARGET = 80

/** A written debrief as the file holds it (no legacy `breakdown`). */
export type FileDebrief = Omit<DebriefContent, 'breakdown'>
export interface FilePatient {
  id: PatientId
  name: string
  age: number | string
  sex: string
  /** Learner-facing; never a diagnosis. */
  presentation: string | null
  complaint: string
  /** A place in the OnCall hospital (admin/hospital.ts). */
  setting: string | null
  inpatient: boolean
  portrait: string | null
  /** Faculty only: the CyberPatient case this patient comes from. */
  caseId: string | null
  /** The written debrief, or null for the generic one. */
  debrief: FileDebrief | null
  /** Shown for reference, ignored on upload. */
  readOnly: { slot: string; diagnosis: string | null; onFirstShift: boolean; answerKey: 'from the case' | 'sample' }
}
export interface RotationFile {
  format: typeof FORMAT
  version: number
  about: string
  rotation: {
    id: RotationId; name: string; blurb: string; objectives: string[]
    /** false = unpublished (off the learner site). Missing or true = on the site. */
    live?: boolean
    /** Competency target, % (default 80). The certificate needs every skill at it, and puts the learner on call. */
    target?: number
    /** Each phase's tries at each answer (1–5) and professor's debrief (3 Dec). Missing: the defaults, 1 · 3 · 2 · 1, debrief on. */
    phases?: Record<Phase, PhaseSetup>
  }
  look: RotationLook
  /** The certificate's title for this rotation; '' = the rotation's name. */
  certificateTitle: string
  /** The reading list as learners see it. Left as the generic titles, it stays generic. */
  reading: Material[]
  /** Exactly 6, in order (Baseline, Guided, Supervised 1, Supervised 2, Independent 1, Independent 2); null = an empty slot. */
  patients: (FilePatient | null)[]
  pool: FilePatient[]
}

/** What a rotation file is made from: the Admin's working copy, or today's content in code. */
export interface Source {
  rotations: Rotation[]
  patients: Record<PatientId, Patient>
  firstShift: PatientId[]
  looks: Record<RotationId, RotationLook>
  materials: Record<RotationId, Material[]>
  debriefs: Record<PatientId, DebriefContent>
  certificate: CertificateSetup
  caseOf: Record<PatientId, string>
}

export function toRotationFile(s: Source, id: RotationId, extra: { diagnosisOf: (pid: PatientId) => string | undefined; hasKey: (pid: PatientId) => boolean }): RotationFile {
  const r = s.rotations.find((x) => x.id === id)
  if (!r) throw new Error(`No rotation "${id}"`)
  const one = (pid: PatientId, slot: string): FilePatient | null => {
    const p = s.patients[pid]
    if (!pid || !p) return null
    const d = s.debriefs[pid]
    return {
      id: p.id, name: p.name, age: p.age, sex: p.sex, presentation: p.presentation, complaint: p.complaint, setting: p.setting, inpatient: p.inpatient, portrait: p.portrait,
      caseId: s.caseOf[pid] ?? null,
      debrief: d ? (({ breakdown: _legacy, ...rest }) => rest)(d) : null,
      readOnly: { slot, diagnosis: extra.diagnosisOf(pid) ?? null, onFirstShift: s.firstShift.includes(pid), answerKey: extra.hasKey(pid) ? 'from the case' : 'sample' },
    }
  }
  return {
    format: FORMAT, version: FORMAT_VERSION,
    about: `Everything about the ${r.name} rotation in OnCall. Upload it on Admin → Rotations; it goes live at once. "readOnly" is ignored on upload. Format: docs/current/09_Content_Model_and_Authoring.md §2a.`,
    rotation: { id: r.id, name: r.name, blurb: r.blurb, objectives: [...r.objectives], live: r.live !== false, target: r.target ?? DEFAULT_TARGET,
      phases: Object.fromEntries(PHASES.map((ph) => [ph, phaseSetup(r, ph)])) as Record<Phase, PhaseSetup> },
    look: { ...(s.looks[id] ?? { image: null }) },
    certificateTitle: s.certificate.titles[id] ?? '',
    reading: structuredClone(s.materials[id]?.length ? s.materials[id] : genericMaterials(r)),
    patients: Array.from({ length: 6 }, (_, i) => one(r.patients[i] ?? '', SLOT_NAMES[i])),
    pool: r.pool.map((pid) => one(pid, 'Shift pool')).filter((x): x is FilePatient => !!x),
  }
}

export const fileName = (id: RotationId) => `${id}.json`
export const stringify = (f: RotationFile) => JSON.stringify(f, null, 2) + '\n'

/* ---------- Upload: check, then apply ---------- */

export interface Checked { file: RotationFile | null; errors: string[]; warnings: string[]; isNew: boolean }

const isStr = (v: unknown): v is string => typeof v === 'string'
const isStrOrNull = (v: unknown) => v === null || typeof v === 'string'

/** Reads an uploaded file and checks its shape against the current content. Nothing changes here. */
export function checkRotationFile(text: string, s: Source): Checked {
  const errors: string[] = [], warnings: string[] = []
  let f: RotationFile
  try { f = JSON.parse(text) } catch (e) { return { file: null, errors: [`This isn’t valid JSON: ${(e as Error).message}`], warnings, isNew: false } }
  if (!f || typeof f !== 'object' || f.format !== FORMAT) return { file: null, errors: ['This isn’t a rotation file (its "format" should be "oncall-rotation").'], warnings, isNew: false }
  // Files saved before 13 Nov have a sign-off patient and pass mark. There's no sign-off any more (the certificate puts
  // a learner on call), so that patient joins the pool and the pass mark is ignored.
  const old = f as RotationFile & { signoff?: FilePatient | null; rotation?: { signoffPass?: number } }
  if (old.signoff) {
    warnings.push(`${old.signoff.name || old.signoff.id} was this file’s sign-off patient. There’s no sign-off patient any more, so they join the shift pool.`)
    if (Array.isArray(f.pool) && !f.pool.some((p) => p?.id === old.signoff!.id)) f.pool.push({ ...old.signoff, presentation: null })
  }
  delete old.signoff
  if (old.rotation && 'signoffPass' in old.rotation) { warnings.push('This file has a sign-off pass mark. There’s no sign-off any more, so it’s ignored.'); delete old.rotation.signoffPass }
  if (f.version !== FORMAT_VERSION) errors.push(`This file is version ${f.version}; the Admin reads version ${FORMAT_VERSION}.`)
  const r = f.rotation
  if (!r || !isStr(r.id) || !ID.test(r.id)) errors.push('"rotation.id" must be lowercase letters, numbers and hyphens, like "gastro".')
  if (!r || !isStr(r.name) || !r.name.trim()) errors.push('"rotation.name" is missing.')
  if (r && !isStr(r.blurb)) errors.push('"rotation.blurb" must be text.')
  if (r && (!Array.isArray(r.objectives) || !r.objectives.every(isStr))) errors.push('"rotation.objectives" must be a list of text.')
  if (r && r.live != null && typeof r.live !== 'boolean') errors.push('"rotation.live" must be true or false.')
  if (r && r.target != null && (!Number.isInteger(r.target) || r.target < 1 || r.target > 100)) errors.push('"rotation.target" must be a whole number from 1 to 100.')
  if (r && r.phases != null) {
    if (typeof r.phases !== 'object') errors.push('"rotation.phases" must be Baseline, Guided, Supervised and Independent, each with "tries" and "debrief".')
    else for (const [k, v] of Object.entries(r.phases)) {
      if (!PHASES.includes(k as Phase)) { errors.push(`"rotation.phases.${k}" isn’t a phase. The phases are ${PHASES.join(', ')}.`); continue }
      if (!v || !Number.isInteger(v.tries) || v.tries < 1 || v.tries > 5) errors.push(`"rotation.phases.${k}.tries" must be a whole number from 1 to 5.`)
      if (!v || typeof v.debrief !== 'boolean') errors.push(`"rotation.phases.${k}.debrief" must be true or false.`)
    }
  }
  const isNew = !!r && !s.rotations.some((x) => x.id === r.id)
  if (isNew) warnings.push(`There’s no rotation “${r.id}” yet, so this creates one.`)

  if (!f.look || !isStrOrNull(f.look.image)) errors.push('"look.image" must be a path or null.')
  else for (const k of ['accent', 'learn', 'ink', 'soft'] as const) if (f.look[k] != null && !HEX.test(String(f.look[k]))) errors.push(`"look.${k}" must be a colour like #0062c4.`)
  if (!isStr(f.certificateTitle)) errors.push('"certificateTitle" must be text ("" uses the rotation’s name).')
  if (f.reading != null) {
    if (!Array.isArray(f.reading)) errors.push('"reading" must be a list.')
    else f.reading.forEach((m, i) => {
      if (!m || !KINDS.includes(m.kind)) errors.push(`Reading item ${i + 1}: "kind" must be one of ${KINDS.join(', ')}.`)
      if (!m || !isStr(m.title)) errors.push(`Reading item ${i + 1}: "title" is missing.`)
      if (m && !isStr(m.note)) errors.push(`Reading item ${i + 1}: "note" must be text ("" if none).`)
    })
  }

  if (!Array.isArray(f.patients) || f.patients.length !== 6) errors.push('"patients" must list exactly 6 (null for an empty slot).')
  if (!Array.isArray(f.pool)) errors.push('"pool" must be a list (it can be empty).')
  const all = [...(Array.isArray(f.patients) ? f.patients : []), ...(Array.isArray(f.pool) ? f.pool : [])].filter((p): p is FilePatient => !!p)
  const seen = new Set<string>()
  for (const p of all) {
    const who = isStr(p.name) && p.name ? p.name : isStr(p.id) ? p.id : 'A patient'
    if (!isStr(p.id) || !ID.test(p.id)) { errors.push(`${who}: "id" must be lowercase letters, numbers and hyphens.`); continue }
    if (seen.has(p.id)) errors.push(`${who} (${p.id}) is in the file twice.`)
    seen.add(p.id)
    const other = s.patients[p.id]?.rotation
    if (other && r && other !== r.id) errors.push(`${who} (${p.id}) is in ${s.rotations.find((x) => x.id === other)?.name ?? other}. Remove them there first, or give this patient a new id.`)
    if (!isStr(p.name) || !p.name.trim()) errors.push(`${p.id}: "name" is missing.`)
    if (!isStr(p.complaint)) errors.push(`${who}: "complaint" must be text.`)
    if (!isStrOrNull(p.presentation) || !isStrOrNull(p.setting) || !isStrOrNull(p.portrait)) errors.push(`${who}: "presentation", "setting" and "portrait" must be text or null.`)
    if (typeof p.inpatient !== 'boolean') errors.push(`${who}: "inpatient" must be true or false.`)
    if (!isStrOrNull(p.caseId ?? null)) errors.push(`${who}: "caseId" must be text or null.`)
    if (p.debrief != null) {
      const d = p.debrief
      if (!isStr(d.happened) || !Array.isArray(d.worked) || !Array.isArray(d.didnt) || !Array.isArray(d.better) || !Array.isArray(d.reading)) errors.push(`${who}: "debrief" needs happened, worked, didnt, better and reading (or null for the generic debrief).`)
    }
    if (!s.patients[p.id]) warnings.push(`${who} is new.`)
  }
  if (r && !errors.length) {
    const was = s.rotations.find((x) => x.id === r.id)
    const gone = was ? [...was.patients, ...was.pool].filter((id) => id && !seen.has(id)) : []
    if (gone.length) warnings.push(`Not in the file, so removed from the rotation: ${gone.map((id) => s.patients[id]?.name ?? id).join(', ')}.`)
  }
  return { file: errors.length ? null : f, errors, warnings, isNew }
}

/** Applies a checked file to a copy of the content (it goes live at once). */
export function applyRotationFile(c: Source & { meta?: { rotations: Record<RotationId, unknown> } }, f: RotationFile) {
  const id = f.rotation.id
  let r = c.rotations.find((x) => x.id === id)
  if (!r) { r = { id, name: '', blurb: '', objectives: [], patients: [], pool: [], presentations: [] }; c.rotations.push(r) }
  const keep = new Set([...f.patients, ...f.pool].filter((p): p is FilePatient => !!p).map((p) => p.id))
  for (const old of [...r.patients, ...r.pool]) {
    if (!old || keep.has(old)) continue
    delete c.patients[old]; delete c.caseOf[old]; delete c.debriefs[old]
    c.firstShift = c.firstShift.filter((x) => x !== old)
  }
  const put = (p: FilePatient | null, role: Patient['role']) => {
    if (!p) return ''
    c.patients[p.id] = { id: p.id, name: p.name.trim(), age: p.age, sex: p.sex, rotation: id, role, presentation: p.presentation, complaint: p.complaint, portrait: p.portrait, setting: p.setting, inpatient: p.inpatient }
    if (p.caseId) c.caseOf[p.id] = p.caseId
    else delete c.caseOf[p.id]
    if (p.debrief) c.debriefs[p.id] = { ...structuredClone(p.debrief), breakdown: [] }
    else delete c.debriefs[p.id]
    return p.id
  }
  r.name = f.rotation.name.trim()
  r.blurb = f.rotation.blurb
  r.objectives = [...f.rotation.objectives]
  // Older files have none of these: the rotation stays on the site, at the default target.
  if (f.rotation.live === false) r.live = false
  else delete r.live
  if (f.rotation.target != null && f.rotation.target !== DEFAULT_TARGET) r.target = f.rotation.target
  else delete r.target
  // Only phases that differ from the defaults are kept, so the rest follow any change to the defaults.
  const phases: Partial<Record<Phase, PhaseSetup>> = {}
  for (const ph of PHASES) {
    const v = f.rotation.phases?.[ph], d = PHASE_DEFAULTS[ph]
    if (v && (v.tries !== d.tries || v.debrief !== d.debrief)) phases[ph] = { tries: v.tries, debrief: v.debrief }
  }
  if (Object.keys(phases).length) r.phases = phases
  else delete r.phases
  r.patients = f.patients.map((p) => put(p, 'rotation'))
  r.pool = f.pool.map((p) => put(p, 'pool'))
  r.presentations = r.patients.map((pid) => c.patients[pid]?.presentation ?? '')
  // A first-shift patient who isn't a pool patient any more drops off the first shift (rule 16 then asks for a new one).
  c.firstShift = c.firstShift.filter((x) => c.patients[x]?.role === 'pool')
  c.looks[id] = { ...f.look }
  // The generic titles, unchanged, stay generic (so they follow any change to the generic list).
  const generic = JSON.stringify(genericMaterials(r))
  if (f.reading?.length && JSON.stringify(f.reading) !== generic) c.materials[id] = structuredClone(f.reading)
  else delete c.materials[id]
  if (f.certificateTitle.trim()) c.certificate.titles[id] = f.certificateTitle.trim()
  else delete c.certificate.titles[id]
}
