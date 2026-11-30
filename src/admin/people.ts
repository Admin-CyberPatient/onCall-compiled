// Learners, cohorts and the CyberPatient team (build step 8). Account records, not content:
// changes apply at once (no Draft → Review → Publish) and only the Admin role can make them.
// Prototype: illustrative records in browser storage, no server. Production: the account service
// (11_Backend_Handoff.md §3, §4, §18). The demo learner's plan is read by main.tsx on load.
import { useCallback, useEffect, useState } from 'react'
import type { PlanTier, RotationId } from '../types'
import type { Role } from './store'

export const PEOPLE_KEY = 'oncall-admin-people-v1'

export interface LearnerRec {
  id: string; name: string; email: string; career: string; plan: PlanTier; cohort: string | null
  joined: string; lastVisit: string | null
  /** The rotation they're working through, if any. */
  current: RotationId | null
  /** Patients completed per rotation (0–6). */
  progress: Record<RotationId, number>
  /** Rotations they've earned a certificate in, which puts them on call for it (13 Nov). */
  certificates: RotationId[]
  /** The learner the prototype's learner site shows. */
  demo?: boolean
}
export interface Cohort { id: string; institution: string; name: string; rotations: RotationId[]; seats: number; invite: string }
export interface TeamMember { id: string; name: string; email: string; role: Role }
export interface Activity { at: string; by: string; text: string }
export interface People { learners: LearnerRec[]; cohorts: Cohort[]; team: TeamMember[]; activity: Activity[] }

export const PLAN_LABEL: Record<PlanTier, string> = { free: 'Free', trial: 'Trial', premium: 'Premium', institution: 'Institution' }

// Illustrative only: fictional institutions and learners.
const COHORTS: Cohort[] = [
  { id: 'northfield-y3', institution: 'Northfield University', name: 'Medicine, year 3 (2026–27)', rotations: ['gastro', 'resp', 'cardio', 'msk', 'neuro', 'surgery'], seats: 40, invite: 'NF-Y3-7K2Q' },
  { id: 'northfield-y4', institution: 'Northfield University', name: 'Medicine, year 4 (2026–27)', rotations: ['peds', 'obgyn', 'uro', 'eyes', 'derm', 'endo'], seats: 35, invite: 'NF-Y4-3M8D' },
  { id: 'lakeshore-bn', institution: 'Lakeshore College of Nursing', name: 'BScN, year 2', rotations: ['resp', 'cardio', 'gastro'], seats: 60, invite: 'LS-BN2-9P4T' },
  { id: 'harbour-pgy1', institution: 'Harbour General Hospital', name: 'Residents, PGY-1', rotations: [], seats: 12, invite: 'HG-PGY1-5R1W' },
]

type Seed = [name: string, career: string, plan: PlanTier, cohort: string | null, current: RotationId | null, progress: Record<string, number>, certificates: RotationId[], joined: string, last: string | null]
const SEEDS: Seed[] = [
  ['Priya Raman', 'Medical student', 'premium', null, 'gastro', { resp: 6, gastro: 2 }, ['resp'], '2026-09-12', '2026-11-08'],
  ['Tomás Ferreira', 'Medical student', 'institution', 'northfield-y3', 'cardio', { gastro: 6, resp: 6, cardio: 3 }, ['gastro', 'resp'], '2026-09-02', '2026-11-09'],
  ['Aiko Tanaka', 'Medical student', 'institution', 'northfield-y3', 'resp', { gastro: 6, resp: 4 }, ['gastro'], '2026-09-02', '2026-11-07'],
  ['Kwame Asante', 'Medical student', 'institution', 'northfield-y3', 'gastro', { gastro: 5 }, [], '2026-09-03', '2026-11-06'],
  ['Hannah Novak', 'Medical student', 'institution', 'northfield-y3', 'gastro', { gastro: 1 }, [], '2026-09-04', '2026-10-21'],
  ['Omar Haddad', 'Medical student', 'institution', 'northfield-y4', 'peds', { peds: 6, obgyn: 2 }, ['peds'], '2026-09-01', '2026-11-08'],
  ['Lucía Romero', 'Medical student', 'institution', 'northfield-y4', 'peds', { peds: 3 }, [], '2026-09-01', '2026-11-05'],
  ['Grace Mensah', 'Nursing student', 'institution', 'lakeshore-bn', 'resp', { resp: 5 }, [], '2026-09-08', '2026-11-09'],
  ['Ethan Clarke', 'Nursing student', 'institution', 'lakeshore-bn', 'resp', { resp: 2 }, [], '2026-09-08', '2026-11-02'],
  ['Mei Lin', 'Nursing student', 'institution', 'lakeshore-bn', 'cardio', { resp: 6, cardio: 1 }, ['resp'], '2026-09-09', '2026-11-08'],
  ['Sofia Rossi', 'Nursing student', 'institution', 'lakeshore-bn', null, {}, [], '2026-11-01', null],
  ['Daniel Okafor', 'Resident or junior doctor', 'premium', null, 'neuro', { cardio: 6, resp: 6, neuro: 4 }, ['cardio', 'resp'], '2026-07-20', '2026-11-09'],
  ['Isabelle Martin', 'International medical graduate', 'premium', null, 'surgery', { gastro: 6, surgery: 2 }, ['gastro'], '2026-08-14', '2026-11-04'],
  ['Ravi Patel', 'Physician assistant student', 'trial', null, 'gastro', { gastro: 3 }, [], '2026-11-01', '2026-11-08'],
  ['Chloe Dubois', 'Pre-med (including high school)', 'free', null, 'gastro', { gastro: 2 }, [], '2026-10-15', '2026-11-03'],
  ['Noah Williams', 'Medical student', 'free', null, 'resp', { resp: 1 }, [], '2026-10-28', '2026-10-30'],
  ['Amara Diallo', 'Practising clinician', 'premium', null, 'cardio', { cardio: 6, resp: 6, gastro: 6 }, ['cardio', 'resp', 'gastro'], '2026-06-03', '2026-11-07'],
  ['Lukas Becker', 'Medical student', 'trial', null, 'cardio', { cardio: 2 }, [], '2026-11-03', '2026-11-06'],
  ['Zara Ahmed', 'Something else', 'free', null, null, {}, [], '2026-11-07', null],
  ['Jonah Levi', 'Medical student', 'premium', null, 'msk', { msk: 4 }, [], '2026-09-30', '2026-11-01'],
]
const slugName = (n: string) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]+/g, '-')

function seed(): People {
  return {
    learners: SEEDS.map(([name, career, plan, cohort, current, progress, certificates, joined, last], i) => ({
      id: slugName(name), name, email: `${slugName(name).replace('-', '.')}@example.com`, career, plan, cohort, current, progress,
      certificates, joined, lastVisit: last, demo: i === 0 || undefined,
    })),
    cohorts: structuredClone(COHORTS),
    team: [
      { id: 'samyak', name: 'Samyak', email: 'samyak@example.com', role: 'author' },
      { id: 'reviewer', name: 'Dr Reviewer', email: 'reviewer@example.com', role: 'reviewer' },
      { id: 'mohib', name: 'Mohib', email: 'mohib@example.com', role: 'admin' },
    ],
    activity: [],
  }
}

export function loadPeople(): People {
  try {
    const raw = localStorage.getItem(PEOPLE_KEY)
    if (raw) return JSON.parse(raw) as People
  } catch { /* storage blocked or corrupt */ }
  return seed()
}

/** Prototype only: what the Admin changed about the demo learner, for the learner site to apply on load. */
export function demoLearnerFromAdmin(): { plan: PlanTier } | null {
  try {
    if (!localStorage.getItem(PEOPLE_KEY)) return null
  } catch { return null }
  const d = loadPeople().learners.find((l) => l.demo)
  return d ? { plan: d.plan } : null
}

const today = () => new Date().toISOString().slice(0, 10)
export const cohortById = (p: People, id: string | null) => (id ? p.cohorts.find((c) => c.id === id) : undefined)

export function usePeople(user: string) {
  const [people, setPeople] = useState<People>(loadPeople)
  useEffect(() => { try { localStorage.setItem(PEOPLE_KEY, JSON.stringify(people)) } catch { /* keep in memory */ } }, [people])

  /** Apply a change and log it (every account change is in the activity list). */
  const change = useCallback((text: string, fn: (p: People) => void | false) => {
    setPeople((prev) => {
      const p = structuredClone(prev)
      if (fn(p) === false) return prev
      p.activity = [{ at: today(), by: user, text }, ...p.activity].slice(0, 50)
      return p
    })
  }, [user])

  const learner = (p: People, id: string) => p.learners.find((l) => l.id === id)

  return {
    people,
    setPlan: (id: string, plan: PlanTier) => change(`${people.learners.find((l) => l.id === id)?.name}: plan changed to ${PLAN_LABEL[plan]}`, (p) => {
      const l = learner(p, id); if (!l || l.plan === plan) return false
      l.plan = plan
      if (plan !== 'institution') l.cohort = null
    }),
    setCohort: (id: string, cohort: string | null) => change(`${people.learners.find((l) => l.id === id)?.name}: ${cohort ? `added to ${cohortById(people, cohort)?.name}` : 'removed from their cohort'}`, (p) => {
      const l = learner(p, id); if (!l || l.cohort === cohort) return false
      l.cohort = cohort
      // A cohort comes with Institution access; leaving one drops back to Free (progress and certificates stay).
      l.plan = cohort ? 'institution' : 'free'
    }),
    resetRotation: (id: string, rot: RotationId, rotName: string) => change(`${people.learners.find((l) => l.id === id)?.name}: ${rotName} reset`, (p) => {
      const l = learner(p, id); if (!l) return false
      delete l.progress[rot]
      // A reset clears the attempts, not what they've earned: certificates stay (assumption, A15).
    }),
    saveCohort: (c: Cohort) => change(`Cohort ${c.name} saved`, (p) => {
      const i = p.cohorts.findIndex((x) => x.id === c.id)
      if (i >= 0) p.cohorts[i] = c; else p.cohorts.push(c)
    }),
    removeCohort: (id: string) => change(`Cohort ${cohortById(people, id)?.name} removed`, (p) => {
      if (p.learners.some((l) => l.cohort === id)) return false
      p.cohorts = p.cohorts.filter((c) => c.id !== id)
    }),
    addMember: (m: Omit<TeamMember, 'id'>) => change(`${m.name} added to the team`, (p) => {
      p.team.push({ ...m, id: slugName(m.name) + '-' + Date.now().toString(36) })
    }),
    setMemberRole: (id: string, role: Role) => change(`${people.team.find((m) => m.id === id)?.name}: role changed to ${role}`, (p) => {
      const m = p.team.find((x) => x.id === id); if (!m || m.role === role) return false
      if (m.role === 'admin' && role !== 'admin' && p.team.filter((x) => x.role === 'admin').length === 1) return false
      m.role = role
    }),
    removeMember: (id: string) => change(`${people.team.find((m) => m.id === id)?.name} removed from the team`, (p) => {
      const m = p.team.find((x) => x.id === id); if (!m) return false
      if (m.role === 'admin' && p.team.filter((x) => x.role === 'admin').length === 1) return false
      p.team = p.team.filter((x) => x.id !== id)
    }),
    resetPeople: () => setPeople(seed()),
  }
}
export type PeopleApi = ReturnType<typeof usePeople>
