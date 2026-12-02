// Text to speech for the prototype, using the browser's own voices.
// Production swaps in recorded or generated voice clips (see docs/current/11_Backend_Handoff.md). Grace's fixed lines
// already play from her recording (graceClips.ts, 1 Dec).
import { GRACE_CLIPS } from './graceClips'
export type Voice = 'Female' | 'Male'

const FEMALE = /female|zira|samantha|victoria|karen|susan|hazel|aria|jenny|libby|sonia|moira|tessa|fiona|linda|catherine|heather|natasha|clara|emma|ava|allison/i
const MALE = /\bmale|david|daniel|alex|fred|guy|mark|george|ryan|thomas|oliver|arthur/i

export const canSpeak = () => typeof window !== 'undefined' && !!window.speechSynthesis

/** `on.start` fires when the voice actually starts; `on.word` at each word with its position in `text` (1 Dec: they
 *  drive Grace's talking mouth in the welcome). Not every browser voice sends word events. */
export type SpeakCues = { start?: () => void; word?: (charIndex: number) => void }

/* 1 Dec (Samyak: "it starts talking and then pauses"): the browser's speech engine is shared by every page in the
   browser (in the Claude app: every artifact and preview), so another page speaking or stopping cuts ours off with an
   "interrupted" error. `gen` counts our own starts and stops: an interruption we didn't cause is someone else's, and
   she carries on from the word she was on (up to 3 times) instead of going quiet. */
let gen = 0
const voiceFor = (synth: SpeechSynthesis, v: Voice) => {
  const en = synth.getVoices().filter((x) => x.lang.startsWith('en'))
  return en.find((x) => (v === 'Female' ? FEMALE.test(x.name) && !/\bmale/i.test(x.name.replace(/female/i, '')) : MALE.test(x.name) && !/female/i.test(x.name)))
}

/* 1 Dec (Samyak: "Saved, cut them"): Grace's recorded voice. A line in GRACE_CLIPS plays as its stretch of her
   ElevenLabs recording (public/audio/grace/), with the same cues as the browser voice: start when it plays, a word cue
   as it goes (from how far through the line it is), onEnd when it ends or is stopped. A file that won't load falls
   back to the browser voice; a play the browser blocks (no click on the page yet) ends at once, like a blocked voice. */
/* Recorded pieces that aren't lines of their own: "<file>|<start>|<end>". The welcome's hello is the first stretch of
   her onboarding intro (intro-01, up to the pause after "the charge nurse."); re-measure it if that line is re-recorded. */
const PIECES: Record<string, string> = { 'Hi, I’m Grace, the charge nurse.': 'onboarding|0.00|2.25' }
const ALL: Record<string, string> = { ...GRACE_CLIPS, ...PIECES }
const KEYS = Object.keys(ALL).sort((a, b) => b.length - a.length)
/** The stretches a line is made of: one clip, or recorded pieces in a row (the welcome's hello, then its line). */
function clipsFor(text: string): { ref: string; at: number; len: number }[] | null {
  const t = text.trim()
  const out: { ref: string; at: number; len: number }[] = []
  let at = 0
  while (at < t.length) {
    const rest = t.slice(at)
    const k = KEYS.find((c) => rest.startsWith(c))
    if (!k) return null
    out.push({ ref: ALL[k], at, len: k.length })
    at += k.length
    while (t[at] === ' ') at++
  }
  return out.length ? out : null
}

let clip: { a: HTMLAudioElement; stop: () => void } | null = null
function playClip(parts: { ref: string; at: number; len: number }[], text: string, onEnd: () => void, on: SpeakCues, fallback: () => void) {
  const words: number[] = []
  text.replace(/\S+/g, (_m, i: number) => { words.push(i); return '' })
  let over = false, started = false, word = -1, k = 0
  const finish = () => { if (over) return; over = true; const a = clip?.a; clip = null; a?.pause(); onEnd() }
  const next = () => {
    if (over) return
    if (k >= parts.length) { finish(); return }
    const p = parts[k++]
    const [file, from, to] = p.ref.split('|')
    const start = Number(from), end = Number(to)
    const a = new Audio(`audio/grace/${file}.mp3#t=${from},${to}`)
    let moved = false
    const onward = () => { if (moved || over) return; moved = true; next() }
    clip = { a, stop: finish }
    a.onplaying = () => { if (!started) { started = true; on.start?.() } }
    a.ontimeupdate = () => {
      if (over || moved) return
      const c = p.at + Math.max(0, (a.currentTime - start) / (end - start)) * p.len
      let w = 0
      for (const x of words) if (x <= c) w = x
      if (w !== word) { word = w; on.word?.(w) }
      if (a.currentTime >= end) { a.pause(); onward() }
    }
    // The #t= end pauses it there; a pause mid-line is the tour's Pause, which resumes it.
    a.onpause = () => { if (a.currentTime >= end - 0.15) onward() }
    a.onended = onward
    a.onerror = () => { if (over) return; over = true; clip = null; fallback() }
    a.play().catch((e: DOMException) => { if (e?.name !== 'AbortError') finish() })
  }
  next()
}

/** Speaks `text` in a female or male voice. Returns false when the browser can't speak. Grace's recorded lines
 *  (GRACE_CLIPS) play from her recording. */
export function speak(text: string, v: Voice, onEnd: () => void = () => {}, rate = 0.98, on: SpeakCues = {}): boolean {
  const parts = v === 'Female' ? clipsFor(text) : null
  if (parts) {
    gen++
    if (canSpeak()) window.speechSynthesis.cancel()
    clip?.stop()
    playClip(parts, text.trim(), onEnd, on, () => { speakTts(text, v, onEnd, rate, on) })
    return true
  }
  clip?.stop()
  return speakTts(text, v, onEnd, rate, on)
}

function speakTts(text: string, v: Voice, onEnd: () => void, rate: number, on: SpeakCues): boolean {
  const synth = canSpeak() ? window.speechSynthesis : undefined
  if (!synth) { onEnd(); return false }
  gen++
  synth.cancel()
  const mine = gen
  let tries = 0
  let started = false
  const say = (from: number) => {
    const u = new SpeechSynthesisUtterance(text.slice(from))
    const match = voiceFor(synth, v)
    if (match) u.voice = match
    else u.pitch = v === 'Female' ? 1.25 : 0.75
    u.rate = rate
    let last = from
    u.onstart = () => { if (from === 0 && !started) { started = true; on.start?.() } }
    u.onboundary = (e) => { if (e.name === 'word' || e.name === undefined) { last = from + e.charIndex; on.word?.(last) } }
    u.onend = () => onEnd()
    u.onerror = (e) => {
      // Cut off by another page (nothing here started or stopped speech since): pick up from the word she was on.
      // Stopped by this app: it ends as before, and the caller decides what that means.
      if (e.error === 'interrupted' && gen === mine && started && tries < 3 && last < text.length - 1) {
        tries++
        window.setTimeout(() => { if (gen === mine) say(last); else onEnd() }, 150)
        return
      }
      onEnd()
    }
    keep.add(u)
    u.addEventListener('end', () => keep.delete(u))
    u.addEventListener('error', () => keep.delete(u))
    synth.speak(u)
  }
  say(0)
  return true
}
/** Chrome can drop an utterance it holds no reference to, and with it its events. */
const keep = new Set<SpeechSynthesisUtterance>()

export const stopSpeaking = () => { clip?.stop(); if (canSpeak()) { gen++; window.speechSynthesis.cancel() } }
/** Holds her mid-sentence and carries on (the tour's Pause), recorded or browser voice. */
export const pauseSpeaking = () => { if (clip) clip.a.pause(); else if (canSpeak()) window.speechSynthesis.pause() }
export const resumeSpeaking = () => { if (clip) clip.a.play().catch(() => clip?.stop()); else if (canSpeak()) window.speechSynthesis.resume() }

/** Grace's voice in the welcome and in her Show me around tours (1 Dec; Samyak: "here as well, the nurse can talk…
 *  like sprite animation as well as the audio"): on unless the learner turned it off, one setting for both. Her chat
 *  has its own (Settings, Read messages aloud). */
const GRACE_VOICE_KEY = 'oncall-grace-voice'
export const readGraceVoice = () => { try { return localStorage.getItem(GRACE_VOICE_KEY) !== 'off' } catch { return true } }
export const saveGraceVoice = (on: boolean) => { try { localStorage.setItem(GRACE_VOICE_KEY, on ? 'on' : 'off') } catch { /* private window */ } }
