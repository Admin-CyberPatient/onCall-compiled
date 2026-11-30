// The rotation files for content/rotations/, made from today's content in code (cases.json, content.ts, rotationLook.ts,
// the roster). Run by scripts/export-rotations.mjs (`npm run rotations:export`). Not used by the app itself.
import { SEED } from '../data/catalog'
import { DEFAULT_CERTIFICATE, WRITTEN_DEBRIEFS } from '../data/content'
import { ROTATION_LOOK } from '../data/rotationLook'
import { BREAKDOWNS } from '../data/breakdowns'
import type { Patient, PatientId } from '../types'
import rosterRaw from './roster.json'
import { fileName, stringify, toRotationFile, type Source } from './rotationFile'

const roster = rosterRaw as { cases: { caseId: string; diagnosis: string }[]; links: Record<PatientId, string> }
const dx = new Map(roster.cases.map((c) => [c.caseId, c.diagnosis]))

export function rotationFilesFromCode(): Record<string, string> {
  const s: Source = {
    rotations: SEED.rotations,
    patients: SEED.patients as Record<PatientId, Patient>,
    firstShift: SEED.firstShift,
    looks: ROTATION_LOOK,
    materials: {},
    debriefs: WRITTEN_DEBRIEFS,
    certificate: DEFAULT_CERTIFICATE,
    caseOf: roster.links,
  }
  const extra = { diagnosisOf: (pid: PatientId) => dx.get(roster.links[pid] ?? '') || undefined, hasKey: (pid: PatientId) => BREAKDOWNS[pid]?.source === 'case' }
  return Object.fromEntries(s.rotations.map((r) => [fileName(r.id), stringify(toRotationFile(s, r.id, extra))]))
}
