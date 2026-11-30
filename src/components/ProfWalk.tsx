// The professor's walkthrough (18 Nov, Samyak: "make the professor a mascot who can… walk you through your whole
// feedback… the professor will highlight the section that he's talking about… the user can either click next, next,
// next every time, or… when they click it once, the professor does a whole walkthrough and takes you through every
// single page… The user has the ability to stop that at any point… along with the text, the professor will also have a
// voice"). Focused debrief only.
// - Like the nurse's Show me around (screens/Nurse.tsx Tour): a spotlight on what he's talking about and a card with
//   his words. Unlike it, the card is a player docked at the bottom (Mobbin: Headway's "Key point 1 of 8" listen
//   player, Ahead's segmented lesson bar, Duolingo's mascot beside its line): it plays on by itself, one step after
//   another, through every skill page, and Pause, Back, Next and Stop are always there.
// - He talks; he doesn't read the page out (18 Nov, Samyak: "the professor should be converting what's written on the
//   page into a conversational format… you don't need to visually show it"). Each step says the same point as the page
//   in spoken words (data/profSpoken.ts); the card shows no text, the highlighted feedback is what he's talking about.
// - On a point, the page's own pin does the highlighting: the part opens, its rows light and the rest dims, exactly as
//   clicking the point's number does. The spotlight frames the part (or just his note, when the part is taller than
//   the screen).
// - Voice: the browser's male voice (components/speech.ts). With the voice off, or a
//   browser that can't speak, each step waits for about the time it takes to read it.
import type { ReadingView } from '../data/reading'
import { createPortal } from 'react-dom'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, useLayoutEffect } from 'react'
import { PROFESSOR, PROFESSOR_PORTRAIT } from '../data/professorLook'
import type { ProfVisit, SkillKey } from '../data/professor'
import { SPOKEN_UNSCORED, spokenFor, spokenNext, spokenOneThing, spokenPreamble, spokenScore } from '../data/profSpoken'
import { segsFor, warmUp, hasSignOff, hasLibraryLine, SIGN_OFF, type Seg } from '../data/profAudio'
import { canSpeak, speak, stopSpeaking } from './speech'
import { Icon } from './basics'
import w from './profWalk.module.css'

type Sel = 'all' | SkillKey | 'read'

/** A point as the page numbers it (CoachedParts reports them, in page order). */
export interface WalkPt { n: number; text: string; why: string; do: string; first: boolean; unscored: boolean }
/** A skill's head: his read and his rule for the next patient (CoachedLead reports them). */
export interface WalkLead { read: string; next?: string }

interface WalkApi {
  active: boolean
  /** The point he's on, when he's on one. */
  n: number | null
  start: (from: Sel) => void
  stop: () => void
  reportPts: (pts: WalkPt[]) => void
  reportLead: (l: WalkLead) => void
}
export const WalkCtx = createContext<WalkApi | null>(null)

/** CoachedParts: pin the point he's talking about, and let go when he stops. */
export function useWalkPin(setPin: (n: number | null) => void) {
  const c = useContext(WalkCtx)
  const was = useRef(false)
  const n = c?.active ? c.n : null
  useEffect(() => {
    if (c?.active) { was.current = true; setPin(n) }
    else if (was.current) { was.current = false; setPin(null) }
  }, [n, c?.active]) // eslint-disable-line react-hooks/exhaustive-deps
}
/** CoachedParts and CoachedLead tell the walkthrough what's on the page. */
export function useWalkReport(pts: WalkPt[] | null, lead: WalkLead | null) {
  const c = useContext(WalkCtx)
  const key = JSON.stringify([pts, lead])
  useEffect(() => {
    if (pts) c?.reportPts(pts)
    if (lead) c?.reportLead(lead)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
}

/** A video camera: starting the call. */
const VIDEO = 'M15 10l5-3v10l-5-3M4 6h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z'

/** His face: the portrait once there is one (data/professorLook.ts), a placeholder of the same shape until then. */
export function ProfPortrait({ size, stepAside }: { size: 'lg' | 'md' | 'sm'; stepAside?: boolean }) {
  const c = useContext(WalkCtx)
  const cls = [w.portrait, size === 'lg' ? w.portraitLg : size === 'md' ? w.portraitMd : w.portraitSm].join(' ')
  // On the page (not the player), his face steps aside while he's talking you through it, so there's only ever one
  // of him on screen: the one in the player (18 Nov, Samyak: "having the mascot at two different places… seems weird").
  if (stepAside && c?.active) return <span className={[cls, w.portraitAway].join(' ')} aria-hidden="true"><Icon name="speaker" size={size === 'lg' ? 22 : 14} /></span>
  if (PROFESSOR_PORTRAIT) return <img className={cls} src={size === 'lg' ? PROFESSOR_PORTRAIT.full : PROFESSOR_PORTRAIT.head} alt="" />
  return <span className={[cls, w.portraitPh].join(' ')} aria-hidden="true"><Icon name="user" size={size === 'lg' ? 56 : size === 'md' ? 26 : 18} /></span>
}

/** Where the call starts from: the box his camera lifts out of (read by the Player when it opens). */
let callOrigin: { rect: DOMRect; radius: number } | null = null
const markOrigin = (el: Element | null | undefined) => {
  if (!el) { callOrigin = null; return }
  callOrigin = { rect: el.getBoundingClientRect(), radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12 }
}

/** The call, outside the feedback. 19 Nov, /impeccable, second pass (Samyak: "separate the feedback from where the
 *  professor is… if it's just inside this box, it makes it look like the professor can only tell you about what this
 *  section is. And the debrief button and the image, they don't go well together"): one dark call bar above the skill
 *  strip, for the whole debrief. His camera and the button share the call's own navy, so they read as one thing; the
 *  feedback below is only his feedback. On a skill tab the call starts from that skill and carries on. While the call
 *  is on, the bar holds his place ("On a call") with Hang up; he's never on screen twice. */
export function CallBar({ from }: { from: Sel }) {
  const c = useContext(WalkCtx)
  const cam = useRef<HTMLDivElement>(null)
  if (!c) return null
  const at = from === 'all' || from === 'read' ? null : NAME[from].toLowerCase()
  return (
    <section className={[w.bar, c.active ? w.barOn : ''].join(' ')} aria-label={`Call with ${PROFESSOR.name}`}>
      <div ref={cam} className={w.barCam}>
        {c.active
          ? <Icon name={VIDEO} size={20} />
          : <><ProfPortrait size="lg" /><i className={w.barDot} aria-hidden="true" /></>}
      </div>
      <p className={w.barText} aria-live="polite">
        {c.active
          ? <><span className={w.barH}><span className={w.barLive} aria-hidden="true" />We’re on a call</span>
              <span className={w.barSub}>Move me anywhere on the page; I’ll stay where you put me.</span></>
          : <><span className={w.barEyebrow}>{PROFESSOR.name}</span>
              <span className={w.barH}>I’ll take you through your whole debrief</span>
              {/* 19 Nov (Samyak: "Can it not just be all in one line?"): short enough for one line at 1280 with the
                  sidebar open ("on a call" went; the title and Start the call say it). */}
              <span className={w.barSub}>{at ? `We’ll start with ${at}, then go skill by skill.` : 'We’ll go skill by skill, and I’ll point to what I mean on this page.'} Pause or hang up whenever you like.</span></>}
      </p>
      {/* On the call, hanging up lives on the call itself and the pill (the page around him is dimmed). */}
      {!c.active && <button type="button" className={w.barGo} onClick={() => { markOrigin(cam.current); c.start(from) }}>
            <Icon name={VIDEO} size={18} />Start the call
          </button>}
    </section>
  )
}

/** Whole visit, Focused: the professor's feedback, and only that (the call is CallBar, above the skills). His read and
 *  his recommendation, with the competency map in its own column. */
export function ProfPanel({ by, children, aside }: { by: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className={[w.panel, w.panelPlain, aside ? w.panelWide : ''].join(' ')} aria-label={`${PROFESSOR.name}’s feedback`}>
      <div className={w.panelBody}>
        <p className={w.panelBy}><b>{PROFESSOR.name}</b> · {by}</p>
        {children}
      </div>
      {aside && (
        <figure className={w.panelMap} data-walk="map">
          <figcaption className={w.panelBy}><b>Competency map</b> · this visit</figcaption>
          {aside}
        </figure>
      )}
    </section>
  )
}

/** `mark` (19 Nov): selectors for the things he names in this step, marked with `data-walk-mark` while it's up (the
 *  skills below target on the map step). */
interface Step { target: string; say: string; n?: number; mark?: string[] }
/** The radar's corner order. */
const RADAR_ORDER: SkillKey[] = ['hx', 'ex', 'dm', 'mg', 'tx', 'doc']
interface Sec { sel: Sel; kind: 'intro' | 'skill' | 'read' | 'outro' }

const NAME: Record<SkillKey, string> = { hx: 'History taking', ex: 'Physical exam', dm: 'Decision making', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }
const ORDINAL = ['First', 'Second', 'Third', 'Fourth']
const read = (s: string) => Math.max(4200, s.split(/\s+/).length * 290 + 1400)
const talk = (s: string) => s.split(/\s+/).length * 390 + 600
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const still = () => document.documentElement.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches

/** What the spotlight frames: the element and anything drawn past its edges (the radar's labels). */
function outline(el: Element) {
  const r = el.getBoundingClientRect()
  let { left, top, right, bottom } = r
  // Everything inside counts: the radar's labels are positioned outside its box (18 Nov: "the words are being cut off").
  const kids = el.querySelectorAll('*')
  for (let i = 0; i < kids.length && i < 400; i++) {
    const k = kids[i].getBoundingClientRect()
    if (!k.width) continue
    left = Math.min(left, k.left); top = Math.min(top, k.top); right = Math.max(right, k.right); bottom = Math.max(bottom, k.bottom)
  }
  return { left, top, right, bottom, width: right - left, height: bottom - top }
}
/** The nearest box that scrolls, so the walkthrough works whether the page or a panel scrolls. */
function scroller(el: Element): HTMLElement {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight + 4) return p
  }
  return (document.scrollingElement as HTMLElement) ?? document.documentElement
}

export function useProfWalk(o: {
  on: boolean; sel: Sel; onSel: (s: Sel) => void; keys: SkillKey[]; first: string; visit: ProfVisit
  scoreOf: (k: SkillKey) => number | null; target: number; overall: number
  /** The Reading tab (19 Nov): he goes through what he'd read after the skills, before wrapping up. */
  reading?: ReadingView
}) {
  const skills = o.keys.filter((k) => o.scoreOf(k) != null)
  const hasRead = !!o.reading?.picks.length
  const secs: Sec[] = useMemo(() => [{ sel: 'all', kind: 'intro' }, ...skills.map((k) => ({ sel: k, kind: 'skill' as const })), ...(hasRead ? [{ sel: 'read' as const, kind: 'read' as const }] : []), { sel: 'all', kind: 'outro' }], [skills.join(), hasRead]) // eslint-disable-line react-hooks/exhaustive-deps
  const [pos, setPos] = useState<{ sec: number; j: number } | null>(null)
  const [playing, setPlaying] = useState(true)
  // 19 Nov: a call has no voice or speed switches; he talks when the browser can speak, at his own pace.
  const [voice] = useState(canSpeak())
  // How fast he talks (and how long a step stays up when his voice is off).
  const [speed] = useState(1)
  const [done, setDone] = useState(false)
  const reps = useRef<Partial<Record<Sel, { lead?: WalkLead; pts?: WalkPt[] }>>>({})
  const [repV, setRepV] = useState(0)
  const selRef = useRef(o.sel)
  selRef.current = o.sel
  const active = !!pos

  const stepsOf = (i: number): Step[] => {
    const s = secs[i]
    if (!s) return []
    const v = o.visit
    // 18 Nov (Samyak: "you don't need to explain what the competency map is… you don't need to say that I will take you
    // through your whole session… just talk to them about what they should have done and what they can do better"): no
    // greeting, no tour of the page, no filler between points. The map step says what the scores were and where to focus.
    if (s.kind === 'intro') {
      const pct = (k: SkillKey) => `${NAME[k].toLowerCase()} at ${o.scoreOf(k)}%`
      const list = (ks: string[]) => ks.length < 2 ? ks.join('') : `${ks.slice(0, -1).join(', ')} and ${ks[ks.length - 1]}`
      const below = skills.filter((k) => (o.scoreOf(k) ?? 0) < o.target).sort((a, b) => (o.scoreOf(a) ?? 0) - (o.scoreOf(b) ?? 0))
      const low = below.slice(0, 2)
      const map = below.length === 0
        ? `Your overall score was ${o.overall}%, with every skill at or above the ${o.target}% target.`
        : `Your overall score was ${o.overall}%. ${cap(list(low.map(pct)))} ${low.length === 1 ? 'is' : 'are'} furthest below the ${o.target}% target, so most of my comments are there.`
      return [
        { target: '[data-walk="read"]', say: spokenFor(v.opening) ?? v.opening },
        // 19 Nov (Samyak: "when the professor is… talking about what scores you need to fix, can you highlight those"):
        // the skills he names light up, in the radar and in the list beside it.
        { target: '[data-walk="map"]', say: map, mark: low.flatMap((k) => [`[data-walk-skill="${k}"]`, `[data-walk="map"] [data-radar-i="${RADAR_ORDER.indexOf(k)}"]`]) },
      ]
    }
    // 19 Nov (Samyak: "now let's add the professor to the reading page"): his line, then each reading in his own words
    // (what it is and what to look for), lighting it as he goes. Never the references or credits.
    if (s.kind === 'read' && o.reading) {
      const r = o.reading
      return [
        { target: '[data-walk="read"]', say: r.lead },
        ...r.picks.map((p, i): Step => ({ target: `[data-reading-pick="${i + 1}"]`, say: p.say ?? `${r.picks.length > 1 ? `${ORDINAL[i]}, ` : ''}${p.title}. ${p.why}` })),
        // 20 Nov: then one line about the rotation's library materials, never each one by name.
        ...(r.library.length && hasLibraryLine(o.visit.opening) ? [{ target: '[data-walk="library"]', say: r.libraryLine }] : []),
      ]
    }
    if (s.kind === 'outro') {
      // 19 Nov: a sign-off closes the call, so the hang-up doesn't come straight after his takeaway.
      return [
        { target: '[data-walk="next"]', say: spokenOneThing(v.oneThing) },
        ...(hasSignOff(o.visit.opening) ? [{ target: '[data-walk="next"]', say: SIGN_OFF }] : []),
      ]
    }
    const k = s.sel as SkillKey
    const r = reps.current[k]
    const pts = r?.pts ?? []
    if (!r?.lead) return [{ target: '[data-walk="lead"]', say: `${NAME[k]}.` }]
    const sc = o.scoreOf(k)
    const lead: Step = { target: '[data-walk="read"]', say: `${sc != null ? spokenScore(k, sc) : ''}${spokenFor(r.lead.read) ?? r.lead.read}` }
    const notes: Step[] = pts.map((pt) => ({
      target: `[data-cpt="${pt.n}"]`,
      n: pt.n,
      say: [spokenFor(pt.why) ?? spokenFor(pt.text) ?? [pt.text, pt.why, pt.do].filter(Boolean).join(' '), pt.unscored ? SPOKEN_UNSCORED : ''].filter(Boolean).join(' '),
    }))
    const next: Step[] = r.lead.next ? [{ target: '[data-walk="next"]', say: spokenNext(r.lead.next, k) }] : []
    return [lead, ...notes, ...next]
  }

  const steps = pos ? stepsOf(pos.sec) : []
  const step = pos ? steps[Math.min(pos.j, steps.length - 1)] : undefined
  // A skill page counts as ready once its head has reported (or after a moment, for a page that never will).
  const [late, setLate] = useState(false)
  const want = pos ? secs[pos.sec]?.sel : null
  // Its points too, so a step never starts on a half-reported page (the clip for a step is matched by how many it has).
  const rep = reps.current[want as SkillKey]
  const ready = !!pos && o.sel === want && (secs[pos.sec].kind !== 'skill' || (!!rep?.lead && !!rep?.pts) || late)

  const stop = useCallback(() => { hushAll(); setPos(null); setDone(false) }, [])
  const next = () => {
    if (!pos) return
    fresh.current = false
    setDone(false)
    if (pos.j + 1 < steps.length) setPos({ sec: pos.sec, j: pos.j + 1 })
    else if (pos.sec + 1 < secs.length) setPos({ sec: pos.sec + 1, j: 0 })
    else { setPlaying(false); setDone(true) }
  }
  const back = () => {
    if (!pos) return
    fresh.current = false
    setDone(false)
    if (pos.j > 0) setPos({ sec: pos.sec, j: pos.j - 1 })
    // Back from a section's first point goes to the last thing he said before it, not to the top of that section
    // (18 Nov, Samyak: "the back button takes me back to the most recent thing I talked about"). -1 is "its last step",
    // settled once that section's page has said how many it has.
    else if (pos.sec > 0) setPos({ sec: pos.sec - 1, j: -1 })
  }
  const nextRef = useRef(next)
  nextRef.current = next

  // Go to the page the section is on.
  useEffect(() => {
    if (!pos) return
    setLate(false)
    if (o.sel !== want) o.onSel(want as Sel)
    const t = window.setTimeout(() => setLate(true), 1200)
    return () => window.clearTimeout(t)
  }, [pos?.sec, active]) // eslint-disable-line react-hooks/exhaustive-deps
  // The learner went to another page themselves: he stops.
  useEffect(() => { if (pos && o.sel !== want) stop() }, [o.sel]) // eslint-disable-line react-hooks/exhaustive-deps

  // Where the spotlight is, and when this step began (the player's progress fills from it).
  const [el, setEl] = useState<Element | null>(null)
  const [, setClock] = useState<{ t0: number; ms: number } | null>(null)
  const cardRef = useRef<HTMLElement>(null)
  const say = ready ? step?.say ?? '' : ''
  const markKey = ready && step?.mark ? step.mark.join(',') : ''
  useEffect(() => {
    if (!markKey) return
    const els = [...document.querySelectorAll(markKey)]
    const t = window.setTimeout(() => els.forEach((e) => e.setAttribute('data-walk-mark', '')), 500)
    return () => { window.clearTimeout(t); els.forEach((e) => e.removeAttribute('data-walk-mark')) }
  }, [markKey])
  // The step's voice, which Pause holds and Play carries on from the same word (18 Nov, Samyak: "I'm hearing the voice
  // twice… I can hear the voice again, even if I pause it"). Before, Play started the clip again from the top.
  const live = useRef<{ start: () => void; pause: () => void; rate: () => void } | null>(null)
  const playingRef = useRef(playing)
  playingRef.current = playing
  const speedRef = useRef(speed)
  speedRef.current = speed
  // Set when the walkthrough starts (or plays again from the top); any step after that clears it.
  const fresh = useRef(false)
  useEffect(() => {
    if (!pos || !ready || !step) return
    let alive = true
    const timers: number[] = []
    // A point's part opens first (the page's own pin), so wait for it before finding and framing it.
    timers.push(window.setTimeout(() => {
      if (!alive) return
      // Only the thing itself is framed (18 Nov, Samyak: "the things that are highlighted… smaller chunks").
      const t = document.querySelector(step.target)
      setEl(t)
      if (t) {
        const r = outline(t)
        // 19 Nov (Samyak: "make sure that the things that you're talking about are always ideally in the middle of the
        // screen, or as middle as they can get"): what he's on is always centred between the top bar and the bottom bar
        // (the phone's tabs, the desktop's Next on your shift), so what sits beside it (a point's conversation) shows too.
        // Taller than that space: its top goes to the top. The page's own ends stop it as near the middle as it gets.
        const top = 72, bottom = innerHeight - 84
        const need = r.height
        const dy = need > bottom - top ? r.top - top : r.top + need / 2 - (top + bottom) / 2
        if (Math.abs(dy) > 8) {
          scroller(t).scrollBy({ top: dy, behavior: still() ? 'auto' : 'smooth' })
        }
      }
    }, step.n != null ? 420 : 160))
    const go = () => { if (alive) timers.push(window.setTimeout(() => alive && nextRef.current(), 900)) }
    // A recorded clip for this step when there is one (data/profAudio.ts); otherwise the browser voice; with the voice
    // off, the step stays up for as long as it takes to read.
    const sec = secs[pos.sec]
    const j = Math.min(pos.j, steps.length - 1)
    // 18 Nov (Samyak: "would he just like go to a student and start talking about what they did… a short preamble might
    // be nice"): when the walkthrough starts, one line opens the conversation before his read. Not on Back, not with
    // his voice off.
    const pre = fresh.current && sec.kind === 'intro' && j === 0
    const text = pre ? `${spokenPreamble(o.first)} ${step.say}` : step.say
    // A recording for this step when there is one (data/profAudio.ts); otherwise the browser voice; with the voice off,
    // the step stays up for as long as it takes to read. A one-file recording may still be being cut ('wait').
    const found = voice ? segsFor(o.visit.opening, sec.kind === 'skill' ? (sec.sel as SkillKey) : sec.kind, j, steps.length, pre) : null
    const spokenMode = (): 'tts' | 'read' => (voice && canSpeak() ? 'tts' : 'read')
    let mode: 'clip' | 'tts' | 'read' | 'wait' = found instanceof Promise ? 'wait' : found ? 'clip' : spokenMode()
    let on = false
    let readT = 0
    let readLeft = read(step.say)
    let readAt = 0
    // The step's stretches of recording in order (the preamble, then the step's own); `k` is the one playing.
    let clips: { a: HTMLAudioElement; from: number; to?: number }[] = []
    let k = 0
    const cur = () => clips[k]
    const lenOf = (c: { a: HTMLAudioElement; from: number; to?: number }) => (c.to ?? c.a.duration) - c.from
    const clockFromAudio = () => {
      const r = speedRef.current
      if (clips.length && clips.every((c) => isFinite(lenOf(c)))) {
        const total = clips.reduce((t, c) => t + lenOf(c), 0)
        const heard = clips.slice(0, k).reduce((t, c) => t + lenOf(c), 0) + Math.max(0, (cur()?.a.currentTime ?? 0) - (cur()?.from ?? 0))
        setClock({ t0: performance.now() - (heard * 1000) / r, ms: (total * 1000) / r })
      } else setClock({ t0: performance.now(), ms: talk(text) / r })
    }
    const tts = () => {
      setClock({ t0: performance.now(), ms: talk(text) / speedRef.current })
      hushAll()
      // Only a sentence he finished moves him on (cancelling the browser voice also ends it).
      speak(text, 'Male', () => { if (on) go() }, 0.98 * speedRef.current)
    }
    // A recording can't play: the browser voice says it instead.
    const fallback = () => {
      if (!alive || mode !== 'clip') return
      mode = 'tts'
      cur()?.a.pause()
      if (on) tts()
    }
    const playCur = () => {
      const c = cur()
      if (!c) return
      hushAll(c.a)
      playingClip = c.a
      if (c.a.currentTime < c.from || (c.to != null && c.a.currentTime >= c.to)) c.a.currentTime = c.from
      c.a.play().catch((e: unknown) => { if ((e as Error)?.name !== 'AbortError') fallback() })
    }
    const build = (segs: Seg[]) => {
      clips = segs.map((s) => ({ a: new Audio(s.src), from: s.from ?? 0, to: s.to }))
      clips.forEach(({ a }) => liveClips.add(a))
      clips.forEach((c, i) => {
        const a = c.a
        a.playbackRate = speedRef.current
        let finished = false
        const end = () => {
          if (finished || !alive) return
          finished = true
          if (i < clips.length - 1) { k = i + 1; if (on) playCur() } else go()
        }
        a.addEventListener('loadedmetadata', () => { if (c.from && a.currentTime < c.from) a.currentTime = c.from; if (alive && on) clockFromAudio() })
        a.addEventListener('ended', end)
        // A stretch of a longer file stops at its own end.
        if (c.to != null) a.addEventListener('timeupdate', () => { if (a.currentTime >= (c.to as number)) { a.pause(); end() } })
        a.addEventListener('error', fallback)
      })
    }
    const begin = () => {
      if (mode === 'clip' && clips.length) { playCur(); clockFromAudio() }
      else if (mode === 'tts') tts()
      else if (mode === 'read') {
        readAt = performance.now()
        setClock({ t0: readAt - (read(step.say) - readLeft) / speedRef.current, ms: read(step.say) / speedRef.current })
        readT = window.setTimeout(go, readLeft / speedRef.current)
      } else setClock({ t0: performance.now(), ms: talk(text) / speedRef.current })
    }
    if (found instanceof Promise) {
      found.then((segs) => {
        if (!alive) return
        if (segs) { build(segs); mode = 'clip' } else mode = spokenMode()
        if (on) begin()
      })
    } else if (found) build(found)
    // Start (or carry on). Calling it twice does nothing, so only one voice ever plays.
    const start = () => {
      if (!alive || on) return
      on = true
      begin()
    }
    const pause = () => {
      if (!on) return
      on = false
      if (mode === 'clip') cur()?.a.pause()
      // The browser voice can't resume reliably, so Play says the sentence again.
      else if (mode === 'tts') stopSpeaking()
      else if (mode === 'read') { window.clearTimeout(readT); readLeft = Math.max(0, readLeft - (performance.now() - readAt) * speedRef.current) }
      setClock(null)
    }
    const rate = () => {
      if (mode === 'clip') { clips.forEach((c) => { c.a.playbackRate = speedRef.current }); if (on) clockFromAudio() }
      else if (on && mode !== 'wait') { pause(); start() }
    }
    live.current = { start, pause, rate }
    if (playingRef.current) timers.push(window.setTimeout(() => { if (playingRef.current) start() }, 250))
    else setClock(null)
    return () => {
      alive = false
      on = false
      if (live.current?.start === start) live.current = null
      timers.forEach((t) => window.clearTimeout(t))
      window.clearTimeout(readT)
      stopSpeaking()
      clips.forEach(({ a }) => { a.pause(); a.removeAttribute('src'); a.load(); liveClips.delete(a); if (playingClip === a) playingClip = null })
    }
  }, [pos?.sec, pos?.j, ready, voice, say, steps.length]) // eslint-disable-line react-hooks/exhaustive-deps
  // Pause holds the voice where it is; Play carries on from there.
  useEffect(() => { const l = live.current; if (l) { if (playing) l.start(); else l.pause() } }, [playing])
  // A new speed applies to the clip as it plays.
  useEffect(() => { live.current?.rate() }, [speed])
  // Back into a section lands on its last point once the section knows how many it has.
  useEffect(() => { if (pos && pos.j < 0 && ready) setPos({ sec: pos.sec, j: Math.max(0, steps.length - 1) }) }, [pos?.sec, pos?.j, ready, steps.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // Escape stops; the arrows step.
  useEffect(() => {
    if (!active) return
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'Escape') stop()
      else if (e.key === 'ArrowRight') nextRef.current()
      else if (e.key === 'ArrowLeft') back()
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => hushAll(), [])
  // 19 Nov: no Done button on a call; when he has said everything, he hangs up.
  useEffect(() => { if (!done || !pos) return; const t = window.setTimeout(stop, 1400); return () => window.clearTimeout(t) }, [done]) // eslint-disable-line react-hooks/exhaustive-deps
  // Never on the other versions: switching away ends it.
  useEffect(() => { if (!o.on && pos) stop() }, [o.on]) // eslint-disable-line react-hooks/exhaustive-deps

  const api: WalkApi | null = useMemo(() => (o.on ? {
    active,
    n: ready && step?.n != null ? step.n : null,
    start: (from: Sel) => {
      const i = from === 'all' ? 0 : Math.max(0, secs.findIndex((s) => s.sel === from))
      fresh.current = i === 0
      warmUp(o.visit.opening)
      setDone(false); setPlaying(true); setEl(null); setPos({ sec: i, j: 0 })
    },
    stop,
    reportPts: (pts) => { const s = selRef.current; reps.current[s] = { ...reps.current[s], pts }; setRepV((v) => v + 1) },
    reportLead: (lead) => { const s = selRef.current; reps.current[s] = { ...reps.current[s], lead }; setRepV((v) => v + 1) },
  } : null), [o.on, active, ready, step?.n, secs, repV]) // eslint-disable-line react-hooks/exhaustive-deps

  const label = !pos ? '' : secs[pos.sec].kind === 'intro' ? 'Whole visit' : secs[pos.sec].kind === 'outro' ? 'Wrapping up' : secs[pos.sec].kind === 'read' ? 'Reading' : NAME[secs[pos.sec].sel as SkillKey]
  const player = pos ? (
    <Player cardRef={cardRef} el={el} say={say} label={label} at={Math.max(0, Math.min(pos.j < 0 ? steps.length - 1 : pos.j, steps.length - 1)) + 1} of={steps.length}
      talking={playing && !done && voice && canSpeak()} playing={playing && !done} onPlay={() => setPlaying(!playing)} onStop={stop} />
  ) : null
  return { api, player }
}

/** Only one voice at a time, whatever happens: a new one silences any clip or browser voice still going, and hanging
 *  up silences them all (19 Nov, Samyak: "I can still hear the audio… the professor is paused"). */
let playingClip: HTMLAudioElement | null = null
const liveClips = new Set<HTMLAudioElement>()
function hushAll(keep?: HTMLAudioElement) {
  stopSpeaking()
  liveClips.forEach((a) => { if (a !== keep) a.pause() })
  playingClip = keep ?? null
}

// 19 Nov (Samyak: "imagine the professor is like in a Zoom call with you, and you're screen sharing your whole debrief
// with him… a movable element on the page… you can move him around wherever you want, but then basically he stays in
// that position, but it highlights the things that he's talking about"). He's a video-call tile: his picture framed
// like a camera, his name on it, a ring while he talks, the call's controls under him. Drag him anywhere (or move him
// with the grip and the arrow keys); he stays there, this visit and the next. Mobbin: Quo's floating call window,
// VEED's sharing state, Delphi's "Talking" label.
const CALL_POS = 'oncall-prof-call'
type CallPos = { fx: number; fy: number }
function loadCallPos(): CallPos {
  try {
    const v = JSON.parse(localStorage.getItem(CALL_POS) ?? 'null') as CallPos | null
    if (v && typeof v.fx === 'number' && typeof v.fy === 'number') return { fx: Math.min(1, Math.max(0, v.fx)), fy: Math.min(1, Math.max(0, v.fy)) }
  } catch { /* private mode: bottom right */ }
  return { fx: 1, fy: 1 }
}
function saveCallPos(v: CallPos) { try { localStorage.setItem(CALL_POS, JSON.stringify(v)) } catch { /* this visit only */ } }
/** Where he can go: inside the window, under the top bar, above the phone's "Next" bar. */
function callRoom(card: HTMLElement) {
  const phone = innerWidth <= 700
  const m = phone ? 10 : 16, top = phone ? 56 : 64, bottom = phone ? 84 : 16
  const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight
  return { x0: m, y0: top, w: Math.max(0, vw - card.offsetWidth - m * 2), h: Math.max(0, vh - card.offsetHeight - top - bottom) }
}

const HANG_UP = 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'
const GRIP = 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'

function Player(p: {
  cardRef: React.RefObject<HTMLElement>; el: Element | null; say: string; label: string; at: number; of: number
  talking: boolean; playing: boolean; onPlay: () => void; onStop: () => void
}) {
  const spot = useRef<HTMLDivElement>(null)
  const holes = useRef<SVGGElement>(null)
  const dim = useRef<SVGSVGElement>(null)
  const glows = useRef<HTMLDivElement>(null)
  // The spotlight follows its target every frame (the page scrolls, parts open), set straight on the element.
  // 19 Nov (Samyak: "I would also like to see if it's better to highlight the left side problem as well… if the
  // highlighted thing is also lit up and not part of the… background"): the dimming is drawn as a mask with a hole for
  // the item he's on and one for each thing it's linked to (the Breakdown rows and conversation it points at, marked
  // data-lit by the page's own pin), so both halves of a point stay lit. Holes may overlap; the light just joins up.
  useEffect(() => {
    let raf = 0
    let cur: { x: number; y: number; w: number; h: number } | null = null
    const NS = 'http://www.w3.org/2000/svg'
    const tick = () => {
      const s = spot.current, g = holes.current, svg = dim.current, gl = glows.current
      const r = p.el?.isConnected ? outline(p.el) : null
      if (s && g && svg && gl) {
        if (r && r.height > 0) {
          // A little room around it; more around a chart, so its labels sit well inside the light.
          const pad = p.el?.querySelector('svg') ? 14 : 10
          const want = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 }
          // Glide to the next item (the old spotlight's transition), straight there with reduced motion.
          const k = still() || !cur ? 1 : 0.22
          cur = cur ? { x: cur.x + (want.x - cur.x) * k, y: cur.y + (want.y - cur.y) * k, w: cur.w + (want.w - cur.w) * k, h: cur.h + (want.h - cur.h) * k } : want
          s.style.opacity = '1'
          s.style.transform = `translate(${cur.x}px, ${cur.y}px)`
          s.style.width = `${cur.w}px`
          s.style.height = `${cur.h}px`
          const boxes = [cur]
          for (const e of document.querySelectorAll('[data-lit]')) {
            if (!p.el || e === p.el || p.el.contains(e) || e.contains(p.el)) continue
            const b = e.getBoundingClientRect()
            if (!b.width || !b.height || b.bottom < 0 || b.top > innerHeight) continue
            boxes.push({ x: b.left - 6, y: b.top - 6, w: b.width + 12, h: b.height + 12 })
          }
          // 19 Nov (Samyak: "if two or three of them are close together, can you highlight the whole thing instead of
          // highlighting them individually?"): linked rows that sit close together (gap under 16 px, overlapping
          // sideways) merge into one light, so a run of rows reads as one group. Works from layout alone, any patient.
          const linked = boxes.splice(1).sort((m, n) => m.y - n.y)
          for (let i = 0; i < linked.length; i++) {
            for (let j = i + 1; j < linked.length; j++) {
              const m = linked[i], n = linked[j]
              const gapY = Math.max(m.y, n.y) - Math.min(m.y + m.h, n.y + n.h)
              const overlapX = Math.min(m.x + m.w, n.x + n.w) - Math.max(m.x, n.x)
              if (gapY < 16 && overlapX > 0) {
                const x = Math.min(m.x, n.x), y = Math.min(m.y, n.y)
                linked[i] = { x, y, w: Math.max(m.x + m.w, n.x + n.w) - x, h: Math.max(m.y + m.h, n.y + n.h) - y }
                linked.splice(j, 1); j = i
              }
            }
          }
          boxes.push(...linked)
          while (g.childNodes.length < boxes.length) { const c = document.createElementNS(NS, 'rect'); c.setAttribute('fill', 'black'); g.appendChild(c) }
          while (g.childNodes.length > boxes.length) g.lastChild?.remove()
          boxes.forEach((b, i) => {
            const c = g.childNodes[i] as SVGRectElement
            c.setAttribute('x', `${b.x}`); c.setAttribute('y', `${b.y}`); c.setAttribute('width', `${Math.max(0, b.w)}`); c.setAttribute('height', `${Math.max(0, b.h)}`)
            c.setAttribute('rx', i ? '12' : '16')
          })
          // The same edge shadow as the main light, round each linked row (19 Nov: sharp edges, no feather).
          const more = boxes.slice(1)
          while (gl.childNodes.length < more.length) { const d = document.createElement('div'); d.className = w.glow; gl.appendChild(d) }
          while (gl.childNodes.length > more.length) gl.lastChild?.remove()
          more.forEach((b, i) => {
            const d = gl.childNodes[i] as HTMLDivElement
            d.style.transform = `translate(${b.x}px, ${b.y}px)`; d.style.width = `${Math.max(0, b.w)}px`; d.style.height = `${Math.max(0, b.h)}px`
          })
          svg.style.opacity = '1'
        } else { s.style.opacity = '0'; svg.style.opacity = '0'; gl.replaceChildren(); cur = null }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [p.el])

  // Where he sits, as a share of the room he has, so a corner stays a corner when the window changes size.
  const [at, setAt] = useState<CallPos>(loadCallPos)
  const [dragging, setDragging] = useState(false)
  const apply = (v: CallPos) => {
    const c = p.cardRef.current
    if (!c) return
    const r = callRoom(c)
    c.style.left = `${Math.round(r.x0 + r.w * v.fx)}px`
    c.style.top = `${Math.round(r.y0 + r.h * v.fy)}px`
  }
  // 19 Nov, the one moment: his camera lifts out of where you started him (the panel or the skill's button) and settles
  // where the call lives. Straight in with reduced motion.
  useLayoutEffect(() => {
    const card = p.cardRef.current
    const from = callOrigin
    callOrigin = null
    if (!card || !from || still()) return
    apply(at)
    const to = card.getBoundingClientRect()
    if (!to.width || !from.rect.width) return
    card.style.animation = 'none'
    card.animate([
      { transformOrigin: 'top left', transform: `translate(${from.rect.left - to.left}px, ${from.rect.top - to.top}px) scale(${from.rect.width / to.width}, ${from.rect.height / to.height})`, borderRadius: `${from.radius}px`, opacity: 1 },
      { transformOrigin: 'top left', transform: 'none', opacity: 1 },
    ], { duration: 620, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    apply(at)
    const on = () => apply(at)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }) // eslint-disable-line react-hooks/exhaustive-deps
  const drag = useRef<{ dx: number; dy: number; id: number } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button:not([data-grip])')) return
    const c = p.cardRef.current
    if (!c) return
    const b = c.getBoundingClientRect()
    drag.current = { dx: e.clientX - b.left, dy: e.clientY - b.top, id: e.pointerId }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDragging(true)
    e.preventDefault()
  }
  const toPos = (x: number, y: number): CallPos => {
    const c = p.cardRef.current
    if (!c) return at
    const r = callRoom(c)
    return { fx: r.w ? Math.min(1, Math.max(0, (x - r.x0) / r.w)) : 1, fy: r.h ? Math.min(1, Math.max(0, (y - r.y0) / r.h)) : 1 }
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    apply(toPos(e.clientX - d.dx, e.clientY - d.dy))
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    const v = toPos(e.clientX - d.dx, e.clientY - d.dy)
    setAt(v)
    saveCallPos(v)
  }
  // Moving him without a mouse: the grip and the arrow keys (not the walkthrough's own arrows while it has focus).
  const nudge = (e: React.KeyboardEvent) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!k) return
    e.preventDefault()
    e.stopPropagation()
    const step = e.shiftKey ? 0.25 : 0.08
    const v = { fx: Math.min(1, Math.max(0, at.fx + k[0] * step)), fy: Math.min(1, Math.max(0, at.fy + k[1] * step)) }
    setAt(v)
    saveCallPos(v)
  }

  // The sharing pill sits just under anything pinned to the top of the window (the prototype's demo bar).
  const pill = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    const fit = () => {
      const el = pill.current
      if (!el) return
      let top = 12
      for (let h = document.elementFromPoint(innerWidth / 2, 4); h && h !== document.body; h = h.parentElement) {
        if (el.parentElement?.contains(h)) break
        const pos = getComputedStyle(h).position
        if (pos === 'fixed' || pos === 'sticky') { top = Math.max(top, h.getBoundingClientRect().bottom + 10); break }
      }
      el.style.top = `${Math.round(top)}px`
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  // On the page's body, so no transformed ancestor can trap the fixed layer.
  return createPortal(
    <div className={w.layer}>
      {/* 18 Nov (Samyak: "if my mouse hovers over something accidentally, it doesn't do anything"): while he's showing
          you round, a clear layer over the page takes the pointer, so nothing under it reacts to hover or clicks. The
          wheel still scrolls the page. Touch screens have no hover, so there it's off and the page scrolls as usual. */}
      <div className={w.shield} aria-hidden="true"
        onWheel={(e) => { const t = p.el?.isConnected ? scroller(p.el) : (document.scrollingElement as HTMLElement); t?.scrollBy({ top: e.deltaY, left: e.deltaX }) }} />
      <svg ref={dim} className={w.dim} aria-hidden="true">
        <defs>
          <mask id="walk-holes" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            <g ref={holes} />
          </mask>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" mask="url(#walk-holes)" />
      </svg>
      <div ref={glows} aria-hidden="true" />
      <div ref={spot} className={w.spot} aria-hidden="true" />
      {/* Who you're with, and the way out. Never "sharing": nothing leaves the learner's screen (19 Nov, Samyak: "they
          think that my actual screen is being shared without my permission"). */}
      <p ref={pill} className={w.sharing}>
        <span className={w.sharingDot} aria-hidden="true" />
        <span>Going through your debrief<span className={w.sharingMore}> with {PROFESSOR.name}</span></span>
        <button type="button" onClick={p.onStop}>End</button>
      </p>
      <section ref={p.cardRef} className={[w.call, dragging ? w.callDragging : ''].join(' ')} data-talking={p.talking || undefined} data-paused={!p.playing || undefined}
        aria-label={`Call with ${PROFESSOR.name}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <ProfPortrait size="lg" />
        <button type="button" data-grip className={w.grip} onKeyDown={nudge} aria-label="Move the call (arrow keys)" title="Drag to move">
          <Icon name={GRIP} size={16} stroke={3} />
        </button>
        <span className={w.nameTag}>
          {p.talking && <span className={w.talking} aria-hidden="true"><i /><i /><i /></span>}
          {!p.playing && <Icon name="pause" size={12} />}
          {p.playing ? PROFESSOR.name : 'Paused'}
        </span>
        {/* 19 Nov (Samyak: "I know that's not like a real… call, but I would still like the ability to pause"): pause and
            hang up, side by side at the foot of his camera, the way a call puts its buttons. */}
        <div className={w.callBtns}>
          <button type="button" className={w.cPause} onClick={p.onPlay} aria-label={p.playing ? 'Pause' : 'Carry on'} title={p.playing ? 'Pause' : 'Carry on'}>
            <Icon name={p.playing ? 'pause' : 'play'} size={16} />
          </button>
          <button type="button" className={w.cEnd} onClick={p.onStop} aria-label="Hang up" title="Hang up (Esc)"><Icon name={HANG_UP} size={16} /></button>
        </div>
        {/* What he says is the highlighted feedback itself; screen readers get where he is and his words. */}
        <p className={w.sr} aria-live="polite">{`${p.label}, ${p.at} of ${p.of}. ${p.say}`}</p>
      </section>
    </div>,
    document.body,
  )
}
