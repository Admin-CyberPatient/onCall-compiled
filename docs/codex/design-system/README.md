# OnCall design system (for Codex)

**Goal:** the production app looks and moves exactly like the prototype `app-v2/`. This folder is the design system the prototype actually uses: the values come from its code, not from memory or older notes.

**Source of truth, in order:** the prototype's code (`src/`) → `tokens.css` / `tokens.json` here (generated from that code) → the guides here → `docs/codex/pages/*` (content and behaviour of each page). If the guides and the code disagree, the code wins and the guide is out of date.

## What's here
| File | What it is | How Codex uses it |
|---|---|---|
| [tokens.css](tokens.css) | Every design token as CSS variables: light, dark, motion, layout, status colours, elevation, z-index, the 10 rotation looks (light and dark) and the 16 themes. **Generated** by `scripts/export-tokens.mjs`; checked 20 Nov against the running prototype (3,488 values: 16 themes × light/dark × every rotation, 0 mismatches). | Import once at the app root. Never retype a value. |
| [tokens.json](tokens.json) | The same values as data. | For tests, a Tailwind/theme config if the platform needs one, or Storybook. |
| [01_FOUNDATIONS.md](01_FOUNDATIONS.md) | Colour roles, type scale, spacing, radius, elevation, icons, imagery, motion, breakpoints, accessibility. | Read before building anything. |
| [02_COMPONENTS.md](02_COMPONENTS.md) | Every shared component: anatomy, props, variants, states, exact sizes, and its CSS file. | Build these first, then pages from them. |
| [03_LAYOUT_AND_PATTERNS.md](03_LAYOUT_AND_PATTERNS.md) | App shell, page header, page column, grids, cards, overlays, phone layout, and which CSS styles each screen. | Build pages to these patterns. |
| [04_FIDELITY_CHECKLIST.md](04_FIDELITY_CHECKLIST.md) | How to prove a page matches the prototype (jump states, widths, modes, motion), and the known gaps. | Run for every page before it's called done. |

## The five rules
1. **Port the styles, don't re-derive them.** Every prototype stylesheet (`src/styles/global.css`, `src/components/*.module.css`, `src/screens/*.module.css`) uses only the tokens. Copy them into the production components with the markup they style, then adapt class names if you must. Rebuilding a component from the prose in these guides loses details (staggers, hover lifts, phone overrides) that are only in the CSS.
2. **Tokens only.** No hex value, font size or duration in a component that a token already covers. The exceptions that exist in the prototype are listed in 01 §1.6 and 04 §4; don't add more.
3. **One app colour.** The logo navy `#113358` everywhere outside a rotation; inside a rotation (its page, its patients, their debriefs) that rotation's own colour, set with `data-rotation` (01 §1.4). Status colours are separate and always come with a word.
4. **Desktop first at 1280, works at 390, never scrolls sideways at 320.**
5. **Motion is Lively, and off when the learner's device asks for reduced motion** (01 §6).

## Setup in production
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap">
<html lang="en" data-mode="light" data-palette="navy" data-motion="lively">
```
- Import `tokens.css`, then a port of `src/styles/global.css` (reset, focus ring, keyframes, the subtle global transitions).
- `data-mode`: `light` | `dark`. "System" in Settings resolves to one of them from `prefers-color-scheme` and follows changes.
- `data-palette`: the learner's Theme from Settings → Appearance (default `navy`).
- `data-motion="lively"`: in the prototype the demo bar sets this (`dev/DemoBar.tsx`). Production must set it itself; `tokens.css` already makes Lively the default values.
- `data-rotation="<id>"` on the root of any page or block inside a rotation.
- The prototype only loads the other fonts in `index.html` (IBM Plex Sans, Geist, Hanken Grotesk, Inter, Newsreader) for old comparisons. **Load Figtree only.**

## Keeping it current
When the prototype's tokens change, run in `app-v2/`:
```bash
npm run tokens:export
```
That rewrites `tokens.css`, `tokens.json` and the `oncall-ui` Codex skill's `references/tokens.css` from the code. The guides are written by hand; update them in the same task as any component change.

## Related
- `docs/codex/DESIGN_SYSTEM.md`: the short version, pointing here.
- `codex-skills/oncall-ui/`: the Codex skill (same tokens, plus `components.css` and a checklist).
- `docs/current/03_Design_System_Plan.md`: why the system is what it is.
- `docs/screen-map.html` and `docs/codex/pages/90_dev_tools.md`: the jump states used to compare pages.
