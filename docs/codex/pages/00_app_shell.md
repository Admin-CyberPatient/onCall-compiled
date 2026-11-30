# App shell (Frame, sidebar, phone bars, Bare layout)

Prototype: `src/components/Shell.tsx`, `screens/Frame.tsx`, `components/shell.module.css`. Tags as in README.

## A. Page information
| | |
|---|---|
| Purpose | The frame every signed-in learner page sits in: navigation, mode switch, the week at a glance, account menu, plan note, back crumb, nurse layer, overlays. |
| Used by | Home, Rotations, Patient page, Debrief, Shifts, Progress, E-portfolio, Library, Settings, Plans. **Not** used by: Landing, Onboarding, Your plan, Sign up/in (AuthSplit), Checkout and Visit (`Bare`). |
| Roles | Signed-in learners (all plans). |

## B. Layout
**Desktop (> 860px):** left sidebar fixed, 220px (`--side-w`), white with 1px right border; content column to the right, max `--content-max`, side padding `--page-x`. Page header in the content column: optional eyebrow, h1 (`--fs-page` 28px; rotation pages use the rotation's colour context), optional subtitle/right-side actions.
Sidebar top → bottom:
1. **Logo** "OnCall by CyberPatient" (stacked, ink tone).
2. **Mode switch** `ModeSwitch`: segmented **Rotations | Shifts**. Shifts shows a lock icon (sr-only ", opens after your first rotation") until the first certificate. Beside it an **InfoTip** "What are rotations and shifts?": Rotations — "One specialty at a time, six patients each."; Shifts — "Mixed patients, no help, no replays."
3. **Primary nav** `NAV`: Home (Home icon) · Rotations · Shifts (`oncall`, OnCall icon) · Progress · Library · Settings (`account`). Active item: `--nav-active` fill, radius 8, `aria-current="page"`.
4. **This week card** (`data-tour` anchor): heading "This week" with info "Visits you've finished this week against your weekly goal. Rotation and shift patients both count. Change the goal in Settings."; "**{visits}** of {goal} visits"; a row of `goal` pips (filled for each visit); a Mon–Sun row of 7 day marks (letters M T W T F S S; today highlighted; filled when a visit was finished; `aria-label` "This week: visits finished on Mon, Wed. Today is Thu. Counts rotations and shifts."; each day has a title "Mon: visit finished"/"Thu: today").
5. **Plan note** (Frame): Trial → "Premium trial · ends {date}"; Free → "Free plan · **See plans**" (link to Plans); Premium/Institution → none.
6. **Me button** (name + initial avatar) opening the **account menu** (`role="menu"`, opens upward): Settings · Sign out. Arrow keys move, Esc closes, focus returns.

**Phone (≤ 860px):** sidebar hidden.
- **Top bar** 64px: logo left; right: the learner's **initial** opening the same account menu (opens downward: Settings, Sign out).
- **Bottom tab bar**: 5 items — Home · Rotations · Shifts · Progress · Library (Settings lives behind the initial menu).
- The mode switch appears at the top of Home/Rotations/Shifts content [verify in `Shell.tsx`; the This week card is hidden on phones, so tour stops pointing at it are skipped].
- "Skip to content" link first in tab order (all widths).

**Bare layout** (`Bare`): no sidebar; centered content; optional `top` slot (e.g. Checkout's "← Back").

## C. Sections and behaviour
### C1. Back crumb (`useBackCrumb`, `FROM_PAGES`)
When a page is opened from another page (e.g. Patient page from Progress), a link "← {From page}" sits above the h1 (`view.from`). Clicking returns to that page with its state.

### C2. Nurse layer
`NurseBar` + `NurseLayer` render once per page (see `01_charge_nurse.md`). Every page must work with her closed.

### C3. Overlays
`Overlays` renders whichever `view.modal` is set (see `02_shared_modals.md`), the competency panel (`view.panel`), and milestones (`view.milestone`, see `25_milestones.md`).

### C4. Rotation colour context
Pages inside a rotation (Rotations → Current, Patient page of a rotation patient, Debrief of a rotation patient) set `data-rotation=<id>` on their root so `--learn*` take the rotation's look. Shell chrome (sidebar, nav) stays navy.

## D. Interactions
| Trigger | Preconditions | Behaviour | Data | UI | Backend | Next |
|---|---|---|---|---|---|---|
| Click nav item | – | Navigate | none | Active item moves; page enter animation (`--t-page`) | none | Target page |
| Click Shifts (nav or mode switch) | Free or no certificate | Opens Shifts page in its locked state (never a dead click) | none | Lock path page | `GET /api/me/shift` → locked | Shifts locked |
| Mode switch → Rotations | – | `go('rotations')` | none | | | Rotations |
| InfoTip | – | Popover opens on click/Enter, closes on Esc/outside | none | | | |
| Me → Settings | – | `go('account')` | | Menu closes | | Settings |
| Me → Sign out | – | Opens `signout` modal ("Sign out of OnCall?") | | Modal | | see 02 |
| See plans (plan note) | Free | `go('plans')` | | | | Plans |
| Skip to content | keyboard | Focus `main` | | | | |

## E. States
- Free / Trial / Premium / Institution plan notes.
- Week: 0 visits ("no visits yet"), partial, goal met (all pips filled), more than goal (pips capped at goal; count shows real visits).
- Shifts locked vs open.
- Dark mode: sidebar `--side-bg` #0f1e2e.

## F. Notes
- [MOCK] The week (`learner.days`, `weekVisits`) is fake; production derives it from practised days and finished attempts in the learner's time zone.
- Settings route is `#account` in the prototype because claude.ai reserves `#settings`; use `/settings` in production.
- Acceptance: TESTING.md §T-SHELL.
