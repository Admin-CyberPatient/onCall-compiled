// Hands-free talking for AI history taking (25 Nov). Samyak: clicking the mic to start, again to stop, waiting, and
// clicking again is too cumbersome; it should feel like a real conversation, and many learners aren't native English
// speakers. So, like a voice call (Google Search Live, Meta AI, ChatGPT voice; Discord's "voice activity" mode):
// - One click opens the mic for the whole history. It stays open until you End or Mute.
// - Your turn ends when you pause long enough (turnWait below: a finished question goes quickly, an unfinished
//   sentence waits). After it goes there's a short moment before he answers; keep talking in it and he waits, and your
//   words join the question (GRACE_MS). No countdown and nothing to click in time.
// - While the patient answers, the mic stops listening (so it doesn't hear him), then opens again by itself.
// - Several guesses at what you said are kept, and the one that best matches the case wins (aiPatient.replyToSpeech).
// - You choose your English (Canada, India, Nigeria…): the recogniser then expects your accent.
// Prototype: the browser's own speech recognition (Chrome and Edge). Production: a streaming speech-to-text service
// with voice activity detection. See 11_Backend_Handoff.md.
import { useCallback, useEffect, useRef, useState } from 'react'

export type TalkState = 'off' | 'listening' | 'hearing' | 'sending' | 'answering' | 'muted' | 'blocked' | 'unsupported'
export const PAUSE_MS = 1800

/* When is a turn over? (25 Nov, Samyak: students think while they talk and pause mid-sentence, and a countdown you
   have to beat with a Wait button makes them panic; a longer wait for everyone makes normal talk slow.) So the wait
   reads the words as well as the silence, with cheap rules, no AI:
   1. A finished question ("What's your name?", "Do you smoke") goes quickly: about 1 s (longer if you've shown you
      pause mid-question, up to 2 s).
   2. An unfinished sentence (ending on "and", "the", "your", "do you", "um"…) waits 4 s.
   3. Anything else waits 1.4 × your longest mid-turn pause, between 1.8 and 3.5 s, and a very short start 2.6 s.
   If it still goes too soon, carrying on talking takes it back (GRACE_MS), so no rule has to be perfect. */
const QUESTION = /^(what|whats|what's|when|where|how|why|who|whose|which|do|does|did|is|are|was|were|have|has|had|can|could|would|will|should|any|tell me|describe|explain)\b/i
export const GRACE_MS = 900
const DANGLING = /\b(and|or|but|so|because|cause|like|um+|uh+|uhm|er+|hmm+|the|a|an|to|of|for|with|about|from|in|on|at|by|your|you|any|is|are|was|were|do|does|did|have|has|had|can|could|would|will|how|what|when|where|which|who|why|if|that|this|my|i|i'm|it|there|also|just|then|maybe|kind of|sort of)$/i
export function turnWait(text: string, learnedGap: number): number {
  const base = Math.min(3500, Math.max(PAUSE_MS, learnedGap * 1.4))
  const t = text.trim().replace(/[.,!?…]+$/, '')
  const n = t.split(/\s+/).filter(Boolean).length
  if (DANGLING.test(t)) return 4000
  if (n >= 3 && (QUESTION.test(t) || /\?\s*$/.test(text))) return Math.min(2000, Math.max(1000, learnedGap))
  if (n < 3) return Math.max(base, 2600)
  return base
}

/** "Your English" (25 Nov): Automatic uses the computer's own English if it has one (en-IN on a computer set to
 *  English (India)), else US English. Chosen once on the setup screen, not on the history screen. */
export const LANG_KEY = 'sim-ai-lang'
export const resolveLang = (pref: string | null): string => {
  if (pref && pref !== 'auto') return pref
  const en = (navigator.languages ?? [navigator.language]).find((l) => /^en-[A-Z]{2}$/i.test(l))
  return en ?? 'en-US'
}
export const ACCENTS: { lang: string; label: string }[] = [
  { lang: 'auto', label: 'Automatic' },
  { lang: 'en-CA', label: 'Canada' }, { lang: 'en-US', label: 'United States' }, { lang: 'en-GB', label: 'United Kingdom' },
  { lang: 'en-IN', label: 'India' }, { lang: 'en-PK', label: 'Pakistan' }, { lang: 'en-PH', label: 'Philippines' },
  { lang: 'en-NG', label: 'Nigeria' }, { lang: 'en-KE', label: 'Kenya' }, { lang: 'en-ZA', label: 'South Africa' },
  { lang: 'en-AU', label: 'Australia' },
]

/* The Web Speech API isn't in TypeScript's DOM types; this is the part we use. */
type Alt = { transcript: string }
type Result = { isFinal: boolean; length: number; [i: number]: Alt }
type RecEvent = { resultIndex: number; results: { length: number; [i: number]: Result } }
type Rec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number
  start: () => void; stop: () => void; abort: () => void
  onresult: ((e: RecEvent) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null
}
const RecCtor = (): (new () => Rec) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}
export const canTalk = () => !!RecCtor()
/** The artifact viewer's dictation (see the artifact's `dictation` capability). */
type Dictation = {
  start: (o?: { language?: string }) => Promise<void>; stop: () => Promise<void>
  onPartial: (h: (e: { text: string }) => void) => () => void
  onFinal: (h: (e: { text: string }) => void) => () => void
  onState: (h: (e: { state: string; reason?: string }) => void) => () => void
}

/** onTurn gets every guess at what was said (best first) and returns a promise that settles when the patient has
 *  finished answering; the mic opens again after that. */
export function useTalk(lang: string, onTurn: (guesses: string[]) => Promise<void>, autoAsk = false) {
  const [state, setState] = useState<TalkState>(canTalk() ? 'off' : 'unsupported')
  const [live, setLive] = useState('') // what you're saying, as it's heard
  const [level, setLevel] = useState(0) // 0–1, how loud the mic is, for the bars
  const rec = useRef<Rec | null>(null)
  const want = useRef<'on' | 'off' | 'muted' | 'paused'>('off') // what the mic should be doing
  const timer = useRef(0)
  const guesses = useRef<string[]>([])
  const stream = useRef<MediaStream | null>(null)
  const raf = useRef(0)
  const turnRef = useRef(onTurn)
  const commitRef = useRef<() => void>(() => {})
  turnRef.current = onTurn
  // Your question is a draft until you ask it (25 Nov, Samyak: questions are scarce, so nothing is asked on a timer
  // unless you turn on "Ask when I pause"). base: the draft so far, edited or carried over; new speech adds to it.
  // frozen: you're editing the draft by hand, so what the mic hears is ignored until you leave the box.
  const base = useRef('')
  const frozen = useRef(false)
  const draft = useRef('')
  const auto = useRef(autoAsk); auto.current = autoAsk
  const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(' ')
  const show = (t: string) => { draft.current = t; setLive(t) }

  const clearTimer = () => { window.clearTimeout(timer.current); timer.current = 0 }
  const [wait, setWait] = useState(PAUSE_MS) // how long this pause will wait, for the bar
  const [holding, setHolding] = useState(false) // Wait was pressed: no auto-send until you speak again
  const held = useRef(false)
  const lastHeard = useRef(0)
  const learned = useRef(0) // your longest pause that didn't end a turn, in ms
  // Something new was heard: restart the wait, learning from the gap since the last word.
  const lastText = useRef('')
  // The moment after a spoken question goes and before he answers (Ask when I pause): sent holds its words.
  const grace = useRef(0)
  const [sent, setSent] = useState('')
  const sentRef = useRef('')
  const words = (t: string) => t.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean).length
  const clearGrace = () => { window.clearTimeout(grace.current); grace.current = 0; setSent('') }
  const schedule = (text: string) => {
    // The recogniser can repeat the same words (and a final copy of them) while you're silent. That isn't speech,
    // so it mustn't restart the wait: otherwise the bar sits full and the question never goes (25 Nov).
    if (text === lastText.current && (timer.current || held.current)) return
    // Just after it went, only more words count as carrying on (the final copy of the same words often comes back
    // with a capital or a question mark). Then he waits, and the new words join the question.
    if (grace.current) {
      if (words(text) <= words(sentRef.current)) return
      window.clearTimeout(grace.current); grace.current = 0; setSent(''); sentRef.current = ''
    }
    lastText.current = text
    const now = performance.now()
    const gap = lastHeard.current ? now - lastHeard.current : 0
    if (gap > 500 && gap < 6000) learned.current = Math.max(learned.current, gap)
    lastHeard.current = now
    held.current = false; setHolding(false)
    if (!auto.current) return // a draft: it waits for you to ask
    const ms = turnWait(text, learned.current)
    setWait(ms)
    clearTimer()
    timer.current = window.setTimeout(() => commitRef.current(), ms)
  }

  const listen = useCallback(() => {
    const C = RecCtor()
    if (!C) return
    const r = new C()
    r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 5
    guesses.current = base.current ? [base.current] : []
    r.onresult = (e) => {
      if (frozen.current) return
      // Rebuild the whole turn so far: the final pieces plus what's still being heard. For guesses, the last
      // final piece's alternatives are swapped in turn (earlier pieces keep their best guess).
      let fixed = '', heard = ''
      let lastAlts: string[] = []
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) {
          fixed += res[0].transcript
          lastAlts = Array.from({ length: res.length }, (_, k) => res[k].transcript)
        } else heard += res[0].transcript
      }
      const said = (fixed + heard).trim()
      if (!said) return
      const text = join(base.current, said)
      const head = fixed.slice(0, fixed.length - (lastAlts[0]?.length ?? 0))
      guesses.current = heard.trim() ? [text] : lastAlts.map((a) => join(base.current, head + a))
      show(text)
      setState('sending')
      schedule(text)
    }
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { want.current = 'off'; setState('blocked') }
    }
    r.onend = () => {
      rec.current = null
      // Browsers end a session after a long silence; reopen it while the call is on, keeping the draft.
      if (want.current === 'on' && !timer.current && !frozen.current) { base.current = draft.current; listen() }
    }
    rec.current = r
    try { r.start(); setState('listening') } catch { /* already started */ }
  }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const stopRec = () => { const r = rec.current; rec.current = null; if (r) { r.onend = null; r.abort() } }

  // In the published artifact the page can't open the microphone itself; the viewer's platform does it for us
  // (the `dictation` capability), so that engine is used when it's there. It keeps listening through his answer
  // (starting it again needs a click), and what it hears while he answers is ignored.
  const dict = useRef<Dictation | null>(null)
  const settled = useRef('')
  const ownStops = useRef(0) // stops we asked for whose "idle" hasn't come back yet
  const stopDict = () => { if (!dict.current) return; ownStops.current++; void dict.current.stop().catch(() => {}) }
  const pulse = useRef(0)
  useEffect(() => {
    const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude
    if (!c?.use) return
    let offs: (() => void)[] = []
    c.use('dictation').then((d) => {
      if (!d) return
      const D = d as Dictation
      dict.current = D
      setState((s) => (s === 'unsupported' ? 'off' : s))
      const heard = (partial: string) => {
        if (want.current !== 'on' || frozen.current) return
        const text = join(settled.current, partial)
        if (!text) return
        guesses.current = [text]
        show(text); setState('sending')
        setLevel(0.8); window.clearTimeout(pulse.current); pulse.current = window.setTimeout(() => setLevel(0.2), 250)
        schedule(text)
      }
      offs = [
        D.onPartial(({ text }) => heard(text)),
        D.onFinal(({ text }) => { if (want.current !== 'on' || frozen.current) return; settled.current = join(settled.current, text); heard('') }),
        D.onState(({ state: s, reason }) => {
          // Listening when we don't want it (a start that landed after you stopped): stop it, so it never hears you unseen.
          if (s === 'listening' && (want.current === 'off' || want.current === 'muted')) { stopDict(); return }
          if (s !== 'idle') return
          // The late "idle" of a stop we asked for: if a new session has started since, it isn't about that one.
          if (reason === 'stopped' && ownStops.current > 0) { ownStops.current--; if (want.current === 'on' || want.current === 'paused') return }
          if (reason === 'not_granted') { want.current = 'off'; setState('blocked') }
          else if (reason === 'unavailable') { want.current = 'off'; dict.current = null; setState(canTalk() ? 'off' : 'unsupported') }
          else if (want.current !== 'muted') { want.current = 'off'; clearTimer(); setLive(''); setState('off') }
        }),
      ]
    }).catch(() => {})
    return () => offs.forEach((f) => f())
  }, [])

  // Ask when I pause: the question goes, and for GRACE_MS the mic still listens; speaking takes it back (schedule).
  const commit = useCallback(() => {
    clearTimer()
    if (!guesses.current.filter(Boolean).length) return
    if (!auto.current || frozen.current) return void finishRef.current()
    setSent(draft.current); sentRef.current = draft.current
    grace.current = window.setTimeout(() => { grace.current = 0; void finishRef.current() }, GRACE_MS)
  }, [])
  const finish = useCallback(async () => {
    clearTimer(); window.clearTimeout(grace.current); grace.current = 0; setSent('')
    const said = guesses.current.filter(Boolean)
    show(''); settled.current = ''; base.current = ''; frozen.current = false; guesses.current = []; lastHeard.current = 0; lastText.current = ""; held.current = false; setHolding(false)
    if (!said.length) return
    want.current = 'paused'
    if (!dict.current) stopRec()
    setState('answering')
    await turnRef.current(said)
    if (want.current === 'paused') {
      want.current = 'on'; settled.current = ''
      if (dict.current) setState('listening'); else listen()
    }
  }, [listen])
  const finishRef = useRef(finish); finishRef.current = finish
  commitRef.current = commit

  // Mic level for the bars (a separate, silent stream; recognition has its own).
  const meter = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      // You stopped (or switched to Type) while the browser was still opening the mic: close it, don't keep it.
      if (want.current === 'off') { s.getTracks().forEach((t) => t.stop()); return }
      stream.current = s
      const ctx = new AudioContext()
      const an = ctx.createAnalyser(); an.fftSize = 256
      ctx.createMediaStreamSource(s).connect(an)
      const buf = new Uint8Array(an.frequencyBinCount)
      const tick = () => {
        an.getByteTimeDomainData(buf)
        let sum = 0
        for (const v of buf) sum += (v - 128) ** 2
        const l = Math.round(Math.min(1, Math.sqrt(sum / buf.length) / 30) * 10) / 10 // tenths, so it re-renders only on a real change
        setLevel((x) => (x === l ? x : l))
        raf.current = requestAnimationFrame(tick)
      }
      tick()
    } catch { setState('blocked'); want.current = 'off' }
  }
  const unmeter = () => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setLevel(0) }

  // Called straight from the click (the platform's dictation needs the click itself; nothing is awaited first).
  const openDict = () => {
    const D = dict.current!
    want.current = 'on'; settled.current = base.current; setState('listening')
    D.start({ language: lang }).catch((e: { code?: string }) => {
      if (e.code === 'not_granted') { want.current = 'off'; setState('blocked') }
      else if (e.code !== 'stopped') { want.current = 'off'; setState('off') }
    })
  }
  const start = () => { if (dict.current) return openDict(); if (!canTalk()) return; want.current = 'on'; listen(); meter() }
  const end = () => {
    const was = want.current // ending when nothing is on (e.g. switching mode) must not send a stop
    want.current = 'off'; clearTimer(); clearGrace(); settled.current = ''; base.current = ''; frozen.current = false
    if (dict.current) { if (was !== 'off') stopDict() } else { stopRec(); unmeter() }
    show(''); setState(dict.current || canTalk() ? 'off' : 'unsupported')
  }
  const mute = () => {
    if (want.current === 'muted') { if (dict.current) return openDict(); want.current = 'on'; listen(); return }
    // Muting keeps your draft; speaking after you unmute adds to it.
    want.current = 'muted'; clearTimer(); clearGrace(); base.current = draft.current; settled.current = draft.current
    if (dict.current) stopDict(); else stopRec()
    setState('muted')
  }
  const sendNow = () => { if (guesses.current.filter(Boolean).length) void finish() }
  // A hold isn't a pause to learn from, so the gap it makes is forgotten.
  const hold = () => { if (!timer.current) return; clearTimer(); held.current = true; setHolding(true); lastHeard.current = 0 }
  const discard = () => {
    clearTimer(); clearGrace(); guesses.current = []; settled.current = ''; base.current = ''; frozen.current = false; lastText.current = ''; show('')
    if (want.current === 'on') setState('listening')
    if (!dict.current) { stopRec(); if (want.current === 'on') listen() }
  }
  /** You're typing into the draft: the mic stops adding to it. */
  const edit = (t: string) => {
    clearTimer()
    if (!frozen.current) { frozen.current = true; if (!dict.current) stopRec() }
    base.current = t; settled.current = t; guesses.current = t.trim() ? [t.trim()] : []; show(t)
  }
  /** You've left the box: speaking adds to what you typed. */
  const unfreeze = () => {
    if (!frozen.current) return
    frozen.current = false
    base.current = draft.current; settled.current = draft.current
    if (want.current === 'on' && !dict.current) listen()
  }
  /** Ask what's in the draft now. */
  const ask = () => { if (draft.current.trim()) { guesses.current = guesses.current.length ? guesses.current : [draft.current.trim()]; void commitRef.current() } }

  // A new language takes effect on the next turn; leaving the page ends the call.
  useEffect(() => () => { want.current = 'off'; clearTimer(); stopRec(); unmeter(); if (dict.current) void dict.current.stop().catch(() => {}) }, [])

  return { state, live, sent, level, wait, holding, start, end, mute, sendNow, hold, discard, edit, unfreeze, ask, on: state !== 'off' && state !== 'unsupported' && state !== 'blocked' }
}

/* ---------- The patient's voice ---------- */
let voice: SpeechSynthesisVoice | null = null
const pickVoice = () => {
  const en = window.speechSynthesis?.getVoices().filter((v) => v.lang.startsWith('en')) ?? []
  voice = en.find((v) => /\bmale|david|daniel|mark|guy|george|ryan|christopher/i.test(v.name) && !/female/i.test(v.name)) ?? en[0] ?? null
}
/** Says the patient's answer aloud; resolves when he's finished (or straight away with no speech engine). */
export function speak(text: string): Promise<void> {
  const ss = window.speechSynthesis
  if (!ss) return new Promise((r) => window.setTimeout(r, 900))
  if (!voice) pickVoice()
  return new Promise((resolve) => {
    ss.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice; u.rate = 0.98
    const done = () => { window.clearTimeout(guard); resolve() }
    // Some browsers never fire onend; give up after a generous reading time.
    const guard = window.setTimeout(done, 1500 + text.length * 90)
    u.onend = done; u.onerror = done
    ss.speak(u)
  })
}
export const hush = () => window.speechSynthesis?.cancel()
