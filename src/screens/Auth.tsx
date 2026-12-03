// Sign up and sign in (11 Nov, Samyak, /impeccable: "do the same for sign up and sign in ... divide it in a left and
// right section, maybe one of those sections can show like 3 or 4 carousel images or slidable animations of what they
// can get inside OnCall"). Left: the form, set like the questions and the plan (the nurse's face beside the heading,
// the same type). Right: what's inside, four slides drawn from the product itself (a patient talking, your calls, the
// debrief's six skills, every rotation (was a different slide until 11 Nov)), not stock pictures. Mobbin: Luma (an inset panel, the caption at its foot
// and labelled progress bars that are also the tabs), Unify (the real product beside the form), Buy Me a Coffee.
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Icon, Portrait } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { OPEN_ROTATIONS, PATIENTS, TARGET } from '../data/catalog'
import r from '../components/radar.module.css'
import type { Rotation } from '../types'
import { lookOf, rotationVars } from '../data/rotationLook'
import au from './auth.module.css'

/** The two halves. The showcase is left out on phones: the form comes first and nothing pushes it down. */
export function AuthSplit({ children, rot, labelledBy }: { children: ReactNode; rot: Rotation; labelledBy: string }) {
  return (
    <div className={au.split}>
      <section className={au.formCol} aria-labelledby={labelledBy}>{children}</section>
      <Showcase rot={rot} />
    </div>
  )
}

// The third slide's radar (11 Nov, Samyak: "show it starting from a lower score overall to go to a higher score ...
// they might increase individually, one by one, not at the same time"). Sample scores: where a learner starts (LOW) and
// where they get to (HIGH); the skills rise one at a time in RISE order, not round the clock, so it reads as practice.
const LOW = [54, 42, 58, 38, 62, 45]
const HIGH = [86, 74, 82, 68, 88, 71]
const RISE = [0, 2, 4, 1, 3, 5]
const FULL = ['History taking', 'Physical exam', 'Decision making', 'Management', 'Treatment', 'Documentation']

/** The debrief radar drawn like components/Radar (same rings, target ring, labels), growing from LOW to HIGH one skill
 *  at a time. CSS keyframes only (written here, since each dot and label has its own path), on the showcase's 24s
 *  clock: the slide shows from about 1s to 5.3s of its 6s, the skills rise from 1.4s to 4.4s and hold. Not moving: the
 *  finished shape over the dashed starting one. */
function RisingRadar() {
  const N = FULL.length, W = 360, H = 300, cx = W / 2, cy = 152, R = 92
  const pt = (i: number, v: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / N
    return [cx + (R * v) / 100 * Math.cos(a), cy + (R * v) / 100 * Math.sin(a)]
  }
  const f = (p: [number, number]) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)
  const ring = (v: number) => Array.from({ length: N }, (_, i) => f(pt(i, v)).replace(' ', ',')).join(' ')
  const path = (vals: number[]) => 'M' + vals.map((v, i) => f(pt(i, v))).join(' L') + ' Z'
  // State k: the first k skills in RISE order are up.
  const state = (k: number) => LOW.map((v, i) => (RISE.indexOf(i) < k ? HIGH[i] : v))
  const t0 = 6, step = 2.1, dur = 1.6 // percent of 24s
  const ease = 'animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);'
  let css = `@keyframes auShape { 0% { d: path("${path(LOW)}"); }`
  for (let k = 0; k < N; k++) {
    const a = t0 + k * step
    css += ` ${a.toFixed(2)}% { d: path("${path(state(k))}"); ${ease} } ${(a + dur).toFixed(2)}% { d: path("${path(state(k + 1))}"); }`
  }
  css += ` 100% { d: path("${path(HIGH)}"); } }`
  for (let i = 0; i < N; i++) {
    const a = t0 + RISE.indexOf(i) * step, b = a + dur
    const [lx, ly] = pt(i, LOW[i]), [hx, hy] = pt(i, HIGH[i])
    css += ` @keyframes auDot${i} { 0%, ${a.toFixed(2)}% { transform: translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px); ${ease} } ${b.toFixed(2)}%, 100% { transform: translate(${hx.toFixed(1)}px, ${hy.toFixed(1)}px); } }`
    css += ` @keyframes auLow${i} { 0%, ${(a + 0.4).toFixed(2)}% { opacity: 1; } ${(a + 0.9).toFixed(2)}%, 100% { opacity: 0; } }`
    css += ` @keyframes auHigh${i} { 0%, ${(a + 0.4).toFixed(2)}% { opacity: 0; } ${(a + 0.9).toFixed(2)}%, 100% { opacity: 1; } }`
  }
  const v = (name: string) => ({ '--an': name } as CSSProperties)
  return (
    <figure className={r.fig} style={{ maxWidth: 380 }}>
      <style>{css}</style>
      <div className={r.box}>
        <svg viewBox={`0 0 ${W} ${H}`} className={r.svg} aria-hidden="true">
          {[20, 40, 60, 100].map((x) => <polygon key={x} points={ring(x)} fill="none" stroke="var(--hair)" strokeWidth="1" />)}
          {Array.from({ length: N }, (_, i) => { const p = pt(i, 100); return <line key={i} x1={cx} y1={cy} x2={p[0]} y2={p[1]} stroke="var(--hair)" strokeWidth="1" /> })}
          <polygon points={ring(80)} fill="none" stroke="#8a8a8a" strokeWidth="2" />
          <path d={path(LOW)} fill="rgba(120,120,120,0.10)" stroke="#7d7d7d" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d={path(HIGH)} className={au.rise} style={v('auShape')} fill="var(--learn)" fillOpacity="0.14" stroke="var(--learn)" strokeWidth="2.5" strokeLinejoin="round" />
          {HIGH.map((h, i) => { const [x, y] = pt(i, h); return <circle key={i} r={4} fill="var(--learn)" className={au.rise} style={{ ...v(`auDot${i}`), transform: `translate(${x}px, ${y}px)` }} /> })}
        </svg>
        {HIGH.map((h, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / N, cos = Math.cos(a), sin = Math.sin(a), d = R + 10
          const x = cx + d * cos, y = cy + d * sin
          const side = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'
          const tx = side === 'start' ? '0' : side === 'end' ? '-100%' : '-50%'
          const ty = sin < -0.5 ? '-100%' : sin > 0.5 ? '0' : '-50%'
          return (
            <span key={i} className={r.label} style={{ left: (x / W) * 100 + '%', top: (y / H) * 100 + '%', transform: `translate(${tx},${ty})`, alignItems: side === 'start' ? 'flex-start' : side === 'end' ? 'flex-end' : 'center' }} aria-hidden="true">
              <span className={r.labelName} style={{ textAlign: side === 'start' ? 'left' : side === 'end' ? 'right' : 'center' }}>{FULL[i]}</span>
              <span className={[r.pct, au.pcts].join(' ')}><span className={[au.rise, au.pctLow].join(' ')} style={v(`auLow${i}`)}>{LOW[i]}%</span><span className={au.rise} style={v(`auHigh${i}`)}>{h}%</span></span>
            </span>
          )
        })}
      </div>
      <figcaption className="sr-only">Sample debrief: the six clinical skills rise one by one from a first visit to above the target of {TARGET}.</figcaption>
    </figure>
  )
}

/** Four slides that play on their own (6 seconds each, CSS only, so the canvas boards play too). Keyboard focus on the tabs pauses
 *  them. Choosing a tab pauses on that slide and plays its animation once; the pause/play button beside the tabs
 *  (11 Nov, Samyak: "they can click on play to go back and see all the other animations") stops on the slide showing,
 *  or plays on from the paused slide. Reduced motion: no play, the first slide, tabs to move, no button. */
function Showcase({ rot }: { rot: Rotation }) {
  const [pick, setPickRaw] = useState<number | null>(null)
  // Where the play starts (the slide paused on) and a counter that restarts every animation when the state changes.
  const [start, setStart] = useState(0)
  const [run, setRun] = useState(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const setPick = (i: number) => { setPickRaw(i); setRun((n) => n + 1) }
  const pause = () => {
    // The slide showing right now is the most opaque one.
    const els = Array.from(trackRef.current?.children ?? []) as HTMLElement[]
    const op = els.map((e) => Number(getComputedStyle(e).opacity))
    setPick(Math.max(0, op.indexOf(Math.max(...op))))
  }
  // Play goes on to the next slide: the paused one has been read (11 Nov, Samyak: "start the carousel from the next one").
  const play = () => { setStart(((pick ?? -1) + 1) % 4); setPickRaw(null); setRun((n) => n + 1) }
  const pt = PATIENTS[rot.patients[0]]
  const first = pt.name.split(' ')[0]
  const pronoun = pt.sex === 'Male' ? 'him' : pt.sex === 'Female' ? 'her' : 'them'
  const patientCount = OPEN_ROTATIONS.reduce((n, x) => n + x.patients.length, 0)
  const slides: { tab: string; title: string; line: string; art: ReactNode }[] = [
    {
      tab: 'Patients', title: `Talk to ${first}`, line: `Ask what you’d ask on the ward, and examine ${pronoun}. Every patient answers in their own words.`,
      art: (
        <div className={au.card}>
          <div className={au.chatHead}>
            <span className={au.chatImg}><Portrait src={pt.portrait} name={pt.name} /></span>
            <span><strong>{pt.name}, {pt.age}</strong><span className={au.muted}>{rot.name} · Baseline</span></span>
          </div>
          <p className={[au.bubble, au.them].join(' ')}>{pt.complaint}</p>
          <p className={[au.bubble, au.you].join(' ')}>When did it start?</p>
          {/* 11 Nov, Samyak: the patient actually answers. The dots show for a moment, then the reply takes their place. */}
          <div className={au.reply}>
            <span className={[au.bubble, au.them, au.typing, au.replyDots].join(' ')} aria-hidden="true"><i /><i /><i /></span>
            <p className={[au.bubble, au.them, au.replyText].join(' ')}>About two hours ago, out of nowhere.</p>
          </div>
        </div>
      ),
    },
    {
      tab: 'Your calls', title: 'Make your calls', line: 'Order tests, decide what’s wrong, and treat. Your choices change what happens next.',
      art: (
        <ol className={[au.card, au.calls].join(' ')}>
          {[['doc', 'Order tests', 'Results come back as you work'], ['pulse', 'Decide what’s wrong', 'Your diagnosis, in your words'], ['check', 'Treat', 'Doses, referrals, follow-up']].map(([ic, t, d], i) => (
            <li key={t} className={[au.pop, i === 2 ? au.callNow : ''].join(' ')} style={{ '--k': i * 2 } as CSSProperties}><span className={au.callIcon}><Icon name={ic} size={18} /></span><span><strong>{t}</strong><span className={au.muted}>{d}</span></span></li>
          ))}
        </ol>
      ),
    },
    {
      tab: 'Debrief', title: 'Get your debrief', line: 'Six clinical skills scored after every patient, with what went well and what to try next.',
      art: (
        <div className={au.card}>
          <p className={au.cardHead}><strong>Your skills</strong><span className={au.legendRow}><span><i className={au.keyStart} />First visit</span><span><i className={au.keyNow} />Now</span></span></p>
          {/* 11 Nov, Samyak: "instead of the bars, can you show the radar": the same radar the debrief page draws. */}
          <div className={au.radar} key={`radar-${pick ?? 'auto'}`}><RisingRadar /></div>
        </div>
      ),
    },
    {
      // 11 Nov, Samyak: the old slide "is not as important as the thing that we want to tell them… you can do that for a
      // lot of different rotations, a lot of different systems". Every rotation, from the catalog, popping in one by one;
      // the learner's first one is marked. Counts come from the content, so Admin changes show here.
      tab: 'Rotations', title: `Learn across ${OPEN_ROTATIONS.length} rotations`,
      line: `Every body system, ${patientCount} patients. Talk, make your calls and get your debrief in each one.`,
      art: (
        <div className={au.card} key={`rots-${pick ?? 'auto'}`}>
          <p className={au.cardHead}><strong>{OPEN_ROTATIONS.length} rotations</strong><span className={au.muted}>{patientCount} patients</span></p>
          <ul className={au.rots}>
            {OPEN_ROTATIONS.map((x, k) => (
              <li key={x.id} className={[au.rotTile, au.pop, x.id === rot.id ? au.rotStart : ''].join(' ')} style={{ ...rotationVars(x.id), '--k': k } as CSSProperties}>
                <RotationIcon src={lookOf(x.id).image} name={x.name} size={32} />
                <span className={au.rotName}>{x.name}</span>
                {x.id === rot.id && <span className={au.rotYou}>Your first</span>}
              </li>
            ))}
          </ul>
        </div>
      ),
    },
  ]
  const on = pick ?? 0
  return (
    <section className={au.show} style={{ ...rotationVars(rot.id), '--start': start } as CSSProperties} aria-roledescription="carousel" aria-label="What’s inside OnCall">
      <div ref={trackRef} key={`track-${run}`} className={[au.track, pick != null ? au.manual : ''].join(' ')}>
        {slides.map((s, i) => (
          <div key={s.tab} id={`au-slide-${i}`} role="tabpanel" aria-label={`${i + 1} of ${slides.length}: ${s.title}`} className={[au.slide, i === on ? au.slideOn : ''].join(' ')} style={{ '--i': i } as CSSProperties} aria-hidden={i !== on}>
            <div className={au.art}>{s.art}</div>
            <div className={au.cap}><h2 className={au.capTitle}>{s.title}</h2><p className={au.capLine}>{s.line}</p></div>
          </div>
        ))}
      </div>
      <div className={au.foot}>
        <div key={`tabs-${run}`} className={[au.tabs, pick != null ? au.manual : ''].join(' ')} role="tablist" aria-label="What’s inside OnCall">
          {slides.map((s, i) => (
            <button key={s.tab} type="button" role="tab" aria-selected={i === on} aria-controls={`au-slide-${i}`} className={au.tab} style={{ '--i': i } as CSSProperties} onClick={() => setPick(i)}>
              <span className={au.tabBar}><i /></span>{s.tab}
            </button>
          ))}
        </div>
        <button type="button" className={au.playBtn} onClick={pick == null ? pause : play} aria-label={pick == null ? 'Pause the slides' : 'Play the slides'}>
          <Icon name={pick == null ? 'pause' : 'play'} size={16} />
        </button>
      </div>
    </section>
  )
}
