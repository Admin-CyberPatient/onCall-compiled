// Design-system tokens, ported unchanged from OptC.dc.html (canvas page "Option C · Design systems").
// Each theme keeps its source system's type, spacing, radius, button and card styling.
// Colour rule (9 Nov 2026): one app colour, the logo navy, everywhere outside a rotation (Rotations and OnCall alike).
// Inside a rotation its own colour replaces it (data/rotationLook.ts). The per-theme learn/perform values below are
// kept for reference only; applyTheme uses BRAND for every design system except the greyscale Wireframe.
export interface Theme {
  name: string; font: string; head: string; fwHead: number; lsHead: string; fwStrong: number
  fsPage: number; fsH2: number; fsH3: number; fsBody: number; fsSm: number; fsCap: number; fsBtn: number; fwBtn: number; fsLogo: number
  rBtn: number; rCard: number; rChip: number; btnPx: number; pad: number; gap: number
  canvas: string; surface: string; s2: string; ink: string; body: string; muted: string; hair: string
  cardBorder: string; shadow: string; sideBg: string; sideBorder: string; navActive: string; btn2Bg: string; btn2Border: string
  learn: string; learnInk: string; learnSoft: string; perform: string; performSoft: string; nurseBg: string; nurseCoat: string
  /** Body line height (default 1.5). */
  lh?: number
  /** Replaces the navy tint (selected nav, chips, portrait backs) for this system. */
  appSoft?: string
}

export const THEMES: Record<string, Theme> = {
  /** F · Calm (10 Nov, Samyak: "I don't like the grey background … the whole design system feels way too sharp on my eyes").
   *  Our own system, built from what the calm systems in awesome-design-md share (Notion, Cal.com, Claude, Replicate):
   *  a white page with no grey canvas; text in a soft navy-charcoal instead of near-black (14:1, not 16–20:1);
   *  cool navy-tinted neutrals so the greys belong to the logo; cards lifted by a hairline and a faint navy shadow;
   *  rounder corners; Figtree at 16px with 1.6 line height. Every text pair passes WCAG AA (muted 6.1:1 on white,
   *  5.8:1 on the inset); input borders 6.1:1.
   *  10 Nov, Samyak: the cool blue tints (#f3f6f9 inset, #e8eef6 selected) read as "neon green"; Samyak wants a fill, just a
   *  better one. Warm paper (#f5f3ef) was "somehow worse … hard to read". Mobbin (Uxcel, Gumloop, Browserbase, Whop,
   *  Searchable): white page, hue-free light greys for fills (~#f4f4f4 behind images, ~#ececec selected), brand colour
   *  on text, icons and buttons only. So: inset/portrait #f4f4f5, selected #ececee with navy text, neutral hairlines. */
  calm: { name: 'Calm', font: "'Figtree', system-ui, sans-serif", head: "'Figtree', system-ui, sans-serif", fwHead: 600, lsHead: '-0.2px', fwStrong: 600, fsPage: 28, fsH2: 20, fsH3: 17, fsBody: 16, fsSm: 15, fsCap: 13, fsBtn: 16, fwBtn: 600, fsLogo: 22, rBtn: 10, rCard: 16, rChip: 9999, btnPx: 22, pad: 24, gap: 24, canvas: '#ffffff', surface: '#ffffff', s2: '#f4f4f5', ink: '#1c2b3e', body: '#2d3a4c', muted: '#4a5568', hair: '#e4e4e7', cardBorder: '1px solid #e7e7ea', shadow: '0 1px 2px rgba(28,43,62,0.04), 0 4px 14px rgba(28,43,62,0.05)', sideBg: '#ffffff', sideBorder: '1px solid #e7e7ea', navActive: '#ececee', btn2Bg: '#ffffff', btn2Border: '1px solid #c4c4cc', learn: '#113358', learnInk: '#113358', learnSoft: '#ececee', perform: '#113358', performSoft: '#ececee', nurseBg: '#f1f1f2', nurseCoat: '#113358', lh: 1.6, appSoft: '#ececee' },
  /** F · Calm with navy-tinted fills instead of neutral grey (10 Nov, Samyak: "add some colour to the backfill, just so I can see"). Same type, text and spacing as Calm. */
  calmTint: { name: 'Calm, navy tint', font: "'Figtree', system-ui, sans-serif", head: "'Figtree', system-ui, sans-serif", fwHead: 600, lsHead: '-0.2px', fwStrong: 600, fsPage: 28, fsH2: 20, fsH3: 17, fsBody: 16, fsSm: 15, fsCap: 13, fsBtn: 16, fwBtn: 600, fsLogo: 22, rBtn: 10, rCard: 16, rChip: 9999, btnPx: 22, pad: 24, gap: 24, canvas: '#ffffff', surface: '#ffffff', s2: '#f1f5fa', ink: '#1c2b3e', body: '#2d3a4c', muted: '#4a5568', hair: '#dde5ee', cardBorder: '1px solid #e1e8f0', shadow: '0 1px 2px rgba(28,43,62,0.04), 0 4px 14px rgba(28,43,62,0.05)', sideBg: '#ffffff', sideBorder: '1px solid #e1e8f0', navActive: '#e3ebf5', btn2Bg: '#ffffff', btn2Border: '1px solid #b7c3d2', learn: '#113358', learnInk: '#113358', learnSoft: '#e3ebf5', perform: '#113358', performSoft: '#e3ebf5', nurseBg: '#edf2f8', nurseCoat: '#113358', lh: 1.6, appSoft: '#e3ebf5' },
  wire: { name: 'Wireframe', font: "system-ui, -apple-system, 'Segoe UI', sans-serif", head: "system-ui, -apple-system, 'Segoe UI', sans-serif", fwHead: 600, lsHead: '0', fwStrong: 600, fsPage: 26, fsH2: 20, fsH3: 17, fsBody: 15, fsSm: 13, fsCap: 12, fsBtn: 15, fwBtn: 600, fsLogo: 20, rBtn: 4, rCard: 10, rChip: 999, btnPx: 22, pad: 20, gap: 20, canvas: '#f4f4f4', surface: '#ffffff', s2: '#f7f7f7', ink: '#111111', body: '#333333', muted: '#5e5e5e', hair: '#c9c9c9', cardBorder: '1px solid #c9c9c9', shadow: 'none', sideBg: '#ffffff', sideBorder: '1px solid #c9c9c9', navActive: '#e4e4e4', btn2Bg: '#ffffff', btn2Border: '1px solid #8a8a8a', learn: '#4a4a4a', learnInk: '#333333', learnSoft: '#e6e6e6', perform: '#262626', performSoft: '#e0e0e0', nurseBg: '#d9d9d9', nurseCoat: '#9a9a9a' },
  airbnb: { name: 'Airbnb', font: "'Figtree', system-ui, sans-serif", head: "'Figtree', system-ui, sans-serif", fwHead: 600, lsHead: '0', fwStrong: 600, fsPage: 28, fsH2: 20, fsH3: 16, fsBody: 16, fsSm: 14, fsCap: 13, fsBtn: 16, fwBtn: 500, fsLogo: 22, rBtn: 8, rCard: 14, rChip: 9999, btnPx: 24, pad: 24, gap: 24, canvas: '#f7f7f7', surface: '#ffffff', s2: '#f7f7f7', ink: '#222222', body: '#3f3f3f', muted: '#6a6a6a', hair: '#dddddd', cardBorder: '1px solid #ebebeb', shadow: 'rgba(0,0,0,0.02) 0 0 0 1px, rgba(0,0,0,0.04) 0 2px 6px, rgba(0,0,0,0.1) 0 4px 8px', sideBg: '#ffffff', sideBorder: '1px solid #ebebeb', navActive: '#f2f2f2', btn2Bg: '#ffffff', btn2Border: '1px solid #222222', learn: '#1a7f4b', learnInk: '#166a3e', learnSoft: '#ecf5ef', perform: '#1e2b58', performSoft: '#eceff6', nurseBg: '#f2f2f2', nurseCoat: '#1e2b58' },
  intercom: { name: 'Intercom', font: "'Geist', system-ui, sans-serif", head: "'Geist', system-ui, sans-serif", fwHead: 500, lsHead: '-0.5px', fwStrong: 500, fsPage: 28, fsH2: 22, fsH3: 18, fsBody: 16, fsSm: 14, fsCap: 12, fsBtn: 15, fwBtn: 500, fsLogo: 22, rBtn: 8, rCard: 12, rChip: 4, btnPx: 18, pad: 24, gap: 24, canvas: '#f5f1ec', surface: '#ffffff', s2: '#ede7df', ink: '#111111', body: '#2b2b2a', muted: '#626260', hair: '#d3cec6', cardBorder: '1px solid #e3ddd4', shadow: 'none', sideBg: '#f5f1ec', sideBorder: '1px solid #e3ddd4', navActive: '#ffffff', btn2Bg: '#ffffff', btn2Border: '1px solid #d3cec6', learn: '#2f6b3f', learnInk: '#2a5f38', learnSoft: '#e6eee3', perform: '#1d2b4f', performSoft: '#e5e8ef', nurseBg: '#ede7df', nurseCoat: '#1d2b4f' },
  mintlify: { name: 'Mintlify', font: "'Inter', system-ui, sans-serif", head: "'Inter', system-ui, sans-serif", fwHead: 600, lsHead: '0', fwStrong: 500, fsPage: 28, fsH2: 18, fsH3: 16, fsBody: 16, fsSm: 14, fsCap: 13, fsBtn: 14, fwBtn: 500, fsLogo: 20, rBtn: 9999, rCard: 12, rChip: 9999, btnPx: 20, pad: 24, gap: 20, canvas: '#ffffff', surface: '#ffffff', s2: '#f7f7f7', ink: '#0a0a0a', body: '#3a3a3c', muted: '#5a5a5c', hair: '#e5e5e5', cardBorder: '1px solid #e5e5e5', shadow: 'none', sideBg: '#ffffff', sideBorder: '1px solid #e5e5e5', navActive: '#f7f7f7', btn2Bg: 'transparent', btn2Border: '1px solid #e5e5e5', learn: '#0f7a55', learnInk: '#0b6446', learnSoft: '#ecf7f2', perform: '#15294f', performSoft: '#edf0f6', nurseBg: '#f7f7f7', nurseCoat: '#15294f' },
  notion: { name: 'Notion', font: "'Inter', system-ui, sans-serif", head: "'Inter', system-ui, sans-serif", fwHead: 600, lsHead: '-0.5px', fwStrong: 500, fsPage: 28, fsH2: 18, fsH3: 16, fsBody: 16, fsSm: 14, fsCap: 13, fsBtn: 14, fwBtn: 500, fsLogo: 20, rBtn: 8, rCard: 12, rChip: 9999, btnPx: 18, pad: 24, gap: 20, canvas: '#ffffff', surface: '#ffffff', s2: '#f6f5f4', ink: '#1a1a1a', body: '#37352f', muted: '#5d5b54', hair: '#e5e3df', cardBorder: '1px solid #e5e3df', shadow: 'none', sideBg: '#f6f5f4', sideBorder: 'none', navActive: '#e9e7e3', btn2Bg: 'transparent', btn2Border: '1px solid #c8c4be', learn: '#2b7048', learnInk: '#24603d', learnSoft: '#edf3ee', perform: '#1b2b52', performSoft: '#eceff5', nurseBg: '#f6f5f4', nurseCoat: '#1b2b52' },
  ibm: { name: 'IBM Carbon', font: "'IBM Plex Sans', system-ui, sans-serif", head: "'IBM Plex Sans', system-ui, sans-serif", fwHead: 400, lsHead: '0', fwStrong: 600, fsPage: 28, fsH2: 20, fsH3: 16, fsBody: 16, fsSm: 14, fsCap: 12, fsBtn: 14, fwBtn: 400, fsLogo: 20, rBtn: 0, rCard: 0, rChip: 9999, btnPx: 16, pad: 24, gap: 16, canvas: '#f4f4f4', surface: '#ffffff', s2: '#f4f4f4', ink: '#161616', body: '#393939', muted: '#525252', hair: '#e0e0e0', cardBorder: '1px solid #e0e0e0', shadow: 'none', sideBg: '#ffffff', sideBorder: '1px solid #e0e0e0', navActive: '#e8e8e8', btn2Bg: 'transparent', btn2Border: '1px solid #161616', learn: '#198038', learnInk: '#0e6027', learnSoft: '#defbe6', perform: '#001d6c', performSoft: '#edf5ff', nurseBg: '#f4f4f4', nurseCoat: '#001d6c' },
  vercel: { name: 'Vercel', font: "'Geist', system-ui, sans-serif", head: "'Geist', system-ui, sans-serif", fwHead: 600, lsHead: '-0.8px', fwStrong: 500, fsPage: 28, fsH2: 20, fsH3: 16, fsBody: 16, fsSm: 14, fsCap: 13, fsBtn: 14, fwBtn: 500, fsLogo: 20, rBtn: 6, rCard: 8, rChip: 9999, btnPx: 16, pad: 24, gap: 20, canvas: '#fafafa', surface: '#ffffff', s2: '#f5f5f5', ink: '#171717', body: '#4d4d4d', muted: '#666666', hair: '#ebebeb', cardBorder: '1px solid #ebebeb', shadow: '0 2px 2px rgba(0,0,0,0.04)', sideBg: '#ffffff', sideBorder: '1px solid #ebebeb', navActive: '#f2f2f2', btn2Bg: '#ffffff', btn2Border: '1px solid #ebebeb', learn: '#16794a', learnInk: '#11613b', learnSoft: '#ebf6f0', perform: '#1a2a52', performSoft: '#eef1f7', nurseBg: '#f5f5f5', nurseCoat: '#1a2a52' },
  oura: { name: 'Oura', font: "'Hanken Grotesk', system-ui, sans-serif", head: "'Newsreader', Georgia, serif", fwHead: 400, lsHead: '-0.3px', fwStrong: 600, fsPage: 36, fsH2: 24, fsH3: 20, fsBody: 17, fsSm: 15, fsCap: 13, fsBtn: 16, fwBtn: 600, fsLogo: 26, rBtn: 9999, rCard: 24, rChip: 9999, btnPx: 22, pad: 24, gap: 24, canvas: '#f7f1e8', surface: '#ffffff', s2: '#f1eade', ink: '#1c1b1a', body: '#2e2c29', muted: '#5f5c57', hair: '#e1dcd3', cardBorder: '1px solid #e1dcd3', shadow: 'none', sideBg: '#f7f1e8', sideBorder: '1px solid #e1dcd3', navActive: '#ffffff', btn2Bg: 'transparent', btn2Border: '1px solid #4a4741', learn: '#3b6a43', learnInk: '#2f5736', learnSoft: '#e9eedf', perform: '#1f2f50', performSoft: '#e7e9ee', nurseBg: '#f1eade', nurseCoat: '#1f2f50' }
}

export type ThemeId = keyof typeof THEMES

/** The design systems offered in the switcher. Letters match the canvas boards. */
export const THEME_CHOICES: { id: string; label: string; group: string }[] = [
  { id: 'calmTint', label: 'F2 · Calm, tinted (default)', group: 'Finalists' },
  { id: 'calm', label: 'F · Calm, neutral grey', group: 'Finalists' },
  { id: 'airbnb', label: 'A · Airbnb', group: 'Finalists' },
  { id: 'mintlify', label: 'C · Mintlify', group: 'Finalists' },
  { id: 'notion', label: 'D · Notion', group: 'Finalists' },
  { id: 'ibm', label: 'B · IBM Carbon', group: 'For comparison' },
  { id: 'vercel', label: 'E · Vercel', group: 'For comparison' },
  { id: 'wire', label: 'Wireframe', group: 'For comparison' },
  { id: 'intercom', label: 'Intercom (dropped)', group: 'Dropped' },
  { id: 'oura', label: 'Oura (dropped)', group: 'Dropped' },
]

const px = (n: number) => n + 'px'

/** The one app colour: the logo navy (#113358), its text shade and its light tint. */
export const BRAND = { navy: '#113358', navyInk: '#113358', navySoft: '#e8eef6' }

/** Writes a theme to CSS variables on <html>. Components only ever read the variables. */
/** Brand colours to compare (10 Nov, Samyak: "the blue is not set in stone ... give me some colour options that work for
 *  us and change the UI, even the logo"; then "I don't want a combo, it should be one colour"). One colour each, used
 *  everywhere outside a rotation and for the whole logo. The eleven rotation colours already cover almost every hue, so
 *  every option is deep and low in chroma: it frames the rotations instead of competing with them. 10-14:1 on white. */
/** Optional dark sidebar and page wash (10 Nov, from Samyak's Slack custom theme: "Darker sidebars", "Window gradient"). */
export interface SideStyle { bg: string; border: string; ink: string; muted: string; hover: string; selBg: string; selInk: string; logo: string }
export interface Palette { id: string; label: string; main: string; note: string; side?: SideStyle; window?: string; group?: string; swatch?: string[]; tintFrom?: string }
export const PALETTES: Palette[] = [
  { id: 'navy', label: 'Navy (current)', main: '#113358', note: 'The logo navy.' },
  { id: 'slate', label: 'Slate', main: '#1f2d3a', note: 'Near-neutral ink; the rotation colours do the talking.' },
  { id: 'plum', label: 'Plum', main: '#3e2152', note: 'The one hue no rotation uses.' },
  { id: 'petrol', label: 'Petrol', main: '#0e4552', note: 'Clinical blue-green.' },
  { id: 'indigo', label: 'Indigo', main: '#282c6e', note: 'Deeper and more violet than navy.' },
  { id: 'espresso', label: 'Espresso', main: '#3b2a22', note: 'Warm dark brown; quiet next to every rotation colour.' },
]

// ---- Colour helpers (WCAG relative luminance and contrast) ----
const hx = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
export function luminance(h: string) {
  const [r, g, b] = hx(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
/** Mix two hex colours; t is the share of b. */
export function mix(a: string, b: string, t: number) { const p = hx(a), q = hx(b); return toHex(p.map((v, i) => v * (1 - t) + q[i] * t)) }
function hsl(h: string): [number, number, number] {
  const [r, g, b] = hx(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  let hue = 0
  if (d) hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(hue * 60 + 360) % 360, d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l]
}
function fromHsl(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2
  const [a, b, d] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return toHex([a + m, b + m, d + m].map((v) => v * 255))
}
/** Same hue, lightness moved (darker on a light background, lighter on a dark one) until it reaches `target` on `bg`. */
export function toContrast(c: string, bg: string, target: number) {
  if (contrast(c, bg) >= target) return c
  const [h, s, l] = hsl(c), dir = luminance(bg) > 0.18 ? -1 : 1
  for (let i = 1; i <= 100; i++) { const L = l + dir * i * 0.01; if (L < 0 || L > 1) break; const x = fromHsl(h, s, L); if (contrast(x, bg) >= target) return x }
  return dir < 0 ? '#000000' : '#ffffff'
}
/** The lightest shade of a colour that still carries white text at `target` (dark-mode buttons). */
function lightestForWhite(c: string, target: number) {
  const [h, s] = hsl(c)
  for (let L = 0.8; L >= 0; L -= 0.01) { const x = fromHsl(h, s, L); if (contrast(x, '#ffffff') >= target) return x }
  return c
}
const chroma = (h: string) => { const v = hx(h); return (Math.max(...v) - Math.min(...v)) / 255 }

/** Slack themes (10 Nov, Samyak, the final list of ten). Slack's four values: system navigation, selected items,
 *  presence, notifications. Mapping: system navigation -> the side menu (text white or near-black, whichever reads);
 *  selected items -> the selected nav item (its text is the navigation colour when that reads at 4.5:1, else white or
 *  near-black); the app colour (buttons, links, selected text) is the navigation colour, or the selected colour when
 *  navigation is too pale (Banana, Barbra, Gray), darkened in its own hue to 5.5:1 on white. Box fills (inset, selected,
 *  nurse) are tinted from the same colourful slot ("apply the colour to the backfill of the boxes as well"). Presence
 *  and notifications only appear in the swatch. Rotation colours are never touched. */
function fromSlack(id: string, label: string, csv: string): Palette {
  const [nav, sel, presence, notif] = csv.toLowerCase().split(',').map((x) => x.trim())
  const colourful = [nav, sel].filter((x) => chroma(x) >= 0.15)
  const pick = colourful.find((x) => contrast(x, '#ffffff') >= 2) ?? [nav, sel].find((x) => contrast(x, '#ffffff') >= 4.5) ?? nav
  const main = toContrast(pick, '#ffffff', 5.5)
  // 10 Nov, Samyak: "I don't like the hard colours on the nav bar ... hints of the colours like the OnCall colours".
  // So in light mode a Slack theme has no coloured side menu: white menu, selected item and boxes tinted from the theme
  // colour, text in the app colour, exactly like the OnCall colours. (Dark mode builds its own dark menu from the hue.)
  const tintFrom = colourful[0] ?? main
  return { id: 'sl-' + id, label, main, tintFrom, note: 'Slack theme ' + label, group: 'More themes', swatch: [nav, sel, presence, notif] }
}
const SLACK: [string, string, string][] = [
  ['aubergine', 'Aubergine', '#611F69,#F9EDFF,#4CC894,#EABDFB'],
  ['clementine', 'Clementine', '#DC540C,#AC3D00,#007A5A,#C84600'],
  ['banana', 'Banana', '#FFF4B8,#8B6800,#007A5A,#AA8000'],
  ['jade', 'Jade', '#178F65,#0E674D,#007A5A,#007A5A'],
  ['lagoon', 'Lagoon', '#0071A4,#E3F8FF,#4CC894,#67D7F8'],
  ['barbra', 'Barbra', '#FFC4D9,#9E0B2E,#007A5A,#C01343'],
  ['gray', 'Gray', '#EAEAEA,#333133,#007A5A,#C01343'],
  ['moodindigo', 'Mood Indigo', '#1E328F,#F0F3FC,#4CC894,#A0B3F3'],
  ['tritanopia', 'Tritanopia', '#000000,#F8F8F8,#20A271,#EF3E75'],
  ['protanopia', 'Protanopia and Deuteranopia', '#2D0033,#F9EDFF,#20A271,#EABDFB'],
]
PALETTES.forEach((p) => { p.group = 'OnCall'; p.swatch = p.side ? [p.side.bg, p.side.selBg, p.main] : [p.main] })
PALETTES.push(...SLACK.map(([id, label, csv]) => fromSlack(id, label, csv)))

/** Live state the rotation looks read in dark mode (data/rotationLook.ts). */
let darkNow = false, surfaceNow = '#ffffff'
export const isDarkMode = () => darkNow
export const currentSurface = () => surfaceNow
/** A rotation colour adapted to dark mode: the fill (buttons, bars) stays exactly the rotation colour; only its text
 *  shade is lifted and its light tint becomes a dark tint, so text on the dark page still passes AA. */
export function darkRotation(learn: string) {
  const s = surfaceNow, soft = mix(s, learn, 0.26)
  return { ink: toContrast(toContrast(mix(learn, '#ffffff', 0.3), s, 7), soft, 4.8), soft }
}

/** A light tint of a colour: same hue, capped saturation, given lightness (0-1). */
export function tint(hex: string, light: number, maxSat: number) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn
  let h = 0
  const s0 = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  h = (h * 60 + 360) % 360
  const s = Math.min(s0, maxSat), c = (1 - Math.abs(2 * light - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = light - c / 2
  const [a, bb, cc] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return '#' + [a + m, bb + m, cc + m].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
}

export function applyTheme(id: string, paletteId = 'navy', dark = false) {
  const t = THEMES[id] ?? THEMES.calmTint
  const pal = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0]
  const grey = id === 'wire'
  // F2 (tinted) takes its fills from the palette's main colour; F keeps neutral fills; A-E keep their own fills.
  const tinted = id === 'calmTint'
  const tc = pal.tintFrom ?? pal.main
  const soft = tinted ? tint(tc, 0.93, 0.45) : t.appSoft ?? (pal.id === 'navy' ? BRAND.navySoft : tint(tc, 0.93, 0.45))
  const inset = tinted ? tint(tc, 0.97, 0.4) : t.s2
  const app = grey ? { c: t.learn, ink: t.learnInk, soft: t.learnSoft, perf: t.perform, perfSoft: t.performSoft } : { c: pal.main, ink: pal.main, soft, perf: pal.main, perfSoft: soft }
  const v: Record<string, string> = {
    font: t.font, head: t.head, 'fw-head': String(t.fwHead), 'ls-head': t.lsHead, 'fw-strong': String(t.fwStrong),
    'fs-page': px(t.fsPage), 'fs-h2': px(t.fsH2), 'fs-h3': px(t.fsH3), 'fs-body': px(t.fsBody), 'fs-sm': px(t.fsSm),
    'fs-cap': px(t.fsCap), 'fs-btn': px(t.fsBtn), 'fw-btn': String(t.fwBtn), 'fs-logo': px(t.fsLogo),
    'fs-rot': px(Math.round(t.fsPage * 0.93)), 'fs-pt': px(Math.round(t.fsPage * 0.86)),
    'r-btn': px(t.rBtn), 'r-card': px(t.rCard), 'r-chip': px(t.rChip), 'r-inner': px(Math.max(t.rCard - 4, 6)),
    'r-nav': px(Math.min(t.rBtn, 8)), 'r-small': px(Math.min(t.rCard, 12)), 'r-quote': px(Math.min(t.rCard, 14)),
    'btn-px': px(t.btnPx), pad: px(t.pad), gap: px(t.gap),
    canvas: t.canvas, surface: t.surface, s2: inset, ink: t.ink, body: t.body, muted: t.muted, hair: t.hair,
    'card-border': t.cardBorder, shadow: t.shadow, 'side-bg': t.sideBg, 'side-border': t.sideBorder === 'none' ? '0' : t.sideBorder,
    'nav-active': t.navActive, 'btn2-bg': t.btn2Bg === 'transparent' ? t.surface : t.btn2Bg, 'btn2-border': t.btn2Border,
    learn: app.c, 'learn-ink': app.ink, 'learn-soft': app.soft, 'theme-learn': app.c, 'theme-learn-ink': app.ink, 'theme-learn-soft': app.soft, perform: app.perf, 'perform-soft': app.perfSoft,
    lh: String(t.lh ?? 1.5), 'nurse-bg': tinted ? tint(tc, 0.95, 0.35) : t.nurseBg, 'nurse-coat': grey ? t.nurseCoat : pal.main, 'logo-ink': grey ? t.ink : pal.main,
    accent: grey ? t.ink : pal.main, 'accent-soft': grey ? t.s2 : soft, 'logo-beat': grey ? t.ink : pal.main, 'perform-ink': app.ink, danger: '#b42318',
    // Page header band: same as the page, no fill of its own (10 Nov, Samyak's comment: "i dont think i like idea of a
    // darker bg for the top part"; replaces the theme tint from V111 and the deep Slack-style band from V112).
    'band-bg': t.surface,
  }
  // Dark mode (10 Nov, Samyak: "let them set light, dark or system"). Dark neutrals carry a trace of the theme's hue; the
  // app colour is split in two: the fill is the lightest shade that still carries white text (4.6:1), the text shade is
  // lifted to 7:1 on the card colour. Body text 13:1, muted 6.6:1 on cards.
  // 10 Nov, Samyak ("match Slack"): like Slack's dark mode, the theme colour is used as a hue, not as written. The side
  // menu is a near-black of the theme hue (Slack Mood Indigo: #0f152e), the selected item a lighter shade of that panel
  // with white text, the header band a deep version of the theme colour (Slack's top bar: #0f1b5e), the page a dark
  // neutral carrying more of the hue than before. Every theme gets this in dark mode, OnCall colours included.
  let sideDark: SideStyle | null = null
  if (dark && !grey) {
    const [h, hs] = hsl(tc), k = chroma(tc) < 0.1 ? 0 : 1 // grey themes (Gray, Tritanopia) stay neutral
    const canvas = fromHsl(h, 0.22 * k, 0.085), surface = fromHsl(h, 0.2 * k, 0.12), s2d = fromHsl(h, 0.18 * k, 0.16), hair = fromHsl(h, 0.14 * k, 0.25)
    const ps = Math.min(hs, 0.5) * k
    sideDark = { bg: fromHsl(h, ps, 0.12), border: '0', ink: '#ffffff', muted: '#cdd2da', hover: fromHsl(h, ps, 0.19), selBg: fromHsl(h, Math.min(hs, 0.6) * k, 0.3), selInk: '#ffffff', logo: '#ffffff' }
    const fill = lightestForWhite(pal.main, 4.6), dsoft = k ? mix(surface, tc === pal.main ? fill : lightestForWhite(tc, 3), 0.3) : fromHsl(0, 0, 0.22)
    const ink = toContrast(toContrast(mix(fill, '#ffffff', 0.35), surface, 7), dsoft, 4.8)
    Object.assign(v, {
      canvas, surface, s2: s2d, ink: '#eceff3', body: '#d3d8df', muted: '#a8b1bd', hair, 'card-border': '1px solid ' + hair,
      shadow: '0 1px 2px rgba(0,0,0,0.35)', 'side-bg': canvas, 'side-border': '1px solid ' + hair, 'nav-active': dsoft,
      'btn2-bg': surface, 'btn2-border': '1px solid ' + fromHsl(h, 0.1 * k, 0.45),
      learn: fill, 'learn-ink': ink, 'learn-soft': dsoft, 'theme-learn': fill, 'theme-learn-ink': ink, 'theme-learn-soft': dsoft,
      perform: fill, 'perform-soft': dsoft, 'perform-ink': ink, 'nurse-bg': s2d, 'nurse-coat': fill, 'logo-ink': '#eceff3',
      accent: fill, 'accent-soft': dsoft, 'logo-beat': ink, danger: '#f4a29a', 'band-bg': canvas,
    })
  }
  darkNow = dark && !grey
  surfaceNow = v.surface
  const root = document.documentElement
  Object.entries(v).forEach(([k, val]) => root.style.setProperty('--' + k, val))
  // Dark sidebar and page wash: set only when the palette has them, so rotation tints still reach the nav otherwise.
  // Light mode: the palette's own side menu (if any). Dark mode: the Slack-style dark side menu above. The page wash is light-only.
  const sd = darkNow ? sideDark : grey ? undefined : pal.side
  const side: Record<string, string | undefined> = { 'side-ink': sd?.ink, 'side-muted': sd?.muted, 'side-hover': sd?.hover, 'side-sel-bg': sd?.selBg, 'side-sel-ink': sd?.selInk, 'side-logo': sd?.logo }
  Object.entries(side).forEach(([k, val]) => (val ? root.style.setProperty('--' + k, val) : root.style.removeProperty('--' + k)))
  if (sd) { root.style.setProperty('--side-bg', sd.bg); root.style.setProperty('--side-border', sd.border) }
  if (pal.window && !grey && !darkNow) root.style.setProperty('--canvas', pal.window)
  root.dataset.mode = darkNow ? 'dark' : 'light'
  root.style.colorScheme = darkNow ? 'dark' : 'light'
  root.dataset.ds = id
  root.dataset.palette = pal.id
}
