// Writes the design tokens exactly as the prototype computes them at runtime (styles/themes.ts applyTheme,
// data/rotationLook.ts), so the production app can match the prototype without guessing.
// Run from app-v2/: npm run tokens:export
// Writes: ../docs/codex/design-system/tokens.css, tokens.json, and ../codex-skills/oncall-ui/references/tokens.css.
import { build } from 'esbuild'
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const src = join(here, '../src')
const tmp = join(here, '.export-tokens.tmp.mjs')

// A stand-in <html> that records what applyTheme writes.
let store = {}
const root = { style: { setProperty: (k, v) => { store[k.replace(/^--/, '')] = v }, removeProperty: (k) => { delete store[k.replace(/^--/, '')] } }, dataset: {} }
globalThis.document = { documentElement: root }

await build({
  stdin: { contents: "export { applyTheme, darkRotation, PALETTES } from './styles/themes'; export { ROTATION_LOOK } from './data/rotationLook'", resolveDir: src, loader: 'ts' },
  bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'error',
})
let T
try { T = await import(pathToFileURL(tmp).href) } finally { rmSync(tmp, { force: true }) }

const run = (palette, dark) => { store = {}; T.applyTheme('calmTint', palette, dark); return { ...store } }
const light = run('navy', false)
const dark = run('navy', true)
// darkRotation reads the dark surface set by the last applyTheme call, so compute it straight after the dark run.
const rotations = {}
for (const [id, k] of Object.entries(T.ROTATION_LOOK)) {
  rotations[id] = k.learn
    ? { image: k.image, light: { learn: k.learn, 'learn-ink': k.ink, 'learn-soft': k.soft, 'rot-accent': k.accent }, dark: { learn: k.learn, 'learn-ink': T.darkRotation(k.learn).ink, 'learn-soft': T.darkRotation(k.learn).soft, 'rot-accent': k.accent } }
    : { image: k.image, light: null, dark: null }
}
// The variables a theme (palette) can change; everything else is the same for every theme.
const PALETTE_KEYS = ['s2', 'nav-active', 'learn', 'learn-ink', 'learn-soft', 'theme-learn', 'theme-learn-ink', 'theme-learn-soft', 'perform', 'perform-soft', 'perform-ink', 'nurse-bg', 'nurse-coat', 'logo-ink', 'accent', 'accent-soft', 'logo-beat', 'canvas', 'surface', 'hair', 'card-border', 'side-bg', 'side-border', 'btn2-bg', 'btn2-border', 'band-bg', 'side-ink', 'side-muted', 'side-hover', 'side-sel-bg', 'side-sel-ink', 'side-logo']
const palettesFixed = T.PALETTES.map((p) => {
  const l = run(p.id, false), d = run(p.id, true)
  // Rotation colours in dark mode depend on the theme's dark surface (darkRotation reads the last dark applyTheme).
  const rotDark = Object.fromEntries(Object.entries(T.ROTATION_LOOK).filter(([, k]) => k.learn).map(([id, k]) => { const r = T.darkRotation(k.learn); return [id, { 'learn-ink': r.ink, 'learn-soft': r.soft }] }))
  const pick = (v) => Object.fromEntries(Object.entries(v).filter(([k]) => PALETTE_KEYS.includes(k)))
  return { id: p.id, label: p.label, group: p.group, main: p.main, light: pick(l), dark: pick(d), rotDark }
})

// Values that live in CSS files rather than themes.ts (styles/global.css, components/ui.module.css, shell.module.css,
// the debrief modules). Kept here by hand; the comment beside each says where it comes from.
const MOTION = { // global.css :root[data-motion='lively'] — the shipped motion (Samyak, 12 Nov: "always Lively")
  ease: 'cubic-bezier(0.34, 1.4, 0.5, 1)', 'ease-io': 'cubic-bezier(0.45, 0, 0.25, 1)', glide: 'cubic-bezier(0.32, 0.72, 0, 1)',
  't-fast': '180ms', 't-med': '320ms', 't-slow': '800ms', 't-page': '300ms', stagger: '50ms', lift: '-4px', 'enter-y': '16px', press: '0.96',
}
const LAYOUT = { // shell.module.css
  'content-max': 'clamp(1000px, 84vw, 1440px)', 'page-x': 'clamp(24px, 3vw, 48px)', 'side-w': '220px', 'top-bar-h': '64px', 'phone-gutter': '16px',
}
const STATUS = { // breakdown / historyReview / debriefD / debriefE modules: always shown with a word, never colour alone
  ok: '#2b6a45', 'ok-soft': '#e8f3ec',
  missed: '#8a4a00', 'missed-soft': '#fbf0dc', // Breakdown, history review, patient chart, skill guidance
  warn: '#8a4f00', 'warn-soft': '#fdf3e4',     // debrief D/E "to fix" ink and fill
  wrong: '#a1262b', 'wrong-soft': '#fbe6e6',   // Breakdown "Incorrect", skill guidance "Wrong choice", Admin blocking
  danger: '#b42318', 'danger-soft': '#fdeceb', // errors, Unsafe to miss, danger buttons (dark: #f4a29a)
}
const ELEVATION = { // ui.module.css, shell.module.css
  'shadow-pop': '0 8px 24px rgba(17, 51, 88, 0.16)', 'shadow-modal': '0 20px 60px rgba(0, 0, 0, 0.22)',
  'shadow-panel': '-12px 0 40px rgba(0, 0, 0, 0.14)', 'shadow-btn-lg': '0 6px 18px rgba(10, 20, 35, 0.14)',
  'shadow-seg-on': '0 1px 2px rgba(0, 0, 0, 0.12)', 'scrim': 'rgba(17, 17, 17, 0.42)', 'scrim-panel': 'rgba(17, 17, 17, 0.25)',
}
const Z = { // as used in the prototype
  'z-sticky': '15', 'z-tabbar': '20', 'z-menu': '60', 'z-scrim': '40', 'z-panel': '41', 'z-skip': '100',
}

const block = (sel, vars, indent = '  ') => !Object.keys(vars).length ? '' : `${sel} {\n${Object.entries(vars).map(([k, v]) => `${indent}--${k}: ${v};`).join('\n')}\n}\n`
const date = new Date().toISOString().slice(0, 10)
let css = `/* OnCall design tokens — generated ${date} by app-v2/scripts/export-tokens.mjs from the prototype's own code.
   Do not edit by hand: change app-v2 and run \`npm run tokens:export\`.
   Fixed system: F2 · Calm, tinted (calmTint), logo navy #113358, motion Lively.
   Font: Figtree 400/500/600/700 — https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap
   Attributes on <html>: data-mode="light|dark", data-palette="<id>" (Settings → Appearance → Theme; default navy).
   Inside a rotation set data-rotation="<id>" on the page root; it overrides --learn, --learn-ink, --learn-soft, --rot-accent. */

`
css += block(':root', { ...light, 'rot-accent': 'var(--theme-learn)', ...MOTION, ...LAYOUT, ...STATUS, ...ELEVATION, ...Z, 'color-scheme-note': '"light"' }).replace('  --color-scheme-note: "light";', '  color-scheme: light;')
css += '\n/* Dark mode (Settings → Appearance → Colour mode; System follows prefers-color-scheme).\n   Status colours (--ok, --missed, --wrong, --warn and their -soft fills) are not adapted to dark in the prototype yet. */\n'
css += block(":root[data-mode='dark']", { ...Object.fromEntries(Object.entries(dark).filter(([k, v]) => light[k] !== v || !(k in light))) }).replace(/\n}\n$/, '\n  color-scheme: dark;\n}\n')
css += '\n/* Reduced motion: every duration 0, no lift, no travel, no press. */\n'
css += `@media (prefers-reduced-motion: reduce) {\n  :root { --t-fast: 0ms; --t-med: 0ms; --t-slow: 0ms; --t-page: 0ms; --stagger: 0ms; --lift: 0px; --enter-y: 0px; --press: 1; }\n}\n`
css += '\n/* Rotation looks (data/rotationLook.ts; Admin can change them per rotation). Rotations without a look use the app colour. */\n'
for (const [id, r] of Object.entries(rotations)) {
  if (!r.light) { css += `[data-rotation='${id}'] { --learn: var(--theme-learn); --learn-ink: var(--theme-learn-ink); --learn-soft: var(--theme-learn-soft); --rot-accent: var(--muted); }\n`; continue }
  css += block(`[data-rotation='${id}']`, r.light)
}
css += '\n/* Rotation looks in dark mode: the fill stays the rotation colour; its text shade and tint adapt (themes.ts darkRotation). */\n'
for (const [id, r] of Object.entries(rotations)) if (r.dark) css += block(`:root[data-mode='dark'] [data-rotation='${id}']`, r.dark)
css += '\n/* Themes (Settings → Appearance → Theme). Navy is the default and is the :root above. */\n'
for (const p of palettesFixed) {
  if (p.id === 'navy') continue
  css += block(`:root[data-palette='${p.id}']`, Object.fromEntries(Object.entries(p.light).filter(([k, v]) => light[k] !== v)))
  // Dark blocks list every variable a theme sets (not only the ones that differ from navy), so no light value from the
  // theme's light block can win in dark mode.
  css += block(`:root[data-palette='${p.id}'][data-mode='dark']`, p.dark)
  for (const [id, v] of Object.entries(p.rotDark)) if (v['learn-ink'] !== rotations[id].dark['learn-ink'] || v['learn-soft'] !== rotations[id].dark['learn-soft']) css += block(`:root[data-palette='${p.id}'][data-mode='dark'] [data-rotation='${id}']`, v)
}

const json = {
  generated: date, source: 'app-v2/scripts/export-tokens.mjs', system: 'F2 · Calm, tinted (calmTint)', font: 'Figtree',
  light, dark, motion: MOTION, layout: LAYOUT, status: STATUS, elevation: ELEVATION, z: Z, rotations,
  palettes: palettesFixed.map((p) => ({ id: p.id, label: p.label, group: p.group, main: p.main, light: p.light, dark: p.dark, rotationsDark: p.rotDark })),
}

const out = join(here, '../docs/codex/design-system')
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'tokens.css'), css)
writeFileSync(join(out, 'tokens.json'), JSON.stringify(json, null, 2) + '\n')
const skill = join(here, '../codex-skills/oncall-ui/references/tokens.css')
try { readFileSync(skill); writeFileSync(skill, css) } catch { /* skill folder missing: skip */ }
console.log(`Wrote tokens.css (${css.split('\n').length} lines) and tokens.json to docs/codex/design-system/, and the oncall-ui skill's tokens.css`)
