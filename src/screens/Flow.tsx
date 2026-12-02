// The pages before an account (11 Nov, Samyak: "users will do this back to back to back, so I want that whole user
// experience to be similar and cohesive"). One centred column on a plain page: the steps at the top, the charge nurse
// speaking from a small face beside the page's heading, the page's content right under her words, and the buttons
// under that. Onboarding uses it first; Your plan, Sign up, About you and How do you want to start? are to follow.
import { NURSE } from '../data/nurseLook'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from '../components/basics'
import { TalkingGrace, type Lip } from '../components/TalkingGrace'
import { canSpeak, readGraceVoice, saveGraceVoice, speak, stopSpeaking } from '../components/speech'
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
 *  and she gives a small nod; a new `line` comes in as her reply. All of it is decoration over visible content.
 *  1 Dec (Samyak: "make this profile picture look like the other ones, and also make it so that she can talk"): the
 *  round photo became her talking portrait, a small tile like the intro's and the welcome's, so the intro's tile flies
 *  straight into it. With `talk`, she says it aloud (the welcome's sound setting, on by default) and her mouth moves;
 *  a new `talk` cuts in. The small speaker on the tile mutes her everywhere. Later (Samyak: "only say the heading and
 *  not the subheading"): pages pass only their heading as `talk`; the line under it, and her replies to answers, are
 *  read, not spoken. */
export function NurseSays({ title, line, headingRef, face = 48, transition = false, live = false, arrive = false, nod, talk }: {
  title: ReactNode; line?: ReactNode; headingRef?: React.Ref<HTMLHeadingElement>; face?: number; transition?: boolean; live?: boolean; arrive?: boolean; nod?: string; talk?: string
}) {
  const [voice, setVoice] = useState(() => canSpeak() && readGraceVoice())
  const [talking, setTalking] = useState(false)
  const lip = useRef<Lip>({ text: '', at: 0, t0: 0 })
  useEffect(() => {
    if (!talk || !voice) return
    let on = true
    const t = window.setTimeout(() => on && speak(talk, 'Female', () => { if (on) setTalking(false) }, 0.98, {
      start: () => { if (!on) return; lip.current = { text: talk, at: 0, t0: performance.now() }; setTalking(true) },
      word: (at) => { lip.current = { text: talk, at, t0: performance.now() } },
    }), 350)
    return () => { on = false; clearTimeout(t); stopSpeaking(); setTalking(false) }
  }, [talk, voice])
  const sound = () => { const on = !voice; saveGraceVoice(on); if (!on) { stopSpeaking(); setTalking(false) } setVoice(on) }
  const w = Math.round(face * 1.25)
  return (
    <div className={[fl.says, arrive ? fl.arrive : ''].join(' ')}>
      <span className={fl.faceWrap}>
        <span key={nod ?? ''} role="img" aria-label={`${NURSE.name}, charge nurse`} className={[fl.faceTile, transition ? fl.vtFace : '', nod ? fl.nod : ''].join(' ')} style={{ width: w, height: Math.round(w * 1.2) }} data-talking={talking || undefined}>
          <TalkingGrace talking={talking} lip={lip} />
        </span>
        {talk && canSpeak() && (
          <button type="button" className={[fl.faceSound, voice ? fl.faceSoundOn : ''].join(' ')} onClick={sound} aria-pressed={voice} aria-label={voice ? `Mute ${NURSE.name}` : `Hear ${NURSE.name}`} title={voice ? 'Mute' : 'Listen'}>
            <Icon name="speaker" size={12} />
          </button>
        )}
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
export function FlowPage({ steps, children, bar, center = false }: { steps?: ReactNode; children: ReactNode; bar?: ReactNode; center?: boolean }) {
  return (
    <div className={[fl.page, center ? fl.pageCenter : ''].join(' ')}>
      {steps}
      <div className={fl.body}>{children}</div>
      {bar && <div className={fl.bar2}>{bar}</div>}
    </div>
  )
}
