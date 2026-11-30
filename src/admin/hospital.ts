// The OnCall hospital: every place a patient can be seen. Shift cards and rotation patients' pages show one as the setting.
// Places, never clues (rule 20): no rotation, body system or specialty ward. Each starts with Emergency, Ward or Clinic,
// which the learner site reads to order a shift (Emergency first). Assigned by the case: see 09 §3, rule 20.

import type { Patient } from '../types'

export interface Area { name: string; use: string; places: string[] }

const range = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i + 1))
const WARDS = ['2A', '2B', '3A', '3B', '4A', '4B', '5A', '5B']

export const HOSPITAL: Area[] = [
  { name: 'Emergency · Resus', use: 'Life-threatening: needs the whole team now (heart attack, flash pulmonary oedema, major trauma).', places: range(3, (i) => `Emergency, Resus ${i}`) },
  { name: 'Emergency · Bays', use: 'Acute and unwell: on a trolley with monitoring (bleeding, sepsis, severe breathlessness, the acute abdomen).', places: range(12, (i) => `Emergency, Bay ${i}`) },
  { name: 'Emergency · Minors', use: 'Urgent but walking: injuries, eye injuries, pain that needs ruling out.', places: range(6, (i) => `Emergency, Minors ${i}`) },
  { name: 'Wards', use: 'Admitted patients, in a bed. Ward names are letters and numbers only, never a specialty.', places: WARDS.flatMap((w) => range(24, (b) => `Ward ${w}, Bed ${b}`)) },
  { name: 'Ward side rooms', use: 'Admitted and infectious, or at risk of infection.', places: WARDS.flatMap((w) => range(2, (i) => `Ward ${w}, Side room ${i}`)) },
  { name: 'Clinic rooms', use: 'Outpatients: referrals, follow-ups, routine checks.', places: range(8, (i) => `Clinic room ${i}`) },
  { name: 'Clinic side room', use: 'Outpatients who are infectious (a child with chickenpox).', places: ['Clinic, Side room 1'] },
]

/** Every place, for the setting picker. */
export const HOSPITAL_PLACES = HOSPITAL.flatMap((a) => a.places)

const ACUTE = /(sudden|can.?t breathe|cannot breathe|short of breath|severe|worse|worst|bleed|blood|collaps|faint|passed out|chest pain|unbearable|fell|accident|seizure|fit\b|unconscious|high fever|crushing|can.?t move)/i
const hash = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)

/** A starting suggestion from the case for an author to accept or change: inpatients on a ward, acute words to Emergency, the rest to clinic. */
export function suggestSetting(p: Patient) {
  const h = hash(p.id)
  if (p.inpatient) return `Ward ${WARDS[h % WARDS.length]}, Bed ${1 + (h % 24)}`
  if (ACUTE.test(p.complaint)) return `Emergency, Bay ${1 + (h % 12)}`
  return `Clinic room ${1 + (h % 8)}`
}
