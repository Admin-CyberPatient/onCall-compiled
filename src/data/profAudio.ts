// Recorded voice for the professor's walkthrough (18 Nov, Samyak: "I give you back the 11 Labs audio file, and you use
// that instead of the text to speech"). Made by hand in ElevenLabs from each patient's audio/<patient>/SCRIPT.md and
// copied into src/assets/audio/<patient>/ (bundled into the published page). Two ways in:
// - One file per step (Peter White, the first trial): 00-preamble.mp3, 01-…, numbered in walkthrough order.
// - One file for the whole walkthrough (18 Nov, Samyak: "it's annoying to go in 11 labs and save them one by one…
//   unless you can make do with one full chunk"): full.mp3 (or full-1.mp3, full-2.mp3… if it had to be made in parts),
//   every line read in order with a pause between them. The page finds the pauses and cuts it into steps (cuesOf).
// - All six patients in one recording (19 Nov, Samyak: "I don't want to download and rename like 25 different files"):
//   audio/ALL_SCRIPT.txt read in ElevenLabs Studio as all.mp3, split by scripts/split-walkthrough-audio into each
//   patient's full.mp3 at 32 kbps mono (a full-quality 36-minute file is too big for the published page).
// Any step without a recording uses the browser voice, as does any patient without a folder.
// Production: clips generated from the script on the server and stored per step (docs/current/11_Backend_Handoff.md).
import { focusOpening } from './focusVoice'

// 19 Nov: 'read', the Reading tab (his line and each reading), comes after Documentation, before Wrapping up.
type Sec = 'intro' | 'hx' | 'ex' | 'dm' | 'mg' | 'tx' | 'doc' | 'read' | 'outro'
const ORDER: Sec[] = ['intro', 'hx', 'ex', 'dm', 'mg', 'tx', 'doc', 'read', 'outro']

// 19 Nov (Samyak: "maybe there should be something that the professor can say for the ending before we… stop the voice
// call"; option 1): one sign-off, the same for every patient, so it's recorded once and shared:
// src/assets/audio/_shared/sign-off.mp3 (script: audio/_shared/SIGN-OFF.txt).
export const SIGN_OFF = 'That’s everything from me. I’ll see you after your next patient.'
const SIGN = import.meta.glob('../assets/audio/_shared/sign-off.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const signOffClip: string | undefined = Object.values(SIGN)[0]
/** Whether he says the sign-off: always with the browser voice; on a recorded walkthrough only once its clip exists,
 *  so his recorded voice never hands over to the browser's for the last line. */
export const hasSignOff = (opening: string | undefined) => !setFor(opening) || !!signOffClip

// 20 Nov (Samyak: "you dont need to refer to them individually, just mention that aside from the external links i
// recommended, i also recommend to check out these resources in the library"): one line, the same for every patient, so
// like the sign-off it's one shared clip: src/assets/audio/_shared/library.mp3 (script: audio/_shared/LIBRARY.txt).
// The words are LIBRARY_LINE in data/reading.ts.
const LIB = import.meta.glob('../assets/audio/_shared/library.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const libraryClip: string | undefined = Object.values(LIB)[0]
/** Whether he says the library line: always with the browser voice; on a recorded walkthrough once its clip exists. */
export const hasLibraryLine = (opening: string | undefined) => !setFor(opening) || !!libraryClip

/** A stretch of a recording: a whole file, or `from`–`to` seconds of one. */
export interface Seg { src: string; from?: number; to?: number }

interface ClipSet {
  /** Matched by the start of the Whole visit opening, like the spoken script (profSpoken.ts). */
  opening: string
  /** Each section's first line number (0 is the preamble) and how many steps it had when the script was written. */
  secs: Record<Sec, [first: number, steps: number]>
  /** One file per line, by line number. */
  clips?: Record<number, string>
  /** One recording of every line, in order (in parts if it had to be split); cut at its pauses. */
  whole?: string[]
}

/** Line numbers from each section's step count, in walkthrough order, after the preamble (line 0). */
function layout(counts: number[]): ClipSet['secs'] {
  let n = 1
  return Object.fromEntries(ORDER.map((s, i) => { const at: [number, number] = [n, counts[i]]; n += counts[i]; return [s, at] })) as ClipSet['secs']
}
const lines = (set: ClipSet) => ORDER.reduce((t, s) => t + set.secs[s][1], 1)

// One-file recordings, any patient: src/assets/audio/<patient id>/full.mp3 (or full-1.mp3, full-2.mp3…).
const WHOLE = import.meta.glob('../assets/audio/*/full*.mp3', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const wholeOf = (id: string) => Object.keys(WHOLE).filter((p) => p.split('/').slice(-2, -1)[0] === id).sort().map((p) => WHOLE[p])

/** Steps per section when each script was written: Whole visit, History, Exam, Decisions, Management, Treatment,
 *  Documentation, Reading, Wrapping up. A section that has since changed its number of steps uses the browser voice. */
const COUNTS: Record<string, number[]> = {
  'peter-white': [2, 4, 4, 3, 3, 4, 6, 3, 1],
  'shadi-maha': [2, 5, 4, 3, 4, 5, 4, 2, 1],
  'muhanad-kattan': [2, 5, 5, 3, 3, 3, 5, 2, 1],
  'emiliano-paris': [2, 4, 2, 3, 4, 5, 5, 2, 1],
  'melissa-moore': [2, 5, 4, 2, 3, 5, 4, 2, 1],
  'adha-hunt': [2, 3, 2, 2, 2, 2, 2, 4, 1],
}

const SETS: ClipSet[] = [
  // 19 Nov: Peter's 28 clips are retired (six of them say "Something for next time", now his recommendation). He now has
  // a two-part recording of the new script (full-1.mp3, full-2.mp3: audio/peter-white/SCRIPT-1.txt and -2.txt, read on
  // Eleven Multilingual v2, since v3 and v4 ignore <break> tags), re-encoded at the export's own quality (44.1 kHz, 128 kbps mono; Samyak: 32 kbps "sounds really bad") with each line levelled to the same loudness (v2 drifts about 20 dB quieter over a long take) and each line break stretched
  // to 2.5 s so the cut can't mistake a pause inside a line for one. The old clips stay in src/assets/audio/peter-white/.
  ...Object.entries(COUNTS).flatMap(([id, counts]) => {
    const whole = wholeOf(id)
    const opening = focusOpening(id)
    return whole.length && opening ? [{ opening, secs: layout(counts), whole }] : []
  }),
]

const setFor = (opening: string | undefined) => (opening ? SETS.find((s) => opening.startsWith(s.opening)) : undefined)

/** Whether this walkthrough has a recording to get ready (cutting a one-file recording takes a moment). */
export function warmUp(opening: string | undefined) {
  const set = setFor(opening)
  if (set?.whole) void cutsOf(set)
}

/** The recording for step `j` of a section, with the preamble first when `pre`; null when there's none (the browser
 *  voice reads it). Only while the section still has the number of steps the script was written for, so an edited
 *  debrief never plays a line against the wrong point. A promise while a one-file recording is still being cut. */
export function segsFor(opening: string | undefined, sec: Sec, j: number, steps: number, pre: boolean): Seg[] | null | Promise<Seg[] | null> {
  const set = setFor(opening)
  // The sign-off is its own last step after the takeaway, with its own shared clip.
  if (set && sec === 'outro' && signOffClip && steps === set.secs.outro[1] + 1) {
    if (j === steps - 1) return [{ src: signOffClip }]
    steps -= 1
  }
  // The library line is the Reading section's own last step, with its own shared clip.
  if (set && sec === 'read' && libraryClip && set.secs.read && steps === set.secs.read[1] + 1) {
    if (j === steps - 1) return [{ src: libraryClip }]
    steps -= 1
  }
  const at = set?.secs[sec]
  if (!set || !at || at[1] !== steps) return null
  const want = [...(pre ? [0] : []), at[0] + j]
  if (set.clips) {
    const main = set.clips[at[0] + j]
    if (!main) return null
    return want.flatMap((n) => (set.clips?.[n] ? [{ src: set.clips[n] }] : []))
  }
  return cutsOf(set).then((cuts) => (cuts ? want.map((n) => cuts[n]) : null))
}

// ── Cutting a one-file recording at its pauses ──────────────────────────────────────────────────────────────────────
const cutCache = new WeakMap<ClipSet, Promise<Seg[] | null>>()
function cutsOf(set: ClipSet): Promise<Seg[] | null> {
  let p = cutCache.get(set)
  if (!p) {
    p = cutRecording(set.whole ?? [], lines(set))
      .catch((e) => { console.warn('[walkthrough] could not read the recording; using the browser voice', e); return null })
    cutCache.set(set, p)
  }
  return p
}

/** Cuts a recording (in one or more parts) into `n` lines at its pauses; null if it can't. */
export const cutRecording = (srcs: string[], n: number): Promise<Seg[] | null> =>
  Promise.all(srcs.map((src) => pausesIn(src).then((r) => ({ src, ...r })))).then((parts) => cut(parts, n))

interface Pause { at: number; end: number }
function fromDataUrl(src: string): ArrayBuffer {
  const b64 = src.slice(src.indexOf(',') + 1)
  const bin = atob(b64), out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out.buffer
}
/** The speech's start and end in a file, and every pause inside it. */
async function pausesIn(src: string): Promise<{ start: number; stop: number; pauses: Pause[] }> {
  // In the published single-file page the recording is inlined as a data: URL, and the artifact's sandbox blocks fetch()
  // on those (19 Nov: Peter fell back to the browser voice), so decode the base64 directly.
  const buf = src.startsWith('data:') ? fromDataUrl(src) : await (await fetch(src)).arrayBuffer()
  const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(buf)
  const ch = audio.getChannelData(0)
  const win = Math.round(audio.sampleRate * 0.02) // 20 ms
  const rms: number[] = []
  for (let i = 0; i + win <= ch.length; i += win) {
    let s = 0
    for (let k = i; k < i + win; k++) s += ch[k] * ch[k]
    rms.push(Math.sqrt(s / win))
  }
  // Quiet is well under the voice's loud parts, whatever the recording's level.
  const loud = [...rms].sort((a, b) => a - b)[Math.floor(rms.length * 0.95)] ?? 0
  const quiet = Math.max(0.002, loud * 0.06)
  const isQuiet = rms.map((v) => v < quiet)
  const first = isQuiet.indexOf(false)
  const last = isQuiet.lastIndexOf(false)
  const pauses: Pause[] = []
  for (let i = first; i <= last; i++) {
    if (!isQuiet[i]) continue
    let k = i
    while (k <= last && isQuiet[k]) k++
    pauses.push({ at: i * 0.02, end: k * 0.02 })
    i = k
  }
  return { start: first * 0.02, stop: (last + 1) * 0.02, pauses }
}

/** Splits the parts into exactly `n` lines at the longest pauses (the breaks between lines are far longer than any
 *  pause inside a sentence). Null if there aren't enough pauses to cut at. */
function cut(parts: { src: string; start: number; stop: number; pauses: Pause[] }[], n: number): Seg[] | null {
  const need = n - parts.length // the gap between two parts is already a cut
  const all = parts.flatMap((p, i) => p.pauses.map((q) => ({ ...q, part: i, len: q.end - q.at })))
  if (need < 0 || all.length < need) return null
  const cuts = [...all].sort((a, b) => b.len - a.len).slice(0, need)
  if (need > 0 && cuts[cuts.length - 1].len < 0.35) return null
  const segs: Seg[] = []
  parts.forEach((p, i) => {
    const mine = cuts.filter((c) => c.part === i).sort((a, b) => a.at - b.at)
    let from = p.start
    // 19 Nov (Samyak: "it cuts off in different places weirdly"): more room either side of each line, so a soft first
    // or last sound isn't clipped. The breaks are 2 s or more, so this never reaches the next line.
    for (const c of mine) { segs.push({ src: p.src, from: Math.max(0, from - 0.15), to: c.at + 0.35 }); from = c.end }
    segs.push({ src: p.src, from: Math.max(0, from - 0.15), to: p.stop + 0.35 })
  })
  return segs.length === n ? segs : null
}
