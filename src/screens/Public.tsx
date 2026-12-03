// Before sign-up (landing, onboarding, your plan, sign up and sign in) plus plans and checkout.
import { NURSE } from '../data/nurseLook'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useApp, useView } from '../state/app'
import { Button, Icon, Portrait, Segmented, Tag } from '../components/basics'
import { Bare } from '../components/Shell'
import { InfoTip } from '../components/InfoTip'
import { HeroPatient } from '../components/Patient'
import { OPEN_ROTATIONS, PATIENTS, ROTATIONS, rotation } from '../data/catalog'
import { CAREERS, CAREER_REPLY, PLACEMENT_WHY, SOURCES, TIMES, WHYS } from '../data/content'
import { REGIONS, usePrice } from '../data/pricing'
import { COUNTRIES, guessCountry } from '../data/countries'
import { Frame } from './Frame'
import { RotationIcon } from '../components/RotationIcon'
import { lookOf, rotationVars } from '../data/rotationLook'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import fl from './flow.module.css'
import st from './settings.module.css'
import { FlowPage, FlowSteps, NurseSays } from './Flow'
import { resetNurseSpot } from './Nurse'
import { AuthSplit } from './Auth'
import { TalkingGrace, type Lip } from '../components/TalkingGrace'
import { canSpeak, readGraceVoice, saveGraceVoice, speak, stopSpeaking } from '../components/speech'

export function Landing() {
  const { go } = useApp()
  return (
    <Bare top={<div className={u.row}><Button variant="link" onClick={() => go('plans')}>Plans</Button><Button variant="secondary" onClick={() => go('signin')}>Sign in</Button></div>}>
      <div className={sc.centerCol} style={{ textAlign: 'center', alignItems: 'center', paddingTop: 96 }}>
        <Tag tone="neutral">Landing page: later</Tag>
        <h1 className={u.h1}>Get better with every patient.</h1>
        <p className={u.small}>Practise on real patients in a virtual hospital, guided step by step.</p>
        <Button variant="learn" onClick={() => go('onboarding')}>Get started</Button>
      </div>
    </Bare>
  )
}

// Only the rotations OnCall has, A–Z (11 Nov, Samyak: take out the ones we don't have: Dermatology, Endocrinology,
// Psychiatry, Emergency medicine).
const NOT_OFFERED = ['endo', 'derm']
const PLACEMENTS = OPEN_ROTATIONS.filter((r) => !NOT_OFFERED.includes(r.id)).map((r) => r.name).sort((a, b) => a.localeCompare(b))
/** The last answer to What do you want to practise first?: she picks (Cardiology, the general start). */
const NOT_SURE = 'Not sure yet'

export function Onboarding() {
  const { go, view, setView } = useApp()
  // -1 = the charge nurse introduces herself and how OnCall works, then 0 career, 1 why, 2 placement follow-up, 3 time,
  // 4 how did you find us.
  const [step, setStep] = useView<number>('obStep', -1)
  const career = view.obCareer as string | undefined
  const why = view.obWhy as string | undefined
  const time = view.obTime as number | undefined
  const placement = view.obPlacement as string | undefined
  const source = view.obSource as string | undefined
  const [other, setOther] = useState('')
  const [otherSrc, setOtherSrc] = useState('')
  // Audit 11 Nov (P1): after Continue or Back, focus moves to the new question (its h1).
  const qRef = useRef<HTMLHeadingElement>(null)
  const firstQ = useRef(true)
  useEffect(() => {
    if (step < 0) return
    if (firstQ.current) { firstQ.current = false; if (document.activeElement && document.activeElement !== document.body) return }
    qRef.current?.focus({ preventScroll: false })
  }, [step])
  const q = step === 0
    ? { ask: 'What best describes you?', whyLine: 'So I can pick patients at the right level.', opts: CAREERS, val: career, set: (v: string) => setView({ obCareer: v }) }
    : step === 1 ? { ask: 'What brings you to OnCall?', whyLine: 'So your first rotation fits.', opts: WHYS, val: why, set: (v: string) => setView({ obWhy: v }) }
      // 11 Nov, Samyak: "What's your placement in?" asked instead as what they want to practise. 1 Dec (Samyak: "we forgot
      // to add… asking them what kind of rotation they want… add a question about that before you select the plan"):
      // asked of everyone now, not only after "Upcoming placement", with Not sure yet for those with no preference.
      : step === 2 ? { ask: 'What do you want to practise first?', whyLine: why === PLACEMENT_WHY ? 'Your placement, or whatever you’d like to learn. I’ll start you there.' : 'Pick the rotation you’re most interested in. I’ll start you there.', opts: [...PLACEMENTS, NOT_SURE], val: placement, set: (v: string) => setView({ obPlacement: v }) }
        : step === 4 ? { ask: 'How did you find us?', whyLine: 'Last one. It helps us know where people hear about OnCall.', opts: SOURCES, val: source, set: (v: string) => setView({ obSource: v }) }
        : { ask: 'How much time can you give each week?', whyLine: 'I’ll turn it into a weekly goal. Patients are never timed.', opts: TIMES.map((t) => t.label), val: time != null ? TIMES[time].label : undefined, set: (v: string) => setView({ obTime: TIMES.findIndex((t) => t.label === v) }) }
  const progressIdx = step === 0 ? 0 : step <= 2 ? 1 : step === 3 ? 2 : 3
  // From the intro to the first question her face and words carry over (View Transitions; a plain cut without them).
  const startQuestions = () => {
    let did = false
    const swap = () => { if (!did) { did = true; flushSync(() => setStep(0)) } }
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { d.startViewTransition(swap); setTimeout(swap, 800) }
    else swap()
  }
  const next = () => {
    if (step === 0) setStep(1)
    else if (step === 1) setStep(2)
    else if (step === 2) setStep(3)
    else if (step === 3) setStep(4)
    else { setView({ ypReady: false }); go('plan') }
  }
  const back = () => setStep(Math.max(-1, step - 1))
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (step < 0) return
      if ((e.target as HTMLElement).tagName === 'INPUT') { if (e.key === 'Enter') next(); return }
      const n = Number(e.key)
      if (q.opts.length <= 9 && n >= 1 && n <= q.opts.length) q.set(q.opts[n - 1])
      if (e.key === 'Enter' && q.val) next()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  if (step < 0) return (
    <Bare top={<Button variant="link" onClick={() => go('signin')}>Sign in</Button>}>
      <NurseIntro onStart={startQuestions} />
    </Bare>
  )
  const reply = step === 0 && career ? CAREER_REPLY[career] : step === 4 && source ? 'Thanks. That’s everything I need. Next, your plan.' : step === 3 && time != null ? (TIMES[time].visits === 1
    // Audit 11 Nov: "Less than 1 hour" used to get "about an hour each", more than the learner said they have.
    ? 'That’s one visit a week, done in short bits. A visit is one patient, from hello to debrief. Stop any time and pick up where you left off. I’ll make it your weekly goal.'
    // Samyak's wording on the canvas (11 Nov).
    : `That’s ${TIMES[time].visits} visits a week. A visit is one patient, from hello to debrief, about an hour. Stop any time and pick up where you left off. I’ll make it your weekly goal.`) : null
  // 11 Nov (Samyak, /impeccable: "clarify and polish the onboarding page"): one column instead of the grey nurse panel
  // beside the answers, so the question and its answers read as one thing. "Your answers" is gone; the done steps at the
  // top go back instead. Answers carry what they mean: each placement its rotation's icon (or "Not open yet"), each
  // amount of time its visits a week.
  const pickStep = (i: number) => setStep([0, 1, 3, 4][i] ?? 0)
  return (
    <Bare top={<Button variant="link" onClick={() => go('signin')}>Sign in</Button>}>
      <FlowPage
        steps={<FlowSteps at={progressIdx} onPick={pickStep} />}
        bar={<>
          {/* No Skip (11 Nov, Samyak's comment bb0d68d9): the answers build the plan, so every question is answered. */}
          <Button variant="link" onClick={back}><Icon name="back" size={16} />Back</Button>
          <Button variant="learn" disabled={!q.val} onClick={next}>Continue</Button>
        </>}
      >
        {/* Separate keys (11 Nov): the same key on both made React keep the old question on screen. */}
        <section aria-label="The charge nurse asks" key={`ask-${step}`}>
          <NurseSays title={q.ask} line={reply ?? q.whyLine} headingRef={qRef} transition={step === 0} live nod={q.val} talk={q.ask} />
        </section>
        <div key={`answers-${step}`} role="radiogroup" aria-label={q.ask} className={[fl.opts, step === 2 ? fl.opts3 : ''].join(' ')}>
          {q.opts.map((o, i) => {
            const on = q.val === o
            const tab = on || (!q.val && i === 0) ? 0 : -1
            // Arrow keys move through the answers and choose, as a radio group should (audit 11 Nov).
            const arrow = (e: React.KeyboardEvent<HTMLButtonElement>) => {
              const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
              if (!d) return
              e.preventDefault()
              const j = (i + d + q.opts.length) % q.opts.length
              q.set(q.opts[j])
              const btns = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=radio]')
              btns?.[j]?.focus()
            }
            const rot = step === 2 ? ROTATIONS.find((r) => r.name === o) : undefined
            const t = step === 3 ? TIMES.find((x) => x.label === o) : undefined
            const sub = t ? (t.visits === 1 ? 'About 1 visit a week' : `About ${t.visits} visits a week`) : null
            return (
              <button key={o} type="button" role="radio" aria-checked={on} tabIndex={tab} className={[u.choice, fl.opt].join(' ')} style={{ '--i': Math.min(i, 8) } as React.CSSProperties} onClick={() => q.set(o)} onKeyDown={arrow}>
                {step === 2 && o !== NOT_SURE && <RotationIcon src={rot ? lookOf(rot.id).image : null} name={o} size={28} />}
                <span className={fl.optText}>{o}{sub && <span className={fl.optSub}>{sub}</span>}</span>
                {on && <span className={fl.tick} aria-hidden="true"><Icon name="check" size={14} stroke={2.5} /></span>}
              </button>
            )
          })}
          {step === 4 && source === 'Something else' && <label className={[u.field, fl.optWide].join(' ')}>Where did you hear about us?<input className={u.input} value={otherSrc} onChange={(e) => setOtherSrc(e.target.value)} autoFocus /></label>}
          {step === 0 && career === 'Something else' && <label className={[u.field, fl.optWide].join(' ')}>Tell me in a few words<input className={u.input} value={other} onChange={(e) => setOther(e.target.value)} autoFocus /></label>}
        </div>
      </FlowPage>
    </Bare>
  )
}

/** The charge nurse introduces herself before the first question (10 Nov, redone 11 Nov and 1 Dec). Cut down later on
 *  1 Dec (Samyak, after a look at how Duolingo, Brilliant and others open: "Do we need to overload them with information
 *  right away?"): her talking portrait, one hello and one line, Let's start. How OnCall works (patients, debrief,
 *  certificate, shifts) is the welcome's job, after the plan, so this page only says who she is and what comes next.
 *  Then (Samyak: "shouldn't this be in the center instead of the top, and then you transition into the first page of
 *  the onboarding smoothly from there?"): one stack in the middle of the page, and on Let's start her portrait flies
 *  up into the small face beside the first question while her words move into its heading (View Transitions).
 *  What she says names no one, so one recorded clip fits everyone. The button works at once; Enter starts too. */
let introPlayed = false
const INTRO_TALK = 'Hi, I’m Grace, the charge nurse. I run the ward. A few quick questions first, then I’ll set up your plan.'
function NurseIntro({ onStart }: { onStart: () => void }) {
  // The entrance plays the first time only; coming Back to the intro shows it at rest (11 Nov).
  const [play] = useState(() => !introPlayed)
  const [voice, setVoice] = useState(() => play && canSpeak() && readGraceVoice())
  const [talking, setTalking] = useState(false)
  const lip = useRef<Lip>({ text: '', at: 0, t0: 0 })
  useEffect(() => { introPlayed = true }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Enter') onStart() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onStart])
  useEffect(() => {
    if (!play || !voice) return
    let live = true
    lip.current = { text: INTRO_TALK, at: 0, t0: performance.now() }
    const t = window.setTimeout(() => live && speak(INTRO_TALK, 'Female', () => { if (live) setTalking(false) }, 0.98, {
      start: () => { if (!live) return; lip.current = { text: INTRO_TALK, at: 0, t0: performance.now() }; setTalking(true) },
      word: (at) => { lip.current = { text: INTRO_TALK, at, t0: performance.now() } },
    }), 500)
    return () => { live = false; clearTimeout(t); stopSpeaking(); setTalking(false) }
  }, [voice]) // eslint-disable-line react-hooks/exhaustive-deps
  const sound = () => { const on = !voice; saveGraceVoice(on); if (!on) { stopSpeaking(); setTalking(false) } setVoice(on) }
  return (
    <FlowPage center>
      <div className={[fl.intro, play ? fl.introPlay : ''].join(' ')}>
        <div className={fl.meet}>
          <figure className={[fl.graceTile, fl.vtFace].join(' ')} data-talking={talking || undefined}>
            <TalkingGrace talking={talking} lip={lip} />
            <figcaption className={fl.graceCap}>
              {talking && <span className={fl.graceWave} aria-hidden="true"><i /><i /><i /></span>}
              <span>{NURSE.name}</span>
              {canSpeak() && (
                <button type="button" className={[fl.graceSound, voice ? fl.graceSoundOn : ''].join(' ')} onClick={sound} aria-pressed={voice} aria-label={voice ? `Mute ${NURSE.name}` : `Hear ${NURSE.name}`} title={voice ? 'Mute' : 'Listen'}>
                  <Icon name="speaker" size={14} />
                </button>
              )}
            </figcaption>
          </figure>
          <div className={[fl.meetWords, fl.vtWords].join(' ')}>
            <h1 tabIndex={-1} className={fl.title}>Hi, I’m {NURSE.name}, your charge nurse.</h1>
            <p className={fl.line}>A few quick questions, then I’ll set up your plan.</p>
            <div className={fl.go}>
              <Button variant="learn" onClick={() => { stopSpeaking(); onStart() }}>Let’s start<Icon name="arrow" size={16} /></Button>
            </div>
          </div>
        </div>
      </div>
    </FlowPage>
  )
}

/** The charge nurse thinking about your plan (10 Nov; 11 Nov on the onboarding column): her small face in a turning
 *  ring where her face sits on every page of the flow, one line at a time as the page's heading, three short bars
 *  filling in, and the plan's outline under it. About 3.3 seconds, then her face and words carry over into "Here's your
 *  plan." Reduced motion: no turning ring, shorter pause. Screen readers hear each line (role="status"). */
function PlanThinking({ lines, onDone }: { lines: string[]; onDone: () => void }) {
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const [i, setI] = useState(0)
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    const t = setTimeout(() => (i < lines.length - 1 ? setI(i + 1) : done.current()), reduce ? 700 : 1100)
    return () => clearTimeout(t)
  }, [i, lines.length, reduce])
  // 1 Dec (Samyak: "all the onboarding should look like this now"): her talking portrait as on the questions, quiet
  // while she thinks (she blinks), with a soft pulse round the tile in place of the turning ring.
  const lip = useRef<Lip>({ text: '', at: 0, t0: 0 })
  return (
    <div className={fl.says}>
      <span className={fl.thinkFace}><span role="img" aria-label={`${NURSE.name}, charge nurse`} className={[fl.faceTile, fl.vtFace].join(' ')} style={{ width: 60, height: 72 }}><TalkingGrace talking={false} lip={lip} /></span></span>
      <div className={[fl.words, fl.vtWords].join(' ')}>
        <h1 className={fl.title} role="status" aria-live="polite" key={i}>{lines[i]}<span className={sc.thinkDots} aria-hidden="true"><i /><i /><i /></span></h1>
        <ol className={fl.thinkBars} aria-hidden="true">{lines.map((l, k) => <li key={l} className={k <= i ? fl.thinkBarOn : ''} />)}</ol>
      </div>
    </div>
  )
}

/** What each step of a rotation means, for the Your plan path (10 Nov). Tries per step follow 01 §7. */
/** 3 Dec: 1 Baseline · 1 Guided · 2 Supervised · 2 Independent. `from` is the phase's first patient, `n` its patients
 *  (0 = the certificate or shifts, drawn as an icon). */
const PHASE_STEPS = [
  { name: 'Baseline', from: 0, n: 1, about: 'Shows what you already know. Your professor helps with how OnCall works, not the medicine, and you get one try at each answer.' },
  { name: 'Guided', from: 1, n: 1, about: 'Your professor helps with the medicine as you go, and you get three tries at each answer.' },
  { name: 'Supervised', from: 2, n: 2, about: 'Less help now, and no hints. You get two tries at each answer.' },
  { name: 'Independent', from: 4, n: 2, about: 'On your own, one try at each answer, like a real shift.' },
  { name: 'Certificate', from: 5, n: 0, about: 'Every skill at the target across your six patients. It puts you on call for this rotation.' },
  { name: 'Shifts', from: 6, n: 0, about: 'Mixed patients from the rotations you’ve finished. You choose who to see first.' },
]

// "Your answers" (10 Nov) was removed 11 Nov: the done steps at the top go back to each question instead.

function planRotation(view: Record<string, unknown>) {
  if (view.planRotation) return { r: rotation(view.planRotation as string), reason: 'Your choice.', fallback: false }
  const pl = view.obPlacement as string | undefined
  if (pl && pl !== NOT_SURE) {
    const r = ROTATIONS.find((x) => x.name === pl)
    if (r) return { r, reason: `You want to practise ${r.name} first, so you’ll start there.`, fallback: false }
    return { r: rotation('cardio'), reason: `${pl} isn’t open yet. Cardiology is a good place to start, with common patients and the basics of everything else.`, fallback: true }
  }
  return { r: rotation('cardio'), reason: 'A good place to start, with common patients and the basics of everything else.', fallback: false }
}

export function YourPlan() {
  const { go, view, setView } = useApp()
  const [pick, setPick] = useView<boolean>('ypPick', false)
  const { r, reason } = planRotation(view)
  const p = PATIENTS[r.patients[0]]
  // 10 Nov, Samyak's comment: how long the rotation takes, from the weekly time they gave (default 3 visits). Six patients
  // are 6 visits at least (one each; 13 Nov: no sign-off patient); week of stop i = floor(i / visits a week) + 1.
  const perWeek = view.obTime != null ? TIMES[view.obTime as number].visits : 3
  const STOPS = 6
  const weeks = Math.ceil(STOPS / perWeek)
  const weekOf = (i: number) => Math.floor(i / perWeek) + 1
  // One strip cell per stop under the path: shaded by week, labelled where a new week starts.
  const wkCell = (i: number, fill = false) => {
    const w = weekOf(i), start = i === 0 || weekOf(i - 1) !== w
    return <span key={i} className={[sc.ypWk, w % 2 ? '' : sc.ypWkAlt, start ? sc.ypWkStart : '', fill ? sc.ypWkFill : ''].join(' ')}>{start ? `Wk ${w}` : ''}</span>
  }
  // 10 Nov, Samyak: "a loading animation right before you show the rotation ... as if we are thinking about it
  // extensively ... maybe the nurse can be the one in that animation". The plan is worked out instantly; this pause is
  // deliberate (11_Backend_Handoff). Shown once, on arriving from the questions.
  const [ready, setReady] = useView<boolean>('ypReady', false)
  const backTo = (st: number) => { setView({ obStep: st, ypPick: false }); go('onboarding') }
  // The done steps go back to their question, as in onboarding.
  const pickStep = (i: number) => backTo([0, 1, 3, 4][i] ?? 0)
  const reveal = () => {
    let did = false
    const swap = () => { if (!did) { did = true; flushSync(() => setReady(true)) } }
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      d.startViewTransition(swap)
      setTimeout(swap, 800) // if the browser never runs the transition (a hidden tab), show the plan anyway
    } else swap()
  }
  const top = <Button variant="link" onClick={() => go('signin')}>Sign in</Button>
  if (!ready) {
    const pl = view.obPlacement && view.obPlacement !== NOT_SURE ? (view.obPlacement as string) : undefined
    const lines = [
      'Reading your answers',
      pl ? `Finding your ${pl} patients` : 'Finding patients at your level',
      'Choosing your first rotation and patient',
    ]
    return (
      <Bare top={top}>
        <FlowPage steps={<FlowSteps at={4} filled={4} onPick={pickStep} />}>
          <PlanThinking lines={lines} onDone={reveal} />
          {/* What is coming, in outline only: no rotation or patient until she has picked them. */}
          <div className={fl.ghost} aria-hidden="true"><span /><span /><span /><span /></div>
        </FlowPage>
      </Bare>
    )
  }
  const pts = r.patients.map((id) => PATIENTS[id])
  const staged = view.ypStaged as string | undefined
  const closePick = () => setView({ ypPick: false, ypStaged: undefined })
  const first = p.name.split(' ')[0]
  const obj = p.sex === 'Male' ? 'him' : p.sex === 'Female' ? 'her' : 'them'
  const pos = p.sex === 'Male' ? 'his' : p.sex === 'Female' ? 'her' : 'their'
  const offered = OPEN_ROTATIONS.filter((x) => !NOT_OFFERED.includes(x.id))
  // 10 Nov, Samyak: "it feels confusing as to what they are getting into ... a better way to explain and showcase your
  // plan" (Uxcel's career path, SchoolAI's three numbered steps). 11 Nov (Samyak, /impeccable: "I do like the information
  // it's providing and how it's doing it, but I just want it to look more cohesive with onboarding"): the same column as
  // the questions. The grey panel and "Your answers" are gone (the done steps go back); "Here's your plan" is her line
  // above the card, as each question is; the card loses its "Recommended for you" label (her line says why) and the
  // patient's capitals label; "Your first visit" is set like "How OnCall works" on the intro.
  return (
    <Bare top={top}>
      <FlowPage
        steps={<FlowSteps at={4} filled={5} onPick={pickStep} />}
        bar={pick
          // 10 Nov, Samyak's comments: while choosing, Back returns to the plan, and the main button changes the
          // rotation (disabled until a different one is picked) instead of saving.
          ? <>
            <Button variant="link" onClick={closePick}><Icon name="back" size={16} />Back to your plan</Button>
            <Button variant="learn" disabled={!staged || staged === r.id} onClick={() => setView({ planRotation: staged, ypPick: false, ypStaged: undefined })}>Change to this rotation</Button>
          </>
          : <>
            <Button variant="link" onClick={() => backTo(4)}><Icon name="back" size={16} />Back to questions</Button>
            <Button variant="learn" onClick={() => go('signup')}>Save my plan</Button>
          </>}
      >
        {pick
          ? <NurseSays transition title="Choose your first rotation." line="Your first patient and your path change with it." talk="Choose your first rotation." />
          // 1 Dec (Samyak: "the nurse can talk a bit more… something more that is generalized to any sort of plan"): what
          // every plan holds, naming no rotation or patient, so one recording fits all.
          : <NurseSays transition title="Here’s your plan." line={`${reason} You can change any of it later.`} talk="Here’s your plan: your first rotation, your first patient, and your path to shifts. You can change any of it later." />}
        {/* 10 Nov, Samyak's comment: the plan card shows the rotation's icon and takes its colour, as everywhere else. */}
        <section className={fl.plan} aria-label="Your first rotation" style={rotationVars(r.id)}>
          <div className={fl.planHead}>
            <h2 className={fl.planRot}><RotationIcon src={lookOf(r.id).image} name={r.name} size={32} />{r.name}</h2>
            {/* 12 Nov (Samyak): on phones the link stays top right, on the rotation's line; "Change rotation" fits there. */}
            {!pick && <Button variant="link" className={fl.planChange} onClick={() => setPick(true)} aria-expanded={false}><span className={fl.long}>Choose another rotation</span><span className={fl.short}>Change rotation</span></Button>}
          </div>
          {pick
            ? <div role="radiogroup" aria-label="Rotations" className={[fl.opts, fl.opts3].join(' ')}>
              {offered.map((x) => {
                const on = x.id === (staged ?? r.id)
                return (
                  <button key={x.id} type="button" role="radio" aria-checked={on} className={[u.choice, fl.opt].join(' ')} onClick={() => setView({ ypStaged: x.id })}>
                    <RotationIcon src={lookOf(x.id).image} name={x.name} size={28} />
                    <span className={fl.optText}>{x.name}</span>
                    {on && <span className={fl.tick} aria-hidden="true"><Icon name="check" size={14} stroke={2.5} /></span>}
                  </button>
                )
              })}
            </div>
            : <>
              {/* 10 Nov, Samyak's comment: "show the first patient they would meet to have more visual hierarchy". */}
              <HeroPatient pt={p} title={`${p.name}, ${p.age}`} meta={<>Your first patient · {p.sex} · Baseline</>} actions={null} />
              {/* 10 Nov, Samyak's comments: each phase's two patients under its name; hover, focus or tap a phase name to
                  hear what it means. The first portrait is the patient above. */}
              <div className={fl.planPath}>
                <div className={fl.planPathHead}>
                  <h3 className={fl.planSub}>Your path to shifts</h3>
                  <span className={fl.planWeeks}><Icon name="calendar" size={16} />About {weeks} {weeks === 1 ? 'week' : 'weeks'}<span className="sr-only"> at {perWeek} {perWeek === 1 ? 'visit' : 'visits'} a week</span></span>
                </div>
                <ol className={[sc.ypPath, fl.railWide].join(' ')} aria-label={`${r.name}, step by step: about ${weeks} ${weeks === 1 ? 'week' : 'weeks'} at ${perWeek} ${perWeek === 1 ? 'visit' : 'visits'} a week`}>
                  {PHASE_STEPS.map((ph) => (
                    <li key={ph.name} className={[sc.ypStage, ph.n === 0 ? sc.ypStageEnd : ph.n === 1 ? sc.ypStageOne : '', ph.name === 'Baseline' ? sc.ypStageBase : ''].join(' ')}>
                      <span className={sc.ypStageName}><InfoTip label={ph.name} trigger={ph.name}>{ph.about}</InfoTip></span>
                      <span className={sc.ypPips}>
                        {ph.n
                          ? pts.slice(ph.from, ph.from + ph.n).map((pt, k) => (
                            <span key={pt.name} className={[sc.ypStop, ph.from + k === 0 ? sc.ypStopHere : ''].join(' ')}>
                              <span className={sc.ypStopImg}><Portrait src={pt.portrait} name={pt.name} /></span>
                              <span className="sr-only">{pt.name}{ph.from + k === 0 ? ', your first patient' : ''}</span>
                            </span>))
                          : <span className={[sc.ypNode, ph.name === 'Shifts' ? sc.ypNodeQuiet : ''].join(' ')} aria-hidden="true"><Icon name={ph.name === 'Certificate' ? 'check' : 'OnCall'} size={18} /></span>}
                      </span>
                      {/* The weeks, under the stops: 6 visits at {perWeek} a week. The certificate comes with the last visit; shifts after, so no week. */}
                      {ph.name !== 'Shifts' && <span className={sc.ypWkRow} aria-hidden="true">{ph.n ? Array.from({ length: ph.n }, (_, k) => wkCell(ph.from + k, k === ph.n - 1)) : wkCell(5, true)}</span>}
                    </li>
                  ))}
                </ol>
                {/* Phones (12 Nov, Samyak, /impeccable: "way too cramped… try a different way of showing this visually that
                    only works for phones"): the same path as a timeline you read down. Each step gets a row: its name and
                    weeks, what it means (the tip text, shown, since there's no hover on a phone), and its patients. */}
                <ol className={fl.rail} aria-label={`${r.name}, step by step: about ${weeks} ${weeks === 1 ? 'week' : 'weeks'} at ${perWeek} ${perWeek === 1 ? 'visit' : 'visits'} a week`}>
                  {PHASE_STEPS.map((ph, g) => {
                    const a = weekOf(ph.from), b = weekOf(ph.from + Math.max(1, ph.n) - 1)
                    const when = ph.n ? (a === b ? `Week ${a}` : `Weeks ${a}–${b}`) : ph.name === 'Certificate' ? `Week ${weekOf(5)}` : 'After the certificate'
                    return (
                      <li key={ph.name} className={[fl.railStep, g === 0 ? fl.railHere : ''].join(' ')}>
                        <span className={fl.railDot} aria-hidden="true" />
                        <div className={fl.railText}>
                          <p className={fl.railName}>{ph.name}<span className={fl.railWk}>{when}</span></p>
                          <p className={fl.railAbout}>{ph.about}</p>
                        </div>
                        <span className={fl.railPics}>
                          {ph.n
                            ? pts.slice(ph.from, ph.from + ph.n).map((pt, k) => (
                              <span key={pt.name} className={[fl.railPic, ph.from + k === 0 ? fl.railPicHere : ''].join(' ')}>
                                <Portrait src={pt.portrait} name={pt.name} />
                                <span className="sr-only">{pt.name}{ph.from + k === 0 ? ', your first patient' : ''}</span>
                              </span>))
                            : <span className={[fl.railIcon, ph.name === 'Shifts' ? fl.railIconQuiet : ''].join(' ')} aria-hidden="true"><Icon name={ph.name === 'Certificate' ? 'check' : 'OnCall'} size={18} /></span>}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            </>}
        </section>
        {/* What one visit is like, in three steps, set like "How OnCall works" on the intro. Real screenshots of the
            simulation could go here later (04_Open_Questions). */}
        {/* 12 Nov (Samyak, /impeccable "clarify"): each step says what you do, in full; on phones they're a numbered
            line you follow down. */}
        {!pick && <section aria-labelledby="yp-visit" className={fl.sec}>
          <h2 id="yp-visit" className={fl.planSub}>Your first visit, step by step</h2>
          <ol className={[fl.how, fl.howSteps].join(' ')}>
            {[
              [`Talk to ${first}`, `Ask about ${pos} symptoms, then examine ${obj}.`],
              ['Make your calls', `Order tests, decide what’s wrong, and treat ${obj}.`],
              ['Get your debrief', 'See what went well and what to try next.'],
            ].map(([t, d]) => <li key={t} className={fl.howItem}><p className={fl.howName}>{t}</p><p className={fl.howText}>{d}</p></li>)}
          </ol>
        </section>}
      </FlowPage>
    </Bare>
  )
}

/** Google and Apple marks for the sign-in buttons (brand marks, as every sign-in page shows them). */
function ProviderMark({ p }: { p: 'google' | 'apple' }) {
  return p === 'google'
    ? <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.8 6.1C12.4 13.6 17.7 9.5 24 9.5z" /><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" /><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.8-6.1z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z" /></svg>
    : <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z" /></svg>
}

/** Sign up and sign in (10 Nov, Samyak: "look at mobbin and look at how other people do sign up and sign in properly").
 *  Same split screen as the questions and the plan: left, the charge nurse and what you're saving (Searchable, Square,
 *  Base44 show the product beside the form); right, one narrow column: Google and Apple first, "or", then email and
 *  password with Show and a live length hint, the switch to the other page under the button, terms at the foot.
 *  Sign in adds Forgot password? on the password row (YNAB, ClickUp), Keep me signed in, and a reset-link step. */
export function SignUp({ mode }: { mode: 'signup' | 'signin' }) {
  const { go, view, setView, setLearner } = useApp()
  // Signing in, up or out starts the charge nurse at the top middle again (11 Nov).
  useEffect(() => { resetNurseSpot() }, [])
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [keep, setKeep] = useState(true)
  const [country, setCountry] = useState(() => (view.suCountry as string | undefined) ?? guessCountry())
  const [school, setSchool] = useState(() => (view.suSchool as string | undefined) ?? '')
  // About you (10 Nov, Samyak: country and university). Occupation dropped (Samyak's comment): "What best describes you?"
  // asks it. 1 Dec (Samyak: "this should go before you make the account… after you make an account, it'll directly take
  // you to the dashboard"): it's the first half of the Account step now, before Create account or Google/Apple, and
  // making the account goes straight to Home. The answers wait in the view until the account exists.
  const details = mode === 'signup' && view.suAboutDone !== true
  const err = view.suError as string | undefined
  const forgot = view.suForgot as boolean | 'sent' | undefined
  const { r } = planRotation(view)
  const goal = view.obTime != null ? TIMES[view.obTime as number].visits : 3
  const first = PATIENTS[r.patients[0]]
  const signup = mode === 'signup'
  const pwOk = pw.length >= 8
  const finishSignup = () => {
    setLearner((x) => ({ ...x, attempts: {}, paused: null, certificates: [], shift: { patients: [], extra: 0 }, pastShifts: [], current: r.id, goal, weekVisits: 0, days: ['', '', '', '', '', 'today', ''], week: 1, plan: 'free', trialEnds: undefined, firstVisit: true, checklistDismissed: false, career: (view.obCareer as string) ?? x.career }))
    // 20 Nov: a new account sees every page's first-visit offer from Grace (the welcome runs on the first Home).
    setLearner((x) => ({ ...x, country: (view.suCountry as string | undefined) ?? country, institution: ((view.suSchool as string | undefined) ?? school).trim() || undefined }))
    // 11 Nov (Samyak: "when in the process do we ask them … the most frictionless place"): sign up goes straight to
    // Home. The free-or-trial question moved there, as a one-time offer after the account exists (Brilliant, Codecademy).
    setView({ modal: null, suError: undefined, suAboutDone: undefined, tipsSeen: {} })
    go('home')
  }
  const saveDetails = () => {
    if (!country) { setView({ suError: 'details' }); return }
    setView({ suError: undefined, suCountry: country, suSchool: school, suAboutDone: true })
  }
  const submit = () => {
    if (!signup) { if (pw === 'wrong' || !pw) { setView({ suError: 'password' }); return } setView({ suError: undefined }); go('home'); return }
    if (!/^\S+@\S+\.\S+$/.test(email)) { setView({ suError: 'email' }); return }
    if (email.startsWith('priya@')) { setView({ suError: 'email-used' }); return }
    if (!pwOk) { setView({ suError: 'short' }); return }
    finishSignup()
  }
  const swap = (to: 'signup' | 'signin') => { setView({ suError: undefined, suForgot: undefined }); go(to === 'signup' ? 'onboarding' : 'signin') }
  const social = () => (signup ? finishSignup() : go('home'))

  // 11 Nov: the steps and the nurse's line on top, as on the questions and the plan. Sign up and About you are the
  // Account step; done steps go back (Your plan to the plan). Sign in has no steps and no nurse: students whose
  // institution uses CyberPatient sign in here too (Samyak, 10 Nov), so it's a plain heading in the same type.
  const pickStep = (i: number) => { if (i === 4) go('plan'); else { setView({ obStep: [0, 1, 3, 4][i] ?? 0 }); go('onboarding') } }
  const steps = signup ? <FlowSteps at={5} filled={5} onPick={pickStep} /> : null
  // 1 Dec (Samyak: "there is no audio for the question about which country… and also there should be audio about
  // saving your plan and making an account"): she says `talk` on About you and Save your plan, naming no one. About
  // you, later (Samyak: "This wording is a bit creepy… she doesn't have to say the heading every time… more human"):
  // she asks the two questions plainly instead of reading the heading.
  const heading = (title: string, line: ReactNode, talk?: string) => signup
    ? <NurseSays title={<span id="su-h">{title}</span>} line={line} talk={talk} />
    : <div className={fl.words}><h1 id="su-h" className={fl.title}>{title}</h1><p className={fl.line}>{line}</p></div>

  // Sign in: forgot password, in place of the form.
  // Forgot password, or (10 Nov, Samyak: CyberPatient's own login has it) Resend invitation for students their school
  // invited. Same two screens each: ask for the email, then Check your email.
  const invite = view.suInvite as boolean | 'sent' | undefined
  const helpKey = forgot ? 'suForgot' : 'suInvite'
  const helpState = forgot ?? invite
  const reset = helpState ? (
    <div className={sc.suForm}>
      {helpState === 'sent' ? <>
        {heading('Check your email', forgot ? <>If {email || 'that email'} has an account, a link to reset your password is on its way.</> : <>If {email || 'that email'} has an invitation, we’ve sent it again.</>)}
        <Button variant="learn" full size="lg" onClick={() => setView({ [helpKey]: undefined })}>Back to sign in</Button>
        <p className={sc.suSwitch}>No email? Check spam, or <button type="button" className={u.link} onClick={() => setView({ [helpKey]: true })}>try again</button></p>
      </> : <>
        {heading(forgot ? 'Reset your password' : 'Resend your invitation', forgot ? 'Enter your email and we’ll send you a link.' : 'Enter the email you were invited with and we’ll send it again.')}
        <form className={sc.suFields} onSubmit={(e) => { e.preventDefault(); if (/^\S+@\S+\.\S+$/.test(email)) setView({ [helpKey]: 'sent', suError: undefined }); else setView({ suError: 'email' }) }} noValidate>
          <label className={u.field}>Email<input className={u.input} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={err === 'email'} />
            {err === 'email' && <span className={u.error}>Enter an email like name@example.com.</span>}</label>
          <Button variant="learn" full size="lg" type="submit">{forgot ? 'Send reset link' : 'Resend invitation'}</Button>
        </form>
        <p className={sc.suSwitch}><button type="button" className={u.link} onClick={() => setView({ [helpKey]: undefined, suError: undefined })}><Icon name="back" size={16} />Back to sign in</button></p>
      </>}
    </div>
  ) : details ? (
    <div className={sc.suForm}>
      {heading('Nearly there.', 'Two quick questions, then you make your account. You can change them any time in Settings.', 'Just two more questions. Which country are you in, and where do you study?')}
      <form className={sc.suFields} onSubmit={(e) => { e.preventDefault(); saveDetails() }} noValidate>
        <label className={u.field}>Country
          <select className={u.select} value={country} onChange={(e) => setCountry(e.target.value)} autoComplete="country-name" aria-invalid={err === 'details' && !country}>
            <option value="" disabled>Your country</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            <option>Another country</option>
          </select>
          {err === 'details' && !country && <span className={u.error}>Choose your country.</span>}
        </label>
        <label className={u.field}><span>University or school <span className={sc.suOptional}>(optional)</span></span>
          <input className={u.input} type="text" autoComplete="organization" value={school} onChange={(e) => setSchool(e.target.value)} placeholder="e.g. University of Toronto" />
        </label>
        <Button variant="learn" full size="lg" type="submit">Continue</Button>
      </form>
    </div>
  ) : null

  const body = reset ?? (
            <div className={sc.suForm}>
              {signup
                ? heading('Save your plan.', <>Make an account and {first.name.split(' ')[0]} is ready for you in {r.name}. Free to start, no card needed.</>, 'Save your plan. Make an account and your first patient is ready for you. It’s free to start.')
                : heading('Welcome back', 'Sign in to pick up where you left off.')}
              {err === 'google' && <p className={u.error} role="alert"><Icon name="info" size={16} />Google sign-in didn’t finish. Try again, or use your email.</p>}
              <div className={sc.suSocial}>
                <Button variant="secondary" full onClick={social} aria-label="Continue with Google"><ProviderMark p="google" />Google</Button>
                <Button variant="secondary" full onClick={social} aria-label="Continue with Apple"><ProviderMark p="apple" />Apple</Button>
              </div>
              <p className={sc.suOr}><span>or with email</span></p>
              <form className={sc.suFields} onSubmit={(e) => { e.preventDefault(); submit() }} noValidate>
                <label className={u.field}>Email<input className={u.input} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={err === 'email' || err === 'email-used'} placeholder="name@example.com" />
                  {err === 'email' && <span className={u.error}>Enter an email like name@example.com.</span>}
                  {err === 'email-used' && <span className={u.error}>That email already has an account. <button type="button" className={u.link} style={{ minHeight: 0 }} onClick={() => swap('signin')}>Sign in instead</button></span>}
                </label>
                <div className={u.field}>
                  <span className={sc.suLabelRow}><label htmlFor="su-pw">Password</label>{!signup && <button type="button" className={u.link} style={{ minHeight: 0 }} onClick={() => setView({ suForgot: true, suError: undefined })}>Forgot password?</button>}</span>
                  <span className={sc.suPw}>
                    <input id="su-pw" className={u.input} type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={err === 'password' || err === 'short'} aria-describedby={signup ? 'su-pw-hint' : undefined} />
                    <button type="button" className={sc.suShow} onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
                  </span>
                  {signup && <span id="su-pw-hint" className={[sc.suHint, pwOk ? sc.suHintOk : ''].join(' ')}><Icon name="check" size={14} stroke={2.5} />At least 8 characters</span>}
                  {err === 'short' && !pwOk && <span className={u.error}>Use at least 8 characters.</span>}
                  {err === 'password' && <span className={u.error}>That password doesn’t match. Try again or reset it.</span>}
                </div>
                {!signup && <label className={sc.suKeep}><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />Keep me signed in</label>}
                <Button variant="learn" full size="lg" type="submit">{signup ? 'Create account' : 'Sign in'}</Button>
              </form>
              {!signup && <p className={sc.suSwitch}>Invited by your school? <button type="button" className={u.link} onClick={() => setView({ suInvite: true, suError: undefined })}>Resend invitation</button></p>}
              <p className={sc.suSwitch}>{signup ? 'Already have an account?' : 'New here?'} <button type="button" className={u.link} onClick={() => swap(signup ? 'signin' : 'signup')}>{signup ? 'Sign in' : 'Create an account'}</button></p>
              {signup && <p className={sc.suTerms}>By creating an account you agree to the Terms of Service and Privacy Policy.</p>}
            </div>
  )

  return (
    <Bare top={signup ? <Button variant="link" onClick={() => swap('signin')}>Sign in</Button> : <Button variant="link" onClick={() => swap('signup')}>Get started</Button>}>
      <AuthSplit rot={signup ? r : ROTATIONS[0]} labelledBy="su-h">
        {steps}
        {body}
      </AuthSplit>
    </Bare>
  )
}

const FEATURES: [string, boolean, boolean][] = [
  ['Baseline and Guided patients in every rotation', true, true],
  // 16 Nov (Samyak): "keep breakdown as free and professors feedback as a premium feature".
  ['A debrief and its Breakdown for every visit', true, true],
  ['Your competency map and My patients', true, true],
  ['The charge nurse', true, true],
  ['Your professor’s feedback on every skill', false, true],
  ['Supervised and Independent patients', false, true],
  ['Certificates and e-portfolio sharing', false, true],
  ['Weekly shifts', false, true],
  ['Compare, Play and Table in Progress', false, true],
]

/** Plans (11 Nov, Samyak: "redesign the plan page … the old one doesn't look anything like our settings page now").
 *  The Settings layout: a back link where the jump list sits, headed groups, quiet boxes with hairline rows. The two
 *  plans side by side, Premium carrying its period and the trial; what's included as rows; prices by region last. */
export function Plans() {
  const { learner: l, go, setView } = useApp()
  const PRICE = usePrice()
  const [period, setPeriod] = useView<'month' | 'year'>('period', 'year')
  const back = <nav aria-label="Back"><ul className={st.index}><li><a href="#settings" onClick={(e) => { e.preventDefault(); go('account') }}><Icon name="back" size={14} />Settings</a></li></ul></nav>
  if (l.plan === 'institution') return (
    <Frame page="plans" nav="account" title="Plans">
      <div className={st.wrap}>{back}<div className={st.groups}>
        <section className={st.group} aria-labelledby="pl-access"><div className={st.groupHead}><h2 id="pl-access" className={st.groupTitle}>Access</h2></div>
          <div className={st.box}><div className={st.row}><div className={st.label}><span className={st.name}>Provided by Western Health Sciences</span><span className={st.hint}>Everything is included, so there’s nothing to choose here.</span></div></div></div></section>
      </div></div>
    </Frame>
  )
  const free = l.plan === 'free'
  const prem = l.plan === 'premium' || l.plan === 'trial'
  const yes = <><Icon name="check" size={18} stroke={2.25} /><span className="sr-only">Included</span></>
  const no = <span className={st.hint}>–<span className="sr-only">Not included</span></span>
  return (
    <Frame page="plans" nav="account" title="Plans">
      <div className={st.wrap}>
        {back}
        <div className={st.groups}>
          <section className={st.group} aria-labelledby="pl-choose" data-tour="plchoose">
            <div className={st.groupHead}>
              <h2 id="pl-choose" className={st.groupTitle}>Free and Premium</h2>
              <p className={st.groupSub}>Everything you do stays yours on either plan.</p>
            </div>
            <div className={st.plans}>
              <div className={[st.planBox, free ? st.planOn : ''].join(' ')}>
                <div className={st.planHead}><span className={st.planName}>Free</span>{free && <Tag tone="neutral">Your plan</Tag>}</div>
                <p className={st.planPrice}>{PRICE.free}</p>
                <p className={st.hint}>The Baseline and Guided patients and their debriefs, in every rotation.</p>
              </div>
              <div className={[st.planBox, prem ? st.planOn : ''].join(' ')}>
                <div className={st.planHead}><span className={st.planName}>Premium</span>{prem ? <Tag tone="learn">{l.plan === 'trial' ? `Trial · ends ${l.trialEnds}` : 'Your plan'}</Tag> : null}</div>
                <p className={st.planPrice}>{period === 'year' ? PRICE.year : PRICE.month}<span className={st.hint}> a {period}</span></p>
                <Segmented small label="Billing period" value={period} onChange={setPeriod} options={[{ id: 'year', label: <>Yearly <Tag tone="learn">{PRICE.saving}</Tag></> }, { id: 'month', label: 'Monthly' }]} />
                <p className={st.hint}>Every patient, certificates and shifts.</p>
                {free
                  ? <Button variant="learn" onClick={() => { setView({ coStep: 'pay', coBack: 'plans' }); go('checkout') }}>Get Premium</Button>
                  : <Button variant="secondary" onClick={() => go('account')}>Manage in Settings</Button>}
                {free && <span className={st.hint}>Cancel any time. Everything you’ve done stays.</span>}
              </div>
            </div>
          </section>

          <section className={st.group} aria-labelledby="pl-what" data-tour="plwhat">
            <div className={st.groupHead}><h2 id="pl-what" className={st.groupTitle}>What’s included</h2></div>
            <div className={st.box}>
              <table className={st.feat}>
                <thead><tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col">Free</th><th scope="col">Premium</th></tr></thead>
                <tbody>{FEATURES.map(([f, a2, b2]) => <tr key={f}><th scope="row">{f}</th><td>{a2 ? yes : no}</td><td>{b2 ? yes : no}</td></tr>)}</tbody>
              </table>
            </div>
          </section>

          <section className={st.group} aria-labelledby="pl-region">
            <div className={st.groupHead}><h2 id="pl-region" className={st.groupTitle}>Prices</h2></div>
            <div className={st.box}>
              <div className={st.row}>
                <div className={st.label}><span className={st.name}>Prices for</span><span className={st.hint}>Example prices. If your school provides access, you won’t see plans at all.</span></div>
                <select className={[u.select, st.control].join(' ')} aria-label="Prices for" value={PRICE.regionId} onChange={(e) => PRICE.setRegion(e.target.value)}>{REGIONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Frame>
  )
}

// Checkout moved to its own file (11 Nov proposal: one page, Stripe Checkout Sessions with Elements).
export { Checkout } from './Checkout'
