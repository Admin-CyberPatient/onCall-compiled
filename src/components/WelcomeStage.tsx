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
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { still } from './motion'
import { canSpeak, speak, stopSpeaking } from './speech'
import { Icon, Portrait } from './basics'
import { RotationIcon } from './RotationIcon'
import { Radar } from './Radar'
import { TARGET } from '../data/catalog'
import { PROFESSOR, PROFESSOR_PORTRAIT } from '../data/professorLook'
import { rotationVars } from '../data/rotationLook'
import { NURSE } from '../data/nurseLook'
import type { Patient, RotationId } from '../types'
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
export const FEATURES = [
  { id: 'path', icon: 'Rotations', title: 'Your rotation', short: '', line: 'You’re on {rotation}. See its six patients, earn the certificate, and I’ll put you on shifts.' },
  { id: 'patients', icon: 'chat', title: 'Real patients', short: '', line: 'I book them in. You talk to them, examine them, order tests, treat them and write it up.' },
  { id: 'debrief', icon: 'doc', title: 'Your professor’s debrief', short: '', line: 'After every patient, your professor scores your six EPAs and tells you what to change.' },
  { id: 'rotations', icon: FLAG, title: 'The certificate', short: '', line: `Six patients, with less help each time. Get ${TARGET}% in every skill and the certificate is yours.` },
  { id: 'shifts', icon: 'OnCall', title: 'Shifts', short: '', line: 'Earn the certificate and I’ll start putting you on shifts. A few patients turn up at once, and every rotation you finish adds more.' },
  { id: 'progress', icon: 'Progress', title: 'Progress and portfolio', short: 'Progress', line: 'Your scores over time, and a page of your certificates you can share.' },
  { id: 'library', icon: 'Library', title: 'Library', short: 'Library', line: 'Articles and videos to read up on anything from a debrief.' },
  { id: 'grace', icon: 'compass', title: 'Ask Grace', short: 'Ask Grace', line: 'I’m on every page. If you don’t know who to see or where something is, ask me.' },
] as const
/** How many of FEATURES are stops on the path. */
const STEPS = 5

/** How the phases differ (01: tries per step Guided 3 · Supervised 2 · Independent 1; Grace's hints in Guided only;
 *  Start over in Guided and Supervised only). */
const PHASES = [{ name: 'Guided', tries: 3 }, { name: 'Supervised', tries: 2 }, { name: 'Independent', tries: 1 }]
const HELP = [
  { key: 'tries', icon: '', label: '', on: () => true },
  { key: 'hints', icon: 'info', label: 'Hints', on: (g: number) => g === 0 },
  { key: 'over', icon: 'restart', label: 'Start over', on: (g: number) => g < 2 },
]

/** The visit, start to finish, named as the six skills the debrief scores. */
const VISIT = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']
// When each step of the visit starts (s). 20 Nov (Samyak: "history taking goes on way too quickly, users dont have any
// time to read it"): History holds 5s for its three chat lines, every other step 2.6s; each panel leaves 0.25s before the next.
const AT = [0, 5, 7.6, 10.2, 12.8, 15.4]
const panelAt = (k: number) => ({ '--t': `${AT[k]}s`, '--out': `${(AT[k + 1] ?? AT[k] + 3) - AT[k] - 0.25}s` }) as CSSProperties

/** 20 Nov (Samyak: "add the current date in there to make it look more real"): the Monday of this week, e.g. "Week of 16 Nov". */
const weekOf = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return `Week of ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` }

const IN_ROTATION: string[] = ['path', 'patients', 'debrief', 'rotations']

const at = (t: number) => ({ '--t': `${t}s` } as CSSProperties)
/** A place on the path's 480 × 300 map. */
const pos = (x: number, y: number): CSSProperties => ({ left: `${(x / 480) * 100}%`, top: `${(y / 300) * 100}%` })

type Props = { rotationId: RotationId; patient: Patient; rotationName: string; rotationIcon: string | null; rotationPatients: Patient[]; shiftPatients: Patient[] }

/** Listen to Grace (20 Nov, Samyak: "what do you think about the nurse having a text to speech talking about all of
 *  these the first time?", then "sure add it… the listen to grace"). Off until pressed (no autoplay: learners open this in
 *  libraries and on wards), remembered in this browser. When on, she reads each feature's title and line and the next
 *  feature starts when she finishes, so the voice sets the pace; the bar runs for about as long as she talks. Clicking a
 *  feature jumps her there; closing the welcome stops her. Prototype: the browser's voice. Production: recorded clips
 *  (11_Backend_Handoff). */
const VOICE_KEY = 'oncall-grace-voice'
const readVoice = () => { try { return localStorage.getItem(VOICE_KEY) === 'on' } catch { return false } }
const saveVoice = (on: boolean) => { try { localStorage.setItem(VOICE_KEY, on ? 'on' : 'off') } catch { /* private window */ } }
const lineOf = (k: number, rotation: string) => FEATURES[k].line.replace('{rotation}', rotation)
const spoken = (k: number, rotation: string) => `${FEATURES[k].title}. ${lineOf(k, rotation)}`
const talkSecs = (text: string) => Math.max(5, text.split(/\s+/).length / 2.5 + 1)
const LENGTH: Record<string, number> = { path: 9, patients: 19, debrief: 10 }

export function WelcomeStage(props: Props) {
  const [i, setI] = useState(0)
  const [voice, setVoice] = useState(() => canSpeak() && readVoice())
  const intro = useRef(true)
  const f = FEATURES[i]
  useEffect(() => {
    if (!voice) { stopSpeaking(); return }
    const text = (intro.current ? `Hi, I’m ${NURSE.name}, the charge nurse. I run the ward, so I’m the one who decides who you see. ` : '') + spoken(i, props.rotationName)
    intro.current = false
    let live = true
    // Next feature when she's finished and the scene has played out, whichever is later.
    const t0 = Date.now()
    const scene = (LENGTH[FEATURES[i].id] ?? 0) * 1000
    const t = setTimeout(() => speak(text, 'Female', () => { if (live) setTimeout(() => live && setI((n) => (n + 1) % FEATURES.length), Math.max(500, scene - (Date.now() - t0))) }), 120)
    return () => { live = false; clearTimeout(t) }
  }, [voice, i])
  useEffect(() => () => stopSpeaking(), [])
  const toggle = () => { const on = !voice; setVoice(on); saveVoice(on); if (on) intro.current = true }
  const line = lineOf(i, props.rotationName)
  const secs = voice ? Math.max(talkSecs(spoken(i, props.rotationName)) + (i === 0 ? 3 : 0), LENGTH[f.id] ?? 0) : LENGTH[f.id] ?? 6
  const bar = (k: number) => (
    <span className={w.bar} aria-hidden="true">{k === i && <i key={`${i}-${voice}`} style={{ animationDuration: `${secs}s` }} onAnimationEnd={() => { if (!voice) setI((n) => (n + 1) % FEATURES.length) }} />}</span>
  )
  return (
    <figure className={w.stage}>
      {/* 20 Nov (Samyak: "listen to grace button can be on the top right, we dont need to increase the height of the
          overlay"): beside the close button, over the welcome's head. */}
      {canSpeak() && (
        <button type="button" className={[w.voiceBtn, voice ? w.voiceOn : ''].join(' ')} aria-pressed={voice} aria-label={voice ? `Stop ${NURSE.name}` : `Listen to ${NURSE.name}`} onClick={toggle}>
          <Icon name={voice ? 'stop' : 'speaker'} size={16} />
          <span className={w.voiceText}>{voice ? `${NURSE.name} is talking` : `Listen to ${NURSE.name}`}</span>
        </button>
      )}
      <ol className={w.list} aria-label="How OnCall works">
        {FEATURES.slice(0, STEPS).map((x, k) => (
          <li key={x.id} className={[w.stop, k < i ? w.passed : '', k === STEPS - 1 ? w.lastStop : ''].join(' ')}>
            <button type="button" className={w.item} aria-current={k === i ? 'true' : undefined} onClick={() => setI(k)}>
              <span className={w.node}><Icon name={x.icon} size={15} stroke={2} /></span>
              <span className={w.itemBody}>
                <span className={w.itemTitle}>{x.title}</span>
                {k === i && <span className={w.itemLine}>{line}</span>}
                {bar(k)}
              </span>
            </button>
          </li>
        ))}
        {/* The loop: after shifts, another rotation. Pressing it takes the list back to the start. */}
        <li className={w.loopRow}>
          <button type="button" className={w.loop} onClick={() => setI(0)}>
            <span className={w.loopNode}><Icon name="restart" size={14} stroke={2} /></span>Then your next rotation
          </button>
        </li>
        <li className={w.extras}>
          {FEATURES.slice(STEPS).map((x, n) => {
            const k = STEPS + n
            return (
              <button key={x.id} type="button" className={w.extra} aria-current={k === i ? 'true' : undefined} aria-label={x.title} onClick={() => setI(k)}>
                <Icon name={x.icon} size={18} /><span className={w.extraName}>{x.short}</span>
                <span className={w.phoneBar}>{bar(k)}</span>
              </button>
            )
          })}
          {i >= STEPS && <span key={i} className={w.extraLine}>{line}{bar(i)}</span>}
        </li>
      </ol>

      <div className={w.field} aria-hidden="true" style={rotationVars(IN_ROTATION.includes(f.id) ? props.rotationId : null)}>
        <div key={f.id} className={w.scene}><Scene id={f.id} {...props} /></div>
      </div>

      <p className={w.caption} aria-live="polite"><strong>{f.title}</strong>{line}</p>
    </figure>
  )
}

function Scene({ id, patient: p, rotationName, rotationIcon, rotationPatients, shiftPatients }: Props & { id: string }) {
  // 20 Nov (Samyak: "the real patients shows only history taking… talk about the full continuum of care"): the whole
  // visit, one step every 1.5s, named as the six skills you're scored on. Only the talking has real words; the rest is
  // what you do there (examine, order, plan, prescribe, write), with filler where the content would be.
  // 27 Nov (Samyak: "just with a look, people can understand what they're supposed to do… goals and flags"): the whole
  // loop as one circuit. Out along the top: your rotation, its six patients in their three phases. Round the bend to the
  // flag, the certificate. Back along the foot: shifts, which open there. Then the dotted way home to the start, your
  // next rotation. The line runs the circuit once; each patient comes into colour as it reaches them, the flag is
  // planted, shifts unlock, and the way back lights up. No scores and no ticks: on a first visit nothing here is done yet.
  if (id === 'path') {
    const LEN = 280 + Math.PI * 85 + 140
    const when = (d: number) => 0.5 + 3.2 * (d / LEN)
    const FACES = [152, 190, 234, 272, 316, 354]
    return (
      <div className={[w.card, w.mapCard].join(' ')}>
        <div className={w.head}><RotationIcon src={rotationIcon} name={rotationName} size={34} /><strong>{rotationName}</strong><span className={w.weekChip}>Your first rotation</span></div>
        <div className={w.map}>
          <svg viewBox="0 0 480 300" className={w.mapSvg}>
            <path d="M100 58H380A85 85 0 0 1 380 228H240" className={w.mapBed} />
            <path d="M240 228H100A85 85 0 0 1 100 58" className={w.mapBack} />
            <path d="M100 58H380A85 85 0 0 1 380 228H240" pathLength={1} className={w.mapGo} />
            <path d="M7 151l8-9 8 9" className={w.mapArrow} />
          </svg>
          <span className={[w.mapAt, w.mapTag].join(' ')} style={pos(100, 21)}>You start here</span>
          <span className={[w.mapAt, w.mapStart].join(' ')} style={pos(100, 58)}><RotationIcon src={rotationIcon} name={rotationName} size={40} /></span>
          {rotationPatients.slice(0, 6).map((x, k) => (
            <span key={x.id} className={[w.mapAt, w.mapFace].join(' ')} style={{ ...pos(FACES[k], 58), ...at(when(FACES[k] - 100)) }}><Portrait src={x.portrait} name={x.name} /></span>
          ))}
          {PHASES.map((ph, g) => <span key={ph.name} className={[w.mapAt, w.mapPhase].join(' ')} style={pos(171 + g * 82, 92)}>{ph.name}</span>)}
          <span className={[w.mapAt, w.mapLabel, w.mapRight].join(' ')} style={pos(430, 143)}>Certificate<em>Every skill {TARGET}%</em></span>
          <span className={[w.mapAt, w.mapGoal].join(' ')} style={{ ...pos(465, 143), ...at(when(280 + Math.PI * 42.5)) }}><Icon name={FLAG} size={20} stroke={2} /></span>
          <span className={[w.mapAt, w.mapGoal, w.mapShift].join(' ')} style={{ ...pos(240, 228), ...at(when(LEN)) }}><Icon name="lock" size={18} stroke={2} /><Icon name="OnCall" size={19} stroke={2} /></span>
          <span className={[w.mapAt, w.mapLabel, w.mapUnder].join(' ')} style={pos(240, 274)}>Shifts<em>Open with your first certificate</em></span>
          <span className={[w.mapAt, w.mapLabel, w.mapLeft].join(' ')} style={pos(44, 147)}>Next rotation<em>More rotations, more shifts</em></span>
        </div>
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
  // in three phases, a line filling through them to the certificate, then Shifts. Under each phase, the same three kinds
  // of help, each one switching off as you go (tries per step 3 · 2 · 1, hints, start over), so the help stepping back
  // is something you see, not read. The certificate column says what it takes and what it opens.
  if (id === 'rotations') return (
    <div className={[w.card, w.rotCard].join(' ')}>
      <div className={w.head}><RotationIcon src={rotationIcon} name={rotationName} size={34} /><strong>{rotationName}</strong></div>
      <div className={w.ladder}>
        {PHASES.map((ph, g) => <span key={ph.name} className={w.phaseName}>{ph.name}<em>Patients {g * 2 + 1}–{g * 2 + 2}</em></span>)}
        <span className={w.phaseName}>Certificate<em>Every skill {TARGET}%</em></span>

        <div className={w.track}>
          <span className={w.trackLine}><i /></span>
          {PHASES.map((ph, g) => (
            <span key={ph.name} className={w.pair}>
              {rotationPatients.slice(g * 2, g * 2 + 2).map((x, k) => (
                <span key={x.id} className={w.step} style={at(0.5 + (g * 2 + k) * 0.45)}>
                  <span className={w.stepFace}><Portrait src={x.portrait} name={x.name} /></span>
                  <span className={w.tick}><Icon name="check" size={12} stroke={3} /></span>
                </span>
              ))}
            </span>
          ))}
          <span className={w.certNode} style={at(3.3)}><Icon name="star" size={18} /></span>
        </div>

        {HELP.map((h) => PHASES.map((ph, g) => {
          const on = h.on(g)
          return (
            <span key={h.key + g} className={[w.help, on ? '' : w.helpOff, w.in].join(' ')} style={at(0.5 + g * 0.9)}>
              {h.key === 'tries'
                ? <span className={w.pips}>{[0, 1, 2].map((n) => <i key={n} className={n < ph.tries ? w.pipOn : undefined} />)}</span>
                : <Icon name={h.icon} size={14} />}
              <span>{h.key === 'tries' ? <>{ph.tries} {ph.tries === 1 ? 'try' : 'tries'}<span className={w.aStep}> a step</span></> : h.label}</span>
            </span>
          )
        }))}
        <span className={[w.opens, w.in].join(' ')} style={at(3.7)}><Icon name="OnCall" size={18} />Opens shifts</span>
      </div>
    </div>
  )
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
            <em>{PROFESSOR.name}</em>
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
