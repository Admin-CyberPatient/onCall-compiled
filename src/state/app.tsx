// App state: the learner, the current route and per-page view state. React context only, no library.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Attempt, Learner, PatientId, Route, Scores } from '../types'
import { bandScores, type Band } from '../data/bands'
import { COMPETENCIES, PATIENTS, best, overall, phaseIds, phaseOf, rotation, rotationScores, statusOf, targetFor } from '../data/catalog'
import { DEBRIEF_ONLY, DEBRIEF_PATIENTS } from './prototypeFlags'

export type View = Record<string, unknown>
/** The score band picked in the simulation (prototype only; data/bands.ts). */
export type Quality = Band

interface Ctx {
  learner: Learner
  route: Route
  view: View
  go: (page: string, id?: string) => void
  setView: (patch: View) => void
  setLearner: (fn: (l: Learner) => Learner) => void
  /** Try to start or resume a patient. Handles the one-paused-patient warning and the plan lock. */
  start: (id: PatientId, force?: boolean) => void
  finish: (id: PatientId, q: Quality) => void
  pause: (id: PatientId, where: string) => void
  load: (l: Learner, r: Route, v?: View) => void
}

const AppCtx = createContext<Ctx | null>(null)
export const useApp = () => {
  const c = useContext(AppCtx)
  if (!c) throw new Error('useApp outside provider')
  return c
}
/** Read and write one key of view state, like useState but resettable from the demo bar. */
export function useView<T>(key: string, fallback: T): [T, (v: T) => void] {
  const { view, setView } = useApp()
  const val = (view[key] as T | undefined) ?? fallback
  return [val, (v: T) => setView({ [key]: v })]
}

export const parseHash = (h: string): Route => {
  const s = h.replace(/^#/, '')
  if (!s) return { page: 'home' }
  const m = s.match(/^(patient|visit|debrief|report|library)-(.+)$/)
  // A visit with a simulation keeps its page after a slash (#visit-daniel-carter/history-1); the route is the visit.
  if (m) return { page: m[1], id: m[1] === 'visit' ? m[2].split('/')[0] : m[2] }
  return { page: s }
}
export const toHash = (r: Route) => '#' + r.page + (r.id ? '-' + r.id : '')

// 13 Nov: scores come from the band picked in the simulation, modelled on CyberPatient's real reports (data/bands.ts).
const makeScores = (id: PatientId, q: Quality, attemptNo: number): Scores => bandScores(id, q, attemptNo)

/** Pages a patient can be opened from, for the patient page's back crumb. */
export const FROM_PAGES = ['home', 'rotations', 'oncall', 'report', 'progress', 'library']

export function AppProvider({ initial, children }: { initial: { learner: Learner; route: Route; view?: View }; children: ReactNode }) {
  const [learner, setL] = useState<Learner>(initial.learner)
  const [route, setRoute] = useState<Route>(() => (location.hash ? parseHash(location.hash) : initial.route))
  const [view, setV] = useState<View>(initial.view ?? {})
  const lRef = useRef(learner)
  lRef.current = learner
  const keepView = useRef(false)
  const routeRef = useRef(route)
  routeRef.current = route

  useEffect(() => {
    const on = () => {
      const next = parseHash(location.hash)
      // The debrief-only build: any address outside a debrief goes straight back to the one showing.
      if (DEBRIEF_ONLY && (next.page !== 'debrief' || !DEBRIEF_PATIENTS.includes(next.id ?? ''))) {
        history.replaceState(null, '', toHash(routeRef.current))
        return
      }
      // 10 Nov, Samyak: "if I came from the dashboard the breadcrumbs take me back to the dashboard; from rotations, to
      // rotations". Remember the page a patient (or its debrief) was opened from; moving between a patient, its visit and
      // its debrief keeps it. Read by backCrumb() in Frame.
      const prev = routeRef.current
      const from = (next.page === 'patient' || next.page === 'debrief') && FROM_PAGES.includes(prev.page) ? { from: { page: prev.page, id: prev.id } } : {}
      setRoute(next)
      if (keepView.current) { keepView.current = false; setV((v) => ({ ...v, ...from })) }
      else setV((v) => ({ ...v, ...from, modal: null, panel: null, tour: null, chat: false }))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const go = useCallback((page: string, id?: string) => {
    if (DEBRIEF_ONLY && (page !== 'debrief' || !DEBRIEF_PATIENTS.includes(id ?? ''))) return
    const h = toHash({ page, id })
    if (location.hash === h) { setV((v) => ({ ...v, modal: null })); window.scrollTo({ top: 0 }); return }
    location.hash = h
  }, [])
  // The debrief-only build: no pop-ups, side panels, tours or chat open over the debrief.
  const setView = useCallback((patch: View) => {
    const p = DEBRIEF_ONLY ? Object.fromEntries(Object.entries(patch).filter(([k, x]) => !['modal', 'panel', 'tour', 'chat'].includes(k) || !x)) : patch
    setV((v) => ({ ...v, ...p }))
  }, [])
  const setLearner = useCallback((fn: (l: Learner) => Learner) => setL(fn), [])

  const start = useCallback((id: PatientId, force?: boolean) => {
    const l = lRef.current
    const st = statusOf(l, id)
    if (st === 'premium') { setView({ modal: 'upgrade:supervised' }); return }
    if (st === 'locked') return
    if (l.paused && l.paused.id !== id && !force) { setView({ modal: 'paused-warning:' + id }); return }
    if (force && l.paused && l.paused.id !== id) setL((x) => ({ ...x, paused: null }))
    if (l.paused?.id === id) { setView({ modal: null, catchup: true }) } else setView({ modal: null, catchup: false })
    go('visit', id)
  }, [go, setView])

  const pause = useCallback((id: PatientId, where: string) => {
    setL((l) => ({ ...l, paused: { id, where, thought: 'Thinking about inflammatory bowel disease.' } }))
    go('home')
  }, [go])

  const finish = useCallback((id: PatientId, q: Quality) => {
    const l = lRef.current
    const p = PATIENTS[id]
    const prev = l.attempts[id] ?? []
    const prevBest = best(prev)
    const scores = makeScores(id, q, prev.length)
    let milestone: string | null = null
    const next: Learner = { ...l, attempts: { ...l.attempts }, days: [...l.days] }
    const att: Attempt = { date: '2026-11-08', scores, band: q }
    next.attempts[id] = [...prev, att]
    if (l.paused?.id === id) next.paused = null
    next.weekVisits = l.weekVisits + 1
    next.backAfterBreak = false
    const ti = next.days.findIndex((d) => d === 'today' || d === 'today-visit')
    if (ti >= 0) next.days[ti] = 'today-visit'
    if (p.role === 'pool') {
      next.shift = { ...l.shift, patients: l.shift.patients.map((s) => (s.id === id ? { ...s, seen: overall(scores) } : s)) }
    }
    if (p.role === 'rotation') {
      const r = rotation(p.rotation)
      const i = r.patients.indexOf(id)
      const ph = phaseOf(i)
      const phaseDone = phaseIds(r, ph).every((x) => next.attempts[x]?.length)
      const allDone = r.patients.every((x) => next.attempts[x]?.length)
      const below = rotationScores(next, r).some((c) => c.score != null && c.score < targetFor(r.id))
      if (allDone && !below && !l.certificates.includes(r.id)) {
        // 13 Nov: the certificate puts the learner on call for this rotation (no sign-off patient).
        // 16 Nov (Samyak: "make those changes as you see fit"): a replay that lifts every skill to the target earns it
        // too, since the best visit is the one that counts.
        milestone = 'cert'
        next.certificates = [...l.certificates, r.id]
      } else if (!prev.length) {
        // Phase and "below target" milestones only on a patient's first visit.
        if (allDone) milestone = below ? 'below' : null
        // 3 Dec: free covers Baseline and Guided, so the Premium ask comes when Guided (patient 2) is finished.
        else if (phaseDone) milestone = ph === 'Guided' && l.plan === 'free' ? 'free-guided' : 'phase'
      }
    }
    setL(next)
    keepView.current = true
    setView({ lastVisit: { id, prevBest: prevBest ? overall(prevBest.scores) : null, now: overall(scores), replay: prev.length > 0, before: prevBest?.scores ?? null }, milestone, dbSkill: 'all', dbVisit: null })
    go('debrief', id)
  }, [go, setView])

  const load = useCallback((l: Learner, r: Route, v?: View) => {
    setL(l)
    setV(v ?? {})
    const h = toHash(r)
    if (location.hash !== h) { keepView.current = true; location.hash = h }
    else setRoute(r)
  }, [])

  const value = useMemo(() => ({ learner, route, view, go, setView, setLearner, start, finish, pause, load }), [learner, route, view, go, setView, setLearner, start, finish, pause, load])
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export const competencyName = (i: number) => COMPETENCIES[i].name
