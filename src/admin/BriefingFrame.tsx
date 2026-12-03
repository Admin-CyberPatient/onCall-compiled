// The briefing player inside Admin → Briefings (Samyak, 3 Dec: "a preview of what the slides would look like inside the
// admin as the professor is talking about them… how highlighting happens… what the actual animation looks like… I don't
// want to be able to edit it by hand"). This page (`#briefing-frame`) is opened in a frame by the Briefings page: it is
// the learner's own player (simulation/lecture.tsx) with the simulation's styles, showing whatever briefing the Admin
// sends (briefingFrameProtocol.ts). It starts paused, so nothing talks until Play is pressed, and it never touches a
// learner's saved place. Prototype and production alike: the Admin should reuse the learner's player, never a copy.
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Player, type LecCtl } from '../simulation/lecture'
import { deckOf } from '../simulation/foundations'
import { mountSimStyles } from '../simulation/simStyles'
import type { FrameLoad, FromFrame, ToFrame } from './briefingFrameProtocol'

const FRAME_CSS = `
html, body { background: transparent !important; margin: 0; overflow: hidden; }
:root { --font: 'Figtree', system-ui, sans-serif; }
.oc-lec-ov[data-embedded] { position: fixed; inset: 0; padding: 0; background: transparent; backdrop-filter: none; animation: none; }
.oc-lec-ov[data-embedded] .oc-lec { width: 100%; height: 100%; max-height: none; animation: none; }
`
const tell = (m: FromFrame) => window.parent?.postMessage(m, window.location.origin)

export default function BriefingFrame() {
  const [load, setLoad] = useState<{ load: FrameLoad; n: number } | null>(null)
  const [jump, setJump] = useState<{ i: number; n: number } | undefined>()
  const [playing, setPlaying] = useState(false)
  useLayoutEffect(() => {
    const off = mountSimStyles('oncall', load?.load.rotation ?? null)
    const style = document.createElement('style')
    style.textContent = FRAME_CSS
    document.head.appendChild(style)
    return () => { style.remove(); off() }
  }, [load?.load.rotation])
  useEffect(() => {
    const on = (e: MessageEvent<ToFrame>) => {
      if (e.origin !== window.location.origin || !e.data || typeof e.data !== 'object') return
      if (e.data.type === 'oc-brief-load') { window.speechSynthesis?.cancel(); setPlaying(false); setJump(undefined); setLoad({ load: e.data.load, n: e.data.n }) }
      if (e.data.type === 'oc-brief-goto') setJump({ i: e.data.i, n: e.data.n })
    }
    window.addEventListener('message', on)
    tell({ type: 'oc-brief-ready' })
    return () => { window.removeEventListener('message', on); window.speechSynthesis?.cancel() }
  }, [])
  const deck = useMemo(() => load ? deckOf(load.load.f, load.load.rotation, 'full', load.load.rotation ? load.load.part : null) : [], [load])
  if (!load || !deck.length) return null
  const start = Math.min(Math.max(0, load.load.start), deck.length - 1)
  const ctl: LecCtl = {
    playing, min: false, auto: false, setPlaying, close: () => setPlaying(false), minimise: () => {},
    pos: () => ({ s: start, k: 0 }), setPos: () => {}, heard: () => {}, finished: () => {},
  }
  return (
    <Player key={load.n} f={load.load.f} mode="full" rotation={load.load.rotation ?? undefined} deck={deck} ctl={ctl} embedded jump={jump}
      onPlace={(p) => tell({ type: 'oc-brief-place', ...p })} />
  )
}
