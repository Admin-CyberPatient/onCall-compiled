import { useId } from 'react'
import { EXAM_ICONS } from './examIcons'
// Simple line icons in the simulation's style. They are stand-ins, not copies of CyberPatient's icon set.
const P: Record<string, string[]> = {
  // 3 Dec: the professor's Show me around (his menu), as the nurse's.
  compass: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M15.5 8.5l-2 5-5 2 2-5z'],
  grip: ['M9 6h.01', 'M15 6h.01', 'M9 12h.01', 'M15 12h.01', 'M9 18h.01', 'M15 18h.01'],
  home: ['M4 11l8-7 8 7', 'M6 10v9h12v-9', 'M10 19v-5h4v5'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4.5 6h.01', 'M4.5 12h.01', 'M4.5 18h.01'],
  brain: ['M12 5a3 3 0 0 0-5.5 1.2A3 3 0 0 0 4.5 11a3 3 0 0 0 1.5 5 3 3 0 0 0 6 .5z', 'M12 5a3 3 0 0 1 5.5 1.2A3 3 0 0 1 19.5 11a3 3 0 0 1-1.5 5 3 3 0 0 1-6 .5', 'M12 5v12', 'M8 11h4', 'M12 13h4'],
  gear: ['M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M12 3l1.6 2.2 2.6-.6.9 2.5 2.5.9-.6 2.6L21 12l-2 1.4.6 2.6-2.5.9-.9 2.5-2.6-.6L12 21l-1.6-2.2-2.6.6-.9-2.5-2.5-.9.6-2.6L3 12l2-1.4-.6-2.6 2.5-.9.9-2.5 2.6.6z'],
  books: ['M5 4h3v16H5z', 'M8 4h3v16H8z', 'M13.5 6.5l2.8-.8 3.7 13-2.8.8z'],
  flag: ['M5 21V4', 'M5 4h12l-2.5 4.5L17 13H5'],
  bug: ['M9 9a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', 'M5 12h4', 'M15 12h4', 'M6 7l3 2', 'M18 7l-3 2', 'M6 18l3-2', 'M18 18l-3-2', 'M10 5l-1-2', 'M14 5l1-2'],
  translate: ['M4 6h8', 'M8 4v2', 'M6 6c0 3 2 5.5 5 6.5', 'M10.5 6c-.5 3-2.5 5.500-6 6.500', 'M13 20l3.500-8 3.500 8', 'M14.300 17h4.400'],
  bell: ['M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15z', 'M10 20a2 2 0 0 0 4 0'],
  user: ['M12 4a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', 'M5 20a7 7 0 0 1 14 0'],
  pause: ['M9 6v12', 'M15 6v12'],
  play: ['M8 5.500v13l10.500-6.500z'], stop: ['M7 7h10v10H7z'],
  restart: ['M4.500 12a7.500 7.500 0 1 0 2.200-5.300', 'M4 4.500v4h4'],
  mic: ['M12 4a2.500 2.500 0 0 0-2.500 2.500v5a2.500 2.500 0 0 0 5 0v-5A2.500 2.500 0 0 0 12 4z', 'M6.500 11a5.500 5.500 0 0 0 11 0', 'M12 16.500V20', 'M9 20h6'],
  bubble: ['M12 5c-4.400 0-8 2.900-8 6.500 0 1.700.8 3.300 2.200 4.500L5.500 19.500l4-1.700c.8.200 1.600.200 2.500.200 4.400 0 8-2.900 8-6.500S16.400 5 12 5z'],
  infoC: ['M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17z', 'M12 11v5', 'M12 8h.01'],
  send: ['M4 12l16-8-6 16-2.500-6.500z', 'M11.500 13.500L20 4'],
  chevR: ['M9 5l7 7-7 7'], chevL: ['M15 5l-7 7 7 7'], chevD: ['M5 9l7 7 7-7'],
  // 30 Nov, the lecture player: minimise, expand, captions.
  minimise: ['M6 18h12'], expand: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'], cc: ['M3 6h18v12H3z', 'M10.5 10.3a2 2 0 1 0 0 3.4', 'M16.5 10.3a2 2 0 1 0 0 3.4'],
  x: ['M6 6l12 12', 'M18 6L6 18'], trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12', 'M9 7V4h6v3'], plus: ['M12 5v14', 'M5 12h14'], check: ['M5 12.500l4.500 4.500L19 7.500'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'M16.500 16.500L21 21'],
  warn: ['M12 3l10 18H2z', 'M12 10v5', 'M12 18h.01'],
  sound: ['M4 10v4h3l4 3V7l-4 3z', 'M15 9a4 4 0 0 1 0 6', 'M17.500 6.500a8 8 0 0 1 0 11'],
  soundOff: ['M4 10v4h3l4 3V7l-4 3z', 'M16 9.500l5 5', 'M21 9.500l-5 5'],
  back: ['M9 7l-5 5 5 5', 'M4 12h10a5 5 0 0 1 0 10h-2'],
  clipboard: ['M8 5h8v3H8z', 'M6 6H5v15h14V6h-1', 'M9 13h6', 'M9 17h6'],
  file: ['M7 3h7l4 4v14H7z', 'M14 3v4h4', 'M10 14l2 2 2-2', 'M12 11v5'],
  chart: ['M5 20V10h4v10z', 'M10 20V5h4v15z', 'M15 20v-7h4v7z'],
  clock: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 8v4.500l3 2'],
  // history categories
  info: ['M5 5h9l5 4v10H5z', 'M8 9h4', 'M8 12h3', 'M14.500 15.500a2.500 2.500 0 1 0 0-.010', 'M14.500 14v3', 'M13 15.500h3'],
  complaint: ['M7 4h10v16H7z', 'M9 4v-1h6v1', 'M10 10a2.500 2.500 0 1 0 0-.010', 'M12 12l2.500 2.500', 'M9 17h6'],
  hpi: ['M5 5h4v14H5z', 'M10 5h4v14h-4z', 'M15 5h4v14h-4z', 'M7 9v2', 'M12 9v2', 'M17 9v2', 'M7 14h.01', 'M12 14h.01', 'M17 14h.01'],
  pmh: ['M4 7h6l2 2h8v9H4z', 'M8 13h3', 'M9.500 11.500v3', 'M17 16.500a2.500 2.500 0 1 0 0-.010', 'M17 15v1.500l1 .500'],
  family: ['M8 9a2.500 2.500 0 1 0 0-.010', 'M16 9a2.500 2.500 0 1 0 0-.010', 'M3.500 19a4.500 4.500 0 0 1 9 0', 'M11.500 19a4.500 4.500 0 0 1 9 0'],
  social: ['M12 7a3 3 0 1 0 0-.010', 'M5.500 20a6.500 6.500 0 0 1 13 0', 'M4 10l2-2', 'M20 10l-2-2'],
  ros: ['M12 4a2 2 0 1 0 0-.010', 'M8 9h8', 'M12 9v6', 'M12 15l-3 5', 'M12 15l3 5'],
  // exam tools
  palpSoft: ['M4 16c3 0 5-1 8-4l3-3c1-1 2.500 0 1.500 1.500L14 14', 'M10 13l4-5c1-1 2.500 0 1.500 1.500', 'M3 19c6 1 12 0 18-2'],
  palpDeep: ['M4 15c3 0 5-1 8-4l3-3c1-1 2.500 0 1.500 1.500L14 13', 'M10 12l4-5c1-1 2.500 0 1.500 1.500', 'M3 18c6 2 12 1 18-1', 'M5 21c5 1 10 0 14-1'],
  percussion: ['M6 14c0-3 2-6 5-6l5 1c1.500.300 1.500 2 0 2l-4 .500', 'M6 14l2 5h6l2-4', 'M17 5l1.500-2', 'M19.500 7.500l2-1', 'M14 4V2'],
  stethoscope: ['M7 4v5a4 4 0 0 0 8 0V4', 'M6 4h2', 'M14 4h2', 'M11 13v2.500a4 4 0 0 0 8 0V14', 'M19 12a2 2 0 1 0 0-.010'],
  pulse: ['M4 5h16v11H4z', 'M9 20h6', 'M12 16v4', 'M6.500 11h3l1.500-3 2 5 1.500-2h3'],
  bp: ['M8 13a3.500 3.500 0 1 0 0-.010', 'M8 12.500l1.500-1.500', 'M15 4h3v10a2.500 2.500 0 0 1-5 0V7', 'M11.500 16.500c1 2 4 2 4-1.500'],
  lungs: ['M12 4v7', 'M12 9c-1.500-2-4-1.500-5 1.500-1 3-1.500 6-.500 8 2 .500 4.500-.500 5.500-2.500z', 'M12 9c1.500-2 4-1.500 5 1.500 1 3 1.500 6 .500 8-2 .500-4.500-.500-5.500-2.500z'],
  thermo: ['M15.500 4.500a2 2 0 0 1 3 3L9 17l-4 1.500L6.500 14z', 'M12.500 8l2 2', 'M10.500 10l2 2'],
  scale: ['M5 4h14v16H5z', 'M8.500 9.500a3.500 3.500 0 0 1 7 0z', 'M12 9.500l1.500-2'],
  monitor: ['M4 6h16v10H4z', 'M6 11l2-3 2 5 2-4 2 3 2-2 2 1', 'M7 19h10', 'M9 16v3', 'M15 16v3'],
  rotate: ['M12 6a3 3 0 1 0 0-.010', 'M6 18a6 6 0 0 1 12 0', 'M4 14a8 3 0 0 0 16 0', 'M19 11l1 3-3 .500'],
  lie: ['M3 17h18', 'M5 14a2 2 0 1 0 0-.010', 'M8 15c3-3 8-3 12 0', 'M9 9c2-2 5-2 6 0', 'M14 7l1 2-2 .500'],
  zoom: ['M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z', 'M15.500 15.500L21 21', 'M8 10.500h5', 'M10.500 8v5'],
  zoomOut: ['M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z', 'M15.500 15.500L21 21', 'M8 10.500h5'],
  hammer: ['M5 19L15 9', 'M13 5l6 6', 'M16 4l4 4-3 3-4-4z', 'M4 20l2-.500'],
  depressor: ['M5.500 18.500a2.500 2.500 0 0 1 0-3.500L15 5.500a2.500 2.500 0 0 1 3.500 3.500L9 18.500a2.500 2.500 0 0 1-3.500 0z'],
  otoscope: ['M9 4h6v5H9z', 'M15 5.500l4-1v4l-4-1', 'M10.500 9v4', 'M13.500 9v4', 'M10 13h4v8h-4z', 'M12 6.500h.01'],
  pen: ['M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4z', 'M15 5l3 3'],
  penlight: ['M9 3h6v6l-1 2h-4l-1-2z', 'M10 11h4v10h-4z', 'M12 6h.01', 'M10 15h4'],
  keyboard: ['M3 6h18v12H3z', 'M7 10h.01', 'M11 10h.01', 'M15 10h.01', 'M19 10h.01', 'M8 14h8'],
  micOff: ['M3 3l18 18', 'M9 9v2a3 3 0 0 0 5.100 2.100', 'M15 10V5a3 3 0 0 0-5.900-.700', 'M19 11a7 7 0 0 1-1.200 3.900', 'M5 11a7 7 0 0 0 11 5.700', 'M12 18v3'],
  eye: ['M2.500 12s3.500-6.500 9.500-6.500 9.500 6.500 9.500 6.500-3.500 6.500-9.500 6.500S2.500 12 2.500 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  ophthalmoscope: ['M12 2.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', 'M12 6h.01', 'M10.500 9.500h3V21h-3z', 'M10.500 14h3'],
  speculum: ['M12 3c0 5-4 8-4 12a3 3 0 0 0 3 3h2a3 3 0 0 0 3-3', 'M10 15h.01', 'M14 15h.01'],
}

/* Rotate patient and Lie down aren't in the original asset folder, so they're drawn here after the live simulation's
   icons (a figure with an arrow round its base; a figure lying on a bed under a curved arrow), at the traced icons'
   line weight on the same 48 box. */
const EXAM_LINE: Record<string, string[]> = {
  rotate: ['M24 6a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13z', 'M12 33v-3a12 9.500 0 0 1 24 0v3', 'M42 33.500c0 4.400-8 8-18 8s-18-3.600-18-8', 'M3 36.800l3-3.800 3.600 3'],
  lie: ['M4 36h40', 'M4 42h40', 'M11 22.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M18.500 31.500h19a5 5 0 0 0 0-10H27l-5 4.500h-3.500z', 'M37 15c-4.500-7-15-7.500-20-.500', 'M15.800 9.500l1.200 5 5-1'],
}

/* Icons with a part that moves (25 Nov, Samyak: the pulse and SpO2 traces should run, the thermometer's mercury and
   the scale's dial should move). The traced outlines are split into their pieces: a still frame and the moving part,
   which is clipped to the screen or window it sits in. The SpO2 wave and the scale dial are fused to their frames in
   the originals, so the wave is redrawn at the same weight and the scale gets a needle. */
const sub = (n: string) => EXAM_ICONS[n].split(/(?=M)/)
const MONITOR_SCREEN = 'M6.200 13.800H41.900A2 2 0 0 1 43.900 15.800V32.400A2 2 0 0 1 41.900 34.400H6.200A2 2 0 0 1 4.200 32.400V15.800A2 2 0 0 1 6.200 13.800Z'
const WAVE = 'M-12 30' + Array.from({ length: 16 }, (_, i) => `L${(-7.250 + i * 4.750).toFixed(2)} ${i % 2 ? 30 : 18}`).join('')
type Parts = { still: string; move?: string; moveStroke?: string; clip?: [number, number, number, number]; copyAt?: number }
const PARTS: Record<string, () => Parts> = {
  // The ECG trace draws itself in from the left (oncall.css: a clip-path wipe), then starts again.
  pulse: () => { const p = sub('pulse'); return { still: p[0] + p[1] + p[4], move: p[2] + p[3] } },
  // SpO2: a pleth wave scrolls through the screen, one period (9.5) per loop.
  monitor: () => { const p = sub('monitor'); return { still: p[0] + p[1] + p[3] + MONITOR_SCREEN, moveStroke: WAVE, clip: [4.200, 13.800, 39.700, 20.600] } },
  // The mercury column drops and rises along the thermometer.
  thermo: () => { const p = sub('thermo'); return { still: p[0] + p[1], move: p[2] } },
  // A needle swings left and right over the dial (the dial's ticks are holes in the traced window, so they stay put).
  scale: () => ({ still: EXAM_ICONS.scale, moveStroke: 'M24.300 21.500V13.600', clip: [9.500, 8.400, 29.600, 15.900] }),
}
const partsCache: Record<string, Parts> = {}

function PartsIcon({ name, size }: { name: string; size: number }) {
  const id = useId().replace(/:/g, '')
  const p = (partsCache[name] ??= PARTS[name]())
  const moving = p.moveStroke
    ? <path d={p.moveStroke} fill="none" stroke="currentColor" strokeWidth={name === 'scale' ? 2.200 : 2.700} strokeLinecap="round" strokeLinejoin="round" />
    : <path fill="currentColor" fillRule="evenodd" d={p.move} />
  return (
    <svg className={`ico ico-${name}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {p.clip && <defs><clipPath id={`c${id}`}><rect x={p.clip[0]} y={p.clip[1]} width={p.clip[2]} height={p.clip[3]} rx="1.500" /></clipPath></defs>}
      <path fill="currentColor" fillRule="evenodd" d={p.still} />
      <g clipPath={p.clip ? `url(#c${id})` : undefined}>
        <g className="ico-mv">{moving}{p.copyAt && <g transform={`translate(${p.copyAt} 0)`}>{moving}</g>}</g>
      </g>
    </svg>
  )
}

/* Blood pressure (25 Nov, Samyak): the bulb pumps and the gauge's needle climbs. The traced outline joins gauge, tube
   and bulb in one shape, so it's drawn twice, clipped at the bulb's box: the gauge and tube stay, the bulb squeezes from its neck.
   The needle is its own piece and turns about its hub. */
let bpParts: { all: string; gaugeHole: string; bulbHoles: string; needle: string } | null = null
function BpIcon({ size }: { size: number }) {
  const id = useId().replace(/:/g, '')
  const p = (bpParts ??= (() => { const x = sub('bp'); return { all: x[0], gaugeHole: x[3], bulbHoles: x[1] + x[2] + x[5], needle: x[4] } })())
  return (
    <svg className="ico ico-bp" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        {/* The bulb is the box right of the seam and above its neck; everything else (gauge, tube) stays put. */}
        <clipPath id={`g${id}`}><path clipRule="evenodd" d="M-2 0H50V48H-2Z M24 0H50V39.600H24Z" /></clipPath>
        <clipPath id={`b${id}`}><rect x="24" y="0" width="26" height="39.600" /></clipPath>
      </defs>
      <path clipPath={`url(#g${id})`} fill="currentColor" fillRule="evenodd" d={p.all + p.gaugeHole} />
      <g className="ico-bulb"><path clipPath={`url(#b${id})`} fill="currentColor" fillRule="evenodd" d={p.all + p.bulbHoles} /></g>
      <path className="ico-needle" fill="currentColor" d={p.needle} />
    </svg>
  )
}

/* Stethoscope (25 Nov, Samyak: the chest piece alone was too subtle): the whole traced icon is drawn in four clipped
   pieces. The two earpiece arms spread open and close about the Y-junction, and the chest piece beats. */
const STETH_L = 'M-2 -2H14.300V29H-2Z'
const STETH_R = 'M14.300 -2H30V29H14.300Z'
const STETH_C = 'M32 8H50V27H32Z'
function StethIcon({ size }: { size: number }) {
  const id = useId().replace(/:/g, '')
  const d = EXAM_ICONS.stethoscope
  const piece = (cls: string, clip: string) => <g className={cls}><path clipPath={`url(#${clip}${id})`} fill="currentColor" fillRule="evenodd" d={d} /></g>
  return (
    <svg className="ico ico-stethoscope" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <clipPath id={`l${id}`}><path d={STETH_L} /></clipPath>
        <clipPath id={`r${id}`}><path d={STETH_R} /></clipPath>
        <clipPath id={`c${id}`}><path d={STETH_C} /></clipPath>
        <clipPath id={`s${id}`}><path clipRule="evenodd" d={`M-2 -2H50V50H-2Z ${STETH_L} ${STETH_R} ${STETH_C}`} /></clipPath>
      </defs>
      {piece('', 's')}{piece('ico-ear-l', 'l')}{piece('ico-ear-r', 'r')}{piece('ico-chest', 'c')}
    </svg>
  )
}

export function Icon({ name, size = 22, stroke = 1.6 }: { name: string; size?: number; stroke?: number }) {
  if (name === 'bp') return <BpIcon size={size} />
  if (name === 'stethoscope') return <StethIcon size={size} />
  if (PARTS[name]) return <PartsIcon name={name} size={size} />
  if (EXAM_ICONS[name]) return (
    <svg className={`ico ico-${name}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={EXAM_ICONS[name]} />
    </svg>
  )
  if (EXAM_LINE[name]) return (
    <svg className={`ico ico-${name}`} width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={3}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {EXAM_LINE[name].map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
  const paths = P[name] ?? P.info
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  )
}
