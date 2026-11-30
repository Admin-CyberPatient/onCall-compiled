# 01 · Foundations

Values below are the ones in [tokens.css](tokens.css) (generated from `src/styles/themes.ts`, `data/rotationLook.ts` and `styles/global.css`). Use the variable, never the number.

The system is **F2 · Calm, tinted** (`calmTint`): a white page with no grey canvas, text in a soft navy-charcoal instead of near-black, cool navy-tinted fills, cards lifted by a hairline and a faint navy shadow, rounded corners, Figtree at 16px with 1.6 line height. The other entries in `themes.ts` (calm, wire, airbnb, intercom, mintlify, notion, ibm, vercel, oura) were comparisons; don't ship them.

---

## 1. Colour

### 1.1 Neutrals and surfaces
| Token | Light | Dark | Role |
|---|---|---|---|
| `--canvas` | #ffffff | #11151a | Page background |
| `--surface` | #ffffff | #181e25 | Cards, modals, menus, inputs |
| `--s2` | #f4f7fa | #212830 | Quiet fills: inner boxes, segmented track, hover, portrait backs, initials |
| `--band-bg` | #ffffff | #11151a | Page header band (same as the page; no fill of its own) |
| `--side-bg` | #ffffff | #0f1e2e | Sidebar |
| `--side-border` | 1px solid #e1e8f0 | 0 | Sidebar edge |
| `--nav-active` | #e3ebf5 | #1c3856 | (legacy name; selected nav uses `--theme-learn-soft`) |
| `--ink` | #1c2b3e | #eceff3 | Headings, strong text, the focus ring, selected tab underline, toggle on |
| `--body` | #2d3a4c | #d3d8df | Body text |
| `--muted` | #4a5568 | #a8b1bd | Secondary text, captions, input borders, unselected tabs |
| `--hair` | #dde5ee | #373f49 | Dividers, bar tracks, chart rings, empty pips, toggle off |
| `--card-border` | 1px solid #e1e8f0 | 1px solid #373f49 | Every card, box and tab row edge |
| `--shadow` | 0 1px 2px rgba(28,43,62,.04), 0 4px 14px rgba(28,43,62,.05) | 0 1px 2px rgba(0,0,0,.35) | Cards |
| `--btn2-bg` / `--btn2-border` | #ffffff / 1px solid #b7c3d2 | #181e25 / 1px solid #67727e | Secondary button |
| `--nurse-bg` | #eef2f7 | #212830 | Charge nurse bubble |

Contrast (WCAG): ink 14.3:1 on white, 13.3:1 on `--s2`; body 11.5 / 10.7; muted 7.5 / 7.0. Dark: ink 14.6, body 11.7, muted 7.7 on the surface. Every text pair passes AA; muted passes AAA.

Dark-mode sidebar extras (set only in dark): `--side-ink` #ffffff, `--side-muted` #cdd2da, `--side-hover` #182f49, `--side-sel-bg` #1f4b7a, `--side-sel-ink` #ffffff, `--side-logo` #ffffff. Components read them with a fallback (`var(--side-ink, var(--ink))`).

### 1.2 The app colour (outside a rotation)
| Token | Light | Dark | Role |
|---|---|---|---|
| `--learn` | #113358 | #2774c9 | Filled primary buttons, filled bars, radar shape, selected segmented (learn tone), path segments |
| `--learn-ink` | #113358 | #7faddf | Coloured text: eyebrows, "seen" status, links in tinted boxes |
| `--learn-soft` | #e5edf5 | #1c3856 | Tints: hero patient card, tags, selected nav, avatar backs |
| `--theme-learn`, `--theme-learn-ink`, `--theme-learn-soft` | same as learn | same | **The app colour even inside a rotation** (the sidebar, the week card, the Me avatar keep it) |
| `--perform`, `--perform-soft`, `--perform-ink` | = learn | = learn | Shifts. Since 9 Nov the same navy as learn; keep separate tokens |
| `--accent`, `--accent-soft` | = learn | = learn | Week pips, day bars |
| `--rot-accent` | var(--theme-learn) | | The rotation's sampled icon colour inside a rotation (decorative only) |
| `--logo-ink` | #113358 | #eceff3 | The wordmark |
| `--logo-beat` | #113358 | #7faddf | The logo's heartbeat stroke |
| `--nurse-coat` | #113358 | #2774c9 | The nurse's coat tint in her illustration |

White text on `--learn` is 12.8:1 in light and 4.7:1 in dark (the dark fill is the lightest shade that still carries white at ≥4.6:1).

### 1.3 Status colours (always with a word, never colour alone)
| Token | Value | Used for |
|---|---|---|
| `--ok` / `--ok-soft` | #2b6a45 / #e8f3ec | Correct, at target, Done (debrief) |
| `--missed` / `--missed-soft` | #8a4a00 / #fbf0dc | Missed, Not asked, Not needed, "Not written." (Breakdown, history review, chart, skill guidance) |
| `--warn` / `--warn-soft` | #8a4f00 / #fdf3e4 | "To fix" ink and fill in the debrief (D and E); radar 0% label |
| `--wrong` / `--wrong-soft` | #a1262b / #fbe6e6 | Incorrect / Wrong choice; Admin blocking problems |
| `--danger` / `--danger-soft` | #b42318 / #fdeceb (dark text #f4a29a) | Errors, Unsafe to miss, danger buttons, invalid inputs |

All pass ≥6:1 on their soft fill. **In the prototype the status colours are hard-coded in each module** (`breakdown`, `historyReview`, `patientChart`, `skillGuidance`, `debriefD`, `debriefE`, `radar`) and two near-twins exist (#8a4a00 / #8a4f00; #a1262b / #b42318). Production should use these tokens; keep the two shades where the prototype uses them so the pages match. They are **not adapted to dark mode** in the prototype (04 §4).

### 1.4 Rotation looks
Inside a rotation, its colour replaces the app colour: set `data-rotation="<id>"` on the page root (the prototype sets the same four variables inline with `rotationVars()` in `data/rotationLook.ts`). Only `--learn`, `--learn-ink`, `--learn-soft` and `--rot-accent` change; `--theme-learn*` keeps the navy for the shell.

| Rotation | `--rot-accent` (icon) | `--learn` (fills) | `--learn-ink` (text) | `--learn-soft` (tint) | White on learn | Ink on soft |
|---|---|---|---|---|---|---|
| gastro | #f08c14 | #ac630b | #925409 | #fef4e8 | 4.6 | 5.5 |
| resp | #0062c4 | #0062c4 | #005dba | #e6eff9 | 5.9 | 5.5 |
| cardio | #c8405e | #c8405e | #ab314c | #faecef | 4.8 | 5.6 |
| surgery | #3f9696 | #357f7f | #2d6b6b | #ecf4f4 | 4.7 | 5.5 |
| peds | #f2b622 | #966d09 | #805d08 | #fef8e9 | 4.7 | 5.7 |
| msk | #4fae30 | #3c8424 | #326e1e | #edf7ea | 4.6 | 5.6 |
| neuro | #1f9bd6 | #197cac | #15678f | #e9f5fb | 4.6 | 5.6 |
| eyes | #a3122f | #a3122f | #a3122f | #f6e7ea | 7.8 | 6.5 |
| uro | #e8601a | #c55014 | #a34210 | #fdefe8 | 4.6 | 5.6 |
| obgyn | #8fa4ee | #4a6ce4 | #2e55df | #f4f6fd | 4.6 | 5.6 |
| endo, derm (no look yet) | `--muted` | app navy | app navy | app tint | | |

Dark mode keeps the fill and adapts the text shade and tint (`themes.ts darkRotation`): values are in `tokens.css` under `:root[data-mode='dark'] [data-rotation=…]` (and per theme, since they're mixed from that theme's dark surface); ink on tint stays ≥5.3:1.
Each look also has an icon image (`public/rotations/<id>.png`) or, without one, initials (`RotationIcon`). Admin can change a look; it derives the three shades from one main colour and checks contrast (pages/42).

**Where the rotation colour applies:** a rotation's page, its patient pages, their visits and debriefs, rotation milestones and certificates. **Never:** Home chrome, Shifts (shift patients never show their rotation), Progress, Portfolio, Library, Settings, the sidebar.

### 1.5 Themes (Settings → Appearance → Theme)
16 themes change the app colour, the logo colour and the tinted fills; rotation colours are never touched. Default `navy`. OnCall themes: Navy #113358, Slate #1f2d3a, Plum #3e2152, Petrol #0e4552, Indigo #282c6e, Espresso #3b2a22. Slack-derived ("More themes"): Aubergine #611f69, Clementine #b0430a, Banana #816000, Jade #137552, Lagoon #006d9f, Barbra #9e0b2e, Gray #333133, Mood Indigo #1e328f, Tritanopia #000000, Protanopia and Deuteranopia #2d0033. Every variable each theme changes, in light and dark, is in `tokens.css` under `:root[data-palette='<id>']`.

### 1.6 Fixed colours that are not tokens
`#ffffff` text on filled buttons, badges and the info tooltip; the modal scrim `rgba(17,17,17,.42)` (side panel `.25`); the professor's call bar `#13294a` / `#0b1d33` with ring `#9cc3f5` (`profWalk.module.css`); the dev competency-map colours (`dev/`, not shipped). Keep them as they are.

---

## 2. Typography
**Figtree** (Google Fonts) 400, 500, 600, 700; fallback `system-ui, sans-serif`. Headings use the same family (`--head`). `-webkit-font-smoothing: antialiased`.

| Token / class | Size | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `--fs-page` · `.h1` | 28px | 600 | 1.2 | -0.2px | Page title |
| `--fs-rot` · `.h2Big` | 26px | 600 | 1.15 | -0.2px | Rotation name, big section titles |
| `--fs-pt` · `.heroH3` | 24px (20px on phones) | 600 | 1.15 | -0.2px | Patient name on the hero card |
| `--fs-h2` · `.h2` | 20px | 600 | 1.2 | -0.2px | Section and card titles, shift patient names |
| `--fs-h3` · `.h3` | 17px | 600 | 1.3 | -0.2px | Sub-headings |
| `--fs-body` | 16px | 400 | 1.6 (`--lh`) | 0 | Body, inputs |
| `--fs-sm` · `.sub` `.small` | 15px | 400 (600 for links, tabs, labels) | inherit | 0 | Secondary text, links, tabs, nav items, field labels |
| `--fs-cap` · `.cap` `.eyebrow` | 13px | 400 (600 eyebrow) | inherit | 0 | Captions, meta, eyebrows, breadcrumbs, info tooltips |
| tag / small labels | 12px | 600 | | | Tags, phase labels, badges, radar labels, day letters |
| `--fs-btn` | 16px (18px `lg`) | 600 | | | Buttons |
| `--fs-logo` | 22px | | | | Logo text size |

- Weights: `--fw-head` 600, `--fw-strong` 600, `--fw-btn` 600; 700 for counts and numbers (week count, stat values, day bars).
- Numbers that line up (scores, counts, tables): `font-variant-numeric: tabular-nums`.
- **Minimum 12px.** The prototype has a few 11px labels (phone tab bar with the nurse, some debrief and nurse labels; 04 §4). Treat 12px as the floor in production unless Samyak signs off a specific case.
- Copy style: sentence case everywhere, no all-caps labels, no letter-spaced eyebrows.

## 3. Space
- Base step 2px; most gaps are 4, 6, 8, 10, 12, 14, 16, 20, 24.
- `--pad` 24px: card padding (modals `--pad + 4px` = 28px; phone sheets 28px 20px).
- `--gap` 24px: space between page sections (`.stack`) and grid gaps.
- Inner boxes `.soft`: 14px 16px. Tight cards `.cardTight`: 16px 24px, gap 12px. Card children gap: 14px.
- Page sides: `--page-x` = clamp(24px, 3vw, 48px) on desktop; **16px** at ≤860px.
- Page bottom: 110px desktop, 170px phone (room for the tab bar and the nurse).

## 4. Shape
| Token | Value | Use |
|---|---|---|
| `--r-btn` | 10px | Buttons, inputs, menus' rows (8px) |
| `--r-card` | 16px | Cards, modals |
| `--r-inner` | 12px | Inner boxes, patient tiles, hero card, choice rows |
| `--r-small` | 12px | Week card, stat grids |
| `--r-quote` | 14px | Speech bubbles (first corner 4px: `4px 14px 14px 14px`) |
| `--r-nav` | 8px | Nav items |
| `--r-chip` | 9999px | Tags, segmented controls, pills, avatars |
| phone sheet | 20px 20px 0 0 | Modals as bottom sheets |
Small fixed radii (2–8px) appear on bars, ticks and tooltips; copy them from the CSS.

## 5. Elevation and layers
| Level | Value | Where |
|---|---|---|
| Flat | border only | Inner boxes, tiles, tables |
| Card | `--shadow` | Cards, shift cards |
| Hover | `0 8px 20px rgba(0,0,0,.08)` + lift | Patient tiles |
| Menu / pop | `--shadow-pop` 0 8px 24px rgba(17,51,88,.16) | Me menu, popovers |
| Large button | `--shadow-btn-lg` 0 6px 18px rgba(10,20,35,.14) | `Button size="lg"` |
| Panel | `--shadow-panel` -12px 0 40px rgba(0,0,0,.14) | Side panel |
| Modal | `--shadow-modal` 0 20px 60px rgba(0,0,0,.22) | Dialogs |
| Tooltip | 0 6px 20px -6px rgba(0,0,0,.35) | Info tips (ink background, white text) |

z-index: sticky phone top bar 15 · phone tab bar 20 · scrim 40 · side panel 41 · menus 60 · skip link 100 · info tooltip 3000.

## 6. Motion (Lively)
| Token | Value | Use |
|---|---|---|
| `--t-fast` | 180ms | Hover, press, colour, small pops; overlay exit is 200ms (`exitMs()`) |
| `--t-med` | 320ms | Enters, folds, tab content, modals |
| `--t-slow` | 800ms | Bars filling, pips, path segments |
| `--t-page` | 300ms | Page blocks arriving |
| `--stagger` | 50ms | Gap between page blocks (capped at 5 steps) |
| `--lift` | -4px | Hover lift on buttons, tiles, shift cards |
| `--enter-y` | 16px | Enter travel |
| `--press` | 0.96 | Pressed scale (buttons also use `scale(.98)` on `:active`) |
| `--ease` | cubic-bezier(0.34, 1.4, 0.5, 1) | Springy ease-out for arrivals |
| `--ease-io` | cubic-bezier(0.45, 0, 0.25, 1) | In-place changes (hover, focus, colour) |
| `--glide` | cubic-bezier(0.32, 0.72, 0, 1) | Side panels (420ms) and phone sheets (420ms) |

Keyframes (port from `styles/global.css`): `enter` (fade + rise), `pop` (scale .96 + rise), `fade`, `stamp`, `grow`, `slideIn`, `fill` (scaleX). Global behaviour from the same file:
1. Everything focusable eases colour, border, shadow, opacity and scale over `--t-fast` with `--ease-io` (in `:where()`, so components can override).
2. Buttons, tabs and summaries scale to `--press` while pressed.
3. Opened `<details>` contents enter; content after a `role="tablist"` fades in; menus, listboxes and tooltips pop; images fade in as they decode.
4. Page content: each direct child of the page stack enters `--stagger` after the one above (`shell.module.css .stack`).
5. Entrances below the fold wait until they scroll into view (`components/motion.ts playInView()` adds `data-wait`, which pauses animations; `useSeen()` for script-drawn animations like the radar).
6. Overlays animate out before unmounting (`useLeave` in `basics.tsx`): modal pops out 160ms, panel slides out 200ms, sheet drops 200ms.
Signature moments, each in its component's CSS: shift cards arriving (70ms apart, portrait rises, complaint bubble pops), patient tiles and path filling (50ms apart, tick pops, padlock drops), hero patient card cascade, radar drawing its target ring, the logo heartbeat trace (`beatDraw` 1.4s; `beatLoop` 1.8s for the visit loading screen), the certificate stamp.
**Reduced motion** (`prefers-reduced-motion: reduce`) and `data-motion="none"`: every duration 0, no lift, no travel, no press, and the signature animations are switched off; content appears at once. No confetti, no autoplaying carousels.

## 7. Breakpoints
Desktop first. The app has two kinds of breakpoint:
- **Viewport** (`@media`): shell changes and phone behaviour.
- **Page column** (`@container page`): page grids switch on the width the page actually has (the column next to the 220px sidebar), not the window. `.content` and `.bareMain` are `container: page / inline-size`.

| Width | What changes |
|---|---|
| ≥1280 | Design width. Sidebar 220px + page column, content max `--content-max` (clamp(1000px, 84vw, 1440px)). |
| 1024–1279 (+ `max-height: 820px`) | Some grids tighten for short laptop screens. |
| 861–1199 | The page header leaves 92px at the top while the nurse sits top middle. |
| ≤1100 / 1040 / 960 / 900 (container) | Two-column page grids stack. |
| **≤860** | Sidebar hidden → pinned 64px top bar (logo, nurse, Me) and a fixed bottom tab bar; page sides 16px; mode switch full width. |
| ≤760 / 700 / 640 | Cards stack; hero patient card becomes a 64px round portrait beside the name; no scrollbars anywhere ≤640 (still scrolls). |
| **≤560** | Modals become bottom sheets; long button labels wrap. |
| ≤520 / 480 / 380 / 360 | Compact paddings and wrapped controls. |
| 320 | Must not scroll sideways. |
Touch (`pointer: coarse`): every control at least 44×44 (small buttons, segmented, breadcrumbs, avatar, voice buttons; the toggle gets a larger hit area). `hover: none`: nothing may depend on hover.

## 8. Icons
24×24 viewBox stroke icons, `stroke="currentColor"`, stroke 1.75, round caps and joins, default 18px, `aria-hidden`. The set is `ICONS` in `components/basics.tsx` (copy the paths): calendar, Home, Rotations, OnCall (pulse), Progress, Library, Portfolio, Settings, book, pulse, pin, close, check, lock, chevron, back, down, play, pause, arrow, compass, link, download, menu, send, alert, info, user, star, doc, search, swap, speaker, stop, restart, mic, chat.
Meanings stay fixed: lock = needs Premium or an earlier step; check = done / included / at target; pause = paused patient; swap = swapped shift patient; speaker = listen. **No sparkle or "AI" icon**, except the generic AI mark on Progress → "Go deeper with your own AI". No emoji.

## 9. Imagery
- **Patient portraits:** real case photos (`public/patients/`), `object-fit: cover`, `object-position: center 18%`, on `--s2`. No portrait → initials (two letters) on `--s2` in `--muted`, sized to the box (`clamp(12px, 40cqmin, 28px)`), with `role="img"` and "No portrait for {name}".
- **Rotation icons:** `public/rotations/<id>.png` (`RotationIcon`, 28 / 40px) or initials.
- **The charge nurse:** `public/nurse.png`, `nurse-cut.png`, `nurse-avatar.png`. The professor: `ProfPortrait`.
- **Logo:** `components/Logo.tsx` (SVG paths in `logoPaths.ts`), variants stacked and inline, tone ink or white, heartbeat that draws once; `AppIcon` for the square mark; brand files in `public/brand/`.
- Locked patients: portrait in greyscale at 60% opacity. Done shift patients: 60% greyscale, 80% opacity.
- No atmosphere images, stock photos or decorative illustrations.

## 10. Accessibility (part of the look, not an add-on)
- Contrast AA everywhere (values above); status always has a word.
- Focus: `:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px }` everywhere; the learn colour inside voice pickers and info buttons; `--side-ink` in a dark sidebar. Never remove it.
- Targets 44×44 on touch. Text ≥12px.
- Landmarks: `nav`, `main`, `aside`; one `h1` per page; headings in order; skip link ("Skip to content", visible on focus).
- Every icon-only button has `aria-label`; decorative icons `aria-hidden`.
- Dialogs: `role="dialog"`, `aria-modal`, labelled, focus moved in and returned, Esc closes, page behind doesn't scroll.
- Charts: radar and bars have text equivalents (`aria-label` with every score and the target; legends in words).
