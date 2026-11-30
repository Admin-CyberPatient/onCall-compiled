// Doctor's voice picker: pick Female or Male, and hear a short sample of each with the speaker beside it.
// Picking and hearing are separate buttons, so previewing never changes the choice.
// Prototype: samples use the browser's speech voices. Production swaps in the simulation's recorded voice clips.
import { useEffect, useState } from 'react'
import { Icon } from './basics'
import { speak, type Voice } from './speech'
import s from './ui.module.css'

export type { Voice }

const SAMPLE = 'Hello, I’m the doctor looking after you today. What brought you in?'

export function VoicePicker({ value, onChange }: { value: Voice; onChange: (v: Voice) => void }) {
  const [playing, setPlaying] = useState<Voice | null>(null)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => () => { window.speechSynthesis?.cancel() }, [])
  const hear = (v: Voice) => {
    if (playing === v) { window.speechSynthesis?.cancel(); setPlaying(null); return }
    setPlaying(v)
    if (!speak(SAMPLE, v, () => setPlaying((p) => (p === v ? null : p)))) setUnavailable(true)
  }
  return (
    <div className={s.voiceWrap}>
      <div role="group" aria-label="Doctor's voice" className={s.seg}>
        {(['Female', 'Male'] as Voice[]).map((v) => (
          <span key={v} className={[s.voiceOpt, v === value ? s.voiceOptOn : ''].join(' ')}>
            <button type="button" aria-pressed={v === value} className={s.voicePick} onClick={() => onChange(v)}>{v}</button>
            <button type="button" className={[s.voicePlay, playing === v ? s.voicePlaying : ''].join(' ')} aria-label={playing === v ? `Stop the ${v.toLowerCase()} voice sample` : `Hear the ${v.toLowerCase()} voice`} onClick={() => hear(v)}>
              <Icon name={playing === v ? 'stop' : 'speaker'} size={16} />
            </button>
          </span>
        ))}
      </div>
      {unavailable && <span className={s.voiceNote} role="status">Samples can’t play in this browser.</span>}
    </div>
  )
}
