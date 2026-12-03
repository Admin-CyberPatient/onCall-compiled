// Admin → Briefings: Watch it as learners do (Samyak, 3 Dec: "a preview of what the slides would look like inside the
// admin as the professor is talking about them… how highlighting happens when the professor is talking about
// something, and what the actual animation looks like… I don't want to be able to edit it by hand").
// The learner's own briefing player (simulation/lecture.tsx), opened over the Admin: the same slides, scenes, motion,
// highlights, captions and voice, starting on the slide chosen in the Admin. It plays the briefing with whatever the
// Admin is previewing (every pack that's on, or one pack switched on just for the preview) and never touches a
// learner's saved place. Loaded only when opened (the simulation's code and styles are large).
import { useLayoutEffect, useMemo, useState } from 'react'
import { Player, type LecCtl } from '../simulation/lecture'
import { deckOf, type Foundation, type RotationPart } from '../simulation/foundations'
import { mountSimStyles } from '../simulation/simStyles'

export default function BriefingWatch({ f, rotation, part, startKey, onClose }: {
  f: Foundation; rotation: string | null; part: RotationPart | null; startKey?: string; onClose: () => void
}) {
  useLayoutEffect(() => {
    const off = mountSimStyles('oncall', rotation)
    // Over everything in the Admin (its sidebar and sticky bars sit above the visit's usual layer).
    const top = document.createElement('style')
    top.textContent = '.oc-lec-ov { z-index: 2147483000; }'
    document.head.appendChild(top)
    // The Admin's theme writes the app colour on the page itself, which would hide the rotation's colour: lift it while
    // the preview is open, and put it back after.
    const root = document.documentElement
    const kept = ['--learn', '--learn-ink', '--learn-soft'].map((k) => [k, root.style.getPropertyValue(k)] as const)
    if (rotation) kept.forEach(([k]) => root.style.removeProperty(k))
    return () => { top.remove(); off(); kept.forEach(([k, v]) => { if (v) root.style.setProperty(k, v) }) }
  }, [rotation])
  // The basics alone, or the basics and then the rotation's part, as a first Guided patient 2 plays them.
  const deck = useMemo(() => deckOf(f, rotation, 'full', rotation ? part : null), [f, rotation, part])
  const start = Math.max(0, deck.findIndex((d) => !!startKey && d.key === startKey))
  const [playing, setPlaying] = useState(true)
  const ctl: LecCtl = {
    playing, min: false, auto: false,
    setPlaying, close: () => { window.speechSynthesis?.cancel(); onClose() }, minimise: (m) => { if (m) onClose() },
    pos: () => ({ s: start, k: 0 }), setPos: () => {}, heard: () => {}, finished: () => {},
  }
  return <Player f={f} mode="full" rotation={rotation ?? undefined} deck={deck} ctl={ctl} endLabel="Back to the Admin" />
}
