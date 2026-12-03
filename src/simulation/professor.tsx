// The professor inside the simulation (25 Nov, Samyak; plan in 16 §9). One person, four kinds of help:
//   1. The first patient's tour (the Baseline patient): it plays by itself (Samyak, 25 Nov: "You don't need to click next,
//      next, next. The professor will take you to different things and talk about what you do there"), then goes away.
//      Each new kind of page gets its own short tour the first time it opens. It can be paused, not skipped.
// He always speaks in the first person and names the patient; never "he" or "she" (Samyak, 25 Nov).
//   2. Medical help (the Guided patient, first attempt): he's with you for the whole visit, in a slim strip beside the step
//      names (ProfCoach). He says what each step is for, helps you think when you ask, and checks in when you've been
//      still a while. Never the answer. (A movable call like the debrief's was tried on 25 Nov and dropped: too big.)
//   3. Technical help, always: How OnCall works, in his menu.
//   4. The tries rule, always: "Not quite" with the tries left; out of tries, he says you got it wrong, you'll talk
//      about it in your feedback, and the visit moves on.
// Narrative (Samyak: "He's watching you from the sidelines most of the time, but sometimes he's there with you"):
// he always sits small in the top bar's corner; in the Guided patient he's also beside the step you're on.
// The line between the two kinds of help (Samyak: "the line is very blurry"): medical help is only ever in the strip;
// technical help is only ever under his name in the top bar, headed How OnCall works.
// Faces: one tentative portrait (the debrief's, app-v2); the five state images come later (01 §2).
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons'
import avatar from './assets/professor-avatar.webp'
import deskPhoto from './assets/professor-desk.webp'
import { ROTATION, lecture, useLecture } from './lectureStore'
import { PATIENT, podOf, type Section, type Step } from './data'
import { openChart, useChartBtn } from './chartBtn'
import { expected, isRight, modeFor, useSim, type HistoryMode } from './state'
import { PROF_CLIPS } from './profClips'
import { LECTURE_CLIPS } from './lectureClips'
import { ReportFlag, reportMissing } from './report'
import { PHASES, deeperLine, setupFor, triesFor, howTos, introLine, missHint, thinkLine, type HowTo, type Phase } from './profHelp'
import { coachTurn, freshHist, type Turn } from './histCoach'
const LIVE_TIPS = false // v87: the history-taking nudges are off (see historyTurn)
import { briefFor, notesFor, type Notes } from './profBrief'
import { foundationFor, foundationsOn, playsHere, type Foundation } from './foundations'

export const PROF_NAME = 'Professor Bailey'
const FIRST = PATIENT.name.split(' ')[0]

/* ---------- One small store, shared by the shell, the steps and the professor ---------- */
/** own: he volunteers it (Quiet hides it) · rule: the tries rule (always) · tip: the first patient's how-to (always).
 *  carry: said as a step ends, so it's still there when the next step opens. */
export type Line = { n: number; text: string; pre?: string; hint?: string; kind: 'own' | 'rule' | 'tip'; step?: string; carry?: boolean; show?: string[]; think?: boolean
  /** A short nudge after a slip (histCoach.ts): it goes back to his resting line after a while. */
  nudge?: boolean
  /** 1 Dec: the briefing this page is covered in, with its button (pointerLine). */
  brief?: { n: number; go: string } }

const savedPhase = (): Phase => { try { const v = localStorage.getItem('sim-phase') as Phase; return PHASES.some((p) => p.id === v) ? v : 'guided' } catch { return 'guided' } }
const st = {
  phase: savedPhase(),
  quiet: false,
  line: null as Line | null,
  open: false,
  greeted: false,
  toured: false,
  entered: '',
  seen: new Set<Step['kind']>(),
  tour: null as TourStop[] | null,
  tourN: 0,
  /** The tour is a Show me: one stop, closed with Got it or a click anywhere. */
  tourShow: false,
  missed: new Set<Section>(),
  scored: new Set<Section>(),
  /** AI history taking, the Guided patient: what he's seen so far (histCoach.ts). */
  hist: freshHist(),
  /** His briefing for the step you're on (the Guided patient, patient 2): a few lines said one at a time before you start
   *  (profBrief.ts). briefAt is the line he's on; past the end, the briefing is over. */
  brief: [] as string[],
  /** Which section of his notes each line is about (-1 the lead, -2 none: hello, a line carried over). */
  briefSec: [] as number[],
  /** His notes are open (v54): before you start, while he talks you through them; then whenever you open them. */
  notes: false,
  briefAt: 0,
  briefStep: '',
  briefN: 0,
  /** v63: his opening pop-up when you enter the visit (Baseline and Guided). 'base' leads into the tour; 'guided' asks whether to
   *  walk you through the case. Null once answered. */
  intro: null as null | 'base' | 'guided',
  /** Guided: you asked him to walk you through each step (null until you answer). */
  walk: null as boolean | null,
  /** Baseline: you skipped his tour from the opening pop-up; no page tours after that. */
  tourOff: false,
  /** The step you were on when the pop-up opened (so a yes can start that step's walk-through). */
  introStep: null as Step | null,
  /** v63: Finish was pressed with this step's part of the chart still empty (Baseline and Guided). next() moves on. */
  /** 3 Dec (Samyak: "instead of forcing a student to fill out the patient chart… remind them"): a reminder, not a hold.
   *  Move on runs next(); Fill in my chart hides it (hidden), and the step's button checks again. */
  gate: null as null | { stepId: string; tab: string; next: () => void; hidden?: boolean; day?: number },
  /** Don't remind me again for this patient: no more part-by-part reminders this visit (the end-of-visit check still shows). */
  chartQuiet: false,
  /** v82: his pop-up after a Submit that wasn't right (Samyak, 26 Nov: "it should be a pop when you press submit, and
   *  then after you say okay, it goes away"). act runs when it closes. */
  oops: null as null | Oops,
}
export type Oops = { n: number; title: string; text: string; tries?: { used: number; max: number }; btn: string; act: () => void }
let version = 0
/** A line waiting for the next page (carry), and one held until that page's tour ends. */
let pending: Line | null = null
let afterTour: Line | null = null
/** True once the visit was started from the start page this session (not a reload or a jump to a page). */
let fromStart = false
const subs = new Set<() => void>()
const emit = () => { version++; subs.forEach((f) => f()) }
export function useProf() {
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => version)
  return st
}
/** the Guided patient, first attempt: he's beside each step with you (the strip). */
export const withYou = (p: Phase) => p === 'guided'

/** His guide on a step: the briefing that covers it (every step has one, foundations.ts). 1 Dec (Samyak): no step notes
 *  any more ("that is not useful at all… what if in the future we decide to change this from this patient to a
 *  different patient as a guided? Then this guide would not work anymore"); notes stays in the type for ProfSide, which
 *  isn't shown. Every phase but the Baseline patient (the baseline). */
export type Guide = { title: string; f: Foundation; notes?: Notes }
export function guideOf(step: Step, phase: Phase): Guide | null {
  if (!foundationsOn(phase)) return null
  const f = foundationFor(step)
  return f ? { title: f.title, f } : null
}
/** 1 Dec (Samyak: "the professor can say we talked about what to do in this page in this lecture. If you want to read
 *  through that again, you can click here"): on a page that isn't a briefing's own, one line and a button, the first
 *  time that kind of page comes up in the visit. */
const pointed = new Set<string>()
function pointerLine(step: Step): Line | null {
  if (!foundationsOn(st.phase)) return null
  const f = foundationFor(step)
  if (f && playsHere(step)) {
    // Its own page: it opens by itself, unless they said they're confident; then he offers it, once.
    if (st.walk !== false || !withYou(st.phase) || lecture.met(f.n) || pointed.has(`own|${f.n}`)) return null
    pointed.add(`own|${f.n}`)
    return { n: Date.now(), kind: 'own', step: step.id, text: 'I have a short briefing for this page. Want to watch it?', brief: { n: f.n, go: 'Watch it' } }
  }
  const key = `${/^POD/.test(step.section) ? 'day' : step.section === 'Send Home' ? 'home' : ''}|${step.title}`
  if (!f || pointed.has(key)) return null
  pointed.add(key)
  const met = lecture.met(f.n)
  return { n: Date.now(), kind: 'own', step: step.id,
    text: met ? `We covered this in the ${f.title} briefing. Want to go over it again?` : `The ${f.title} briefing covers this. Want to watch it?`,
    brief: { n: f.n, go: met ? 'Watch it again' : 'Watch it' } }
}
/** What he says from his guide: this step's note, its lead and one line per part. */
const linesOf = (step: Step): { text: string; sec: number }[] => briefFor(step)

export const prof = {
  say(l: Omit<Line, 'n'>) {
    if (l.kind === 'own' && st.quiet) return
    // 26 Nov (Samyak): a line said as a step ends ("Nice recovery") waits for the next page; it showed early, behind
    // the fill-in-your-chart pop-up, and then popped up later. enterStep shows it (after that page's tour, if one runs).
    if (l.carry) { pending = { ...l, n: Date.now() }; return }
    st.line = { ...l, n: Date.now() }; emit()
  },
  hush() { st.line = null; emit() },
  /** Prototype bar, Reset briefings / As a later rotation (2 Dec): his "help, or confident?" answer is forgotten, so
   *  briefings open by themselves again, and a pointer line about a briefing ("We covered this…") is taken back. */
  briefingsReset() { st.walk = null; pointed.clear(); if (st.line?.brief) st.line = null; emit() },
  setPhase(p: Phase) { st.phase = p; try { localStorage.setItem('sim-phase', p) } catch { /* private window */ } prof.reset() },
  setQuiet(q: boolean) { st.quiet = q; if (q && st.line?.kind === 'own') st.line = null; emit() },
  setOpen(o: boolean) { st.open = o; emit() },
  /** A step opens. Lines said for the step before go, except one said as it ended (carry), which leads the new one. */
  enterStep(step: Step, mode: HistoryMode) {
    if (st.entered === step.id) return // once per step (React runs effects twice in development)
    st.entered = step.id
    const prev = st.line
    const carry = pending; pending = null
    if (prev && prev.step !== step.id) st.line = null
    if (carry) st.line = { ...carry, carry: false, step: step.id, n: Date.now() }
    // 26 Nov (Samyak): "whenever… you refresh the thing, the professor pops up again." His hello, walk-through offer and
    // page tours only come when a visit is started from the patient's start page; a reload or a jump to a page opens
    // straight onto the page, with him quiet in his corner (still there to click).
    if (!st.greeted && !fromStart) { st.greeted = true; st.tourOff = true; st.walk = null }
    // 30 Nov: after the Guided patient his guide (Foundations) is still there to open on each step, shut to start with.
    if (!withYou(st.phase)) { st.brief = []; st.briefAt = 0; st.briefStep = step.id; st.notes = false }
    if (withYou(st.phase)) {
      if (step.kind === 'history') st.hist = freshHist()
      // v63: the first step opens with his pop-up, which asks whether to walk you through the case.
      if (!st.greeted) { st.greeted = true; st.intro = 'guided'; st.introStep = step; st.briefStep = step.id; st.brief = []; st.briefAt = 0; st.notes = false; emit(); return }
      // Walking you through: his notes for this step, talked through part by part (v53–55). A line carried over from
      // the step before (the tries rule) comes first. Not walking: the line stays on his card, and Notes opens them.
      // 1 Dec: no step notes to walk through any more; his briefings teach (lecture.tsx).
      st.brief = []; st.briefAt = 0; st.briefStep = step.id; st.notes = false
    } else if (st.phase === 'base') {
      // v63: the first step opens with his pop-up; then each new kind of page gets its own short tour (unless skipped).
      if (!st.greeted) { st.greeted = true; st.intro = 'base'; st.introStep = step }
      if (!st.tourOff && !st.seen.has(step.kind)) {
        st.seen.add(step.kind)
        const stops = [panelStop(step, mode, !st.toured), ...pageStops(step, mode, st.phase), ...(st.toured ? [] : TOUR)]
        st.toured = true
        if (stops.length) { st.tour = stops; st.tourN++; if (st.line) { afterTour = st.line; st.line = null } }
      }
    } else if (!st.greeted) {
      st.greeted = true
      prof.say({ text: `I’m ${PROF_NAME}, and I’ll be keeping an eye on things. Click me if you get stuck on how something works, or when you want to stop.`, kind: 'own', step: step.id })
      return
    }
    if (!st.line && !st.quiet) { const l = pointerLine(step); if (l) st.line = l }
    emit()
  },
  /** AI history taking (the Guided patient, patient 2): after an answer, one short nudge if something slipped (histCoach.ts). */
  historyTurn(step: Step, t: Turn) {
    /* v87 (Samyak, 26 Nov): off. The prototype judged questions with word patterns, not AI, so the nudges ("Tell Daniel
       who you are first.") felt random. Bring back only when the scoring AI tags each question (11_Backend_Handoff). */
    if (!LIVE_TIPS || !withYou(st.phase)) return
    const l = coachTurn(st.hist, t)
    if (!l) return
    if (st.briefAt < st.brief.length) { st.briefAt = st.brief.length; st.notes = false } // a question asked means the briefing is over
    st.line = { n: Date.now(), kind: 'own', step: step.id, text: l, nudge: true }
    emit()
  },
  /** The briefing moves on a line, or ends (I'm ready). */
  briefNext() { st.briefAt++; if (st.briefAt >= st.brief.length) st.notes = false; emit() },
  /** Back or on a piece while he talks you through his notes (v55). */
  briefGo(i: number) { if (i >= st.brief.length) { prof.briefEnd(); return } st.briefAt = Math.max(0, i); emit() },
  briefEnd() { st.briefAt = st.brief.length; st.notes = false; emit() },
  /** Hear the tips again: the briefing from its first line for this step. */
  briefAgain(step: Step) { startBrief(step, []); st.line = null; emit() },
  /** His opening pop-up is answered. Guided: walk (yes) or not; Baseline: tour (yes) or skip it. */
  introDone(yes: boolean) {
    const step = st.introStep
    if (st.intro === 'guided') { st.walk = yes; if (step && !st.line) { const l = pointerLine(step); if (l) st.line = l } }
    // Skip the tour skips this page's; each new kind of page still gets its own short one (End stops it).
    if (st.intro === 'base' && !yes) { st.tour = null; if (afterTour) { st.line = { ...afterTour, n: Date.now() }; afterTour = null } }
    st.intro = null; st.introStep = null; emit()
  },
  /** Leaving a part of the chart with empty fields: his reminder (3 Dec: a reminder, not a hold). */
  setGate(g: typeof st.gate) { st.gate = g; emit() },
  /** Should leaving a part of the chart with empty fields remind you? Yes, until Don't remind me again (this patient only). */
  shouldRemind() { return !st.chartQuiet },
  setChartQuiet(on: boolean) { st.chartQuiet = on; emit() },
  oops(o: Omit<Oops, 'n'>) { st.oops = { ...o, n: Date.now() }; emit() },
  /** The pop-up closes: its action runs (Try again does nothing more; out of tries moves on). */
  oopsDone() { const o = st.oops; st.oops = null; emit(); o?.act() },
  /** Open or close his notes to read (no talking). Closing them during the briefing ends it. */
  setNotes(o: boolean) { st.notes = o; if (!o && st.briefAt < st.brief.length) st.briefAt = st.brief.length; emit() },
  tourDone() { st.tour = null; st.tourShow = false; if (afterTour) { st.line = { ...afterTour, n: Date.now() }; afterTour = null } emit() },
  /** 3 Dec (Samyak: "just like a button that says show me around… so that if people miss this or end it too early, they
   *  can click on it again"): his menu's Show me around replays this page's tour, in full, in any phase: what the page
   *  is, every part his How-to answers point at, then the patient, the chart and him. Technical help only. */
  showAround(step: Step, mode: HistoryMode) {
    const parts = howTos(step, mode, st.phase).filter((h) => h.show && !/^Where is the patient chart/.test(h.q)).map((h) => ({ sel: h.show!, text: h.a }))
    st.open = false; st.line = null; st.tour = [panelStop(step, mode, true), ...parts, ...TOUR]; st.tourShow = false; st.tourN++; emit()
  },
  /** Show me: close his menu, dim the page around the control and say what it does there. */
  showMe(sel: string[], text: string) { st.open = false; st.line = null; st.tour = [{ sel, text }]; st.tourShow = true; st.tourN++; emit() },
  /** Leaving a section: "Clean section." when every scored question in it was right first time (P1). */
  sectionDone(sec: Section) {
    if (st.scored.has(sec) && !st.missed.has(sec)) prof.say({ text: 'Nice. No slips in that section.', kind: 'own', carry: true })
  },
  /** The learner pressed Start on the patient's page: a fresh visit, with his hello and tours. */
  start() { prof.reset(); lecture.newVisit(); fromStart = true },
  reset() { pending = null; afterTour = null; st.missed.clear(); st.scored.clear(); st.seen.clear(); st.greeted = false; st.toured = false; st.entered = ''; st.tour = null; st.line = null; st.open = false; st.hist = freshHist(); st.brief = []; st.briefSec = []; st.notes = false; st.briefAt = 0; st.briefStep = ''; st.intro = null; st.walk = null; st.tourOff = false; st.introStep = null; st.gate = null; st.chartQuiet = false; st.oops = null; pointed.clear(); emit() },
}

/** Start his talk-through of a step's notes (v53–55), with any lines that come first (a line carried over). */
function startBrief(step: Step, lead: string[]) {
  const lines = linesOf(step)
  const all = lines.length ? lines : [{ text: introLine(step), sec: -2 }]
  st.brief = [...lead, ...all.map((l) => l.text)]
  st.briefSec = [...lead.map(() => -2), ...all.map((l) => l.sec)]
  st.notes = lines.length > 0 // 1 Dec: his note opens on every step; a new briefing opens over it (lecture.tsx)
  // v67: he talks them through in the side panel (ProfSide), alongside the page, so nothing is "before you start".
  st.briefAt = st.brief.length; st.briefStep = step.id; st.briefN++
}

/* ---------- 4. The tries rule on a question (Choice and Pick-several steps) ---------- */
/** Wraps a step's submit. v82: wrong with tries left, he says so in a pop-up (Try again closes it and your choice stays,
 *  so you can change it and submit again). Out of tries, the pop-up says you'll go through it in your debrief, and its
 *  button moves the visit on. Never the answer. */
export function useTries(step: Step, done: (v: unknown) => void) {
  const { look } = useSim()
  const { phase, gate } = useProf()
  const held = gate?.stepId === step.id
  const active = look === 'oncall' && expected(step).length > 0
  const max = triesFor(phase) // 3 Dec: the rotation's setting for this phase (Admin), else the default
  const [used, setUsed] = useState(0)
  // 26 Nov (Samyak): once the question is settled (right, or out of tries) the answer is locked. If the chart still
  // needs filling, you stay on the page, but you can't pick again; the button only says Continue.
  const [settled, setSettled] = useState(false)
  const submit = (v: unknown) => {
    // Already answered; Continue after filling in the chart only checks the chart again.
    if (!active || held || settled) return done(v)
    st.scored.add(step.section)
    if (isRight(step, v)) {
      setSettled(true)
      if (used > 0) prof.say({ text: 'There it is. Nice recovery.', kind: 'own', carry: true })
      return done(v)
    }
    const u = used + 1
    setUsed(u); st.missed.add(step.section)
    if (u >= max) {
      setSettled(true)
      prof.oops({ title: 'Let’s keep going', text: setupFor(phase).debrief ? 'That’s not the one. We’ll go through it together in your debrief.' : 'That’s not the one. Your scores will show it at the end.',
        btn: 'Continue', act: () => done(v) })
      return
    }
    const hint = withYou(phase) ? missHint(step, u) : ''
    prof.oops({ title: u === 1 ? 'Not quite' : 'Still not it',
      text: hint || (u === 1 ? 'Have another look, then choose again.' : `Think back to what ${FIRST} told you, then choose again.`),
      tries: { used: u, max }, btn: 'Try again', act: () => {} })
  }
  const locked = active && (settled || held)
  return { active, used, left: max - used, max, submit, held, locked, out: used >= max }
}

/** v82: the pop-up itself. His face beside what he says, the tries left as dots, one full-width button. */
export function ProfOops() {
  const p = useProf()
  const [voiceOn] = useVoice()
  const o = p.oops
  useEffect(() => { if (o) return sayAloud(`${o.title}. ${o.text}`, voiceOn, () => {}) }, [o?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!o) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') prof.oopsDone() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [o?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!o) return null
  const t = o.tries
  const left = t ? t.max - t.used : 0
  const extra = t && (
    <p className="oc-pop-tries">
      <span className="oc-pop-pips" aria-hidden="true">{Array.from({ length: t.max }, (_, i) => <i key={i} className={i < t.used ? 'used' : ''} />)}</span>
      {left === 1 ? 'Last try' : `${left} tries left`}
    </p>
  )
  return createPortal(<Pop key={o.n} title={o.title} text={o.text} btn={o.btn} onGo={() => prof.oopsDone()} extra={extra} />, document.body)
}
function Pop({ title, text, btn, onGo, extra, alt, foot }: { title: string; text: string; btn: string; onGo: () => void; extra?: React.ReactNode; alt?: { label: string; onClick: () => void }; foot?: React.ReactNode }) {
  const id = useId()
  return (
    <div className="oc-pop-wrap">
      <div className="oc-pop-scrim" aria-hidden="true" />
      <section className="oc-pop" role="alertdialog" aria-labelledby={`${id}-h`} aria-describedby={`${id}-p`}>
        <div className="oc-pop-top">
          <span className="oc-pop-face"><img src={deskPhoto} alt={PROF_NAME} /></span>
          <div className="oc-pop-say"><h2 id={`${id}-h`}>{title}</h2><p id={`${id}-p`}>{text}</p>{extra}</div>
        </div>
        <div className={alt ? 'oc-pop-btns' : undefined}>
          {alt && <button type="button" className="oc-pop-alt" onClick={alt.onClick}>{alt.label}</button>}
          <button type="button" className="oc-pop-go" autoFocus onClick={onGo}>{btn}</button>
        </div>
        {foot}
      </section>
    </div>
  )
}

/** The line by the Submit button: how many tries, then how many are left. */
export function TriesNote({ t }: { t: ReturnType<typeof useTries> }) {
  if (!t.active) return null
  if (t.locked) return <p className="oc-tries oc-tries-lock" role="status">{t.out ? 'No tries left · your answer is saved' : 'Answer saved'}</p>
  if (t.used) return <p className="oc-tries oc-tries-miss" role="status" key={t.used}>Not quite · {t.left} {t.left === 1 ? 'try' : 'tries'} left<ReportFlag className="oc-flag-tries" target={{ kind: 'feedback', what: '“Not quite” on this page' }} /></p>
  return <p className="oc-tries">{t.max} {t.max === 1 ? 'try' : 'tries'}</p>
}

/* ---------- What he says (shared by the sidelines bubble and the call's captions) ---------- */
function Said({ line, step }: { line: Line; step?: Step }) {
  const [level, setLevel] = useState(0)
  useEffect(() => setLevel(0), [line.step])
  return (
    <>
      {line.pre && <p className="oc-prof-say-pre">{line.pre}</p>}
      <p className="oc-prof-say-t">{line.text}{line.show && <> <button type="button" className="oc-link" onClick={() => prof.showMe(line.show!, line.text)}>Show me</button></>}</p>
      {line.hint && <p className="oc-prof-say-h">{line.hint}</p>}
      {line.brief && <button type="button" className="oc-btn oc-btn-2 oc-btn-sm oc-prof-think-b" onClick={() => { lecture.open(line.brief!.n, true); prof.hush() }}>{line.brief.go}</button>}
      {line.think && step && (
        <>
          {level >= 1 && <p className="oc-prof-say-h">{thinkLine(step)}</p>}
          {level >= 2 && <p className="oc-prof-say-h">{deeperLine(step)}</p>}
          {level < 2 && <button type="button" className="oc-btn oc-btn-2 oc-btn-sm oc-prof-think-b" onClick={() => setLevel(level + 1)}>{level ? 'Another hint' : 'Help me think'}</button>}
        </>
      )}
    </>
  )
}

/* ---------- On the sidelines: the top bar's corner ---------- */
/* v73: where his picture was in the hello pop-up as it closed, so the picture he lands as (his tile, or his face in the
   top bar) can glide in from there, as one picture moving (Samyak: "I want him to transition from this profile to the
   notes section seamlessly"). */
let profFly: DOMRect | null = null
function flyIn(el: HTMLElement | null) {
  const from = profFly
  profFly = null
  if (!el || !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const to = el.getBoundingClientRect()
  if (!to.width) return
  const sx = from.width / to.width, sy = from.height / to.height
  const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`
  // Held at the start until the animation runs (a new animation waits a frame, which would flash him at the end).
  el.style.transformOrigin = '0 0'
  el.style.transform = start
  const a = el.animate([{ transform: start }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  a.ready.then(() => { el.style.transform = '' })
  a.finished.then(() => { el.style.transformOrigin = '' }, () => { el.style.transform = ''; el.style.transformOrigin = '' })
}

export function ProfDock({ step, onStop }: { step?: Step; onStop: () => void }) {
  const p = useProf()
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const id = useId()
  const [confirm, setConfirm] = useState(false)
  useDismiss(p.open, wrap, btn)
  const line = p.line && (!withYou(p.phase) || p.line.kind === 'tip') ? p.line : null
  // 3 Dec: his line in the corner goes by itself after 5 s, like the X (hideLater).
  const sayRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!line || p.open) return
    const n = line.n
    return hideLater(sayRef, () => false, () => { if (st.line?.n === n) prof.hush() })
  }, [line?.n, p.open]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (!p.intro && profFly && !withYou(p.phase)) flyIn(btn.current?.querySelector('img') ?? null) }, [p.intro]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="oc-prof" ref={wrap}>
      <button type="button" ref={btn} className={`oc-prof-btn ${line && !p.open ? 'oc-prof-talking' : ''}`} aria-expanded={p.open} aria-controls={id} onClick={() => prof.setOpen(!p.open)}>
        <img src={avatar} alt="" />
        <span className="oc-prof-who"><strong>{PROF_NAME}</strong><small>Your professor</small></span>
        <Icon name="chevR" size={14} stroke={2} />
      </button>
      {line && !p.open && (
        <div ref={sayRef} className="oc-prof-say" key={line.n} role="status" aria-live="polite">
          {line.kind === 'tip' && <p className="oc-prof-kicker">How OnCall works</p>}
          <Said line={line} step={step} />
          <button type="button" className="oc-prof-x" aria-label={line.kind === 'tip' ? 'Got it' : 'Close'} onClick={() => prof.hush()}><Icon name="x" size={14} /></button>
        </div>
      )}
      {p.open && <div className="oc-prof-menu" id={id} role="dialog" aria-labelledby={`${id}-h`}><ProfMenu step={step} headId={`${id}-h`} onStop={() => { prof.setOpen(false); setConfirm(true) }} /></div>}
      {confirm && <StopConfirm onKeep={() => { setConfirm(false); btn.current?.focus() }} onStop={() => { setConfirm(false); onStop() }} />}
    </div>
  )
}

function useDismiss(open: boolean, wrap: React.RefObject<HTMLElement>, back: React.RefObject<HTMLElement>) {
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { prof.setOpen(false); back.current?.focus() } }
    const out = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) prof.setOpen(false) }
    window.addEventListener('keydown', key); window.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', out) }
  }, [open, wrap, back])
}

/** His menu (25 Nov, Samyak: "Professor Bailey as a heading itself does not work… stop for today does not look like a
 *  button… what does quiet do?"). Ask Professor Bailey, then three or four questions about how this page works, each
 *  opening in place with Show me; Stop for today is a real button at the foot, and it asks first. Technical help only:
 *  medical help is never here. The typed box (keyword matching, not AI) and Quiet were dropped. */
function ProfMenu({ step, headId, onStop }: { step?: Step; headId: string; onStop: () => void }) {
  const p = useProf()
  const { historyMode } = useSim()
  const list: HowTo[] = step ? howTos(step, modeFor(step, historyMode), p.phase) : []
  const [openQ, setOpenQ] = useState<number | null>(null)
  const first = useRef<HTMLButtonElement>(null)
  useEffect(() => { first.current?.focus() }, [])
  return (
    <>
      <header className="oc-prof-mh">
        <h2 id={headId}>Ask {PROF_NAME}</h2>
        <p>How things work on this page</p>
      </header>
      {step && (
        <div className="oc-prof-around">
          <button type="button" className="oc-prof-around-b" onClick={() => prof.showAround(step, modeFor(step, historyMode))}>
            <Icon name="compass" size={16} stroke={2} />Show me around
          </button>
        </div>
      )}
      {step && (
        <ul className="oc-prof-qs">
          {list.map((h, i) => {
            const on = openQ === i
            return (
              <li key={h.q} className={on ? 'oc-prof-on' : ''} style={{ '--i': i } as React.CSSProperties}>
                <button type="button" ref={i === 0 ? first : undefined} className="oc-prof-q" aria-expanded={on} aria-controls={`${headId}-${i}`} onClick={() => setOpenQ(on ? null : i)}>
                  {h.q}<Icon name="chevR" size={14} stroke={2} />
                </button>
                {/* Opens in place: the row grows to fit the answer. */}
                <div className="oc-prof-a-w" id={`${headId}-${i}`} {...({ inert: on ? undefined : '' } as object)}>
                  <div className="oc-prof-a">
                    <p>{h.a}</p>
                    {h.show && (
                      <button type="button" className="oc-prof-show" onClick={() => prof.showMe(h.show!, h.a)}>
                        <Icon name="eye" size={15} />Show me
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <footer className="oc-prof-mf">
        <button type="button" ref={step ? undefined : first} className="oc-prof-stop" onClick={onStop}><Icon name="pause" size={16} />Pause visit, finish later</button>
      </footer>
    </>
  )
}

/** Pausing asks first (Samyak: "Are you sure you want to stop for today?"). Keep going is the easy way back.
 *  30 Nov (Samyak: "Stop for today is way too vague"): renamed "Pause visit, finish later", which says both what happens and
 *  that the place is kept, in about the same width. */
export function StopConfirm({ onKeep, onStop }: { onKeep: () => void; onStop: () => void }) {
  const id = useId()
  const keep = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    keep.current?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onKeep() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div className="oc-confirm" onPointerDown={(e) => { if (e.target === e.currentTarget) onKeep() }}>
      <div className="oc-confirm-box" role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`}>
        <img src={avatar} alt="" />
        <h2 id={`${id}-t`}>Pause {FIRST}’s visit?</h2>
        <p id={`${id}-d`}>I’ll keep your place. Next time, you’ll pick up {FIRST}’s visit right where you left off.</p>
        <div className="oc-confirm-f">
          <button type="button" ref={keep} className="oc-confirm-keep" onClick={onKeep}>Keep going</button>
          <button type="button" className="oc-confirm-stop" onClick={onStop}>Pause</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------- 2. With you: a small card of his own, floating over the page (the Guided patient, patient 2) ----------
   Samyak, 25 Nov: "the professor needs to be its own thing… it doesn't need to be as huge… my biggest concern is that it
   gets in the way of everything else." So it floats (the page never changes height when he says more), you can drag it
   anywhere and it stays there, and the – folds him down to his face.
   v53 (Samyak: "The professor needs to have a bit more presence… this is just a huge wall of text… I want it to be
   readable… maybe he can talk… close to what we did for debriefing… it can't be too big"): he talks (the browser's
   voice for now), and the card shows only what he's saying now, one sentence at a time, like captions. Each step
   opens with his briefing, before you start (profBrief.ts); then he rests ("I’m here if you get stuck."), with Help
   me think and Tips again. In history taking he adds one short nudge when something slips (histCoach.ts). */

/* His voice: the browser's for now (Samyak, 25 Nov: "Browser voice now"); recordings can replace it later. Off is
   remembered. While a Talk call is on he never speaks (the microphone would hear him): the line still shows. */
const VOICE_KEY = 'sim-prof-voice'
let profVoice: SpeechSynthesisVoice | null = null
const pickProfVoice = () => {
  const en = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) ?? []
  profVoice = en.find((v) => /google uk english male|ryan|guy|george|arthur|thomas|oliver/i.test(v.name)) ?? en.find((v) => /\bmale\b/i.test(v.name) && !/female/i.test(v.name)) ?? en[0] ?? null
}
let voiceNow = (() => { try { return localStorage.getItem(VOICE_KEY) !== 'off' } catch { return true } })()
const voiceSubs = new Set<() => void>()
function setVoice(v: boolean) {
  voiceNow = v
  if (!v) window.speechSynthesis?.cancel()
  try { localStorage.setItem(VOICE_KEY, v ? 'on' : 'off') } catch { /* private window */ }
  voiceSubs.forEach((f) => f())
}
/** His voice on or off, the same everywhere he speaks. */
export function useVoice(): [boolean, (v: boolean) => void] {
  const v = useSyncExternalStore((f) => { voiceSubs.add(f); return () => voiceSubs.delete(f) }, () => voiceNow)
  return [v, setVoice]
}
let callOn = false
/** A Talk call started or ended in history taking. */
export const setProfCall = (on: boolean) => { callOn = on; if (on) { window.speechSynthesis?.cancel(); clipNow?.pause() } }
/** Says a line, then calls done (after the reading time when he can't or mustn't speak). Returns a stop. */
/** v89: muted in his hello and his guide, lines come at a quick reading pace, not talking pace (Samyak: "if I'm not
    hearing them, it's just very slow"). About 2.5 times faster than readMs. */
// 26 Nov (Samyak: "way too slow… even for speaking sections"): about twice as fast again.
const quickMs = (t: string) => 380 + t.split(/\s+/).length * 18 + t.length * 8
/* 26 Nov: his recorded voice (profClips.ts). A line plays from its clip, or from several clips in a row when it's
   built from recorded pieces (a page line plus "Once you submit a page…", a day reminder). Anything else, or a clip
   that won't play, falls back to the browser voice below. */
const CLIPS: Record<string, string> = { ...PROF_CLIPS, ...LECTURE_CLIPS } // 30 Nov: the lectures too
const CLIP_TEXTS = Object.keys(CLIPS).sort((a, b) => b.length - a.length)
function clipsFor(text: string): string[] | null {
  let rest = text.trim()
  const out: string[] = []
  while (rest) {
    const k = CLIP_TEXTS.find((c) => rest.startsWith(c))
    if (!k) return null
    out.push(CLIPS[k]); rest = rest.slice(k.length).trim()
  }
  return out.length ? out : null
}
let clipNow: HTMLAudioElement | null = null
/** 3 Dec (Samyak: "if I don't click on it for… 5 seconds… they should go away… It should not be there persistently until
 *  I click on not now or watch it"): every line he puts beside you, nudge or offer, goes by itself 5 seconds after it
 *  appears, never while he's still saying it or while the pointer or keyboard focus is on it. */
export const NUDGE_MS = 5000
export function hideLater(el: React.RefObject<HTMLElement | null>, busy: () => boolean, hide: () => void): () => void {
  let t = 0
  const tick = () => {
    const e = el.current
    if (busy() || (e && (e.matches(':hover') || e.contains(document.activeElement)))) t = window.setTimeout(tick, 1000)
    else hide()
  }
  t = window.setTimeout(tick, NUDGE_MS)
  return () => window.clearTimeout(t)
}
export function sayAloud(text: string, voiceOn: boolean, done: () => void, fast = false): () => void {
  const clips = voiceOn && !callOn ? clipsFor(text) : null
  if (clips) {
    let over = false, i = 0
    const finish = () => { if (over) return; over = true; window.clearTimeout(guard); done() }
    let guard = window.setTimeout(finish, 3000 + text.length * 90)
    window.speechSynthesis?.cancel(); clipNow?.pause()
    const next = () => {
      if (over) return
      if (i >= clips.length) { window.clearTimeout(guard); guard = window.setTimeout(finish, 120); return }
      // A lecture sentence is a stretch of its slide's file ("file|start|end", lectureClips.ts): the #t= fragment starts it
      // there and pauses it at the end; timeupdate is the backstop. Either way it moves on once.
      const [file, from, to] = clips[i++].split('|')
      const a = new Audio(`audio/prof/${file}.mp3${from ? `#t=${from},${to}` : ''}`)
      clipNow = a
      let moved = false
      const onward = () => { if (moved) return; moved = true; next() }
      a.onended = onward
      if (from) {
        const end = Number(to)
        a.ontimeupdate = () => { if (a.currentTime >= end) a.pause() }
        a.onpause = () => { if (a.currentTime >= end - 0.15) onward() }
      }
      a.onerror = () => { reportMissing(a.src, 'sound'); window.clearTimeout(guard); guard = window.setTimeout(finish, readMs(text)) }
      // Blocked before the first click on the page: carry on at reading pace.
      a.play().catch(() => { window.clearTimeout(guard); guard = window.setTimeout(finish, fast ? quickMs(text) : readMs(text)) })
    }
    next()
    return () => { over = true; window.clearTimeout(guard); if (clipNow) { clipNow.pause(); clipNow = null } }
  }
  let over = false
  const finish = () => { if (over) return; over = true; window.clearTimeout(guard); done() }
  const ss = window.speechSynthesis
  const talk = voiceOn && !!ss && !callOn
  let guard = window.setTimeout(finish, talk ? 2500 + text.length * 95 : fast ? quickMs(text) : readMs(text))
  if (talk) {
    if (!profVoice) pickProfVoice()
    ss.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = profVoice; u.rate = 1.15; u.pitch = 0.92
    u.onend = () => { window.clearTimeout(guard); guard = window.setTimeout(finish, 120) }
    // Blocked (no click on the page yet): carry on at reading pace.
    u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') { window.clearTimeout(guard); guard = window.setTimeout(finish, readMs(text)) } }
    ss.speak(u)
  }
  return () => { over = true; window.clearTimeout(guard); if (talk) ss.cancel() }
}

/* v79: the walk-through's controls, owned by his notes (ProfSide) and shown on his tile (ProfCoach). The functions are
   refreshed in place; subscribers hear only when what's shown changes. */
type Remote = { at: number; n: number; playing: boolean; back: () => void; next: () => void; play: () => void }
let remoteNow: Remote | null = null
const remoteSubs = new Set<() => void>()
function setRemote(r: Remote | null) {
  const a = remoteNow
  if (a && r && a.at === r.at && a.n === r.n && a.playing === r.playing) { Object.assign(a, r); return }
  if (!a && !r) return
  remoteNow = r
  remoteSubs.forEach((f) => f())
}
const useRemote = () => useSyncExternalStore((f) => { remoteSubs.add(f); return () => remoteSubs.delete(f) }, () => remoteNow)

/* Whether he's talking in his notes panel (ProfSide), so his tile (ProfCoach) shows it. */
let sideTalk = false
const sideSubs = new Set<() => void>()
const setSideTalk = (v: boolean) => { if (v === sideTalk) return; sideTalk = v; sideSubs.forEach((f) => f()) }
const useSideTalk = () => useSyncExternalStore((f) => { sideSubs.add(f); return () => sideSubs.delete(f) }, () => sideTalk)

/* ---------- v72: his tile opens and closes his notes (the Guided patient, patient 2) ----------
   Samyak, 26 Nov: "the professor becomes the opener and closer of the tab… it's about the notes now… custom help is not
   something we are providing them. We're providing them with general help… you can use the professor to open or close
   the notes or provide some other helps as well." The old card (resting line, Help me think hints, fold down, drag) is
   gone. His camera tile sits at the bottom right of the patient's video, like the other person on a call; click it and
   his notes open beside it (it doesn't move); click it again and they close. When he has something to say (the tries rule, a history-taking nudge, a check-in when you've
   been still a while) it comes as a bubble beside the tile, and goes again. */
/** v84 (Samyak, 26 Nov): with the chart on screen (1200 px and wider) the professor is his card beside his guide, as in
    v81; when the chart is a drawer, Guide sits on the patient's stage next to Patient chart (ProfStage). */
const WIDE = '(min-width: 1440px)' // 1 Dec: was 1200; 150% zoom on a 1920 screen is 1280 px wide (zoomed layout, chart.css E)
export function useWide() {
  return useSyncExternalStore((f) => { const mq = matchMedia(WIDE); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, () => matchMedia(WIDE).matches)
}

export function ProfCoach({ step }: { step: Step }) {
  const p = useProf()
  const wide = useWide()
  const notes = guideOf(step, p.phase)
  const lec = useLecture()
  // 1 Dec: his button is the briefing that covers this page; open while it's on screen (not minimised).
  const open = !!notes && lec.open === notes.f.n && !lec.min
  const sideTalking = useSideTalk()
  const [voiceOn, setVoiceOn] = useVoice()
  const remote = useRemote()
  const [arriving, setArriving] = useState(false)
  const [talking, setTalking] = useState(false)
  const [shut, setShut] = useState(0) // the line you closed, or that went by itself
  // After the Guided patient his lines stay in his corner (ProfDock); this card is only his guide's opener.
  const line = withYou(p.phase) && p.line && p.line.kind !== 'tip' && (!p.line.step || p.line.step === step.id) ? p.line : null
  const live = line && shut !== line.n ? line : null
  const text = live ? (live.hint ? `${live.text} ${live.hint}` : live.text) : ''
  // (The 25-second "Stuck? My guide for this step might help." check-in was removed, Samyak 30 Nov: "annoying".)
  // He says each new line once; any line goes by itself 5 s after it appears if you don't answer it (hideLater).
  const sayRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!live || p.intro || p.gate) { setTalking(false); return }
    setTalking(true)
    const n = live.n
    let speaking = true
    const stop = sayAloud(text, voiceOn, () => { speaking = false; setTalking(false) })
    const unhide = hideLater(sayRef, () => speaking, () => setShut(n))
    return () => { stop(); unhide(); setTalking(false) }
  }, [live?.n, voiceOn, !!p.intro, !!p.gate]) // eslint-disable-line react-hooks/exhaustive-deps
  const cam = useRef<HTMLSpanElement>(null)
  // Arrived by gliding from the pop-up: no entry animation of its own (a CSS animation would override the glide's start).
  const flew = useRef(false)
  const flying = (!p.intro && !!profFly) || flew.current
  useLayoutEffect(() => { if (!p.intro && profFly) { flew.current = true; setArriving(true); window.setTimeout(() => setArriving(false), 1100); flyIn(cam.current) } }, [p.intro]) // eslint-disable-line react-hooks/exhaustive-deps
  /* v81 (Samyak: "let me move the professor up and down… on the right side of the screen… what if there's a lot going on
     here"): drag him by his picture or his grip, up and down only. He never goes lower than where he sits by default
     (which is always clear of the Patient chart button) or higher than the top bar. Remembered in this browser. */
  const tile = useRef<HTMLDivElement>(null)
  const [lift, setLiftState] = useState(() => { try { return Math.max(0, Number(localStorage.getItem('sim-prof-lift')) || 0) } catch { return 0 } })
  const dragged = useRef(false)
  // v85 fix: read the lift actually on screen (a ref), not the one the drag started with. The stale value made the limit
  // shrink as he rose, so near the top he jumped between two heights.
  const liftNow = useRef(lift)
  liftNow.current = lift
  const maxLift = () => { const r = tile.current?.getBoundingClientRect(); return r ? Math.max(0, r.top + liftNow.current - 72) : 0 }
  const setLift = (v: number) => {
    const c = Math.round(Math.min(Math.max(0, v), maxLift()))
    liftNow.current = c
    setLiftState(c)
    try { localStorage.setItem('sim-prof-lift', String(c)) } catch { /* private window */ }
  }
  // Keep him on screen when the window or the open state changes.
  useEffect(() => {
    const fit = () => { const m = maxLift(); if (lift > m) setLiftState(m) }
    const t = window.setTimeout(fit, 500)
    window.addEventListener('resize', fit)
    return () => { clearTimeout(t); window.removeEventListener('resize', fit) }
  }, [lift, open]) // eslint-disable-line react-hooks/exhaustive-deps
  const startDrag = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const y0 = e.clientY, l0 = lift, el = e.currentTarget as HTMLElement
    let moved = false
    dragged.current = false
    const move = (ev: PointerEvent) => {
      const dy = y0 - ev.clientY
      if (!moved && Math.abs(dy) < 5) return
      if (!moved) { moved = true; dragged.current = true; el.setPointerCapture?.(e.pointerId); tile.current?.classList.add('oc-ptile-drag') }
      setLift(l0 + dy)
    }
    const up = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up)
      tile.current?.classList.remove('oc-ptile-drag')
    }
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
  }
  if (!wide || p.intro || p.gate || !notes) return null
  // 1 Dec: his button opens the briefing that covers this page (reopens it where they stopped), or puts it away.
  const toggle = () => { if (live) setShut(live.n); lecture.toggle(notes.f.n) }
  const watch = (n: number) => { if (live) setShut(live.n); lecture.open(n, true) }
  const picClick = () => { if (dragged.current) { dragged.current = false; return } toggle() }
  const name = PROF_NAME.replace('Professor ', 'Prof. ')
  return createPortal(
    <div ref={tile} style={{ '--lift': `${lift}px` } as React.CSSProperties} className={`oc-ptile ${open ? 'oc-ptile-open' : ''} ${flying ? 'oc-ptile-fly' : ''} ${arriving ? 'oc-ptile-arrive' : ''}`}>
      {live && (
        <div ref={sayRef} className={`oc-ptile-say ${live.kind === 'rule' ? 'oc-ptile-miss' : ''}`} key={live.n} role="status">
          <p>{text}</p>
          <div className="oc-ptile-saybtns">
            {live.brief && <button type="button" className="oc-ptile-go" onClick={() => watch(live.brief!.n)}><Icon name="play" size={13} />{live.brief.go}</button>}
            <button type="button" className="oc-ptile-ok" onClick={() => setShut(live.n)}>{live.brief ? 'Not now' : live.think ? 'I’m fine' : 'Got it'}</button>
          </div>
        </div>
      )}
      {/* v79 (Samyak: "add the controls back above or below the professor… the close notes button should be more separated
          and more of a button"): one card. His picture (a still for now; his talking sprite goes here, driven by
          data-talking), his name and which part he's on, the walk-through's controls while his notes are open, then
          Open notes / Close notes as a real button of its own. Clicking his picture does the same as that button. */}
      <div className="oc-pcard" data-talking={talking || sideTalking || undefined}>
        <span className="oc-pcard-pic" ref={cam} onClick={picClick} onPointerDown={startDrag} aria-hidden="true"><img src={deskPhoto} alt="" /></span>
        <button type="button" className="oc-pcard-grip" onPointerDown={startDrag} onClick={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setLift(lift + (e.key === 'ArrowUp' ? 32 : -32)) } }}
          aria-label={`Move ${PROF_NAME} up or down (arrow keys)`} title="Drag to move him up or down"><Icon name="grip" size={14} /></button>
        <div className="oc-pcard-name">
          <strong>{(talking || sideTalking) && <span className="oc-conv-wave" aria-hidden="true"><i /><i /><i /></span>}{name}</strong>
          {open && remote && <span aria-label={`Part ${remote.at + 1} of ${remote.n}`}>{remote.at + 1}/{remote.n}</span>}
        </div>
        {open && remote && (
          <div className="oc-pcard-ctrl" role="group" aria-label={`${PROF_NAME}’s walk-through`}>
            <button type="button" disabled={remote.at === 0} onClick={() => remote.back()} aria-label="Back a part" title="Back"><Icon name="chevL" size={17} /></button>
            <button type="button" className="oc-pcard-play" onClick={() => remote.play()} aria-label={remote.playing ? 'Pause him' : 'Talk me through it'} title={remote.playing ? 'Pause' : 'Play'}><Icon name={remote.playing ? 'pause' : 'play'} size={15} /></button>
            <button type="button" disabled={remote.at >= remote.n - 1} onClick={() => remote.next()} aria-label="Next part" title="Next"><Icon name="chevR" size={17} /></button>
            <button type="button" aria-pressed={voiceOn} onClick={() => setVoiceOn(!voiceOn)} aria-label={voiceOn ? 'Mute him' : 'Turn his voice on'} title={voiceOn ? 'Mute' : 'Unmute'}><Icon name={voiceOn ? 'sound' : 'soundOff'} size={16} /></button>
          </div>
        )}
        <button type="button" className={`oc-pcard-btn ${open ? 'oc-pcard-close' : ''}`} aria-expanded={open} onClick={toggle}>
          <Icon name={open ? 'x' : 'books'} size={14} />{open ? 'Close briefing' : 'Briefing'}
        </button>
      </div>
    </div>,
    document.body,
  )
}

/* ---------- v82: Guide and Patient chart, on the patient's stage ----------
   Samyak, 26 Nov: the guide and the chart buttons were "very much hidden inside the layout… maybe on top of the canvas
   where the patient sits", and every box is a rounded rectangle, so they are too (not pills). They sit in the top-right
   corner of the stage, where your eyes already are and where the panel opens from. Guide (the Guided patient, patient 2) carries a
   small picture of him that moves when he talks; Patient chart (under 1200 px, where the chart is a drawer) says how many
   fields are empty. His own short lines (a check-in, a nudge, "Nice recovery") come as a note under the buttons. This
   replaces his floating card (ProfCoach, v72–v81, kept below but no longer shown). */
export function ProfStage({ step }: { step: Step }) {
  const p = useProf()
  const chart = useChartBtn()
  const notes = guideOf(step, p.phase)
  const lec = useLecture()
  const open = !!notes && lec.open === notes.f.n && !lec.min
  const sideTalking = useSideTalk()
  const [voiceOn] = useVoice()
  const [talking, setTalking] = useState(false)
  const [shut, setShut] = useState(0)
  const line = notes && withYou(p.phase) && p.line && p.line.kind !== 'tip' && p.line.kind !== 'rule' && (!p.line.step || p.line.step === step.id) ? p.line : null
  const live = line && shut !== line.n && !open && !p.oops ? line : null
  const sayRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!live || p.intro || p.gate) { setTalking(false); return }
    setTalking(true)
    const n = live.n
    let speaking = true
    const stop = sayAloud(live.hint ? `${live.text} ${live.hint}` : live.text, voiceOn, () => { speaking = false; setTalking(false) })
    const unhide = hideLater(sayRef, () => speaking, () => setShut(n)) // 3 Dec: goes by itself after 5 s
    return () => { stop(); unhide(); setTalking(false) }
  }, [live?.n, voiceOn, !!p.intro, !!p.gate]) // eslint-disable-line react-hooks/exhaustive-deps
  // His picture glides from the hello pop-up into the Guide button.
  const face = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => { if (!p.intro && profFly && notes) flyIn(face.current) }, [p.intro]) // eslint-disable-line react-hooks/exhaustive-deps
  // Where the buttons sit (Samyak, 26 Nov): with the chart on screen (1200 px and wider) Guide stays in the steps bar;
  // when the chart is a drawer, Guide and Patient chart sit together on the patient's stage.
  const wide = useWide()
  const [host, setHost] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const find = () => {
      // 30 Nov: pages with no stage (Medication, Inputs: one wide panel) carry Guide in that panel's corner instead.
      const el = document.querySelector<HTMLElement>('.cp-grid > .cp-scene') ?? document.querySelector<HTMLElement>('.cp-grid > :nth-child(2):not(.cp-chart)') ?? document.querySelector<HTMLElement>('.cp-grid > .cp-wide')
      setHost((h) => (h === el ? h : el))
    }
    find()
    const mo = new MutationObserver(find)
    mo.observe(document.querySelector('.cp-case') ?? document.body, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, [step.id, wide])
  if (wide || !host || p.intro || (!notes && !chart)) return null
  const toggle = () => { if (live) setShut(live.n); if (notes) lecture.toggle(notes.f.n) }
  const watch = (n: number) => { if (live) setShut(live.n); lecture.open(n, true) }
  const isTalking = talking || sideTalking
  return createPortal(
    <div className="oc-sb">
      <div className="oc-sb-row">
        {notes && (
          <button type="button" className={`oc-sb-btn oc-sb-guide ${isTalking ? 'oc-sb-talk' : ''}`} aria-expanded={open} onClick={toggle}>
            <span className="oc-sb-face" ref={face} aria-hidden="true"><img src={deskPhoto} alt="" /></span>
            <span className="oc-sb-lab">Briefing</span>
            {isTalking && <span className="oc-conv-wave" aria-hidden="true"><i /><i /><i /></span>}
          </button>
        )}
        {chart && (
          <button type="button" className="oc-sb-btn oc-sb-chart oc-chart-fab" aria-expanded={chart.open} aria-controls="oc-chart" onClick={openChart}>
            <Icon name="file" size={18} /><span className="oc-sb-lab">Patient chart</span><span className="oc-sb-lab-s">Chart</span>{chart.n > 0 && <span className="oc-sb-n">{chart.n} empty</span>}
          </button>
        )}
      </div>
      {live && (
        <div ref={sayRef} className={`oc-sb-say ${live.think ? 'oc-sb-say-think' : ''}`} key={live.n} role="status">
          <p>{live.text}</p>
          {live.hint && <p className="oc-sb-say-h">{live.hint}</p>}
          <div className="oc-sb-saybtns">
            {live.brief && <button type="button" className="oc-sb-go" onClick={() => watch(live.brief!.n)}>{live.brief.go}</button>}
            <button type="button" className="oc-sb-ok" onClick={() => setShut(live.n)}>{live.brief ? 'Not now' : live.think ? 'I’m fine' : 'Got it'}</button>
          </div>
        </div>
      )}
    </div>,
    host,
  )
}

/* ---------- 1. The first patient's tour (the Baseline patient): it plays by itself ---------- */
export type TourStop = { sel: string[]; text: string }
const PANEL = ['.cp-grid > .cp-panel:first-child']
/* 26 Nov (Samyak): the first stop on each new kind of page says what that page is and how it works, instead of the
   same "each step's task goes here" every time. the Baseline patient is technical help only: how the page works, never
   what to ask, look for or choose. */
function panelLine(step: Step, mode: HistoryMode): string {
  // 26 Nov (Samyak): one or two short sentences. The first version was "a wall of text".
  switch (step.kind) {
    case 'history':
      return mode === 'ai'
        ? `This is History taking. Talk to ${FIRST} like you would in clinic, and ask as much as you need.`
        : podOf(step.section) ? `This is Inquiry. See how ${FIRST} is today: search for a question, then pick it.` : `This is History taking. Pick a topic, then a question for ${FIRST}. Ask as much as you need.`
    case 'exam': return `This is the Physical exam. Examine ${FIRST} with the methods and tools below.`
    case 'check': return 'Pick every option that fits. The line above the list says how many.'
    case 'radio': return 'One question. Pick the best answer, then submit.'
    case 'either': return 'Two options. Pick one, then submit.'
    case 'labs': return 'Order the tests you want, then open each result to read it.'
    case 'orders': return 'Open each order, choose, then save it.'
    case 'inputs': return 'Find a fluid, set how much and how often, then add it.'
    case 'meds': return 'Find a medicine, set the dose and how often, then add it.'
    case 'tags': return 'Type one or pick it from the list, then submit.'
  }
}
const panelStop = (step: Step, mode: HistoryMode, first: boolean): TourStop =>
  ({ sel: PANEL, text: panelLine(step, mode) + (first ? ' Once you submit a page, you can’t go back.' : '') })
const TOUR: TourStop[] = [
  { sel: ['.cp-grid > .cp-scene', '.cp-grid > :nth-child(2)'], text: `This is ${FIRST}. What you do plays out here, and some results show up here too.` },
  { sel: ['.oc-chart-fab', '#oc-chart'], text: `This is ${FIRST}’s chart. Fill it in as you go. It counts toward your score.` },
  { sel: ['.oc-prof-btn'], text: 'And I’m up here. Click me if you’re stuck, or when you want to stop.' },
]
/** A page's own short tour: what the page is (panelStop), then one How OnCall works answer that points at a part of
 *  it. Finish and Submit are left out now that the page's own line says how to finish. */
function pageStops(step: Step, mode: HistoryMode, phase: Phase): TourStop[] {
  return howTos(step, mode, phase).filter((h) => h.show && !/^(Where is the patient chart|How do I finish|How do I move on|Where do my findings)/.test(h.q)).slice(0, 1).map((h) => ({ sel: h.show!, text: h.a }))
}
/** Long enough to read the line at an easy pace. */
const readMs = (t: string) => Math.min(9000, Math.max(3600, 2200 + t.length * 45))

export function ProfTour({ stops, onDone, show }: { stops: TourStop[]; onDone: () => void; show?: boolean }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [box, setBox] = useState<DOMRect | null>(null)
  const [voiceOn, setVoiceOn] = useVoice()
  // Counts each start of a line (a carry-on after Pause starts the line again), so the bar starts again too.
  const [run, setRun] = useState(0)
  const stop = stops[i]
  useLayoutEffect(() => {
    const find = () => {
      // The first selector that's on screen wins; a selector list ("a, b") lights everything it matches as one.
      const els = stop.sel.map((s) => [...document.querySelectorAll<HTMLElement>(s)].filter((e) => e.getBoundingClientRect().width > 0)).find((l) => l.length) ?? []
      if (els[0]) els[0].scrollIntoView({ block: 'nearest' })
      const rs = els.map((e) => e.getBoundingClientRect())
      if (!rs.length) return setBox(null)
      const x = Math.min(...rs.map((r) => r.left)), y = Math.min(...rs.map((r) => r.top))
      setBox(new DOMRect(x, y, Math.max(...rs.map((r) => r.right)) - x, Math.max(...rs.map((r) => r.bottom)) - y))
    }
    find()
    window.addEventListener('resize', find)
    return () => window.removeEventListener('resize', find)
  }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  const end = () => { if (leaving) return; window.speechSynthesis?.cancel(); setLeaving(true); window.setTimeout(onDone, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320) }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') end() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  // v63: he says each stop aloud and moves on when he's finished it (at reading pace when muted). Pause stops him
  // mid-line; Carry on says that line again.
  useEffect(() => {
    if (paused || leaving) return
    setRun((r) => r + 1)
    return sayAloud(stop.text, voiceOn, () => {
      if (i < stops.length - 1) setI(i + 1)
      else end()
    })
  }, [i, paused, leaving, voiceOn]) // eslint-disable-line react-hooks/exhaustive-deps
  // The card goes beside what it points at (right, left, then below), or in the middle when it points at nothing.
  // 26 Nov (Samyak): on a phone it covered what it was talking about. There it's a small bubble with a pointer, above
  // or below its target, whichever has room (the pattern Medium and How We Feel use on Mobbin).
  const card = useRef<HTMLDivElement>(null)
  const [cardH, setCardH] = useState(150)
  useLayoutEffect(() => { if (card.current) setCardH(card.current.offsetHeight) }, [i, box])
  const phone = innerWidth <= 640
  const W = phone ? Math.min(340, innerWidth - 24) : Math.min(360, innerWidth - 24)
  let style: React.CSSProperties = { left: (innerWidth - W) / 2, top: Math.max(80, innerHeight / 2 - 120) }
  let tip: { side: 'up' | 'down'; x: number } | null = null
  if (box && phone) {
    const gap = 14, edge = 10
    const left = Math.max(12, Math.min(box.left + box.width / 2 - W / 2, innerWidth - 12 - W))
    const above = box.top - gap - cardH, below = box.bottom + gap
    let top: number
    if (above >= edge) { top = above; tip = { side: 'down', x: 0 } }
    else if (below + cardH <= innerHeight - edge) { top = below; tip = { side: 'up', x: 0 } }
    // Nowhere free: sit on the edge with more room, over the least of it.
    else if (box.top > innerHeight - box.bottom) { top = edge; tip = null }
    else { top = innerHeight - edge - cardH; tip = null }
    if (tip) tip.x = Math.max(22, Math.min(box.left + box.width / 2 - left, W - 22))
    style = { left, top }
  } else if (box) {
    const pad = 20
    if (innerWidth > 640 && box.right + pad + W < innerWidth - 12) style = { left: box.right + pad, top: Math.max(76, Math.min(box.top, innerHeight - 240)) }
    else if (innerWidth > 640 && box.left - pad - W > 12) style = { left: box.left - pad - W, top: Math.max(76, Math.min(box.top, innerHeight - 240)) }
    else style = { left: (innerWidth - W) / 2, top: Math.min(box.bottom + pad, innerHeight - 220) }
  }
  return createPortal(
    <div className={`oc-tour ${leaving ? 'oc-tour-out' : ''} ${show ? 'oc-tour-show' : ''}`} role="dialog" aria-modal="true" aria-label={show ? `${PROF_NAME} shows you` : `${PROF_NAME} shows you around`}
      onPointerDown={show ? (e) => { if (!(e.target as HTMLElement).closest('.oc-tour-card')) end() } : undefined}>
      <div className={`oc-tour-dim ${box ? '' : 'oc-tour-dim-none'}`} style={box ? { left: box.left - 10, top: box.top - 10, width: box.width + 20, height: box.height + 20 } : { left: '50%', top: '50%', width: 0, height: 0 }} />
      <div className="oc-tour-card" style={{ ...style, width: W }} key={i} ref={card}>
        {tip && <i className={`oc-tour-tip oc-tour-tip-${tip.side}`} style={{ left: tip.x }} aria-hidden="true" />}
        <div className="oc-tour-h">
          <span className={`oc-coach-me ${!paused && voiceOn ? 'oc-coach-talking' : ''}`} aria-hidden="true">
            <img src={avatar} alt="" />
            <i className="oc-coach-wave"><b /><b /><b /></i>
          </span>
          <strong>{PROF_NAME}</strong>
          {stops.length > 1 && <span className="oc-tour-n">{i + 1} of {stops.length}</span>}
        </div>
        <p aria-live="polite">{stop.text}</p>
        {/* How far through this line he is (reading pace when he's muted). */}
        {!voiceOn && <span className="oc-tour-bar" aria-hidden="true"><i key={run} style={{ animationDuration: `${readMs(stop.text)}ms`, animationPlayState: paused ? 'paused' : 'running' }} /></span>}
        <div className="oc-tour-tools">
          <button type="button" className="oc-coach-icon" onClick={() => setPaused(!paused)} aria-label={paused ? 'Carry on' : 'Pause'} title={paused ? 'Carry on' : 'Pause'} autoFocus>
            <Icon name={paused ? 'play' : 'pause'} size={15} />
          </button>
          <button type="button" className="oc-coach-icon" aria-pressed={voiceOn} onClick={() => setVoiceOn(!voiceOn)} aria-label={voiceOn ? 'Mute him' : 'Turn his voice on'} title={voiceOn ? 'Mute' : 'Unmute'}>
            <Icon name={voiceOn ? 'sound' : 'soundOff'} size={16} />
          </button>
          {i > 0 && !show && <button type="button" className="oc-tour-back" onClick={() => setI(i - 1)}>Back</button>}
          <button type="button" className="oc-tour-got" onClick={end}>{show ? 'Got it' : 'End tour'}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------- v64: his conversation (the Baseline and Guided patients) ----------
   Samyak, 26 Nov: "when the overlay shows up, the professor is talking and has a much more of a bigger presence… like a
   conversation… one-way… a monologue… the professor would ideally look like the ones we have in the debrief… a chat box
   kind of thing… coming from a text message bubble… the professor opens up the notes and then goes through all of that,
   and the student can close that whenever they want." His call tile (the debrief's) on the left; what he says arrives
   one bubble at a time, after a moment of typing, and he says it aloud; your answers are your own bubbles. Walking you
   through a step, his notes sit beside the chat with the part he's on lit. */
const INTRO = {
  base: {
    // Technical help: how the pages work, never what to do medically.
    // 3 Dec (Samyak): Baseline. He says up front that this visit is a baseline: help with OnCall, none with the medicine.
    lines: [`Hi, I’m ${PROF_NAME}.`, `${FIRST}’s visit is your baseline. I won’t help with the medicine; I want to see what you already know.`, 'Want me to show you around each page first? I’ll point out where things are and what to click.'],
    yes: 'Show me around', no: 'I know my way around',
    afterYes: 'Great. Let’s start with this one.', afterNo: 'No problem. If you get lost, just click me at the top.',
  },
  guided: {
    // Medical help: what to do on each step for this patient, from his notes.
    // 1 Dec: his briefings for this rotation were already shown (another the Guided patient in it). Nothing to choose.
    lines: [`Hi, I’m ${PROF_NAME}.`, `I’ll be with you for ${FIRST}’s visit.`, 'I’m here to help you with the medicine: what to ask, what to examine and what to prescribe.', 'Each page has a short briefing under Briefing, whenever you want it.'],
    yes: 'Sounds good', no: '',
    afterYes: 'Great. Let’s start.', afterNo: '',
  },
  /* 30 Nov (Samyak): "the very first case that they do, we open this for the students". The learner's first Guided
     patient 2 (no briefing seen yet). 1 Dec (Samyak: "Before we had the line about them being confident or if they need
     help, I think I would like that back"): he asks again. Yes: each briefing opens by itself on its page. I'm
     confident: none opens by itself; on its page he offers it in one line instead (pointerLine).
     3 Dec (Samyak): the hello now says he helps with the medicine (Baseline before it was interface help only), then
     offers the briefing. Was: "At each new part of the visit, I can open my screen first and take you through a short
     briefing on how to approach it." */
  g2first: {
    lines: [`Hi, I’m ${PROF_NAME}.`, `I’ll be with you for ${FIRST}’s visit.`, 'I’m here to help you with the medicine: what to ask, what to examine and what to prescribe. Before each part of the visit, I can also walk you through how I’d approach it.', 'Would that help, or do you feel confident on your own?'],
    yes: 'Yes, take me through it', no: 'I’m confident',
    afterYes: 'Great. Close it whenever you want to get on with the patient. It picks up where you stopped, under Briefing.', afterNo: 'Sounds good. If you want one, it’s under Briefing on every page.',
  },
  /* 30 Nov (Samyak): the first the Guided patient of a later rotation. The basics were in an earlier rotation, so his
     briefings here are this rotation's part only. */
  g2later: {
    lines: [`Hi, I’m ${PROF_NAME}.`, `I’ll be with you for ${FIRST}’s visit.`, 'I’m here to help you with the medicine.', `Before each part of the visit, I can also walk you through what’s specific to ${ROTATION}.`, 'Would that help, or do you feel confident on your own?'],
    yes: 'Yes, take me through it', no: 'I’m confident',
    afterYes: 'Great. Close it whenever you want to get on with the patient. It picks up where you stopped, under Briefing.', afterNo: 'Sounds good. If you want one, it’s under Briefing on every page.',
  },
}
type Msg = { key: string; who: 'prof' | 'you'; text: string; quick?: boolean }
/** v89: muted, his line arrives word by word in a quick ripple (each word lifts and sharpens in, 28 ms apart), so it
    reads as him saying it without the wait. Screen readers get the whole line. */
function Words({ text }: { text: string }) {
  const words = text.split(' ')
  return (
    <span className="oc-words">
      <span className="oc-sr">{text}</span>
      <span aria-hidden="true">{words.map((w, i) => <span key={i} className="oc-word" style={{ animationDelay: `${i * 28}ms` }}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}</span>
    </span>
  )
}

export function ProfTalk({ step }: { step: Step }) {
  const p = useProf()
  const [voiceOn, setVoiceOn] = useVoice()
  const [thread, setThread] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [talking, setTalking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [ii, setIi] = useState(0) // which hello line he's on
  const [answer, setAnswer] = useState<boolean | null>(null)
  const [ready, setReady] = useState(false) // he's said the last part of his notes
  const [phoneNotes, setPhoneNotes] = useState(false)
  const [hideNotes, setHideNotes] = useState(false)
  const kind = p.intro
  // 1 Dec fix: "You've seen my briefings" only once every briefing has come up in this rotation (opened by itself or
  // watched). Otherwise he asks again: a learner who said "I'm confident", or stopped part-way, hasn't seen them all.
  const resetN = useLecture().resetN // the prototype bar's resets change which hello he gives
  const later = useMemo(() => lecture.newRotation(), [step.id, resetN]) // eslint-disable-line react-hooks/exhaustive-deps
  const all = useMemo(() => lecture.allMet(), [step.id, resetN]) // eslint-disable-line react-hooks/exhaustive-deps
  const base = kind === 'guided' ? (all ? INTRO.guided : later ? INTRO.g2later : INTRO.g2first) : kind ? INTRO[kind] : null
  // 1 Dec, prototype choice: briefings offered in his guide instead of opening by themselves; his hello says so.
  const script = base
  // v67: the walk-through moved to the side panel (ProfSide); this conversation is his hello and question only.
  const briefing = false as boolean
  const notes = notesFor(step)
  const showNotes = briefing && !!notes && !hideNotes
  const sec = briefing ? p.briefSec[p.briefAt] : -2
  const chat = useRef<HTMLDivElement>(null)
  const notesBody = useRef<HTMLDivElement>(null)
  // v71: the box is laid out for everything he'll say before he says it (hidden places for each line), and once you
  // answer its height is held, so neither the box
  // nor his picture grows as lines arrive (Samyak: "the size increases every time… the size of the professor also increases").
  const box = useRef<HTMLElement>(null)
  const [lock, setLock] = useState<number | null>(null)
  const call = useRef<HTMLDivElement>(null)
  const [leaving, setLeaving] = useState(false)
  // v73: the pop-up fades around his picture, then his picture is handed to where he lands (flyIn).
  const leave = (yes: boolean) => {
    if (leaving) return
    profFly = call.current?.getBoundingClientRect() ?? null
    setLeaving(true)
    window.setTimeout(() => { setLeaving(false); prof.introDone(yes) }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240)
  }

  // A new step starts a new conversation.
  useEffect(() => { setLeaving(false); setThread([]); setIi(0); setAnswer(null); setReady(false); setPaused(false); setPhoneNotes(false); setHideNotes(false) }, [step.id])

  // What he says next (null: he's waiting for you).
  let cur: { key: string; text: string; then: () => void } | null = null
  if (kind) {
    const c = script!
    if (ii < c.lines.length) cur = { key: `i${ii}`, text: c.lines[ii], then: () => setIi(ii + 1) }
    else if (answer !== null) {
      const after = answer ? c.afterYes : c.afterNo
      cur = after ? { key: 'after', text: after, then: () => leave(answer) } : null
    }
  } else if (briefing && !ready) {
    cur = { key: `b${p.briefN}-${p.briefAt}`, text: p.brief[p.briefAt], then: () => { if (p.briefAt < p.brief.length - 1) prof.briefNext(); else setReady(true) } }
  }
  const curRef = useRef(cur); curRef.current = cur
  const threadRef = useRef(thread); threadRef.current = thread

  useEffect(() => {
    const c = curRef.current
    if (!c || paused) { setTalking(false); return }
    let stop = () => {}
    let t = 0
    const speak = () => { setTalking(true); stop = sayAloud(c.text, voiceOn, () => { setTalking(false); curRef.current?.then() }, true) }
    if (threadRef.current.some((m) => m.key === c.key)) speak() // carrying on after a pause: he says the line again
    else {
      setTyping(true)
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      t = window.setTimeout(() => { setTyping(false); setThread((th) => [...th, { key: c.key, who: 'prof', text: c.text, quick: !voiceOn }]); speak() }, calm ? 0 : voiceOn ? 220 : 120)
    }
    return () => { clearTimeout(t); stop(); setTalking(false); setTyping(false) }
  }, [cur?.key, paused, voiceOn]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the newest bubble in view, and the part of the notes he's on.
  useEffect(() => { chat.current?.scrollTo({ top: chat.current.scrollHeight, behavior: 'smooth' }) }, [thread.length, typing, ii, answer, ready])
  useEffect(() => { notesBody.current?.querySelector('.oc-notes-on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [sec])

  const open = !!kind || briefing
  useEffect(() => { if (!open) setLock(null) }, [open])
  const close = () => { window.speechSynthesis?.cancel(); if (kind) leave(false); else prof.briefEnd() }
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  if (!open) return null

  const reply = (yes: boolean) => {
    if (!kind) return
    window.speechSynthesis?.cancel()
    if (box.current) setLock(box.current.offsetHeight)
    setThread((th) => [...th, { key: 'you', who: 'you', text: yes ? script!.yes : script!.no }])
    setAnswer(yes)
    // Walk me through it: straight into this step's notes, in the same conversation.
  }
  const asking = kind && ii >= script!.lines.length && answer === null
  const notesPanel = showNotes && notes && (
    <aside className={`oc-conv-notes ${phoneNotes ? 'oc-conv-notes-on' : ''}`} aria-label={`${PROF_NAME}’s guide`}>
      <header><Icon name="books" size={15} /><h3>{notes.title}</h3>
        <button type="button" className="oc-conv-hide" onClick={() => { setHideNotes(true); setPhoneNotes(false) }} aria-label="Hide his guide" title="Hide his guide"><Icon name="x" size={16} /></button>
      </header>
      <div className="oc-notes-body" ref={notesBody}>
        <p className={`oc-notes-lead ${sec === -1 ? 'oc-notes-on' : ''}`}>{notes.lead}</p>
        {notes.sections.map((x, i) => (
          <section key={x.title} className={`oc-notes-sec ${sec === i ? 'oc-notes-on' : ''}`}>
            <h3><span className="oc-notes-n">{i + 1}</span>{x.title}</h3>
            <ul>{x.points.map((pt, j) => typeof pt === 'string' ? <li key={j}>{pt}</li> : <li key={j} className="oc-notes-ex">“{pt.ex}”</li>)}</ul>
            {x.forPatient && <p className="oc-notes-for"><strong>For {FIRST}:</strong> {x.forPatient}</p>}
          </section>
        ))}
      </div>
    </aside>
  )
  return createPortal(
    <div className={`oc-ov oc-conv-ov ${leaving ? 'oc-conv-leaving' : ''}`}>
      <section ref={box} className={`oc-conv ${showNotes ? 'oc-conv-wide' : ''}`} style={lock ? { height: lock } : undefined} role="dialog" aria-modal="true" aria-label={`${PROF_NAME} talks to you`}>
        {/* v76 (Samyak: "the top has this weird empty space… maybe the professor was moved to the top… the right side… also has
            a weird empty space… if you say Professor Bailey on top, do you need to say Prof Bailey at the bottom"): his tile
            sits in the header, like the other person on a call, with his name beside it; the tile's bar says what he's doing
            (not his name again). The chat runs full width under it. His tile is the one he becomes by his notes: a still for
            now, his talking sprite goes here (data-talking). */}
        <header className="oc-conv-head">
          <div className="oc-conv-call" ref={call} data-talking={talking || undefined}>
            <span className="oc-ptile-pic"><img src={deskPhoto} alt="" /></span>
            <span className="oc-conv-tag" aria-live="off">
              {paused ? <><Icon name="pause" size={11} />Paused</>
                : talking ? <><span className="oc-conv-wave" aria-hidden="true"><i /><i /><i /></span>Speaking</>
                : typing ? 'Typing…' : 'Listening'}
            </span>
          </div>
          <div className="oc-conv-who">
            <strong>{PROF_NAME}</strong>
            <span className="oc-conv-status">Your professor</span>
          </div>
          <div className="oc-conv-ctrl" role="group" aria-label="His voice">
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Carry on' : 'Pause'} title={paused ? 'Carry on' : 'Pause'}><Icon name={paused ? 'play' : 'pause'} size={16} /></button>
            <button type="button" aria-pressed={voiceOn} onClick={() => setVoiceOn(!voiceOn)} aria-label={voiceOn ? 'Mute him' : 'Turn his voice on'} title={voiceOn ? 'Mute' : 'Unmute'}><Icon name={voiceOn ? 'sound' : 'soundOff'} size={16} /></button>
          </div>
        </header>
        <div className={`oc-conv-chat ${phoneNotes ? 'oc-conv-chat-off' : ''}`}>
          <div className="oc-conv-thread" ref={chat} aria-live="polite">
            {kind ? (
              <>
                {/* Each of his lines has its place from the start (hidden until he says it), so nothing moves when it arrives. */}
                {script!.lines.map((t, i) => {
                  const saidM = thread.find((m) => m.key === `i${i}`), said = !!saidM
                  return (
                    <div key={i} className="oc-conv-slot">
                      <p key={said ? 's' : 'g'} className={`oc-bubble oc-bubble-prof ${said ? '' : 'oc-conv-ghost'}`} aria-hidden={said ? undefined : true}>
                        {said && <span className="oc-sr">{PROF_NAME}: </span>}{saidM?.quick ? <Words text={t} /> : t}
                      </p>
                      {!said && typing && ii === i && <p className="oc-bubble oc-bubble-prof oc-bubble-typing oc-conv-dots" aria-label={`${PROF_NAME} is typing`}><i /><i /><i /></p>}
                    </div>
                  )
                })}
                {thread.filter((m) => !m.key.startsWith('i')).map((m) => <p key={m.key} className={`oc-bubble oc-bubble-${m.who}`}><span className="oc-sr">{m.who === 'prof' ? `${PROF_NAME}: ` : 'You: '}</span>{m.quick ? <Words text={m.text} /> : m.text}</p>)}
                {typing && ii >= script!.lines.length && <p className="oc-bubble oc-bubble-prof oc-bubble-typing" aria-label={`${PROF_NAME} is typing`}><i /><i /><i /></p>}
              </>
            ) : (
              <>
                {thread.map((m) => <p key={m.key} className={`oc-bubble oc-bubble-${m.who}`}><span className="oc-sr">{m.who === 'prof' ? `${PROF_NAME}: ` : 'You: '}</span>{m.quick ? <Words text={m.text} /> : m.text}</p>)}
                {typing && <p className="oc-bubble oc-bubble-prof oc-bubble-typing" aria-label={`${PROF_NAME} is typing`}><i /><i /><i /></p>}
              </>
            )}
          </div>
          {!(kind && answer !== null) && <div className="oc-conv-foot">
            {asking && kind && (
              <>
                <button type="button" className="oc-conv-reply oc-conv-reply-yes" onClick={() => reply(true)} autoFocus>{script!.yes}</button>
                {script!.no && <button type="button" className="oc-conv-reply" onClick={() => reply(false)}>{script!.no}</button>}
              </>
            )}
            {briefing && (
              <>
                {notes && hideNotes && <button type="button" className="oc-conv-reply" onClick={() => setHideNotes(false)}>See his guide</button>}
                {notes && !hideNotes && <button type="button" className="oc-conv-reply oc-conv-phone" onClick={() => setPhoneNotes(!phoneNotes)}>{phoneNotes ? 'Back to the chat' : 'See his guide'}</button>}
                <button type="button" className={`oc-conv-reply ${ready ? 'oc-conv-reply-yes' : ''}`} onClick={() => prof.briefEnd()} autoFocus={ready}>{ready ? 'I’m ready' : 'Skip to the page'}</button>
              </>
            )}
          </div>}
        </div>
        {notesPanel}
      </section>
    </div>,
    document.body,
  )
}

/* ---------- v67: his notes on the side, and he talks them through (the Guided patient, patient 2) ----------
   Samyak, 26 Nov: "the whole idea is that he's alongside you, not taking over the screen… it can open up on the side
   like we had before with the notes, and the professor can just talk… whenever you're stuck or if you want help… a
   preset of information for them for every step… something on the side that they can open and close and have agency
   over when it starts talking, when it stops." The panel sits on the right while you work. He starts talking when you
   asked him to walk you through (each step); you can pause, go back or on, mute, tap any part to hear it, or close it
   (his card's Notes opens it again, quiet until you press play). */
/** Not shown since 1 Dec (the step notes were dropped; App.tsx no longer renders it). Kept for the record. */
export function ProfSide({ step }: { step: Step }) {
  const p = useProf()
  const [voiceOn] = useVoice()
  const notes = guideOf(step, p.phase)
  const lines = notes?.notes ? linesOf(step) : []
  const open = p.notes && !!notes && p.briefStep === step.id && !p.intro && !p.gate
  // A briefing open in front (or playing in its small player): he waits, and talks through this step's note after.
  const lec = useLecture()
  const busy = lec.open > 0 && (!lec.min || lec.playing)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [talking, setTalking] = useState(false)
  const [heard, setHeard] = useState(false) // he's said something on this step (so his line shows)
  const body = useRef<HTMLDivElement>(null)
  // A walk-through starting (a new step, or a yes) plays from the top; opening Notes yourself doesn't.
  const seenN = useRef(p.briefN)
  useEffect(() => {
    if (p.briefN === seenN.current) return
    seenN.current = p.briefN
    setAt(0); setHeard(false); setPlaying(p.walk === true)
  }, [p.briefN]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!open) setPlaying(false) }, [open])
  useEffect(() => { setSideTalk(talking); return () => setSideTalk(false) }, [talking])
  // v79: its controls live on his tile.
  useEffect(() => () => setRemote(null), [])
  useEffect(() => {
    if (!open || !playing || busy || !lines[at]) { setTalking(false); return }
    setTalking(true); setHeard(true)
    const stop = sayAloud(lines[at].text, voiceOn, () => {
      setTalking(false)
      if (at < lines.length - 1) setAt(at + 1); else setPlaying(false)
    }, true)
    return () => { stop(); setTalking(false) }
  }, [open, playing, at, voiceOn, busy]) // eslint-disable-line react-hooks/exhaustive-deps
  const sec = lines[at]?.sec ?? -2
  useEffect(() => {
    const el = body.current?.querySelector('.oc-notes-on')
    if (el && heard) el.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [sec, heard])
  // v82: from 1200 px up, the guide lies exactly over the chart's column, so Daniel's stage (and the Guide button on it)
  // stays clear. Below that, the chart is a drawer and the guide slides in from the right like it.
  const wide = useWide()
  if (!open || !notes) return null
  const close = () => { window.speechSynthesis?.cancel(); prof.setNotes(false) }
  // Tap a part: he talks about that one.
  const hear = (i: number) => { const k = lines.findIndex((l) => l.sec === i); if (k >= 0) { setAt(k); setPlaying(true) } }
  const lit = heard ? sec : -2
  const ended = heard && !playing && at === lines.length - 1
  if (!lines.length) setRemote(null)
  else setRemote({ at, n: lines.length, playing,
    back: () => { setAt(Math.max(0, at - 1)); setPlaying(true) },
    next: () => { setAt(Math.min(lines.length - 1, at + 1)); setPlaying(true) },
    play: () => { if (ended) { setAt(0); setPlaying(true) } else setPlaying(!playing) } })
  return createPortal(
    <>
    {/* v88: on a phone the guide is a bottom sheet; tap outside it to close. */}
    <div className="oc-pside-scrim" onClick={close} aria-hidden="true" />
    <aside className={`oc-pside ${notes.f ? 'oc-pside-fd' : ''}`} aria-label={`${PROF_NAME}’s guide`}>
      {wide ? (
      <header className="oc-pside-head">
        <h2><Icon name="books" size={15} />{notes.title}</h2>
        <button type="button" className="oc-coach-icon" onClick={close} aria-label="Close his guide" title="Close"><Icon name="x" size={17} /></button>
      </header>
      ) : (
      /* v82 (below 1200 px): his whole portrait (it moves when he talks), the guide's title, and one Pause / Listen button. */
      <header className="oc-gd-head">
        <span className={`oc-gd-face ${talking ? 'oc-gd-talk' : ''}`} aria-hidden="true"><img src={deskPhoto} alt="" /></span>
        <div className="oc-gd-t">
          <h2>{notes.title}</h2>
          <p>{PROF_NAME.replace('Professor ', 'Prof. ')}’s guide</p>
          {lines.length > 0 && <div className="oc-gd-ctrl">
            <button type="button" className="oc-gd-play" onClick={() => { if (ended) { setAt(0); setPlaying(true) } else setPlaying(!playing) }}>
              <Icon name={playing ? 'pause' : 'play'} size={14} />{playing ? 'Pause' : ended ? 'Listen again' : 'Listen'}
            </button>
            {heard && lines.length > 0 && <span>Part {at + 1} of {lines.length}</span>}
          </div>}
        </div>
        <button type="button" className="oc-coach-icon" onClick={close} aria-label="Close his guide" title="Close"><Icon name="x" size={17} /></button>
      </header>
      )}
      {/* What he says, for screen readers and with his voice off; the lit part of the notes is the visible caption. */}
      {heard && lines[at] && <p className="oc-sr" aria-live="polite">{lines[at].text}</p>}
      <div className="oc-notes-body" ref={body}>
        {notes.notes && <>
        <button type="button" className={`oc-notes-lead oc-pside-part ${lit === -1 ? 'oc-notes-on' : ''}`} onClick={() => hear(-1)}>{notes.notes.lead}</button>
        {notes.notes.sections.map((x, i) => (
          <section key={x.title} className={`oc-notes-sec ${lit === i ? 'oc-notes-on' : ''}`}>
            <h3><button type="button" className="oc-pside-part" onClick={() => hear(i)} title="Hear this part"><span className="oc-notes-n">{i + 1}</span>{x.title}</button></h3>
            <ul>{x.points.map((pt, j) => typeof pt === 'string' ? <li key={j}>{pt}</li> : <li key={j} className="oc-notes-ex">“{pt.ex}”</li>)}</ul>
            {x.forPatient && <p className="oc-notes-for"><strong>For {FIRST}:</strong> {x.forPatient}</p>}
          </section>
        ))}
        </>}
      </div>
    </aside>
    </>,
    document.body,
  )
}

/* ---------- The chart reminder (3 Dec; was v63–v82's hold) ----------
   v63 held Finish until this step's part of the chart was filled; v82 made it his pop-up with one button. 3 Dec (Samyak:
   "instead of forcing a student to fill out the patient chart… remind them… they have the option to either stay back
   on the screen to fill out the patient chart or move to the next section"): it reminds and never holds. It names the
   empty fields (never what to write), says the chart is scored, and offers Fill in my chart or Move on. It shows every
   time you leave a part of the chart with fields empty, in every phase, and Don't remind me again stops it for the rest
   of this patient (the next patient reminds again); the end-of-visit check (App.tsx) always lists everything left. */
/** day: the end of a hospital day (26 Nov, Samyak): "before you go to the next day", write that day's SOAP note. */
export function ProfGate({ tab, left, day, onChart, onNext, onClose }: { tab: string; left: string[]; day?: number; onChart: () => void; onNext: () => void; onClose: () => void }) {
  const [voiceOn] = useVoice()
  const { chartQuiet } = useProf()
  const n = left.length
  const title = day ? `Your Day ${day} note isn’t written yet` : `${n} ${n === 1 ? 'field' : 'fields'} in ${tab} ${n === 1 ? 'is' : 'are'} empty`
  const text = 'You can move on and come back to it. The more you write, the higher your Documentation score.'
  // No recorded clip says this yet (11_Backend_Handoff): the browser voice reads it until one is recorded.
  useEffect(() => sayAloud(`${title}. ${text}`, voiceOn, () => {}), []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const empty = <ul className="oc-pop-left" aria-label="Still empty">{left.map((l) => <li key={l}>{l}</li>)}</ul>
  const quiet = (
    <label className="oc-pop-quiet">
      <input type="checkbox" checked={chartQuiet} onChange={(e) => prof.setChartQuiet(e.target.checked)} />
      <span>Don’t remind me again for this patient</span>
    </label>
  )
  return createPortal(<Pop title={title} text={text} extra={empty} btn={day ? 'Write my note' : 'Fill in my chart'}
    onGo={() => { onClose(); onChart() }} alt={{ label: 'Move on', onClick: onNext }} foot={quiet} />, document.body)
}
