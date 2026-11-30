# 04 · Fidelity checklist

How to prove a production page matches the prototype. A page isn't done until every box below is ticked for each of its jump states.

## 1. Run the reference
```bash
cd app-v2
npm install
npm run dev
```
Open `http://localhost:5180`. The **demo bar** at the top sets the learner scenario, plan, colour mode and theme, and jumps to any of ~150 named states (IDs in `docs/screen-map.html` and `docs/codex/pages/90_dev_tools.md`; each page doc lists its own). Hide the demo bar (its **Hide** button) before taking reference screenshots; it adds 52px at the top (`--demo-h`).

## 2. Compare, for every jump state of the page
Take screenshots of the prototype and of production with the same state, data and size, and compare them side by side or as an overlay diff.
- [ ] **Widths:** 1280 × 800 (design width), 1440, 1024 (sidebar + narrow page column), 768, 390 × 844 (phone), 360 and 320 (no sideways scroll).
- [ ] **Modes:** light and dark.
- [ ] **Colour:** outside a rotation in navy; inside at least two rotations with very different colours (e.g. Gastroenterology orange and Respirology blue) and one without a look (Endocrinology); shifts in navy and without the rotation anywhere.
- [ ] **Theme:** one non-navy theme (e.g. Plum) changes the app colour, logo and tints, and leaves rotation colours alone.
- [ ] **Plans:** Free, Trial, Premium and Institution where the page differs.
- [ ] **States:** loading, empty, error, locked, paused, and long names / long copy (wrap, never overflow).

## 3. Check the details screenshots miss
- [ ] Computed values match: in DevTools pick an element in both apps and compare font size, weight, line height, colour, padding, gap, radius, border and shadow. Every value should come from a token (`var(--…)`).
- [ ] Hover: buttons, tiles and shift cards lift 4px; secondary buttons fill `--s2`; links keep their underline.
- [ ] Press: buttons settle to `scale(.98)`; other controls to `--press`.
- [ ] Focus: Tab through the page; every control shows the 2px `--ink` ring with a 2px offset, in visual order.
- [ ] Motion: page blocks arrive 50ms apart; cards below the fold wait until scrolled to; modals pop in and out; side panels and phone sheets glide; bars fill over 800ms; the radar draws its target ring and climbs. Compare a screen recording at the same speed.
- [ ] Reduced motion (OS setting): nothing moves; everything is there at once.
- [ ] Touch (DevTools touch emulation): every control ≥44×44; nothing needs hover.
- [ ] Overlays: focus moves in, Esc closes, focus returns, the page behind doesn't scroll, one scroll bar at a time.
- [ ] Text: no text under 12px; numbers tabular; sentence case; "OnCall" spelt as one word.
- [ ] Contrast: run an axe or Lighthouse check in both modes; no AA failures.
- [ ] Copy matches the page doc word for word (no diagnoses outside the debrief, "rotation" and "patient", never "case" or "department").

## 4. Known gaps in the prototype (decide, don't copy blindly)
| Gap | Where | Recommendation |
|---|---|---|
| Status colours are hard-coded per module, with two near-twins (#8a4a00 / #8a4f00, #a1262b / #b42318) | breakdown, historyReview, patientChart, skillGuidance, debriefD, debriefE, radar | Use the `--ok/--missed/--warn/--wrong/--danger` tokens, keeping each module's shade so pages match. Ask Samyak before merging the twins. |
| Status colours don't adapt to dark mode | same modules | Needs a dark set designed by Samyak; until then, keep the light values (they sit on light chips). Flag in review. |
| Some labels are 11px (phone tab bar with the nurse, a few debrief, nurse and Progress labels) | `shell`, `debriefD`, `nurse`, `screens`, `progress`, `historyReview`, `profWalk`, `auth`, `flow` modules | Rule is 12px minimum; match the prototype but raise it with Samyak. |
| Motion only becomes Lively when the demo bar sets `data-motion="lively"`; without it the base `:root` values in `global.css` are slower and smaller | `styles/global.css`, `dev/DemoBar.tsx` | Production: Lively is the default (as in `tokens.css`); don't port the non-Lively base values. |
| `index.html` loads five comparison fonts | `app-v2/index.html` | Load Figtree only. |
| `ScoreBar` and the `CompBars` target tick are drawn at 80% regardless of the rotation's target | `basics.tsx`, `radar.module.css .barTarget` | Draw at the rotation's target (the radar already does). |
| The debrief's "Simple" version (DebriefE) and the design-system switcher | `DebriefE.tsx`, `themes.ts` comparison themes | Don't ship. |
| The Shell and the nurse's place changed on 20 Nov and may still move | `Shell.tsx`, `Nurse.tsx` | Re-read the code (and `pages/00_app_shell.md`, `pages/01_charge_nurse.md`) when building the shell. |

## 5. When the prototype changes
1. Run `npm run tokens:export` in `app-v2/` (rewrites `tokens.css` / `tokens.json`).
2. Diff the changed `*.module.css` files since the last port and apply the same changes.
3. Re-run §2 and §3 for the affected pages.
