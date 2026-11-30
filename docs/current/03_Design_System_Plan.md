---
title: OnCall design system plan
updated: 2026-11-09
status: Current. Decision: adopt a proven DESIGN.md instead of building a custom system.
---

# Design system plan

**Where it stands (9 Nov):** the prototype in `app/` carries the finalists A Airbnb, C Mintlify and D Notion (plus B IBM Carbon, E Vercel and Wireframe for comparison) in `app/src/styles/themes.ts`, switched in the demo bar. No single system is final yet. Colour is decided separately: one app colour, the logo navy, and each rotation's own colour inside it (`01_Current_Rules.md`, Colour).

## Decision
Don't build a custom design system. Pick one proven DESIGN.md from https://github.com/VoltAgent/awesome-design-md, keep its type scale, spacing, radius, button sizes and component styling, and change only **colour** and **logo**.

## How we choose
In Claude Code, build **Home** and the **Patient page** in five versions and compare them side by side (prompt: `docs/_archive/05_Prompt_Dashboard_Versions.md`):

| Version | Source | Why it's a candidate | Watch out for |
|---|---|---|---|
| A | Cal.com | Clean, neutral product UI, good for lists | Can feel generic |
| B | Intercom | Warm, approachable, built around chat (suits the nurse) | Check the font licence |
| C | Mintlify | Reading-first, close to education | More documentation than dashboard |
| D | Notion | Warm minimal, familiar to learners | Very recognisable; avoid looking like Notion |
| E | Oura | The only health-adjacent system in the collection | Comes from a marketing site; needs adapting to product UI |

### Round 2 (8 Nov 2026), on Option C
Cal.com was dropped before building (Samyak didn't like its font kerning); Airbnb took its place. After seeing Option C in all five, Samyak's finalists are **Airbnb, Mintlify and Notion**. Intercom and Oura were dropped because their warm page backgrounds read as pinkish and grey-brown. They are kept on the canvas page "Option C · Design systems · Dropped". New candidates in their place:

| Version | Source | Why it's a candidate | Watch out for |
|---|---|---|---|
| B | IBM (Carbon) | Cool grey and white, square corners, open font (IBM Plex Sans); the most clinical and structured | Can feel corporate |
| E | Vercel | Near-white, hairline borders, open font (Geist); no brand colour, so green and navy stand out | Very stark; built for developers |

Current line-up on the canvas: A Airbnb · B IBM Carbon · C Mintlify · D Notion · E Vercel.

The 5 Nov OnCall system (Figtree, sage, pill buttons) was tried and rejected by Samyak on 7 Nov; it is not a candidate.

Before the five versions, Claude Code does one Mobbin pass to settle a single shared layout (structure only), so the comparison is only between design systems.

Left out: Linear (dark, dense, for developers), Stripe (commercial font), Claude (Anthropic's own brand). None of the collection is healthcare or education; Oura is the closest.

## Rules for whichever we pick
- **Font licence:** if the source uses a commercial font, swap in an open font with similar proportions (Inter, Figtree, Geist). Check before shipping.
- **Don't copy a recognisable brand look** (signature illustrations, logo-like shapes, a brand's exact accent colour).
- **Our colours (changed 2026-11-09):** one app colour, the logo navy (#113358), in every design system except Wireframe; rotation colours only inside rotations. Safety red only for safety flags, always with words. (Was: green = learning, navy = performing.) The design systems now differ in type, radius, borders and surfaces, not in accent colour.
- The winning file becomes `DESIGN.md` in the repo root, beside `AGENTS.md`. Codex and Claude Code read it.
- WCAG 2.1 AA, targets ≥ 44 px, text ≥ 12 px, every score and status has words.

## Components today's decisions add or change
(Build these in the chosen system; they're product decisions, not visual ones.)

| Component | Change |
|---|---|
| LevelChip | **Retired.** Levels are now 0–100 scores. Needs a score display and a rule for colouring scores against the target. |
| PatientCard | States: not met · paused (Resume, where you stopped, View patient) · seen (best score, visits, mini radar on hover/focus/tap) · shift version (setting, no rotation). |
| RotationPath | Guided → Supervised → Independent, 2 patients each, stamps, then the certificate. |
| NurseChat | Becomes a corner avatar + status bubble + compact chat that grows + spotlight tour. |
| WeekStrip | "2 of 3 visits" + day row; practised = started, resumed or finished a patient. |
| **New:** CompetencyRadar | 7 axes, 0–100, target ring, dotted single points, faint "started" shape, play, radar/table switch, filters (Progress only). |
| **New:** CompetencyPanel | Side panel: score vs target, meaning, who to see again (nurse line), reading. |
| **New:** ProfessorOverlay | Corner avatar inside the simulation, menu with "Stop for today", comment bubble. |
| **New:** PatientPage | Header, voice choice, reading (Guided), Start/Resume, Start over, debrief history. |
| **New:** FirstWeekChecklist | 4 items, ticks itself, dismissible. |
| **New:** MilestoneOverlay | Phase stamp · below target · certificate (full screen). |
| **New:** Stamp | Phase stamps now; effort/quality/judgment stamps later. |
| **New:** E-portfolio page | Public, privacy controls. |

## Text width (17 Nov)
Paragraphs and headings fill their container: no ch/em measure caps and no `text-wrap: pretty`/`balance` on the learner site (01 has the rule and its three exceptions). Where a shorter line is wanted, narrow the container, not the text.

## Motion
Follow `OnCall_Motion_and_Delight_Principles.md` (project), with two corrections: the competency map is now a radar (not a grid), and we design desktop first (not phone first). Motion must mean something; no confetti; reduced motion always respected.
- **Button size sm (2026-11-10):** `<Button size="sm">` (36px, smaller padding and text) for actions inside rows and tables, e.g. Debrief and Resume. Use the secondary (stroke) variant there.
- **Button size lg (2026-11-10):** `<Button size="lg">` (56px, larger text, soft shadow) for a page's single main action, e.g. the patient page header. One per page.

- **Fold (10 Nov, critique):** `details.fold` with a 48px summary row (title, count, chevron) for secondary debrief sections; ScorePlan folds every skill after the first (Show/Hide). Respects reduced motion.
- **Touch targets (10 Nov, critique):** under `@media (pointer: coarse)` every control is at least 44px (Button sm, segmented, info tips via a hit-area pseudo-element, radar skill hits, breadcrumbs, nurse chips, professor buttons).
- **Text wrapping (10 Nov):** running text in main uses `text-wrap: pretty`, h1/h2 `text-wrap: balance`.

## F · Calm (10 Nov, new default)
Why: Samyak disliked A’s grey page and found the whole system "too sharp on my eyes". Measured: A’s text was already AA (ink 15.9:1, muted 5.4:1); the harshness came from near-black on pure white, the grey canvas and a three-layer shadow. Reviewed the calm systems in VoltAgent/awesome-design-md (Notion, Cal.com, Claude, Replicate, Apple, Mintlify) and took what they share; none uses navy, so the neutrals are tinted toward the logo navy instead.

| Token | Value | Contrast |
|---|---|---|
| canvas / surface | #ffffff / #ffffff | |
| s2 (inset, chips) | #f3f6f9 | |
| ink | #1c2b3e | 14.3:1 on white |
| body | #364559 | 9.8:1 |
| muted | #56627a | 6.1:1 on white, 5.7:1 on s2, 5.3:1 on navy tint |
| hair / card border | #dfe5ec / #e2e8ef | decorative |
| input border | var(--muted) | 6.1:1 (needs 3:1) |
| secondary button border | #b9c4d1 | label carries the meaning |
| shadow | 0 1px 2px rgba(17,51,88,.04), 0 4px 14px rgba(17,51,88,.05) | |
| radius | button 10 · card 16 · chip pill | |
| type | Figtree; page 28 · h2 20 · h3 17 · body 16 · small 15 · caption 13; line height 1.6 (new `--lh`) | |

Checked: every visible text node in all 135 demo states against its real background (opacity included): no AA failures (only flags: screen-reader-only text, a disabled button). The radar’s "where you started" line went from #9a9a9a (2.8:1) to #7d7d7d (4.1:1) for the 3:1 graphics rule. No overflow at 375.
- **Calm inset, revised (10 Nov, Samyak: the tint on the reading cards "feels too neon green"):** s2 #f3f6f9 → #f6f7f8 (no hue; muted text 5.7:1 on it), nurse background #eef2f7 → #f1f2f4. Reading tiles (Home and patient page) are now white with a hairline, not filled.
- **Calm fills, revised again (10 Nov, Samyak: "I still want there to be a fill … a better colour that works"):** one warm paper family instead of cool blue tints: s2 #f5f3ef (muted 5.5:1), selected / learn-soft / perform-soft #efebe4 (muted 5.2:1; new optional theme token `appSoft` so only Calm changes), nurse #f1eee9, hairlines #e3dfd8 and card border #e8e4dd, secondary button border #c9c2b7. Reading tiles are filled again. Contrast sweep of all 135 states: no AA failures.
- **Calm fills, final pass (10 Nov, Mobbin):** checked Uxcel, Gumloop, Browserbase, Whop, Searchable, Squarespace, Plane, Canny, SchoolAI. Almost all use a white page with neutral greys for fills (~#f4f4f4 behind images, ~#ececec for the selected nav), brand colour only on text/icons/buttons; tinted fills only on tiny chips. Calm now: s2 #f4f4f5 (muted 6.4:1 on it), selected #ececee, hairlines #e4e4e7 / #e7e7ea, nurse #f1f1f2, muted #4a5568 (7.5:1 on white), body #2d3a4c (11.5:1). Contrast sweep of all 135 states: clean.
- **F2 · Calm, navy tint (10 Nov, for comparison):** Calm with navy-tinted fills: inset/portrait #f1f5fa (muted 6.9:1), selected #e3ebf5 (muted 6.3:1, navy 10.7:1), hairlines #dde5ee / #e1e8f0, nurse #edf2f8. In the switcher next to F; F (neutral) stays the default until Samyak picks.

## Brand palettes (10 Nov, to compare)
The rotation colours already span almost every hue (orange, blue, pink-red, teal, yellow, green, light blue, crimson, periwinkle, purple), so a main colour that competes with them would make the frame look like another rotation. Every option is deep and low in chroma, so it frames the rotations; the accent stays small.

| Palette | Main | Accent | Main on white | Accent on white | Why |
|---|---|---|---|---|---|
| Navy (current) | #113358 | #113358 | 12.8:1 | 12.8:1 | The logo navy, one colour |
| Navy + coral | #113358 | #c4462f | 12.8:1 | 4.9:1 | Keeps the brand; warm heartbeat |
| Slate + sage | #1f2d3a | #2f7a6b | 14.1:1 | 5.1:1 | Near-neutral frame; rotations do the talking |
| Aubergine + gold | #3e2152 | #9a6a12 | 13.6:1 | 4.7:1 | The one hue no rotation uses |
| Petrol + apricot | #0e4552 | #c2521e | 10.5:1 | 4.7:1 | Clinical blue-green, warm accent |
| Indigo + amber | #282c6e | #b45309 | 12.5:1 | 5.0:1 | Deeper, more violet navy |

How it is wired: `PALETTES` and `tint()` in `styles/themes.ts`; `applyTheme(theme, palette)`. The main colour drives --learn / --perform / --theme-learn, --nurse-coat and --logo-ink. In F2 the fills are tints of the main colour (selected: lightness 93%, inset: 97%, nurse: 95%). New tokens --accent, --accent-soft and --logo-beat (the logo heartbeat, via `Logo` tone ink). Inside a rotation the rotation colour still replaces the main colour. Contrast sweep of all 135 states with the lowest-contrast palette (Petrol): clean. Not changed yet: favicon and app icon files, the certificate shadow tint, the dev Admin button.
- **Brand colours, one colour each (10 Nov, Samyak: no combos):** accents dropped; --accent and --logo-beat now equal the main colour. Options: Navy #113358, Slate #1f2d3a (14.1:1), Aubergine #3e2152 (13.6:1), Petrol #0e4552 (10.5:1), Indigo #282c6e (12.5:1), Espresso #3b2a22 (13.6:1, new: warm dark brown, no rotation is brown). Coral, sage, gold, apricot and amber accents are dropped. F2 renamed "Calm, tinted" because its fills follow the brand colour.

## Themes and dark mode (10 Nov)
**Slack mapping.** Slack's ten values: sidebar, menu hover, active item, active item text, hover item, sidebar text, presence, mention badge, top nav, top nav text. Ours: sidebar -> `--side-bg`; sidebar text -> `--side-ink` (and the side logo), a 18% blend toward the sidebar -> `--side-muted`; hover item -> `--side-hover`; active item + its text -> `--side-sel-bg` / `--side-sel-ink`; the active item (or the first colourful slot when it is grey; the theme's dark text colour when the pick is very pale, as in Banana and Sweet Treat) -> the app colour, darkened in its own hue to 5.5:1 on white. Any text under 4.5:1 on its fill is swapped for white or near-black; a selected fill that carries neither (Discotheque) is darkened to 4.6:1. Presence and mention badge only appear in the swatch. All 28 themes checked: side text, muted, hover and selected pairs all >= 4.5:1.
**Dark mode.** Neutrals carry a trace of the theme hue: canvas L 8.5%, cards 12%, inset 16%, hairline 25%. Text #eceff3, body #d3d8df, muted #a8b1bd. The app colour splits in two: the fill (buttons, bars) is the lightest shade that still carries white text at 4.6:1; the text shade (`--learn-ink`, `--theme-learn-ink`, new `--perform-ink`) is lifted to 7:1 on cards and 4.8:1 on its tint. Light Slack sidebars are dropped in dark mode (the dark menu is used); dark ones are kept. Error red becomes #f4a29a (new `--danger`). Rotations: `lookVars` keeps the rotation colour as `--learn` and swaps only `--learn-ink` and `--learn-soft` (`darkRotation()`).
**Code.** `styles/themes.ts` (helpers `contrast`, `mix`, `toContrast`; `fromSlack()`; `applyTheme(id, palette, dark)`), new `styles/appearance.ts` (one store for design system, theme and mode, used by Settings and the demo bar; localStorage), `data/rotationLook.ts` (`lookVars` dark branch), CSS text uses of `var(--learn)` / `var(--perform)` moved to the ink tokens. Contrast sweep, all 135 states: Slack Aubergine dark and Banana light clean (only the excluded locked-tile initials).
- **Slack themes, four-value format (10 Nov):** the final ten use Slack's current format (system navigation, selected items, presence, notifications). Navigation -> side menu (mid-tone ones, Clementine and Jade, darkened a little so white text passes 4.5:1; pale ones, Banana, Barbra and Gray, take near-black text); selected items -> selected nav item (text in the navigation colour when it reads, else white or near-black); app colour = navigation colour, or the selected colour when navigation is too pale, darkened to 5.5:1 on white; box fills tinted from the same colour (`Palette.tintFrom`; F2 tints at 93% / 97% / 95% lightness, as for the OnCall colours). Grey themes (Gray, Tritanopia) keep neutral dark-mode greys. Checked for all 17 themes in light and dark: app text on tint and inset, muted on inset, white on buttons, side text, muted, hover and selected, all >= 4.5:1.
- **Header band (10 Nov):** new `--band-bg` (`.band` in shell.module.css). F2 light: tint of the theme colour at 95.5% lightness; dark: card colour with 16% of the theme colour; other design systems keep `--surface`. Ink, body, muted and app-colour text on it: lowest 5.1:1 across all 17 themes and both modes. Also fixed: the side menu's plan line ("Free plan · See plans", "Premium trial") now uses the side menu's text colours (it was dark on dark Slack sidebars, 1.3:1).
- **Slack-style dark mode (10 Nov):** side menu `hsl(theme hue, min(sat, 50%), 12%)` (Mood Indigo gives #0f152e, the colour sampled from Slack), hover at 19%, selected `hsl(hue, min(sat, 60%), 30%)` with white text, muted side text #cdd2da; header band `hsl(hue, min(sat, 70%), 19%)` (Slack top bar #0f1b5e), darkened for bright hues until muted text is 4.8:1 (Banana, Jade); canvas, cards and inset saturation raised to 22/20/18%. Grey themes stay neutral. Replaces the earlier rule that kept dark Slack sidebars as given and dropped light ones. All 17 themes x 2 modes: every text pair >= 4.6:1; full 135-state sweep (Mood Indigo dark) clean; 375 no overflow.
- **More themes, light side menu (10 Nov):** `fromSlack` no longer returns `side`; a Slack theme is now just `main` (app colour) + `tintFrom` (fills), so it behaves exactly like an OnCall colour in light mode. Theme previews in Settings draw the selected bar in the real tint. Text pairs, all 17 themes x 2 modes: lowest 4.75:1.
- **InfoTip text trigger (10 Nov):** `InfoTip` takes an optional `trigger`; the text itself becomes the button (dotted underline, `cursor: help`) instead of the "i" glyph. Same open rules (hover, focus, tap). First use: phase names on Your plan.
