# 02 · Components

Every shared component in the prototype, with what it looks like and how it behaves. **Port each one with its stylesheet** (named under each heading) and its markup; the numbers here are for checking, not for rebuilding from scratch. Props are the prototype's; keep the same names where the production stack allows.

Layering (CLAUDE.md, `docs/06_Dev_Handoff.md`): components are presentational (typed props, no data fetching, no routing), screens compose them and read state, data helpers stay out of components.

---

## A. Primitives — `components/basics.tsx` + `components/ui.module.css`

### A1. Button
`<Button variant size full disabled>`
| Variant | Fill | Text | Border | Hover |
|---|---|---|---|---|
| `learn` (primary) | `--learn` | #ffffff | none | lift `--lift`, `filter: brightness(1.08)` |
| `perform` (shifts) | `--perform` | #ffffff | none | lift, `brightness(1.25)` |
| `secondary` (default) | `--btn2-bg` | `--ink` | `--btn2-border` | lift, fill `--s2` |
| `danger` | `--btn2-bg` | `--danger` | 1px solid `--danger` | lift |
| `link` | none | `--ink`, 15px 600, underlined (offset 3px) | none | (colour ease only) |

Sizes: default min-height 46px, padding 0 `--btn-px` (22px), 16px/600, radius `--r-btn` (10px), gap 8px; `sm` 36px (44px on touch), padding 0 14px, 15px; `lg` 56px, padding 0 28px, 18px, gap 10px, `--shadow-btn-lg`; `full` = 100% width; `link` min-height 44px.
States: hover lift (transform over `--t-fast` with `--ease`); active `translateY(0) scale(.98)`; focus ring 2px `--ink` offset 2px; disabled / `aria-disabled="true"` opacity .55, `not-allowed`, no transform. ≤560px: long labels wrap inside the button (line-height 1.25, 8px block padding).
Rules: one main (`learn`/`perform`) action per page area; icons 16–18px inside; loading = disabled with a present-progressive label ("Confirming with your bank…"), never a blank button.

### A2. Tag
`<Tag tone>` — pill, 12px/600, padding 2px 10px, min-height 24px, gap 5px. Tones: `learn` (`--learn-soft` / `--learn-ink`), `perform`, `neutral` (`--s2` / `--body` + `--card-border`), `paused` (learn colours + 12px pause icon).

### A3. Segmented
`<Segmented label value options onChange tone small>` — a `role="group"` pill track: `--s2` fill, `--card-border`, 4px padding, 4px gap. Buttons: `aria-pressed`, min-height 40px (44 small/touch), padding 0 14px (10px small), 15px/600 (13px small) in `--muted`. Selected: `--surface` fill, `--ink` text, `--shadow-seg-on`; with `tone="learn"`: `--learn` fill, white text. Options can carry a lock icon (14px). Used for Radar | Bars, billing period, Colour mode, visit-history filter, Breakdown filter.

### A4. Tabs
`<Tabs label value tabs onChange>` — `role="tablist"`, underline row (`--card-border` bottom), horizontally scrollable with no scrollbar. Tab: min-height 44px, padding 0 14px, 15px/600 `--muted`, 2px transparent bottom border; selected `--ink` text and underline. The panel after a tablist fades in (global CSS). Used for Rotations Current | All, Progress tabs, debrief phone panes, Admin editors.

### A5. Modal (dialog and phone sheet)
`<Modal title onClose size labelledBy hideClose>`
- Scrim: fixed, `--scrim`, z 40, centred grid with 16px padding, fades in; click on the scrim closes.
- Dialog: `--surface`, `--card-border`, radius 16px, `--shadow-modal`, width min(520px, 100%) · `wide` 760px · `full` 1000px with min-height min(640px, 100vh − 32px); max-height 100vh − 32px and it scrolls inside; padding 28px; column gap 16px; children never shrink; pops in over `--t-med`.
- Close button: 44×44 round, top 10 right 10, `--muted` × icon 20px, hover `--s2` fill and `--ink`.
- ≤560px (not `full`): a bottom sheet — full width, radius 20px 20px 0 0, padding 28px 20px (+ safe-area bottom), max-height 100dvh − 24px, rises over 420ms `--glide`, drops out over 200ms.
- Behaviour: `role="dialog"`, `aria-modal`, labelled by title or `labelledBy`; focus goes to `[data-autofocus]` or the first control, Esc closes, focus returns to the opener; the page behind is locked (`overflow: hidden`, scrollbar gutter kept so nothing shifts); exit animation then unmount (`exitMs()` = 200ms, 0 with motion off).

### A6. SidePanel
`<SidePanel label onClose>` — scrim `--scrim-panel`; `aside role="dialog"` fixed to the right, width min(420px, 100%), full height, `--surface`, left `--card-border`, `--shadow-panel`, padding 24px, gap 18px, z 41, scrolls inside. Slides in 420ms `--glide`; its children settle in 140–260ms behind it; slides out 200ms. Esc, scrim click and × close. Used for the competency panel and Admin edit panels.

### A7. Toggle
`<Toggle checked onChange label>` — `role="switch"`, `aria-checked`, 48×28, radius 14px, off `--hair`, on `--ink`; knob 22px white with `0 1px 3px rgba(0,0,0,.3)`, moves 20px over `--t-fast`. Touch: invisible hit area extends 8px/4px. Always beside a visible label and a one-line state hint.

### A8. Form fields (classes in `ui.module.css`)
- `.field`: label above the control, 6px gap, 15px/600 `--ink`.
- `.input`, `.select`: min-height 46px, padding 0 14px, radius 10px, 1px `--muted` border, `--surface`, 16px/400 `--ink`, full width.
- Invalid: `aria-invalid="true"` → border `--danger`; `.error` line under it: 15px `--danger`, info icon, `role="alert"`, gap 6px.
- `.help`: 13px `--muted`.
- `.choice` (onboarding answers, radio-like rows): min-height 56px, padding 12px 16px, radius 12px, `--card-border`, `--surface`, 16px `--ink`, gap 14px; hover border `--ink`; selected (`aria-pressed`/`aria-checked`) 2px `--ink` border, `--s2` fill. `.key`: 26×26 number key, radius 6px, 12px/600 `--muted`.
- Checkout card fields are Stripe Elements styled through the Stripe Appearance API to match `.input`.

### A9. Cards and boxes
- `.card`: `--surface`, `--card-border`, radius 16px, `--shadow`, padding 24px, column, gap 14px. `.cardTight`: padding 16px 24px, gap 12px. `.cardLearn` / `.cardPerform`: 2px coloured border.
- `.soft` (inner box): `--s2`, `--card-border`, radius 12px, padding 14px 16px.
- `.quote` (patient speech): 15px italic `--ink`, padding 10px 14px, radius 4px 14px 14px 14px, white with border. `.quoteSoft`: `--s2` fill, radius 4px 10px 10px 10px, line-height 1.45.
- `.empty`: centred 15px `--muted`, padding 24px, 1px dashed `--hair`, radius 12px.
- `.divider`: 1px `--hair`.

### A10. Text styles
`.h1` `.h2` `.h2Big` `.h3` `.sub` `.small` `.cap` `.eyebrow` `.eyebrowLearn` `.eyebrowPerform` `.strong` `.prose` `.bullets` (6px round `--muted` bullets, 18px indent) — values in 01 §2.

### A11. Layout helpers
`.row` (flex, 12px gap, wraps) · `.between` (space-between, 8px 12px gap, wraps) · `.stack` (column, `--gap`) · `.stackSm` (column, 10px) · `.actions` (12px gap, wraps) · `.enter` / `.stagger` (entrance helpers; stagger steps are `--t-fast` × 0.4).

### A12. ScoreBar and bars
`.bar`: 10px track, radius 6px, `--hair`; `.barFill` `--learn`, grows from the left over `--t-slow`; `.barTarget`: 2px `--ink` tick that overhangs 3px top and bottom. `ScoreBar` labels itself ("{label}: {score}%, target 80%").

### A13. Table
`.table`: full width, collapsed, 15px. `th`: 13px/600 `--muted`, padding 8px 10px, bottom `--card-border`. `td`: padding 10px, bottom border, `--ink`, top-aligned. `.num`: right-aligned tabular numbers.

### A14. Icon and Portrait
`<Icon name size stroke>` (01 §8). `<Portrait src name position>`: cover image at `center 18%`, or initials sized to the box.

---

## B. App shell — `components/Shell.tsx` + `shell.module.css`
See [03_LAYOUT_AND_PATTERNS.md](03_LAYOUT_AND_PATTERNS.md) §1 for the whole layout.
- **Sidebar** (`nav aria-label="Main"`, ≥861px): 220px, sticky, full height, scrolls, padding 24px 16px, gap 4px, `--side-bg`, right `--side-border`. Logo stacked, 150px, draws its heartbeat once. Nav items: min-height 44px, padding 0 12px, radius 8px, gap 10px, 15px/400 `--muted` with an 18px icon; hover `--s2` and `--ink`; current (`aria-current="page"`) `--theme-learn-soft` fill, `--theme-learn-ink`, 600. Items: Home, Rotations, Shifts, Progress, Portfolio, Library, Settings.
- **Sidebar foot**: the plan note ("Free plan · See plans" / "Premium trial · ends {date}"), the **This week** card, the Me row.
- **This week card**: `--s2`, `--card-border`, radius 12px, padding 12px, gap 10px. Header "This week" (15px/600 + info tip) and "**{v}** of {goal} visits" (13px). Pips: one 6px bar per visit in the goal, 3px gap, filled `--accent`. Days Mon–Sun: 7 columns, 30px tracks radius 9px on `--hair`; a visit day fills `--accent` with a white ✓ (12px/700); today has a 2px `--ink` inset ring and a bold letter.
- **Me row / menu**: 36px avatar (initial on `--theme-learn-soft`), name 600, "Week n"; opens a menu (min-width 200px, padding 6px, radius 12px, `--shadow-pop`, z 60) upwards from the sidebar, with 44px items.
- **Page header band** (`header`): padding 28px `--page-x`, `--band-bg`, bottom `--card-border`; inner row max `--content-max`, space-between, wraps, gap 20px. Left: breadcrumbs (13px `--muted`, underlined buttons, chevron 14px separators, min-height 32px / 44px touch), eyebrow (13px/600, muted or learn-ink), `h1` 28px, subtitle (16px `--muted`, max 60ch; 15px on phones). Optional `face` (88px round portrait, 64px ≤640px) beside the text. Right: `headerRight` (page actions) and the **nurse slot** (216×54, holds the charge nurse's closed pill; 20 Nov).
- **Content**: padding 28px `--page-x` 110px; a page container (`container: page / inline-size`); the `.stack` column (max `--content-max`, centred, gap `--gap`) whose children enter `--stagger` apart.
- **Phone (≤860px)**: sidebar hidden. Top bar: sticky, 64px, `--band-bg`, wordmark 96px left; a hairline appears under it once the page scrolls. Bottom tab bar: fixed, `--surface`, top `--card-border`, safe-area padding; tabs are icon 20px over a 12px label, min-height 56px, current tab `--theme-learn-soft` / `--theme-learn-ink` 600. With the nurse: 3 tabs · her 64px slot · 3 tabs, labels 11px (Home, Rotations, Shifts | nurse | Progress, Portfolio, Library). Settings opens from Portfolio's header on phones.
- **Bare** (`<Bare top>`): no sidebar, for onboarding, sign-up, checkout and the visit: a top strip (logo + optional Back), `--surface`, bottom border, padding 16px 32px (14px 16px on phones).
- Skip link "Skip to content" (hidden until focused).
- `ModeSwitch` (Rotations | Shifts pill) still exists in `Shell.tsx` but has no place in the shell since 20 Nov (the nurse took its spot). Don't build it unless a page doc asks.

## C. Patients — `components/Patient.tsx` + `patient.module.css`
- **HeroPatient** (`pt title meta line actions tone arrive badge extra flat`): the big patient card (Home top card, paused patient). Grid: portrait column clamp(140px, 36%, 240px) square + body (padding 20px, gap 10px). Fill `--learn-soft` (`perform` / `neutral` = `--s2`), `--card-border`, radius 12px. Title 24px/600; meta 15px `--muted`; the complaint as a `.quote`; a line (15px, strong in `--ink`); actions row. Optional badge on the portrait (pill, `--learn` fill, white 12px/600, stamps in). `arrive`: the card fades up, portrait rises, then title, meta, quote (pops), line, actions 35ms apart. ≤640px: 64px round portrait beside the title and meta, everything else full width below, title 20px, no badge.
- **PatientTile** (`pt state statusText onOpen phaseLabel compact index`): a rotation patient in the six-patient grid. Button with a square portrait on `--s2`, body padding 12px 14px 14px (gap 6px): phase label (12px/600 `--muted`), name (16px/600 `--ink`), place (12px with icon), quote (13px italic, 2 lines), status line at the bottom (13px/600). States: `done` (status in `--learn-ink` with a ✓), `next`, `paused` (2px `--ink` border, status `--ink`, one soft ring "you are here"), `locked` / `premium` (portrait greyscale 60%, lock badge top-left, disabled on `--s2`). Hover: lift + `0 8px 20px rgba(0,0,0,.08)`. `compact`: padding 8px 10px 10px, name 15px, status 12px/400. Arrival: tiles 50ms apart, portrait rises, status settles, tick pops, padlock drops.
- **ShiftCard** (`pt action badge done`): card (radius 16px, `--shadow`); top image band clamp(200px, 15vw, 280px) high on `--perform-soft` with a square portrait (168px high on phones); body padding 16px, gap 10px: setting/room line (13px/600 with icon), name 20px/600, complaint `.quoteSoft`, action at the bottom. Badge (Returning / Swapped / seen score). `done`: `--s2` card, greyed portrait. **Never shows the rotation.** Arrival: 70ms apart, portrait rises, complaint pops.
- **PhasePath** (`steps summary arrive slim`): three columns (Guided · Supervised · Independent), each a label (13px; done `--learn-ink`, now `--ink` 600, next `--muted`) over two 6px segments (gap 3px, radius 3px): done `--learn`, now = white with a 1px `--learn` border, later `--hair`. Arrival fills each segment in turn.

## D. Competency visuals — `Radar.tsx` + `radar.module.css`, `Results.tsx` + `results.module.css`, `MapInfo.tsx`
- **Radar** (`scores start startLabel nowLabel epa ink labels maxWidth onPick animKey caption active noLegend …`): six axes in the fixed order History taking, Physical exam, Decision making, Management, Treatment, Documentation (EPA 1–6 when `epa`). SVG, max 340px wide by default. Grid rings in `--hair`; the **target ring** (the rotation's target, else 80) drawn in over 550ms; the "Where you started" shape faint and dashed, appearing at 400ms; the current shape in `ink` (default `--learn`) with a translucent fill, climbing from the centre when it comes into view. Labels 12px (`--body`, active one `--ink` 700) with the % in `--ink` 600 tabular; a 0% label in #8a4f00. Each axis has a 36px round hit area (hover/focus `rgba(74,74,74,.14)`) that opens the competency panel; tooltip `--surface`, hairline border, 6px radius. Legend under it (12px, words for each shape). Empty: grey silhouette. Same line style at any number of patients.
- **CompBars** (`scores ink onPick animKey fit`): one row per skill, min-height 44px, 13px label + % (600 tabular) above an 8px track on `--hair` with the fill and a 2px `--ink` target tick at the target (overhangs 3px). Rows are buttons when clickable (hover `--s2`).
- **StatRow** (a 1px-gap grid of stat cells: 12px `--muted` label over 20px/700 tabular value), **CompChanges**, **CompHighlights** (two-column cards, focus card on `--learn-soft`), **CompetencyResults**.
- **MapInfo**: the info tip explaining the map and the target.

## E. Info and help — `InfoTip.tsx` + `infotip.module.css`
`<InfoTip label>` / `<WithInfo label info>`: a 28px round ⓘ button (negative margins so it doesn't push text) in `--muted`; hover/open `--learn-soft` fill and `--learn-ink`; focus ring `--learn`. Opens a fixed tooltip: `--ink` background, white 13px/400, line-height 1.45, padding 10px 12px, radius 8px, max min(280px, 100vw − 16px), z 3000, 120ms fade-and-slide. Works by click, keyboard and touch; never hover-only.

## F. Brand — `Logo.tsx` + `logo.module.css`, `RotationIcon.tsx`
`<Logo variant="stacked|inline|wordmark" width tone="ink|white" beat animate>`: SVG wordmark in `--logo-ink`, byline "by CyberPatient" in Figtree 600 right-aligned under it (stacked). The heartbeat draws once (1.4s) on first load (`useDrawOnce`), loops (1.8s) as the visit loading animation. `<AppIcon size>`: square mark on `--logo-ink`. `<RotationIcon src name size=28|40>`: the rotation's icon or initials.

## G. Debrief and feedback
| Component | File | What it is |
|---|---|---|
| `DebriefD` | `DebriefD.tsx`, `debriefD.module.css` (943 lines), `debriefReading.module.css` | **The current debrief** (Direction D). The professor's column on a faint tint of the rotation colour (`--paper` = 5% `--learn` on `--surface`, hairlines 16%, labels `--learn-ink`); the Breakdown plain and white beside it; numbered points linking the two; skill strip with "EPA n" over each name. Port the stylesheet whole. |
| `DebriefE` | `DebriefE.tsx`, `debriefE.module.css` | The "Simple" version kept for comparison behind the demo bar. Don't ship. |
| `Breakdown` | `Breakdown.tsx`, `breakdown.module.css` | Item rows per competency: your selection vs correct answer, status words with status colours (Missed/Not needed `--missed`, Incorrect `--wrong`, Unsafe `--danger`), filter, open/close all, locked rows with Unlock. |
| `HistoryReviewView`, `ProfessorFeedback`, `HistoryLists`, `QuestionLists` | `HistoryReview.tsx`, `historyReview.module.css` | History taking: the conversation, what you didn't find out, numbered markers (26px circles on `--missed-soft`). |
| `ScorePlan` | `scorePlan.module.css` | How to score higher. |
| `SkillGuidance` | `skillGuidance.module.css` | The professor's guidance in the competency panel. |
| `AskProfessor`, `HearProfessor` | `askProfessor.module.css` | Ask about a mistake; listen. |
| `NewBest` | `newBest.module.css` | Replay result: score change from previous best to now with the target mark. |
| `HowMade` | `howMade.module.css` | How this feedback was made (the one place that names the EPAs in full). |
| `PatientChart` | `patientChart.module.css` | The learner's chart for the visit (modal); empty fields as amber "Not written." pills. |
| `ProfPortrait`, `ProfPanel`, `CallBar` | `ProfWalk.tsx`, `profWalk.module.css` | The professor's walkthrough and call bar (dark navy #13294a bar, draggable). New; check the page doc before building. |

## H. Other components
| Component | File | Notes |
|---|---|---|
| `Certificate` (+ `certDate`, `certId`) | `certificate.module.css` | The certificate document, preview size and full; stamp animation; target shown is the rotation's. |
| `HabitsChart`, `HabitStat` | `habits.module.css` | Clinical habits: daily hours-with-patients bars against the target line. |
| `ProgressionChart`, `TrendScatter`, `ChartStats` | `VisitCharts.tsx`, `visitCharts.module.css` | Score across visits on the patient page. |
| `LibrarySearch`, `CollectionCard`, `ArticleRow`, `ArticleBody`, `ArticleContents`, `ArticlePager` | `LibraryParts.tsx`, `library.module.css` | Library. |
| `VoiceCards`, `VoicePicker` | `voice.module.css`, `ui.module.css .voice*` | Doctor's voice: two options, each with a 36px (44 touch) speaker button. |
| `WelcomeStage` | `welcomeStage.module.css` | The charge nurse's animated welcome (three beats on a 15s CSS loop, pauses on hover; 20 Nov), shown in an overlay. |

## I. Screen-level styles
Screens have their own modules in `src/screens/` (`screens.module.css` 986 lines for shared page pieces; `nurse.module.css` for the charge nurse; `flow.module.css` onboarding; `auth`, `checkout`, `progress`, `portfolio`, `myPortfolio`, `milestone`, `debriefNext`, `patient`, `settings`, `rotations`, `covers`, `shiftBoard`, `shiftsLocked`) and Admin has `admin/admin.module.css`. Port each with its screen; [03](03_LAYOUT_AND_PATTERNS.md) §6 maps screens to files.
