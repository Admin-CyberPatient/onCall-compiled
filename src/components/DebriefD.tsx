// Debrief, Direction D (13 Nov, Samyak: "the ones in two tabs seems the cleanest, but i also like the idea of c, if we
// can make it so that when hovering over a ai feedback, it points to the respective breakdown section. but the current
// c version is too cramped"). Designed on the "OnCall debrief" canvas (D1–D4).
// - Two named parts, named in each column's heading: the Breakdown (the record, every plan) and the Professor's feedback (Premium; the
//   whole-visit read is free). The Breakdown never says "should"; the professor never lists items.
// - A strip of score tiles across the top (Whole visit, the six skills, Documentation when there's a note), so the page
//   has two columns, not three: the Breakdown wide on the left, the professor in a fixed column on the right that stays
//   in view.
// - Each of the professor's points has a number; the same number sits beside the Breakdown rows it is about. Pointing
//   at a point (or tabbing to it) lights those rows and dims the rest; "Show in breakdown" pins it and scrolls to them.
import { Fragment, createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { BComp, BGroup } from '../data/breakdowns'
import type { HistoryReview } from '../data/historyReview'
import { docFacts, statusWord, QUALITY_HOW, ITEM_HOW, ITEM_GAP, CHART_TABS, type DocReview } from '../data/documentation'
import { FOCUS_ITEM_GAP, FOCUS_UNSCORED } from '../data/focusVoice'
import { SECTION, SKILL_KEYS, UNSCORED_LINE, UNSCORED_TAG, numbered, plainTakeaway, prepareSkill, rowRef, type Feedback, type ProfSkill, type ProfVisit, type Professor, type SkillKey } from '../data/professor'
import { fixCount, historyOf, isQuestions, listsOf } from './Breakdown'
import { QuestionLists, coachFromKey, type TalkLink } from './HistoryReview'
import { HearProfessor } from './AskProfessor'
import { HowMade } from './HowMade'
import { CallBar, ProfPanel, WalkCtx, useProfWalk, useWalkPin, useWalkReport } from './ProfWalk'
import { Radar } from './Radar'
import { useSeen } from './motion'
import { canHint, markHint } from '../state/hoverHint'
import type { Voice } from './speech'
import { Button, Icon, Segmented } from './basics'
import type { Person, ReadingView } from '../data/reading'
import { MATERIAL_ICONS } from '../data/content'
import x from './debriefD.module.css'
import rd from './debriefReading.module.css'
import { PROFESSOR, PROFESSOR_PORTRAIT } from '../data/professorLook'

/** 'read' (19 Nov): the Reading section, after the skills. */
export type DebriefSel = 'all' | SkillKey | 'read'

const NAME: Record<SkillKey, string> = { hx: 'History taking', ex: 'Physical exam', dm: 'Decision making', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }
const SHORT: Record<SkillKey, string> = { hx: 'History', ex: 'Physical exam', dm: 'Decisions', mg: 'Management', tx: 'Treatment', doc: 'Documentation' }

interface Props {
  /** The patient's first name. */
  first: string
  /** The patient's possessive pronoun ("her", "his", "their"), for the History summary. */
  his?: string
  happened: string
  comps: BComp[]
  /** The six skills' scores, in COMPETENCIES order. */
  scores: (number | null)[]
  target: number
  overall: number
  review: HistoryReview | null
  historyFix?: number
  doc: DocReview | null
  docScore: { total: number; toFix: number } | null
  prof: Professor
  free: boolean
  voice?: Voice
  sel: DebriefSel
  onSel: (s: DebriefSel) => void
  onUnlock: () => void
  onChart: () => void
  /** The Coached version (17 Nov): no answer key on the page; the professor's points sit beside each part, as hints. */
  coached?: boolean
  /** The Focused version (18 Nov): Coached, with what was right folded away and the notes in a warmer, first-person voice. */
  focus?: boolean
  /** The Reading section (19 Nov, data/reading.ts): a tab after the skills when given. */
  reading?: ReadingView
  /** Opens the Library (the Reading tab's library materials, 20 Nov). */
  onLibrary?: () => void
}

/** 17 Nov: the Coached debrief, in Simple's place on the demo bar's switch (CoachedSkill, at the end of this file). */
export const DebriefC = (p: Props) => <DebriefD {...p} coached />
/** 18 Nov (Samyak: "we will put more emphasis on things that they got wrong… we can say that they did a good job, but we
 *  only need to focus on the things that they got wrong or things that they can change… the notes… should read more
 *  conversationally… never say anything negative"): the Focused debrief. Coached's layout, with three changes, all
 *  read from FocusCtx: (1) what was right folds into one line per part, and parts with nothing to change sit closed at
 *  the end under Done well; (2) the professor's notes are only what to change, one message each, no Why / Next time
 *  labels and no kind headings (What you did well lives in his read); (3) the words come from data/focusVoice.ts. */
export const DebriefF = (p: Props) => <DebriefD {...p} coached focus />
const FocusCtx = createContext(false)

const still = () => document.documentElement.dataset.motion === 'none' || matchMedia('(prefers-reduced-motion: reduce)').matches
/** True when the two columns sit side by side (see debriefD.module.css: they stack below a 1040px page column). */
const sideBySide = () => {
  const el = document.querySelector('[data-debrief-split]')
  return !!el && getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length > 1
}

/** 16 Nov (Samyak: "a visual way of telling that you can hover over the point… I don't want it to be a worded thing…
 *  not something in their face every time"): shown, not told. On the first two debriefs a learner opens, once the page
 *  has been still for a moment, a drawn pointer glides onto the professor's first point and rests there: the point
 *  lights, its Breakdown rows light, then it all lets go. Any move of the real mouse, scroll, key or tap ends it at once.
 *  Side by side only (the phone has "Show in breakdown" and tabs), never with reduced motion. */
const GHOST = `<svg viewBox="0 0 20 24" width="20" height="24"><path class="${x.ghostPath}" d="M2 1.5V19l4.6-4.2 3 6.8 3-1.3-2.9-6.7H16Z"/></svg>`
function useHoverHint(side: React.RefObject<HTMLElement>, light: (el: Element | null) => void) {
  const lightRef = useRef(light)
  lightRef.current = light
  useEffect(() => {
    if (!canHint()) return
    let alive = true, playing = false, lit = false
    let ghost: HTMLDivElement | null = null
    const timers: number[] = []
    const at = (ms: number, f: () => void) => { timers.push(window.setTimeout(() => { if (alive) f() }, ms)) }
    const evs = ['pointermove', 'wheel', 'keydown', 'pointerdown', 'touchstart'] as const
    const end = (e?: Event) => {
      if (!alive) return
      alive = false
      timers.forEach((t) => window.clearTimeout(t))
      evs.forEach((ev) => window.removeEventListener(ev, onEv, { capture: true }))
      // A real move over the professor's column hands straight over to the real hover (onMove): leave the light to it.
      if (lit && !(e?.type === 'pointermove' && side.current?.contains(e.target as Node))) lightRef.current(null)
      const g = ghost
      if (g) { g.dataset.out = 'true'; window.setTimeout(() => g.remove(), 300) }
    }
    // Before it starts, activity just waits for the page to be still again; once it plays, activity ends it.
    const start = () => {
      const a = side.current
      if (!a || still()) return end()
      // Stacked, something already lit, or no point in view yet (the opening often fills the first screen): wait for the
      // next pause after scrolling.
      if (!sideBySide() || a.querySelector('[data-lit]')) return
      const ar = a.getBoundingClientRect()
      // The first point in view that lights something (it has a Show in breakdown or a question link), aimed at its number.
      const aim = (el: Element) => (el.querySelector(`.${x.ref}`) ?? el).getBoundingClientRect()
      const seen = (r: DOMRect) => r.height > 0 && r.top >= Math.max(ar.top, 0) && r.top + 20 <= Math.min(ar.bottom, innerHeight)
      const pts = [...a.querySelectorAll('[data-hov],[data-hov-talk]')].filter((el) => seen(aim(el)))
      const pt = pts.find((el) => el.querySelector('button')) ?? pts[0]
      if (!pt) return
      markHint()
      playing = true
      const badge = pt.querySelector(`.${x.ref}`)
      const r = aim(pt)
      // The tip rests on the number's lower-right edge, so the number itself stays readable.
      const tx = (badge ? r.left + r.width * 0.8 : r.left + 28) - 2, ty = (badge ? r.top + r.height * 0.8 : r.top + 14) - 1.5
      const g = document.createElement('div')
      g.className = x.ghost
      g.setAttribute('aria-hidden', 'true')
      g.innerHTML = GHOST
      g.style.transform = `translate(${tx + 64}px, ${ty + 72}px)`
      document.body.appendChild(g)
      ghost = g
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!alive) return; g.dataset.in = 'true'; g.style.transform = `translate(${tx}px, ${ty}px)` }))
      at(760, () => { lit = true; lightRef.current(pt); g.dataset.press = 'true' })
      at(760 + 1800, () => { lightRef.current(null); lit = false; end() })
    }
    let wait = 0
    const arm = () => { window.clearTimeout(wait); wait = window.setTimeout(() => { if (alive) start() }, 1200); timers.push(wait) }
    function onEv(e: Event) { if (playing) end(e); else arm() }
    evs.forEach((ev) => window.addEventListener(ev, onEv, { capture: true, passive: true }))
    arm()
    return () => end()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function Bar({ score, target, thin }: { score: number; target: number; thin?: boolean }) {
  return <span className={[x.bar, thin ? x.barThin : ''].join(' ')} aria-hidden="true"><span className={x.barFill} style={{ width: `${score}%` }} /><i style={{ left: `${target}%` }} /></span>
}
const Ref = ({ n }: { n: number }) => <span className={x.ref} aria-label={`Point ${n}`}>{n}</span>

/** 17 Nov (Samyak, Whole visit: "can you make sure to add some animation and delight here?"): each table row climbs
 *  with its corner of the radar beside it, on the radar's own timing (0.6 s each, 45 ms apart, ease-out): the bar fills
 *  and the score counts up. A skill at the target has its tick turn green with one soft pulse as the bar passes it.
 *  Each cell animates itself, so the page around it doesn't re-render. Still when motion is off. */
function useGrow(i: number, seen: boolean) {
  const [k, setK] = useState(() => (still() ? 1 : 0))
  useEffect(() => {
    if (still()) { setK(1); return }
    // Waits until the table is on screen (on the phone it's behind the Breakdown tab), as the radar does.
    if (!seen) return
    let raf = 0
    const t0 = performance.now() + 60
    const tick = (t: number) => {
      const v = Math.min(1, Math.max(0, (t - t0 - i * 45) / 600))
      setK(1 - Math.pow(1 - v, 3))
      if (v < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [i, seen])
  return k
}
function GrowScore({ s, target, i }: { s: number; target: number; i: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const now = s * useGrow(i, useSeen(ref))
  const hit = s >= target && now >= target
  return (
    <>
      <span ref={ref} className={x.ovS}>{Math.round(now)}%</span>
      <span className={[x.ovBar, hit ? x.barHit : ''].join(' ')}><Bar score={now} target={target} thin /></span>
      {s >= target && <span className="sr-only">, at the target</span>}
    </>
  )
}
function GrowNum({ to, i }: { to: number; i: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  return <span ref={ref}>{Math.round(to * useGrow(i, useSeen(ref)))}</span>
}
/** The other way round (13 Nov, Samyak: "these links should also highlight the professors note it should go both
 *  ways"): a number in the Breakdown lights its professor point on hover or focus, scrolls the professor column to it,
 *  and pins it on click. */
interface RefLink { enter: (n: number) => void; leave: () => void; pick: (n: number) => void; pinned: number | null }
const RefCtx = createContext<RefLink | null>(null)
function RefBtn({ n }: { n: number }) {
  const c = useContext(RefCtx)
  if (!c) return <Ref n={n} />
  return (
    <button type="button" className={[x.ref, x.refBtn].join(' ')} aria-label={`Point ${n}: show it in your professor’s feedback`} aria-pressed={c.pinned === n}
      data-ref-n={n} onFocus={() => c.enter(n)} onBlur={c.leave} onClick={() => c.pick(n)}>{n}</button>
  )
}
const Refs = ({ ns, inline }: { ns: number[]; inline?: boolean }) => ns.length ? <span className={[x.refs, inline ? x.refsIn : ''].join(' ')}>{ns.map((n) => <RefBtn key={n} n={n} />)}</span> : null

/** What the active point lights up, and which points name a row. */
interface Link { lit: (ref: string, grp?: string) => boolean; nums: (ref: string) => number[]; on: boolean; pinned: (ref: string, grp?: string) => boolean; act: string | null }

export function DebriefD(props: Props) {
  const { comps, scores, target, overall, review, doc, docScore, sel, onSel } = props
  const keys: SkillKey[] = doc ? [...SKILL_KEYS, 'doc'] : SKILL_KEYS
  const scoreOf = (k: SkillKey) => (k === 'doc' ? docScore?.total ?? scores[5] ?? null : scores[SKILL_KEYS.indexOf(k)])
  const fixOf = (k: SkillKey) => (k === 'doc' ? docScore?.toFix ?? 0 : k === 'hx' && review && props.historyFix != null ? props.historyFix : comps[SKILL_KEYS.indexOf(k)] ? fixCount(comps[SKILL_KEYS.indexOf(k)]) : 0)
  const current: DebriefSel = sel === 'read' ? (props.reading ? 'read' : 'all') : sel !== 'all' && !keys.includes(sel) ? 'all' : sel
  // Focused only: the professor's walkthrough (components/ProfWalk.tsx).
  const walk = useProfWalk({ on: !!props.focus, sel: current, onSel, keys, first: props.first, visit: props.prof.visit, scoreOf, target, overall, reading: props.reading })

  return (
    <FocusCtx.Provider value={!!props.focus}>
    <div className={[x.wrap, props.focus ? x.fc : ''].join(' ')}>
      {/* The Breakdown / Professor's feedback intro cards were removed 13 Nov (Samyak: "these look like buttons, they
          are not needed here"); each column's own heading says what it is. */}
      {/* 19 Nov: the call with the professor sits above the skills, for the whole debrief (ProfWalk.tsx CallBar). */}
      <WalkCtx.Provider value={walk.api}><CallBar from={current} /></WalkCtx.Provider>
      <nav className={x.strip} aria-label="Skills">
        <ul style={{ gridTemplateColumns: `1.15fr repeat(${keys.length}, minmax(0, 1fr))${props.reading ? ' minmax(0, 1fr)' : ''}` }}>
          <li><button type="button" className={[x.stripB, current === 'all' ? x.stripOn : ''].join(' ')} aria-current={current === 'all' ? 'true' : undefined} onClick={() => onSel('all')}>
            <span className={x.stripEpa}>EPA 1–{keys.length}</span><span className={x.stripName}>Whole visit</span><span className={x.stripScore}>{overall}%</span><span className={x.stripMeta}>{PROFESSOR.name}’s read</span>
          </button></li>
          {keys.map((k) => {
            const s = scoreOf(k)
            return (
              <li key={k}><button type="button" className={[x.stripB, current === k ? x.stripOn : ''].join(' ')} aria-current={current === k ? 'true' : undefined} onClick={() => onSel(k)} aria-label={`${NAME[k]}${s != null ? `, ${s}%` : ', not tested'}`}>
                {/* The six competencies are numbered as on the radars: EPA 1 History taking … EPA 6 Documentation. */}
                <span className={x.stripEpa}>EPA {k === 'doc' ? 6 : SKILL_KEYS.indexOf(k) + 1}</span>
                <span className={x.stripName}>{SHORT[k]}</span>
                <span className={x.stripScore}>{s == null ? '–' : `${s}%`}</span>
                {s != null ? <Bar score={s} target={target} thin /> : <span className={x.stripMeta}>Not tested</span>}
              </button></li>
            )
          })}
          {/* 19 Nov (Samyak: "a new section… where all the reading materials and notes would live"): not a skill, so no
              score; set apart by a rule. */}
          {props.reading && (
            <li className={x.stripRead}><button type="button" className={[x.stripB, current === 'read' ? x.stripOn : ''].join(' ')} aria-current={current === 'read' ? 'true' : undefined} onClick={() => onSel('read')} aria-label={`Reading, ${props.reading.picks.length} to read, and references`}>
              <span className={x.stripEpa}>Library</span>
              <span className={x.stripName}>Reading</span>
              <span className={x.stripScore}>{props.reading.picks.length}</span>
              <span className={x.stripMeta}>to read</span>
            </button></li>
          )}
        </ul>
      </nav>

      {/* Keyed by the skill, so the highlight starts fresh on each one. */}
      <WalkCtx.Provider value={walk.api}>
        {current === 'read' && props.reading
          ? <ReadingTab r={props.reading} first={props.first} onLibrary={props.onLibrary} />
          : <Split key={current} {...props} sel={current as 'all' | SkillKey} keys={keys} scoreOf={scoreOf} fixOf={fixOf} />}
      </WalkCtx.Provider>
      {walk.player}
    </div>
    </FocusCtx.Provider>
  )
}

function Split(p: Omit<Props, 'sel'> & { sel: 'all' | SkillKey; keys: SkillKey[]; scoreOf: (k: SkillKey) => number | null; fixOf: (k: SkillKey) => number }) {
  const { sel, prof, free, first } = p
  const [hover, setHover] = useState<number | null>(null)
  const [pin, setPin] = useState<number | null>(null)
  // 16 Nov (Samyak: "If the same point is across different accordions, can you list those points out… and let the users
  // be able to hover on each of those points, like you did for history taking"): a point that shows up in more than one
  // Breakdown group lists them; pointing at or clicking one of those narrows the point to that group's rows.
  const [hoverGrp, setHoverGrp] = useState<string | null>(null)
  const [pinGrp, setPinGrp] = useState<string | null>(null)
  const [jump, setJump] = useState(0)
  // 17 Nov (Samyak: "if i hover over history taking in the bar, it should deactivate the other epas in the bar as well as
  // the epas in the radar"): one skill pointed at, in the table or on the radar, mutes the others in both.
  const [mapHover, setMapHover] = useState<SkillKey | null>(null)
  const active = hover ?? pin
  const activeGrp = hover != null ? hoverGrp : pinGrp
  const rec = useRef<HTMLElement>(null)
  // 16 Nov (Samyak: "I just want the same type of interaction that's happening on the desktop also on the phone"):
  // stacked, the two columns become two tabs. Following a link switches tab, lights what it points at, and the pinned
  // bar says which point that is, with a way back to where you were.
  const [pane, setPane] = useState<'prof' | 'rec'>(free && sel !== 'all' ? 'rec' : 'prof')
  const [ret, setRet] = useState<'prof' | 'rec' | null>(null)
  const bar = useRef<HTMLDivElement>(null)
  const splitEl = useRef<HTMLDivElement>(null)

  // History taking from a recording links by its own point ids (the professor's feedback component).
  const [talk, setTalk] = useState<string | null>(null)
  const [talkPin, setTalkPin] = useState<string | null>(null)
  const talkActive = talk ?? talkPin
  // History: a question picked from "What you didn't find out" flashes in the conversation (16 Nov).
  const [flashQ, setFlashQ] = useState<number | null>(null)
  useEffect(() => { if (flashQ == null) return; const t = window.setTimeout(() => setFlashQ(null), 2200); return () => window.clearTimeout(t) }, [flashQ])

  // The points on the right, numbered, and what each names in the Breakdown.
  // 16 Nov (EPAs, 21 §3-4): needs correction always leads his changes: a point about an unsafe row (critique: "a harmful
  // choice looks the same as a small miss"), or, in Documentation, about something documented that wasn't done. His read
  // ends with the trust line (prepareSkill).
  const unsafeTexts = new Set(sel === 'all' || sel === 'doc' ? [] : (p.comps[SKILL_KEYS.indexOf(sel)]?.groups ?? []).flatMap((g) => g.items.filter((i) => i.unsafe).map((i) => i.text)))
  const flagged = new Set((p.doc?.fields ?? []).filter((f) => f.flag).map((f) => 'note:' + f.k))
  const rawSkill: ProfSkill | undefined = sel === 'all' ? undefined : prof.skills[sel]
  const skill: ProfSkill | undefined = rawSkill && sel !== 'all'
    ? prepareSkill(sel, rawSkill, (c) => c.at.some((t) => unsafeTexts.has(t) || flagged.has(t)))
    : rawSkill
  const refsOf: string[][] = sel === 'all' ? prof.visit.chain.map((c) => ['skill:' + c.skill]) : skill ? numbered(skill).map((it) => it.at) : []
  const showRefs = sel === 'all' || !free
  const litSet = new Set(active != null ? refsOf[active - 1] ?? [] : [])
  const pinSet = new Set(pin != null ? refsOf[pin - 1] ?? [] : [])
  const link: Link = {
    on: active != null,
    lit: (r, g) => litSet.has(r) && (activeGrp == null || g == null || g === activeGrp),
    pinned: (r, g) => pinSet.has(r) && (pinGrp == null || g == null || g === pinGrp),
    act: active != null ? `${active}|${activeGrp ?? ''}` : null,
    nums: (r) => (showRefs ? refsOf.flatMap((rs, i) => (rs.includes(r) ? [i + 1] : [])) : []),
  }
  // 16 Nov bug (Samyak: "when I… hover over number one, the accordion… opens and closes sporadically"): pointing at a
  // point opens its Breakdown group, the section grows, the pinned professor column slides with it, the point slides out
  // from under a pointer that never moved, and enter/leave fired again and again. Now only real pointer movement over
  // the professor column decides which point is pointed at (see onMove below), so a layout shift can't change it.
  const hov = (n: number) => ({ 'data-hov': n })
  const onMove = (e: React.MouseEvent) => {
    if (!e.movementX && !e.movementY) return
    const t = e.target as Element
    const h = t.closest('[data-hov]')?.getAttribute('data-hov')
    const nh = h ? Number(h) : null
    if (nh !== hover) setHover(nh)
    const g = t.closest('[data-hov-grp]')?.getAttribute('data-hov-grp') ?? null
    if (g !== hoverGrp) setHoverGrp(g)
    const tk = t.closest('[data-hov-talk]')?.getAttribute('data-hov-talk') ?? null
    if (tk !== talk) setTalk(tk)
    if (nh == null && tk == null) letGo()
    hold(t.closest('[data-hov-grp],[data-hov],[data-hov-talk]'))
  }
  const onOut = () => { hold(null); letGo(); if (hover != null) setHover(null); if (hoverGrp != null) setHoverGrp(null); if (talk != null) setTalk(null) }
  // 16 Nov (Samyak: "when I'm not hovering over it, can you… unhighlight the path that's highlighted?"): side by side,
  // a clicked point lights its rows only while the pointer is still on it; its groups stay open. The phone keeps the
  // highlight (no hover there; the pinned bar names the point).
  function letGo() { if (!sideBySide()) return; if (pin != null) setPin(null); if (pinGrp != null) setPinGrp(null); if (talkPin != null) setTalkPin(null) }
  // The same for the point numbers on the Breakdown's rows: a number can open a group above it and slide away.
  const fromRec = useRef(false)
  const onRecMove = (e: React.MouseEvent) => {
    if (!e.movementX && !e.movementY) return
    const el = (e.target as Element).closest('[data-ref-n]')
    const r = el?.getAttribute('data-ref-n')
    hold(el ?? null)
    if (r) { fromRec.current = true; if (hoverGrp != null) setHoverGrp(null); if (Number(r) !== hover) { setHover(Number(r)); toSide(false) } }
    else {
      if (!(e.target as Element).closest(`.${x.qNBtn}`)) letGo()
      if (fromRec.current) { fromRec.current = false; if (hover != null) setHover(null) }
    }
  }
  const onRecOut = () => { hold(null); letGo(); if (fromRec.current) { fromRec.current = false; if (hover != null) setHover(null) } }
  // 16 Nov (Samyak: "if I hover over one… when it opens up, it shifts down and my cursor is not on one anymore"): a
  // group opening or closing changes the page's height, which moved the professor's column (and rows below an opening
  // group) out from under the pointer. Whatever the pointer rests on is held still: while the page grows or shrinks,
  // the window scrolls by the same amount, frame by frame, so the point stays under the pointer. Side by side only.
  const anchor = useRef<{ el: Element; top: number } | null>(null)
  function hold(el: Element | null) {
    if (anchor.current?.el === el) return
    anchor.current = el ? { el, top: el.getBoundingClientRect().top } : null
  }
  const settle = useRef(0)
  useEffect(() => {
    if (!anchor.current) return
    // Each frame while the groups open or close (150ms rest + 380ms grow, with room to spare), before it is painted.
    const until = performance.now() + 900
    const tick = () => {
      const a = anchor.current
      if (a && a.el.isConnected && sideBySide()) {
        const d = a.el.getBoundingClientRect().top - a.top
        if (Math.abs(d) >= 0.5) window.scrollBy(0, d)
      }
      if (performance.now() < until) settle.current = requestAnimationFrame(tick)
    }
    cancelAnimationFrame(settle.current)
    settle.current = requestAnimationFrame(tick)
  }, [hover, hoverGrp, talk])
  useEffect(() => {
    // Scrolling or clicking (a "Show in breakdown" jump) moves things on purpose: let go until the pointer moves again.
    const drop = () => { anchor.current = null }
    const evs = ['wheel', 'keydown', 'pointerdown', 'touchstart'] as const
    evs.forEach((ev) => window.addEventListener(ev, drop, { capture: true, passive: true }))
    return () => { cancelAnimationFrame(settle.current); evs.forEach((ev) => window.removeEventListener(ev, drop, { capture: true })) }
  }, [])
  const show = (n: number, g: string | null = null) => {
    const again = pin === n && pinGrp === g
    if (!sideBySide()) { setPin(n); setPinGrp(g); setPane('rec'); setRet('prof') } else { setPin(again ? null : n); setPinGrp(again ? null : g) }
    setJump((j) => j + 1)
  }
  const pointTo = (n: number | null, g: string | null = null) => { setHover(n); setHoverGrp(g) }
  // The professor's column for a scored skill: numbered items point at Breakdown rows (data-hov), with Show in
  // breakdown and, where an item's rows sit in more than one group, those groups.
  const skillRight = (f: ProfSkill, where: { title: string; rows: string[] }[][], extra?: ReactNode) => {
    if (free) return <Locked first={first} how={f.read} blur={numbered(f).map((it) => it.text)} onUnlock={p.onUnlock} />
    const items = numbered(f)
    const sk: ProfLink = {
      hov: (i) => hov(i + 1),
      on: (i) => active === i + 1,
      any: active != null,
      show: (i) => items[i]?.at.length ? { label: 'Show in breakdown', pressed: pin === i + 1 && pinGrp == null, go: () => show(i + 1), focus: () => pointTo(i + 1), blur: () => pointTo(null) } : null,
      where: (i) => where[i] ?? [],
      whereOn: (i, g) => active === i + 1 && activeGrp === g,
      pickWhere: (i, g) => show(i + 1, g),
      focusWhere: (i, g) => pointTo(i + 1, g),
    }
    return <ProfColumn fb={f} first={first} voice={p.voice} link={sk} extra={extra} />
  }
  // From the Breakdown (or the chat) to the professor: light the point, then bring it into view in his column.
  const side = useRef<HTMLElement>(null)
  const [sideJump, setSideJump] = useState<{ n: number; page: boolean }>({ n: 0, page: false })
  const toSide = (page: boolean) => setSideJump((j) => ({ n: j.n + 1, page }))
  useHoverHint(side, (el) => {
    const n = el?.getAttribute('data-hov'), t = el?.getAttribute('data-hov-talk')
    setHover(n ? Number(n) : null)
    setTalk(t ?? null)
  })
  const refLink: RefLink = {
    pinned: pin,
    enter: (n) => { setHover(n); toSide(false) },
    leave: () => setHover(null),
    pick: (n) => {
      setPinGrp(null)
      if (!sideBySide()) { setPin(n); setPane('prof'); setRet('rec') } else setPin(pin === n ? null : n)
      toSide(true)
    },
  }
  useEffect(() => {
    if (!sideJump.n) return
    const a = side.current
    const el = a?.querySelector<HTMLElement>('[data-lit]')
    if (!a || !el) return
    const behavior: ScrollBehavior = still() ? 'auto' : 'smooth'
    if (sideBySide()) {
      // The column scrolls on its own: move it, not the page, so nothing slides away from the pointer.
      const ar = a.getBoundingClientRect(), er = el.getBoundingClientRect()
      if (er.top < ar.top + 48 || er.bottom > ar.bottom) a.scrollTo({ top: a.scrollTop + er.top - ar.top - 56, behavior })
    } else if (sideJump.page) el.scrollIntoView({ block: 'center', behavior })
  }, [sideJump])

  // "Show in breakdown": bring the first lit row into view if it isn't.
  useEffect(() => {
    if (!jump) return
    // 16 Nov (hover check): every lit row, not just the first, so a point that lights rows in two groups shows them all.
    // The span from the first lit row to the last is centred when it fits; when it doesn't, the first row goes near the top.
    const go = (onlyIfOut: boolean) => {
      const els = [...(rec.current?.querySelectorAll<HTMLElement>('[data-lit="true"]') ?? [])]
      if (!els.length) { const g = rec.current?.querySelector<HTMLElement>('[data-gap]'); if (g) els.push(g) }
      const rs = els.map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0)
      if (!rs.length) return
      const top = Math.min(...rs.map((r) => r.top)), bottom = Math.max(...rs.map((r) => r.bottom))
      const out = top < 80 || bottom > innerHeight - 16
      if (!out && (onlyIfOut || sideBySide())) return
      const span = bottom - top, room = innerHeight - 96
      const by = span <= room ? top + span / 2 - (80 + innerHeight) / 2 : top - 96
      window.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' })
    }
    // A group that was closed is still growing open (debriefD.module.css, .accBody): wait for it.
    const growing = rec.current?.querySelector('[data-lit="true"]')?.closest('[data-open="true"][data-growing]')
    const t = window.setTimeout(() => go(false), growing && !still() ? 400 : 0)
    // 16 Nov (hover check): a group that opens on its own schedule (Documentation's chart groups, the phone's pane
    // switch) can still be moving when the first scroll runs. Look again once it has settled, and only scroll if the
    // row is still out of view.
    const t2 = window.setTimeout(() => go(true), 750)
    return () => { window.clearTimeout(t); window.clearTimeout(t2) }
  }, [jump])

  // History with a recording: side by side, scroll the conversation panel (not the page) to the first question of the
  // pointed-at feedback, as the 12 Nov layout did.
  const talkBox = useRef<HTMLOListElement>(null)
  const fromChat = useRef(false)
  useEffect(() => {
    const el = talkBox.current
    const rv = p.review
    if (fromChat.current) { fromChat.current = false; return }
    if (!el || !rv || !talkActive || !sideBySide()) return
    const i = Number(talkActive.slice(1))
    const ns = (talkActive[0] === 'k' ? rv.coach.well[i]?.at : rv.coach.change[i]?.at) ?? []
    const t = ns.length ? el.querySelector<HTMLElement>(`[data-n="${ns[0]}"]`) : el.querySelector<HTMLElement>('[data-gap]')
    const last = ns.length ? el.querySelector<HTMLElement>(`[data-n="${ns[ns.length - 1]}"]`) : t
    if (!t || !last) return
    const behavior: ScrollBehavior = still() ? 'auto' : 'smooth'
    // 1. Scroll the conversation itself so the first question sits at its top (a missed question's note is pinned there).
    const to = ns.length ? Math.max(0, Math.min(t.offsetTop - 8, el.scrollHeight - el.clientHeight)) : el.scrollTop
    if (ns.length) el.scrollTo({ top: to, behavior })
    // 2. 13 Nov (Samyak: "make sure that the dialogue is always in the visible height and if its hidden by the sticky
    // section, bring it up"): then scroll the page so those messages sit in the clear band between the sticky score
    // strip at the top (the professor column starts below it) and the Up next bar at the bottom.
    const box = el.getBoundingClientRect()
    const aside = rec.current?.closest('[data-debrief-split]')?.querySelector('aside')
    const asideTop = aside?.getBoundingClientRect().top ?? 84
    // Only while the professor column is stuck in place: otherwise moving the page would slide the point away from the
    // pointer. A clicked (pinned) point always brings its messages into view.
    const stuck = !!aside && Math.abs(asideTop - parseFloat(getComputedStyle(aside).top)) < 2
    if (!stuck && talkPin !== talkActive) return
    const topLimit = (aside ? parseFloat(getComputedStyle(aside).top) : 84) + 8
    const bars = [...document.querySelectorAll<HTMLElement>('[data-sticky-bottom]')].map((b) => b.getBoundingClientRect().top).filter((y) => y > 0 && y < innerHeight)
    const bottomLimit = Math.min(innerHeight, ...bars) - 12
    const top = box.top + (t.offsetTop - to)
    const bottom = Math.min(box.bottom, box.top + (last.offsetTop + last.offsetHeight - to))
    let dy = 0
    if (top < topLimit) dy = top - topLimit
    else if (bottom > bottomLimit) dy = Math.min(bottom - bottomLimit, top - topLimit)
    if (Math.abs(dy) > 2) window.scrollBy({ top: dy, behavior })
  }, [talkActive]) // eslint-disable-line react-hooks/exhaustive-deps

  // Left: the Breakdown for the chosen skill.
  let left: ReactNode
  let right: ReactNode
  let top: ReactNode = null
  // Coached, a scored skill: one column (CoachedSkill), no separate professor column.
  let single: ReactNode = null
  const head = (k: SkillKey, sub: ReactNode) => {
    const s = p.scoreOf(k)
    top = (
      <header className={x.dHead} data-walk="lead">
        <div className={x.dHeadL}><h3 className={x.h3}>{NAME[k]}</h3>{typeof sub === 'string' ? <p className={x.sub}>{sub}</p> : sub}</div>
        {s != null && (p.coached ? <HeadScore s={s} target={p.target} />
          : <div className={x.recScore}><span className={x.big}>{s}%</span><Bar score={s} target={p.target} /><span className={x.cap}>Target {p.target}%</span></div>)}
      </header>
    )
    return null
  }

  if (sel === 'all') {
    const nOf = (k: SkillKey) => link.nums('skill:' + k)
    // 16 Nov (Samyak: "we want them to remember that the scoring is done based off the radar"; then "a lot of white space
    // above and below"): the map sits beside the skills table, not beside the three-line summary. The two show the same six
    // scores at about the same height: the radar is the score, the table the index (rows open a skill, hold the professor's
    // point numbers and the count to fix). Click a corner to open that skill.
    const six: SkillKey[] = [...SKILL_KEYS, 'doc']
    const hit = six.filter((k) => { const v = p.scoreOf(k); return v != null && v >= p.target }).length
    top = <><h3 className={x.h3}>Whole visit</h3><p className={x.sub}>{p.happened}</p></>
    if (p.coached) {
      const radar = (
        <Radar target={p.target} scores={six.map((k) => ({ score: p.scoreOf(k), n: 1 }))} simple ink="var(--learn)" maxWidth={420} nowLabel="This visit"
          active={mapHover ? six.indexOf(mapHover) : null} onHover={(i) => setMapHover(i == null ? null : six[i])}
          onPick={(i) => p.onSel(six[i])} caption={`Competency map for this visit: ${hit} of 6 skills at the ${p.target}% target.`} />
      )
      top = (
        <header className={[x.dHead, x.wvHead].join(' ')} data-walk="lead">
          <div className={x.dHeadL}>
            <h3 className={x.h3}>Whole visit</h3>
            <p className={x.sub}>{p.happened}</p>
            <VisitLead v={prof.visit} first={first} />
          </div>
        </header>
      )
      single = <CoachedVisit v={prof.visit} six={six} keys={p.keys} scoreOf={p.scoreOf} fixOf={p.fixOf} target={p.target} overall={p.overall} hover={mapHover} onHover={setMapHover} onSel={p.onSel} map={radar} />
    } else {
    left = (
      <>
        <div className={x.wvBody}><div className={x.wvGrid}>
        <figure className={x.wvMap}>
          <Radar target={p.target} scores={six.map((k) => ({ score: p.scoreOf(k), n: 1 }))} simple ink="var(--learn)" maxWidth={260} nowLabel="This visit"
            active={mapHover ? six.indexOf(mapHover) : (() => { const i = six.findIndex((k) => link.lit('skill:' + k)); return i < 0 ? null : i })()}
            onHover={(i) => setMapHover(i == null ? null : six[i])}
            onPick={(i) => p.onSel(six[i])} caption={`Competency map for this visit: ${hit} of 6 skills at the ${p.target}% target.`} />
        </figure>
        <div className={x.wvTable}>
        <table className={x.ov}>
          <thead><tr><th scope="col">Skill</th><th scope="col">Score</th><th scope="col">To fix</th></tr></thead>
          <tbody>
            {p.keys.map((k, row) => {
              const s = p.scoreOf(k)
              const lit = mapHover ? mapHover === k : link.lit('skill:' + k)
              const muted = mapHover ? mapHover !== k : link.on && !lit
              return (
                <tr key={k} className={[x.ovRow, lit && !mapHover ? x.hl : '', muted ? x.dim : ''].join(' ')} style={{ ['--row' as string]: row }} data-lit={lit || undefined}
                  onMouseEnter={() => setMapHover(k)} onMouseLeave={() => setMapHover(null)} onFocus={() => setMapHover(k)} onBlur={() => setMapHover(null)}>
                  <th scope="row"><span className={x.ovName}><button type="button" className={x.rowLink} onClick={() => p.onSel(k)}>{NAME[k]}</button><Refs ns={nOf(k)} inline /></span></th>
                  <td>{s == null ? <span className={x.muted}>Not tested</span> : <GrowScore s={s} target={p.target} i={six.indexOf(k)} />}</td>
                  <td>{s == null ? '–' : p.fixOf(k)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        </div>
        </div>
        <p className={x.sub}>Overall <GrowNum to={p.overall} i={six.length - 1} />%: the average of {six.every((k) => p.scoreOf(k) != null) ? 'the six skills' : `the ${six.filter((k) => p.scoreOf(k) != null).length} skills this visit tested`}. Target {p.target}% in each.</p></div>
        <HowMade inline />
      </>
    )
    const v = prof.visit
    right = (
      <div className={x.prof}>
        <Badge first={first} voice={p.voice} text={[v.opening, ...v.chain.map((c) => c.text), v.oneThing].join(' ')} />
        <p className={x.voice}>{v.opening}</p>
        {v.chain.length > 0 && <>
          <p className={x.cap}>Skill by skill</p>
          <ol className={x.chain}>
            {v.chain.map((c, i) => (
              <li key={i} className={[x.pt, active === i + 1 ? x.ptOn : '', active != null && active !== i + 1 ? x.ptDim : ''].join(' ')} data-lit={active === i + 1 || undefined} {...hov(i + 1)}>
                <div className={x.ptRow}>
                  <span className={x.ptLabel}><Ref n={i + 1} />{NAME[c.skill]}</span>
                  <button type="button" className={x.show} onClick={() => show(i + 1)} onFocus={() => setHover(i + 1)} onBlur={() => setHover(null)} aria-pressed={pin === i + 1}>Show in breakdown</button>
                </div>
                <p className={x.txt}>{c.text}</p>
              </li>
            ))}
          </ol>
        </>}
        <div className={x.oneThing}><span className={x.cap}>{SECTION.next}</span><p>{v.oneThing}</p></div>
        {v.strength && <p className={x.sub}>{v.strength}</p>}
      </div>
    )
    }
  } else if (sel === 'doc' && p.doc && p.coached) {
    head('doc', skill ? <CoachedLead k="doc" f={skill} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} /> : docFacts(p.doc).replace(' Compare each with the model answer.', ''))
    single = <CoachedDoc d={p.doc} f={skill} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} />
  } else if (sel === 'doc' && p.doc) {
    const d = p.doc
    left = (
      <>
        {head('doc', p.coached ? docFacts(d).replace(' Compare each with the model answer.', '') : docFacts(d))}
        <DocRecord d={d} link={link} free={free} coached={p.coached} />
      </>
    )
    right = skill ? skillRight(skill, [], <DocReads d={d} />) : null
  } else if (sel === 'hx' && p.review && p.coached) {
    head('hx', p.review.coach ? <CoachedLead k="hx" f={(({ well, change, ...c }) => ({ ...c, well: well.map((w) => ({ ...w, at: [] })), change: change.map((h) => ({ ...h, at: [] })) }))(prepareSkill('hx', p.review.coach, (c) => c.level === 'correction'))} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} /> : p.review.takeaway)
    single = <CoachedHistory his={p.his ?? 'their'} r={{ ...p.review, coach: prepareSkill('hx', p.review.coach, (c) => c.level === 'correction') }} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} />
  } else if (sel === 'hx' && p.review) {
    // History taking from the recorded conversation: what the case needed and the conversation on the left; the
    // professor's feedback on the right, linked by question number as before (12 Nov).
    // 16 Nov (EPAs): the same preparation as every skill. Needs correction in a history is disrespect (21 §4); the
    // prototype's conversations have none.
    const r = { ...p.review, coach: prepareSkill('hx', p.review.coach, (c) => c.level === 'correction') }
    const turnsOf = (id: string | null): number[] => {
      if (!id) return []
      const i = Number(id.slice(1))
      return (id[0] === 'k' ? r.coach.well[i]?.at : r.coach.change[i]?.at) ?? []
    }
    const lit = new Set(turnsOf(talkActive))
    // The chat's question numbers point back at the professor too: the first point that cites the question.
    const pointOf = (n: number) => {
      const k = r.coach.well.findIndex((c) => c.at.includes(n))
      if (k >= 0) return 'k' + k
      const w = r.coach.change.findIndex((c) => c.at.includes(n))
      return w >= 0 ? 'w' + w : null
    }
    const qNum = (n: number) => {
      const id = free ? null : pointOf(n)
      if (!id) return <span className={x.qN} aria-hidden="true">{n}</span>
      const enter = () => { fromChat.current = true; setTalk(id); toSide(false) }
      return (
        <button type="button" className={[x.qN, x.qNBtn].join(' ')} aria-label={`Question ${n}: show what your professor said about it`} aria-pressed={talkPin === id}
          onMouseEnter={enter} onMouseLeave={() => setTalk(null)} onFocus={enter} onBlur={() => setTalk(null)}
          onClick={() => {
            fromChat.current = true
            if (!sideBySide()) { setTalkPin(id); setPane('prof'); setRet('rec') } else setTalkPin(talkPin === id ? null : id)
            toSide(true)
          }}>{n}</button>
      )
    }
    const on = talkActive != null && !free
    // A point about something never asked has no message to light: show that it's missing, and the question the
    // professor suggests, pinned at the top of the chat (13 Nov).
    const gap = on && !lit.size && talkActive?.[0] === 'w' ? r.coach.change[Number(talkActive.slice(1))] : null
    const tl: TalkLink = {
      active: talkActive,
      hover: setTalk,
      // Side by side the conversation scrolls itself (below); stacked, bring the question into view on the page.
      pick: (id) => {
        if (!sideBySide()) { setTalkPin(id); setPane('rec'); setRet('prof'); setJump((j) => j + 1) } else setTalkPin(talkPin === id ? null : id)
      },
    }
    // 13 Nov (Samyak: "implement the old version of feedback we had with the conversation to this version… the
    // breakdown would have the conversation in it and the professors feedback should show that feedback"): the 12 Nov
    // history layout, mirrored into D. The conversation is the Breakdown: a panel that stays in view and scrolls itself
    // to the questions the pointed-at feedback is about. No checklist (Samyak, 12 Nov: learners don't need to see it).
    // 16 Nov (critique, Samyak chose "a short list"): above the conversation, only what the case needed that the learner
    // didn't find out: never asked, or asked without a clear answer, with the question to look at. No score parts, no
    // communication checklist, no why (that's the professor's). Free and Premium alike: what, not how to fix it.
    const notFound = r.key.filter((k) => k.got !== 'got')
    const nums = numbered(r.coach)
    const goQ = (n: number) => {
      talkBox.current?.querySelector(`[data-n="${n}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      setFlashQ(n)
    }
    left = (
      <>
        {head('hx', r.takeaway)}
        {notFound.length > 0 && (
          <section className={x.notFound} aria-labelledby="hx-not-found">
            <h4 id="hx-not-found" className={x.notFoundH}>What you didn’t find out <span className={x.notFoundN}>{notFound.length}</span></h4>
            <ul className={x.notFoundList}>
              {p.coached && [...new Set(notFound.map((k) => k.area))].map((area) => {
                const ks = notFound.filter((k) => k.area === area)
                return (
                  <li key={area} className={x.nfRow}>
                    <span className={x.nfText}>{area}</span>
                    <span className={x.nfWord}>{ks.length === 1 ? '1 thing' : `${ks.length} things`} not found out</span>
                  </li>
                )
              })}
              {!p.coached && notFound.map((k) => {
                const refs = free ? [] : nums.flatMap((it, i) => (it.at.some((t) => k.turns.includes(t)) ? [i + 1] : []))
                return (
                  <li key={k.text} className={x.nfRow}>
                    <span className={x.nfText}>{k.text}</span>
                    <span className={x.nfWord}>
                      {k.got === 'missed' ? 'Not asked' : 'No clear answer'}
                      {k.turns.map((n) => <button key={n} type="button" className={x.nfQ} onClick={() => goQ(n)}>Question {n}</button>)}
                    </span>
                    {refs.length > 0 && <Refs ns={refs} />}
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        <div className={x.convo}>
          <div className={x.convoHead}>
            <h4 className={x.convoTitle}>Your conversation</h4>
            <span className={x.convoHint} aria-live="polite">{on ? (lit.size ? 'The questions this point is about' : 'You didn’t ask about this') : `${r.turns.length} questions${free ? '' : ' · point at the feedback to find them here'}`}</span>
          </div>
          <ol ref={talkBox} className={x.talkBox} aria-label="Your conversation">
            {gap && (
              <li className={x.gap} data-gap>
                <p className={x.gapNote}>Not in your conversation · {gap.text}</p>
                {!p.coached && askOf(gap.do) && <div className={x.qRow}><p className={[x.q, x.qGhost].join(' ')}><span className={x.ghostLabel}>You could have asked</span>{askOf(gap.do)}</p></div>}
              </li>
            )}
            {r.turns.map((t) => {
              const isLit = on && lit.has(t.n)
              return (
                // A text chat (13 Nov, Samyak: "the conversation should ideally look like a text chat"; Base44's
                // conversation review on Mobbin): your question on the right, the patient's answer on the left.
                <li key={t.n} data-n={t.n} className={[x.msg, isLit || flashQ === t.n ? x.msgOn : '', on && !isLit ? x.dim : ''].join(' ')} data-lit={isLit || undefined}>
                  <div className={x.qRow}><p className={x.q}><span className={x.sr}>You, question {t.n}: </span>{t.q}</p>{qNum(t.n)}</div>
                  <div className={x.aRow}><span className={x.ava} aria-hidden="true">{first.charAt(0)}</span><p className={x.a}><span className={x.sr}>{first}: </span>{t.a}</p></div>
                </li>
              )
            })}
          </ol>
        </div>
      </>
    )
    // The professor, linked by question number: well items are 'k0', 'k1'…, changes 'w0', 'w1'… (as before).
    const W = r.coach.well.length
    const idOf = (i: number) => (i < W ? 'k' + i : 'w' + (i - W))
    const hxLink: ProfLink = {
      hov: (i) => ({ 'data-hov-talk': idOf(i) }),
      on: (i) => talkActive === idOf(i),
      any: talkActive != null,
      show: (i) => {
        const at = numbered(r.coach)[i]?.at ?? []
        return at.length ? { label: questions(at), pressed: talkPin === idOf(i), go: () => tl.pick(idOf(i), at[0]), focus: () => tl.hover(idOf(i)), blur: () => tl.hover(null) } : null
      },
    }
    right = free
      ? <Locked first={first} how={r.coach.read} blur={numbered(r.coach).map((it) => it.text)} onUnlock={p.onUnlock} />
      : <ProfColumn fb={r.coach} first={first} voice={p.voice} link={hxLink} />
  } else {
    const k = sel as Exclude<SkillKey, 'doc'>
    const c = p.comps[SKILL_KEYS.indexOf(k)]
    if (k === 'hx' && c && isQuestions(c)) {
      // History taking from the case key (no recording).
      const h = historyOf(c)
      left = <>{head('hx', plainTakeaway(c.takeaway))}<QuestionLists qs={h.qs} req={h.req} /></>
      const coach = coachFromKey(h.qs, h.req, plainTakeaway(c.takeaway))
      right = free
        ? <Locked first={first} how={coach.read} blur={numbered(coach).map((it) => it.text)} onUnlock={p.onUnlock} />
        : <ProfColumn fb={coach} first={first} voice={p.voice} link={NO_LINK} />
    } else if (c && p.coached) {
      head(k, skill ? <CoachedLead k={k} f={skill} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} /> : plainTakeaway(c.takeaway))
      single = <CoachedSkill c={c} named={k === 'ex' || k === 'tx'} f={skill} first={first} voice={p.voice} free={free} onUnlock={p.onUnlock} />
    } else if (c) {
      left = <>{head(k, plainTakeaway(c.takeaway))}<Record c={c} link={link} free={free} /></>
      // Which Breakdown groups each point's rows sit in (only listed when there's more than one).
      const where = skill ? numbered(skill).map((it) => c.groups.length < 2 ? [] : c.groups.flatMap((g) => {
        const l = listsOf(g)
        const rows = [...new Set([...l.yours, ...l.key].map((q) => q.text).filter((t) => it.at.includes(t) || it.at.includes(rowRef(g.title, t))))]
        return rows.length ? [{ title: g.title, rows }] : []
      })) : []
      right = skill ? skillRight(skill, where) : <div className={x.prof}><p className={x.sub}>Not tested with this patient.</p></div>
    }
  }

  // Phone: which point the pinned bar names, and the way back.
  const isTalk = sel === 'hx' && !!p.review
  const ctx: { n: number | null; label: string } | null = isTalk
    ? (talkActive && p.review ? { n: (talkActive[0] === 'w' ? p.review.coach.well.length : 0) + Number(talkActive.slice(1)) + 1, label: talkActive[0] === 'k' ? SECTION.well : SECTION.change } : null)
    : active != null
      ? { n: active, label: (sel === 'all' ? NAME[prof.visit.chain[active - 1]?.skill] ?? '' : skill ? (active <= skill.well.length ? SECTION.well : SECTION.change) : '') + (activeGrp ? ` · ${grpName(activeGrp)}` : '') }
      : null
  const toTabs = () => requestAnimationFrame(() => {
    // Keep the tabs where they are; if the page had scrolled past the top of the panes, bring that top back up.
    const b = bar.current?.getBoundingClientRect().bottom, t = splitEl.current?.getBoundingClientRect().top
    if (b != null && t != null && t < b) window.scrollBy({ top: t - b - 12 })
  })
  const pickPane = (v: 'prof' | 'rec') => { setPane(v); setRet(null); toTabs() }
  const back = () => {
    const to = ret
    setRet(null)
    if (!to) return
    setPane(to)
    if (to === 'prof') toSide(true)
    else setJump((j) => j + 1)
  }
  const recName = isTalk ? 'Your conversation' : 'Breakdown'
  if (single) return <div key={sel} className={x.cgWrap}>{top}{single}</div>

  return (
    <RefCtx.Provider value={showRefs ? refLink : null}>
    <div className={x.phoneTop}>{top}</div>
    <div className={x.panesWrap}>
    <div ref={bar} className={x.paneBar}>
        <div role="tablist" aria-label="Professor’s feedback or your breakdown" className={x.panes}>
          <button type="button" role="tab" id="db-tab-prof" aria-controls="db-prof" aria-selected={pane === 'prof'} onClick={() => pickPane('prof')}>
            Professor’s feedback{free && sel !== 'all' && <Icon name="lock" size={13} />}
          </button>
          <button type="button" role="tab" id="db-tab-rec" aria-controls="db-rec" aria-selected={pane === 'rec'} onClick={() => pickPane('rec')}>{recName}</button>
        </div>
        {ret && ctx && (
          <div className={x.ctx} aria-live="polite">
            <span className={x.ctxWhat}>{ctx.n != null && <Ref n={ctx.n} />}<span>{ctx.label}</span></span>
            <button type="button" className={x.ctxBack} onClick={back} aria-label={ret === 'prof' ? 'Back to your professor’s feedback' : `Back to ${isTalk ? 'your conversation' : 'your breakdown'}`}><Icon name="back" size={14} />Back</button>
          </div>
        )}
    </div>
    <div ref={splitEl} className={x.split} data-debrief-split data-pane={pane}>
      <section ref={rec} id="db-rec" className={x.rec} aria-label={recName} onMouseMove={onRecMove} onMouseLeave={onRecOut}>
        <div className={x.colHead}>
          <span className={x.colName}><Icon name="doc" size={16} />Breakdown</span>
        </div>
        <div className={x.deskTop}>{top}</div>
        {left}
      </section>
      <aside ref={side} id="db-prof" className={x.side} aria-label="Professor’s feedback" onMouseMove={onMove} onMouseLeave={onOut}>
        <div className={x.colHead}><span className={x.colName}><Icon name="user" size={16} />Professor’s feedback</span>{free && sel !== 'all' && <span className={[x.tag, x.tagP].join(' ')}><Icon name="lock" size={12} />Premium</span>}</div>
        {right}
        {/* 17 Nov (Samyak: "if you added it in the whole visit section, we dont need it in the other places"): How this
            feedback was made is only on Whole visit, open under the skills. */}
      </aside>
    </div>
    </div>
    </RefCtx.Provider>
  )
}

/** One skill's record: Your selections | Correct answers per group, as on the live feedback page, with point numbers. */
function Record({ c, link, free }: { c: BComp; link: Link; free?: boolean }) {
  const [show, setShow] = useState<'all' | 'ok' | 'fix'>('all')
  // 16 Nov (Samyak: "in management… an on arrival section… day 1 on the ward… day 2… I want those to be able to be
  // collapsible"; later: "ideally they should all be closed, but when you hover over what your professor said, they
  // should open up… or click on show in breakdown"): each group is an accordion and starts closed. The professor opens
  // them: pointing at one of his points peeks the groups it's about (after a short rest, closing again when you move
  // on); "Show in breakdown" opens them and they stay open. On the free plan there is no professor to open them, so the
  // groups with something to fix start open.
  const uid = useId()
  const lists = c.groups.map((g) => ({ title: g.title, ...listsOf(g) }))
  const fixOf = (l: (typeof lists)[number]) => l.yours.filter((q) => !q.ok).length + l.key.filter((q) => !q.ok && !q.swap).length
  const harmOf = (l: (typeof lists)[number]) => [...l.yours, ...l.key].filter((q) => q.unsafe).length
  const [mine, setMine] = useState<Set<string>>(() => new Set(free ? lists.filter((l) => fixOf(l) > 0).map((l) => l.title) : []))
  const okN = lists.reduce((n, l) => n + l.yours.filter((q) => q.ok).length, 0)
  const fixN = lists.reduce((n, l) => n + l.yours.filter((q) => !q.ok).length + l.key.filter((q) => !q.ok && !q.swap).length, 0)
  type P = ReturnType<typeof listsOf>['yours'][number]
  const keep = (a: P[]) => a.filter((q) => show === 'all' || (show === 'ok') === q.ok)
  const item = (grp: string) => (q: P) => {
    const lit = link.lit(q.text, grp) || link.lit(rowRef(grp, q.text))
    return (
      <li key={q.id} className={[x.it, q.ok ? x.ok : q.tone === 'wrong' ? x.bad : x.warn, lit ? x.hl : '', link.on && !lit ? x.dim : ''].join(' ')} data-lit={lit || undefined}>
        <span className={x.itIcon}><Icon name={q.ok ? 'check' : q.tone === 'wrong' ? 'close' : 'info'} size={14} stroke={2.5} /></span>
        <span className={x.itBody}><span className={x.itText}>{q.text}</span>{q.word && <span className={x.word}>{q.word}</span>}
          {q.unsafe && <span className={x.unsafe}><Icon name="alert" size={13} stroke={2.4} />{q.word === 'Not in your selections' ? 'Unsafe to miss' : 'Unsafe'}</span>}
          {q.unscored && <span className={x.unscoredTag}>{UNSCORED_TAG}</span>}</span>
        <Refs ns={[...new Set([...link.nums(q.text), ...link.nums(rowRef(grp, q.text))])].sort((a, b) => a - b)} />
      </li>
    )
  }
  const list = (grp: string, title: string, items: P[], total: number) => (
    <div>
      <p className={x.colH}>{title} <span className={x.muted}>({total})</span></p>
      {items.length ? <ul className={x.list}>{items.map(item(grp))}</ul> : <p className={x.none}>{total ? 'None here' : 'Nothing here'}</p>}
    </div>
  )
  const many = lists.length > 1
  const groupsWhere = (f: (r: string, g: string) => boolean) => lists.filter((l) => [...l.yours, ...l.key].some((q) => f(q.text, l.title))).map((l) => l.title).join('|')
  // Clicked ("Show in breakdown", or a number pinned): open, and they stay open after.
  const pinnedGroups = groupsWhere(link.pinned)
  useEffect(() => {
    if (!pinnedGroups) return
    setMine((m) => { const ts = pinnedGroups.split('|').filter((t) => !m.has(t)); if (!ts.length) return m; const n = new Set(m); ts.forEach((t) => n.add(t)); return n })
  }, [pinnedGroups])
  // Pointed at: peek after a 150ms rest, so sweeping the pointer down the professor's column doesn't open everything.
  const litGroups = groupsWhere(link.lit)
  const [peek, setPeek] = useState('')
  useEffect(() => {
    if (!litGroups) { setPeek(''); return }
    const t = window.setTimeout(() => setPeek(litGroups), 150)
    return () => window.clearTimeout(t)
  }, [litGroups])
  const peeking = new Set(peek ? peek.split('|') : [])
  const pinning = new Set(pinnedGroups ? pinnedGroups.split('|') : [])
  // A group the learner closes stays closed even while the professor points at it, until he points somewhere else.
  const [shut, setShut] = useState<Set<string>>(() => new Set())
  // (16 Nov bug, Samyak: "if I close the accordion by myself, whenever I hover over anything else, it doesn't work anymore":
  // this used to wait for the set of lit groups to change, which another point about the same group never did.)
  useEffect(() => { setShut((v) => (v.size ? new Set() : v)) }, [litGroups, link.act])
  const isOpen = (t: string) => !shut.has(t) && (mine.has(t) || pinning.has(t) || peeking.has(t))
  const allClosed = many && lists.every((l) => !mine.has(l.title))
  // The group the learner just opened: its rows settle in one after another (only then, not on load or when filtering).
  const [opened, setOpened] = useState<string | null>(null)
  const toggle = (t: string) => {
    const open = isOpen(t)
    if (!open) setOpened(t)
    setMine((m) => { const n = new Set(m); if (open) n.delete(t); else n.add(t); return n })
    setShut((v) => { const n = new Set(v); if (open) n.add(t); else n.delete(t); return n })
  }
  return (
    <>
      <div className={x.filter}>
        <Segmented small label="Show" value={show} onChange={setShow} options={[{ id: 'all', label: 'All' }, { id: 'ok', label: `Correct (${okN})` }, { id: 'fix', label: `To fix (${fixN})` }]} />
        {many && <button type="button" className={x.allBtn} onClick={() => { setOpened(allClosed ? '*' : null); setShut(new Set()); setMine(allClosed ? new Set(lists.map((l) => l.title)) : new Set()) }}>{allClosed ? 'Open all' : 'Close all'}</button>}
      </div>
      {lists.map((l, gi) => {
        const cols = (
          <div className={x.cols}>
            {list(l.title, 'Your selections', keep(l.yours), l.yours.length)}
            {list(l.title, 'Correct answers', keep(l.key), l.key.length)}
          </div>
        )
        if (!many) return <section key={l.title} className={x.grp} aria-label={l.title}>{cols}</section>
        const fix = fixOf(l)
        const open = isOpen(l.title)
        const id = `${uid}-${gi}`
        return (
          <section key={l.title} className={[x.grp, x.acc, open ? x.accOpen : ''].join(' ')} aria-label={l.title}>
            <h4 className={x.accH}>
              <button type="button" className={x.accBtn} aria-expanded={open} aria-controls={id} onClick={() => toggle(l.title)}>
                <span className={x.accChev}><Icon name="chevron" size={16} stroke={2.25} /></span>
                <span className={x.accTitle}>{grpName(l.title)}</span>
                <span className={[x.accSum, fix ? x.accSumFix : ''].join(' ')}>{fix ? `${fix} to fix` : 'All correct'}{harmOf(l) > 0 && <span className={x.accHarm}> · {harmOf(l)} unsafe</span>}</span>
              </button>
            </h4>
            <div id={id} className={[x.accBody, open && (opened === l.title || opened === '*') ? x.accFresh : ''].join(' ')} data-open={open} data-growing={open && !mine.has(l.title) ? '' : undefined}>
              <div className={x.accClip}><div className={x.accPad}>{cols}</div></div>
            </div>
          </section>
        )
      })}
    </>
  )
}

/** The Documentation record. 16 Nov (Samyak, /impeccable: "super hard to read"; then "change the professor's feedback
 *  to match [the criteria], and also the scoring"): one closed group per What-it-covers item (19 §2). Inside each item,
 *  the chart fields it reads: your choices, what you wrote beside the model answer, and anything written that wasn't
 *  done. Each item's verdict sits on its row on every plan, in plain words (Done well · Partly done · Needs a reason ·
 *  Key parts missing · Not written), plus Written, not done. Samyak, 16 Nov: "like Grammarly… they tell you what's
 *  wrong, but they don't tell you how to fix it": the Breakdown says what; the professor (Premium) says why and what to
 *  write. How it reads is his too. The professor opens groups as on every skill: pointing peeks, Show in breakdown
 *  opens; free opens the groups to fix. */
function DocRecord({ d, link, free, coached }: { d: DocReview; link: Link; free?: boolean; coached?: boolean }) {
  const uid = useId()
  const field = (k: string) => d.fields.find((f) => f.k === k)
  const fieldsOf = (it: DocReview['items'][number]) => it.fields.map(field).filter((f): f is DocReview['fields'][number] => !!f)
  const refsOf = (it: DocReview['items'][number]) => ['item:' + it.id, ...it.fields.map((k) => 'note:' + k)]
  // What, not why: the verdict and anything written that wasn't done. The reasons are the professor's.
  const status = (it: DocReview['items'][number]) => {
    const flag = fieldsOf(it).some((f) => f.flag)
    return { text: [statusWord(it, d.fields), flag ? 'Written, not done' : ''].filter(Boolean).join(' · '), fix: it.status !== 'met' || flag }
  }
  const fixTitles = d.items.filter((it) => status(it).fix).map((it) => it.id)
  const [mine, setMine] = useState<Set<string>>(() => new Set(free ? fixTitles : []))
  const groupsWhere = (f: (r: string) => boolean) => d.items.filter((it) => refsOf(it).some((r) => f(r))).map((it) => it.id).join('|')
  const pinnedGroups = groupsWhere((r) => link.pinned(r))
  useEffect(() => {
    if (!pinnedGroups) return
    setMine((m) => { const ts = pinnedGroups.split('|').filter((t) => !m.has(t)); if (!ts.length) return m; const n = new Set(m); ts.forEach((t) => n.add(t)); return n })
  }, [pinnedGroups])
  const litGroups = groupsWhere((r) => link.lit(r))
  const [peek, setPeek] = useState('')
  useEffect(() => {
    if (!litGroups) { setPeek(''); return }
    const t = window.setTimeout(() => setPeek(litGroups), 150)
    return () => window.clearTimeout(t)
  }, [litGroups])
  const peeking = new Set(peek ? peek.split('|') : [])
  const pinning = new Set(pinnedGroups ? pinnedGroups.split('|') : [])
  const [shut, setShut] = useState<Set<string>>(() => new Set())
  useEffect(() => { setShut((v) => (v.size ? new Set() : v)) }, [litGroups, link.act])
  const isOpen = (t: string) => !shut.has(t) && (mine.has(t) || pinning.has(t) || peeking.has(t))
  const all = d.items.map((it) => it.id)
  const allClosed = all.every((t) => !mine.has(t))
  const toggle = (t: string) => {
    const open = isOpen(t)
    setMine((m) => { const n = new Set(m); if (open) n.delete(t); else n.add(t); return n })
    setShut((v) => { const n = new Set(v); if (open) n.add(t); else n.delete(t); return n })
  }
  const group = (key: string, title: string, sum: string, fix: boolean, gi: number, body: ReactNode, refs?: ReactNode) => {
    const open = isOpen(key)
    const id = `${uid}-${gi}`
    return (
      <section key={key} className={[x.grp, x.acc, open ? x.accOpen : ''].join(' ')} aria-label={title}>
        {/* The professor's numbers sit beside the button, not in it (a button can't hold buttons). */}
        <h4 className={[x.accH, refs ? x.accHRefs : ''].join(' ')}>
          <button type="button" className={x.accBtn} aria-expanded={open} aria-controls={id} onClick={() => toggle(key)}>
            <span className={x.accChev}><Icon name="chevron" size={16} stroke={2.25} /></span>
            <span className={x.accTitle}>{title}</span>
            <span className={[x.accSum, fix ? x.accSumFix : ''].join(' ')}>{sum}</span>
          </button>
          {refs}
        </h4>
        <div id={id} className={x.accBody} data-open={open} data-growing={open && !mine.has(key) ? '' : undefined}>
          <div className={x.accClip}><div className={x.accPad}>{body}</div></div>
        </div>
      </section>
    )
  }
  return (
    <>
      <div className={x.filter}>
        <h4 className={x.grpH}>{d.day}</h4>
        <button type="button" className={x.allBtn} onClick={() => { setShut(new Set()); setMine(allClosed ? new Set(all) : new Set()) }}>{allClosed ? 'Open all' : 'Close all'}</button>
      </div>
      {d.items.map((it, gi) => {
        const st = status(it)
        const itemLit = link.lit('item:' + it.id)
        return group(it.id, it.name, st.text, st.fix, gi, fieldsOf(it).map((f) => {
          const noteLit = link.lit('note:' + f.k)
          return (
            <div key={f.k} className={[x.field, itemLit ? x.hlRow : ''].join(' ')} data-lit={itemLit || undefined}>
              <h5 className={x.fieldH}>{f.tab}: {f.name}</h5>
              {/* Coached: hidden, since a case's given lines come from its model chart (Shadi's name the answers). */}
              {f.given && !coached && <p className={x.given}>Your choices: {f.given.join(' · ')}</p>}
              <div className={x.notes}>
                <div className={[x.noteBox, noteLit ? x.hlBox : '', link.on && !noteLit && !itemLit ? x.dim : ''].join(' ')} data-lit={noteLit || undefined}>
                  <div className={x.ptRow}><span className={x.cap}>You wrote</span><Refs ns={link.nums('note:' + f.k)} /></div>
                  <p className={x.note}>{f.yours || <span className={x.muted}>Not written.</span>}</p>
                  {f.flag && <p className={x.flag}><Icon name="info" size={15} /><span><strong>Written, not done.</strong> {f.flag}</span></p>}
                </div>
                {!coached && <div className={[x.noteBox, x.noteModel, link.on && !itemLit ? x.dim : ''].join(' ')}>
                  <span className={x.cap}>Model answer</span>
                  <p className={x.note}>{f.model}</p>
                </div>}
              </div>
            </div>
          )
        }), <Refs ns={link.nums('item:' + it.id)} />)
      })}
    </>
  )
}

function Badge({ first, voice, text }: { first: string; voice?: Voice; text?: string }) {
  return (
    <div className={x.ptRow}>
      <span className={x.badge}>
        {/* Placeholder until the professor character is chosen. */}
        <span className={x.ava} aria-hidden="true"><Icon name="user" size={18} /></span>
        <span><span className={x.badgeName}>{PROFESSOR.name}</span><span className={x.badgeRole}>Reviewed your visit with {first}</span></span>
      </span>
      {voice && text && <HearProfessor text={text} voice={voice} />}
    </div>
  )
}

const grpName = (t: string) => t.replace(/ · .*$/, '')
/** The question inside "Ask “…”" (for the ghost bubble in the conversation). */
const askOf = (t: string) => t.match(/“([^”]+)”/)?.[1] ?? null
/** 16 Nov: the link to the conversation names the question, nothing more ("Question 9"); the exchange itself isn't
 *  quoted in the professor's column (Samyak: "I don't think we need to show the exact conversation"), since pointing at
 *  the item lights it on the left. */
const questions = (ns: number[]) => ns.length === 1 ? `Question ${ns[0]}` : ns.length === 2 ? `Questions ${ns[0]} and ${ns[1]}` : `Questions ${ns[0]} to ${ns[ns.length - 1]}`

/** How the professor's numbered items link to the evidence on the left. i counts every numbered item (what you did
 *  well, then what he'd change); j counts changes only. */
interface ProfLink {
  hov: (i: number) => Record<string, string | number>
  on: (i: number) => boolean
  any: boolean
  show: (i: number) => { label: string; pressed: boolean; go: () => void; focus: () => void; blur: () => void } | null
  where?: (i: number) => { title: string; rows: string[] }[]
  whereOn?: (i: number, g: string) => boolean
  pickWhere?: (i: number, g: string) => void
  focusWhere?: (i: number, g: string) => void
}
const NO_LINK: ProfLink = { hov: () => ({}), on: () => false, any: false, show: () => null }

/** The professor's feedback on one skill. 16 Nov (Samyak: "make a consistent format that we can use across every case
 *  without it feeling awkward for some cases"): one layout for every skill, History included, from one shape
 *  (data/professor.ts, Feedback): his read; "What you did well" (left out when there's nothing real to say); "What I'd
 *  change", the first one leading, each with why it matters and what he'd do (left out when nothing needs changing);
 *  and "For your next patient". Items are numbered across both sections; the Breakdown shows the same numbers. */
function ProfColumn<At>({ fb, first, voice, link, extra }: { fb: Feedback<At>; first: string; voice?: Voice; link: ProfLink; extra?: ReactNode }) {
  const W = fb.well.length
  // 16 Nov (Samyak: "distill, clarify, and polish"): a point's activity label shows only when the skill's points are about
  // different activities. Where they're all the same (most skills), the tab already says it.
  const acts = new Set([...fb.well.map((w) => w.activity), ...fb.change.map((c) => c.activity)].filter(Boolean))
  const label = acts.size > 1
  const spoken = [fb.read, fb.trust ?? '',
    W ? `${SECTION.well}. ${fb.well.map((w) => w.text).join(' ')}` : '',
    fb.change.length ? `${SECTION.change}. ${fb.change.map((c) => `${c.text} ${c.why} What I’d do: ${c.do}${c.unscored ? ' ' + UNSCORED_LINE : ''}`).join(' ')}` : '',
    `${SECTION.next}. ${fb.next}`].filter(Boolean).join(' ')
  const cls = (i: number, extra = '') => [x.pt, x.item, extra, link.on(i) ? x.ptOn : '', link.any && !link.on(i) ? x.ptDim : ''].join(' ')
  const Show = ({ i, inline }: { i: number; inline?: boolean }) => {
    const sh = link.show(i)
    return sh ? <button type="button" className={[x.show, inline ? x.showIn : ''].join(' ')} onClick={sh.go} onFocus={sh.focus} onBlur={sh.blur} aria-pressed={sh.pressed}>{sh.label}</button> : null
  }
  const Where = ({ i }: { i: number }) => {
    const ws = link.where?.(i) ?? []
    if (ws.length < 2) return null
    // Name the rows too when they differ from group to group; the same row everywhere needs only the group.
    const same = ws.every((w) => w.rows.join('|') === ws[0].rows.join('|'))
    return (
      <div className={x.where}>
        <p className={x.whereH}>In {ws.length} parts of your breakdown</p>
        <ul className={x.whereList}>
          {ws.map((w) => (
            <li key={w.title} className={link.whereOn?.(i, w.title) ? x.whereOn : ''} data-hov-grp={w.title}>
              <button type="button" className={x.whereBtn} onClick={() => link.pickWhere?.(i, w.title)} onFocus={() => link.focusWhere?.(i, w.title)} onBlur={() => link.show(i)?.blur()}
                aria-label={`Show in breakdown: ${grpName(w.title)}`}>
                <span className={x.whereText}>
                  <span className={x.whereName}>{grpName(w.title)}</span>
                  {!same && <span className={x.whereRows}>{w.rows.join(' · ')}</span>}
                </span>
                <span className={x.whereGo}>Show</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return (
    <div className={x.prof}>
      <Badge first={first} voice={voice} text={spoken} />
      <div className={x.readBlock}>
        <p className={x.voice}>{fb.read}</p>
        {fb.trust && <p className={x.trust}>{fb.trust}</p>}
      </div>
      {W > 0 && (
        <section className={x.sec} aria-label={SECTION.well}>
          <h4 className={x.secH}>{SECTION.well}</h4>
          <ul className={x.items}>
            {fb.well.map((w, i) => (
              <li key={w.text} className={cls(i)} data-lit={link.on(i) || undefined} {...link.hov(i)}>
                <Ref n={i + 1} />
                <div className={x.itemBody}>
                  {label && w.activity && <p className={x.activity}>{w.activity}</p>}
                  <p className={x.txt}>{w.text} <Show i={i} inline /></p>
                  <Where i={i} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {fb.change.length > 0 && (
        <section className={x.sec} aria-label={SECTION.change}>
          <h4 className={x.secH}>{SECTION.change}</h4>
          <ol className={x.items}>
            {fb.change.map((c, j) => {
              const i = W + j
              return (
                <li key={c.text} className={cls(i)} data-lit={link.on(i) || undefined} {...link.hov(i)}>
                  <Ref n={i + 1} />
                  <div className={x.itemBody}>
                    {((label && c.activity) || c.unscored) && <p className={x.activity}>{label && c.activity}{c.unscored && <span className={x.unscoredTag}>{UNSCORED_TAG}</span>}</p>}
                    <p className={[x.txt, j === 0 ? x.lead : x.strong].join(' ')}>{c.text} <Show i={i} inline /></p>
                    <p className={[x.txt, x.soft].join(' ')}><strong>Why it matters.</strong> {c.why}</p>
                    <p className={[x.txt, x.soft].join(' ')}><strong>What I’d do.</strong> {c.do}</p>
                    {c.unscored && <p className={[x.txt, x.soft].join(' ')}>{UNSCORED_LINE}</p>}
                    <Where i={i} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}
      {extra}
      <div className={x.oneThing}><span className={x.cap}>{SECTION.next}</span><p>{fb.next}</p></div>
    </div>
  )
}

/** Documentation only (16 Nov): How it reads, after the professor's points. A judgement of the whole note (the nine
 *  PDQI-9 checks), so it's his (Premium); the Breakdown carries each item's verdict. */
function DocReads({ d }: { d: DocReview }) {
  const met = d.quality.filter((q) => q.met).map((q) => q.text.toLowerCase())
  const unmet = d.quality.filter((q) => !q.met).map((q) => q.text.toLowerCase())
  return (
    <section className={x.sec} aria-label="How it reads">
      <h4 className={x.secH}>How it reads</h4>
      {met.length > 0 && <p className={x.reads}><strong>Reads well:</strong> {met.join(', ')}.</p>}
      {unmet.length > 0 && <p className={x.reads}><strong>Not yet:</strong> {unmet.join(', ')}.</p>}
    </section>
  )
}

/** Free plan: the professor's first line, the rest blurred, one way to unlock. The Breakdown stays complete. */
function Locked({ first, how, blur, onUnlock }: { first: string; how: string; blur: string[]; onUnlock: () => void }) {
  return (
    <div className={x.prof}>
      <Badge first={first} />
      <p className={x.voice}>{how}</p>
      <div className={x.blur} aria-hidden="true">{blur.slice(0, 3).map((t) => <p key={t}>{t}</p>)}</div>
      <div className={x.unlock}>
        <p className={x.unlockH}>Hear what your professor has to say about each skill</p>
        <p className={x.sub}>What to change in each skill, why it matters and what to do with your next patient. Your breakdown stays free.</p>
        <Button variant="learn" onClick={onUnlock}>Unlock with Premium</Button>
      </div>
    </div>
  )
}

/** Coached (17 Nov, Samyak: "the right side of the breakdown (that shows the full list of correct answers) is replaced
 *  with the professors feedback… it should still link to their response when they hover over things and i still want
 *  that 1, 2, 3 labels"). One column per skill, in parts: each part has what the learner did, marked like a marked answer
 *  sheet, and beside it the professor's points about that part, written as hints. What the learner didn't do is never
 *  listed, only counted ("2 more this patient needed"). A point sits in the first part it's about; any other part it's
 *  about names it ("What you did well · point 1, in Where she goes"). Pointing at a number, a row or a point lights the
 *  rest of it. 17 Nov (Samyak: "make sure the documentation and history also follows the same layout as the others"):
 *  every skill uses this one layout (CoachedParts); CoachedSkill, CoachedHistory and CoachedDoc only build the parts. */
interface CRow {
  id: string
  /** What the professor's points refer to this row by (a Breakdown text, 'q6', 'item:cc', 'note:dis'). */
  keys: string[]
  text: string
  tone: 'ok' | 'bad' | 'warn' | 'fair'
  word: string
  unsafe?: boolean
  unscored?: boolean
  /** Extra lines under the row (what the learner wrote in the chart). */
  body?: ReactNode
  /** A question and answer from the conversation, shown as a chat message. */
  chat?: { n: number; q: string; a: string }
  /** History: a gap shown inside the conversation, as an empty dashed bubble after the last question (17 Nov). */
  ghost?: { text: string; first: boolean }
}
interface CPart {
  title: string
  sum: ReactNode
  fix: boolean
  /** The left half's heading ("What you chose"). */
  colH: string
  rows: CRow[]
  miss?: { n: number; text: string; keys: string[] }
  none?: string
}

function CoachedParts({ parts: parts0, f: f0, first, free, ask }: { parts: CPart[]; f: ProfSkill | undefined; first: string; voice?: Voice; free: boolean; onUnlock: () => void; ask?: boolean }) {
  const focus = useContext(FocusCtx)
  // Focused: no did-well points (his read says what went well), and the parts with something to change come first.
  const f = focus && f0 ? { ...f0, well: [] } : f0
  const clean0 = (g: CPart) => !g.fix && !(f?.change ?? []).some((c) => [...g.rows.flatMap((r) => r.keys), ...(g.miss?.keys ?? [])].some((k) => c.at.includes(k)))
  const parts = focus ? [...parts0.filter((g) => !clean0(g)), ...parts0.filter(clean0)] : parts0
  const [shown, setShown] = useState<Set<number>>(() => new Set())
  const [hov, setHov] = useState<number | null>(null)
  const [pin, setPin] = useState<number | null>(null)
  // The walkthrough pins the point the professor is talking about, as a click on its number would.
  useWalkPin(setPin)
  const on = hov ?? pin
  const box = useRef<HTMLDivElement>(null)
  // 17 Nov (Samyak: "when i hover on 1, it should take me to 1 in the conversation"): pointing at a point scrolls the
  // conversation box (only the box, never the page) to the first question it's about, if that question is out of view.
  // A short delay, so sweeping the mouse down the notes doesn't make the chat jump at every one.
  useEffect(() => {
    if (on == null) return
    const t = window.setTimeout(() => {
      const chat = box.current?.querySelector<HTMLElement>('ol[aria-label="Your conversation"]')
      const el = chat?.querySelector<HTMLElement>('[data-lit="true"]')
      if (!chat || !el) return
      const top = el.offsetTop, bottom = top + el.offsetHeight
      if (top >= chat.scrollTop && bottom <= chat.scrollTop + chat.clientHeight) return
      chat.scrollTo({ top: Math.max(0, top - 16), behavior: still() ? 'auto' : 'smooth' })
    }, 120)
    return () => window.clearTimeout(t)
  }, [on])
  const W = f?.well.length ?? 0
  const has = (keys: string[], at: string[]) => keys.some((k) => at.includes(k))
  const keysOf = (g: CPart) => [...g.rows.flatMap((r) => r.keys), ...(g.miss?.keys ?? [])]
  const partsOf = (at: string[]) => parts.flatMap((g, gi) => (has(keysOf(g), at) ? [gi] : []))
  // Numbered in page order (down the parts), so the numbers read 1, 2, 3 as you scroll.
  const pts = (f && !free ? numbered(f) : [])
    .map((it, i) => ({ ...it, ch: i < W ? null : f!.change[i - W], home: partsOf(it.at)[0] ?? 0 }))
    .sort((a, b) => a.home - b.home)
  const home = pts.map((it) => it.home)
  useWalkReport(focus ? pts.map((it, i) => ({ n: i + 1, text: it.text, why: it.ch?.why ?? '', do: it.ch?.do ?? '', first: it.ch?.level === 'correction', unscored: !!it.ch?.unscored })) : null, null)
  const lit = (keys: string[]) => on != null && !!pts[on - 1] && has(keys, pts[on - 1].at)
  const numsOf = (keys: string[]) => pts.flatMap((it, i) => (has(keys, it.at) ? [i + 1] : []))
  // 17 Nov: a point about something left out has its own heading ("What I'd ask next time" on History).
  const kindOf = (i: number) => { const ch = pts[i].ch; return ch ? (ch.level === 'correction' ? 'Needs correction' : ch.add ? (ask ? SECTION.ask : SECTION.add) : SECTION.change) : SECTION.well }
  const toneOf = (i: number) => { const ch = pts[i].ch; return ch ? (ch.level === 'correction' ? x.cgK_bad : x.cgK_fix) : x.cgK_ok }
  // Click: pin it, and bring the other end into view (on the phone the halves stack, so it can be a screen away).
  const pick = (n: number, to: 'note' | 'row') => {
    const again = pin === n
    setPin(again ? null : n)
    if (again) return
    // A closed part opens first (see `pinParts`), so wait for it before scrolling.
    window.setTimeout(() => requestAnimationFrame(() => {
      const el = to === 'note' ? box.current?.querySelector(`[data-cpt="${n}"]`) : box.current?.querySelector('[data-lit="true"]:not([data-cpt])')
      const behavior = still() ? 'auto' : 'smooth'
      // In the conversation, scroll the box itself so the question sits near its top, then bring the box into view.
      const chat = el?.closest<HTMLElement>('ol[aria-label="Your conversation"]')
      if (chat && el instanceof HTMLElement) {
        chat.scrollTo({ top: Math.max(0, el.offsetTop - 16), behavior })
        chat.scrollIntoView({ block: 'nearest', behavior })
      } else el?.scrollIntoView({ block: 'nearest', behavior })
    }), 60)
  }
  const Num = ({ n, to }: { n: number; to: 'note' | 'row' }) => (
    <button type="button" className={[x.ref, x.refBtn].join(' ')} aria-label={to === 'note' ? `Point ${n}: show what your professor said` : `Point ${n}: show what it’s about`} aria-pressed={pin === n}
      onMouseEnter={() => setHov(n)} onMouseLeave={() => setHov(null)} onFocus={() => setHov(n)} onBlur={() => setHov(null)} onClick={() => pick(n, to)}>{n}</button>
  )
  const Nums = ({ ns }: { ns: number[] }) => ns.length ? <span className={x.refs}>{ns.map((n) => <Num key={n} n={n} to="note" />)}</span> : null
  const row = (whole: number[]) => (r: CRow) => {
    const l = lit(r.keys)
    const dim = on != null && !l ? x.dim : ''
    const ns = numsOf(r.keys).filter((n) => !whole.includes(n))
    // 17 Nov (Samyak: "they didnt ask these questions and there is nothing to highlight on the left side, but can we show
    // this visually?"): what wasn't asked sits at the end of the conversation as empty dashed bubbles on the learner's
    // side, counted by area, never named. A point about something never asked lights them.
    if (r.ghost) return (
      <li key={r.id} className={[x.cgMsg, x.cgGhostMsg, l ? x.cgMsgOn : '', dim].join(' ')} data-lit={l || undefined}>
        {r.ghost.first && <p className={x.cgGhostSep}><span>What you didn’t ask</span></p>}
        <div className={x.cgMe}>
          <p className={x.cgMeta}>{ns.length > 0 && <Nums ns={ns} />}<span>{r.word || 'Not asked'}</span></p>
          <p className={[x.cgBub, x.cgGhost].join(' ')}>{r.ghost.text}</p>
        </div>
      </li>
    )
    if (r.chat) return (
      // 17 Nov (Samyak: "the use of numbers is very confusing… we are using the number for each conversation as well as
      // for pointing out problems"): the question's number is "Q6" in a quiet line above it; only the professor's points
      // are circled. Light bubbles with dark text, a readable measure (Mobbin: Replit, Basecamp, Meetup).
      <li key={r.id} data-n={r.chat.n} className={[x.cgMsg, l ? x.cgMsgOn : '', dim].join(' ')} data-lit={l || undefined}>
        <div className={x.cgMe}>
          <p className={x.cgMeta}>{ns.length > 0 && <Nums ns={ns} />}<span aria-hidden="true">Q{r.chat.n}</span></p>
          <p className={[x.cgBub, x.cgBubMe].join(' ')}><span className={x.sr}>You, question {r.chat.n}: </span>{r.chat.q}</p>
        </div>
        <div className={x.cgThem}><p className={[x.cgBub, x.cgBubThem].join(' ')}><span className={x.sr}>{first}: </span>{r.chat.a}</p></div>
      </li>
    )
    const good = r.tone === 'ok' || r.tone === 'fair'
    return (
      <li key={r.id} className={[x.it, good ? x.ok : r.tone === 'bad' ? x.bad : x.warn, l ? x.hl : '', dim].join(' ')} data-lit={l || undefined}>
        {/* A tick, a cross, or a dash for partly done / not needed. */}
        <span className={x.itIcon}><Icon name={good ? 'check' : r.tone === 'bad' || r.unsafe ? 'close' : 'M6 12h12'} size={14} stroke={2.5} /></span>
        <span className={x.itBody}><span className={x.itText}>{r.text}</span>{r.tone === 'ok' ? <span className={x.sr}>{r.word}</span> : r.word && <span className={x.word}>{r.word}</span>}
          {r.unsafe && <span className={x.unsafe}><Icon name="alert" size={13} stroke={2.4} />Unsafe</span>}
          {r.unscored && <span className={x.unscoredTag}>{UNSCORED_TAG}</span>}
          {r.body}</span>
        <Nums ns={ns} />
      </li>
    )
  }
  const note = (i: number) => {
    const n = i + 1
    const ch = pts[i].ch
    const me = on === n
    return (
      <li key={n} data-cpt={n} data-lit={me || undefined} className={[x.cgNote, me ? x.cgNoteOn : '', on != null && !me ? x.ptDim : ''].join(' ')}
        onMouseEnter={() => setHov(n)} onMouseLeave={() => setHov(null)}>
        <Num n={n} to="row" />
        <div className={x.itemBody}>
          {ch?.unscored && <p className={[x.cgFrom, x.cgTag].join(' ')}>{UNSCORED_TAG}</p>}
          {focus && ch?.level === 'correction' && <p className={[x.cgFrom, x.cgTag, x.fcFirst].join(' ')}>Start here</p>}
          <p className={x.cgSay}>{pts[i].text}</p>
          {/* Focused: one message, no labels: why it matters, then what I'd do. */}
          {ch && focus && <p className={x.fcBody}>{[ch.why, ch.do, ch.unscored ? FOCUS_UNSCORED : ''].filter(Boolean).join(' ')}</p>}
          {/* 17 Nov (Samyak: "this is a huge wall of text… we dont want to reduce the amount of information"): the point is
              the headline; the reason and the next step are labelled rows, labels in their own narrow column. */}
          {ch && !focus && (
            <dl className={x.cgRows}>
              {ch.why && <><dt>Why</dt><dd className={x.cgWhyD}>{ch.why}</dd></>}
              <dt>Next time</dt><dd className={x.cgDoD}>{ch.do}</dd>
              {ch.unscored && <><dt>Score</dt><dd className={x.cgWhyD}>{UNSCORED_LINE}</dd></>}
            </dl>
          )}
        </div>
      </li>
    )
  }
  // A point that lives in another part: say what kind it is (so a "Right" row's note reads as praise) and where it is.
  const seeAlso = (i: number) => {
    const n = i + 1, me = on === n
    return (
      <li key={'s' + n} className={[x.cgNote, x.cgSeeNote, on != null && !me ? x.ptDim : ''].join(' ')} onMouseEnter={() => setHov(n)} onMouseLeave={() => setHov(null)}>
        <Num n={n} to="note" />
        <div className={x.itemBody}>
          <p className={[x.cgFrom, x.cgTag].join(' ')}>In full under {grpName(parts[home[i]].title)}</p>
          <p className={x.cgWhy}>{pts[i].text}</p>
        </div>
      </li>
    )
  }
  // Consecutive notes of one kind share one heading (17 Nov, Samyak: "do we need to say the same thing again and again").
  const kinds = (items: { i: number; also: boolean }[]) => {
    // One group per kind, in the order the kinds first appear.
    const runs: { i: number; also: boolean }[][] = []
    for (const it of items) {
      const same = runs.find((r) => kindOf(r[0].i) === kindOf(it.i))
      if (same) same.push(it)
      else runs.push([it])
    }
    if (focus) return <ol className={x.cgNotes}>{items.map((it) => (it.also ? seeAlso(it.i) : note(it.i)))}</ol>
    return runs.map((run) => (
      <div key={run[0].i} className={x.cgKGroup}>
        <p className={[x.cgKind, toneOf(run[0].i)].join(' ')}>{kindOf(run[0].i)}</p>
        <ol className={x.cgNotes}>{run.map((it) => (it.also ? seeAlso(it.i) : note(it.i)))}</ol>
      </div>
    ))
  }
  // 17 Nov (Samyak: "all the sub topics inside the epa should have an accordian as well, just the other version we
  // have"): with more than one part, each part opens and closes like Current's Breakdown groups. A part with something
  // to fix or a "What I'd change" note starts open; an all-right part starts closed. Pointing at a point opens the parts
  // it's about after a short rest; clicking a number keeps them open; a part the learner closes stays closed until they
  // point somewhere else.
  const many = parts.length > 1
  const needs = (gi: number) => parts[gi].fix || pts.some((it, i) => home[i] === gi && !!it.ch)
  const [mine, setMine] = useState<Set<number>>(() => new Set(parts.flatMap((_, gi) => (needs(gi) ? [gi] : []))))
  const partsAt = (n: number | null) => (n != null && pts[n - 1] ? [...new Set([pts[n - 1].home, ...partsOf(pts[n - 1].at)])].join('|') : '')
  const pinParts = partsAt(pin)
  useEffect(() => {
    if (!pinParts) return
    setMine((m) => { const ts = pinParts.split('|').map(Number).filter((t) => !m.has(t)); if (!ts.length) return m; const n = new Set(m); ts.forEach((t) => n.add(t)); return n })
  }, [pinParts])
  // 17 Nov bug (Samyak: "when the accordians are closed, and you hover over 1 and the hover over 2, it bugs out"): a
  // part opened by pointing used to close as soon as the pointer moved to another number, so the headings below jumped
  // back up, the number slid out from under the pointer, and it opened and closed in a loop. Now parts opened by
  // pointing stay open while the pointer is anywhere in the skill, and close when it leaves.
  const hovParts = partsAt(hov)
  const [peeked, setPeeked] = useState<Set<number>>(() => new Set())
  useEffect(() => {
    if (!hovParts) return
    const t = window.setTimeout(() => setPeeked((v) => { const ts = hovParts.split('|').map(Number).filter((n) => !v.has(n)); if (!ts.length) return v; const n = new Set(v); ts.forEach((x) => n.add(x)); return n }), 150)
    return () => window.clearTimeout(t)
  }, [hovParts])
  const [shut, setShut] = useState<Set<number>>(() => new Set())
  useEffect(() => { if (hovParts || pin != null) setShut((v) => (v.size ? new Set() : v)) }, [hovParts, pin])
  const isOpen = (gi: number) => !many || (!shut.has(gi) && (mine.has(gi) || peeked.has(gi)))
  const allClosed = many && parts.every((_, gi) => !mine.has(gi))
  const [opened, setOpened] = useState<number | '*' | null>(null)
  const toggle = (gi: number) => {
    const open = isOpen(gi)
    if (!open) setOpened(gi)
    setMine((m) => { const n = new Set(m); if (open) n.delete(gi); else n.add(gi); return n })
    setShut((v) => { const n = new Set(v); if (open) n.add(gi); else n.delete(gi); return n })
    if (open) setPeeked((v) => { if (!v.has(gi)) return v; const n = new Set(v); n.delete(gi); return n })
  }
  const uid = useId()
  return (
    <div ref={box} className={x.cg} onMouseLeave={() => setPeeked((v) => (v.size ? new Set() : v))}>
      {many && (
        <div className={[x.filter, x.cgAllRow].join(' ')}>
          <button type="button" className={x.allBtn} onClick={() => { setOpened(allClosed ? '*' : null); setShut(new Set()); setMine(allClosed ? new Set(parts.map((_, gi) => gi)) : new Set()) }}>{allClosed ? 'Open all' : 'Close all'}</button>
        </div>
      )}
      <div className={many ? x.cgAccs : x.cgOne}>
      {parts.map((g, gi) => {
        const isChat = g.rows.some((r) => r.chat)
        const here = pts.flatMap((_, i) => (home[i] === gi ? [i] : []))
        const also = pts.flatMap((it, i) => (home[i] !== gi && partsOf(it.at).includes(gi) ? [i] : []))
        // A point about every row of a longer list carries its number once, on the list's heading, not on each row.
        const whole = !isChat && g.rows.length > 2 ? pts.flatMap((it, i) => (g.rows.every((r) => has(r.keys, it.at)) ? [i + 1] : [])) : []
        const missLit = !!g.miss && lit(g.miss.keys)
        const missNums = g.miss ? numsOf(g.miss.keys) : []
        const open = isOpen(gi)
        const id = `${uid}-${gi}`
        // Closed, the heading carries the numbers of the notes inside, so the learner can see there's something there.
        const headNums = open ? whole : [...new Set([...whole, ...here.map((i) => i + 1)])].sort((a, b) => a - b)
        const cols = (
            <div className={[x.cgCols, isChat ? x.cgColsChat : ''].join(' ')}>
              <div className={x.cgYou}>
                <p className={x.sr}>{g.colH}</p>
                {!g.rows.length ? <p className={x.none}>{g.none ?? 'Nothing here.'}</p>
                  : isChat ? <ol className={x.cgChat} aria-label="Your conversation" tabIndex={0}>{g.rows.map(row(whole))}</ol>
                  : focus ? (() => {
                    // Focused: what was right, and no point is about, folds into one line; Show lists it.
                    const quiet = (r: CRow) => (r.tone === 'ok' || r.tone === 'fair') && !numsOf(r.keys).length
                    const keep = g.rows.filter((r) => !quiet(r)), folded = g.rows.filter(quiet)
                    const all = shown.has(gi)
                    return <>
                      {keep.length > 0 && <ul className={x.list}>{keep.map(row(whole))}</ul>}
                      {folded.length > 0 && <div className={x.fcRight}>
                        <p className={x.fcRightLine}><span className={x.fcTick}><Icon name="check" size={14} stroke={2.5} /></span>{keep.length ? `${folded.length} more ${folded.length === 1 ? 'was' : 'were'} correct.` : folded.length === 1 ? 'Correct.' : `All ${folded.length} correct.`}<button type="button" className={x.cgMore} aria-expanded={all} onClick={() => setShown((v) => { const n = new Set(v); if (all) n.delete(gi); else n.add(gi); return n })}>{all ? 'Hide' : 'Show'}</button></p>
                        {all && <ul className={[x.list, x.fcRightList].join(' ')}>{folded.map(row(whole))}</ul>}
                      </div>}
                    </>
                  })()
                  : <ul className={x.list}>{g.rows.map(row(whole))}</ul>}
                {g.miss && g.miss.n > 0 && (
                  <p className={[x.it, x.cgMiss, missLit ? x.hl : '', on != null && !missLit ? x.dim : ''].join(' ')} data-lit={missLit || undefined}>
                    <span className={x.itIcon}><span className={x.cgGap} aria-hidden="true" /></span>
                    <span className={x.itBody}><span className={x.itText}>{g.miss.text}</span></span>
                    <Nums ns={missNums} />
                  </p>
                )}
              </div>
              {free ? <div className={x.cgProf}><p className={x.none}><Icon name="lock" size={13} /> {PROFESSOR.name}’s notes are on Premium</p></div>
                : here.length || also.length ? <div className={x.cgProf}><p className={x.cgProfBy}><ProfFace />{PROFESSOR.name}</p>{kinds([...here.map((i) => ({ i, also: false })), ...also.map((i) => ({ i, also: true }))])}</div>
                : null}
            </div>
        )
        if (!many) return (
          <section key={g.title} className={x.cgGrp} aria-label={grpName(g.title)}>
            <header className={x.cgHead}>
              <h4 className={x.cgTitle}>{grpName(g.title)}</h4>
              <span className={[x.cgSum, g.fix ? x.cgSumFix : ''].join(' ')}>{g.sum}</span>
              {whole.length > 0 && <Nums ns={whole} />}
            </header>
            {cols}
          </section>
        )
        const firstClean = focus && clean0(g) && (gi === 0 || !clean0(parts[gi - 1]))
        return (
          <Fragment key={g.title}>
          {firstClean && <p className={x.fcDone}>{gi === 0 ? 'Everything in this skill was correct.' : 'No changes needed'}</p>}
          <section className={[x.acc, x.cgAcc, open ? x.accOpen : ''].join(' ')} aria-label={grpName(g.title)}>
            <h4 className={[x.accH, headNums.length ? x.accHRefs : ''].join(' ')}>
              <button type="button" className={x.accBtn} aria-expanded={open} aria-controls={id} onClick={() => toggle(gi)}>
                <span className={x.accChev}><Icon name="chevron" size={16} stroke={2.25} /></span>
                <span className={x.accTitle}>{grpName(g.title)}</span>
                <span className={[x.accSum, x.cgAccSum, g.fix ? x.accSumFix : ''].join(' ')}>{g.sum}</span>
              </button>
              {headNums.length > 0 && <Nums ns={headNums} />}
            </h4>
            <div id={id} className={[x.accBody, open && (opened === gi || opened === '*') ? x.accFresh : ''].join(' ')} data-open={open}>
              <div className={x.accClip}><div className={x.accPad}>{cols}</div></div>
            </div>
          </section>
          </Fragment>
        )
      })}
      </div>
    </div>
  )
}

/** 17 Nov (Samyak, on the badge above the read: "the way professor is here does not work well, if it was close to the
 *  actual feedback that would be better"): his face sits beside what he says, like a message, with who he is and what
 *  he reviewed in one small line just above it. */
/** 19 Nov (Samyak: "my recommendation with the face"): his face beside what he says, now that he has one (it was a
 *  placeholder icon until the professor was chosen). */
const ProfFace = ({ big }: { big?: boolean }) => (
  <span className={big ? x.cgAvaL : x.cgAva} aria-hidden="true">
    {PROFESSOR_PORTRAIT ? <img src={PROFESSOR_PORTRAIT.head} alt="" /> : <Icon name="user" size={big ? 18 : 12} />}
  </span>
)

/** The Reading tab (19 Nov; distilled the same day, Samyak: "the whole narrative for the debrief is that the professor
 *  is guiding you… saying picked by Professor Bailey is… third person… It can be like my recommendation with the face…
 *  It also looks much different from everything else"). Built like a skill tab: the name, then the professor in first
 *  person with what he'd read under My recommendation.
 *  20 Nov (Samyak): his picks come from trusted sites only, each showing its site, with a way to report a bad one; then
 *  his one line about the rotation's library materials; then Credits (the people who wrote and peer reviewed the case,
 *  three first and et al. for the rest, with a note for educators on the right); References last, folded. */
const FLAG_REASONS = ['The link is broken', 'Not useful for this patient', 'Not a reliable source'] as const
const READ_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()

function PersonCard({ p }: { p: Person }) {
  return (
    <li className={rd.person}>
      <span className={rd.avatar} aria-hidden="true">{initials(p.name)}</span>
      <div className={rd.personBody}>
        <p className={rd.personName}>{p.name}{p.credentials && <span>, {p.credentials}</span>}</p>
        <p className={rd.personOrg}>{p.org}</p>
        <p className={rd.personRole}><Icon name="calendar" size={14} stroke={2} />{p.role} {READ_DATE.format(new Date(p.date + 'T12:00:00'))}</p>
      </div>
    </li>
  )
}

function ReadingTab({ r, first, onLibrary }: { r: ReadingView; first: string; onLibrary?: () => void }) {
  const [open, setOpen] = useState<string[]>([])
  const [allPeople, setAllPeople] = useState(false)
  // A learner's report on a pick: 'ask' while choosing a reason, then the reason. Prototype only (11: Reading, AI picks).
  const [flags, setFlags] = useState<Record<number, string>>({})
  const toggle = (k: string) => setOpen((o) => (o.includes(k) ? o.filter((v) => v !== k) : [...o, k]))
  const uid = useId()
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return u } }
  const refs = [...r.caseRefs, ...r.standardRefs]
  const leads = r.people.filter((p) => p.lead).slice(0, 3)
  const rest = r.people.filter((p) => !leads.includes(p))
  const fold = (k: string, title: string, sum: string, body: ReactNode) => {
    const on = open.includes(k)
    return (
      <section className={[x.acc, x.cgAcc, on ? x.accOpen : ''].join(' ')} aria-label={title}>
        <h4 className={x.accH}>
          <button type="button" className={x.accBtn} aria-expanded={on} aria-controls={uid + k} onClick={() => toggle(k)}>
            <span className={x.accChev}><Icon name="chevron" size={16} stroke={2.25} /></span>
            <span className={x.accTitle}>{title}</span>
            <span className={[x.accSum, rd.sum].join(' ')}>{sum}</span>
          </button>
        </h4>
        <div id={uid + k} className={x.accBody} data-open={on}><div className={x.accClip}><div className={x.accPad}>{body}</div></div></div>
      </section>
    )
  }
  // 20 Nov (Samyak: "There is no information hierarchy in here. I don't know where my eye should be. There's weird white
  // spacing everywhere."): one reading edge. His words, My recommendation and In your library all start on the same
  // line, with the reading numbers hanging in his face's column; Credits and References sit below as a quiet footer.
  return (
    <div className={x.cgWrap}>
      <header className={[x.dHead, rd.head].join(' ')}>
        <div className={x.dHeadL}>
          <h3 className={x.h3}>Reading</h3>
          <div className={x.cgTop}><Says by={`after your visit with ${first}`}>{r.lead}</Says></div>
        </div>
      </header>
      <div className={rd.body}>
        {r.picks.length > 0 && (
          <section className={rd.sec} aria-labelledby={uid + 'rec'}>
            <h4 id={uid + 'rec'} className={rd.secH}>{SECTION.next}</h4>
            <ol className={rd.picks}>
              {r.picks.map((p, i) => {
                const flag = flags[i]
                return (
                  <li key={p.title} className={rd.pick} data-reading-pick={i + 1}>
                    {r.picks.length > 1 && <span className={rd.n} aria-hidden="true">{i + 1}</span>}
                    <p className={rd.title}>{p.url
                      ? <a href={p.url} target="_blank" rel="noreferrer">{p.title.replace(/\S+$/, '')}<span className={rd.nb}>{p.title.match(/\S+$/)?.[0]}<Icon name="link" size={14} stroke={2} className={rd.ext} /></span><span className={rd.sr}> (opens in a new tab)</span></a>
                      : p.title}</p>
                    {(p.source || p.url) && (
                      <p className={rd.source}>
                        {[p.source, p.url && host(p.url)].filter(Boolean).join(' · ')}
                        {p.url && !flag && <> · <button type="button" className={rd.flagAsk} aria-expanded={false} onClick={() => setFlags((f) => ({ ...f, [i]: 'ask' }))}>Report this link</button></>}
                      </p>
                    )}
                    <p className={rd.why}>{p.why}</p>
                    {flag === 'ask' && (
                      <div className={rd.flag} role="group" aria-label={`What’s wrong with ${p.title}?`}>
                        <span className={rd.flagQ}>What’s wrong?</span>
                        {FLAG_REASONS.map((why) => (
                          <button key={why} type="button" className={rd.flagWhy} onClick={() => setFlags((f) => ({ ...f, [i]: why }))}>{why}</button>
                        ))}
                        <button type="button" className={rd.flagAsk} onClick={() => setFlags((f) => { const n = { ...f }; delete n[i]; return n })}>Cancel</button>
                      </div>
                    )}
                    {flag && flag !== 'ask' && <p className={rd.flagDone} role="status"><Icon name="check" size={14} stroke={2.25} />Thanks. We’ll check this link.</p>}
                  </li>
                )
              })}
            </ol>
          </section>
        )}
        {r.library.length > 0 && (
          <section className={[rd.sec, rd.side].join(' ')} aria-labelledby={uid + 'lib'} data-walk="library">
            <h4 id={uid + 'lib'} className={rd.secH}>In your library</h4>
            <p className={rd.libLine}>{r.libraryLine}</p>
            <ul className={rd.lib}>
              {r.library.map((m) => (
                <li key={m.title}>
                  <button type="button" className={rd.libItem} onClick={onLibrary}>
                    <Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} className={rd.libIcon} />
                    <span className={rd.libText}><span className={rd.libTitle}>{m.title}</span><span className={rd.libKind}>{m.kind}</span></span>
                  </button>
                </li>
              ))}
            </ul>
            {onLibrary && <button type="button" className={rd.libAll} onClick={onLibrary}>Open the library<Icon name="arrow" size={15} stroke={2} /></button>}
          </section>
        )}
      </div>
      <footer className={rd.foot}>
        <section className={rd.credits} aria-labelledby={uid + 'cr'}>
          <h4 id={uid + 'cr'} className={rd.secH}>Credits</h4>
          <ul className={rd.people} id={uid + 'people'}>
            {leads.map((p) => <PersonCard key={p.name} p={p} />)}
            {allPeople && rest.map((p) => <PersonCard key={p.name} p={p} />)}
          </ul>
          {rest.length > 0 && (
            <button type="button" className={rd.etAl} aria-expanded={allPeople} aria-controls={uid + 'people'} onClick={() => setAllPeople((v) => !v)}>
              {allPeople ? 'Show fewer' : <>et al.<span className={rd.sr}> Show {rest.length} more people who worked on this patient</span></>}
            </button>
          )}
        </section>
        <aside className={rd.cta} aria-labelledby={uid + 'cta'}>
          <h4 id={uid + 'cta'} className={rd.ctaTitle}>Bring a patient like this one to your learners</h4>
          <p className={rd.ctaBody}>For professors and medical educators. We build each patient with clinicians and peer review it before it goes live. Tell us what you teach and we’ll work out the rest together.</p>
          <a className={rd.ctaLink} href="https://cyberpatient.ca/" target="_blank" rel="noreferrer">Build a patient with us<Icon name="arrow" size={15} stroke={2} /><span className={rd.sr}> (opens in a new tab)</span></a>
        </aside>
      </footer>
      {fold('refs', 'References', `${refs.length} sources`, (
        <ol className={rd.refList}>
          {refs.map((c, i) => (
            <li key={c.label} className={rd.ref}>
              <span className={rd.refN}>{i + 1}</span>
              <span className={rd.refText}>{c.label}</span>
              {c.link && <a className={rd.refLink} href={c.link} target="_blank" rel="noreferrer">{host(c.link)}<Icon name="link" size={12} stroke={2} /><span className={rd.sr}> (opens in a new tab)</span></a>}
            </li>
          ))}
        </ol>
      ))}
    </div>
  )
}

function Says({ by, children }: { by: string; children: ReactNode }) {
  return (
    <div className={x.cgSays} data-walk="read">
      <ProfFace big />
      <div className={x.cgSaysBody}>
        <p className={x.cgSaysBy}><b>{PROFESSOR.name}</b> · {by}</p>
        <p className={x.cgRead}>{children}</p>
      </div>
    </div>
  )
}
/** The Coached skill score (17 Nov, Samyak: "each epa page can also have some animation and delight"): counts up as
 *  the bar fills; at the target the tick turns green with one pulse. */
function HeadScore({ s, target }: { s: number; target: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const now = s * useGrow(0, useSeen(ref))
  return (
    <div className={[x.recScore, s >= target && now >= target ? x.barHit : ''].join(' ')}>
      <span ref={ref} className={x.big}>{Math.round(now)}%</span>
      <Bar score={now} target={target} />
      <span className={x.cap}>{s >= target ? 'At the target' : `Target ${target}%`}</span>
    </div>
  )
}

/** Coached Whole visit (17 Nov, Samyak: "i think this whole thing can be made better and integrated more, can you
 *  distill clarify and polish this page so that the summarised feedback is integrated more into the design"). Before,
 *  the scores sat on the left and the professor's line for each skill in a card on the right, tied by numbers 1 to 6.
 *  Now it's one column: the head is the case, then the professor (badge, his read, his rule for the next patient) with
 *  the radar beside it, like the score beside a skill's head. Then one list, in the order he tells it: each skill's
 *  score and his line about it on the same row; the row opens the skill. No numbers, no "Show in breakdown". */
// 19 Nov (Samyak: "the empty space on the right… add some information hierarchy… where my eyes should go"): the head is
// his read and his recommendation, side by side across the width; the competency map moved down beside the six-skill
// table (CoachedVisit), the two views of the same scores, as on 16 Nov.
function VisitLead({ v, first }: { v: ProfVisit; first: string }) {
  // Focused (the walkthrough is on): the professor's card, his portrait beside his read, the competency map beside
  // both, and the walkthrough as the first choice along the foot (ProfWalk.tsx ProfPanel, 18 Nov).
  if (useContext(WalkCtx)) return (
    <div className={x.cgTop}>
      <ProfPanel by={`reviewed your visit with ${first}`}>
        <div className={x.fcPair}>
          <p className={x.fcLead} data-walk="read">{v.opening}</p>
          <dl className={x.fcReco} data-walk="next">
            <dt>{SECTION.next}</dt>
            <dd>{v.oneThing}</dd>
          </dl>
        </div>
      </ProfPanel>
    </div>
  )
  return (
    <div className={x.cgTop}>
      <Says by={`reviewed your visit with ${first}`}>{v.opening}</Says>
      <dl className={x.cgNextRow} data-walk="next">
        <dt>{SECTION.next}</dt>
        <dd>{v.oneThing}</dd>
      </dl>
    </div>
  )
}
function CoachedVisit(p: { v: ProfVisit; six: SkillKey[]; keys: SkillKey[]; scoreOf: (k: SkillKey) => number | null; fixOf: (k: SkillKey) => number; target: number; overall: number; hover: SkillKey | null; onHover: (k: SkillKey | null) => void; onSel: (k: SkillKey) => void; map?: ReactNode }) {
  const focus = useContext(FocusCtx)
  // His order when he tells one story through the visit; the rest (or every skill, for 'gaps') in the usual order.
  const told = p.v.chain.map((c) => c.skill).filter((k) => p.keys.includes(k))
  const order = [...told, ...p.keys.filter((k) => !told.includes(k))]
  const lineOf = (k: SkillKey) => p.v.chain.find((c) => c.skill === k)?.text
  const tested = p.six.filter((k) => p.scoreOf(k) != null)
  return (
    <div className={x.cg}>
      <section className={x.wvSkills} aria-labelledby="wv-skills-h" data-walk="skills">
        <header className={x.wvSkillsHead}>
          {/* 19 Nov (Samyak: "what does this sentence mean?… if it's a heading for the scoring, like it needs to be consistent
              for everyone"): one heading for every patient (was "How one gap carried through the visit" when his feedback
              told one story), and the score line spelled out. */}
          <h4 id="wv-skills-h" className={x.cgTitle}>Skill by skill</h4>
          <span className={x.cgSum}>Overall <b><GrowNum to={p.overall} i={p.six.length - 1} />%</b>: the average of your {tested.length === p.six.length ? 'six skill scores' : `${tested.length} scored skills`} · Target: {p.target}% in every skill</span>
        </header>
        <div className={p.map ? x.wvBand : undefined} data-walk={p.map ? 'map' : undefined}>
        {p.map && <figure className={x.wvBandMap}>{p.map}</figure>}
        <ol className={x.wvList}>
          {order.map((k, row) => {
            const s = p.scoreOf(k)
            const line = lineOf(k)
            const on = p.hover === k
            const fix = s == null ? null : p.fixOf(k)
            return (
              <li key={k} data-walk-skill={k} className={[x.ovRow, x.wvRow, on ? x.wvRowOn : '', p.hover && !on ? x.wvRowDim : ''].join(' ')} style={{ ['--row' as string]: row }}>
                <button type="button" className={x.wvBtn} onClick={() => p.onSel(k)} onMouseEnter={() => p.onHover(k)} onMouseLeave={() => p.onHover(null)} onFocus={() => p.onHover(k)} onBlur={() => p.onHover(null)}>
                  <span className={x.wvSkill}>
                    <span className={x.wvName}>{NAME[k]}</span>
                    <span className={x.wvScore}>{s == null ? <span className={x.muted}>Not tested</span> : <GrowScore s={s} target={p.target} i={p.six.indexOf(k)} />}</span>
                  </span>
                  <span className={x.wvLine}>{line ?? <span className={x.muted}>Nothing more to add here.</span>}</span>
                  <span className={x.wvFix}>{fix == null ? '' : fix === 0 ? (focus ? 'All good' : 'Nothing to fix') : focus ? `${fix} to work on` : `${fix} to fix`}<Icon name="chevron" size={16} stroke={2.25} /></span>
                </button>
              </li>
            )
          })}
        </ol>
        </div>
      </section>
      <HowMade inline />
    </div>
  )
}

/** The top of a Coached skill, under its name: who is speaking, his read, and his one rule for the next patient. On
 *  Free, the read and the Unlock card. It fills the width beside the score; no measure cap (Samyak, 17 Nov: "the
 *  paragraph is divided into new lines even when there is space on the right side").
 *  17 Nov (Samyak: "we need to make sure that the feedback looks like its coming from the professor, we never mention
 *  the professor outside of the whole visit section"): the Whole visit badge ("Your professor") sits above the read,
 *  naming what he reviewed. And ("can we add the for your next patient in the top section instead of having it in the
 *  bottom where people might miss it?"): his rule for the next patient is the last row here, not a section at the end. */
function CoachedLead({ k, f, first, free, onUnlock }: { k: SkillKey; f: ProfSkill; first: string; voice?: Voice; free: boolean; onUnlock: () => void }) {
  // 17 Nov: no trust line, no byline caption, no Listen (Samyak: "i dont think we need either, just remove them"; "for
  // now just remove the speaker function").
  useWalkReport(null, { read: f.read, next: free ? undefined : f.next })
  return (
    <div className={x.cgTop}>
      <Says by={`reviewed your ${NAME[k].toLowerCase()} with ${first}`}>{f.read}</Says>
      {!free && f.next && (
        <dl className={x.cgNextRow} data-walk="next">
          <dt>{SECTION.next}</dt>
          <dd>{f.next}</dd>
        </dl>
      )}
      {free && (
        <div className={[x.unlock, x.cgUnlock].join(' ')}>
          <p className={x.unlockH}>{PROFESSOR.name}’s notes on each part are on Premium</p>
          <p className={x.sub}>What to change, why it matters, and where to look next time. What you did, marked right or not, stays free.</p>
          <Button variant="learn" onClick={onUnlock}>Unlock with Premium</Button>
        </div>
      )}
    </div>
  )
}

const more = (n: number, extra = '') => `${n === 1 ? '1 more' : `${n} more`} this patient needed${extra}`
// 25 Nov (Samyak: "To add just sounds weird… a different way to say that you didn't do this, you should have done this. Or
// you need to do this the next time"): Focused says "Do next time" on the row and "to do next time" in the counts.
const moreF = (n: number, extra = '') => `${n === 1 ? '1 more' : `${n} more`} to do next time${extra}`

/** A scored skill: the Breakdown's parts. A part the learner chose nothing in would name the answer in its title
 *  ("Rectal examination"), so those parts fold into one, "Parts you didn’t do", that only counts what was needed. */
// 19 Nov (Samyak, "for history taking, physical exam, and medication, we need to tell them what the exact correct
// answer is"; then "Yes, show them"): on Physical exam and Treatment (`named`) what the learner missed is listed by name,
// as rows marked Missed (Focused: Do next time), instead of a count. Decision making and Management keep the count.
function CoachedSkill(p: { c: BComp; named?: boolean; f: ProfSkill | undefined; first: string; voice?: Voice; free: boolean; onUnlock: () => void }) {
  const focus = useContext(FocusCtx)
  const shows = (g: BGroup) => { const l = listsOf(g); return l.yours.length > 0 || (!!p.named && l.key.some((q) => !q.ok && !q.swap)) }
  const filled = p.c.groups.filter(shows)
  const empty = p.c.groups.filter((g) => !shows(g) && listsOf(g).key.length > 0)
  const gs: (BGroup & { folded?: number })[] = empty.length ? [...filled, { title: 'Parts you didn’t do', items: empty.flatMap((g) => g.items), folded: empty.length }] : filled
  const parts: CPart[] = gs.map((g) => {
    const l = listsOf(g)
    // A swapped differential place is shown on the wrong pick, not counted again as a miss.
    const miss = l.key.filter((q) => !q.ok && !q.swap)
    // A row can stand for several unnamed answer-key items (BItem.count, "24 more tests").
    const missN = miss.reduce((n, q) => n + (g.items.find((i) => i.text === q.text)?.count ?? 1), 0)
    const right = l.yours.filter((q) => q.ok && !q.fair).length
    const fairN = l.yours.filter((q) => q.fair).length
    const wrong = l.yours.filter((q) => !q.ok).length
    const missRows: CRow[] = p.named ? miss.map((q) => ({
      id: 'miss:' + q.id, keys: [q.text, rowRef(g.title, q.text)], text: q.text, tone: q.unsafe ? 'bad' : 'warn',
      word: focus ? 'Do next time' : 'Missed', unsafe: q.unsafe,
    })) : []
    return {
      title: g.title,
      colH: 'What you chose',
      // Focused: the summary counts what to work on; a part with none says it was right.
      sum: focus ? ([wrong ? `${wrong} to change` : '', missN ? `${missN} to do next time` : ''].filter(Boolean).join(' · ') || (right + fairN ? 'All right' : 'Nothing here'))
        : [right ? `${right} right` : '', fairN ? `${fairN} ${fairN === 1 ? 'makes' : 'make'} sense` : '', wrong ? `${wrong} not right` : '', missN ? `${missN} missing` : ''].filter(Boolean).join(' · ') || 'Nothing here',
      fix: wrong > 0 || missN > 0,
      none: 'Nothing chosen here.',
      rows: l.yours.map((q) => ({
        id: q.id, keys: [q.text, rowRef(g.title, q.text)], text: q.text,
        tone: q.fair ? 'fair' : q.ok ? 'ok' : q.tone === 'wrong' ? 'bad' : 'warn',
        word: q.ok ? (q.word ?? 'Right') : q.tone === 'wrong' ? (focus ? (q.swap ? 'To change · its place can go to one that fits' : 'To change') : q.swap ? 'Not right · in place of one that fits' : 'Not right') : 'Not needed',
        unsafe: q.unsafe, unscored: q.unscored,
      }) satisfies CRow as CRow).concat(missRows),
      miss: p.named ? undefined : { n: missN, text: (focus ? moreF : more)(missN, g.folded && g.folded > 1 ? `, across ${g.folded} parts` : ''), keys: miss.map((q) => q.text) },
    }
  })
  return <CoachedParts parts={parts} f={p.f} first={p.first} voice={p.voice} free={p.free} onUnlock={p.onUnlock} />
}

/** History taking: the recorded conversation, then a count of what wasn't found out. The professor's points cite
 *  question numbers; a point about something never asked sits on that count. No checklist (Samyak, 12 Nov). */
function CoachedHistory(p: { r: HistoryReview; his: string; first: string; voice?: Voice; free: boolean; onUnlock: () => void }) {
  const { r } = p
  // A point about something never asked points at its own area's "Not asked" line (17 Nov, Samyak: "Yes, link them");
  // one with no `areas` still points at all of them.
  const keysOf = (at: number[], areas?: string[]) => (at.length ? at.map((n) => 'q' + n) : areas?.length ? areas.map((a) => 'hx:miss:' + a) : ['hx:miss'])
  const f: ProfSkill = { ...r.coach, well: r.coach.well.map((w) => ({ ...w, at: keysOf(w.at) })), change: r.coach.change.map((c) => ({ ...c, at: keysOf(c.at, c.areas) })) }
  // 17 Nov (Samyak: "do we need both now that the feedback is merged?"): one part. The area list only repeated what his
  // notes say; what it hinted (where the gaps are) is in the summary, as counts per area, never the items. Then ("what
  // does this mean?"; "found out is still not the best way"): one plain sentence, in Samyak's words, "You covered 9 of
  // the 13 key points of her history."
  const notGot = r.key.filter((k) => k.got !== 'got')
  const about = (a: string) => a.replace(/^The /, '').toLowerCase()
  const covered = r.key.length - notGot.length
  // The Not asked bubbles in the order of the points that name them (17 Nov, Samyak: "why is 5 before 3?"); an area
  // no point names goes last.
  const pts = numbered(f)
  const rank = (a: string) => { const i = pts.findIndex((it) => it.at.includes('hx:miss:' + a) || it.at.includes('hx:miss')); return i < 0 ? Infinity : i }
  const gapAreas = [...new Set(notGot.map((k) => k.area))].sort((x, y) => rank(x) - rank(y))
  const byArea = gapAreas.map((a) => `${notGot.filter((k) => k.area === a).length} about ${p.his} ${about(a)}`)
  const parts: CPart[] = [
    {
      title: 'Your conversation',
      colH: `What you asked · ${r.turns.length} questions`,
      sum: <>You asked <b>{r.turns.length} questions</b> and covered <b>{covered} of the {r.key.length}</b> key points of {p.his} history.{notGot.length > 0 && <> Still missing: {byArea.map((a, i) => <span key={a}>{i === 0 ? '' : i === byArea.length - 1 ? ' and ' : ', '}<b>{a.split(' ')[0]}</b>{a.slice(a.indexOf(' '))}</span>)}.</>}</>,
      fix: false,
      rows: [
        ...r.turns.map((t) => ({ id: 'q' + t.n, keys: ['q' + t.n], text: t.q, tone: 'ok', word: '', chat: { n: t.n, q: t.q, a: t.a } }) satisfies CRow),
        // 19 Nov (Samyak: "we tell them what to ask"): one bubble per key point not found out, named, grouped by area.
        ...gapAreas.flatMap((a) => notGot.filter((k) => k.area === a)).map((k, i) => ({ id: 'gap:' + k.text, keys: ['hx:miss', 'hx:miss:' + k.area], text: k.text, tone: 'warn', word: k.got === 'missed' ? 'Not asked' : 'No clear answer', ghost: { first: i === 0, text: k.text } }) satisfies CRow),
      ],
    },
  ]
  return <CoachedParts parts={parts} f={f} first={p.first} voice={p.voice} free={p.free} onUnlock={p.onUnlock} ask />
}

/** One field of the learner's chart. Long ones show four lines, with Show all. */
function Wrote({ name, text }: { name?: string; text: string }) {
  const [all, setAll] = useState(false)
  const long = text.length > 320
  return (
    <span className={x.cgWroteLine}>
      {name && <span className={x.cgWroteH}>{name}</span>}
      <span className={long && !all ? x.cgClamp : undefined}>{text}</span>
      {long && <button type="button" className={x.cgMore} aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show less' : 'Show all'}</button>}
    </span>
  )
}

/** Documentation: each chart item as a row with what the learner wrote under it, in three parts (the story, the
 *  reasons, the discharge note), then How it reads. No model answer (Samyak: "for documentation, you dont need to
 *  provide the gold standard on the right"). */
function CoachedDoc(p: { d: DocReview; f: ProfSkill | undefined; first: string; voice?: Voice; free: boolean; onUnlock: () => void }) {
  const { d } = p
  const focus = useContext(FocusCtx)
  // 17 Nov (Samyak, on "Background that bears on the complaint" under History Taking: "i dont understand why this is a
  // separate tab in here"): the rows are the chart's own boxes, named as the chart names them (Chief Complaint,
  // Summary, Hypotheses; Physical Exam's Summary and Emergent Care Rationale; Rationale…), each with what the learner wrote in it. The 10 items are still what's
  // scored; a box takes the verdict of the weakest item that reads it (the Summary is read by two), and a point about
  // an item lights every box it reads. Before, the rows were the items, so the Summary showed under two of them.
  const worse: Record<string, number> = { missing: 0, partly: 1, met: 2 }
  const boxRow = (fl: DocReview['fields'][number]): CRow | null => {
    const its = d.items.filter((it) => it.fields.includes(fl.k))
    if (!its.length) return null
    const worst = [...its].sort((a, b) => worse[a.status] - worse[b.status])[0]
    const empty = !fl.yours.trim()
    return {
      id: fl.k, keys: ['note:' + fl.k, ...its.map((it) => 'item:' + it.id)], text: fl.name,
      tone: fl.flag || empty || worst.status === 'missing' ? 'bad' : worst.status === 'partly' ? 'warn' : 'ok',
      word: [empty ? 'Not written' : statusWord(worst, d.fields), fl.flag ? 'Written, not done' : ''].filter(Boolean).join(' · '),
      body: !empty || fl.flag ? (
        <span className={x.cgWrote}>
          {!empty && <Wrote text={fl.yours} />}
          {fl.flag && <span className={x.flag}><Icon name="info" size={15} /><span><strong>Written, not done.</strong> {fl.flag}</span></span>}
        </span>
      ) : undefined,
    }
  }
  // 17 Nov (Samyak: "if this is partly done, why does this not have a feedback?", then "if its a feedback, add it on the
  // professor's side"): he raises three points at most, so an item that isn't done well and that none of his points is
  // about gets a note of its own on his side, under What I'd add next time, with the fixed line for that item.
  const keysOf = (it: DocReview['items'][number]) => ['item:' + it.id, ...it.fields.map((k) => 'note:' + k)]
  // An empty chart has his one point about that; a note on every part would only repeat it.
  const blank = d.fields.every((fl) => !fl.yours.trim())
  const extra = p.f && !blank ? d.items.filter((it) => it.status !== 'met' && ITEM_HOW[it.id]
    && ![...p.f!.well, ...p.f!.change].some((pt) => pt.at.some((a) => keysOf(it).includes(a))))
    .map((it) => ({ add: true, at: ['item:' + it.id], why: '', do: ITEM_HOW[it.id],
      text: (focus ? FOCUS_ITEM_GAP : ITEM_GAP)[it.id]?.[it.status === 'partly' ? 0 : 1] ?? 'Part of what belongs here is missing.' })) : []
  const f = p.f && extra.length ? { ...p.f, change: [...p.f.change, ...extra] } : p.f
  const sumOf = (rows: CRow[]) => {
    const n = (t: CRow['tone']) => rows.filter((r) => r.tone === t).length
    if (focus) return [n('warn') ? `${n('warn')} to finish` : '', n('bad') ? `${n('bad')} to write next time` : ''].filter(Boolean).join(' · ') || 'All done well'
    return [n('ok') ? `${n('ok')} done well` : '', n('warn') ? `${n('warn')} partly done` : '', n('bad') ? `${n('bad')} to fix` : ''].filter(Boolean).join(' · ')
  }
  // 17 Nov (Samyak: "i want the documentation to be divided by the tabs"): one part per patient chart tab, in the
  // chart's own order and with its own names, so each part is where the learner wrote it. An item that reads fields on
  // two tabs (treatment: Decisions and Progress Notes) shows on both, under a name for that tab's half.
  const rank = (t: string) => { const i = CHART_TABS.indexOf(t); return i < 0 ? CHART_TABS.length : i }
  const tabs = [...new Set(d.fields.map((fl) => fl.tab))].sort((a, b) => rank(a) - rank(b))
  const parts = tabs.map((tab): CPart | null => {
    const rows = d.fields.filter((fl) => fl.tab === tab).map(boxRow).filter((r): r is CRow => !!r)
    return rows.length ? { title: tab, colH: 'What you wrote', rows, sum: sumOf(rows), fix: rows.some((r) => r.tone !== 'ok') } : null
  }).filter((g): g is CPart => !!g)
  return (
    <div className={x.cg}>
      <CoachedParts parts={parts} f={f} first={p.first} voice={p.voice} free={p.free} onUnlock={p.onUnlock} />
      <ChartReads d={d} />
    </div>
  )
}

/** 17 Nov (Samyak: "how it reads is not a section inside the patient chart so the way we show it inside the accordian
 *  can cause confusion. and its too long vertically and the right side is empty"): How it reads is a judgement of the
 *  whole chart, so it sits apart from the chart's parts, after them, in its own panel. What to work on (each check
 *  that's Not yet, with how to meet it, one line each) beside what already reads well. */
function ChartReads({ d }: { d: DocReview }) {
  const empty = d.fields.every((fl) => !fl.yours.trim())
  const todo = d.quality.filter((q) => !q.met)
  const good = d.quality.filter((q) => q.met)
  return (
    <section className={x.rd} aria-labelledby="rd-h">
      <header className={x.rdHead}>
        <h4 id="rd-h" className={x.cgTitle}>How your chart reads as a whole</h4>
        <span className={[x.cgSum, !empty && todo.length ? x.cgSumFix : ''].join(' ')}>{empty ? 'Nothing written' : `${good.length} of ${d.quality.length} checks met`}</span>
      </header>
      {empty ? <p className={x.rdNone}>Nothing written yet, so there’s nothing to read.</p> : (
        <div className={x.rdCols}>
          {todo.length > 0 && (
            <div>
              <p className={x.rdH}>To work on</p>
              <ul className={x.rdTodo}>
                {todo.map((q) => (
                  <li key={q.text}><b>{q.text}</b><span>{QUALITY_HOW[q.text]}</span></li>
                ))}
              </ul>
            </div>
          )}
          {good.length > 0 && (
            <div>
              <p className={x.rdH}>Reads well</p>
              <ul className={x.rdGood}>
                {good.map((q) => <li key={q.text}><Icon name="check" size={14} stroke={2.25} />{q.text}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
