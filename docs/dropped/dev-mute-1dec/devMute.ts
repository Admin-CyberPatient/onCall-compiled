// Dev server only: silent (Samyak, 1 Dec: "never open the page in the browser inside Claude… or if you do, always mute
// it… every time you make changes, I hear the audio again and I have to figure out which chat the browser is open in").
// He listens on the published artifact; the local server (any chat's preview, after every hot reload) makes no sound.
//
// It must not touch the browser's speech engine at all, not even at volume 0: that engine is shared by every page in
// the Claude app, so a preview that speaks or cancels cuts off Grace in the artifact Samyak is listening to (1 Dec: "it
// starts talking and then pauses"). So speechSynthesis is replaced by a fake that never reaches the engine but fires
// the same events on the same timing (start, a boundary per word at about 13 letters a second, end; cancel ends it with
// "interrupted"; pause and resume hold it), so the talking mouths and "next stop when she finishes" behave as normal.
// Audio and video elements play muted.
// To hear it locally on purpose: localStorage.setItem('oncall-dev-sound', 'on') and reload.
// The published build (npm run build:single) is a production build, so none of this is in it.
const wantSound = () => { try { return localStorage.getItem('oncall-dev-sound') === 'on' } catch { return false } }

type Fake = { u: SpeechSynthesisUtterance; timers: number[]; words: number[]; k: number; left: number; at: number }

if (import.meta.env.DEV && typeof window !== 'undefined' && !wantSound()) {
  const synth = window.speechSynthesis
  if (synth) {
    const PER_SEC = 13
    let cur: Fake | null = null
    let paused = false
    const fire = (u: SpeechSynthesisUtterance, type: string, extra: Record<string, unknown> = {}) => {
      const e = Object.assign(new Event(type), { utterance: u, charIndex: 0, name: 'word', elapsedTime: 0 }, extra)
      // Dispatching also runs the utterance's on… handler.
      u.dispatchEvent(e)
    }
    const clear = () => { cur?.timers.forEach(clearTimeout); if (cur) cur.timers = [] }
    // Schedules the rest of the current utterance from its next word.
    const run = () => {
      const f = cur
      if (!f) return
      const t0 = Date.now()
      f.at = t0
      for (let k = f.k; k < f.words.length; k++) {
        const ms = ((f.words[k] - (f.words[f.k] ?? 0)) / PER_SEC) * 1000
        f.timers.push(window.setTimeout(() => { f.k = k + 1; fire(f.u, 'boundary', { charIndex: f.words[k] }) }, ms))
      }
      const endMs = ((f.u.text.length - (f.words[f.k] ?? 0)) / PER_SEC) * 1000
      f.timers.push(window.setTimeout(() => { if (cur === f) cur = null; fire(f.u, 'end') }, endMs))
    }
    const fake = {
      speak(u: SpeechSynthesisUtterance) {
        fake.cancel()
        const words: number[] = []
        u.text.replace(/\S+/g, (_m, i: number) => { words.push(i); return '' })
        cur = { u, timers: [], words, k: 0, left: 0, at: 0 }
        const f = cur
        f.timers.push(window.setTimeout(() => { fire(u, 'start'); if (!paused) run() }, 60))
      },
      cancel() {
        const f = cur
        clear(); cur = null; paused = false
        if (f) fire(f.u, 'error', { error: 'interrupted' })
      },
      pause() { if (cur && !paused) { paused = true; clear() } },
      resume() { if (paused) { paused = false; run() } },
      getVoices: () => synth.getVoices(),
      get speaking() { return !!cur },
      get pending() { return false },
      get paused() { return paused },
      addEventListener: synth.addEventListener.bind(synth),
      removeEventListener: synth.removeEventListener.bind(synth),
      onvoiceschanged: null,
    }
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => fake })
  }
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) { this.muted = true; return play.call(this) }
}

export {}
