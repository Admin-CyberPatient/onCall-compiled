// Grace's welcome, animated. Two takes, both 20 Nov:
//   1 (Samyak: "use stageshow to make it animated and not at all text heavy"): one visit in three beats on a CSS loop.
//   2 (Samyak: "the intro should be more holistic and not just about the simulation… also talk about the features of the
//     platform", with Mobbin as reference): the Productboard / Dropbox Dash welcome pattern. A short list of what's in
//     OnCall on the left, a live preview of the selected one on the right. One title per feature, one line under the one
//     playing, everything else is shown, not written.
//
// 27 Nov: the list became a path (see FEATURES). Eight entries, each its own scene: the path's five stops (Your rotation ·
// Patients · Debrief · The certificate · Shifts), then Progress · Library · Ask Grace. The list plays by
// itself (each feature's bar fills over 6s; when it ends, the next starts) and any feature can be clicked. Hover or focus
// pauses it. Reduced motion: no autoplay, each scene shows its finished frame. Phones: the list becomes six bars over the
// playing feature's title and line.
// 1 Dec: laid out like the professor's briefing, in light: the scene, Grace's portrait and words, the path along the bottom.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { still } from './motion'
import { canSpeak, readGraceVoice, saveGraceVoice, speak, stopSpeaking } from './speech'
import { TalkingGrace, type Lip } from './TalkingGrace'
import { Icon, Portrait } from './basics'
import { RotationIcon } from './RotationIcon'
import { Certificate, certDate, certId } from './Certificate'
import { Logo } from './Logo'
import { Radar } from './Radar'
import { TARGET } from '../data/catalog'
import { PROFESSOR_PORTRAIT } from '../data/professorLook'
import { rotationVars } from '../data/rotationLook'
import { NURSE } from '../data/nurseLook'
import type { CertificateWording, Patient, RotationId } from '../types'
import w from './welcomeStage.module.css'

/** Illustrative scores: where a first visit starts and where the debriefs take them (all past the target). */
const FROM = [52, 44, 60, 41, 57, 38]
const TO = [86, 82, 90, 81, 88, 84]

/** A pennant: the certificate is the goal the path runs to. */
const FLAG = 'M5 21V4M5 4h12l-2.5 4 2.5 4H5'

/** 27 Nov (Samyak: "I also want a way for people to know the progression… that's your whole loop", then "the
 *  progression should actually look like a progression, with goals and flags"): the list is now a path. The first
 *  STEPS entries are the loop in order (your rotation → its patients → the debrief → the certificate → shifts → your
 *  next rotation), drawn as a trail with a stop each and a flag at the certificate; the rest are always there, so
 *  they sit under the trail as three tiles. Scenes in IN_ROTATION take the rotation's colour; the others are navy.
 *  `{rotation}` in a line is the learner's own rotation. */
/** 1 Dec (Samyak: "she's just reading what she's saying… when you say your rotation as a heading and then you start
 *  talking about rotations, that's not human like"): what's on screen (title + line) and what she says (`talk`) are
 *  now two things. `talk` is written to be heard: she never reads the heading, the stops run on from one another, and
 *  it's phrased the way a charge nurse would say it to a new doctor. `{rotation}` and `{target}` fill in. */
export const FEATURES = [
  // 1 Dec (Samyak: "before we start talking about rotations… we might need introduction from the nurse… you're coming in as
  // a new doctor… introduce herself, introduce the hospital… more human"): she says hello first. Her own words, not a tour
  // guide's: who she is, what she does for you, and that she'll show you how it works.
  // 1 Dec, later (Samyak: "Yes, trim it"): she already said who she is on the onboarding intro, so here she welcomed you
  // to the ward without a second hello. Then (Samyak: "What happened to the nurse introducing herself… Yes, add it
  // back"): she introduces herself again. The hello is the first stretch of her onboarding recording (speech.ts).
  { id: 'hello', icon: 'compass', title: 'Hi, I’m Grace, your charge nurse', short: 'Welcome', line: 'You’re our new doctor, so I’ll book your patients and tell you who to see. Quick tour first.' , talk: 'Hi, I’m Grace, the charge nurse. Welcome to the ward. You’re our new doctor, so I’ll book your patients and tell you who to see. Before your first one, a quick tour.' },
  // 1 Dec (Samyak: "what we show inside certificates makes more sense for the rotation, and what you show inside
  // rotation is more of a general progression system… the nurse introduces herself, we talk about what the overall
  // progression system is, what do you do on this platform, then… how the patients work, how the debrief works, how
  // rotations work, how certificates work, how shifts work, and then other stuff"): the loop map is the overview now,
  // second; the rotation's phases and the certificate each get a stop of their own after the debrief.
  { id: 'path', icon: 'Rotations', title: 'How OnCall works', short: 'How it works', line: 'Rotations are where you learn and shifts are where you perform. Earn a rotation’s certificate and I’ll start putting you on shifts.' , talk: 'Rotations are where you learn, and shifts are where you perform. You start on one rotation and see its patients one at a time. Score well across them and you get that rotation’s certificate. Once you have it, I’ll start putting you on shifts, and you move on to the next rotation.' },
  { id: 'patients', icon: 'chat', title: 'Real patients', short: 'Patients', line: 'I book them in. You talk to them, examine them, order tests, treat them and write it up.' , talk: 'I’ll book your patients in. With each one, you take a history, examine them, order the tests you need, treat them, and write up a note.' },
  // 1 Dec (Samyak: "is anybody going to be confused… do I get an actual human who's going to help me?… the professor
  // changes every time… a better way to talk about the professor so that people don't get unnecessarily nervous"):
  // "one of our professors": not "your" (a person assigned to you) and, later the same day (Samyak: "virtual makes him
  // feel fake… assigned professor makes him feel too real… not be taken out of the immersion"), not "virtual" either.
  // "One of our" covers a different professor each time. The debrief's own note says how the feedback is made.
  // "Six skills", never EPAs, in learner copy (01).
  { id: 'debrief', icon: 'doc', title: 'Your debrief', short: 'Debrief', line: 'After every patient, one of our professors scores your six skills and tells you what to change.' , talk: 'After each patient, one of our professors goes over the visit with you. They score your six skills and tell you what to work on.' },
  // 1 Dec (Samyak: "the student can start with any system… we want this to be pre-recorded and not use ElevenLabs on the
  // spot… remind them that this rotation was set because they selected this in the onboarding"): what she says never
  // names the rotation, so one recorded clip fits every learner and every rotation added later. The name is on screen
  // (her words, the badge, the scene); she points at it and says where it came from: their sign-up answers.
  { id: 'rotation', icon: 'Rotations', title: 'Your rotation', short: 'Rotations', line: 'You’re on {rotation}, from what you told me when you signed up. Six patients: your baseline, then less help each time.' , talk: 'I’ve put you on the rotation you see here, from your sign-up answers. It has six patients. The first is your baseline, to see what you already know. Then you get a lot of help, then less, and the last two you do on your own.' },
  { id: 'certificate', icon: FLAG, title: 'The certificate', short: 'Certificate', line: `Get ${TARGET}% in every skill to earn the certificate. Only your best try with each patient counts. The certificate opens shifts.` , talk: 'To earn the certificate, get {target} percent in all six skills. Only your best try with each patient counts, so seeing someone again can’t lower your score. The certificate goes on your portfolio, and it opens shifts.' },
  { id: 'shifts', icon: 'OnCall', title: 'Shifts', short: 'Shifts', line: 'Shifts are where you perform. Once you have the certificate, I send you a few patients at once, and each rotation you finish adds more.' , talk: 'Shifts are where you perform. Once you have the certificate, I’ll start putting you on shifts. On a shift I send you a few patients at once, and each rotation you finish adds more.' },
  { id: 'progress', icon: 'Progress', title: 'Progress and portfolio', short: 'Progress', line: 'Your scores over time, and a page of your certificates you can share.' , talk: 'Your scores go on your Progress page, with your certificates beside them. You can share your certificates with anyone.' },
  { id: 'library', icon: 'Library', title: 'Library', short: 'Library', line: 'Articles and videos to read up on anything from a debrief.' , talk: 'If a debrief sends you off to read up on something, the Library has articles and videos on it.' },
  { id: 'grace', icon: 'compass', title: 'Ask Grace', short: 'Ask Grace', line: 'I’m on every page if you need me. Click Show me where to start and I’ll take you to your first patient.' , talk: 'If you get stuck, or aren’t sure who to see next, ask me. I’m on every page. That’s the tour. Click Show me where to start and I’ll take you to your first patient.' },
] as const
/** How many of FEATURES get a stop of their own on the bar: her hello, how it works, then the six parts of it. */
const STEPS = 7
/** The bar under the scene: one per stop, then one for everything after them. */
const STOPS = [...FEATURES.slice(0, STEPS).map((x) => x.short), 'And more']
const stopOf = (k: number) => Math.min(k, STEPS)

/** How the phases differ, as 01 has it now: tries per step (Baseline 1 · Guided 3 · Supervised 2 · Independent 1) and how much the
 *  professor helps (Guided: he shows you round, then guides you through the visit; after that, help with how the
 *  controls work only, which every phase has). 1 Dec (Samyak: "what do you mean start over is crossed out… instead of
 *  hints… we changed how medical guidance works… I think you're allowed to retry the same case as many times as you
 *  want"): the Hints and Start over rows went. Start over only meant restarting a paused visit; any rotation patient
 *  can be seen again any time, in every phase, so it isn't a difference between phases. `help` 2 · 1 · 0 is how much. */
// 1 Dec, later (Samyak: "watches… just sounds creepy… remove the face and just say professor guides you, professor
// observes… the face itself is too small"): words only, no face.
// 3 Dec (Samyak): 1 Baseline · 1 Guided · 2 Supervised · 2 Independent. Baseline shows you around OnCall but gives no
// medical help and one try, so its help reads 'Shows you around' on a dashed outline (`help` 'base'), never a tint.
const PHASES = [
  { name: 'Baseline', from: 0, n: 1, tries: 1, help: 'base', helpText: 'Shows you around' },
  { name: 'Guided', from: 1, n: 1, tries: 3, help: 2, helpText: 'Professor guides you' },
  { name: 'Supervised', from: 2, n: 2, tries: 2, help: 1, helpText: 'Professor observes' },
  { name: 'Independent', from: 4, n: 2, tries: 1, help: 0, helpText: 'On your own' },
]
const patientsOf = (ph: (typeof PHASES)[number]) => (ph.n === 1 ? `Patient ${ph.from + 1}` : `Patients ${ph.from + 1}–${ph.from + ph.n}`)
/** Where each phase's station sits on the welcome map's top line (x in the 480-wide map), and its half-width. */
const STATION_X = [146, 196, 263, 341]
const triesText = (n: number) => `${n} ${n === 1 ? 'try' : 'tries'}`

/** The visit, start to finish, named as the six skills the debrief scores. */
const VISIT = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']
// When each step of the visit starts (s). 20 Nov (Samyak: "history taking goes on way too quickly, users dont have any
// time to read it"): History holds 5s for its three chat lines, every other step 2.6s; each panel leaves 0.25s before the next.
// 1 Dec (Samyak: "there is still this dull moment before you move on"): the next stop now starts as soon as Grace
// finishes, so the visit is fitted to her line (about 14s): History still holds its 4.4s, every other step 2s.
const AT = [0, 4.4, 6.4, 8.4, 10.4, 12.4]
const panelAt = (k: number) => ({ '--t': `${AT[k]}s`, '--out': `${(AT[k + 1] ?? AT[k] + 3) - AT[k] - 0.25}s` }) as CSSProperties

/** 20 Nov (Samyak: "add the current date in there to make it look more real"): the Monday of this week, e.g. "Week of 16 Nov". */
const weekOf = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return `Week of ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` }

const IN_ROTATION: string[] = ['path', 'patients', 'debrief', 'rotation', 'certificate']

const at = (t: number) => ({ '--t': `${t}s` } as CSSProperties)
/** A place on the path's 480 × 300 map. */
const pos = (x: number, y: number): CSSProperties => ({ left: `${(x / 480) * 100}%`, top: `${(y / 300) * 100}%` })

type Props = { onEnd?: (ended: boolean) => void; learnerName: string; learnerFullName: string; rotationId: RotationId; patient: Patient; rotationName: string; rotationIcon: string | null; rotationPatients: Patient[]; shiftPatients: Patient[]
  /** The rotation's library shelf, shown (not spoken) on the Rotations stop: kind, title and the kind's icon path. */
  rotationLibrary?: { kind: string; title: string; icon: string }[]
  /** The rotation's certificate wording (data/content.ts → certificateFor), for the Certificate stop. */
  certificate?: CertificateWording }

/** Grace's voice. 20 Nov: "Listen to Grace", off until pressed. 1 Dec (Samyak: "she does talk by herself"): on from the
 *  start, like the professor in his briefings; the sound button turns her off, and that choice is remembered in this
 *  browser. She reads each stop's title and line and the next stop starts when she finishes, so her voice sets the
 *  pace. A browser that won't speak before the first click (most of them) keeps the pace by the clock and she starts
 *  at the first click. Prototype: the browser's voice. Production: recorded clips (11_Backend_Handoff). */
const readVoice = readGraceVoice
const saveVoice = saveGraceVoice
const lineOf = (k: number, rotation: string) => FEATURES[k].line.replace('{rotation}', rotation)
const spoken = (k: number, rotation: string) => FEATURES[k].talk.replace('{rotation}', rotation).replace('{target}', String(TARGET))
const talkSecs = (text: string) => Math.max(5, text.split(/\s+/).length / 2.5 + 1)
/** How long a stop lasts when she isn't speaking (sound off, or a browser that won't speak yet). */
const LENGTH: Record<string, number> = { hello: 7, path: 9, patients: 15, debrief: 10 }

/** 1 Dec (Samyak: "the nurse doesn't have as big an impact as we would want… the way we did it inside the lecture
 *  page", then "move the path to the bottom, make it light mode, and she does talk by herself"): the welcome is laid
 *  out like the professor's briefing (simulation/lecture.tsx), in light. The scene is the slide, on the left. Grace is
 *  on the right as a full portrait with what she's saying under her. The path runs along the bottom as the progress:
 *  the five stops joined by a line that fills, the way back, then the three things that are always there; beside it,
 *  back, pause, next and sound. Tablet: her column narrows. Phone: the scene on top, Grace as a small tile beside her
 *  words, the path as markers without names. */
export function WelcomeStage(props: Props) {
  const [i, setI] = useState(0)
  const [voice, setVoice] = useState(() => canSpeak() && readVoice())
  const [paused, setPaused] = useState(false)
  const [talking, setTalking] = useState(false)
  // The browser refused to speak before a click: she starts at the first one.
  const [retry, setRetry] = useState(0)
  // 1 Dec (Samyak: "once she's done talking, you go back and loop, which is not what we want. Unless the student decides
  // to reset this by themselves, we won't loop"): after her last line it stops there, on Show me where to start.
  const [ended, setEnded] = useState(false)
  const { onEnd } = props
  useEffect(() => { onEnd?.(ended) }, [ended, onEnd])
  const blocked = useRef(false)
  const lip = useRef<Lip>({ text: '', at: 0, t0: 0 })
  const f = FEATURES[i]
  const line = lineOf(i, props.rotationName)
  const say = spoken(i, props.rotationName)
  // With her voice, a stop lasts as long as her line (Samyak, 1 Dec: "the section goes on for longer even if the nurse
  // has stopped talking"); the bar is an estimate and the real end of her line is what moves it on.
  const secs = voice ? talkSecs(say) : LENGTH[f.id] ?? 6
  const next = () => { if (i >= FEATURES.length - 1) setEnded(true); else setI(i + 1) }
  const goTo = (k: number) => { setEnded(false); setPaused(false); setI(k) }
  useEffect(() => {
    if (!voice || paused || ended) { stopSpeaking(); setTalking(false); return }
    let live = true
    const t0 = Date.now()
    const t = setTimeout(() => {
      const text = say
      lip.current = { text, at: 0, t0: performance.now() }
      speak(text, 'Female', () => {
        if (!live) return
        setTalking(false)
        const took = Date.now() - t0
        // Over at once: the browser didn't speak. Keep the clock's pace, and try again at the first click.
        const silent = took < 1200
        blocked.current = silent
        // Next stop as soon as she's finished (a short breath), or on the clock if the browser didn't speak.
        setTimeout(() => live && next(), silent ? Math.max(500, secs * 1000 - took) : 450)
      }, 0.98, {
        start: () => { if (live) { lip.current = { text, at: 0, t0: performance.now() }; setTalking(true) } },
        word: (at) => { lip.current = { text, at, t0: performance.now() } },
      })
    }, 120)
    return () => { live = false; clearTimeout(t) }
  }, [voice, i, paused, retry, ended]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const go = () => { if (blocked.current) { blocked.current = false; setRetry((n) => n + 1) } }
    window.addEventListener('pointerdown', go)
    return () => { window.removeEventListener('pointerdown', go); stopSpeaking() }
  }, [])
  const sound = () => { const on = !voice; setVoice(on); saveVoice(on) }
  const seg = (k: number, cls = '') => (
    <span className={[w.seg, cls, k < i || (ended && k === i) ? w.segDone : ''].join(' ')} aria-hidden="true">
      {k === i && !ended && <i key={`${i}-${voice}-${retry}`} style={{ animationDuration: `${secs}s` }} onAnimationEnd={() => { if (!voice) next() }} />}
    </span>
  )
  const state = talking ? 'Speaking' : paused && !ended ? 'Paused' : 'Charge nurse'
  return (
    <div className={[w.stage, paused ? w.paused : ''].join(' ')}>
      <div className={w.field} aria-hidden="true" style={rotationVars(IN_ROTATION.includes(f.id) ? props.rotationId : null)}>
        <div key={f.id} className={w.scene}><Scene id={f.id} {...props} /></div>
      </div>

      {/* 1 Dec, later (Samyak: "this bottom section is way too crowded and too confusing"): the path is one plain row of
          six stops under the scene, like a video's progress. The five stops of the loop, then "And more" for Progress,
          Library and Ask Grace. The way back to Next rotation is the first scene's job, not the bar's. Back and next
          are gone (the stops do that); pause and sound sit on Grace's name plate, since they're about her. */}
      <ol className={w.path} aria-label="How OnCall works">
        {STOPS.map((s, k) => {
          const on = stopOf(i) === k
          return (
            <li key={s} className={[w.stop, stopOf(i) > k ? w.passed : ''].join(' ')}>
              <button type="button" className={w.item} aria-current={on ? 'step' : undefined} aria-label={k < STEPS ? (k === 0 ? `Meet ${NURSE.name}` : FEATURES[k].title) : 'And more: Progress, Library and Ask Grace'} onClick={() => goTo(k)}>
                <span className={w.node} />
                <span className={w.name}>{s}</span>
              </button>
              {k < STEPS ? seg(k) : i >= STEPS && seg(i, w.segHidden)}
            </li>
          )
        })}
      </ol>

      <aside className={w.grace} aria-label={`${NURSE.name}, the charge nurse`}>
        <figure className={w.cam} data-talking={talking || undefined} data-grace-cam>
          <TalkingGrace talking={talking} lip={lip} />
          <figcaption>
            <span className={w.who}>
              <strong>{NURSE.name}</strong>
              <span>{talking && <span className={w.wave} aria-hidden="true"><i /><i /><i /><i /></span>}{state}</span>
            </span>
            <span className={w.ctls} role="group" aria-label={`${NURSE.name}’s welcome`}>
              {ended
                ? <button type="button" className={w.ctl} aria-label="Play the welcome again" title="Play again" onClick={() => goTo(0)}><Icon name="restart" size={15} /></button>
                : <button type="button" className={w.ctl} aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play' : 'Pause'} onClick={() => setPaused((x) => !x)}><Icon name={paused ? 'play' : 'pause'} size={15} /></button>}
              {canSpeak() && <button type="button" className={[w.ctl, voice ? '' : w.ctlOff].join(' ')} aria-pressed={voice} aria-label={voice ? `Turn ${NURSE.name}’s voice off` : `Turn ${NURSE.name}’s voice on`} title={voice ? 'Sound on' : 'Sound off'} onClick={sound}><Icon name="speaker" size={15} /></button>}
            </span>
          </figcaption>
        </figure>
        <p key={i} className={w.say} aria-live="polite"><strong>{f.title}</strong>{line}</p>
      </aside>
    </div>
  )
}

/** The badge's two lines: the first name the learner goes by, and the rest of their full name under it. */
const nameParts = (first: string, full: string) => {
  const f = full.trim()
  if (f.toLowerCase().startsWith(first.toLowerCase() + ' ')) return { first, last: f.slice(first.length).trim() }
  const [a, ...rest] = f.split(/\s+/)
  return { first: a || first, last: rest.join(' ') }
}

function Scene({ id, patient: p, learnerName, learnerFullName, rotationId, rotationName, rotationIcon, rotationPatients, shiftPatients, rotationLibrary = [], certificate }: Props & { id: string }) {
  const badge = nameParts(learnerName, learnerFullName)
  // 20 Nov (Samyak: "the real patients shows only history taking… talk about the full continuum of care"): the whole
  // visit, one step every 1.5s, named as the six skills you're scored on. Only the talking has real words; the rest is
  // what you do there (examine, order, plan, prescribe, write), with filler where the content would be.
  // 27 Nov (Samyak: "just with a look, people can understand what they're supposed to do… goals and flags"): the whole
  // loop as one circuit. Out along the top: your rotation, its six patients in their four phases (3 Dec). Round the bend to the
  // flag, the certificate. Back along the foot: shifts, which open there. Then the dotted way home to the start, your
  // next rotation. The line runs the circuit once; each patient comes into colour as it reaches them, the flag is
  // planted, shifts unlock, and the way back lights up. No scores and no ticks: on a first visit nothing here is done yet.
  // 1 Dec: her hello. Your hospital badge comes down on its lanyard: you, new doctor, on your first rotation, with her
  // as your charge nurse. Only the learner's own name and rotation. Later (Samyak: "we never ask people to upload their
  // profile pictures… not needed at all"): no photo or initials; the name is the badge, set large, with an access strip
  // along its foot like a hospital key card.
  if (id === 'hello') return (
    // 1 Dec, later (Samyak: "the top part needs a lot of work. It should have the OnCall logo… the name… something that
    // makes it look interesting"): a navy head with the real OnCall logo and the slot punched through it, the logo's C
    // and heartbeat drawn large and faint across its corner as the accent; the name, large, on white; the rotation and
    // charge nurse; the role band at the foot. The stray heartbeat line and the small icon went.
    <div className={w.hang}>
      <span className={w.strap} />
      <div className={w.badge}>
        <span className={w.badgeHead}>
          <span className={w.badgeSlot} />
          <span className={w.badgeMark} aria-hidden="true"><Logo variant="mark" width={190} tone="white" label="" /></span>
          <Logo variant="stacked" width={118} tone="white" label="OnCall by CyberPatient" />
        </span>
        <span className={w.badgeWho}>
          {/* 1 Dec (Samyak: "do we need to show the full name of the student or just their first name… see what it would
              look like if somebody who has a long name makes an account"): a staff ID carries the full name, so the badge
              does; the heading and Grace keep the first name. The first name is set large on its own line (a step smaller
              when it's long), the surname under it, wrapping only between words or after a hyphen, so no name ever
              breaks mid-word. */}
          <strong className={[w.badgeName, badge.first.length > 9 ? w.badgeNameLong : ''].join(' ')}>{badge.first}</strong>
          {badge.last && <span className={w.badgeLast}>{badge.last}</span>}
          <span className={w.badgeSub}>Virtual hospital</span>
        </span>
        <span className={w.badgeRows}>
          <span><em>Rotation</em><b><RotationIcon src={rotationIcon} name={rotationName} size={18} />{rotationName}</b></span>
          <span><em>Charge nurse</em><b>{NURSE.name}</b></span>
        </span>
        <span className={w.badgeBand}>New doctor</span>
      </div>
    </div>
  )
  if (id === 'path') {
    const LEN = 280 + Math.PI * 85 + 140
    const when = (d: number) => 0.5 + 3.2 * (d / LEN)
    return (
      <div className={[w.card, w.mapCard].join(' ')}>
        <div className={w.head}><RotationIcon src={rotationIcon} name={rotationName} size={34} /><strong>{rotationName}</strong><span className={w.weekChip}>Your first rotation</span></div>
        <div className={w.mapFit}><div className={w.map}>
          <svg viewBox="0 0 480 300" className={w.mapSvg}>
            <path d="M100 58H380A85 85 0 0 1 380 228H240" className={w.mapBed} />
            <path d="M240 228H100A85 85 0 0 1 100 58" className={w.mapBack} />
            <path d="M100 58H380A85 85 0 0 1 380 228H240" pathLength={1} className={w.mapGo} />
            <path d="M7 151l8-9 8 9" className={w.mapArrow} />
          </svg>
          <span className={[w.mapAt, w.mapTag].join(' ')} style={pos(100, 21)}>You start here</span>
          <span className={[w.mapAt, w.mapStart].join(' ')} style={pos(100, 58)}><RotationIcon src={rotationIcon} name={rotationName} size={40} /></span>
          {/* 1 Dec (Samyak: "the profile pictures need some sort of definition… everything looks very floaty… not enough
              proper spacing… they blend in too much with the background… doesn't look like they're part of
              gastroenterology"): the six patients sit in three stations on the line, one per phase, two faces each, ringed
              in the rotation's colour. Each station pops up as the line reaches it and its two patients drop in; once the
              line is done, your first patient's ring pulses twice: that's who you see first. */}
          {/* A narrow map (phone) has no room for three names under three stations: one line names them in order. */}
          <span className={[w.mapAt, w.mapPhases].join(' ')} style={{ ...pos(255, 96), ...at(when(150)) }}>{PHASES.map((ph) => ph.name).join(' · ')}</span>
          {PHASES.map((ph, g) => {
            const cx = STATION_X[g]
            const t = when(cx - (ph.n === 1 ? 18 : 35) - 100)
            return (
              <Fragment key={ph.name}>
                <span className={[w.mapAt, w.mapPod, ph.help === 'base' ? w.mapPodBase : ''].join(' ')} style={{ ...pos(cx, 58), ...at(t) }}>
                  {rotationPatients.slice(ph.from, ph.from + ph.n).map((x, k) => (
                    <span key={x.id} className={[w.mapFace, g === 0 && k === 0 ? w.mapFirst : ''].join(' ')} style={at(t + 0.15 + k * 0.16)}><Portrait src={x.portrait} name={x.name} /></span>
                  ))}
                </span>
                <span className={[w.mapAt, w.mapPhase].join(' ')} style={{ ...pos(cx, 94), ...at(t + 0.3) }}>{ph.name}</span>
              </Fragment>
            )
          })}
          <span className={[w.mapAt, w.mapLabel, w.mapRight].join(' ')} style={pos(430, 143)}>Certificate<em>Every skill {TARGET}%</em></span>
          <span className={[w.mapAt, w.mapGoal].join(' ')} style={{ ...pos(465, 143), ...at(when(280 + Math.PI * 42.5)) }}><Icon name={FLAG} size={20} stroke={2} /></span>
          <span className={[w.mapAt, w.mapGoal, w.mapShift].join(' ')} style={{ ...pos(240, 228), ...at(when(LEN)) }}><Icon name="lock" size={18} stroke={2} /><Icon name="OnCall" size={19} stroke={2} /></span>
          <span className={[w.mapAt, w.mapLabel, w.mapUnder].join(' ')} style={pos(240, 274)}>Shifts<em>Open with your first certificate</em></span>
          <span className={[w.mapAt, w.mapLabel, w.mapLeft].join(' ')} style={pos(44, 147)}>Next rotation<em>More rotations, more shifts</em></span>
        </div></div>
      </div>
    )
  }
  if (id === 'patients') return (
    <div className={[w.card, w.visitCard].join(' ')}>
      <div className={w.head}><span className={w.face}><Portrait src={p.portrait} name={p.name} /></span><strong>{p.name}, {p.age}</strong></div>
      <div className={w.visit}>
        <ol className={w.steps}>
          {VISIT.map((v, k) => <li key={v} className={w.stepRow} style={at(AT[k])}><span className={w.stepDot}><Icon name="check" size={10} stroke={3} /></span>{v}</li>)}
        </ol>
        <div className={w.panels}>
          <div className={w.panel} style={panelAt(0)}>
            <span className={w.panelHead}>{VISIT[0]}</span>
            <p className={[w.bubble, w.them].join(' ')}>{p.complaint}</p>
            <p className={[w.bubble, w.you, w.in].join(' ')} style={at(1.2)}>When did it start?</p>
            <p className={[w.bubble, w.them, w.in].join(' ')} style={at(2.4)}>About a week ago. I’ve been more tired than usual too.</p>
          </div>
          <div className={w.panel} style={panelAt(1)}>
            <span className={w.panelHead}>{VISIT[1]}</span>
            <span className={w.chips}>{['Head', 'Chest', 'Abdomen', 'Legs'].map((c) => <span key={c} className={[w.chip, c === 'Abdomen' ? w.chipOn : ''].join(' ')} style={at(AT[1] + 0.5)}>{c}</span>)}</span>
            <span className={[w.finding, w.in].join(' ')} style={at(AT[1] + 0.9)}><strong>Abdomen</strong>Soft, mildly tender, no mass felt.</span>
            <span className={[w.done, w.in].join(' ')} style={at(AT[1] + 1.4)}><Icon name="check" size={14} stroke={2.5} />Findings noted</span>
          </div>
          <div className={w.panel} style={panelAt(2)}>
            <span className={w.panelHead}>{VISIT[2]}</span>
            {['Blood work', 'Urine test', 'Imaging'].map((t, k) => <span key={t} className={[w.order, w.in].join(' ')} style={at(AT[2] + 0.3 + k * 0.4)}><Icon name="doc" size={14} />{t}<em>Ordered</em></span>)}
          </div>
          <div className={w.panel} style={panelAt(3)}>
            <span className={w.panelHead}>{VISIT[3]}</span>
            {[['Referral', 'Added to plan'], ['Follow-up in one week', 'Booked'], ['When to come back sooner', 'Explained']].map(([t, e], k) => <span key={t} className={[w.order, w.in].join(' ')} style={at(AT[3] + 0.3 + k * 0.4)}><Icon name="arrow" size={14} />{t}<em>{e}</em></span>)}
          </div>
          <div className={w.panel} style={panelAt(4)}>
            <span className={w.panelHead}>{VISIT[4]}</span>
            {[['Allergies', 'Checked'], ['Medication, dose and how often', 'Prescribed'], ['Advice on diet and fluids', 'Given']].map(([t, e], k) => <span key={t} className={[w.order, w.in].join(' ')} style={at(AT[4] + 0.3 + k * 0.4)}><Icon name="pulse" size={14} />{t}<em>{e}</em></span>)}
          </div>
          <div className={w.panel} style={panelAt(5)}>
            <span className={w.panelHead}>{VISIT[5]}</span>
            {/* 20 Nov (Samyak: "its fine if we write down something here… it just looks weird"): a real note, built from the
                patient's own details and the steps above, so it fits whichever patient comes first. */}
            <span className={w.note}>
              {[
                ['S', `${p.age}-year-old ${p.sex === 'Female' ? 'woman' : p.sex === 'Male' ? 'man' : 'patient'}: “${p.complaint}” More tired than usual.`],
                ['O', 'Abdomen examined, findings noted.'],
                // 1 Dec (Samyak: "you only have SOP. Shouldn't it be SOAP?"): the assessment, written without naming a
                // diagnosis (never outside the debrief, 01), so it fits whichever patient comes first.
                ['A', 'Differential narrowed by the history and exam. Tests to confirm.'],
                ['P', 'Blood work and imaging ordered. Medication started, referral made, follow-up booked.'],
              ].map(([k, t], n) => <span key={k} className={[w.noteLine, w.in].join(' ')} style={at(AT[5] + 0.2 + n * 0.35)}><b>{k}</b>{t}</span>)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
  if (id === 'debrief') return <DebriefScene patient={p} />
  // 20 Nov, take 2 (Samyak: "not using the full space… the progression system is not clear and the type of help we give
  // them is also not clear… make a lot of those things visual"). A track you can read left to right: the six patients
  // in four phases (3 Dec), a line filling through them to the certificate, then Shifts. Under each phase, the same three kinds
  // of help, each one switching off as you go (tries per step 3 · 2 · 1, hints, start over), so the help stepping back
  // is something you see, not read. The certificate column says what it takes and what it opens.
  if (id === 'rotation') return (
    <div className={[w.card, w.rotCard].join(' ')}>
      <div className={w.head}><RotationIcon src={rotationIcon} name={rotationName} size={34} /><strong>{rotationName}</strong></div>
      <div className={w.ladder}>
        {PHASES.map((ph) => <span key={ph.name} className={w.phaseName}>{ph.name}<em>{patientsOf(ph)}</em></span>)}

        <div className={w.track}>
          <span className={w.trackLine}><i /></span>
          {PHASES.map((ph) => (
            <span key={ph.name} className={w.pair}>
              {rotationPatients.slice(ph.from, ph.from + ph.n).map((x, k) => (
                <span key={x.id} className={[w.step, ph.help === 'base' ? w.stepBase : ''].join(' ')} style={at(0.5 + (ph.from + k) * 0.45)}>
                  <span className={w.stepFace}><Portrait src={x.portrait} name={x.name} /></span>
                  <span className={w.tick}><Icon name="check" size={12} stroke={3} /></span>
                </span>
              ))}
            </span>
          ))}
        </div>

        {/* Two rows under the phases, both getting less each time: how much the professor helps (the tint fades with
            it), and tries per step (the dots). Nothing is struck out: every row says what you do get. */}
        {PHASES.map((ph, g) => (
          <span key={'help' + g} className={[w.help, w['help' + ph.help], w.in].join(' ')} style={at(0.5 + g * 0.9)}>
            <span>{ph.helpText}</span>
          </span>
        ))}
        {PHASES.map((ph, g) => (
          <span key={'tries' + g} className={[w.help, w.helpTries, w.in].join(' ')} style={at(0.7 + g * 0.9)}>
            <span className={w.pips}>{[0, 1, 2].map((n) => <i key={n} className={n < ph.tries ? w.pipOn : undefined} />)}</span>
            <span>{triesText(ph.tries)}<span className={w.aStep}> per answer</span></span>
          </span>
        ))}
      </div>
      {/* Phone (1 Dec, Samyak: "the design needs a bit of a change for the phone"): four columns don't fit, so the phases
          stack as rows, each with its two patients, the professor's help and the tries, then the certificate. */}
      <ol className={w.phaseList}>
        {PHASES.map((ph, g) => (
          <li key={ph.name} className={[w.phaseRow, w['help' + ph.help], w.in].join(' ')} style={at(0.4 + g * 0.6)}>
            <span className={w.rowFaces}>{rotationPatients.slice(ph.from, ph.from + ph.n).map((x) => <span key={x.id} className={w.stepFace}><Portrait src={x.portrait} name={x.name} /></span>)}</span>
            <span className={w.rowText}><strong>{ph.name}</strong><span>{ph.helpText}</span></span>
            <span className={w.rowTries}><span className={w.pips}>{[0, 1, 2].map((n) => <i key={n} className={n < ph.tries ? w.pipOn : undefined} />)}</span>{triesText(ph.tries)}</span>
          </li>
        ))}
      </ol>
      {/* 1 Dec, later (Samyak: "so much empty space at the bottom… show there visually that rotations also have like
          library or educational material… you don't have to talk about it"): the rotation's own shelf, shown only. */}
      {rotationLibrary.length > 0 && (
        <div className={[w.rotLib, w.in].join(' ')} style={at(3.2)}>
          <span className={w.rotLibHead}><Icon name="Library" size={16} />In this rotation’s library</span>
          <ul className={w.rotLibList}>
            {rotationLibrary.slice(0, 3).map((m, k) => (
              <li key={m.title} className={[w.rotLibItem, w.in].join(' ')} style={at(3.4 + k * 0.2)}>
                <span className={w.rotLibKind}>
                  <span className={w.rotLibIcon} aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={m.icon} /></svg></span>
                  {m.kind}
                </span>
                <strong className={w.rotLibTitle}>{m.title}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
  // 1 Dec, later (Samyak: "instead of the bar graph… show the competency map, a radar… show the radar increasing from
  // nothing to the 80% mark, and also show the certificate, and then also say that the shifts are opening"): the skill
  // map climbs from the centre past the target ring; then the real certificate (the Portfolio one, with your name)
  // lands beside it, and Shifts open under it.
  if (id === 'certificate') {
    const SCORES = [86, 82, 90, 81, 88, 84]
    return (
      <div className={[w.card, w.certCard].join(' ')}>
        <div className={w.head}><RotationIcon src={rotationIcon} name={rotationName} size={34} /><strong>{rotationName}</strong><span className={w.weekChip}>Best try with each patient</span></div>
        <div className={w.certGrid}>
          <div className={w.certRadar}>
            <Radar scores={SCORES.map((v) => ({ score: v, n: 1 }))} noLegend target={TARGET} animKey="welcome-cert"
              caption={`Your six skills, each past the ${TARGET}% target ring.`} />
          </div>
          <div className={w.certSide}>
            {certificate && (
              <div className={[w.certDoc, w.in].join(' ')} style={at(1.3)}>
                <Certificate preview rotationName={rotationName} wording={certificate} icon={rotationIcon} name={learnerFullName} date={certDate(0)} verifyId={certId(rotationId)} target={TARGET} onCall />
              </div>
            )}
            <span className={[w.certOpens, w.in].join(' ')} style={at(2)}><Icon name="OnCall" size={18} />Shifts open</span>
          </div>
        </div>
      </div>
    )
  }
  if (id === 'shifts') return (
    <div className={w.card}>
      <div className={w.head}><span className={w.headIcon}><Icon name="OnCall" size={18} /></span><strong>This week’s shift</strong><span className={w.weekChip}><Icon name="calendar" size={14} />{weekOf()}</span></div>
      <ul className={w.board}>
        {shiftPatients.slice(0, 3).map((x, k) => (
          <li key={x.id} className={[w.boardRow, w.in, k === 1 ? w.pick : ''].join(' ')} style={at(0.3 + k * 0.45)}>
            <span className={w.face}><Portrait src={x.portrait} name={x.name} /></span>
            <span className={w.boardText}><strong>{x.name}, {x.age}</strong><span>{x.complaint}</span></span>
            {k === 1 && <span className={[w.firstPill, w.in].join(' ')} style={at(2.3)}>See first</span>}
          </li>
        ))}
      </ul>
    </div>
  )
  // 20 Nov, take 2 (Samyak: "this is very empty and currently does not mean anything, maybe talk about clinical habits,
  // the score progression and about certificate as well"): the three things Progress and Portfolio hold, as three tiles:
  // your overall score visit by visit, your clinical habits this week, the certificate you've earned. Share sits in the head.
  if (id === 'progress') {
    const VISITS = [46, 55, 61, 70, 77, 85]
    const X = (k: number) => 14 + k * 38, Y = (v: number) => 96 - (v - 40) * 1.8
    const line = VISITS.map((v, k) => `${X(k)},${Y(v)}`).join(' ')
    return (
      <div className={w.card}>
        <div className={w.head}>
          <span className={w.headIcon}><Icon name="Progress" size={18} /></span><strong>Your progress</strong>
          <span className={[w.sharePill, w.in].join(' ')} style={at(2.6)}><Icon name="link" size={14} />Share e-portfolio</span>
        </div>
        <div className={w.tiles}>
          <div className={[w.tile, w.tileScore].join(' ')}>
            <span className={w.tileHead}>Better with each visit<strong>85%<em>+39</em></strong></span>
            <svg viewBox="0 0 218 104" className={w.trend}>
              <line x1="4" x2="214" y1={Y(TARGET)} y2={Y(TARGET)} className={w.ring} />
              <text x="4" y={Y(TARGET) - 5} className={w.trendNote}>Target {TARGET}%</text>
              <polyline points={line} pathLength={1} className={w.trendLine} />
              {VISITS.map((v, k) => <circle key={k} cx={X(k)} cy={Y(v)} r={k === VISITS.length - 1 ? 4.5 : 3} className={[w.trendDot, k === VISITS.length - 1 ? w.trendLast : ''].join(' ')} style={at(0.3 + k * 0.18)} />)}
            </svg>
          </div>
          <div className={w.tile}>
            <span className={w.tileHead}>Clinical habits</span>
            <span className={w.week}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, k) => <span key={k} className={w.day}><i className={[0, 1, 3, 4, 5].includes(k) ? w.dayOn : undefined} style={at(0.6 + k * 0.15)} />{d}</span>)}</span>
            <span className={w.tileNote}>5 days with patients this week</span>
          </div>
          <div className={[w.tile, w.tileCert].join(' ')}>
            <span className={[w.certSeal, w.in].join(' ')} style={at(1.8)}><RotationIcon src={rotationIcon} name={rotationName} size={30} /></span>
            <span className={w.certText}><span className={w.tileHead}>Certificate</span><strong>{rotationName}</strong></span>
          </div>
        </div>
      </div>
    )
  }
  // 20 Nov (Samyak: "one last thing this is missing is grace's own animation telling users how to access her"): a page
  // with Grace's button at the top right, as on every page; it's pressed, and her panel opens with Show me around first.
  if (id === 'grace') return (
    <div className={[w.card, w.pageCard].join(' ')}>
      {/* 1 Dec (Samyak: "on phone, the nurse is more in the center of the page… I would like that to remain consistent"):
          on a phone this scene shows where she really is there: the middle of the bottom bar, as the same face and name. */}
      <span className={w.phoneBar} aria-hidden="true">
        {['Home', 'Rotations', 'OnCall'].map((x) => <Icon key={x} name={x} size={16} />)}
        <span className={w.phoneGrace}><span className={w.phoneFace}><img src="nurse-cut.png" alt="" /></span>{NURSE.name}</span>
        {['Progress', 'Portfolio', 'Library'].map((x) => <Icon key={x} name={x} size={16} />)}
      </span>
      <div className={w.pageTop}>
        <span className={w.pageTitle}><strong>Progress</strong><span className={w.filler}><i style={{ width: '70%' }} /></span></span>
        <span className={w.graceBtn}>
          <span className={w.face}><img src="nurse-cut.png" alt="" /></span>
          <span className={w.graceText}><span>{NURSE.name} · Charge nurse</span><strong>Ask me anything</strong></span>
        </span>
      </div>
      <div className={w.gracePanel}>
        <span className={[w.guideRow, w.in].join(' ')} style={at(1.6)}>
          <span className={w.guideIcon}><Icon name="compass" size={16} /></span>
          <span className={w.guideText}><strong>Show me around Progress</strong><span>Not sure what’s here? I’ll show you. You can just watch.</span></span>
        </span>
        <p className={[w.bubble, w.them, w.in].join(' ')} style={at(2.2)}>Or ask me anything about this page.</p>
        <span className={w.chips}>{['What’s an EPA?', 'How do I earn the certificate?'].map((c, k) => <span key={c} className={[w.chip, w.in].join(' ')} style={at(2.6 + k * 0.2)}>{c}</span>)}</span>
      </div>
    </div>
  )
  // 20 Nov (Samyak: "the topic that is being asked here should be a bit more complex than lungs"): a clinical question,
  // and each result tagged with the skill it helps, as the debrief links them.
  return (
    <div className={w.card}>
      <div className={w.search}><Icon name="search" size={16} /><span className={w.typed}>acute chest pain</span><span className={w.caret} /></div>
      <ul className={w.articles}>
        {[['Approach to chest X-ray imaging and acute chest pain', 'Video', 'Decision making'], ['Examination of the Heart', 'Video', 'Physical exam'], ['Cardiac Failure', 'Reading', 'Management'], ['Shock', 'Reading', 'Treatment']].map(([t, k, sk], n) => (
          <li key={t} className={[w.article, w.in].join(' ')} style={at(1.7 + n * 0.25)}>
            <span className={w.artIcon}><Icon name={k === 'Video' ? 'play' : 'book'} size={16} /></span>
            <span className={w.artText}><span className={w.artTitle}>{t}</span><span className={w.artKind}>{k}</span></span>
            <span className={w.artSkill}>{sk}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 20 Nov (Samyak: "we need to show more for the feedback, more about how the professor can guide you through the
 *  debrief"): the professor talks through one EPA at a time. Mirrors the debrief's own walkthrough (Focused, 18 Nov).
 *  Lines are general, so they suit any first patient.
 *  24 Nov (Samyak: "narratively you're screen sharing with your professor… you don't have to say that… visually, it
 *  should look like you're doing that. And then the feedback itself looks a bit empty. The radar doesn't have the names
 *  on it"): the scene is now the learner's own debrief page, shared on a call. The page has the real debrief's parts
 *  (the skill strip, the radar with its names, his written point), his video tile sits on the page's corner, and his
 *  pointer, with his name on it, goes to the skill and then to the point he's talking about. Nothing says "screen
 *  share"; the outlined page, the tile and the named pointer do. */
const TALK = [
  { epa: 0, line: 'Your history was thorough. You asked about onset and what makes it worse.' },
  { epa: 2, line: 'You ordered the right tests. Order them before you treat.' },
  { epa: 5, line: 'Add the plan to your note: what you ordered, and why.' },
]
function DebriefScene({ patient }: { patient: Patient }) {
  const [k, setK] = useState(still() ? 0 : -1)
  // Where his pointer is within a step: on the skill in the strip, then on the point.
  const [onPoint, setOnPoint] = useState(still())
  const [cur, setCur] = useState<{ x: number; y: number } | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const cells = useRef<(HTMLLIElement | null)[]>([])
  const point = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (still()) return
    const ts = [1800, 4400, 7000].flatMap((ms, n) => [
      setTimeout(() => { setK(n); setOnPoint(false) }, ms),
      setTimeout(() => setOnPoint(true), ms + 800),
    ])
    return () => ts.forEach(clearTimeout)
  }, [])
  const t = k >= 0 ? TALK[k] : null
  useLayoutEffect(() => {
    const c = card.current, el = !t ? null : onPoint ? point.current : cells.current[t.epa]
    if (!c || !el) return
    const a = c.getBoundingClientRect(), b = el.getBoundingClientRect()
    setCur({ x: b.left - a.left + b.width * (onPoint ? 0.07 : 0.5), y: b.top - a.top + b.height * (onPoint ? 0.9 : 0.66) })
  }, [k, onPoint]) // eslint-disable-line react-hooks/exhaustive-deps
  const first = patient.name.split(' ')[0]
  return (
    <>
      <div ref={card} className={[w.card, w.shareCard].join(' ')}>
        <div className={w.head}>
          <span className={w.face}><Portrait src={patient.portrait} name={patient.name} /></span>
          <strong>{first}’s debrief</strong>
        </div>
        <ol className={w.strip}>
          {TO.map((v, n) => (
            <li key={n} ref={(el) => { cells.current[n] = el }} className={t?.epa === n ? w.stripOn : undefined}>
              <span>EPA {n + 1}</span><b>{v}%</b><i><i style={{ width: `${v}%` }} /></i>
            </li>
          ))}
        </ol>
        <div className={w.walk}>
          <div className={w.walkRadar}>
            <Radar scores={TO.map((v) => ({ score: v, n: 1 }))} start={FROM} noLegend maxWidth={194} target={TARGET} animKey="welcome" active={t ? t.epa : null}
              caption={`Six EPAs, scored after the visit. The target is ${TARGET}%.`} />
          </div>
          <div className={w.fb}>
            {t ? (
              <div key={k} className={w.fbIn}>
                <span className={w.talkEpa}>{EPA_NAMES[t.epa]}<strong>{TO[t.epa]}%</strong></span>
                <p ref={point} className={[w.point, onPoint ? w.pointOn : ''].join(' ')}><b>1</b><span>{t.line}</span></p>
                <span className={w.pointRest}><b>2</b><i /></span>
              </div>
            ) : (
              <div className={w.fbWait}><i /><i /><i /></div>
            )}
          </div>
        </div>
        {cur && (
          <span className={w.pointer} style={{ transform: `translate(${cur.x}px, ${cur.y}px)` }}>
            <svg viewBox="0 0 20 24" width="18" height="22"><path d="M2 1.5V19l4.6-4.2 3 6.8 3-1.3-2.9-6.7H16Z" /></svg>
            <em>Your professor</em>
          </span>
        )}
      </div>
      <div className={[w.callTile, w.in].join(' ')} style={at(0.5)}>
        <span className={w.callVideo}>{PROFESSOR_PORTRAIT ? <img src={PROFESSOR_PORTRAIT.full} alt="" /> : null}</span>
        <span className={w.callBar}>
          <span className={[w.wave, k < 0 ? w.waveIdle : ''].join(' ')}><i /><i /><i /><i /><i /></span>
          <span className={w.callEnd} />
        </span>
      </div>
    </>
  )
}
const EPA_NAMES = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']
