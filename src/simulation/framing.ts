// How each of Daniel's pictures is framed on any screen (25 Nov).
// Samyak: the patient must look cut off by the edge of the frame (like a camera), never end in mid-air, and never
// shrink to a small figure in a big room. Hotspots must stay exactly on their spot at every size.
//
// Each picture is authored in a 700 × 700 space (the case export's coordinates). We measured where the patient is
// in each one (`box`, from the transparent background) and which picture edges he's cut by (`cut`). For any
// frame size, `frame()` picks the part of that 700 space to show (the view):
// - A cut edge is never shown as a gap: the view's edge sits on or inside it, so his body runs off the frame.
// - Open sides may show some room, but he fills most of the frame (zoom in rather than shrink).
// - The focus (his face when talking; the places to examine in the exam) always stays in view.
// The picture and every hotspot are then placed with the same scale and offset, so they can't drift apart.

export type Box = [x0: number, y0: number, x1: number, y1: number]
type Edge = 'top' | 'bottom' | 'left' | 'right'
export type Framing = { box: Box; cut: Edge[] }

export const SIZE = 700

// Measured from public/sim/dc/*.webp (alpha > 24). layingDown has its own background, so it's framed like a photo.
export const FRAMING: Record<string, Framing> = {
  talk: { box: [52, 64, 622, 700], cut: ['bottom'] },
  situp: { box: [195, 71, 513, 700], cut: ['bottom'] },
  head: { box: [0, 33, 700, 700], cut: ['bottom', 'left', 'right'] },
  head90: { box: [167, 45, 572, 700], cut: ['bottom'] },
  head180: { box: [30, 66, 689, 700], cut: ['bottom'] },
  head270: { box: [109, 32, 536, 700], cut: ['bottom'] },
  torso: { box: [0, 0, 700, 700], cut: ['top', 'bottom', 'left', 'right'] },
  torso90: { box: [0, 0, 479, 700], cut: ['top', 'bottom', 'left'] },
  torso180: { box: [0, 0, 700, 700], cut: ['top', 'bottom', 'left', 'right'] },
  torso270: { box: [213, 0, 700, 700], cut: ['top', 'bottom', 'right'] },
  hands: { box: [71, 0, 667, 560], cut: ['top'] },
  legs: { box: [71, 0, 695, 622], cut: ['top'] },
  leftArmRaised: { box: [0, 0, 700, 700], cut: ['top', 'bottom', 'left', 'right'] },
  rightArmRaised: { box: [0, 0, 700, 700], cut: ['top', 'bottom', 'left', 'right'] },
  bloodPressure: { box: [0, 1, 316, 700], cut: ['top', 'bottom', 'left'] },
  pulse: { box: [349, 389, 700, 487], cut: ['right'] },
  layingDown: { box: [0, 0, 700, 700], cut: ['top', 'bottom', 'left', 'right'] },
}

/** The part of the 700 space to show: x, y, width, height. */
export type View = { x: number; y: number; w: number; h: number }

const FILL = 0.62 // he should take up at least this much of the frame across (when the focus allows)
const AIR = 0.08 // room left above or beside him on an open side, as a share of his size
const MAX_ZOOM = 2.6 // never show less than 700 / 2.6 ≈ 270 units: past that the picture goes soft
const PAD = 28 // space kept round the focus

export function frame(name: string, W: number, H: number, focus?: Box): View {
  const f = FRAMING[name] ?? FRAMING.situp
  const [x0, y0, x1, y1] = f.box
  const cut = new Set(f.cut)
  const A = W / H
  const cw = x1 - x0, ch = y1 - y0
  const F: Box = focus ?? f.box
  const fx0 = Math.max(F[0] - PAD, cut.has('left') ? x0 : -Infinity), fx1 = Math.min(F[2] + PAD, cut.has('right') ? x1 : Infinity)
  const fy0 = Math.max(F[1] - PAD, cut.has('top') ? y0 : -Infinity), fy1 = Math.min(F[3] + PAD, cut.has('bottom') ? y1 : Infinity)

  // Height of the view. Start with all of him plus a little air on open sides…
  let h = ch + (cut.has('top') ? 0 : ch * AIR)
  // …zoom in until he fills enough of the width…
  h = Math.min(h, (cw + (cut.has('left') || cut.has('right') ? 0 : cw * AIR)) / FILL / A)
  // …but keep the focus in, and reach every cut edge while doing so…
  h = Math.max(h, fy1 - fy0, (fx1 - fx0) / A, SIZE / MAX_ZOOM)
  if (cut.has('bottom') && !cut.has('top')) h = Math.max(h, y1 - fy0)
  if (cut.has('top') && !cut.has('bottom')) h = Math.max(h, fy1 - y0)
  if (cut.has('right') && !cut.has('left')) h = Math.max(h, (x1 - fx0) / A)
  if (cut.has('left') && !cut.has('right')) h = Math.max(h, (fx1 - x0) / A)
  // …and never past a cut edge on both sides of an axis (that would show a gap).
  if (cut.has('top') && cut.has('bottom')) h = Math.min(h, ch)
  if (cut.has('left') && cut.has('right')) h = Math.min(h, cw / A)
  const w = h * A

  // One cut edge: the frame's edge sits exactly on it. Two: centre on the focus, inside both. None: centre on the focus.
  const place = (lo: number, hi: number, size: number, flo: number, fhi: number, cutLo: boolean, cutHi: boolean) => {
    if (cutHi && !cutLo) return hi - size
    if (cutLo && !cutHi) return lo
    const s = (flo + fhi) / 2 - size / 2
    return cutLo && cutHi ? Math.min(Math.max(s, lo), hi - size) : s
  }
  const y = place(y0, y1, h, fy0, fy1, cut.has('top'), cut.has('bottom'))
  const x = place(x0, x1, w, fx0, fx1, cut.has('left'), cut.has('right'))
  return { x, y, w, h }
}

/** Where a 700-space point lands in the frame, in pixels. */
export const toPx = (v: View, W: number, x: number, y: number) => {
  const s = W / v.w
  return { left: (x - v.x) * s, top: (y - v.y) * s }
}
