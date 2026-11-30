// The pages before an account (11 Nov, Samyak: "users will do this back to back to back, so I want that whole user
// experience to be similar and cohesive"). One centred column on a plain page: the steps at the top, the charge nurse
// speaking from a small face beside the page's heading, the page's content right under her words, and the buttons
// under that. Onboarding uses it first; Your plan, Sign up, About you and How do you want to start? are to follow.
import { NURSE } from '../data/nurseLook'
import type { ReactNode } from 'react'
import fl from './flow.module.css'

export const FLOW_STEPS = ['You', 'Why', 'Your week', 'Found us', 'Your plan', 'Account'] as const

/** The steps. Done steps are links back to them (this replaces the "Your answers" list beside the questions). */
export function FlowSteps({ at, filled = at + 1, onPick }: { at: number; filled?: number; onPick?: (i: number) => void }) {
  return (
    <nav aria-label="Steps">
      <ol className={fl.steps}>
        {FLOW_STEPS.map((x, i) => {
          const done = i < at, on = i === at
          return (
            <li key={x} className={[fl.step, i < filled ? fl.stepFilled : '', on ? fl.stepOn : ''].join(' ')} aria-current={on ? 'step' : undefined}>
              <span className={fl.bar} aria-hidden="true" />
              {done && onPick
                ? <button type="button" className={fl.stepLink} onClick={() => onPick(i)}>{x}<span className="sr-only"> (done, change)</span></button>
                : <span className={fl.stepName}>{x}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** The charge nurse's line: her face beside the page's heading, with one line under it.
 *  Motion (11 Nov, Samyak: "more delight… an intro for the nurse who introduces herself, and then things pop up"):
 *  `arrive` plays her entrance once (face, a moment of typing, then her words); `nod` changes when the learner answers,
 *  and she gives a small nod; a new `line` comes in as her reply. All of it is decoration over visible content. */
export function NurseSays({ title, line, headingRef, face = 48, transition = false, live = false, arrive = false, nod }: {
  title: ReactNode; line?: ReactNode; headingRef?: React.Ref<HTMLHeadingElement>; face?: number; transition?: boolean; live?: boolean; arrive?: boolean; nod?: string
}) {
  return (
    <div className={[fl.says, arrive ? fl.arrive : ''].join(' ')}>
      <span className={fl.faceWrap}>
        <img key={nod ?? ''} src="nurse-avatar.png" alt={`${NURSE.name}, charge nurse`} className={[fl.face, transition ? fl.vtFace : '', nod ? fl.nod : ''].join(' ')} style={{ width: face, height: face }} />
      </span>
      <div className={[fl.words, transition ? fl.vtWords : ''].join(' ')}>
        {arrive && <span className={fl.typing} aria-hidden="true"><i /><i /><i /></span>}
        <h1 ref={headingRef} tabIndex={-1} className={fl.title}>{title}</h1>
        {line && <p key={typeof line === 'string' ? line : undefined} className={fl.line} aria-live={live ? 'polite' : undefined}>{line}</p>}
      </div>
    </div>
  )
}

/** The column every page of the flow sits in: steps, the page, then its buttons. */
export function FlowPage({ steps, children, bar }: { steps?: ReactNode; children: ReactNode; bar?: ReactNode }) {
  return (
    <div className={fl.page}>
      {steps}
      <div className={fl.body}>{children}</div>
      {bar && <div className={fl.bar2}>{bar}</div>}
    </div>
  )
}
