// Report a problem (26 Nov, Samyak: "if there's any sort of medical inaccuracy, if there's any sort of like assets
// missing or assets are weird… we want to know about that… we need to know what system they're using, what browser…
// what page they are on, and what patient they're doing… how much work do they need to do").
// Two ways in, as on Duolingo and Particle (Mobbin): a small flag on the thing itself (an exam view, a reading, the
// patient's answer, a lab result, the professor's "Not quite"), with reasons written for that kind of thing, and
// "Report a problem" in the top bar for anything else. Learners pick a reason and press Send; a note is optional
// except for "Something else". Everything we can find out ourselves (browser, system, screen, page, patient, phase,
// what they last did, recent errors, a screenshot) is attached without asking, and shown under "Sent with your report".
// Second pass (26 Nov, Samyak: "remove friction from their mind… writing is such could be cumbersome"):
//  1. Pictures and sounds that fail to load are reported by themselves; the learner never sees it.
//  2. "Which one?": the last things they examined, asked or opened, as chips, so they point instead of describing.
//  3. Each reason has follow-up chips (wrong side, too quiet…), so most reports need no writing.
//  4. The note can be spoken: speech to text only; only the words are sent, never the recording.
// (A "Mark it, tell us later" step that saved the moment for the debrief was tried in v126 and removed the same day,
// Samyak: an extra step they might forget, and by the debrief they may not remember what they found.)
// Prototype: reports are kept in this browser (localStorage 'sim-reports') and listed
// under the prototype controls as the Slack messages they would become (11_Backend_Handoff).
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { toJpeg } from 'html-to-image'
import { Icon } from './icons'
import { CASE, PATIENT, type Step } from './data'
import { PHASES } from './profHelp'
import { SECTION_LABEL } from './OnCallFrame'
import { sentence } from './state'
import { LANG_KEY, canTalk, resolveLang } from './voiceTalk'

export type ReportKind = 'exam' | 'vital' | 'answer' | 'lab' | 'image' | 'feedback' | 'general'
/** What the report is about. `what` names it ("Auscultation · Mitral area"); `shown` is what the learner saw. */
export type ReportTarget = { kind: ReportKind; what?: string; shown?: string; sound?: boolean; asset?: string }
type Reason = { t: string; med?: boolean; note?: boolean }

const ELSE: Reason = { t: 'Something else', note: true }
function reasons(t: ReportTarget, sound: boolean): Reason[] {
  switch (t.kind) {
    case 'exam': return [
      ...(sound ? [{ t: 'A sound is missing or won’t play' }, { t: 'The sound is wrong for this place', med: true }] : []),
      { t: 'The picture is missing or won’t load' }, { t: 'The picture looks wrong' },
      { t: 'A place to examine is in the wrong spot' },
      { t: 'The finding is medically incorrect', med: true }, ELSE]
    case 'vital': return [{ t: 'This reading is medically incorrect', med: true }, { t: 'It doesn’t fit the rest of the case', med: true }, ELSE]
    case 'answer': return [
      { t: 'The answer is medically incorrect', med: true }, { t: 'It contradicts something he said before', med: true },
      { t: 'It doesn’t answer what I asked' }, { t: 'It’s unclear or has a typo' }, ELSE]
    case 'lab': return [{ t: 'A value is medically incorrect', med: true }, { t: 'A result is missing' }, { t: 'It doesn’t fit the rest of the case', med: true }, ELSE]
    case 'image': return [{ t: 'The image is missing or won’t load' }, { t: 'The image looks wrong' }, { t: 'The report doesn’t match the image', med: true }, ELSE]
    case 'feedback': return [{ t: 'I think my answer was right', med: true }, { t: 'The right answer is medically incorrect', med: true }, { t: 'It isn’t clear what was wrong' }, ELSE]
    default: return [
      ...(sound ? [{ t: 'A sound is missing or won’t play' }, { t: 'The sound is wrong', med: true }] : []),
      { t: 'The page froze or didn’t load' }, { t: 'A button does nothing' }, { t: 'Something looks broken' },
      ...(sound ? [] : [{ t: 'A picture or sound is missing' }]), { t: 'Something is medically incorrect', med: true }, ELSE]
  }
}
/** Follow-up chips: taps instead of words. Medical reasons without their own list get MED. */
const MED = ['Wrong value', 'Wrong for this patient', 'Contradicts the history', 'Out of date', 'Wrong units']
const DETAILS: Record<string, string[]> = {
  'A sound is missing or won’t play': ['No sound at all', 'Starts, then stops', 'Takes too long to load'],
  'The sound is wrong for this place': ['Wrong sound for this place', 'Wrong side', 'Too quiet', 'Crackles or noise', 'Cuts off', 'Doesn’t fit this patient'],
  'The sound is wrong': ['Wrong sound', 'Too quiet', 'Crackles or noise', 'Cuts off', 'Doesn’t fit this patient'],
  'The picture is missing or won’t load': ['Blank', 'Broken picture', 'Takes too long to load'],
  'The picture looks wrong': ['Wrong body part', 'Wrong side', 'Blurry or stretched', 'Doesn’t look like him', 'Wrong position'],
  'A place to examine is in the wrong spot': ['Too high or too low', 'Wrong side', 'Off the body', 'Covers another place'],
  'It doesn’t answer what I asked': ['Answered something else', 'Too vague', 'Repeated an earlier answer'],
  'It’s unclear or has a typo': ['Typo', 'Hard to understand', 'Too much jargon'],
  'A result is missing': ['A value is missing', 'The whole test is missing'],
  'The image is missing or won’t load': ['Blank', 'Broken image', 'Takes too long to load'],
  'The image looks wrong': ['Wrong body part', 'Wrong side', 'Blurry', 'Doesn’t match the test'],
  'I think my answer was right': ['My answer is also correct', 'The question was unclear', 'More than one answer fits'],
  'It isn’t clear what was wrong': ['No reason given', 'The hint didn’t help'],
  'The page froze or didn’t load': ['Blank page', 'Stuck loading', 'Stopped responding'],
  'A button does nothing': ['Nothing happens', 'Something else happens', 'It gets stuck'],
  'Something looks broken': ['Text cut off', 'Things overlap', 'Layout broken on my phone', 'Wrong colours'],
  'A picture or sound is missing': ['A sound', 'A picture', 'A video'],
  'Something else': [],
}
const detailsFor = (r: Reason) => DETAILS[r.t] ?? (r.med ? MED : [])
const TITLE: Record<ReportKind, string> = {
  exam: 'Report a problem with the exam', vital: 'Report a problem with this reading', answer: 'Report a problem with his answer',
  lab: 'Report a problem with this result', image: 'Report a problem with this image', feedback: 'Report a problem with this feedback',
  general: 'Report a problem',
}

/* ---------- What we find out ourselves ---------- */
let page: Step | null = null
type Recent = { what: string; sound?: boolean; exam?: boolean; asset?: string }
let recent: Recent[] = []
const errors: string[] = []
/** The shell says which page the learner is on. */
let other = 'Start page'
export const reportPage = (s: Step | null, screen?: string) => { page = s; other = screen === 'feedback' ? 'Debrief' : 'Start page' }
/** Each tool, question or test the learner uses; the newest few become the "Which one?" chips. */
export const noteAction = (what: string, o: { sound?: boolean; exam?: boolean; asset?: string } = {}) => {
  recent = [{ what, ...o }, ...recent.filter((r) => r.what !== what)].slice(0, 6)
}
if (typeof window !== 'undefined') {
  const keepErr = (m: string) => { errors.push(`${new Date().toLocaleTimeString()} ${m}`.slice(0, 200)); if (errors.length > 5) errors.shift() }
  window.addEventListener('error', (e) => { if (e.message) keepErr(e.message) })
  window.addEventListener('unhandledrejection', (e) => keepErr(String((e as PromiseRejectionEvent).reason ?? 'Promise rejected')))
  // 1. A picture or sound on the page that fails to load reports itself (load errors don't bubble, so this listens
  //    on the way down).
  window.addEventListener('error', (e) => {
    const el = e.target
    if (el instanceof HTMLImageElement) reportMissing(el.currentSrc || el.src, 'picture')
    else if (el instanceof HTMLMediaElement) reportMissing(el.currentSrc || el.src, el instanceof HTMLVideoElement ? 'video' : 'sound')
    else if (el instanceof HTMLSourceElement && el.parentElement instanceof HTMLMediaElement) reportMissing(el.src, 'sound')
  }, true)
}

function browser() {
  const ua = navigator.userAgent
  const v = (re: RegExp) => ua.match(re)?.[1] ?? ''
  const b = /Edg\//.test(ua) ? `Edge ${v(/Edg\/(\d+)/)}` : /OPR\//.test(ua) ? `Opera ${v(/OPR\/(\d+)/)}` : /Firefox\//.test(ua) ? `Firefox ${v(/Firefox\/(\d+)/)}`
    : /Chrome\//.test(ua) ? `Chrome ${v(/Chrome\/(\d+)/)}` : /Safari\//.test(ua) ? `Safari ${v(/Version\/(\d+(?:\.\d+)?)/)}` : 'Unknown browser'
  const os = /iPhone|iPad|iPod/.test(ua) ? `iOS ${v(/OS (\d+[_\d]*)/).replace(/_/g, '.')}` : /Android/.test(ua) ? `Android ${v(/Android (\d+(?:\.\d+)?)/)}`
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown system'
  return { b, os }
}
const phaseName = () => { try { const id = localStorage.getItem('sim-phase'); return PHASES.find((p) => p.id === id)?.label ?? PHASES[1].label } catch { return PHASES[1].label } }
const pageName = () => (page ? sentence(page.title || page.id) : other)

export type Context = { patient: string; page: string; phase: string; lastDid: string; browser: string; system: string; screen: string; time: string; version: string; errors: string[] }
function context(): Context {
  const { b, os } = browser()
  return {
    patient: `${PATIENT.name} (case ${CASE.id})`,
    page: page ? `${SECTION_LABEL[page.section]} · ${pageName()} (${page.id})` : other,
    phase: phaseName(),
    lastDid: recent[0]?.what ?? 'Nothing yet',
    browser: b, system: os,
    screen: `${window.innerWidth} × ${window.innerHeight}, ${window.devicePixelRatio}x${navigator.maxTouchPoints > 0 ? ', touch' : ''}`,
    time: new Date().toLocaleString(),
    version: 'Simulation prototype v127',
    errors: [...errors],
  }
}

/* ---------- Kept reports (prototype) ---------- */
export type Report = { n: number; target: ReportTarget; reason: string; details?: string[]; medical: boolean; note: string; shot?: string; ctx: Context; auto?: boolean }
const KEY = 'sim-reports'
const read = <T,>(k: string): T[] => { try { return JSON.parse(localStorage.getItem(k) ?? '[]') } catch { return [] } }
const write = (k: string, v: unknown[]) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* full or private */ } }
export const savedReports = (): Report[] => read<Report>(KEY)
function save(r: Report) {
  // Screenshots are big; keep the newest few with theirs.
  write(KEY, [r, ...savedReports()].slice(0, 30).map((x, i) => (i < 3 ? x : { ...x, shot: undefined })))
}
const missingSeen = new Set<string>()
/** 1. Sent without the learner: an asset that didn't load. Once per file per visit. */
export function reportMissing(src: string, what: 'picture' | 'sound' | 'video') {
  if (!src || missingSeen.has(src)) return
  missingSeen.add(src)
  save({ n: Date.now(), auto: true, target: { kind: 'general', what: `${what[0].toUpperCase()}${what.slice(1)} on ${pageName()}`, asset: src }, reason: `A ${what} didn’t load`, medical: false, note: '', ctx: context() })
}


/* ---------- Opening the sheet from anywhere ---------- */
type Open = ReportTarget & { from?: HTMLElement | null }
let open: Open | null = null
let toast: { n: number } | null = null
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
/* 26 Nov (Samyak: "Yes, install it"): the screenshot is taken the moment a report is opened, of the page as the
   learner sees it (the sheet and the prototype bar left out), and ticked by default; they can untick or replace it. */
let shotNow: Promise<string | null> = Promise.resolve(null)
// Every style but animations and transitions: copied as they are, an entrance animation restarts in the picture from
// its first, invisible frame, and the page comes out blank.
let props: string[] | null = null
const stillProps = () => props ??= [...getComputedStyle(document.documentElement)].filter((k) => !/^(animation|transition)/.test(k))
function capture(): Promise<string | null> {
  const w = window.innerWidth, h = window.innerHeight
  const shoot = toJpeg(document.body, {
    quality: 0.72, width: w, height: h, includeStyleProperties: stillProps(), pixelRatio: Math.min(1, 1100 / w), backgroundColor: '#ffffff',
    style: { transform: `translate(${-window.scrollX}px, ${-window.scrollY}px)` },
    filter: (n) => !(n instanceof HTMLElement && (n.classList.contains('oc-rep-ov') || n.classList.contains('cp-jump') || n.classList.contains('cp-jump-show'))),
  }).catch(() => null)
  return Promise.race([shoot, new Promise<null>((r) => setTimeout(() => r(null), 6000))])
}
export function openReport(t: ReportTarget, from?: HTMLElement | null) { shotNow = capture(); open = { ...t, from }; emit() }

/** The small flag on a thing. */
export function ReportFlag({ target, className = '', label }: { target: ReportTarget; className?: string; label?: string }) {
  const name = label ?? `Report a problem${target.what ? ` with ${target.what}` : ''}`
  return (
    <button type="button" className={`oc-flag ${className}`} aria-label={name} title="Report a problem"
      onClick={(e) => { e.stopPropagation(); openReport(target, e.currentTarget) }}>
      <Icon name="flag" size={16} stroke={2} />
    </button>
  )
}

/** Mounted once by the shell: the sheet and the thank-you note. */
export function ReportHost() {
  const t = useSyncExternalStore(subscribe, () => open)
  const note = useSyncExternalStore(subscribe, () => toast)
  const [shown, setShown] = useState<typeof toast>(null)
  useEffect(() => { if (!note) return; setShown(note); const x = setTimeout(() => setShown(null), 4500); return () => clearTimeout(x) }, [note])
  return (
    <>
      {t && <Sheet key={`${t.kind}${t.what}`} target={t} onClose={() => { const f = t.from; open = null; emit(); if (f?.isConnected) f.focus() }} />}
      {shown && createPortal(
        <div className="oc-rep-toast" role="status" key={shown.n}>
          <Icon name="check" size={16} stroke={2.4} />
          <span><strong>Thanks, it’s sent.</strong> The CyberPatient team will look into it.</span>
        </div>, document.body)}
    </>
  )
}

/* ---------- 4. Speak the note: speech to text only ----------
   The viewer's dictation where the page runs as an artifact, else the browser's own speech recognition (the same two
   engines as Talk to Daniel). Only the words land in the box; no recording is kept or sent. Browsers without either
   (Firefox) don't show the mic. */
type Dict = { start: (o?: { language?: string }) => Promise<void>; stop: () => Promise<void>; onPartial: (h: (e: { text: string }) => void) => () => void; onFinal: (h: (e: { text: string }) => void) => () => void; onState: (h: (e: { state: string; reason?: string }) => void) => () => void }
type Rec = { lang: string; continuous: boolean; interimResults: boolean; start: () => void; stop: () => void; abort: () => void; onresult: ((e: { resultIndex: number; results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } } }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
function useDictate(onWords: (settled: string, live: string) => void) {
  const [state, setState] = useState<'off' | 'on' | 'blocked' | 'none'>(canTalk() ? 'off' : 'none')
  const dict = useRef<Dict | null>(null)
  const rec = useRef<Rec | null>(null)
  const settled = useRef('')
  const cb = useRef(onWords); cb.current = onWords
  const lang = (() => { try { return resolveLang(localStorage.getItem(LANG_KEY)) } catch { return 'en-US' } })()
  useEffect(() => {
    const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude
    let offs: (() => void)[] = []
    c?.use?.('dictation').then((d) => {
      if (!d) return
      const D = d as Dict
      dict.current = D
      setState((s) => (s === 'none' ? 'off' : s))
      offs = [
        D.onPartial(({ text }) => cb.current(settled.current, text)),
        D.onFinal(({ text }) => { settled.current = [settled.current, text].filter(Boolean).join(' '); cb.current(settled.current, '') }),
        D.onState(({ state: s, reason }) => { if (s === 'idle') setState(reason === 'not_granted' ? 'blocked' : 'off') }),
      ]
    }).catch(() => {})
    return () => { offs.forEach((f) => f()); rec.current?.abort(); void dict.current?.stop().catch(() => {}) }
  }, [])
  const start = (base: string) => {
    settled.current = base
    if (dict.current) { setState('on'); dict.current.start({ language: lang }).catch((e: { code?: string }) => setState(e.code === 'not_granted' ? 'blocked' : 'off')); return }
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
    const C = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!C) return
    const r = new C(); r.lang = lang; r.continuous = true; r.interimResults = true
    r.onresult = (e) => {
      let live = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript.trim()
        if (e.results[i].isFinal) settled.current = [settled.current, t].filter(Boolean).join(' '); else live += ` ${t}`
      }
      cb.current(settled.current, live.trim())
    }
    r.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setState('blocked') }
    r.onend = () => { rec.current = null; setState((s) => (s === 'on' ? 'off' : s)) }
    rec.current = r
    try { r.start(); setState('on') } catch { /* already on */ }
  }
  const stop = () => { if (dict.current) void dict.current.stop().catch(() => {}); rec.current?.stop(); setState('off') }
  return { state, start, stop }
}

function Sheet({ target, onClose }: { target: Open; onClose: () => void }) {
  const id = useId()
  // 2. Which one: what they did lately. On the exam's flag only exam actions; in the top bar, everything.
  const choices = target.kind === 'exam' ? recent.filter((r) => r.exam) : target.kind === 'general' ? recent : []
  const [about, setAbout] = useState<Recent | null>(target.kind === 'exam' ? choices[0] ?? null : null)
  const sound = !!(about?.sound ?? target.sound)
  const list = reasons(target, sound)
  const [pick, setPick] = useState<Reason | null>(null)
  const [details, setDetails] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [live, setLive] = useState('')
  const [shot, setShot] = useState<string | null>(null)
  const [taking, setTaking] = useState(true)
  const [withShot, setWithShot] = useState(true)
  useEffect(() => { let on = true; shotNow.then((d) => { if (!on) return; setTaking(false); setShot((cur) => cur ?? d) }); return () => { on = false } }, [])
  const [more, setMore] = useState(false)
  const ctx = useRef(context()).current
  const first = useRef<HTMLButtonElement & HTMLInputElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const mic = useDictate((settled, heard) => { setNote(settled); setLive(heard) })
  useEffect(() => { first.current?.focus() }, [])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    // A screenshot can be pasted straight in.
    const p = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); readImg(f) } }
    window.addEventListener('keydown', k); window.addEventListener('paste', p)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('paste', p) }
  }, [onClose])
  const readImg = (f: File) => {
    const r = new FileReader()
    r.onload = () => {
      // Shrink it so it fits in the prototype's storage.
      const img = new Image()
      img.onload = () => {
        const s = Math.min(1, 1000 / img.width), c = document.createElement('canvas')
        c.width = img.width * s; c.height = img.height * s
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        setShot(c.toDataURL('image/jpeg', 0.7)); setWithShot(true)
      }
      img.src = r.result as string
    }
    r.readAsDataURL(f)
  }
  const text = [note, live].filter(Boolean).join(' ')
  const needs = !!pick?.note && !text.trim() && !details.length
  const choose = (r: Reason) => { setPick(r); setDetails([]) }
  const toggle = (d: string) => setDetails((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]))
  const what = about?.what ?? target.what
  const send = () => {
    if (!pick || needs) return
    mic.stop()
    save({ n: Date.now(), target: { kind: target.kind, what, shown: target.shown, sound: sound || undefined, asset: about?.asset ?? target.asset }, reason: pick.t, details: details.length ? details : undefined, medical: !!pick.med, note: text.trim(), shot: withShot && shot ? shot : undefined, ctx })
    toast = { n: Date.now() }
    onClose()
  }
  const rows: [string, string][] = [
    ['Patient', ctx.patient], ['Page', ctx.page], ['Phase', ctx.phase], ['What you last did', ctx.lastDid],
    ...(target.shown ? [['What you saw', target.shown] as [string, string]] : []),
    ['Browser', ctx.browser], ['System', ctx.system], ['Screen', ctx.screen], ['Time', ctx.time],
    ['Errors on the page', ctx.errors.length ? ctx.errors.join('\n') : 'None'],
  ]
  const chips = pick ? detailsFor(pick) : []
  return createPortal(
    <div className="oc-ov oc-rep-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="oc-sheet oc-rep" role="dialog" aria-modal="true" aria-labelledby={`${id}-h`}>
        <button type="button" className="oc-x" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button>
        <div className="oc-sheet-intro">
          <h2 id={`${id}-h`}>{TITLE[target.kind]}</h2>
          {target.what && !choices.length && <p className="oc-rep-what">{target.what}</p>}
        </div>
        {choices.length > 0 && (
          <fieldset className="oc-sheet-set">
            <legend>Which one?</legend>
            <div className="oc-rep-chips" role="group">
              {choices.map((c, i) => (
                <button key={c.what} type="button" ref={i === 0 ? first : undefined} className="oc-rep-chip" aria-pressed={about?.what === c.what}
                  onClick={() => { setAbout(about?.what === c.what ? null : c); setPick(null); setDetails([]) }}>
                  {c.sound && <Icon name="sound" size={14} stroke={2} />}{c.what.replace(/^Asked: /, '“').replace(/^(“.*)$/, '$1”')}
                </button>
              ))}
              {target.kind === 'general' && <button type="button" className="oc-rep-chip" aria-pressed={!about} onClick={() => { setAbout(null); setPick(null) }}>Something else on the page</button>}
            </div>
          </fieldset>
        )}
        <fieldset className="oc-sheet-set">
          <legend>What’s wrong?</legend>
          <div className="oc-rep-rs">
            {list.map((r, i) => (
              <label key={r.t} className={`oc-rep-r ${pick?.t === r.t ? 'oc-rep-on' : ''}`}>
                <input ref={i === 0 && !choices.length ? first : undefined} type="radio" name={`${id}-r`} checked={pick?.t === r.t} onChange={() => choose(r)} />
                <span>{r.t}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {pick && chips.length > 0 && (
          <fieldset className="oc-sheet-set oc-rep-in">
            <legend>More exactly <span>(pick any)</span></legend>
            <div className="oc-rep-chips" role="group">
              {chips.map((d) => <button key={d} type="button" className="oc-rep-chip" aria-pressed={details.includes(d)} onClick={() => toggle(d)}>{details.includes(d) && <Icon name="check" size={14} stroke={2.6} />}{d}</button>)}
            </div>
          </fieldset>
        )}
        {pick && (
          <div className="oc-rep-note oc-rep-in">
            <label htmlFor={`${id}-n`}>{pick.note ? 'Tell us what happened' : pick.med ? 'What should it be?' : 'Anything else?'}{!(pick.note && !details.length) && <span> (optional)</span>}</label>
            <div className={`oc-rep-ta ${mic.state === 'on' ? 'oc-rep-ta-on' : ''} ${mic.state === 'none' ? 'oc-rep-ta-plain' : ''}`}>
              <textarea id={`${id}-n`} rows={3} value={text} readOnly={mic.state === 'on'} onChange={(e) => setNote(e.target.value)}
                placeholder={mic.state === 'on' ? 'Listening…' : mic.state === 'none' ? (pick.med ? 'What you expected, and where it comes from' : 'What you saw, and what you were doing') : 'Type, or press Speak and say it'} />
              {mic.state !== 'none' && (
                <div className="oc-rep-ta-bar">
                <span className="oc-rep-ta-hint">{mic.state === 'on' ? 'Only the words are sent, never the recording.' : mic.state === 'blocked' ? 'The microphone is blocked in your browser’s settings.' : ''}</span>
                <button type="button" className={`oc-rep-mic ${mic.state === 'on' ? 'oc-rep-mic-on' : ''}`} aria-pressed={mic.state === 'on'}
                  onClick={() => (mic.state === 'on' ? mic.stop() : mic.start(note))} disabled={mic.state === 'blocked'}>
                  {mic.state === 'on' ? <><span className="oc-rep-dot" aria-hidden="true" />Stop</> : <><Icon name="mic" size={16} stroke={2} />Speak</>}
                </button>
                </div>
              )}
            </div>
          </div>
        )}
        <div className="oc-rep-shot">
          {taking && !shot ? (
            <p className="oc-rep-sum oc-rep-taking">Taking a screenshot of the page…</p>
          ) : shot ? (
            <div className="oc-rep-shot-on">
              <img src={shot} alt="Screenshot of the page" className={withShot ? '' : 'oc-rep-shot-off'} />
              <div className="oc-rep-shot-c">
                <label className="oc-rep-tick"><input type="checkbox" checked={withShot} onChange={(e) => setWithShot(e.target.checked)} />Include this screenshot</label>
                <button type="button" className="oc-link" onClick={() => file.current?.click()}>Use a different one</button>
              </div>
            </div>
          ) : (
            <button type="button" className="oc-rep-add" onClick={() => file.current?.click()}>
              <Icon name="plus" size={16} stroke={2.2} /><span>Add a screenshot <small>(optional, or paste one)</small></span>
            </button>
          )}
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) readImg(f); e.target.value = '' }} />
        </div>
        <div className="oc-rep-ctx">
          <button type="button" className="oc-rep-more" aria-expanded={more} onClick={() => setMore(!more)}>
            <Icon name={more ? 'chevD' : 'chevR'} size={14} stroke={2.2} />Sent with your report
          </button>
          {!more && <p className="oc-rep-sum">{ctx.patient.replace(/ \(.*/, '')} · {ctx.page.replace(/^.* · /, '').replace(/ \(.*/, '')} · {ctx.browser} on {ctx.system}</p>}
          {more && <dl className="oc-rep-dl">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </div>
        <div className="oc-sheet-foot oc-rep-foot">
          <button type="button" className="oc-btn oc-btn-2" onClick={onClose}>Cancel</button>
          <button type="button" className="oc-btn" disabled={!pick || needs} onClick={send}>Send report</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** Prototype only: what the team would get in Slack, one message per report. Medical accuracy and bugs go to
    different channels so the doctors only see theirs. */
export function SentReports({ onClose }: { onClose: () => void }) {
  const [all, setAll] = useState(savedReports)
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return createPortal(
    <div className="oc-ov" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="oc-sheet oc-rep oc-rep-sent" role="dialog" aria-modal="true" aria-label="Reports sent">
        <button type="button" className="oc-x" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button>
        <div className="oc-sheet-intro">
          <h2>Reports sent ({all.length})</h2>
          <p>Prototype only: each one as the Slack message it would become.</p>
        </div>
        {!all.length && <p className="oc-rep-sum">No reports yet. Use a flag, or Report a problem in the top bar.</p>}
        <ol className="oc-rep-list">
          {all.map((r) => (
            <li key={r.n}>
              <p className="oc-rep-ch">{r.medical ? '#oncall-medical' : '#oncall-bugs'}{r.auto ? ' · found automatically' : ''}</p>
              <p className="oc-rep-t"><strong>{r.reason}</strong>{r.target.what ? ` · ${r.target.what}` : ''}</p>
              {r.details && <p className="oc-rep-q">{r.details.join(' · ')}</p>}
              {r.note && <p className="oc-rep-q">“{r.note}”</p>}
              <dl className="oc-rep-dl">
                {([['Patient', r.ctx.patient], ['Page', r.ctx.page], ['Phase', r.ctx.phase], ['Last did', r.ctx.lastDid], ...(r.target.shown ? [['Saw', r.target.shown]] : []),
                  ...(r.target.asset ? [['File', r.target.asset]] : []),
                  ['Device', `${r.ctx.browser} · ${r.ctx.system} · ${r.ctx.screen}`], ['Time', r.ctx.time], ['Errors', r.ctx.errors.length ? r.ctx.errors.join('\n') : 'None']] as [string, string][])
                  .map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              {r.shot && <img className="oc-rep-img" src={r.shot} alt="Screenshot sent with the report" />}
            </li>
          ))}
        </ol>
        <div className="oc-sheet-foot">
          {all.length > 0 && <button type="button" className="oc-btn oc-btn-2" onClick={() => { write(KEY, []); setAll([]) }}>Clear all</button>}
          <button type="button" className="oc-btn" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
