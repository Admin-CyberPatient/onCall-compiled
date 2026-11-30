// The OnCall look's frame (24 Nov): a bare visit page as in the OnCall design system (03 §1 "Bare pages"),
// and the section stepper. The patient page before a visit is OnCall's own (screens/PatientPage.tsx). CyberPatient's own frame stays in App.tsx for the "today" look.
import { useRef, useState, type ReactNode } from 'react'
import { Icon } from './icons'
import { LOGO_BEAT, LOGO_WORD } from './logoPaths'
import { CASE, PATIENT, SECTIONS, STEPS, podOf, type Section, type Step } from './data'
import { sentence } from './state'
import { openReport } from './report'
import { StopConfirm } from './professor'

const FIXED_LABEL: Record<string, string> = { 'Initial Assessment': 'Initial assessment', Ancillary: 'Ancillary', Decisions: 'Decisions', 'Send Home': 'Send home' }
/** Section names as learners read them; POD3 is Day 3. */
export const SECTION_LABEL = new Proxy({} as Record<Section, string>, { get: (_, k: string | symbol) => typeof k !== 'string' ? undefined : FIXED_LABEL[k] ?? (podOf(k) ? `Day ${podOf(k)}` : k) })

export function Logo({ width, onHome }: { width: number; onHome?: () => void }) {
  const svg = (
      <svg viewBox="0 0 1937 492" width={width} height={Math.round((width * 492) / 1937)} aria-hidden="true" focusable="false">
        {LOGO_WORD.map((d) => <path key={d.slice(0, 12)} d={d} />)}
        <path d={LOGO_BEAT} stroke="currentColor" strokeWidth={Math.max(0, 2 / (width / 1937) - 19.2)} strokeLinejoin="round" />
      </svg>
  )
  // 30 Nov (Samyak): the logo goes Home, as on every OnCall page. Inside a visit it asks first (the same pop-up as
  // Pause visit, finish later), and Pause keeps the learner's place and goes Home.
  if (onHome) return <button type="button" className="oc-logo oc-logo-btn" onClick={onHome} aria-label="OnCall home" title="OnCall home">{svg}</button>
  return <span className="oc-logo" role="img" aria-label="OnCall by CyberPatient">{svg}</span>
}

/** Bare visit frame: logo, the patient, and one way out. No platform navigation inside a visit. */
export function OnCallFrame({ children, onStop, showPatient, showStop, professor }: { children: ReactNode; onStop: () => void; showPatient: boolean; showStop: boolean; professor?: ReactNode }) {
  const [askHome, setAskHome] = useState(false)
  const logo = useRef<HTMLDivElement>(null)
  return (
    <div className="cp-app oc-app">
      <a className="oc-skip" href="#oc-main">Skip to content</a>
      <header className="oc-top">
        <div ref={logo} className="oc-logo-wrap"><Logo width={104} onHome={showStop ? () => setAskHome(true) : undefined} /></div>
        {askHome && <StopConfirm onKeep={() => { setAskHome(false); logo.current?.querySelector('button')?.focus() }} onStop={() => { setAskHome(false); onStop() }} />}
        {showPatient && (
          <span className="oc-pt">
            <img src={CASE.portrait} alt="" />
            <span><strong>{PATIENT.name}</strong><small>{PATIENT.age} · {PATIENT.sex}</small></span>
          </span>
        )}
        {/* 26 Nov: Report a problem, on every visit page. */}
        <button type="button" className="oc-btn oc-btn-2 oc-btn-sm oc-top-rep" onClick={(e) => openReport({ kind: 'general' }, e.currentTarget)} aria-label="Report a problem" title="Report a problem">
          <Icon name="flag" size={16} stroke={2} /><span>Report a problem</span>
        </button>
        {/* Inside a visit the professor takes this corner, and Stop for today is the first item of his menu (25 Nov). */}
        {professor}
        {!professor && showStop && (
          <button type="button" className="oc-btn oc-btn-2 oc-btn-sm oc-stop" onClick={onStop}>
            <Icon name="pause" size={16} /> Pause visit, finish later
          </button>
        )}
      </header>
      <div id="oc-main" className="oc-body">{children}</div>
    </div>
  )
}

/** Where the learner has been: the sections done (✓), the one they're in, and inside it the pages done and the page
 *  they're on. Nothing ahead is shown, no numbers and no "Step n of m": the path itself is part of the test
 *  (Samyak, 24 Nov: "Day 1, Day 2" told students to send him home on day two; "we don't show the next one"). */
export function Stepper({ step, visited, aside }: { step: Step; visited: string[]; aside?: ReactNode }) {
  /* 26 Nov: stays can run to 10 days, so the hospital days are one item, "Hospital stay · Day 3", on the day you're
     on; still nothing ahead (no "of 10"). */
  const shown = SECTIONS.filter((s, i) => !podOf(s) || !podOf(SECTIONS[i - 1]))
  const keyOf = (s: Section) => (podOf(s) ? 'stay' : s)
  const at = shown.findIndex((s) => keyOf(s) === keyOf(step.section))
  const label = (s: Section, now: boolean) => (podOf(s) ? (now ? `Hospital stay · Day ${podOf(step.section)}` : 'Hospital stay') : SECTION_LABEL[s])
  const pages = STEPS.filter((s) => s.section === step.section && s.title && (s.id === step.id || (visited.includes(s.id) && STEPS.indexOf(s) < STEPS.indexOf(step))))
  return (
    <div className="oc-head">
      <ol className="oc-steps" aria-label="Your visit so far">
        {shown.slice(0, at + 1).map((s, i) => (
          <li key={s} className={i < at ? 'oc-done' : 'oc-now'} aria-current={i === at ? 'step' : undefined}>
            <span className="oc-dot" aria-hidden="true">{i < at && <Icon name="check" size={12} stroke={3} />}</span>
            <span>{label(s, i === at)}{i < at && <span className="oc-sr"> (done)</span>}</span>
          </li>
        ))}
      </ol>
      <ol className="oc-pages" aria-label={`Pages in ${SECTION_LABEL[step.section]}`}>
        {pages.map((p) => (
          <li key={p.id} className={p.id === step.id ? 'oc-page-now' : 'oc-page-done'} aria-current={p.id === step.id ? 'page' : undefined}>
            {p.id !== step.id && <Icon name="check" size={12} stroke={3} />}
            {sentence(p.title)}{p.id !== step.id && <span className="oc-sr"> (done)</span>}
          </li>
        ))}
      </ol>
      {aside}
    </div>
  )
}
