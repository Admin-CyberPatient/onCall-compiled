// The professor's Foundations lectures (Samyak, 30 Nov): "the professor has opened up his screen and is taking you
// through the slide deck presentation that he made for that section", like the debrief. One lecture per Foundations
// section (foundations.ts); slides and scripts from docs/current/32 (draft for the doctor).
//
// v2 (Samyak, 30 Nov: "very basic… somebody made this in PowerPoint"; research: YouTube's video + chapters/transcript,
// Canva Live's presenter stage, Descript and Telegram calls, Uxcel's contents rail):
// - It reads as a screen share. A deep stage in the app colour (the rotation's inside a rotation); his slide on the
//   left, and on the right, filling what was empty, his camera as a full vertical portrait with what he's saying in a
//   bubble under it (the captions).
// - He points at what he's talking about. Each sentence lights its point on the slide (a solid chip, the rest of the
//   slide steps back); some sentences run through every point in turn. Set by hand in docs/current/32_…Highlights.json.
// - Two tabs, each with a job. Lecture: listen while he walks you through the short version. Notes: the complete text
//   (doc 30) to read at your own pace, without sound, and to come back to; he sends you there himself ("the full
//   lists are in the notes"). Notes has no player controls, and opening it pauses him.
// - The learner is in charge: pause, play, back, next, any slide from the progress bar, captions, mute, minimise (Esc
//   or a click outside; a small player keeps going), close. Reopening lands on the slide and sentence where they
//   stopped, quiet, until they press play (lectureStore.ts).
// - It opens by itself once in a learner's life per section: the first time they reach it in a Guided case.
// - The voice is the browser's for now; ElevenLabs records the approved scripts later (11_Backend_Handoff).
// - Never a time or a length: visits are the only measure (01 §1). No pictures yet: doc 30's are third-party.
// - v4, the build (Samyak, 30 Nov: Stage Show scenes were "a bit overboard… I still want it to feel like a lecture… the
//   text as the main thing, and something on top of it… subtle, clean, simple… work for every single rotation"). The
//   slide is still the text; what's on top comes only from the slide's own blocks and the highlights file, so every
//   lecture and every rotation gets it with no extra content: every point is fully visible from the start, and only
//   the rest of the slide dims while he points at something (Samyak, 30 Nov); a sequence's rail fills to where he is;
//   a figure he says (70–80%) gets a drawn underline. The dropped scenes are in docs/dropped/lecture-scenes-30nov/.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons'
import { FOUNDATIONS, deckOf, foundationFor, playsHere, stepLabel, type DeckMode, type DeckSlide, type FBlock, type Foundation } from './foundations'
import { Block, inline } from './foundationsView'
import { scopeCss, slideCss } from './briefingEdits'
import { ROTATION, deckId, lecture, useLecture, type Pos } from './lectureStore'
import { SlideScene, sceneLines } from './lectureScenes'
import { PROF_NAME, sayAloud, useProf, useVoice, withYou } from './professor'
import { CASE, type Step } from './data'
import deskPhoto from './assets/professor-desk.webp'

const NAME = PROF_NAME.replace('Professor ', 'Prof. ')
const CC_KEY = 'oc-lecture-cc'
/** Prototype only (1 Dec): the prototype bar's Look "briefings in a sample colour", for a rotation with no colour yet. */
const SAMPLE = () => { try { return !CASE.rotation.key && localStorage.getItem('sim-look-4') === 'oncall-cardio' } catch { return false } }
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Opens a section's lecture the first time a Guided-case step needs it, and holds playback while one of his pop-ups is
 *  up. Rendered on every step of the visit (App.tsx); the player itself shows whenever a lecture is open. */
export function Lecture({ step }: { step: Step }) {
  const p = useProf()
  const lec = useLecture()
  const f = foundationFor(step)
  // The first time: after his hello, with nothing else asking for the learner's attention.
  useEffect(() => {
    // 1 Dec: only on the briefing's own page (playsHere); other pages point to it (professor.tsx, pointerLine).
    if (!f || !playsHere(step) || !withYou(p.phase) || p.walk === false || p.intro || p.gate || p.oops || p.tour) return
    // 3 Dec: after Yes (walk true), it opens on each briefing page of this visit, even if an earlier try already saw it.
    if (p.walk === true ? lecture.shownThisVisit(f.n) : lecture.seen(f.n)) return
    const t = window.setTimeout(() => (p.walk === true ? lecture.openForVisit(f.n, stepLabel(step)) : lecture.autoOpen(f.n, stepLabel(step))), 450)
    return () => clearTimeout(t)
    // 2 Dec (Samyak: "the reset doesn't work"): lec.resetN re-runs this after the prototype bar's Reset briefings or As a
    // later rotation, so the briefing for the page you're on opens again at once, in its new way (basics first, or the
    // rotation's part alone).
  }, [step.id, p.phase, p.walk, !!p.intro, !!p.gate, !!p.oops, !!p.tour, lec.resetN]) // eslint-disable-line react-hooks/exhaustive-deps
  // His pop-ups (fill in your chart, a wrong answer) need the learner: he stops talking until they're done.
  useEffect(() => { if (p.gate || p.oops || p.intro) lecture.setPlaying(false) }, [!!p.gate, !!p.oops, !!p.intro]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = FOUNDATIONS.find((x) => x.n === lec.open)
  if (!open || p.intro) return null
  return <Player key={`${open.n}-${lec.mode}-${lec.n}`} f={open} mode={lec.mode} />
}

/* ---------- The slide: every point numbered in reading order, so a sentence can light it ---------- */
type Lit = { on: Set<number>; any: boolean }
function SlideBody({ blocks, lit, reached }: { blocks: FBlock[]; lit: Lit; reached: (n: number) => boolean }) {
  let i = 0
  const pt = (child: ReactNode, key: number | string, as: 'li' | 'p' | 'tr' = 'li', extra = '') => {
    const n = i++
    const on = lit.on.has(n)
    const cls = `oc-lp ${on ? 'oc-lp-on' : ''} ${reached(n) ? '' : 'oc-lp-wait'} ${extra}`
    const st = { '--i': n } as CSSProperties // the order they arrive in when the slide comes up
    if (as === 'tr') return <tr key={key} className={cls} style={st}>{child}</tr>
    if (as === 'p') return <p key={key} className={cls} style={st}>{child}</p>
    return <li key={key} className={cls} style={st}>{child}</li>
  }
  return (
    <div className={`oc-lec-points ${lit.any ? 'oc-lec-pointing' : ''}`}>
      {blocks.map((b, j) => {
        switch (b.t) {
          case 'ul': case 'ol': {
            const L = b.t === 'ul' ? 'ul' : 'ol'
            return <L key={j} className={`oc-lec-${b.t}`}>{b.items.map((x, k) => pt(<span>{figures(x)}</span>, k))}</L>
          }
          case 'flow': {
            // The rail fills down to the last step he has reached.
            const from = i
            const upTo = b.steps.reduce((m, _x, k) => (reached(from + k) ? k : m), -1)
            const fill = { '--fill': b.steps.length > 1 ? Math.max(0, upTo) / (b.steps.length - 1) : 1 } as CSSProperties
            return <ol key={j} className="oc-lec-flow" style={fill} aria-label="In order">{b.steps.map((x, k) => pt(<span>{x}</span>, k))}</ol>
          }
          case 'table':
            return (
              <div key={j} className="oc-lec-table" tabIndex={0} role="region" aria-label={b.head.join(', ')}>
                <table>
                  <thead><tr>{b.head.map((h, k) => <th key={k} scope="col">{inline(h)}</th>)}</tr></thead>
                  <tbody>{b.rows.map((r, k) => pt(r.map((c, m) => m === 0 ? <th key={m} scope="row">{inline(c)}</th> : <td key={m}>{inline(c)}</td>), k, 'tr'))}</tbody>
                </table>
              </div>
            )
          case 'p': return pt(<span>{figures(b.text)}</span>, j, 'p', 'oc-lec-p')
          case 'quote': return pt(<span>{inline(b.text)}</span>, j, 'p', 'oc-lec-quote')
          case 'formula': return pt(<span>{b.text}</span>, j, 'p', 'oc-lec-formula')
          default: return null
        }
      })}
    </div>
  )
}
/** The first sentence of the slide that lights each point (a run-through lights them all). */
function firstLit(slide: { lines: { hl: number[] | 'all' }[]; blocks: FBlock[] }) {
  const at: Record<number, number> = {}
  const total = countPoints(slide.blocks)
  slide.lines.forEach((l, k) => {
    const ns = l.hl === 'all' ? Array.from({ length: total }, (_x, n) => n) : l.hl
    for (const n of ns) if (at[n] === undefined) at[n] = k
  })
  // A point no sentence lights comes up with the point before it, so a slide never has one line faint while
  // unmentioned lines are already up (Samyak, 30 Nov). Only points before the first lit one show from the start.
  for (let n = 1; n < total; n++) if (at[n] === undefined && at[n - 1] !== undefined) at[n] = at[n - 1]
  return at
}
/** A figure in a point (70–80%, 0 to 10) gets a drawn underline once he lights the point. */
const FIG = /(\d+(?:[–-]\d+)?\s?%|\b\d+ to \d+\b)/
function figures(text: string): ReactNode {
  if (!FIG.test(text)) return inline(text)
  return text.split(FIG).map((part, k) => (k % 2
    ? <span key={k} className="oc-lec-fig">{part}<svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 5.5 C 25 2, 60 2.5, 98 4" pathLength={1} /></svg></span>
    : <Fragment key={k}>{inline(part)}</Fragment>))
}
const countPoints = (blocks: FBlock[]) => blocks.reduce((n, b) =>
  n + (b.t === 'ul' || b.t === 'ol' ? b.items.length : b.t === 'table' ? b.rows.length : b.t === 'flow' ? b.steps.length : b.t === 'p' || b.t === 'quote' || b.t === 'formula' ? 1 : 0), 0)

/* ---------- The notes: doc 30 to read, with its own contents ---------- */
// Doc 30's pictures are third-party web photos we can't ship: left out here (not shown as empty boxes) until the
// doctor's own are made (11_Backend_Handoff).
const noPics = (bs: FBlock[]): FBlock[] => bs.filter((b) => b.t !== 'img').map((b) =>
  b.t === 'example' || b.t === 'avoid' || b.t === 'remember' ? { ...b, blocks: noPics(b.blocks) } : b)
function Notes({ f, onLecture }: { f: Foundation; onLecture: () => void }) {
  const blocks = noPics(f.blocks)
  const heads = blocks.flatMap((b, i) => b.t === 'h' ? [{ i, text: b.text }] : b.t === 'example' ? [{ i, text: `Example: ${b.title}` }] : [])
  const [at, setAt] = useState(heads[0]?.i ?? -1)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = body.current
    if (!root) return
    const io = new IntersectionObserver((es) => {
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (v) setAt(Number((v.target as HTMLElement).dataset.i))
    }, { root, rootMargin: '0px 0px -70% 0px' })
    root.querySelectorAll('[data-i]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  const go = (i: number) => { body.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); setAt(i) }
  return (
    <div className="oc-notes2">
      <nav className="oc-notes2-toc" aria-label="In these notes">
        <p>In these notes</p>
        <ol>{heads.map((h) => <li key={h.i}><button type="button" aria-current={at === h.i ? 'true' : undefined} onClick={() => go(h.i)}>{h.text}</button></li>)}</ol>
        <button type="button" className="oc-notes2-back" onClick={onLecture}><Icon name="play" size={13} />Back to the briefing</button>
      </nav>
      <div className="oc-notes2-body" ref={body} tabIndex={0} aria-label={`${f.title}: notes`}>
        <article>
          <p className="oc-notes2-lead">{f.core}</p>
          {blocks.map((b, i) => (
            <Fragment key={i}>
              {b.t === 'h' ? <h3 className="oc-notes2-h" data-i={i}>{b.text}</h3>
                : b.t === 'example' ? <div data-i={i}><Block b={b} /></div>
                : <Block b={b} />}
            </Fragment>
          ))}
        </article>
      </div>
    </div>
  )
}

/* ---------- The player ---------- */
/** What the player needs from outside: the lecture store in a visit, or Admin → Briefings' preview (3 Dec), which
 *  plays the same player over the Admin without touching the learner's saved places. */
export type LecCtl = {
  playing: boolean; min: boolean; auto: boolean
  setPlaying(p: boolean): void; close(): void; minimise(m: boolean): void
  pos(id: string): Pos | null; setPos(id: string, p: Pos): void; heard(id: string): void; finished(id: string): void
}
export function Player({ f, mode, rotation, deck: given, ctl: own, sample, endLabel, embedded, jump, onPlace }: {
  f: Foundation; mode: DeckMode
  /** The Admin's preview: which rotation's part, the deck to play, and its own controls. */
  rotation?: string; deck?: DeckSlide[]; ctl?: LecCtl; sample?: boolean; endLabel?: string
  /** Admin → Briefings (3 Dec, rebuilt): the player sits in the page, in a frame of its own: no close, no Esc. */
  embedded?: boolean
  /** Go to a slide from outside (a new `n` each time). */
  jump?: { i: number; n: number }
  /** Where it is, for the Admin's script beside it. */
  onPlace?: (p: { s: number; k: number; ended: boolean; playing: boolean }) => void
}) {
  const lec = useLecture()
  const ctl: LecCtl = own ?? { ...lecture, playing: lec.playing, min: lec.min, auto: lec.auto }
  const ROT = rotation ?? ROTATION
  const [voiceOn, setVoiceOn] = useVoice()
  /** The basics were seen in an earlier rotation: it starts on the rotation's part, the basics a tap away. */
  const alone = mode === 'rot'
  const deck = given ?? deckOf(f, ROT, mode)
  const id = deckId(f.n, mode)
  const title = f.title
  /* 2 Dec (Samyak): the two parts, told apart and easy to move between. A briefing with a rotation part is one deck:
     the basics, then the rotation's part, each opened by a title slide (foundations.ts, deckOf). The switch in the
     header shows which part is playing and goes to the other, back to where they were in it. */
  // Two parts only when the deck has both (Admin → Briefings plays a rotation's part on its own, 3 Dec).
  const hasRot = deck.some((d) => d.rot) && deck.some((d) => !d.rot)
  const rotAt = deck.findIndex((d) => d.rot)
  const basicsAt = hasRot ? deck.findIndex((d) => d.chapter === 'basics') : 0
  /** The two parts in the order they play: the basics first, or (a later rotation) the rotation's part first. */
  const split = hasRot ? Math.max(rotAt, basicsAt) : deck.length
  const groups = hasRot ? [{ rot: !!deck[0].rot, from: 0, to: split }, { rot: !deck[0].rot, from: split, to: deck.length }] : [{ rot: !!deck[0]?.rot, from: 0, to: deck.length }]
  const home = 0 // where it starts, and Watch again goes back to
  // Where they stopped; otherwise the start of the part it opens on.
  const [start] = useState(() => ctl.pos(id) ?? { s: home, k: 0 })
  const s0 = Math.min(start.s, deck.length - 1)
  const [s, setS] = useState(s0)
  const [k, setK] = useState(Math.min(start.k, deck[s0].lines.length - 1))
  const [dir, setDir] = useState<1 | -1>(1)
  const resumed = useRef(start.s !== home || start.k > 0)
  const [ended, setEnded] = useState(false)
  const [tab, setTab] = useState<'talk' | 'notes'>('talk')
  const [cc, setCcState] = useState(() => { try { return localStorage.getItem(CC_KEY) !== 'off' } catch { return true } })
  const setCc = (v: boolean) => { setCcState(v); try { localStorage.setItem(CC_KEY, v ? 'on' : 'off') } catch { /* private window */ } }
  const [talking, setTalking] = useState(false)
  const playing = ctl.playing && !ended && tab === 'talk'
  const slide = deck[s]
  const line = slide.lines[k] ?? { text: '', hl: [] }
  /* 1 Dec (Samyak): which part is playing should be plain to see. The basics are the app navy; the rotation's part is
     the rotation's colour (oncall.css [data-rotation]; navy where a rotation has none yet), and each slide says which
     part it's in. */
  const inRot = !!slide.rot
  const partName = inRot ? ROT : 'The basics'
  const here = groups.find((g) => s >= g.from && s < g.to) ?? groups[0]
  const partFrom = here.from
  const partLen = here.to - here.from
  /** A later rotation: the basics are a refresher after the rotation's part, so he stops there and offers them. */
  const [rotDone, setRotDone] = useState(false)
  // Where they were in each part, so the switch takes them back to it.
  const left = useRef<{ basics: { s: number; k: number } | null; rot: { s: number; k: number } | null }>({ basics: null, rot: null })
  const toPart = (rot: boolean) => {
    if (rot === inRot) return
    if (!ended) left.current[inRot ? 'rot' : 'basics'] = { s, k }
    const back = left.current[rot ? 'rot' : 'basics']
    const to = back ?? { s: rot ? rotAt : basicsAt, k: 0 }
    setEnded(false); setRotDone(false); setDir(to.s >= s ? 1 : -1); setS(to.s); setK(deck[to.s]?.chapter ? 0 : to.k); resumed.current = false
    if (tab !== 'talk') setTab('talk')
    ctl.setPlaying(true)
  }


  /* 3 Dec (Samyak: the History taking scenes are "not overboard and not too subtle"; the template for the rest): a slide
     with a scene opens on it while he says its first sentence or two; the points take over once he has said them and
     the scene has played out (he waits for it if he's quicker). Replay brings it back. Reduced motion: no scene. */
  const spec = !slide.chapter && !calm() ? slide.scene : undefined
  const sLines = spec ? Math.min(sceneLines(spec), slide.lines.length) : 0
  const [sceneDone, setSceneDone] = useState(false)
  const [sceneRun, setSceneRun] = useState(0)
  const doneRef = useRef(false)
  const held = useRef<(() => void) | null>(null)
  useEffect(() => { setSceneDone(false); doneRef.current = false; held.current = null }, [s])
  const showScene = !!spec && !ended && (k < sLines || !sceneDone)
  const sceneEnded = () => { doneRef.current = true; setSceneDone(true); const h = held.current; held.current = null; h?.() }
  const replayScene = () => { doneRef.current = false; setSceneDone(false); setSceneRun((x) => x + 1) }

  // He says the slide's script a sentence at a time (the bubble follows), then a breath, then the next slide.
  useEffect(() => {
    if (!playing) { setTalking(false); return }
    setTalking(true); resumed.current = false; ctl.heard(id)
    let t = 0
    const next = () => {
      // The scene's sentences are said: wait for the scene to finish before the points (or the next slide) come on.
      if (spec && k === sLines - 1 && !doneRef.current) { held.current = advance; return }
      advance()
    }
    const advance = () => {
      if (k < slide.lines.length - 1) { setK(k + 1); return }
      if (alone && hasRot && s === split - 1) { setEnded(true); setRotDone(true); ctl.setPlaying(false); ctl.finished(id); return }
      if (s < deck.length - 1) { t = window.setTimeout(() => { setDir(1); setS(s + 1); setK(0) }, 700); return }
      setEnded(true); setRotDone(false); ctl.setPlaying(false); ctl.finished(id)
    }
    const stop = sayAloud(line.text, voiceOn, () => { setTalking(false); next() })
    return () => { stop(); clearTimeout(t); setTalking(false); held.current = null }
  }, [playing, s, k, voiceOn]) // eslint-disable-line react-hooks/exhaustive-deps
  // Where they are, kept as they go (finishing resets it to the start).
  useEffect(() => { if (!ended) ctl.setPos(id, { s, k }) }, [s, k, ended, id])
  useEffect(() => { onPlace?.({ s, k, ended, playing: ctl.playing }) }, [s, k, ended, ctl.playing]) // eslint-disable-line react-hooks/exhaustive-deps

  // "*": he runs his finger down the slide, one point after another, while he says the sentence.
  const total = countPoints(slide.blocks)
  const [walk, setWalk] = useState(0)
  useEffect(() => {
    setWalk(0)
    if (line.hl !== 'all' || !playing || calm()) return
    const words = line.text.split(/\s+/).length
    const step = Math.max(320, Math.min(900, (words * 330) / Math.max(1, total)))
    const t = window.setInterval(() => setWalk((w) => Math.min(w + 1, total - 1)), step)
    return () => clearInterval(t)
  }, [s, k, playing]) // eslint-disable-line react-hooks/exhaustive-deps
  // Where he has got to on the slide (a run-through counts as his finger passes). Text never waits faintly; this only
  // drives a sequence's rail and nodes and a figure's underline. Finished, everything is reached.
  const first = firstLit(slide)
  const walking = line.hl === 'all' && playing && !calm()
  const reached = (n: number) => {
    const at = first[n]
    if (ended || at === undefined || at < k) return true
    if (at > k) return false
    return !walking || n <= walk
  }
  const lit: Lit = ended ? { on: new Set(), any: false }
    : line.hl === 'all' ? (playing && !calm() ? { on: new Set([walk]), any: true } : { on: new Set(), any: false })
    : { on: new Set(line.hl), any: line.hl.length > 0 }

  // A long slide (OLD CARTS, the lab tables) scrolls: keep what he's pointing at in view.
  const slideEl = useRef<HTMLElement>(null)
  const litKey = [...lit.on].join(',')
  useEffect(() => {
    const box = slideEl.current, el = box?.querySelector<HTMLElement>('.oc-lp-on')
    if (!box || !el) return
    const b = box.getBoundingClientRect(), r = el.getBoundingClientRect()
    if (r.top < b.top + 12 || r.bottom > b.bottom - 12) box.scrollBy({ top: r.top - b.top - b.height / 3, behavior: calm() ? 'auto' : 'smooth' })
  }, [litKey, s])
  // Fill the slide, and never scroll (Samyak, 30 Nov: "use more of the slide"; "if the layout requires it, can you
  // change the layout so that it doesn't need a scroll bar at all?"). In order: the title and points scale up together
  // until they would no longer fit (1.5, 1.2 on a phone); a slide that doesn't fit at normal size shrinks a little (to
  // 0.85); one that still doesn't fit splits into parts, and the part with the point he's on is the one showing.
  const pageOf = useRef<number[]>([])
  const [pg, setPg] = useState({ n: 1, at: 0 })
  const showPage = (at: number) => {
    const el = slideEl.current?.querySelector<HTMLElement>('.oc-lec-fit')
    if (!el) return
    const pts = [...el.querySelectorAll<HTMLElement>('.oc-lp')]
    pts.forEach((x, n) => x.toggleAttribute('data-off', (pageOf.current[n] ?? 0) !== at))
    el.querySelectorAll<HTMLElement>('.oc-lec-points > :not(.oc-lp)').forEach((b) => {
      const inner = [...b.querySelectorAll('.oc-lp')]
      b.toggleAttribute('data-off', inner.length > 0 && inner.every((x) => x.hasAttribute('data-off')))
    })
  }
  useLayoutEffect(() => {
    const box = slideEl.current
    if (!box || tab !== 'talk') return
    const fit = () => {
      const el = box.querySelector<HTMLElement>('.oc-lec-fit')
      if (!el) return
      const pts = [...el.querySelectorAll<HTMLElement>('.oc-lp')]
      pageOf.current = pts.map(() => 0)
      showPage(0)
      const phone = window.innerWidth < 720
      const zoom = (z: number) => el.style.setProperty('--fit', String(z))
      // the slide-in movement must not count, so sideways is measured on the content, not the slide
      const tables = [...el.querySelectorAll<HTMLElement>(".oc-lec-table")]
      const over = () => box.scrollHeight > box.clientHeight || el.scrollWidth > el.clientWidth || tables.some((x) => x.scrollWidth > x.clientWidth)
      let z = phone ? 1.2 : 1.5
      zoom(z)
      while (z > 0.85 && over()) { z = +(z - 0.05).toFixed(2); zoom(z) }
      let page = 0
      if (over()) {
        zoom(z = 1)
        // Parts: move the last point on this part to the next until it fits, then carry on with the next part.
        for (;;) {
          showPage(page)
          const here = pts.filter((_x, n) => pageOf.current[n] === page)
          if (over() && here.length > 1) {
            const last = pts.indexOf(here[here.length - 1])
            for (let n = last; n < pts.length; n++) pageOf.current[n] = page + 1
            continue
          }
          if (pageOf.current.some((q) => q > page)) { page++; continue }
          break
        }
      }
      const n = page + 1
      setPg((o) => { const at = Math.min(o.at, n - 1); showPage(at); return { n, at } })
    }
    setPg({ n: 1, at: 0 })
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    return () => ro.disconnect()
  }, [s, tab, showScene]) // eslint-disable-line react-hooks/exhaustive-deps
  // The part showing follows the point he's on.
  useLayoutEffect(() => {
    if (pg.n < 2 || !lit.on.size) return
    const at = pageOf.current[Math.max(...lit.on)] ?? 0
    if (at !== pg.at) setPg({ n: pg.n, at })
  }, [litKey, pg.n]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { showPage(pg.at) }, [pg.at, pg.n, s]) // eslint-disable-line react-hooks/exhaustive-deps
  const go = (i: number) => {
    const n = Math.max(0, Math.min(deck.length - 1, i))
    setEnded(false); setDir(n >= s ? 1 : -1); setS(n); setK(0); resumed.current = false
  }
  useEffect(() => { if (jump) go(jump.i) }, [jump?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggle = () => {
    if (ended) { go(home); ctl.setPlaying(true); return }
    if (playing) window.speechSynthesis?.cancel()
    ctl.setPlaying(!playing)
  }
  const toNotes = () => { if (playing) { window.speechSynthesis?.cancel(); ctl.setPlaying(false) } setTab('notes') }
  const min = ctl.min
  // Prototype only: the prototype bar wraps to several lines on a phone; the small player sits above it.
  useEffect(() => {
    if (!min) return
    const fit = () => { const j = document.querySelector('.cp-jump'); document.documentElement.style.setProperty('--oc-jump-h', `${j ? j.getBoundingClientRect().height : 0}px`) }
    fit(); window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [min])

  // Keys while it's open in front: space plays or pauses, the arrows change slide, Esc minimises.
  const dlg = useRef<HTMLElement>(null)
  useEffect(() => {
    if (min) return
    const back = document.activeElement as HTMLElement | null
    if (!embedded) dlg.current?.focus()
    const key = (e: KeyboardEvent) => {
      const el = e.target instanceof Element ? e.target : document.body
      if (el.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'Escape') { if (!embedded) { e.preventDefault(); ctl.close() } return }
      if (tab !== 'talk') return
      if (e.key === 'ArrowRight') { e.preventDefault(); go(s + 1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(s - 1) }
      else if (e.key === ' ' && !el.closest('button, a, [role="tab"]')) { e.preventDefault(); toggle() }
    }
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); if (back?.isConnected) back.focus() }
  }, [min, tab, s, playing, ended]) // eslint-disable-line react-hooks/exhaustive-deps

  const saying = ended && rotDone ? `That’s what’s specific to ${ROT}. The basics are there if you’d like a refresher.` : ended ? 'That’s it for this one. Back to the patient when you’re ready.' : resumed.current && !playing ? 'We stopped here last time. Press play when you’re ready.' : line.text
  const state = playing ? 'Speaking' : ended ? 'Finished' : 'Paused'
  const playBtn = (cls: string, size = 20) => (
    <button type="button" className={cls} onClick={toggle} aria-label={ended ? 'Watch again' : playing ? 'Pause' : 'Play'} title={ended ? 'Watch again' : playing ? 'Pause (space)' : 'Play (space)'}>
      <Icon name={ended ? 'restart' : playing ? 'pause' : 'play'} size={size} />
    </button>
  )

  if (min) {
    return createPortal(
      <section className="oc-lec-mini" aria-label={`${NAME}’s briefing: ${title}`} data-talking={(talking && playing) || undefined}>
        <button type="button" className="oc-lec-mini-open" onClick={() => ctl.minimise(false)} title="Open the briefing">
          <span className="oc-lec-mini-face" aria-hidden="true"><img src={deskPhoto} alt="" /></span>
          <span className="oc-lec-mini-txt">
            <strong>{title}</strong>
            <span>{ended ? 'Finished' : `${playing ? '' : 'Paused · '}${hasRot ? `${partName} · ` : 'Slide '}${s - partFrom + 1} of ${partLen}`}</span>
          </span>
        </button>
        {playBtn('oc-lec-mini-play', 17)}
        <button type="button" onClick={() => ctl.minimise(false)} aria-label="Open the briefing" title="Open"><Icon name="expand" size={17} /></button>
        <button type="button" onClick={() => ctl.close()} aria-label="Close the briefing" title="Close"><Icon name="x" size={17} /></button>
        <span className="oc-lec-mini-bar" aria-hidden="true"><i style={{ width: `${((s + (k + 1) / slide.lines.length) / deck.length) * 100}%` }} /></span>
      </section>,
      document.body,
    )
  }

  return createPortal(
    <div className="oc-lec-ov" data-embedded={embedded || undefined} onPointerDown={(e) => { if (!embedded && e.target === e.currentTarget) ctl.close() }}>
      <section ref={dlg} tabIndex={-1} className={`oc-lec oc-lec-${tab}`} data-part={tab === 'talk' && slide.rot ? 'rot' : undefined} data-sample={(sample ?? SAMPLE()) || undefined} role="dialog" aria-modal="true" aria-labelledby="oc-lec-title">
        <header className="oc-lec-head">
          <h2 id="oc-lec-title">{title}</h2>
          <div className="oc-lec-tabs" role="tablist" aria-label="Show">
            <button type="button" role="tab" aria-selected={tab === 'talk'} onClick={() => setTab('talk')}><Icon name="play" size={13} />Briefing</button>
            <button type="button" role="tab" aria-selected={tab === 'notes'} onClick={toNotes}><Icon name="books" size={14} />Notes</button>
          </div>
          {hasRot && (
            <div className="oc-lec-chap" role="group" aria-label="Parts of this briefing">
              {groups.map((g) => g.rot
                ? <button key="rot" type="button" data-rot aria-current={inRot ? 'true' : undefined} onClick={() => toPart(true)} title={inRot ? `Playing now: ${ROT}` : `Go to what's specific to ${ROT}. You can come back to the basics where you left them.`}><i aria-hidden="true" />{ROT}</button>
                : <button key="basics" type="button" aria-current={!inRot ? 'true' : undefined} onClick={() => toPart(false)} title={inRot ? `Go to the basics${alone ? ', a refresher' : ''}. You can come back to ${ROT} where you left it.` : 'Playing now: the basics'}><i aria-hidden="true" />{alone ? 'The basics (refresher)' : 'The basics'}</button>)}
            </div>
          )}
          {!embedded && <div className="oc-lec-win">
            {/* 3 Dec (Samyak: "either you're watching the slides or you're doing something"): no minimise or mini player.
                Close, Esc or a click outside closes it; it reopens where you stopped, under Briefing. */}
            <button type="button" onClick={() => ctl.close()} aria-label="Close the briefing" title="Close (Esc)"><Icon name="x" size={18} /></button>
          </div>}
        </header>

        {tab === 'talk' ? (
          <>
            <div className="oc-lec-stage">
              <article ref={slideEl} className="oc-lec-slide" aria-roledescription="slide" aria-label={`Slide ${s + 1} of ${deck.length}: ${slide.title}`}>
                {slide.chapter ? (
                  /* A part's title slide: which part, what it covers, and where it sits in the briefing. */
                  <div className="oc-lec-slide-in oc-lec-cover" key={s} data-dir={dir} data-rot={slide.rot || undefined}>
                    <p className="oc-lec-cover-k">{slide.rot ? 'Specific to this rotation' : alone ? 'A refresher, for every rotation' : 'For every rotation'}</p>
                    <h3>{slide.rot ? ROT : 'The basics'}</h3>
                    <p className="oc-lec-cover-sub">{slide.rot ? `${f.title} in ${ROT}` : f.title}</p>
                    <ol className="oc-lec-cover-map" aria-label="This briefing">
                      {groups.map((g, q) => g.rot
                        ? <li key="rot" data-rot aria-current={slide.rot ? 'step' : undefined}><span>{q + 1}</span>{ROT}</li>
                        : <li key="basics" aria-current={!slide.rot ? 'step' : undefined}><span>{q + 1}</span>{alone ? 'The basics, if you want them' : 'The basics'}</li>)}
                    </ol>
                  </div>
                ) : (
                  <div className="oc-lec-slide-in" key={s} data-dir={dir} data-key={slide.key} data-motion={slide.motion && slide.motion !== 'slide' ? slide.motion : undefined}>
                    {/* Admin → Briefings (3 Dec): the slide's own CSS, scoped to it. */}
                    {(slide.css || slide.phone || slide.tablet) && slide.key && <style>{scopeCss(slideCss(slide), slide.key)}</style>}
                    <div className="oc-lec-fit">
                      {hasRot && <p className="oc-lec-part" data-rot={slide.rot || undefined}>{slide.rot ? ROT : 'The basics'}</p>}
                      <h3>{slide.title}{spec && !showScene && <button type="button" className="oc-lec-replay" onClick={replayScene} title="Play the scene again"><Icon name="restart" size={13} />Replay</button>}</h3>
                      {showScene && spec
                        ? <div className="oc-lec-scene"><SlideScene key={`${s}-${sceneRun}`} spec={spec} play={playing} onDone={sceneEnded} /></div>
                        : <SlideBody blocks={slide.blocks} lit={lit} reached={reached} />}
                      {slide.image && (
                        <figure className="oc-lec-media">
                          {slide.image.kind === 'video'
                            ? <video src={slide.image.src} aria-label={slide.image.alt} autoPlay loop muted playsInline />
                            : <img src={slide.image.src} alt={slide.image.alt} />}
                        </figure>
                      )}
                    </div>
                  </div>
                )}
                {pg.n > 1 && (
                  <div className="oc-lec-parts" role="group" aria-label="Parts of this slide">
                    {Array.from({ length: pg.n }, (_x, q) => (
                      <button key={q} type="button" aria-label={`Part ${q + 1} of ${pg.n}`} aria-current={q === pg.at ? 'true' : undefined} onClick={() => setPg({ n: pg.n, at: q })}>{q + 1}</button>
                    ))}
                  </div>
                )}
                {ended && (
                  <div className="oc-lec-end" role="status">
                    <svg className="oc-lec-end-tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
                    {rotDone
                      ? <p><strong>That’s {ROT} done</strong>The basics are here as a refresher, whenever you want them.</p>
                      : <p><strong>Briefing finished</strong>It stays under Briefing, and the notes have everything in full.</p>}
                    <div>
                      {!embedded && <button type="button" className="oc-lec-end-go" onClick={() => ctl.close()} autoFocus>{endLabel ?? 'Back to the patient'}</button>}
                      {rotDone && <button type="button" onClick={() => toPart(false)}><Icon name="play" size={15} />Refresh the basics</button>}
                      {!rotDone && <button type="button" onClick={toNotes}><Icon name="books" size={15} />Read the notes</button>}
                      <button type="button" onClick={toggle}><Icon name="restart" size={15} />Watch again</button>
                    </div>
                  </div>
                )}
              </article>

              <aside className="oc-lec-prof" aria-label={NAME}>
                <figure className="oc-lec-cam" data-state={state} data-talking={(talking && playing) || undefined}>
                  <img src={deskPhoto} alt="" />
                  <figcaption>
                    <strong>{NAME}</strong>
                    <span>{playing ? <span className="oc-lec-wave" aria-hidden="true"><i /><i /><i /><i /></span> : <Icon name={ended ? 'check' : 'pause'} size={11} />}{state}</span>
                  </figcaption>
                </figure>
                {cc && (
                  <p className="oc-lec-say" key={`${s}-${k}-${ended}-${resumed.current}`} aria-live="off">{saying}</p>
                )}
                {ctl.auto && !ended && (
                  <p className="oc-lec-tip">Close it any time to carry on with the patient. It picks up where we stopped, under Briefing.</p>
                )}
              </aside>
            </div>

            <footer className="oc-lec-bar">
              {/* Two parts, two labelled runs of the bar, so the learner always sees which part they're in. */}
              <div className="oc-lec-progs">
                {groups.map((g) => (g === here ? (
                  <div key={String(g.rot)} className="oc-lec-pgroup" data-rot={g.rot || undefined} data-on>
                    {hasRot && <span className="oc-lec-plabel">{g.rot ? ROT : 'The basics'}</span>}
                    <ol className="oc-lec-prog" aria-label={hasRot ? `Slides: ${g.rot ? ROT : 'the basics'}` : 'Slides'}>
                      {deck.slice(g.from, g.to).map((d, j) => {
                        const i = g.from + j
                        return (
                          <li key={i} data-rot={d.rot || undefined}>
                            <button type="button" onClick={() => go(i)} aria-current={i === s ? 'step' : undefined} aria-label={`${hasRot ? `${g.rot ? ROT : 'The basics'}, slide` : 'Slide'} ${j + 1}: ${d.title}`} title={d.title}>
                              <i style={{ width: i < s || (ended && i === s) ? '100%' : i > s ? '0%' : `${(k / d.lines.length) * 100}%` }} />
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                ) : (
                  /* The other part, folded: one bar, full once it's behind you. Tap to go there. */
                  <div key={String(g.rot)} className="oc-lec-pgroup oc-lec-pfold" data-rot={g.rot || undefined}>
                    <span className="oc-lec-plabel">{g.rot ? ROT : alone ? 'The basics (refresher)' : 'The basics'}</span>
                    <button type="button" className="oc-lec-pchip" onClick={() => toPart(g.rot)} aria-label={`Go to ${g.rot ? ROT : 'the basics'}`} title={`Go to ${g.rot ? ROT : 'the basics'}`}>
                      <i style={{ width: g.to <= s ? '100%' : '0%' }} />
                    </button>
                  </div>
                )))}
              </div>
              <div className="oc-lec-ctrl">
                <span className="oc-lec-count">{hasRot ? `${partName} · ` : 'Slide '}{s - partFrom + 1} of {partLen}</span>
                <div className="oc-lec-transport" role="group" aria-label="The briefing">
                  <button type="button" onClick={() => go(s - 1)} disabled={s === 0} aria-label="Previous slide" title="Previous slide (←)"><Icon name="chevL" size={20} /></button>
                  {playBtn('oc-lec-play')}
                  <button type="button" onClick={() => go(s + 1)} disabled={s === deck.length - 1} aria-label="Next slide" title="Next slide (→)"><Icon name="chevR" size={20} /></button>
                </div>
                <div className="oc-lec-opts" role="group" aria-label="Sound and captions">
                  <button type="button" aria-pressed={cc} onClick={() => setCc(!cc)} aria-label={cc ? 'Hide what he says' : 'Show what he says'} title="Captions"><Icon name="cc" size={19} /></button>
                  <button type="button" aria-pressed={voiceOn} onClick={() => setVoiceOn(!voiceOn)} aria-label={voiceOn ? 'Mute him' : 'Turn his voice on'} title={voiceOn ? 'Mute' : 'Unmute'}><Icon name={voiceOn ? 'sound' : 'soundOff'} size={19} /></button>
                </div>
              </div>
            </footer>
          </>
        ) : (
          <Notes f={f} onLecture={() => setTab('talk')} />
        )}
      </section>
    </div>,
    document.body,
  )
}
