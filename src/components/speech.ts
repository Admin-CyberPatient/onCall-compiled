// Text to speech for the prototype, using the browser's own voices.
// Production swaps in recorded or generated voice clips (see docs/current/11_Backend_Handoff.md).
export type Voice = 'Female' | 'Male'

const FEMALE = /female|zira|samantha|victoria|karen|susan|hazel|aria|jenny|libby|sonia|moira|tessa|fiona|linda|catherine|heather|natasha|clara|emma|ava|allison/i
const MALE = /\bmale|david|daniel|alex|fred|guy|mark|george|ryan|thomas|oliver|arthur/i

export const canSpeak = () => typeof window !== 'undefined' && !!window.speechSynthesis

/** Speaks `text` in a female or male voice. Returns false when the browser can't speak. */
export function speak(text: string, v: Voice, onEnd: () => void = () => {}, rate = 0.98): boolean {
  const synth = canSpeak() ? window.speechSynthesis : undefined
  if (!synth) { onEnd(); return false }
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const en = synth.getVoices().filter((x) => x.lang.startsWith('en'))
  const match = en.find((x) => (v === 'Female' ? FEMALE.test(x.name) && !/\bmale/i.test(x.name.replace(/female/i, '')) : MALE.test(x.name) && !/female/i.test(x.name)))
  if (match) u.voice = match
  else u.pitch = v === 'Female' ? 1.25 : 0.75
  u.rate = rate
  u.onend = onEnd
  u.onerror = onEnd
  synth.speak(u)
  return true
}

export const stopSpeaking = () => { if (canSpeak()) window.speechSynthesis.cancel() }
