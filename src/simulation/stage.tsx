// Daniel Carter's scenes (24 Nov): his own 700 × 700 images, shown whole on a soft backdrop.
// - DcStage: one view, with anything positioned on it in the image's own coordinates (x, y out of 700).
// - TalkingPatient: his talking frames, the mouth timed to each letter of the answer (the case's voice track
//   gives a start time per letter), and a blink every few seconds. Still when the learner asks for reduced motion.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Lip } from './data'
import { SIZE, frame, type Box } from './framing'

export const dcSrc = (view: string) => `sim/dc/${view}.webp`

/** The consultation room behind him (Samyak, 25 Nov). Blurred for close-ups, as a camera would. */
const WIDE = ['situp', 'legs', 'talk']
function Room({ near }: { near: boolean }) {
  return <div className={`dc-room ${near ? 'dc-room-near' : ''}`} style={{ backgroundImage: `url(${dcSrc('room')})` }} aria-hidden="true" />
}

function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/** Places a point of the 700 space on the frame (pixels). Markers and hotspots use it, so they move with the picture. */
export type Place = (x: number, y: number) => CSSProperties

/** One framed picture (see framing.ts): the picture and everything placed on it share one scale and offset. */
function Framed({ name, focus, layers, children }: { name: string; focus?: Box; layers: ReactNode; children?: (place: Place) => ReactNode }) {
  const [ref, { w, h }] = useSize()
  const v = w && h ? frame(name, w, h, focus) : null
  const s = v ? w / v.w : 0
  const pic: CSSProperties = v ? { left: -v.x * s, top: -v.y * s, width: SIZE * s, height: SIZE * s } : { visibility: 'hidden' }
  const place: Place = (x, y) => (v ? { left: (x - v.x) * s, top: (y - v.y) * s } : { display: 'none' })
  return (
    <div className="dc-stage" ref={ref} data-view={name}>
      <div className="dc-pic" style={pic}>{layers}</div>
      {children?.(place)}
    </div>
  )
}

export function DcStage({ view, focus, children }: { view: string; focus?: Box; children?: (place: Place) => ReactNode }) {
  return (
    <>
      {view !== 'layingDown' && <Room near={!WIDE.includes(view)} />}
      <Framed name={view} focus={focus} layers={<img src={dcSrc(view)} alt="" />}>{children}</Framed>
    </>
  )
}

/* Mouth frames: 1 and 10 rest, 12 closed lips (m, b, p), 7 wide (a), 2 and 8 teeth (e, i), 5 rounded (o, u, w),
   9 lip on teeth (f, v), and 3, 4, 6, 11 the in-between shapes for other consonants. */
/** Talking: keep his face and shoulders in frame, like a conversation. */
const TALK_FOCUS: Box = [170, 64, 510, 430]
const FRAMES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
function frameFor(ch: string, i: number) {
  const c = ch.toLowerCase()
  if ('mbp'.includes(c)) return 12
  if (c === 'a') return 7
  if (c === 'e' || c === 'i') return i % 2 ? 8 : 2
  if ('ouwy'.includes(c)) return 5
  if (c === 'f' || c === 'v') return 9
  if (/[a-z0-9]/.test(c)) return [3, 4, 6, 11][i % 4]
  return 1
}
const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function TalkingPatient({ lip, nonce }: { lip?: Lip; nonce: number }) {
  const [mouth, setMouth] = useState(1)
  const [blink, setBlink] = useState(false)
  const raf = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(raf.current)
    if (!lip || reduced()) { setMouth(1); return }
    const t0 = performance.now()
    let k = 0
    const tick = () => {
      const ms = performance.now() - t0
      if (ms >= lip.end) { setMouth(1); return }
      while (k + 1 < lip.t.length && lip.t[k + 1] <= ms) k++
      setMouth(frameFor(lip.say[k] ?? ' ', k))
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [lip, nonce])

  useEffect(() => {
    if (reduced()) return
    let on: number, off: number
    const next = () => {
      on = window.setTimeout(() => { setBlink(true); off = window.setTimeout(() => { setBlink(false); next() }, 140) }, 3200 + Math.random() * 2400)
    }
    next()
    return () => { clearTimeout(on); clearTimeout(off) }
  }, [])

  return (
    <>
      <Room near={false} />
      <Framed name="talk" focus={TALK_FOCUS} layers={<>
        {FRAMES.map((n) => <img key={n} src={dcSrc(`talk${n}`)} alt="" className={n === mouth ? 'dc-on' : 'dc-off'} />)}
        <img src={dcSrc('blink')} alt="" className={blink ? 'dc-on' : 'dc-off'} />
      </>} />
    </>
  )
}
