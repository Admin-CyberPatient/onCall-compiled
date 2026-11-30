// OnCall logo, built from the vector master so it stays sharp at every size and takes its colour from CSS.
// Pick the variant by the space it gets (see 01_Current_Rules.md, "Logo"):
//   lockup   – wordmark + "by CyberPatient™" drawn in the logo. Only at 240px wide or more (the byline is 1/6 of the height).
//   stacked  – wordmark + the byline as real text (always readable). Sidebar, sign-up, any 100–240px slot.
//   wordmark – "OnCall" alone. Tight spaces (phone header).
//   mark     – the C with the heartbeat, square. Favicon, app icon, avatar-sized spots.
// Small sizes thicken the heartbeat automatically (it is a fifth as thick as the letters and disappears first).
import { useState } from 'react'
import { LOGO_BEAT, LOGO_BY, LOGO_C, LOGO_TM, LOGO_WORD } from './logoPaths'
import l from './logo.module.css'

export type LogoVariant = 'lockup' | 'stacked' | 'wordmark' | 'mark'

const BOX = {
  lockup: { x: 0, y: 0, w: 1937, h: 666 },
  wordmark: { x: 0, y: 0, w: 1937, h: 492 },
  mark: { x: 843, y: 0, w: 510, h: 510 },
}
const BEAT_UNITS = 19.2 // drawn thickness of the heartbeat line in logo units

/** Extra stroke (logo units) so the heartbeat never renders thinner than ~2px. */
export function beatStroke(widthPx: number, boxW: number) {
  const scale = widthPx / boxW
  return Math.min(40, Math.max(0, 2 / scale - BEAT_UNITS))
}

interface Props {
  variant?: LogoVariant
  /** Rendered width in px (height follows). For 'mark' this is the side of the square. */
  width: number
  /** 'ink' = brand navy (default), 'white' = on navy or photos, 'current' = inherit the text colour. */
  tone?: 'ink' | 'white' | 'current'
  /** Accessible name. Pass '' when a parent link already names it. */
  label?: string
  className?: string
  /** 'auto' thickens the heartbeat at small sizes; 'master' draws it exactly as the master file. */
  beat?: 'auto' | 'master'
  /** Optional heartbeat colour (iteration: accent heartbeat). Defaults to the logo colour. */
  beatColor?: string
  /** 'once' draws the heartbeat left to right (first load of the app, public pages).
   *  'loop' sweeps it like a monitor trace (loading). Both are off with reduced motion or Motion: None. */
  animate?: 'once' | 'loop'
}

export function Logo({ variant = 'stacked', width, tone = 'ink', label = 'OnCall by CyberPatient', className, beat = 'auto', beatColor, animate }: Props) {
  // The heartbeat takes the brand accent (10 Nov palettes); white and inherited logos stay one colour.
  const sv = { beat, beatColor: beatColor ?? (tone === 'ink' ? 'var(--logo-beat, currentColor)' : undefined), animate }
  const toneCls = tone === 'white' ? l.white : tone === 'current' ? l.current : l.ink
  if (variant === 'stacked') {
    // Byline as live text: legible at any size, and screen readers get it from the label.
    return (
      <span className={[l.stacked, toneCls, className].filter(Boolean).join(' ')} style={{ width }} role={label ? 'img' : undefined} aria-label={label || undefined}>
        <Svg box="wordmark" width={width} {...sv} />
        <span className={l.by} aria-hidden="true" style={{ fontSize: Math.max(11, Math.round(width * 0.085)) }}>by CyberPatient<sup>™</sup></span>
      </span>
    )
  }
  return (
    <span className={[l.wrap, toneCls, className].filter(Boolean).join(' ')} role={label ? 'img' : undefined} aria-label={label || undefined}>
      <Svg box={variant} width={width} {...sv} />
    </span>
  )
}

function Svg({ box, width, beat = 'auto', beatColor, animate }: { box: keyof typeof BOX; width: number; beat?: 'auto' | 'master'; beatColor?: string; animate?: 'once' | 'loop' }) {
  const b = BOX[box]
  const extra = beat === 'master' ? 0 : beatStroke(width, b.w)
  return (
    <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} width={width} height={Math.round((width * b.h) / b.w)} aria-hidden="true" focusable="false" className={l.svg}>
      {box === 'mark' ? <path d={LOGO_C} /> : LOGO_WORD.map((d) => <path key={d.slice(0, 12)} d={d} />)}
      <path d={LOGO_BEAT} stroke="currentColor" style={beatColor ? { fill: beatColor, stroke: beatColor } : undefined} strokeWidth={extra} strokeLinejoin="round" className={animate === 'loop' ? l.beatLoop : animate === 'once' ? l.beatDraw : undefined} />
      {box === 'lockup' && [...LOGO_BY, ...LOGO_TM].map((d) => <path key={d.slice(0, 12)} d={d} />)}
    </svg>
  )
}

/** App icon: the mark in white on a navy rounded square (favicon, home screen, store listings). */
export function AppIcon({ size, label = 'OnCall' }: { size: number; label?: string }) {
  return (
    <span className={l.appIcon} style={{ width: size, height: size, borderRadius: size * 0.22 }} role="img" aria-label={label}>
      <Logo variant="mark" width={Math.round(size * 0.68)} tone="white" label="" />
    </span>
  )
}

// The heartbeat draws in when the app (or a public page) first opens, not on every page change:
// any logo that mounts within the first 2.5s after load draws; later mounts show it still.
// (A time window survives the remounts that happen while the app starts up; a "first mount" flag didn't.)
export function useDrawOnce(): 'once' | undefined {
  const [first] = useState(() => typeof performance !== 'undefined' && performance.now() < 2500)
  return first ? 'once' : undefined
}
