// Under each mistake in the debrief: hear the professor explain it, or ask about it (team showcase, 9 Nov 2026).
// Presented as the professor talking, never as an "AI" feature (no sparkle icons).
// Prototype: answers are built from the debrief's own text (why it was wrong, what to do). In production the professor
// answers from the case file and the learner's choices; which model runs it is the dev team's call (11_Backend_Handoff.md).
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from './basics'
import { canSpeak, speak, stopSpeaking, type Voice } from './speech'
import s from './askProfessor.module.css'

export interface MistakeText { chose: string; why: string; should: string }
type Turn = { from: 'prof' | 'me'; text: string }

const firstSentence = (t: string) => (t.match(/^.*?[.!?](\s|$)/)?.[0] ?? t).trim()
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

function answer(q: string, m: MistakeText, patient: string): string {
  const t = q.toLowerCase()
  if (/why|matter|wrong/.test(t)) return `${m.why} With ${patient}, that’s the step that changed what happened next.`
  if (/instead|should|first|what.*do/.test(t)) return `${m.should} Say why before you do it, because it makes the next step obvious.`
  if (/remember|next time|rule/.test(t)) return `A rule of thumb: ${lower(firstSentence(m.should))} Before you choose, ask yourself what result would change your plan.`
  return `The short answer: ${lower(firstSentence(m.should))} In the full version I answer from your visit with ${patient} and the choices you made.`
}

/** Just the speaker: plays the professor's explanation (11 Nov, Samyak's comments bd8d7893, d70c31fb). */
export function HearProfessor({ text, voice }: { text: string; voice: Voice }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => () => { if (playing) stopSpeaking() }, [playing])
  if (!canSpeak()) return null
  const hear = () => {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    setPlaying(true)
    speak(text, voice, () => setPlaying(false))
  }
  return (
    <button type="button" className={[s.btn, s.btnIcon, playing ? s.btnOn : ''].join(' ')} onClick={hear} aria-pressed={playing}
      aria-label={playing ? 'Stop the professor' : 'Hear the professor explain'} title={playing ? 'Stop' : 'Hear the professor explain'}>
      <Icon name={playing ? 'stop' : 'speaker'} size={18} />
    </button>
  )
}

export function AskProfessor({ mistake, patient, voice, label = 'Ask your professor about this', explain: explainText, opener }: { mistake: MistakeText; patient: string; voice: Voice; label?: string; explain?: string; opener?: string }) {
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  useEffect(() => () => { if (playing) stopSpeaking() }, [playing])
  useEffect(() => { if (open) inputRef.current?.focus({ preventScroll: true }) }, [open])

  const explain = explainText ?? `You chose this: ${mistake.chose} ${mistake.why} My recommendation: ${mistake.should}`
  const hear = () => {
    if (playing) { stopSpeaking(); setPlaying(false); return }
    setPlaying(true)
    speak(explain, voice, () => setPlaying(false))
  }
  const ask = (q: string) => setTurns((x) => [...x, { from: 'me', text: q }, { from: 'prof', text: answer(q, mistake, patient) }])
  const chips = ['Why does it matter here?', 'What should I have done first?', 'How do I remember this?']

  return (
    <div className={s.wrap}>
      <div className={s.row}>
        {canSpeak() && (
          // A small speaker, not a labelled button (11 Nov, Samyak's comment bd8d7893). The name stays for screen readers.
          <button type="button" className={[s.btn, s.btnIcon, playing ? s.btnOn : ''].join(' ')} onClick={hear} aria-pressed={playing}
            aria-label={playing ? 'Stop the professor' : 'Hear the professor explain'} title={playing ? 'Stop' : 'Hear the professor explain'}>
            <Icon name={playing ? 'stop' : 'speaker'} size={18} />
          </button>
        )}
        <button type="button" className={s.btn} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <Icon name="chat" size={16} />{open ? 'Close' : label}
        </button>
      </div>
      {open && (
        <section id={id} className={s.thread} aria-label="Ask your professor about this mistake">
          <div className={s.turns} aria-live="polite">
            <p className={s.prof1}><span className={s.who}>Professor</span><span>{opener ?? 'Ask me anything about this choice: why it mattered, what to do instead, how to remember it.'}</span></p>
            {turns.map((t, i) => t.from === 'me'
              ? <p key={i} className={s.me}>{t.text}</p>
              : <p key={i} className={s.prof1}><span className={s.who}>Professor</span><span>{t.text}</span></p>)}
          </div>
          <div className={s.chips}>{chips.map((c) => <button key={c} type="button" className={s.chip} onClick={() => ask(c)}>{c}</button>)}</div>
          <form className={s.form} onSubmit={(e) => { e.preventDefault(); if (text.trim()) { ask(text.trim()); setText('') } }}>
            <label className="sr-only" htmlFor={id + '-q'}>Your question for the professor</label>
            <input ref={inputRef} id={id + '-q'} className={s.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask your professor" autoComplete="off" />
            <button type="submit" className={s.send} aria-label="Ask"><Icon name="send" size={16} /></button>
          </form>
        </section>
      )}
    </div>
  )
}
