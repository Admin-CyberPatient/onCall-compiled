// The charge nurse: one line in every page header about that page, and Ask the nurse for a full-height conversation
// panel, first-time tips and Show me around. (9 Nov: moved up next to the greeting; no action buttons, no speaker on the line.)
// Changed 9 Nov 2026 (team showcase): she no longer sits in the bottom-right corner, where learners read her as a
// chatbot to ignore. She leads with the next step and talks in full sentences; text always, voice if the learner wants it.
// Platform help, the learner's plan and patient routing only. Never diagnoses. Calm, brief, no exclamation marks.
import { TalkingGrace, type Lip } from '../components/TalkingGrace'
import { NURSE } from '../data/nurseLook'
import { exitMs } from '../components/motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useApp, useView } from '../state/app'
import { Icon, Portrait } from '../components/basics'
import { COMPETENCIES, PATIENTS, honorific, nextPatient, pronoun, phaseState, rotation, rotationScores, targetFor, whoToSeeAgain, ROTATIONS } from '../data/catalog'
import { DEFAULT_TOUR, OUT_OF_SCOPE, tourFor } from '../data/content'
import { canSpeak, pauseSpeaking, readGraceVoice, resumeSpeaking, saveGraceVoice, speak, stopSpeaking } from '../components/speech'
import type { Learner, Patient } from '../types'
import n from './nurse.module.css'

// First-visit tips and Show me around stops are content now: data/content.ts DEFAULT_TOUR, edited in Admin → Show me around (10 Nov).

const SUGGEST: Record<string, string[]> = {
  home: ['What should I do next?', 'How do certificates work?', 'Show me around'],
  rotations: ['Which phase am I in?', 'Which skill should I work on?', 'Can I switch rotation?'],
  oncall: ['How do shifts work?', 'Who should I see next?', 'Show me around'],
  progress: ['Which skill should I work on?', 'How do certificates work?', 'Show me around'],
  portfolio: ['How do certificates work?', 'Who can see my e-portfolio?', 'Show me around'],
  patient: ['What happens when I start?', 'Can I stop halfway?', 'Show me around'],
  debrief: ['What should I do next?', 'Who should I see again?', 'What’s the diagnosis?'],
}
const SUGGEST_DEFAULT = ['What should I do next?', 'Can I stop halfway?', 'How do certificates work?']

/** The nurse's handover for a patient: what we know on arrival, nothing more. */
export function handoverFor(p: Patient): string {
  const pr = pronoun(p)
  const he = pr === 'him' ? 'He' : pr === 'her' ? 'She' : 'They'
  return p.role === 'pool'
    ? `${honorific(p)}, ${p.age}, in ${p.setting}. ${he}${he === 'They' ? '’re' : '’s'} stable for now and waiting to be seen.`
    : `${honorific(p)}, ${p.age}, ${p.inpatient ? 'has been admitted' : 'is in clinic'} with ${(p.presentation ?? 'symptoms').toLowerCase()}. Stable on arrival.`
}

/** What the nurse says about the page you're on (Samyak, 9 Nov: talk about the page, don't repeat its buttons or nag about paused patients). */
export function nurseLine(page: string, l: Learner, oncallMode: boolean, id?: string): string {
  if (page === 'patient' && id && PATIENTS[id]) return 'Handover: ' + handoverFor(PATIENTS[id])
  if (page === 'oncall' || oncallMode) {
    if (l.plan === 'free' || !l.certificates.length) {
      return 'On a shift I send you whoever comes in, with no help and no replays. I can put you on call once you have your first certificate.'
    }
    const waiting = l.shift.patients.filter((s) => s.seen == null && !s.swapped).length
    if (!waiting) return 'That’s everyone I had for you this week. Their debriefs are in your visit history.'
    return 'Look for whoever could get worse fastest. That’s who I’d see first.'
  }
  const r = rotation(l.current)
  switch (page) {
    case 'home': {
      if (!Object.keys(l.attempts).length && !l.paused) return `Welcome, ${l.name}. I’m ${NURSE.name}, your charge nurse. Your first patient’s ready when you are.`
      if (l.backAfterBreak) return 'Good to see you again. Everything’s where you left it.'
      const left = Math.max(0, l.goal - l.weekVisits)
      return `${l.weekVisits} of ${l.goal} visits this week.` + (left ? ` ${left === 1 ? 'One' : left} more and you’ve met your goal.` : ' Goal met. Anything more is extra practice.')
    }
    case 'rotations': return `Six patients in ${r.name}: your baseline, then one Guided, two Supervised and two Independent. I count your best visit with each.`
    case 'debrief': return 'Your professor’s notes on this visit. Ask them about any mistake, right under it.'
    case 'progress': return 'Your scores are here. Click a skill and I’ll tell you who to see again.'
    case 'portfolio': return 'Your whole account: certificates, totals and every visit. Your e-portfolio is private until you make it public.'
    case 'library': return 'Extra reading and videos from CyberPatient’s teaching library. Nothing here is required.'
    case 'account': return 'Your goal, voices and account. Changes save as you go.'
    case 'plans': return 'Free covers the Baseline and Guided patients in every rotation. Premium adds the rest, certificates and shifts.'
    case 'eportfolio': return 'This is what people see when you share your e-portfolio.'
  }
  return 'Not sure who to see or where something is? Ask me.'
}

/** A tour stop counts only if its element is on screen (the sidebar card is hidden on phones). */
/** The place's element that is showing. A place can be in the page twice (a menu item is in the side menu and in the
 *  phone's bar), so it's the first one with a box. */
const tourEl = (target: string) => [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)].find((el) => el.getClientRects().length) ?? null
/** 1 Dec (Samyak: "when you're talking about guided, highlight the guided pips as well as the patients"): a place can
 *  also be a group of pieces (`data-tour-group`), lit as one box round them all: a phase's pips and its two patients.
 *  A piece much narrower than the widest is left out, so on a phone (pips in one row, phases stacked) the box doesn't
 *  stretch over the phases in between. */
const tourEls = (target: string): HTMLElement[] => {
  const one = tourEl(target)
  if (one) return [one]
  const all = [...document.querySelectorAll<HTMLElement>(`[data-tour-group="${target}"]`)].filter((el) => el.getClientRects().length)
  const wide = Math.max(0, ...all.map((el) => el.offsetWidth))
  return all.filter((el) => el.offsetWidth >= wide * 0.6)
}
const unionRect = (els: HTMLElement[]) => {
  const rs = els.map((el) => el.getBoundingClientRect())
  const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top))
  return new DOMRect(l, t, Math.max(...rs.map((r) => r.right)) - l, Math.max(...rs.map((r) => r.bottom)) - t)
}
const onScreen = (target: string) => tourEls(target).length > 0
/** The page's stops that are on screen. Never empty (12 Nov, Samyak: "every single page needs it"): a page or tab whose
 *  stops are all off screen still gets one stop, at the nurse, so Show me around always does something. */
const visibleStops = (page: string) => {
  const pick = (stops: { target: string; text: string; click?: boolean }[]) => stops.filter((s) => s.text.trim() && onScreen(s.target))
  // The Admin's stops in its order, then any of today's stops at places the Admin's saved setup never mentions (places
  // added after it was saved, like the way to shifts before the first certificate), then, if still nothing is on screen, the nurse.
  const saved = tourFor(page).stops, have = new Set(saved.map((x) => x.target))
  const on = pick([...saved, ...(DEFAULT_TOUR[page]?.stops ?? []).filter((x) => !have.has(x.target))])
  return on.length ? on : [{ target: 'nurse', text: 'This is me. Not sure who to see or where something is? Just ask.' }]
}

type Action = { label: string; run: () => void }
/** `patient`: show that patient as a small card with an Open button. `follow`: questions to offer next. */
type Msg = {
  from: 'nurse' | 'me'; text: string; action?: Action; patient?: string; follow?: string[]
  /** A plain "Checking your visits…" line before the answer. */ checking?: boolean
  /** Buttons to answer her with (a clarifying choice, or what she can help with). */ choices?: string[]; choicesLabel?: string
  /** Reverses what she just changed. */ undo?: () => void
  /** "How I know this": where the answer came from. */ source?: string
}

/** What the nurse says and offers on this page. Shared by her card, her phone strip and the panel. */
function useNurse(page: string, oncallMode: boolean) {
  const { learner: l, view, setView, route } = useApp()
  const [chat, setChat] = useView<boolean>('chat', false)
  // 12 Nov: the panel slides back out before it closes (Samyak: "they just don't immediately open").
  // Shared view state, so the bar's face and the panel itself both start the same exit.
  const [leaving, setLeaving] = useView<boolean>('chatLeaving', false)
  const closeChat = () => {
    const ms = exitMs()
    if (!ms) { setChat(false); return }
    setLeaving(true)
    setTimeout(() => { setChat(false); setLeaving(false) }, ms)
  }
  const [tour] = useView<number | null>('tour', null)
  const tipsSeen = (view.tipsSeen as Record<string, boolean>) ?? {}
  // 20 Nov: back on Home after the very first patient, she offers to show what changed (the map now has a shape).
  const seenOne = Object.values(l.attempts).filter((a) => a?.length).length === 1
  const tipKey = page === 'home' && seenOne ? 'home-return' : page
  const tipText = tipKey === 'home-return' ? 'That’s your first patient done, and your map has its first shape. Want a quick look at what changed?' : tourFor(page).tip
  const showTip = !l.tipsQuiet && !tipsSeen[tipKey] && !!tipText.trim() && tour == null && !view.modal && !l.firstVisit
  const line = nurseLine(page, l, oncallMode, route.id)
  const stops = visibleStops(page)

  const markTip = () => setView({ tipsSeen: { ...tipsSeen, [page]: true, [tipKey]: true } })
  const startTour = () => { markTip(); setView({ chat: false, tour: 0 }) }
  const openChat = () => { markTip(); if (chat) closeChat(); else setChat(true) }
  return { l, line, showTip, tipKey, tipText, stops, markTip, startTour, chat, setChat, openChat, leaving, closeChat }
}

/** Speaker button that reads one line aloud. */
function Listen({ text, label = 'Listen' }: { text: string; label?: string }) {
  const [on, setOn] = useState(false)
  useEffect(() => () => { if (on) stopSpeaking() }, [on])
  if (!canSpeak()) return null
  return (
    <button type="button" className={[n.listen, on ? n.listenOn : ''].join(' ')} aria-label={on ? 'Stop reading aloud' : `${label}: hear the nurse read this`}
      onClick={() => { if (on) { stopSpeaking(); setOn(false) } else { setOn(true); speak(text, 'Female', () => setOn(false)) } }}>
      <Icon name={on ? 'stop' : 'speaker'} size={16} />
    </button>
  )
}

/** What the reply box suggests asking, per page (10 Nov research: page-aware prompts, Base44). Short enough for a phone. */
const PLACEHOLDER: Record<string, string> = {
  home: 'Ask me what to do next',
  rotations: 'Ask about this rotation',
  oncall: 'Ask about your shift',
  progress: 'Ask about your scores',
  portfolio: 'Ask about your certificates',
  patient: 'Ask about this patient',
  debrief: 'Ask what to do next',
  library: 'Ask about a reading',
  account: 'Ask about your settings',
  plans: 'Ask about the plans',
}

/** The nurse in the page header, under the title, as a conversation you can join (10 Nov, Samyak: the ask box "is still
 *  not impactful enough and is confusing where it is"). Her line is a speech bubble from her face; right under it is a
 *  reply box with a labelled Ask button. Reads as talking to her, not as a search field. Typing and Ask opens her panel
 *  with the answer. 10 Nov, Samyak: "too much space at the top": one row on desktop (bubble, then the box beside it),
 *  no quick replies in the header (what she'd bring up now opens her panel).
 *  10 Nov, Samyak: "much more condensed, with animation: just her image, and clicked it turns into a text box with a mic":
 *  her face alone, centred at the top; clicking it widens into an ask pill (box, mic, Ask). Her page line is the face's
 *  tooltip and the first line of her panel; first-visit tips still show as a bubble beside her face.
 *  10 Nov, Samyak: "she is very invisible; if you don't know what she is you wouldn't know what you can do with her":
 *  her face always carries "Ask me anything", and on the first page of a visit to the site she chimes in (typing dots,
 *  then who she is and what to ask her) before settling back to that label. */
let chimedThisSession = false
/** Her arrival plays once per visit to the site (20 Nov, /impeccable delight): only for her first appearance, within its
 *  first moments (a time window, so React's double render in development doesn't use it up); later pages show her on shift. */
let firstSeenAt = 0

/* 20 Nov (Samyak: "the nurse can forever stay in the area where the charge nurse is right now… lock her"): she no longer
 * moves. She floats over every page at the top middle of the content area (inside the sidebar on desktop) and stays
 * there. Dropped (kept in the 06 log): dragging her to any edge (10 Nov), Alt + arrow keys, and remembering her spot (11 Nov). */
type Edge = 'top' | 'bottom' | 'left' | 'right'
type Spot = { edge: Edge; t: number }
const SPOT: Spot = { edge: 'top', t: 0.5 }
// Phones (20 Nov, Samyak: "replace the user profile with the nurse, but make it apparent that that's the nurse"): she
// takes the account initial's place at the right of the top bar (Shell's data-mtop), with her name beside her face.
/** Clears the spot older builds saved in this browser (sign-in, sign-up and sign-out call it). Nothing is saved now. */
export function resetNurseSpot() { try { localStorage.removeItem('oncall-nurse-spot') } catch { /* nothing saved */ } }
type Area = { l: number; t: number; r: number; b: number }
/** The content area she can sit on the edges of: right of the sidebar, under the demo bar, above the phone's bottom bar. */
function floatArea(): Area {
  const pad = window.innerWidth < 560 ? 12 : 16
  const side = document.querySelector<HTMLElement>('nav[data-tour="nav"]')
  const sr = side && side.offsetWidth ? side.getBoundingClientRect() : null
  const bar = document.querySelector<HTMLElement>('nav[aria-label="Main"]:not([data-tour])')
  const br = bar && bar.offsetHeight ? bar.getBoundingClientRect() : null
  const demo = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--demo-h')) || 0
  // A page's pinned main-action bar (patient page) is part of the bottom edge too: she sits above it.
  const cta = document.querySelector<HTMLElement>('[data-cta-bar]')
  const bottom = (br ? br.top : window.innerHeight) - (cta ? cta.offsetHeight + 16 : 0)
  return { l: (sr && sr.right < window.innerWidth / 2 ? sr.right : 0) + pad, t: demo + pad, r: document.documentElement.clientWidth - pad, b: bottom - pad }
}
/** Where she sits, without measuring her: the point at fraction t along the edge, with the same fraction of her own size
 *  pulled back (translate), so she always stays inside the area however wide her pill is (closed, talking or open). */
function placeAt(sp: Spot, a: Area): CSSProperties {
  const x = a.l + sp.t * (a.r - a.l), y = a.t + sp.t * (a.b - a.t)
  const pct = Math.round(sp.t * 1000) / 10
  if (sp.edge === 'top') return { left: x, top: a.t, transform: `translate(-${pct}%, 0)` }
  if (sp.edge === 'bottom') return { left: x, top: a.b, transform: `translate(-${pct}%, -100%)` }
  if (sp.edge === 'left') return { left: a.l, top: y, transform: `translate(0, -${pct}%)` }
  return { left: a.r, top: y, transform: `translate(-100%, -${pct}%)` }
}
export function NurseBar({ page, oncallMode = false }: { page: string; oncallMode?: boolean }) {
  const { l, line, showTip, tipKey, tipText, stops, markTip, startTour, chat } = useNurse(page, oncallMode)
  const { setView } = useApp()
  const [q, setQ] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [listening, setListening] = useState(false)
  const dockRef = useRef<HTMLDivElement>(null)
  const [, setTick] = useState(0)
  // Re-place her once the page under her has rendered (it may add a bottom action bar).
  useEffect(() => { const tm = setTimeout(() => setTick((x) => x + 1), 0); return () => clearTimeout(tm) }, [page])
  useEffect(() => {
    const onResize = () => setTick((x) => x + 1)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const area = floatArea()
  // On a phone she sits inside the top bar at its right edge: her closed pill (42px) is centred on the bar's height, and
  // opening her grows down from the same top, so the box and its suggestions stay below the bar's top edge.
  const mTop = document.querySelector<HTMLElement>('[data-mtop]')
  const mr = mTop && mTop.offsetHeight ? mTop.getBoundingClientRect() : null
  const place: CSSProperties = mr ? { left: mr.right - 16, top: mr.top + Math.max(0, (mr.height - 42) / 2), transform: 'translate(-100%, 0)' } : placeAt(SPOT, area)
  const inputRef = useRef<HTMLInputElement>(null)
  const recRef = useRef<{ stop: () => void } | null>(null)
  const text = showTip ? tipText : line
  // Critique 10 Nov: on a phone her pill and greeting sat over the page's main action (Resume, the debrief). On a phone
  // she is her face only, 52px, and doesn't chime in; tapping her opens the box. The page leaves room under her.
  const phone = window.matchMedia('(max-width: 860px)').matches
  // 20 Nov (/impeccable, Samyak: "the circle inside the square doesn't make sense… the profile picture needs to change and
  // add some delight and animation"): she comes on shift once per visit (her tile wipes up, she rises into it, her name
  // follows), nods as she greets you, and leans in when you point at her. All of it is decoration over visible content.
  const [arrive] = useState(() => { const now = Date.now(); if (!firstSeenAt) firstSeenAt = now; return now - firstSeenAt < 1500 })
  // Desktop (20 Nov): her place is the header's right end (Shell's data-nurse-slot, where the Rotations | Shifts switch was).
  // The slot comes after her in the page, so it's found once the page has rendered; until then (and on phones) she floats.
  // Phones (20 Nov): her place is the middle of the bottom bar (Shell's data-nurse-tab), drawn as a tab.
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const tab = phone && !!slot
  // 1 Dec (Samyak: "on phone, the size of the nurse changes every time… I would like that to remain consistent"): when
  // the welcome closes on a phone, she glides from her tile there into her place in the bottom bar, so you see where
  // she lives. The welcome sends where her tile was ('grace-handoff'); a copy of her face flies from there to her face
  // here, which shows again when it lands. Reduced motion: no flight.
  useEffect(() => {
    if (!tab) return
    const fly = (e: Event) => {
      const from = (e as CustomEvent<DOMRect>).detail
      const face = dockRef.current?.querySelector<HTMLElement>('.' + n.face)
      if (!from || !face || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      requestAnimationFrame(() => {
        const to = face.getBoundingClientRect()
        const ghost = document.createElement('img')
        ghost.src = 'nurse-cut.png'
        ghost.alt = ''
        Object.assign(ghost.style, { position: 'fixed', zIndex: '9999', left: '0', top: '0', objectFit: 'cover', objectPosition: 'center 12%', pointerEvents: 'none', background: 'var(--nurse-bg, #e8ecf1)', boxShadow: '0 10px 30px rgba(10, 20, 35, 0.25)' })
        document.body.appendChild(ghost)
        face.style.visibility = 'hidden'
        const box = (r: DOMRect, radius: string) => ({ transform: `translate(${r.left}px, ${r.top}px)`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius })
        const a = ghost.animate([box(from, '14px'), box(to, getComputedStyle(face).borderRadius || '50%')], { duration: 720, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' })
        const done = () => { ghost.remove(); face.style.visibility = ''; face.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' }) }
        a.onfinish = done
        a.oncancel = done
      })
    }
    window.addEventListener('grace-handoff', fly)
    return () => window.removeEventListener('grace-handoff', fly)
  }, [tab])
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(phone ? '[data-nurse-tab]' : '[data-nurse-slot]')
    if (el !== slot) setSlot(el)
  })
  // Her chime-in: typing dots, then who she is, then the short label. Once per visit to the site, not on tip pages.
  const [chime, setChime] = useState<'typing' | 'intro' | 'short'>(() => (chimedThisSession || showTip || phone ? 'short' : 'typing'))
  useEffect(() => {
    if (chime === 'short') return
    chimedThisSession = true
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setChime(chime === 'typing' ? 'intro' : 'short'), chime === 'typing' ? (reduce ? 0 : 1100) : 5000) // 3 Dec: 5 s (was 9), like every nudge
    return () => clearTimeout(t)
  }, [chime])
  // 3 Dec (Samyak: "if I don't click on it for… 5 seconds… they should go away"): her first-time offer goes by itself
  // 5 s after it shows, as if Not now was pressed, but never while the pointer or keyboard focus is on it. Show me around
  // stays in her panel.
  const tipRef = useRef<HTMLDivElement>(null)
  const tipOpen = !expanded && !chat && showTip
  useEffect(() => {
    if (!tipOpen) return
    let t = 0
    const tick = () => {
      const e = tipRef.current
      if (e && (e.matches(':hover') || e.contains(document.activeElement))) t = window.setTimeout(tick, 1000)
      else markTip()
    }
    t = window.setTimeout(tick, 5000)
    return () => window.clearTimeout(t)
  }, [tipOpen, tipKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const intro = `Hi ${l.name}, I’m ${NURSE.name}, your charge nurse. Ask me who to see next, or anything else.`
  const labelRef = useRef<HTMLSpanElement>(null)
  const [shut, setShut] = useState(52)
  // The closed pill is as wide as her face plus what she's saying, so the width animates as she talks.
  useLayoutEffect(() => { if (!expanded && labelRef.current) setShut(labelRef.current.offsetWidth + (phone ? 50 : 68)) }, [chime, expanded, intro, slot])
  // Keep the closed pill as wide as its label after the web font loads or the text wraps (10 Nov, Samyak: the greeting
  // was cut off because the width was measured once, before Figtree had loaded).
  useEffect(() => {
    const el = labelRef.current
    if (expanded || !el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setShut(el.offsetWidth + (phone ? 50 : 68)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [chime, expanded, intro, slot]) // slot: moving into the header re-creates her, so measure the new label
  const ask = (question?: string) => { markTip(); setView({ chat: true, ...(question ? { nurseAsk: question } : {}) }); setExpanded(false) }
  // 10 Nov, Samyak: "this can give you suggestions on what to ask": three questions under the open box, what she'd
  // bring up for where you are first, then the page's usual ones. Never the diagnosis (rule 18).
  const tryAsking = [...new Set([...nowItems(l, page).map((x) => x.q), ...(SUGGEST[page] ?? SUGGEST_DEFAULT)])]
    .filter((x) => !/diagnosis/i.test(x)).slice(0, 3)

  useEffect(() => { if (expanded) inputRef.current?.focus({ preventScroll: true }) }, [expanded])
  // Tapping or clicking anywhere outside her, or Escape, folds her back to her face. 12 Nov (Samyak): always, even with
  // something typed; what you typed stays in the box for next time.
  useEffect(() => {
    if (!expanded) return
    const out = (e: PointerEvent) => { if (!dockRef.current?.contains(e.target as Node)) { recRef.current?.stop(); setListening(false); setExpanded(false) } }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false) }
    document.addEventListener('pointerdown', out); window.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', out); window.removeEventListener('keydown', key) }
  }, [expanded])
  useEffect(() => () => recRef.current?.stop(), [])

  /** Speak a question instead of typing it. Uses the browser's speech recognition where it's allowed; where it isn't
   *  (the published prototype's frame blocks the microphone) it shows the listening state and fills in a sample question. */
  function mic() {
    if (listening) { recRef.current?.stop(); setListening(false); return }
    setListening(true); setQ('')
    let heard = false
    const sample = () => setTimeout(() => { if (!heard) { setQ((SUGGEST[page] ?? SUGGEST_DEFAULT).find((x) => !/show me around|diagnosis/i.test(x)) ?? 'What should I do next?') } setListening(false) }, 1400)
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR }
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition
    if (!Ctor) { sample(); return }
    try {
      const r = new Ctor()
      r.lang = 'en-GB'; r.interimResults = true
      r.onresult = (e) => { heard = true; setQ(Array.from(e.results).map((x) => x[0].transcript).join('')) }
      r.onerror = () => { if (!heard) sample() }
      r.onend = () => { if (heard) setListening(false) }
      recRef.current = r; r.start()
    } catch { sample() }
  }

  return (
    createPortal(<div ref={dockRef} className={[n.dock, n.float, arrive ? n.arrive : '', chime === 'intro' ? n.talking : '', slot ? n.slotted : '', tab ? n.tab : '', n['at_' + (slot ? 'right' : SPOT.edge)]].join(' ')} data-tour="nurse" data-edge={slot ? 'right' : SPOT.edge}
      style={{ ...(slot ? {} : place), ['--open-w' as string]: `${Math.min(600, Math.max(0, area.r - area.l))}px`, ['--shut' as string]: `${shut}px` }}>
      {/* 20 Nov (Samyak: "the intro text she says needs to be popped out of the section, she needs to be the same size all
          the time, when clicked on, she opens up the right side tab"): one size always (face, "Charge nurse", "Ask me
          anything"); her chime-in pops out below her as its own bubble; clicking her opens the panel on the right.
          Dropped: the pill widening for her greeting (10 Nov) and opening into an ask box with Try asking (10–12 Nov). */}
      <div className={n.pill} style={tab ? undefined : { width: shut }}>
        <button type="button" className={n.call} aria-expanded={chat} aria-controls="nurse-panel"
          aria-label={`Ask ${NURSE.name}, the charge nurse. ${text}`} title={`${NURSE.name}: ${text}`}
          onClick={() => { setChime('short'); ask() }}>
          <span className={n.face}><img src="nurse-cut.png" alt="" draggable={false} /></span>
          <span className={n.tabLabel} aria-hidden="true">{NURSE.name}</span>
          <span ref={labelRef} className={n.callLabel}><span className={n.callWho}>{NURSE.name} · {NURSE.role}</span><span className={n.callAsk}>Ask me anything<Icon name="chevron" size={14} stroke={2.25} /></span></span>
        </button>
        <form id={`nurse-form-${page}`} className={n.pillForm} aria-label="Ask the charge nurse" aria-hidden={!expanded}
          onSubmit={(e) => { e.preventDefault(); ask(q.trim() || undefined); setQ('') }}>
          <label className="sr-only" htmlFor={`nurse-ask-${page}`}>Ask the charge nurse</label>
          <input ref={inputRef} id={`nurse-ask-${page}`} className={n.replyInput} value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={listening ? 'Listening…' : PLACEHOLDER[page] ?? 'Ask me anything'} autoComplete="off" aria-expanded={chat} aria-controls="nurse-panel" />
          <button type="button" className={[n.mic, listening ? n.micOn : ''].join(' ')} aria-pressed={listening} aria-label={listening ? 'Stop listening' : 'Speak your question'} onClick={mic}>
            <Icon name="mic" size={18} />
          </button>
          <button type="submit" className={n.replyGo} aria-label="Ask"><span className={n.goText}>Ask</span><Icon name="send" size={14} /></button>
        </form>
      </div>
      {expanded && !q && !listening && (
        <div className={n.tryAsk} role="group" aria-label="Try asking">
          <span className={n.tryLabel}>Try asking</span>
          {/* 12 Nov (Samyak): "Show me around" is always the first option and starts the tour straight away. */}
          {stops.length > 0 && <button type="button" className={n.tryChip} style={{ animationDelay: '120ms' }} onClick={() => { setExpanded(false); startTour() }}>Show me around</button>}
          {tryAsking.map((x, i) => (
            <button key={x} type="button" className={n.tryChip} style={{ animationDelay: `${120 + (i + (stops.length > 0 ? 1 : 0)) * 70}ms` }} onClick={() => ask(x)}>{x}</button>
          ))}
        </div>
      )}
      {chime !== 'short' && !chat && !showTip && (
        <div className={n.introBubble} aria-live="polite" key={chime}>
          {chime === 'typing' ? <span className={n.dots} aria-label={`${NURSE.name} is typing`}><i /><i /><i /></span> : intro}
        </div>
      )}
      {/* First visit to a page (20 Nov, Samyak: "how do we plan to do instructions to the other pages like rotations,
          shifts, progress, library"): her bubble names the page, says what it's for in one line and offers the tour.
          Once per page; after that the pinned Show me around in her panel is always there. */}
      {!expanded && !chat && showTip && (
        <div ref={tipRef} className={[n.introBubble, n.firstTip].join(' ')} role="status">
          {tipKey !== 'home-return' && TOUR_PAGE_NAME[page] && <strong className={n.firstTipHead}>First time on {TOUR_PAGE_NAME[page]}?</strong>}
          <p>{text}</p>
          <span className={n.firstTipActions}>
            {stops.length > 0 && <button type="button" className={n.firstTipGo} onClick={startTour}><Icon name="compass" size={16} />Show me around</button>}
            <button type="button" className={n.sayLink} onClick={markTip}>Not now</button>
          </span>
        </div>
      )}
    </div>, slot ?? document.body)
  )
}

/** The bits of the Web Speech API the mic uses (not in TypeScript's DOM types). */
interface SR { lang: string; interimResults: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null }

type Now = { title: string; sub: string; q: string }
/** What she'd bring up first, from where the learner is right now (most useful first, three at most). */
function nowItems(l: Learner, page: string): Now[] {
  const out: Now[] = []
  const r = rotation(l.current)
  if (l.paused && PATIENTS[l.paused.id]) out.push({ title: `Finish ${honorific(PATIENTS[l.paused.id])}`, sub: `You stopped at ${l.paused.where}`, q: 'What should I do next in my rotation?' })
  else { const id = nextPatient(l); if (id) out.push({ title: `Meet ${honorific(PATIENTS[id])}`, sub: `Next in ${r.name}`, q: 'What should I do next in my rotation?' }) }
  const sc = rotationScores(l, r).map((x, i) => ({ ...x, i })).filter((x) => x.score != null && x.score < targetFor(r.id)).sort((a, b) => a.score! - b.score!)
  if (sc[0]) out.push({ title: `Lift your ${COMPETENCIES[sc[0].i].name.toLowerCase()}`, sub: `Your lowest in ${r.name}, at ${sc[0].score}%`, q: 'Which skill should I work on?' })
  const left = Math.max(0, l.goal - l.weekVisits)
  out.push(left ? { title: `${left} more ${left === 1 ? 'visit' : 'visits'} this week`, sub: 'And you’ve met your goal', q: 'How is my week going?' } : { title: 'Weekly goal met', sub: 'Anything more is extra practice', q: 'How is my week going?' })
  const waiting = l.shift.patients.filter((s) => s.seen == null && !s.swapped).length
  if (l.certificates.length && l.plan !== 'free' && waiting) out.splice(1, 0, { title: `${waiting} ${waiting === 1 ? 'patient' : 'patients'} on your shift`, sub: 'You choose the order', q: 'Who should I see next on my shift?' })
  else if (!l.certificates.length && page === 'oncall') out.unshift({ title: 'How to open shifts', sub: 'After your first rotation', q: 'How do shifts work?' })
  return out.slice(0, 3)
}

/** Questions she offers after an answer, by topic (Mobbin: Searchable's follow-ups). */
const FOLLOW: Record<string, string[]> = {
  next: ['Which skill should I work on?', 'Can I stop halfway?'],
  skill: ['What should I do next?', 'How do certificates work?'],
  week: ['What should I do next?', 'How do shifts work?'],
  shift: ['What should I do next in my rotation?', 'How is my week going?'],
  cert: ['Which skill should I work on?', 'How is my week going?'],
  start: ['Can I stop halfway?', 'What should I do next?'],
  stop: ['What should I do next?', 'How is my week going?'],
  rotation: ['Which phase am I in?', 'Which skill should I work on?'],
  other: ['What should I do next?', 'Show me around'],
  none: [],
}
/** How the pinned Show me around row names each page (20 Nov). */
const TOUR_PAGE_NAME: Record<string, string> = { home: 'Home', rotations: 'Rotations', oncall: 'Shifts', progress: 'Progress', portfolio: 'your e-portfolio', library: 'the Library', patient: 'this patient', settings: 'Settings' }
/** What she does, offered when a question is outside it (Mobbin: Square's honest "outside what I do"). */
const SCOPE = ['What should I do next?', 'How is my week going?', 'Show me around']
/** The plain-language waiting line, by topic (10 Nov research: say what she's checking, no sparkle). */
const CHECKING: Record<string, string> = { next: 'Checking your patients…', skill: 'Checking your visits…', week: 'Looking at your week…', shift: 'Checking your shift…', cert: 'Checking your certificates…', rotation: 'Checking your rotation…' }

/** The conversation panel and the tour. Rendered once per page by Frame.
 *  10 Nov (Samyak's comment): opens on what she'd bring up right now, not a repeat of the header line; answers carry the
 *  patient as a small card and two follow-up questions; the page stays usable beside it on desktop (no dim), a sheet on phone.
 *  10 Nov (research, Samyak: "build it"): a short "Checking…" line before each answer; a choice when a question could
 *  mean two things; Undo on anything she changes; How I know this; What I can help with on questions outside her job, with
 *  a handoff to the professor for anything medical; Was this helpful (to the team); one honesty line. Never labelled AI. */
export function NurseLayer({ page, oncallMode = false }: { page: string; oncallMode?: boolean }) {
  const { learner, view, setView, go, setLearner } = useApp()
  const { line, chat, setChat, startTour, leaving, closeChat } = useNurse(page, oncallMode)
  const [tour, setTour] = useView<number | null>('tour', null)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [rated, setRated] = useState<Record<number, 'yes' | 'no'>>({})
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const voiceOn = !!learner.nurseVoice
  const stops = visibleStops(page)
  // The welcome guide (20 Nov) hands its own stops in through the view; otherwise the page's Show me around.
  const guide = (view.tourStops as TourStop[] | undefined)?.filter((x) => onScreen(x.target))
  const tourStops: TourStop[] = guide?.length ? guide : stops
  const now = nowItems(learner, page)

  useEffect(() => { listRef.current?.scrollTo({ top: 99999, behavior: 'smooth' }) }, [msgs, chat])
  useEffect(() => { if (chat && !view.nurseField) inputRef.current?.focus({ preventScroll: true }); if (!chat && view.nurseField) setView({ nurseField: undefined }) }, [chat]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const last = msgs[msgs.length - 1]
    if (chat && voiceOn && last?.from === 'nurse' && !last.checking) speak(last.text, 'Female')
  }, [msgs, chat, voiceOn])
  useEffect(() => {
    if (!chat) { stopSpeaking(); return }
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role="dialog"][aria-modal="true"]')) closeChat() }
    // 20 Nov (Samyak: "i want the chatbox to close when i click outside, it just feels natural"). Phones already close
    // on the backdrop; on desktop a click anywhere except the panel, her pill (which toggles it itself) or a dialog
    // she opened folds the panel away.
    const out = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!t?.closest || t.closest('#nurse-panel, [data-nurse-slot], [data-nurse-tab], [role="dialog"]')) return
      closeChat()
    }
    window.addEventListener('keydown', k); document.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('keydown', k); document.removeEventListener('pointerdown', out) }
  }, [chat, setChat])
  // A question from the header box or a quick reply arrives here.
  const asked = typeof view.nurseAsk === 'string' ? view.nurseAsk : ''
  useEffect(() => { if (chat && asked) { reply(asked); setView({ nurseAsk: undefined }) } }, [chat, asked]) // eslint-disable-line react-hooks/exhaustive-deps

  /** The learner's most recent visit, for handing a medical question to the professor in that debrief. */
  const lastVisit = () => Object.entries(learner.attempts).filter(([id]) => PATIENTS[id]).flatMap(([id, as]) => as.map((a) => ({ id, date: a.date }))).sort((a, b) => b.date.localeCompare(a.date))[0]

  function reply(q: string) {
    const t = q.toLowerCase()
    const r = rotation(learner.current)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const add = (m: Msg, topic: keyof typeof FOLLOW = 'other') => {
      const answer: Msg = { ...m, follow: (m.follow ?? (m.choices ? [] : FOLLOW[topic])).filter((f) => f.toLowerCase() !== t) }
      const checking = CHECKING[topic]
      if (!checking || reduce) { setMsgs((x) => [...x, { from: 'me', text: q }, answer]); return }
      setMsgs((x) => [...x, { from: 'me', text: q }, { from: 'nurse', text: checking, checking: true }])
      setTimeout(() => setMsgs((x) => [...x.slice(0, -1), answer]), 550)
    }
    const handoff = (): Action | undefined => { const v = lastVisit(); return v ? { label: 'Ask your professor', run: () => { setView({ dbVisit: null, dbSkill: 'all' }); go('debrief', v.id) } } : undefined }
    if (/around|tour|show me/.test(t)) { add({ from: 'nurse', text: 'Right, I’ll show you. You can just watch.' }, 'none'); setTimeout(startTour, 400); return }
    if (/diagnos|what.*wrong with|treat|dose|drug|antibiotic|should i give|medicine|medication|symptom/.test(t)) {
      const v = lastVisit()
      add({ from: 'nurse', text: OUT_OF_SCOPE + (v ? ` Ask in your debrief for ${honorific(PATIENTS[v.id])}.` : ' Your professor covers the medicine in each debrief, once you’ve seen a patient.'), action: handoff(), choices: SCOPE, choicesLabel: 'What I can help with' }, 'none'); return
    }
    if (/quiet|tips/.test(t)) {
      const was = !!learner.tipsQuiet
      setLearner((l) => ({ ...l, tipsQuiet: true }))
      add({ from: 'nurse', text: 'Fine, I’ll keep quiet. Turn my tips back on in Settings if you miss them.', undo: () => setLearner((l) => ({ ...l, tipsQuiet: was })) }); return
    }
    if (/voice|aloud|read to me|speak/.test(t)) {
      setLearner((l) => ({ ...l, nurseVoice: !voiceOn }))
      add({ from: 'nurse', text: voiceOn ? 'All right, text only.' : 'I’ll read my messages out as well. Voice, at the top of this chat, turns it off.', undo: () => setLearner((l) => ({ ...l, nurseVoice: voiceOn })) }); return
    }
    if (/certificate/.test(t)) {
      const done = learner.certificates.length
      // 16 Nov: say the target each rotation sets (all 80% today, so the words don't change).
      const same = new Set(ROTATIONS.map((x) => targetFor(x.id))).size === 1
      const tNow = targetFor(learner.current)
      add({ from: 'nurse', text: `For the certificate I need two things: all six patients seen, and every skill at ${same ? `${tNow}%` : `its target (${tNow}% in ${rotation(learner.current).name})`} or more. I go by your best visit with each patient. It goes in your e-portfolio, and that stays private until you share it.`, action: { label: 'See your certificates', run: () => go('portfolio') },
        source: `You have ${done} ${done === 1 ? 'certificate' : 'certificates'} so far. ${same ? 'The rule is the same for every rotation.' : 'Each rotation sets its own target.'}` }, 'cert'); return
    }
    if (/shift/.test(t) && /how|work|what/.test(t) && !/next|who/.test(t)) {
      add({ from: 'nurse', text: 'Get a rotation’s certificate and I’ll start sending you its patients on shifts. They come in mixed, you pick the order, and there are no replays. Shift visits count towards your week too.', action: { label: 'Open shifts', run: () => go('oncall') } }, 'shift'); return
    }
    if (/week|goal/.test(t)) {
      const left = Math.max(0, learner.goal - learner.weekVisits)
      add({ from: 'nurse', text: `${learner.weekVisits} of ${learner.goal} visits so far this week. ` + (left ? `${left === 1 ? 'One more' : `${left} more`} and you’ve hit your goal. Shift patients count too.` : 'That’s your goal met. Anything more is extra practice.'), action: { label: 'See your week', run: () => { go('progress'); setTimeout(() => setView({ pgTab: 'habits' }), 50) } },
        source: `The visits you’ve finished since Monday, against the goal of ${learner.goal} you set in Settings.` }, 'week'); return
    }
    if (/stop|halfway|pause|leave/.test(t)) { add({ from: 'nurse', text: 'Stop whenever you need to. I’ll keep your place, and you pick up from the same step. I can only hold one patient for you at a time.' }, 'stop'); return }
    if (/start|happens/.test(t)) { add({ from: 'nurse', text: 'You meet the patient, take a history, examine them, then decide on tests, treatment and follow-up. Your professor’s in there with you and steps in when it helps. After that you get your debrief.' }, 'start'); return }
    if (/phase/.test(t)) {
      const ph = phaseState(learner, r).find((x) => !x.complete)
      const where = !ph ? `You’ve seen all six of your ${r.name} patients.`
        : ph.phase === 'Baseline' ? `You’re on your baseline in ${r.name}: one patient, with help finding your way around but none with the medicine, so we see where you start.`
        : ph.total === 1 ? `You’re on the ${ph.phase} patient in ${r.name}.`
        : `You’re in ${ph.phase} in ${r.name}, with ${ph.done} of ${ph.total} patients seen.`
      add({ from: 'nurse', text: where, action: { label: `Open ${r.name}`, run: () => go('rotations') },
        source: 'Each rotation goes Baseline, Guided, Supervised, then Independent: one, one, two and two patients. A phase opens when the one before it is done.' }, 'rotation'); return
    }
    if (/skill|work on|weak|improve|see again/.test(t)) {
      const sc = rotationScores(learner, r).map((x, i) => ({ ...x, i })).filter((x) => x.score != null).sort((a, b) => a.score! - b.score!)
      if (!sc.length) { add({ from: 'nurse', text: `See your first ${r.name} patient and I’ll tell you which skill to work on.` }, 'skill'); return }
      const low = sc[0]; const who = whoToSeeAgain(learner, low.i, r.id, true)[0]
      add({ from: 'nurse', text: `${COMPETENCIES[low.i].name} is your lowest in ${r.name}, at ${low.score}%.${who ? ` I’d see ${honorific(PATIENTS[who.id])} again. That’s the quickest way to lift it.` : ''}`, patient: who?.id,
        action: { label: 'Your professor’s guidance', run: () => { go('rotations'); setTimeout(() => setView({ panel: low.i, panelScope: r.id }), 50) } },
        source: `Your best visit with each ${r.name} patient, averaged per skill.${who ? ` ${honorific(PATIENTS[who.id])} is where you scored lowest on it, at ${who.score}%.` : ''}` }, 'skill'); return
    }
    if (/next|who|patient|waiting|do now/.test(t)) {
      const shiftWaiting = learner.certificates.length && learner.plan !== 'free' ? learner.shift.patients.filter((s) => s.seen == null && !s.swapped) : []
      const wantsShift = /shift/.test(t), wantsRot = /rotation/.test(t)
      // Could mean the rotation or the shift: ask, don't guess (10 Nov research: a quick clarifying choice).
      if (shiftWaiting.length && !wantsShift && !wantsRot) {
        add({ from: 'nurse', text: 'In your rotation, or on your shift?', choices: ['Next in my rotation', 'Next on my shift'] }, 'none'); return
      }
      if (wantsShift && shiftWaiting.length) {
        const s = shiftWaiting[0]
        add({ from: 'nurse', text: `${shiftWaiting.length} ${shiftWaiting.length === 1 ? 'patient is' : 'patients are'} waiting on your shift. I’d look for whoever could get worse fastest. ${honorific(PATIENTS[s.id])} is first on the board.`, patient: s.id, action: { label: 'Open your shift', run: () => go('oncall') },
          source: 'Your shift board, in the order the patients came in. You choose the order.' }, 'shift'); return
      }
      const id = learner.paused?.id ?? nextPatient(learner)
      if (id) {
        add({ from: 'nurse', text: learner.paused ? `Finish ${honorific(PATIENTS[id])} first. You stopped at ${learner.paused.where}.` : `${honorific(PATIENTS[id])} is your next one in ${r.name}.`, patient: id,
          source: learner.paused ? 'You can have one paused patient at a time, so they come first.' : `The next patient you haven’t seen, in ${r.name}’s order.` }, 'next'); return
      }
      add({ from: 'nurse', text: 'You’ve finished the rotation. Shifts are next.', action: { label: 'Open shifts', run: () => go('oncall') } }, 'shift'); return
    }
    if (/rotation|switch/.test(t)) { add({ from: 'nurse', text: `You’re in ${r.name}. Switch whenever you like, I’ll keep your progress.`, action: { label: 'All rotations', run: () => { go('rotations'); setTimeout(() => setView({ rotTab: 'all' }), 50) } } }, 'rotation'); return }
    add({ from: 'nurse', text: 'That’s not one for me. I look after who you see, where things are and your week. For the medicine, ask your professor.', action: handoff(), choices: SCOPE, choicesLabel: 'What I can help with' }, 'none')
  }

  // 20 Nov: Show me around has its own row at the top of the panel, so it's not repeated as a chip.
  const suggestions = (SUGGEST[page] ?? SUGGEST_DEFAULT).filter((s) => !now.some((x) => x.q === s) && s !== 'Show me around')
  const last = msgs.length - 1
  const narrow = matchMedia('(max-width: 560px)').matches

  return (
    <>
      {chat && <div className={[n.backdrop, leaving ? n.leaving : ''].join(' ')} aria-hidden="true" onClick={closeChat} />}
      {chat && (
        <section id="nurse-panel" className={[n.panel, leaving ? n.leaving : ''].join(' ')} aria-label={`Talk to ${NURSE.name}, the charge nurse`}>
          <header className={n.panelHead}>
            <img src="nurse-avatar.png" alt="" className={n.panelAvatar} />
            {/* 20 Nov (Samyak: "this subtitle is a bit too cheesy… I don't think we need that"): her name, and her role under it. */}
            <div className={n.panelWho}><strong>{NURSE.name}</strong><span>{NURSE.role}</span></div>
            {canSpeak() && (
              <button type="button" className={[n.voiceBtn, voiceOn ? n.voiceBtnOn : ''].join(' ')} aria-pressed={voiceOn} title={voiceOn ? 'Voice on: she reads her answers aloud' : 'Voice off'} onClick={() => setLearner((l) => ({ ...l, nurseVoice: !voiceOn }))}>
                <Icon name="speaker" size={16} /><span className={n.voiceText}>{voiceOn ? 'Voice on' : 'Voice off'}</span>
              </button>
            )}
            <button type="button" className={n.x} aria-label="Close the chat" onClick={closeChat}><Icon name="close" size={18} /></button>
          </header>
          {/* 20 Nov (Samyak: "make the show me around more apparent, so that if the user has any confusion about the page
              we are on, they know they can go there"). Pinned under her name, above anything that scrolls, and named for
              the page they're on. Was a chip at the end of "Or ask me". */}
          {stops.length > 0 && (
            <button type="button" className={n.guide} onClick={startTour}>
              <span className={n.guideIcon} aria-hidden="true"><Icon name="compass" size={20} /></span>
              <span className={n.guideText}><strong>Show me around {TOUR_PAGE_NAME[page] ?? 'this page'}</strong><span>Not sure what’s here? I’ll show you. You can just watch.</span></span>
              <Icon name="arrow" size={16} />
            </button>
          )}
          <div className={n.msgs} ref={listRef} aria-live="polite">
            <div className={n.start}>
              <p className={n.hello}>{line} This is what I’d look at now.</p>
              <ul className={n.nowList}>
                {now.map((x) => (
                  <li key={x.title}><button type="button" className={n.nowRow} onClick={() => reply(x.q)}>
                    <span className={n.nowText}><strong>{x.title}</strong><span>{x.sub}</span></span><Icon name="arrow" size={16} />
                  </button></li>
                ))}
              </ul>
              {suggestions.length > 0 && <p className={n.orAsk}>Or ask me</p>}
              <div className={n.suggest}>
                {suggestions.map((s) => <button key={s} type="button" className={n.chip} onClick={() => reply(s)}>{s}</button>)}
              </div>
            </div>
            {msgs.map((m, i) => (
              <div key={i} className={m.from === 'nurse' ? n.msgN : n.msgMe}>
                {m.from === 'nurse' && <img src="nurse-avatar.png" alt="" className={n.msgAvatar} />}
                <div className={n.msgBody}>
                  <p className={m.checking ? n.checking : undefined}>{m.text}</p>
                  {m.patient && PATIENTS[m.patient] && (
                    <div className={n.pCard}>
                      <span className={n.pPic}><Portrait src={PATIENTS[m.patient].portrait} name={PATIENTS[m.patient].name} /></span>
                      <span className={n.pText}><strong>{PATIENTS[m.patient].name}</strong><span>{PATIENTS[m.patient].age} · {PATIENTS[m.patient].complaint}</span></span>
                      <button type="button" className={n.msgAction} onClick={() => go('patient', m.patient)}>Open<Icon name="arrow" size={14} /></button>
                    </div>
                  )}
                  {m.from === 'nurse' && !m.checking && (
                    <div className={n.msgRow}>
                      {m.action && <button type="button" className={n.msgAction} onClick={m.action.run}>{m.action.label}<Icon name="arrow" size={14} /></button>}
                      {m.undo && <button type="button" className={n.msgAction} onClick={() => { m.undo!(); setMsgs((x) => [...x.map((y, j) => (j === i ? { ...y, undo: undefined } : y)), { from: 'nurse', text: 'Done. It’s back how it was.' }]) }}>Undo</button>}
                      <Listen text={m.text} />
                    </div>
                  )}
                  {m.source && (
                    <details className={n.source}><summary>How I know this</summary><p>{m.source}</p></details>
                  )}
                  {m.choices && m.choices.length > 0 && (
                    <div className={n.choices}>
                      {m.choicesLabel && <p className={n.orAsk}>{m.choicesLabel}</p>}
                      <div className={n.suggest}>{m.choices.map((c) => <button key={c} type="button" className={n.chip} onClick={() => reply(c)}>{c}</button>)}</div>
                    </div>
                  )}
                  {i === last && m.follow && m.follow.length > 0 && (
                    <ul className={n.follow} aria-label="Ask next">
                      {m.follow.map((f) => <li key={f}><button type="button" className={n.followRow} onClick={() => reply(f)}>{f}<Icon name="arrow" size={14} /></button></li>)}
                    </ul>
                  )}
                  {i === last && m.from === 'nurse' && !m.checking && !m.choices && (
                    // Feedback goes to the team, so it reads as a system note, not a reply to her (LogRocket).
                    <p className={n.rate} role="group" aria-label="Was this helpful? Your answer goes to the CyberPatient team">
                      {rated[i] ? 'Thanks. That goes to the CyberPatient team.' : <>Was this helpful? <button type="button" onClick={() => setRated((x) => ({ ...x, [i]: 'yes' }))}>Yes</button> <button type="button" onClick={() => setRated((x) => ({ ...x, [i]: 'no' }))}>No</button></>}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          {/* Phones (12 Nov, Mobbin: Comet, ChatGPT-style apps): the quick questions sit in a swipe row just above the
              box, where the thumb is, until the first message. Desktop keeps them in the welcome. */}
          {msgs.length === 0 && suggestions.length > 0 && (
            <div className={n.askDock} role="group" aria-label="Or ask me">
              {suggestions.map((s) => <button key={s} type="button" className={n.chip} onClick={() => reply(s)}>{s}</button>)}
            </div>
          )}
          <form className={n.form} onSubmit={(e) => { e.preventDefault(); if (text.trim()) { reply(text.trim()); setText('') } }}>
            <label className="sr-only" htmlFor="nurse-input">Message {NURSE.name}</label>
            <input ref={inputRef} id="nurse-input" className={n.input} value={text} onChange={(e) => setText(e.target.value)} placeholder={narrow ? 'Ask about a page or patient' : 'Ask about a page, a patient or your week'} autoComplete="off" />
            <button type="submit" className={n.send} aria-label="Send"><Icon name="send" size={18} /></button>
          </form>
          <p className={n.honest}><span className={n.long}>I can get things wrong. Your scores and patients are always on their own pages.</span><span className={n.short}>I can get things wrong. Your pages have the real record.</span></p>
        </section>
      )}
      {tour != null && tourStops[tour] && <Tour stops={tourStops} index={tour} onIndex={setTour} onStop={() => { setTour(null); if (view.tourStops) setView({ tourStops: undefined }) }} />}
    </>
  )
}

/** A tour stop. `cta` (20 Nov, the welcome guide): the stop's control does something, like opening the first patient.
 *  `click` (24 Nov): she asks the learner to click the highlighted control, and the tour waits there until they do. */
/** `say` (1 Dec): what she says aloud when it differs from what's shown, so a line that names the patient on screen
 *  can still be one recorded clip (her recordings never name anyone). */
export type TourStop = { target: string; text: string; say?: string; click?: boolean; cta?: { label: string; run: () => void } }

/** How long a stop holds with her voice off: time to read it, never less than 3.4s. */
const readMs = (text: string) => Math.max(3400, text.trim().split(/\s+/).length * 380 + 1400)


/** Show me around (24 Nov, Samyak: "the idea is the same as the feedback… you don't have to click next next next, like
 *  you can just watch as she takes you through the whole thing… she might need some text of what she's saying… except
 *  for when she asks you to click on something, then you have to click on it… right now the highlight section is very
 *  rudimentary"). It plays by itself: the page scrolls, the light glides to each place and holds for as long as her
 *  line takes to read (or to say, with Listen on), then moves on and closes after the last one. Her words are the
 *  caption on her card, since nothing else on screen says them. Pause, Back, Next and End are always there.
 *  A "your turn" stop (`click` or `cta`) waits: the lit control is live and pulses, and the tour carries on when the
 *  learner clicks it. Reduced motion: nothing plays by itself; Next moves it on.
 *  Dropped, kept in the 06 log: the card with "1 of 5", Back / Next / Stop buttons and a hard-edged dark overlay. */
function Tour({ stops, index, onIndex, onStop }: { stops: TourStop[]; index: number; onIndex: (i: number) => void; onStop: () => void }) {
  const [rect, setRect] = useState<DOMRect | null>(null)
  const [radius, setRadius] = useState(12)
  const [playing, setPlaying] = useState(true)
  const [talking, setTalking] = useState(false)
  const lip = useRef<Lip>({ text: '', at: 0, t0: 0 })
  const [said, setSaid] = useState(false)
  const [cardH, setCardH] = useState(160)
  const cardRef = useRef<HTMLElement>(null)
  const elRef = useRef<HTMLElement | null>(null)
  const stop = stops[index]
  // 1 Dec, later (Samyak: "here as well, the nurse can talk… with her mouth… as well as the audio"): she talks on the
  // tour by default, like the welcome, and shares its sound setting (not the chat's Read messages aloud).
  const [voiceOn, setVoiceOn] = useState(() => canSpeak() && readGraceVoice())
  const last = index === stops.length - 1
  const yours = !!(stop.click || stop.cta)
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const next = useCallback(() => (last ? onStop() : onIndex(index + 1)), [last, index, onIndex, onStop])

  // Her voice: one line per stop. Pausing the tour pauses her mid-sentence.
  useEffect(() => {
    setSaid(false)
    if (!voiceOn) { setTalking(false); return }
    let live = true
    const said = stop.say ?? stop.text
    lip.current = { text: said, at: 0, t0: performance.now() }
    const t = setTimeout(() => speak(said, 'Female', () => { if (live) { setTalking(false); setSaid(true) } }, 0.98, {
      start: () => { if (!live) return; lip.current = { text: said, at: 0, t0: performance.now() }; setTalking(true) },
      word: (at) => { lip.current = { text: said, at, t0: performance.now() } },
    }), 160)
    return () => { live = false; clearTimeout(t); stopSpeaking() }
  }, [voiceOn, index]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!voiceOn) return
    if (playing) resumeSpeaking(); else pauseSpeaking()
    setTalking(playing && !said)
  }, [playing]) // eslint-disable-line react-hooks/exhaustive-deps
  // With her voice on, the stop ends when she has finished saying it.
  useEffect(() => {
    if (!voiceOn || !said || !playing || yours || calm) return
    const t = setTimeout(next, 650)
    return () => clearTimeout(t)
  }, [voiceOn, said, playing, yours, calm, next])

  useLayoutEffect(() => {
    const els = tourEls(stop.target)
    const el = els[0] ?? null
    elRef.current = el
    if (!el) return
    els[els.length - 1].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' })
    setRadius(Math.min(28, Math.max(10, (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) + 6)))
    const upd = () => setRect(els.length > 1 ? unionRect(els) : el.getBoundingClientRect())
    upd()
    const t = setTimeout(upd, 350)
    window.addEventListener('resize', upd); window.addEventListener('scroll', upd, true)
    return () => { clearTimeout(t); window.removeEventListener('resize', upd); window.removeEventListener('scroll', upd, true) }
  }, [stop.target, index]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (cardRef.current) setCardH(cardRef.current.offsetHeight) }, [index, yours, rect?.width])
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const onControl = (e.target as HTMLElement | null)?.closest?.('button, a, input, select, textarea')
      if (e.key === 'Escape') onStop()
      else if (e.key === 'ArrowRight' && !yours) next()
      else if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1)
      else if (e.key === ' ' && !onControl && !yours && !calm) { e.preventDefault(); setPlaying((x) => !x) }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [index, yours, calm, next, onIndex, onStop])
  if (!rect) return null

  // Your turn: the lit control is live. A stop with its own action runs it; otherwise the real control is clicked.
  const act = () => {
    if (stop.cta) { const run = stop.cta.run; onStop(); run(); return }
    elRef.current?.click()
    next()
  }

  const pad = 10, gap = 14 // 10 px of room, as in the debrief's walkthrough
  const vw = window.innerWidth, vh = window.innerHeight
  const phone = vw <= 560
  // 1 Dec (Samyak: "make sure that the nurse's frame size does not change when the amount of text increases… the text
  // increases horizontally instead of vertically"): a longer line widens the card (440 up to 680), and her frame is a
  // fixed size whatever the text does.
  const W = Math.min(stop.text.length > 110 ? Math.min(680, 440 + (stop.text.length - 110) * 2) : 440, vw - 24)
  const hole = { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2, borderRadius: radius }
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)))
  let place: CSSProperties
  if (phone) {
    // Docked to the edge the lit place isn't near, so she never covers what she's showing.
    place = rect.top + rect.height / 2 > vh / 2 ? { top: 12, left: 12, right: 12 } : { bottom: 12, left: 12, right: 12 }
  } else {
    const right = vw - hole.left - hole.width - gap - 16 >= W, left = hole.left - gap - 16 >= W
    const below = hole.top + hole.height + gap + cardH + 16 <= vh, above = hole.top - gap - cardH >= 16
    if (rect.width < 420 && (right || left)) place = { width: W, left: right ? hole.left + hole.width + gap : hole.left - gap - W, top: clamp(hole.top, 16, vh - cardH - 16) }
    else if (below || !above) place = { width: W, left: clamp(hole.left, 16, vw - W - 16), top: clamp(hole.top + hole.height + gap, 16, vh - cardH - 16) }
    else place = { width: W, left: clamp(hole.left, 16, vw - W - 16), top: hole.top - gap - cardH }
  }
  const hold = readMs(stop.text)

  // On the body, so she is above everything on the page, her own widget included.
  return createPortal(
    <div className={n.tourLayer} role="dialog" aria-modal="true" aria-label={`Show me around, ${index + 1} of ${stops.length}`}>
      <div className={[n.spot, yours ? n.spotYours : ''].join(' ')} style={hole} />
      {yours && <button type="button" className={n.spotHit} style={hole} aria-label={stop.cta?.label ?? 'Click here to carry on'} onClick={act} autoFocus />}
      <section ref={cardRef} className={[n.tourCard, phone ? n.tourDock : ''].join(' ')} style={place} data-paused={!playing || undefined}>
        {/* 24 Nov (Samyak: "she should have more of a bigger emphasis on her face, because ideally we will make her talk
            using sprite animations… more than just a profile picture"): her own tile, the height of the card, the way
            the professor has his. 1 Dec (Samyak: "use it everywhere"): her talking sprite, mouth following her voice. */}
        <div className={n.tourNurse} data-talking={talking || undefined}>
          <TalkingGrace talking={talking} lip={lip} />
          <span className={n.tourName}>
            {talking && <span className={n.tourWave} aria-hidden="true"><i /><i /><i /></span>}
            {!playing && !yours && <Icon name="pause" size={12} />}
            {!playing && !yours ? 'Paused' : NURSE.name}
          </span>
        </div>
        <div className={n.tourMain}>
          <ol className={n.tourSteps} aria-hidden="true">
            {stops.map((_, k) => (
              <li key={k} className={k < index ? n.tourStepDone : undefined}>
                {k === index && (yours || calm
                  ? <i className={n.tourStepHeld} />
                  : <i key={`${index}-${voiceOn}`} style={{ animationDuration: `${voiceOn ? hold * 1.3 : hold}ms`, animationPlayState: playing ? 'running' : 'paused' }} onAnimationEnd={voiceOn ? undefined : next} />)}
              </li>
            ))}
          </ol>
          <p key={index} className={n.tourText} aria-live="polite"><span className={n.sr}>{NURSE.name}: </span>{stop.text}</p>
          <div className={n.tourBar}>
            <button type="button" className={n.tourBtn} onClick={() => onIndex(index - 1)} disabled={index === 0} aria-label="Back" title="Back"><Icon name="back" size={18} /></button>
            {yours ? (
              // Your turn: nothing to press here. The lit control on the page is the button.
              <span className={n.tourWaiting}><i aria-hidden="true" />Waiting for your click</span>
            ) : (
              <>
                {!calm && (
                  <button type="button" className={n.tourBtn} onClick={() => setPlaying((x) => !x)} aria-label={playing ? 'Pause' : 'Carry on'} title={playing ? 'Pause' : 'Carry on'} autoFocus>
                    <Icon name={playing ? 'pause' : 'play'} size={18} />
                  </button>
                )}
                <button type="button" className={n.tourBtn} onClick={next} aria-label={last ? 'Finish' : 'Next'} title={last ? 'Finish' : 'Next'} autoFocus={calm}><Icon name={last ? 'check' : 'arrow'} size={18} /></button>
                <span className={n.tourCount}>{index + 1} of {stops.length}</span>
              </>
            )}
            {canSpeak() && (
              <button type="button" className={[n.tourBtn, n.tourListen, voiceOn ? n.tourListenOn : ''].join(' ')} aria-pressed={voiceOn} aria-label={voiceOn ? 'Stop reading aloud' : `Hear ${NURSE.name} read this`} title={voiceOn ? 'Reading aloud' : 'Listen'}
                onClick={() => { const on = !voiceOn; setVoiceOn(on); saveGraceVoice(on) }}>
                <Icon name="speaker" size={16} />
              </button>
            )}
            <button type="button" className={n.tourEnd} onClick={onStop}>End</button>
          </div>
        </div>
      </section>
    </div>
    , document.body)
}
