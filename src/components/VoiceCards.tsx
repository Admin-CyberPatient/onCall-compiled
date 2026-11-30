// First-patient voice choice (11 Nov, Samyak: "clarify, distill… I don't know if just female and male is good enough…
// make sure they know they can change this in Settings"). Two large choices, each with its own sample button, so
// hearing a voice never changes the pick. Settings keeps the compact VoicePicker; both write the same `voice`.
import { useEffect, useState } from 'react'
import { Icon } from './basics'
import { speak, type Voice } from './speech'
import v from './voice.module.css'

const SAMPLE = 'Hello, I’m the doctor looking after you today. What brought you in?'
const OPTIONS: { id: Voice; label: string }[] = [{ id: 'Female', label: 'Female voice' }, { id: 'Male', label: 'Male voice' }]

export function VoiceCards({ value, onChange }: { value: Voice; onChange: (v: Voice) => void }) {
  const [playing, setPlaying] = useState<Voice | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => () => { window.speechSynthesis?.cancel() }, [])
  const hear = (x: Voice) => {
    if (playing === x) { window.speechSynthesis?.cancel(); setPlaying(null); return }
    setPlaying(x)
    if (!speak(SAMPLE, x, () => setPlaying((p) => (p === x ? null : p)))) setUnavailable(true)
  }
  return (
    <div className={v.wrap}>
      <div role="radiogroup" aria-label="Your voice as the doctor" className={v.cards}>
        {OPTIONS.map((o) => {
          const on = o.id === value
          return (
            <div key={o.id} className={[v.card, on ? v.on : ''].join(' ')}>
              <button type="button" role="radio" aria-checked={on} className={v.pick} onClick={() => onChange(o.id)}>
                <span className={v.dot} aria-hidden="true">{on && <Icon name="check" size={12} stroke={3} />}</span>
                <span className={v.label}>{o.label}</span>
              </button>
              <button type="button" className={[v.play, playing === o.id ? v.playing : ''].join(' ')} aria-label={playing === o.id ? `Stop the ${o.label.toLowerCase()} sample` : `Play a sample of the ${o.label.toLowerCase()}`} onClick={() => hear(o.id)}>
                <Icon name={playing === o.id ? 'stop' : 'speaker'} size={16} />{playing === o.id ? 'Stop' : 'Play sample'}
              </button>
            </div>
          )
        })}
      </div>
      {unavailable && <p className={v.note} role="status">Samples can’t play in this browser.</p>}
    </div>
  )
}
