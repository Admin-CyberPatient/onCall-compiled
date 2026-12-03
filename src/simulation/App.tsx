// Shell of the simulation: the case (rail, top bar, breadcrumb, three columns), toast, feedback.
// 30 Nov (Samyak: "combine on-call prototype V2 and the simulation so that it all opens up in one prototype"): the
// simulation now runs inside OnCall as the visit for a patient that has one (Daniel Carter, see ./index.ts). OnCall's
// own patient page comes before it (the simulation's copy of that page and of the app frame were removed), Stop for
// today pauses the patient in OnCall, and finishing the visit opens OnCall's debrief. The step is kept in the address
// after the visit's own (#visit-daniel-carter/<step>), so a reload or the jump list lands on the same page.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './icons'
import { Chart } from './Chart'
import { Feedback } from './Feedback'
import { StepView } from './steps'
import { CASE, CASE_KEY, CHART_TABS, DOCTORS, OPTIONAL_AFTER, PATIENT, SECTIONS, STEPS, type ChartTab, podOf } from './data'
import { visitScore } from './visitScore'
import { CHART_NAME, GOTO_EMPTY, emptyFields, type Field } from './ChartOC'
import { SimCtx, modeFor, expected, isRight, sentence, type Answers, type HistoryMode, type Look, type Sim } from './state'
import { OnCallFrame, SECTION_LABEL, Stepper } from './OnCallFrame'
import { ReportHost, SentReports, reportPage } from './report'
import { ProfCoach, ProfDock, ProfGate, ProfOops, ProfStage, ProfTalk, ProfTour, prof, useProf, withYou } from './professor'
import { foundationsOn } from './foundations'
import { Lecture } from './lecture'
import { ROTATION, lecture } from './lectureStore'
import { PHASES, type Phase } from './profHelp'
import { ScreenSwitch, inDeviceFrame } from './device'

type Screen = 'start' | 'feedback' | string // or a step id
type Toast = { n: number; ok: boolean }
// Prototype choice (24 Nov): the OnCall redesign in the app navy or in the patient's rotation colour (Eric → cardio),
// or CyberPatient's simulation as it is today. Remembered in this browser only.
type LookChoice = 'oncall' | 'oncall-cardio' | 'cp'
// 24 Nov (Samyak: "Yes, use cardio colour"): Eric is a Cardiology patient, so the patient page and his visit use the
// rotation's colour by default (01: inside a rotation, that rotation's colour). Navy stays in the switch to compare.
// New storage key, so a remembered "navy" from before doesn't hide the new default.
// 26 Nov (Samyak: "this system-based color thing does not work… too random and too varied… stick to the on-call blue
// for now… make that good first"): every visit opens in the OnCall navy, whatever the patient's rotation. The rotation
// colour stays in the switch only to compare. (Tried the same day and dropped: a plum for Endocrinology, then
// Gastroenterology's orange on Daniel's visit.) New storage key, so earlier choices don't carry over.
const savedLook = (): LookChoice => { try { const v = localStorage.getItem('sim-look-4'); return v === 'cp' || v === 'oncall-cardio' ? v : 'oncall' } catch { return 'oncall' } }
const rotationFor = (v: LookChoice) => (v === 'oncall-cardio' ? CASE.rotation.key : null)
// Set the look before the first paint, so the page never flashes CyberPatient's lime and fades to the OnCall colours.
{
  const v = savedLook(), root = document.documentElement
  root.dataset.look = v === 'cp' ? 'cp' : 'oncall'
  const r = rotationFor(v); if (r) root.dataset.rotation = r
}

// The step after the visit's own address: #visit-daniel-carter/history-1. Nothing after it is the visit's start.
const fromHash = (base: string): Screen => {
  const h = window.location.hash
  const s = h.startsWith(base + '/') ? h.slice(base.length + 1) : ''
  return s === 'feedback' || STEPS.some((x) => x.id === s) ? s : 'start'
}
// The phone and tablet frames run in an about:srcdoc page, which can't rewrite the address; the page still changes.
const setAddress = (h: string) => { try { window.history.replaceState(null, '', h) } catch { /* in the device frame */ } }
const LAST = 'sim-step'
// Whose visit the saved page, answers and chart belong to (the visit's address, e.g. "#visit-shadi-maha"). Every
// patient plays the same case in the prototype, so without this, starting Peter would reopen where Shadi stopped.
const OWNER = 'sim-of'
const owner = (): string | null => { try { return sessionStorage.getItem(OWNER) } catch { return null } }
const lastStep = (): string | null => { try { const v = sessionStorage.getItem(LAST); return v && STEPS.some((s) => s.id === v) ? v : null } catch { return null } }


function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="cp-app">
      <nav className="cp-rail" aria-label="CyberPatient">
        {['home', 'list', 'brain', 'gear', 'books'].map((i) => <button key={i} type="button" aria-label={i}><Icon name={i} size={22} stroke={1.8} /></button>)}
      </nav>
      <div className="cp-main">
        <header className="cp-top">
          <img src="sim/logo.png" alt="CyberPatient" />
          <span className="cp-top-r">
            <button type="button" className="cp-report"><Icon name="bug" size={15} /> Report Issue</button>
            <button type="button" className="cp-ibtn cp-ibtn-box" aria-label="Language"><Icon name="translate" size={18} /></button>
            <button type="button" className="cp-ibtn" aria-label="Notifications"><Icon name="bell" size={19} /></button>
            <button type="button" className="cp-ibtn cp-ibtn-user" aria-label="Profile"><Icon name="user" size={17} /></button>
          </span>
        </header>
        {children}
      </div>
    </div>
  )
}


function kept<T extends object>(k: string): T { try { return JSON.parse(sessionStorage.getItem(k) ?? '{}') as T } catch { return {} as T } }
function keep(k: string, v: object) { try { sessionStorage.setItem(k, JSON.stringify(v)) } catch { /* private window or full */ } }
const SOAP_LABELS: [string, string][] = [['s', 'Subjective'], ['o', 'Objective'], ['a', 'Assessment'], ['p', 'Plan']]

type Props = {
  /** The visit's address in OnCall, e.g. "#visit-daniel-carter". */
  base: string
  /** Stop for today: OnCall pauses the patient (the words name where they stopped). */
  onStop: (where: string) => void
  /** Leave without pausing (the jump list's patient page, or Restart). */
  onExit: () => void
  /** The visit is done: OnCall records the attempt (overall 0–100) and opens the debrief. */
  onFinish: (overall: number) => void
}

// Where the visit opens: the page in the address, else the page this visit was last on (after Stop for today, a reload,
// or a change of screen size, which reopens the app in a frame), else the first page of a new visit. Finishing the
// visit or leaving it from the jump list forgets that page, so the next visit starts fresh.
function opening(base: string): { screen: Screen; fresh: boolean } {
  const mine = owner() === base
  const h = fromHash(base)
  if (h !== 'start') return { screen: h, fresh: !mine }
  const last = mine ? lastStep() : null
  return last ? { screen: last, fresh: false } : { screen: STEPS[0].id, fresh: true }
}

export function App({ base, onStop, onExit, onFinish }: Props) {
  const [open0] = useState(() => {
    const o = opening(base)
    // A new visit starts with an empty chart and no answers.
    // Another patient's saved visit is dropped too (OnCall keeps one paused patient, and warns before starting another).
    if (o.fresh) { try { sessionStorage.removeItem('sim-answers'); sessionStorage.removeItem('sim-chart'); sessionStorage.removeItem(LAST) } catch { /* private window */ } }
    try { sessionStorage.setItem(OWNER, base) } catch { /* private window */ }
    return o
  })
  const [screen, setScreen] = useState<Screen>(open0.screen)
  // 26 Nov (Samyak: "whatever I did on the previous day was not saved"): answers and the chart lived in memory only, so
  // a reload wiped earlier days. They're kept for this browser tab now (sessionStorage); Restart clears them.
  const [answers, setAnswers] = useState<Answers>(() => kept('sim-answers'))
  const [chart, setChartState] = useState<Record<string, string>>(() => kept('sim-chart'))
  useEffect(() => { keep('sim-answers', answers) }, [answers])
  useEffect(() => { keep('sim-chart', chart) }, [chart])
  const [labFocus, setLabFocus] = useState<string | null>(null)
  const [doctor] = useState(DOCTORS[0]) // the voice is chosen on OnCall's patient page; the simulation's first voice for now
  const [historyMode, setHistoryMode] = useState<HistoryMode>('ai') // AI conversation by default (Samyak, 25 Nov: "always default to the AI history taking")
  const [lookChoice, setLookChoice] = useState<LookChoice>(savedLook)
  // The prototype bar can be hidden (Samyak, 25 Nov: "let me hide it"); a small button brings it back. Remembered.
  const [bar, setBarState] = useState(() => { if (inDeviceFrame) return false; try { return localStorage.getItem('sim-bar') !== 'hidden' } catch { return true } })
  const setBar = (on: boolean) => { setBarState(on); try { localStorage.setItem('sim-bar', on ? 'shown' : 'hidden') } catch { /* private window */ } }
  const look: Look = lookChoice === 'cp' ? 'cp' : 'oncall'
  const [tab, setTab] = useState<ChartTab>('History Taking')
  const [toast, setToast] = useState<Toast | null>(null)
  const [visited, setVisited] = useState<string[]>([])
  const times = useRef<Record<string, number>>({})
  const since = useRef(Date.now())

  const step = useMemo(() => STEPS.find((s) => s.id === screen), [screen])
  const { phase, tour, tourN, tourShow, intro, gate } = useProf()

  const go = useCallback((to: Screen) => {
    if (step) times.current[step.id] = (times.current[step.id] ?? 0) + (Date.now() - since.current) / 1000
    since.current = Date.now()
    setLabFocus(null)
    if (to === 'start') { try { sessionStorage.removeItem(LAST) } catch { /* private window */ } onExit(); return }
    setScreen(to)
    setAddress(`${base}/${to}`)
  }, [step, base, onExit])
  // The address follows the page (also on the first one), and the page is remembered for coming back after a pause.
  useEffect(() => {
    if (window.location.hash !== `${base}/${screen}`) setAddress(`${base}/${screen}`)
    if (screen !== 'feedback') { try { sessionStorage.setItem(LAST, screen) } catch { /* private window */ } }
  }, [screen, base])
  // A new visit: the professor starts from the beginning.
  useEffect(() => { if (open0.fresh) { prof.reset(); prof.start() } }, [open0])

  useEffect(() => {
    const h = () => { const s = fromHash(base); if (s !== 'start') setScreen(s) }
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  useEffect(() => { reportPage(step ?? null, screen) }, [step, screen])
  useEffect(() => {
    if (!step) return
    setTab(step.chartTab)
    setVisited((v) => (v.includes(step.id) ? v : [...v, step.id]))
    if (look === 'oncall') prof.enterStep(step, modeFor(step, historyMode))
    // The Progress Notes tab follows the hospital day the learner is on.
    if (podOf(step.section)) setChartState((c) => ({ ...c, podDay: `Day ${podOf(step.section)}` }))
  }, [step])
  useEffect(() => {
    const root = document.documentElement
    root.dataset.look = look
    const r = rotationFor(lookChoice); if (r) root.dataset.rotation = r; else delete root.dataset.rotation
    try { localStorage.setItem('sim-look-4', lookChoice) } catch { /* private window: the choice just isn't remembered */ }
  }, [look, lookChoice])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(t)
  }, [toast])

  const sim: Sim = useMemo(() => ({
    answers, chart, labFocus, setLabFocus, doctor, historyMode, look,
    setAnswer: (id, v) => setAnswers((a) => ({ ...a, [id]: v })),
    setChart: (k, v) => setChartState((c) => ({ ...c, [k]: v })),
  }), [answers, chart, labFocus, doctor, historyMode, look])

  const done = (value: unknown) => {
    if (!step) return
    setAnswers((a) => ({ ...a, [step.id]: value }))
    let next = STEPS.indexOf(step) + 1
    const opt = OPTIONAL_AFTER[step.id]
    if (opt && value === opt.choice && STEPS[next]?.id === opt.skip) next += 1
    // v63 held you in a part of the chart (History Taking, Physical Exam…) until it was filled. 3 Dec (Samyak): it only
    // reminds now, every time you leave a part with fields empty, in every phase, until Don't remind me again (professor.tsx
    // ProfGate; Samyak, 3 Dec: "it should be there for all of them… when they start a new patient, we remind them").
    if (gate?.stepId === step.id) prof.setGate(null)
    // 26 Nov (Samyak): the last page of a hospital day waits for that day's progress note (S, O, A, P), in every phase.
    const day = look === 'oncall' ? podOf(step.section) : 0
    if (day && STEPS[next]?.section !== step.section && prof.shouldRemind() && ['s', 'o', 'a', 'p'].some((k) => !(chart[`pod${day}:${k}`] ?? '').trim())) {
      const to = STEPS[next]
      prof.setGate({ stepId: step.id, tab: 'Progress Notes', day, next: () => { prof.setGate(null); if (to) go(to.id); else finish() } })
      return
    }
    // Every phase (3 Dec, Samyak: Documentation is scored on every patient, not only Guided), and on leaving every page
    // whose part of the chart has empty fields, not only when the next page uses another part (Samyak, 3 Dec: Physical
    // exam → Emergent care, which share the Physical exam part, gave no reminder). Progress notes are left to the day
    // reminder above. Don't remind me again stops this one only; the end-of-visit check below always runs.
    if (look === 'oncall' && STEPS[next] && step.chartTab !== 'Progress Notes' && prof.shouldRemind()) {
      const a2 = { ...answers, [step.id]: value }
      if (emptyFields(chart, a2, step.chartTab, step.section).some((f) => f.tab === step.chartTab)) {
        const to = STEPS[next]
        prof.setGate({ stepId: step.id, tab: step.chartTab, next: () => { prof.setGate(null); setToast({ n: Date.now(), ok: true }); if (to.section !== step.section) prof.sectionDone(step.section); go(to.id) } })
        return
      }
    }
    // The simulation's own toast: plain for unscored steps, "right option" wording only when the key says it was wrong.
    // OnCall: on a question with tries the professor has already said how it went, so the note only says it's saved.
    const tried = look === 'oncall' && (step.kind === 'radio' || step.kind === 'check' || step.kind === 'orders' || (step.kind === 'tags' && !step.custom))
    setToast({ n: Date.now(), ok: tried || !expected(step).length || isRight(step, value) || step.kind === 'history' || step.kind === 'exam' || step.kind === 'labs' })
    if (look === 'oncall' && STEPS[next] && STEPS[next].section !== step.section) prof.sectionDone(step.section)
    // OnCall: before the visit ends, say which chart fields are still empty (never what to write in them).
    if (next >= STEPS.length && look === 'oncall') {
      const left = emptyFields(chart, { ...answers, [step.id]: value }, step.chartTab, step.section)
      if (left.length) { setCheck(left); return }
    }
    if (next < STEPS.length) go(STEPS[next].id); else finish()
  }
  const [check, setCheck] = useState<Field[] | null>(null)
  const [sent, setSent] = useState(false)
  /* 2 Dec (Samyak: "even if I click on reset, there is no feedback… it still shows me the rotation specific guide only"):
     both briefing buttons now say what they did, forget his help-or-confident answer, and reopen the page's briefing. */
  const [barNote, setBarNote] = useState('')
  useEffect(() => { if (!barNote) return; const t = setTimeout(() => setBarNote(''), 6000); return () => clearTimeout(t) }, [barNote])
  const briefingsAs = (later: boolean) => {
    if (later) lecture.laterRotation(); else lecture.reset()
    prof.briefingsReset()
    setBarNote(later ? `Done: as a later rotation. Each briefing plays only ${ROTATION}’s part, where it has one.` : `Done: as a new learner. Each briefing plays the basics first, then ${ROTATION}’s part.`)
  }

  const restart = () => { setAnswers({}); setChartState({}); setVisited([]); times.current = {}; prof.reset(); try { sessionStorage.removeItem(LAST) } catch { /* private window */ } go('start') }
  // The end of the visit: the score from this visit's answers goes to OnCall, which opens the debrief.
  const finish = () => {
    const overall = visitScore(answers)
    setAnswers({}); setChartState({}); prof.reset()
    try { sessionStorage.removeItem('sim-answers'); sessionStorage.removeItem('sim-chart'); sessionStorage.removeItem(LAST) } catch { /* private window */ }
    onFinish(overall)
  }
  const stop = () => onStop(step ? SECTION_LABEL[step.section].toLowerCase() : 'the start')

  const caseView = step && (
    <main className="cp-case">
      {look === 'oncall' ? <Stepper step={step} visited={visited} /> : (
        <div className="cp-crumb">
          <h1>{step.section} | Patient: {PATIENT.name}</h1>
          <span className="cp-crumb-line" />
          <button type="button" className="cp-help-btn" aria-label="Help">?</button>
          <button type="button" className="cp-guide">Guide me</button>
        </div>
      )}
      <div className="cp-grid" data-kind={step.kind}>
        <StepView key={step.id} step={step} done={done} />
        <Chart tab={tab} onTab={setTab} now={step?.chartTab} section={step?.section} stepId={step?.id} />
      </div>
    </main>
  )

  return (
    <SimCtx.Provider value={sim}>
      {look === 'oncall' ? (
        <OnCallFrame showPatient showStop={!!step} onStop={stop} professor={step && <ProfDock step={step} onStop={stop} />}>
          {/* The first patient (Baseline): he shows you round, by himself, then goes away. */}
          {/* v63: Baseline and Guided open with his pop-up; the tour waits for it. */}
          {step && look === 'oncall' && (phase === 'base' || withYou(phase)) && <ProfTalk step={step} />}
          {step && tour && !intro && <ProfTour key={tourN} stops={tour} show={tourShow} onDone={prof.tourDone} />}
          {step && gate && gate.stepId === step.id && !gate.hidden && (
            <ProfGate key={gate.stepId} tab={CHART_NAME[gate.tab as ChartTab] ?? gate.tab} day={gate.day}
              left={gate.day ? SOAP_LABELS.filter(([k]) => !(chart[`pod${gate.day}:${k}`] ?? '').trim()).map(([, l]) => l)
                : emptyFields(chart, answers, gate.tab as ChartTab, step.section).filter((f) => f.tab === gate.tab).map((f) => f.label)}
              onChart={() => { if (gate.day) setChartState((c) => ({ ...c, podDay: `Day ${gate.day}` })); setTab(gate.tab as ChartTab); requestAnimationFrame(() => window.dispatchEvent(new CustomEvent(GOTO_EMPTY, { detail: gate.tab }))) }}
              onNext={gate.next} onClose={() => prof.setGate({ ...gate, hidden: true })} />
          )}
          {/* the Guided patient: he's with you, in a small card of his own that floats over the page. */}
          {/* v82: Guide and Patient chart on the patient's stage (his floating card, ProfCoach, is no longer shown). */}
          {step && look === 'oncall' && <ProfStage step={step} />}
          {/* v84: 1200 px and wider (chart on screen), his card beside his guide, as in v81. */}
          {step && look === 'oncall' && foundationsOn(phase) && <ProfCoach step={step} />}
          {step && look === 'oncall' && <ProfOops />}
          {/* 30 Nov: his Foundations lectures (lecture.tsx): open by themselves the first time, then from Guide. */}
          {step && look === 'oncall' && foundationsOn(phase) && <Lecture step={step} />}
          {screen === 'feedback' && <Feedback times={times.current} visited={visited} onBack={restart} />}
          {caseView}
        </OnCallFrame>
      ) : (
        <Frame>
          {screen === 'feedback' && <Feedback times={times.current} visited={visited} onBack={restart} />}
          {caseView}
        </Frame>
      )}

      {check && (
        <div className="oc-ov" onClick={(e) => { if (e.target === e.currentTarget) setCheck(null) }}>
          <div className="oc-sheet oc-check" role="dialog" aria-modal="true" aria-labelledby="oc-check-h">
            <div className="oc-sheet-intro">
              <h2 id="oc-check-h">{check.length} chart field{check.length === 1 ? ' is' : 's are'} still empty</h2>
              <p>You can finish now. The more you write, the higher your Documentation score.</p>
            </div>
            <ul className="oc-check-l">
              {CHART_TABS.filter((t) => check.some((f) => f.tab === t)).map((t) => {
                const f = check.filter((x) => x.tab === t)
                return <li key={t}><strong>{CHART_NAME[t]}</strong><span>{f.map((x) => x.label).join(', ')}</span></li>
              })}
            </ul>
            <div className="oc-sheet-foot">
              <button type="button" className="oc-btn-2 oc-btn" onClick={() => { setCheck(null); finish() }}>Finish the visit</button>
              <button type="button" className="oc-btn" autoFocus onClick={() => { setCheck(null); requestAnimationFrame(() => window.dispatchEvent(new Event(GOTO_EMPTY))) }}>Go to the chart</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div key={toast.n} className={`cp-toast ${toast.ok ? '' : 'cp-toast-bad'}`} role="status">
          {look === 'oncall' ? (
            <div><span className="oc-toast-i" aria-hidden="true"><Icon name={toast.ok ? 'check' : 'info'} size={16} stroke={2.2} /></span><strong>Submitted.</strong>{!toast.ok && <span> That wasn't the expected answer.</span>}</div>
          ) : (
            <div><strong>Question submitted!</strong>{!toast.ok && <span>You didn't choose the right option.</span>}</div>
          )}
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}><Icon name="x" size={14} /></button>
        </div>
      )}

      <ReportHost />
      {sent && <SentReports onClose={() => setSent(false)} />}

      {/* Prototype control, not part of the simulation: jump straight to any screen. */}
      {!bar && (
        <button type="button" className="cp-jump-show" onClick={() => setBar(true)} aria-label="Show prototype controls" title="Show prototype controls">
          <Icon name="gear" size={16} />
        </button>
      )}
      {bar && <div className="cp-jump" role="group" aria-label="Prototype controls">
        <span>Prototype · jump to</span>
        <select value={screen} onChange={(e) => go(e.target.value)} aria-label="Jump to screen">
          <option value="start">Patient page (leave the visit)</option>
          {SECTIONS.map((sec) => (
            <optgroup key={sec} label={look === 'oncall' ? SECTION_LABEL[sec] : sec}>
              {STEPS.filter((s) => s.section === sec).map((s) => <option key={s.id} value={s.id}>{look === 'oncall' ? sentence(s.title || 'Repeat medications?') : s.title || 'Repeat medications?'}{s.kind === 'either' && s.title ? ' (perform or skip)' : ''}</option>)}
            </optgroup>
          ))}
          <option value="feedback">Feedback page</option>
        </select>
        <span>Patient</span>
        {/* Switching patient starts over: the page reloads with the other case (data.ts reads it once). */}
        <select value={CASE.id} onChange={(e) => { try { localStorage.setItem(CASE_KEY, e.target.value) } catch { /* private window */ } setAddress(base); window.location.reload() }} aria-label="Patient">
          <option value="daniel">Daniel Carter · new assets</option>
          <option value="eric">Eric Thompson</option>
        </select>
        <span>History</span>
        <select value={historyMode} onChange={(e) => setHistoryMode(e.target.value as HistoryMode)} aria-label="History Taking version">
          <option value="click">Choose questions</option>
          <option value="ai">AI conversation</option>
        </select>
        <span>Phase</span>
        <select value={phase} onChange={(e) => prof.setPhase(e.target.value as Phase)} aria-label="Phase (which help the professor gives)">
          {PHASES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <span>Look</span>
        <select value={lookChoice} onChange={(e) => setLookChoice(e.target.value as LookChoice)} aria-label="Design">
          <option value="oncall">OnCall · navy</option>
          <option value="oncall-cardio">{CASE.rotation.key ? `OnCall · ${CASE.rotation.name} colour` : 'OnCall · briefings in a sample colour'}</option>
          <option value="cp">CyberPatient today</option>
        </select>
        <ScreenSwitch />
        <button type="button" className="cp-jump-rep" onClick={() => setSent(true)}>Reports sent</button>
        <button type="button" className="cp-jump-rep" onClick={() => briefingsAs(false)} title="Forget which briefings this learner has seen, as for a new learner">Reset briefings</button>
        <button type="button" className="cp-jump-rep" onClick={() => briefingsAs(true)} title="As a learner in a later rotation: the basics were seen in an earlier one, so each briefing is this rotation's part">As a later rotation</button>
        <button type="button" className="cp-jump-x" onClick={() => setBar(false)} aria-label="Hide prototype controls" title="Hide prototype controls"><Icon name="x" size={14} /></button>
      </div>}
      {/* Above the briefing it reopens, so the confirmation is never hidden behind it. */}
      {barNote && <p className="cp-jump-note" role="status"><Icon name="check" size={14} stroke={2.4} />{barNote}</p>}
    </SimCtx.Provider>
  )
}

