// Admin → Briefings and the player in its frame (BriefingFrame.tsx) talk by messages (3 Dec). The player runs in a
// frame of its own so the simulation's styles (sim.css resets body, buttons and headings) never touch the Admin, and
// so Desktop, Tablet and Phone are real screen widths.
import type { Foundation, RotationPart } from '../simulation/foundations'

/** The page the frame opens. */
export const FRAME_HASH = '#briefing-frame'
export type FrameLoad = { f: Foundation; rotation: string | null; part: RotationPart | null; start: number }
export type ToFrame =
  | { type: 'oc-brief-load'; load: FrameLoad; n: number }
  | { type: 'oc-brief-goto'; i: number; n: number }
export type FromFrame =
  | { type: 'oc-brief-ready' }
  | { type: 'oc-brief-place'; s: number; k: number; ended: boolean; playing: boolean }
