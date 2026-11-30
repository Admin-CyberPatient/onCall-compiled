---
name: oncall-ui
description: The OnCall UI and layout system, taken from the OnCall prototype v2 (app-v2). Use it whenever you build, port, restyle or review any OnCall learner screen, page, component, modal or layout, so the result matches the prototype's tokens, shell, components, motion, accessibility and copy rules.
---

# OnCall UI

OnCall is a medical-learning web app. Learners work through **rotations**, see **patients** in a simulation, and get a debrief. This skill is the visual and layout language of the approved prototype (`app-v2/`). Follow it exactly. When the prototype code is in the repo, it is the source of truth: copy from it before inventing anything.

- Tokens, ready to paste: `references/tokens.css` (generated from the prototype by `npm run tokens:export` in `app-v2/`; the full design system with foundations, components, layout and a fidelity checklist is `docs/codex/design-system/`)
- Shell and component CSS, ready to adapt: `references/components.css`
- Do/don't checklist for review: `references/checklist.md`

## 1. The feel

Calm, clinical, trustworthy. White surfaces, one navy app colour, soft shadows, generous spacing, Figtree throughout. It is a working tool, not a marketing page: precision and restraint, no decoration. Brand shows up in exact details (radii, rhythm, motion), not ornaments.

## 2. Non-negotiable rules

1. **One app colour.** Navy `#113358` everywhere outside a rotation. Inside a rotation, that rotation's own colour replaces it (section 6). Never a second accent.
2. **Status colours only for status.** Missed = amber, wrong = red (`--danger`). Always pair colour with a word ("Missed", "Wrong"). Words over colour.
3. **No confetti, no emoji, no sparkle "AI" icons**, no gradients, no glows, no icons in tinted squares, no rainbow charts. One exception: a single generic AI mark on the Progress page's AI card. Never third-party brand logos on it.
4. **Desktop first at 1280px; everything must work at 390px** (and down to 320 without horizontal scroll).
5. **WCAG 2.1 AA.** Text contrast 4.5:1 (dark mode body text is lifted to 7:1). Every touch target at least 44x44px. Visible `:focus-visible` ring. Respect `prefers-reduced-motion`.
6. **Use tokens only.** Never hard-code a colour, radius, font size or duration in a component. Everything reads `var(--…)`.
7. **Spell it "OnCall"**: one word, capital O and C.

## 3. Copy rules (they affect layout too)

- Say **rotation** and **patient**. Never "case", "module" or "department".
- **Never mention time**: no "5 min", "takes about", durations or countdowns.
- Name the **6 competencies** by name (History taking, Physical examination, Decision making, Management, Treatment, Discharge and follow-up); the radar is a hexagon with a target ring. Never say "EPA".
- **The certificate is the gate to shifts.** A rotation is 2 Guided · 2 Supervised · 2 Independent patients; every skill at the target (80%) earns its certificate, which puts the learner on call. There is no sign-off patient (13 Nov): never design one.
- **No diagnosis outside the debrief.** Patient cards and lists show the presentation, never the answer.
- Plain, short, sentence case. Buttons say what they do ("Start patient", "See debrief"), never "Click here" or "Submit".

## 4. Tokens (summary)

Full values with dark mode are in `references/tokens.css`. Light mode:

| Group | Tokens |
|---|---|
| Font | `--font` and `--head`: `'Figtree', system-ui, sans-serif` (Google Fonts, weights 400/500/600/700) |
| Type sizes (px) | `--fs-page` 28 · `--fs-rot` 26 · `--fs-h2` 20 · `--fs-h3` 17 · `--fs-body` 16 · `--fs-sm` 15 · `--fs-cap` 13 · `--fs-btn` 16 |
| Weights | `--fw-head` 600 · `--fw-strong` 600 · `--fw-btn` 600 · body 400 · `--ls-head` -0.2px · `--lh` 1.6 |
| Radii | `--r-btn` 10 · `--r-card` 16 · `--r-inner` 12 · `--r-small` 12 · `--r-quote` 14 · `--r-nav` 8 · `--r-chip` 9999 |
| Spacing | `--pad` 24 · `--gap` 24 · `--btn-px` 22 |
| Surfaces | `--canvas` #fff · `--surface` #fff · `--s2` #f4f7fa (wells, segmented tracks) · `--nav-active` #e3ebf5 |
| Text | `--ink` #1c2b3e (headings) · `--body` #2d3a4c (running text) · `--muted` #4a5568 (secondary) |
| Lines | `--hair` #dde5ee · `--card-border` 1px solid #e1e8f0 · `--btn2-border` 1px solid #b7c3d2 |
| Shadow | `--shadow`: `0 1px 2px rgba(28,43,62,.04), 0 4px 14px rgba(28,43,62,.05)` |
| App colour | `--learn` / `--learn-ink` / `--accent` #113358 · `--learn-soft` / `--accent-soft` #e5edf5 |
| Status | `--danger` #b42318 (wrong, safety) · `--missed` amber (see tokens.css) |

Dark mode is set with `data-mode="dark"` on `<html>`. Design both modes; never invert blindly.

## 5. Layout shell

**Desktop (≥ 861px)**
- Left **sidebar**, 220px, sticky, full height, white, `--side-border` on the right, padding 24px 16px. Logo top, nav items, a "This week" card pinned to the foot.
- Nav item: 44px tall, `--r-nav`, icon + label. Current page: `--learn-soft` background, `--learn-ink` text, `--fw-strong`. Use `aria-current="page"`.
- A **Learn / Shifts** segmented switch (pill, 44px) sits at the top of the main area.
- **Band** (page header): full width, padding `28px var(--page-x)`, hairline bottom border. Inner row capped at `--content-max`, `display:flex; justify-content:space-between; align-items:center` (title + subtitle left, one primary action right).
- **Content**: padding `calc(var(--pad) + 4px) var(--page-x) 110px`. It is a size container (`container: page / inline-size`), so components respond to the content width with `@container page (…)`, not the viewport.
- **Stack**: a single column flex, `gap: var(--gap)`, `max-width: var(--content-max)`, children enter with a staggered fade-up.
- `--content-max: clamp(1000px, 84vw, 1440px)`; `--page-x: clamp(24px, 3vw, 48px)`.

**861–1199px**: same shell; the band gets extra top padding because the charge-nurse helper sits on the top edge.

**Phone (≤ 860px)**
- Sidebar hidden. A sticky **top bar** 64px (logo, avatar) and a fixed **bottom tab bar** of 5 equal columns, items 56px tall, with `env(safe-area-inset-bottom)` padding.
- Band padding `20px 16px`; content padding `20px 16px 170px` (room for the bottom bar).
- No visible scrollbars below 640px.

**Breakpoints used**: 560 (buttons wrap, modal becomes a bottom sheet), 640 (scrollbars hidden), 760 (grids drop to one column), 860 (phone shell), 1199 (tablet band). Prefer container queries inside pages.

**Grids**: CSS grid with `gap: var(--gap)` (or 16px inside cards). Cards in a row use `repeat(auto-fill, minmax(280px, 1fr))` or explicit 2/3 columns that collapse to 1 below 760. Never margins between siblings; always `gap`.

## 6. Rotation colouring

Each rotation has its own look. Inside a rotation (its page, its patients, its debrief), override the app colour on the rotation's root element:

```css
.rotationRoot { --learn: <learn>; --learn-ink: <ink>; --learn-soft: <soft>; --rot-accent: <accent>; }
```

`accent` is the bright brand colour (illustrations, the rotation tile stripe); `learn` is the accessible fill for buttons and tags (white text passes AA); `ink` is for text on white; `soft` is the tinted background.

| Rotation | accent | learn | ink | soft |
|---|---|---|---|---|
| Gastro | #f08c14 | #ac630b | #925409 | #fef4e8 |
| Respiratory | #0062c4 | #0062c4 | #005dba | #e6eff9 |
| Cardio | #c8405e | #c8405e | #ab314c | #faecef |
| Surgery | #3f9696 | #357f7f | #2d6b6b | #ecf4f4 |
| Pediatrics | #f2b622 | #966d09 | #805d08 | #fef8e9 |
| MSK | #4fae30 | #3c8424 | #326e1e | #edf7ea |
| Neuro | #1f9bd6 | #197cac | #15678f | #e9f5fb |
| Eyes | #a3122f | #a3122f | #a3122f | #f6e7ea |
| Urology | #e8601a | #c55014 | #a34210 | #fdefe8 |
| OB/GYN | #8fa4ee | #4a6ce4 | #2e55df | #f4f6fd |
| New / unset | falls back to the navy app colour (Admin default for a brand-new rotation is #7a5cc8) |

Components never name a rotation colour directly; they read `--learn*`, so the same component works everywhere.

## 7. Components

Exact CSS is in `references/components.css`. Behaviour:

- **Card**: `--surface`, `--card-border`, `--r-card`, `--shadow`, padding `--pad`, column flex with 14px gap. Cards hold one idea each. Inner wells use `--s2` and `--r-inner`.
- **Headings**: page title `--fs-page`/`--fw-head`/`--ls-head` in `--ink`; section `--fs-h2`; card title `--fs-h3`. Subtitle `--fs-body` in `--muted`. Eyebrow label: `--fs-cap`, `--fw-strong`, `--muted`, sentence case (no letter-spaced uppercase).
- **Button** (min-height 46, padding `0 var(--btn-px)`, `--r-btn`, `--fs-btn`, `--fw-btn`, lifts `--lift` on hover, scales `--press` on active):
  - primary `.learn` (or `.perform`): `--learn` fill, white text. One primary per view.
  - `.secondary`: white with `--btn2-border`, `--ink` text.
  - `.link`: underlined text, 44px tall hit area.
  - `.danger`: `--danger`.
  - sizes `.sm` 36px (desktop only; still 44 on touch), `.lg` 56px with shadow for the one hero action.
  - Below 560px labels may wrap; never truncate.
- **Tag / chip**: `--r-chip`, 12px, `--fw-strong`, padding 4px 10px. Tones: learn (`--learn-soft` bg, `--learn-ink` text), neutral (`--s2`, `--body`), paused/status (amber or red with the word).
- **Segmented control**: track `--s2`, `--r-chip`, 4px padding; buttons 40px; the selected one gets `--surface` and `--shadow`. Use `aria-pressed`.
- **Tabs**: 44px, text `--muted`; selected tab `--ink` with a 2px ink underline. `role="tablist"`.
- **Modal**: centred, 520px (wide 760, full 1000), `--r-card`, backdrop `rgba(17,24,39,.45)`. Below 560px it becomes a bottom sheet (full width, top radius only, slides up). Focus trapped, Esc closes, `aria-labelledby` the title.
- **Side panel**: 420px from the right, slides in, full height; full width on phones.
- **Input**: 46px, `--r-inner`, 1px border `--muted` at low opacity / `--btn2-border`, focus ring 2px `--learn`. Label above, help text `--fs-cap` `--muted` below.
- **Toggle**: 44px hit area, track fills `--learn` when on.
- **Choice tiles**: selectable cards (radio semantics), selected = 2px `--learn` border + `--learn-soft` background + check.
- **Progress / score bar**: 8px track `--s2`, fill `--learn`, optional target tick `--ink`. Always show the number or word next to it.
- **Table**: hairline row dividers, 15px text, header in `--muted` `--fw-strong`, rows 48px; on phones becomes stacked cards.
- **Empty state**: dashed 1.5px `--hair` border, `--r-card`, centred short sentence + one action.
- **Quote**: `--s2` background, `--r-quote`, left-aligned.
- **Portrait**: round patient photo; when missing, initials on `--learn-soft` in `--learn-ink`. Never a broken image.
- **Icons**: single inline SVG set, 24px viewBox, `stroke="currentColor"`, stroke 1.75, round caps/joins, no fill, usually 18px. Decorative icons get `aria-hidden="true"`.

## 8. Motion

Motion is always the "lively" profile. Use the tokens; never hard-code timings.

| Token | Value |
|---|---|
| `--ease` | cubic-bezier(0.34, 1.4, 0.5, 1) (slight overshoot) |
| `--ease-io` | cubic-bezier(0.45, 0, 0.25, 1) |
| `--glide` | cubic-bezier(0.32, 0.72, 0, 1) (panels, sheets) |
| `--t-fast` / `--t-med` / `--t-slow` | 180ms / 320ms / 800ms |
| `--t-page` | 300ms |
| `--stagger` | 50ms per child |
| `--lift` / `--press` / `--enter-y` | -4px / 0.96 / 16px |

- Page and stack children: fade + rise `--enter-y`, staggered by `--stagger`.
- Hover lifts by `--lift`, active presses to `--press`.
- Bars fill with `--t-slow`; modals pop; sheets and panels glide.
- Under `prefers-reduced-motion: reduce`, all of it becomes instant (opacity only at most).
- Celebrations (unlocking a stage, a certificate) use scale/stamp and the rotation colour, never confetti.

## 9. How to build a screen

1. Load `tokens.css` once at the root; apply dark mode via `data-mode`.
2. Put the screen inside the shell: band (title, subtitle, one primary action) then a stack of cards.
3. Pick components from section 7; do not invent new ones when one exists.
4. Inside a rotation, set the rotation variables on the root so everything recolours.
5. Check at 1280, 1024, 768, 390 and 320: no horizontal scroll, 44px targets, nothing truncated.
6. Check dark mode and keyboard focus.
7. Run `references/checklist.md`.
