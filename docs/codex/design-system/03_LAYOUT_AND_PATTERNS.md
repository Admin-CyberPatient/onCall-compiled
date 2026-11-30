# 03 · Layout and patterns

How pages are put together. Page-by-page content and behaviour are in `docs/codex/pages/`; this file covers the shared frame, grids and recurring patterns.

---

## 1. The app frame (signed-in learner pages)
`screens/Frame.tsx` composes `Shell` with the learner's data, the charge nurse and the shared overlays, and sets the rotation colour (`rotationVars(rotationId)`) when the page belongs to a rotation.

```
Desktop (≥861px)                                     Phone (≤860px)
┌──────────┬───────────────────────────────────────┐  ┌──────────────────────────┐
│ Logo     │ Header band                           │  │ Top bar 64px: wordmark   │ sticky
│          │  crumbs · eyebrow                     │  ├──────────────────────────┤
│ Home     │  H1 title               [actions][Nurse]│ │ Header band (20px 16px)  │
│ Rotations│  subtitle                             │  │  H1, subtitle            │
│ Shifts   ├───────────────────────────────────────┤  ├──────────────────────────┤
│ Progress │ Page column (container "page")        │  │ Page column, 16px sides  │
│ Portfolio│  .stack: blocks, --gap apart,          │  │                          │
│ Library  │  max --content-max, centred            │  │                          │
│ Settings │                                       │  │                          │
│ plan note│                                       │  ├──────────────────────────┤
│ This week│                                       │  │ Home Rotations Shifts (N)│ fixed
│ Me ▾     │                                       │  │ Progress Portfolio Library│
└──────────┴───────────────────────────────────────┘  └──────────────────────────┘
  220px      padding 28px --page-x 110px               (N) = the charge nurse's tab
```
- Sidebar 220px, sticky, scrolls on its own. Content max width `--content-max` = clamp(1000px, 84vw, 1440px), side padding `--page-x` = clamp(24px, 3vw, 48px).
- The header band has no fill of its own (`--band-bg` = the page) and a hairline under it.
- **The charge nurse** (20 Nov): on desktop her closed pill sits at the right end of every page header (a 216×54 slot) and opens leftwards and downwards over the page. On phones she is the middle tab of the bottom bar. She's absent from the debrief (the professor replaces her there). Between 861 and 1199px, when she sits on the top edge, the header gets 92px top padding. Her styles: `screens/nurse.module.css`.
- Pages scroll the window; only modals, side panels, menus and the sidebar scroll on their own. On phones anchors land below the 64px top bar (`scroll-padding-top`).

**Bare pages** (no sidebar): Landing, onboarding, Your plan, sign up / sign in, checkout, the visit. A top strip with the logo (and Back where there is one), then the page.

## 2. Page column and grids
The page column is a size container (`container: page / inline-size`), so grids respond to the width the page actually has (a 1024px window leaves about 740px next to the sidebar). Shared grid classes in `screens/screens.module.css`:
| Class | Columns | Stacks at (page width) |
|---|---|---|
| `.grid` | 1.65fr / 1fr (main + side) | ≤820 → one column |
| `.grid2` | 2 equal | ≤620 → one |
| `.grid3` | 3 equal | ≤620 → one |
| `.grid4` | 4 equal, gap 10px | ≤820 → 2, ≤420 → 1 |
| `.tiles` | auto-fill, min 200px, gap 14px | ≤480 viewport → 2 columns, gap 10px |
| `.sideGrid` | 1fr + 320px | ≤1100 viewport → one |
| `.dbGrid` | 1fr + 340px | ≤1100 viewport → one |
| `.planGrid` | 2 equal | ≤620 → one |
| `.phaseRow` | 3 equal, gap 16px | ≤760 → one, gap 12px |
| `.nextPair` | auto-fit, min(100%, 260px) | ≤640 viewport → one |
Gaps are `--gap` (24px) unless listed. Page sections are separated by the stack's `--gap`.

## 3. Recurring patterns
- **Page header**: crumbs (only on patient pages, debriefs and deep pages; first crumb is where the learner came from), eyebrow (rotation name in `--learn-ink` inside a rotation), H1, one-line subtitle. Page actions go in `headerRight`, not in the content.
- **Section card**: `.card` with an `h2` (20px) and an optional info tip beside the heading (`WithInfo`). A card has one job and at most one main action.
- **Quiet box rows** (Settings, Plans): groups of rows in a `--s2` box with hairlines between rows; label and one-line hint on the left, the control on the right (`.settingRow`: label column flex 1 1 260px).
- **Lists of patients**: `PatientTile` grid (`.tiles`) for rotations; `ShiftCard` grid for shifts; `nextCard` (64px portrait + text) for "up next" and "see again".
- **Sticky action bar**: the patient page keeps its one main action in a bar pinned to the bottom of the viewport; the debrief's Up next bar appears when its card is off screen.
- **Empty states**: one sentence and the next action, in the space the content would take (`.empty` or a sentence in the card). Never a blank card.
- **Locked (Premium or an earlier step)**: lock icon + a sentence saying what opens it; the control stays visible and opens the upgrade modal or explains; never a dead click.
- **Status**: a word first, colour second ("Correct", "Missed", "Incorrect", "Unsafe to miss", "Not tested").
- **Numbers**: scores as "{n}%", tabular figures; the target always shown with a scale ("target 80%").
- **Speech**: a patient's words are a bubble (`.quote`, first corner square); the nurse's words are her bubble (`--nurse-bg`); the professor's on his tinted column.

## 4. Overlays
| Overlay | Component | Desktop | Phone (≤560) |
|---|---|---|---|
| Dialog | `Modal` | Centred, 520 / 760 / 1000px | Bottom sheet, full width |
| Side panel | `SidePanel` | 420px from the right | Full width |
| Menu | Me menu, select menus | Pops from its trigger, `--shadow-pop` | Same |
| Tooltip | `InfoTip` | Fixed, ink background | Same, tap to open |
| Milestone | `screens/Milestone.tsx` | Full overlay over the debrief | Same |
| Nurse panel | `screens/Nurse.tsx` | Opens from her header pill | Opens from her tab |
Only one modal at a time. The page behind never scrolls. Esc closes; focus returns to what opened it.

## 5. Inside a rotation vs outside
| | Outside (Home, Shifts, Progress, Portfolio, Library, Settings) | Inside (rotation page, its patients, visits, debriefs) |
|---|---|---|
| Buttons, bars, radar, tags | app navy (`--learn` = `--theme-learn`) | the rotation's `--learn` |
| Sidebar, week card, Me avatar, phone tabs | app navy | still app navy (`--theme-learn*`) |
| Eyebrow | `--muted` | rotation name in `--learn-ink` |
| Professor's column (debrief) | — | 5% tint of the rotation colour |
Shift patients and their debriefs use the app navy: shifts never reveal the rotation.

## 6. Which styles each screen uses
| Screen (`src/screens/`) | Its own CSS | Shared CSS and components |
|---|---|---|
| `Home.tsx` | — | `screens.module.css`, `ui`, Patient, Radar, MapInfo, InfoTip, RotationIcon |
| `Rotations.tsx` | `rotations.module.css` | `screens`, `ui`, Patient, Radar, MapInfo, InfoTip, RotationIcon |
| `PatientPage.tsx` | `patient.module.css` | `screens`, `ui`, Radar, InfoTip |
| `Visit.tsx` | — | `screens`, Logo (loading trace) |
| `Debrief.tsx` + `DebriefNext.tsx` | `debriefNext.module.css` | `screens`, `shell` (header face), `ui`, DebriefD, NewBest, PatientChart, InfoTip |
| `Milestone.tsx` | `milestone.module.css` | Certificate, RotationIcon |
| `OnCall.tsx`, `OnCallBoard.tsx` (Shifts) | `shiftBoard.module.css`, `shiftsLocked.module.css` | `screens`, `ui`, Patient (ShiftCard) |
| `Progress.tsx` | `progress.module.css` | `screens`, `ui`, HabitsChart, Radar, MapInfo, VisitCharts |
| `MyPortfolio.tsx` (owner), `Portfolio.tsx` (public) | `myPortfolio.module.css`, `portfolio.module.css` | `progress`, `screens`, `ui`, Certificate, Radar, VisitCharts |
| `Library.tsx` | `library.module.css` | `screens`, `ui`, LibraryParts |
| `Account.tsx` (Settings, Billing) | `settings.module.css` | `screens`, `ui`, VoicePicker |
| `Public.tsx` (Landing, Plans) | — | `flow`, `screens`, `settings`, `ui`, Patient |
| `Flow.tsx` (onboarding, Your plan) | `flow.module.css` | — |
| `Auth.tsx` (sign up, sign in) | `auth.module.css` | `radar` |
| `Checkout.tsx` | `checkout.module.css` | `ui`, Shell (Bare) |
| `Covers.tsx` (what each rotation covers) | `covers.module.css` | RotationIcon |
| `Nurse.tsx` (charge nurse) | `nurse.module.css` | `motion`, `speech` |
| `Overlays.tsx` (every shared modal) | — | `flow`, `screens`, `ui`, `voice`, AskProfessor, Certificate, Patient, SkillGuidance, VoiceCards, WelcomeStage |
| Admin (`admin/*`) | `admin/admin.module.css` | `ui` |
