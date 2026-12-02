// Grace, talking (1 Dec; Samyak: "implement the sprites to the introduction page… make the nurse talk instead of the
// illustrated nurse… look at the mouth shapes and see which words fit her best… the blink always goes on top").
// Her photo-real sprite (Ideation/Ideation Assets/Charge Nurse D/History Taking: a 12-frame strip, 700 × 700 each, only
// the mouth changing, plus a blink patch) is cut into three files in public/grace/: the rest frame whole, the 12 mouths
// as one strip of patches, and the closed eyes. The mouth patch sits over her mouth and shows the frame for the letter
// she's on; the blink sits over everything.
//
// What she's saying comes from the browser's voice, which gives no timings per letter (Daniel Carter's case does, in
// the simulation's TalkingPatient). So a letter clock runs at about 13 letters a second from when she starts, and every
// word the voice reports puts it back on that word. Silent, paused or reduced motion: her resting mouth.
import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import s from './talkingGrace.module.css'

/** Where she is in her line: the letter `at`, reached at `t0` (performance.now()). */
export type Lip = { text: string; at: number; t0: number }

/* Her 12 mouths, read off the strip:
   0 rest (lips closed, slight smile) · 1 just parted · 2 small round (oo, w) · 3 open, teeth (e) · 4 lower lip under the
   teeth (f, v) · 5 open, relaxed (k, g, h, r) · 6 teeth together (s, z, sh, ch, j) · 7 wide, teeth (ee, i, y) ·
   8 round and open (o) · 9 lips pressed (m, b, p) · 10 wide open (a) · 11 tongue to teeth, slightly open (t, d, n, l, th). */
function mouthFor(ch: string, k: number) {
  const c = ch.toLowerCase()
  if ('mbp'.includes(c)) return 9
  if ('fv'.includes(c)) return 4
  if (c === 'a') return 10
  if (c === 'o') return 8
  if ('uwq'.includes(c)) return 2
  if ('iy'.includes(c)) return 7
  if (c === 'e') return k % 2 ? 3 : 5
  if ('szcxj'.includes(c)) return 6
  if ('tdnl'.includes(c)) return k % 3 ? 11 : 1
  if ('kghr'.includes(c)) return 5
  if (/[a-z0-9’']/.test(c)) return 1
  return 0
}
const PER_SEC = 13
const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function TalkingGrace({ talking, lip }: { talking: boolean; lip: MutableRefObject<Lip> }) {
  const [mouth, setMouth] = useState(0)
  const [blink, setBlink] = useState(false)
  const raf = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(raf.current)
    if (!talking || still()) { setMouth(0); return }
    const tick = () => {
      const { text, at, t0 } = lip.current
      const k = Math.floor(at + ((performance.now() - t0) / 1000) * PER_SEC)
      setMouth(k < text.length ? mouthFor(text[k], k) : 0)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [talking, lip])

  // A blink every few seconds, talking or not.
  useEffect(() => {
    if (still()) return
    let on = 0, off = 0
    const next = () => { on = window.setTimeout(() => { setBlink(true); off = window.setTimeout(() => { setBlink(false); next() }, 140) }, 2800 + Math.random() * 2600) }
    next()
    return () => { clearTimeout(on); clearTimeout(off) }
  }, [])

  return (
    <span className={s.face} aria-hidden="true">
      <img src="grace/base.webp" alt="" className={s.base} />
      <span className={s.mouth} style={{ backgroundImage: 'url(grace/mouths.webp)', backgroundPositionX: `${(mouth / 11) * 100}%` }} />
      <img src="grace/blink.webp" alt="" className={s.blink} data-on={blink || undefined} />
    </span>
  )
}
