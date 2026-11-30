// Donna Williams's debrief as a stand-in for every patient (13 Nov, Samyak: "can you make sure that the feedback you
// made for donna williams also shows up for all patients? i dont want to have to specifically go to donna willias
// everytime"; he chose the stand-in over building each patient's own). Prototype only: the medical content stays
// Donna's SBP case; only her name, age and pronouns change to the patient's. Production builds each patient's debrief
// from that patient's own case key (11_Backend_Handoff).
import type { Patient } from '../types'

export const STAND_IN = 'donna-williams'
export const isStandIn = (id: string) => id !== STAND_IN

// Words after which "her" is the object ("him"), not the possessive ("his").
const OBJECT_AFTER = /^(?:[.,;:!?)”’"]|$|to\b|and\b|or\b|a\b|an\b|the\b|in\b|on\b|about\b|with\b|for\b|if\b|what\b|how\b|whether\b|when\b|why\b|back\b|plainly\b|again\b|up\b|out\b|home\b|before\b|after\b|until\b|that\b|this\b|so\b|as\b|at\b|from\b|into\b|towards\b|toward\b|by\b|tell\b|untreated\b|stay\b|rest\b|go\b|know\b|feel\b|come\b|eat\b|talk\b|explain\b|finish\b|speak\b)/i

function swapPronouns(s: string): string {
  const keep = (w: string, m: string) => (w[0] === w[0].toUpperCase() ? m.charAt(0).toUpperCase() + m.slice(1) : m)
  return s
    .replace(/\bherself\b/gi, (w) => keep(w, 'himself'))
    .replace(/\bhers\b/gi, (w) => keep(w, 'his'))
    .replace(/\bshe’s\b/gi, (w) => keep(w, 'he’s'))
    .replace(/\bshe\b/gi, (w) => keep(w, 'he'))
    .replace(/\bher\b(\s*)(\S*)/gi, (m: string, sp: string, next: string) =>
      keep(m.slice(0, 3), OBJECT_AFTER.test(next) ? 'him' : 'his') + sp + next)
    .replace(/\bwoman\b/gi, (w) => keep(w, 'man'))
}

/** The same object with Donna's name, age and (for a male patient) pronouns swapped for the patient's. */
export function asPatient<T>(value: T, p: Patient): T {
  if (p.id === STAND_IN) return value
  const first = p.name.split(' ')[0]
  const male = /^m/i.test(p.sex)
  const fix = (s: string) => {
    let t = s.replace(/Donna Williams/g, p.name).replace(/\bDonna\b/g, first).replace(/I am 41 years old/g, `I am ${p.age} years old`)
    if (male) t = swapPronouns(t)
    return t
  }
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return fix(v)
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'patient' ? p.id : walk(x)]))
    return v
  }
  return walk(value) as T
}
