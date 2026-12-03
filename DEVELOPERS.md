# OnCall: guide for the dev team

_Written 12 Nov 2026 by Samyak (design) with Claude. Rewritten 30 Nov 2026, when the OnCall prototype and the
simulation prototype were combined into this repository. Read this first._

## Start here, in this order

1. **This file:**
   - what the repo is
   - how to run it
   - how it's built
   - what's real and what's faked
2. [`docs/DEVELOPER_DECISIONS.md`](docs/DEVELOPER_DECISIONS.md): every open decision for OnCall and the simulation,
   with what the prototype does today. **Decide these first:**
   - S1: is the redesigned simulation OnCall's own, or the shared CyberPatient one?
   - A1: does OnCall live in the existing CyberPatient app or a new one?
   - S3: how does OnCall open the simulation and hear back?
   - C1: where do scores come from?
3. [`docs/SIMULATION_IN_ONCALL.md`](docs/SIMULATION_IN_ONCALL.md): exactly how the visit connects to the rest of OnCall.
4. [`docs/current/01_Current_Rules.md`](docs/current/01_Current_Rules.md): the product rules. **They win over
   everything else**, including this file.
5. For the backend:
   - OnCall: [`docs/current/15_Backend_Integration.md`](docs/current/15_Backend_Integration.md)
   - the simulation: [`docs/simulation/10-backend-integration.md`](docs/simulation/10-backend-integration.md)
6. For porting screens with Codex:
   - [`AGENTS.md`](AGENTS.md)
   - the Codex package in [`docs/codex/`](docs/codex/README.md)
   - the UI skill in [`codex-skills/oncall-ui/`](codex-skills/oncall-ui/SKILL.md)

Every doc, what it's for and how fresh it is: [`docs/README.md`](docs/README.md).

**Latest changes (3 Dec 2026), in one place:**
- **Rotation structure:** 1 Baseline · 1 Guided · 2 Supervised · 2 Independent. Baseline is always patient 1 and
  measures what the learner already knows: help with how OnCall works only, no medical help, one try at each answer.
  Types and helpers: `Phase`, `PHASES`, `PHASE_SLOTS`, `phaseSize` (`src/types/index.ts`), `phaseOf`, `phaseBefore`,
  `phaseIds`, `phaseState` (`src/data/catalog.ts`). Simulation phase ids: `base · guided · guidedR · sup · ind`
  (`src/simulation/profHelp.ts`, `TRIES`). Rotation JSON `slot` values: `Baseline`, `Guided`, `Supervised 1`…
  (09 §2a). Rules: `docs/current/01_Current_Rules.md` §7.
- **Baseline looks different from Guided:** a hatched bar on the phase path (dashed while waiting). No phase icons
  (tried and dropped).
- **Phase "i" tips** on Rotations → Your path: `PHASE_ABOUT` (`src/data/content.ts`), the same words as the patient
  page's rules. All learner copy (Grace, the professor, every page) describes the phases the same way.
- **Professor:** the Guided hello says he helps with the medicine; "Yes, take me through it" opens the briefing on
  every try (`lecture.openForVisit`); briefings have no mini player (a click outside, Esc or X closes; it reopens where
  you stopped); his menu has **Show me around** (`prof.showAround`); "How do I talk to Daniel?" highlights the Talk
  button row.
- **Admin reworked (3 Dec, later):** pages are Rotations · Briefings · Emails · Certificates · Show me around ·
  Settings (Overview, Cohorts, Learners, AI prompt, Plans, Review/Publish and the hidden pages were deleted). Edits go
  live at once; a new rotation stays off the site until Publish. Each rotation has four phase boxes with tries and
  Professor's debrief on/off (`PhaseSetup`, `PHASE_DEFAULTS`, `phaseSetup` in `src/types/index.ts`; read by
  `triesFor`/`setupFor` in `src/simulation/profHelp.ts` and by the debrief, which shows "Your scores" when off).
  Briefings change only by uploading a briefing pack (format: `docs/current/41_Briefing_Packs.md`): `src/admin/Briefings.tsx`, `src/simulation/briefingEdits.ts`, applied in
  `foundations.ts` (`applyBriefingEdits`). Emails: `src/admin/Emails.tsx`, `emailTemplates.ts`. Remake audio and
  sending are simulated (11 §17–18). Admin spec: 10 §0.
- **Briefings, end to end (3 Dec):** read **[`docs/BRIEFINGS_FOR_DEVELOPERS.md`](docs/BRIEFINGS_FOR_DEVELOPERS.md)**:
  the content, briefing packs (how briefings change after launch), scenes, the player, Admin → Briefings (the
  learner's player in a frame, drafts with Make live, upload at the top) and what production needs.
- **Missing: the professor's assets.** His final portrait and photos, and his recorded voice for everything not yet
  recorded (rotation parts, Treatment, documentation slides, drafts, every patient but Daniel) aren't in the repo; the
  portrait is tentative and the rest plays in the browser's voice. CyberPatient needs to add them
  (`docs/BRIEFINGS_FOR_DEVELOPERS.md` §8).
- **Patient chart: reminded, never forced (3 Dec, later).** Leaving any page whose part of the chart has empty
  fields, in every phase, opens the professor's reminder (`ProfGate`): the empty fields, "The more you write, the
  higher your Documentation score", **Fill in my chart** or **Move on**, and **Don't remind me again for this
  patient** (`st.chartQuiet`, reset for each new patient). Hospital days have one reminder for the day's note. The
  end-of-visit check always shows when fields are empty, whatever the checkbox says. Logic: `done()` in
  `src/simulation/App.tsx`; details `docs/simulation/03-visit-logic.md`. The reminder's line still needs recording.
- **Nudges hide after 5 seconds (3 Dec, later).** The professor's lines and Grace's hello and first-time offers go by
  themselves 5 s after they appear unless hovered, focused or still being spoken (`hideLater`, `NUDGE_MS` in
  `src/simulation/professor.tsx`; `src/screens/Nurse.tsx`). Decision pop-ups don't time out. See
  `docs/simulation/04-professor.md` §4a.
- The story behind each change: `docs/current/06_Design_Process_Log.md`, 3 Dec entries.

**Porting the UI with Codex:** add the skill in `codex-skills/oncall-ui/` to Codex (copy the folder into your Codex
skills folder). It carries:
- the tokens
- the shell and component CSS
- motion
- copy rules
- a review checklist

With it, Codex builds screens that match the prototype.

**Generating debrief feedback with AI:** the five skills in `skills/` (start at `skills/README.md`) score a visit. They
write the professor's feedback and what he says on the call, for any of the 159 patients. Three more skills there
(`oncall-coach`, `oncall-professor-feedback`, `oncall-documentation-gold-standard`) are the authoring-side skills the
design team used to write the Coached feedback and the Documentation gold standards; see `skills/README.md`, "Other skills".
- They include the wording rules that keep the feedback from reading as generated (`skills/oncall-shared/voice.md`,
  "Sounding like a person").
- A checker enforces those rules: `validateDebrief()` and `validateScript()` in `skills/oncall-shared/scoring.mjs`.
  Run it on every generated debrief and regenerate when it fails.

**Repository:** https://github.com/Admin-CyberPatient/onCall-compiled (private, first pushed 30 Nov 2026). This is
where OnCall and the simulation are worked on from now on. The two repositories it replaces are kept as history:
OnCall3.5 (the design workspace, with `app-v2/`) and simulation4.0 (the simulation on its own).

**Older names.** Before 30 Nov the OnCall app was `app-v2/` and the simulation was its own repository
(`simulation/`, simulation4.0). Older docs still use those names:
- `app-v2/src/X` is `src/X`.
- `simulation/src/X` is `src/simulation/X`.

The copied docs' file paths have been updated; their prose may still say "app-v2".

---

## 1. What this repo is

**OnCall by CyberPatient** is a direct-to-learner virtual hospital on the web. Learners practise on real CyberPatient
patients:
- rotations
- OnCall shifts, once a rotation's certificate is earned
- a visit with the patient (the simulation)
- a debrief after every visit
- competency scores and certificates

This repo is the **design prototype**. It's a working React app with every OnCall screen, every state and every
interaction. It also includes the **redesigned simulation** (the visit itself), built on one real case, Daniel Carter's.

> **Every patient plays Daniel Carter's case (prototype only, 30 Nov).** Start on any patient (Shadi Maha, Peter White, anyone) opens the simulation, but the visit inside is always Daniel's: his name, portrait, history, exam and chart. The patient page outside and the visit inside won't match. This is on purpose, to show what the visit looks like for every patient. In production each patient opens their own case (`DEVELOPER_DECISIONS.md` S2).

**Nothing in it talks to a server.**
- Content is bundled.
- The learner is fake data in memory.
- The simulation's answer key and AI are stand-ins.

Your job is to rebuild it in the production platform on real data.

It has three parts in one app:

| Part | Who uses it | Where it opens |
|---|---|---|
| **Learner site** | Learners (students, residents, nurses…) | `http://localhost:5200/` (Home) |
| **The simulation** (a visit) | Learners, inside a patient | Any patient's page → Start (the visit is always Daniel's case), or `http://localhost:5200/#visit-daniel-carter/history` |
| **Admin** (authoring tool) | Our team only: content, clinical and dev | `http://localhost:5200/#admin` |

**What is fixed, and what is your call:**
- **Fixed:** what learners and authors see and do: screens, states, copy and rules. The source of truth is
  `docs/current/01_Current_Rules.md`, and the prototype shows it.
- **Your call:** how to build it: stack, API design, database, services. Every approach in these docs is a
  suggestion. The decisions waiting on you are listed in `docs/DEVELOPER_DECISIONS.md`.

---

## 2. Run it

Needs Node 18 or newer.

```bash
npm install
npm run dev
```

- **Learner site:** http://localhost:5200/
- **A simulation visit:** http://localhost:5200/#patient-daniel-carter, then Start. You can also go straight to a
  page, for example `#visit-daniel-carter/exam`.
- **Admin:** http://localhost:5200/#admin
- **Talking to the patient:** use Chrome or Edge (it uses the browser's own speech recognition).
- **Type-check:** `npx tsc -b`. Don't use `npx tsc --noEmit -p .`: the root tsconfig only holds project references,
  so it checks nothing.
- **Production-style build:** `npm run build` writes `dist/`.
- **One-file build:** `npm run build:single` writes one self-contained HTML file (about 12 MB, with pictures and audio
  beside it); that's how the private preview link is published.
- **Lint:** `npm run lint`
- **Other scripts:**
  - `npm run rotations:export` rewrites `content/rotations/*.json` from the code.
  - `npm run tokens:export` rewrites `docs/codex/design-system/tokens.*` and the Codex skill's tokens.
  - `npm run gold:check` checks the Documentation gold standard.

### Prototype controls

**On OnCall's pages**, the controls are a bar at the **top**. Show or hide them with the **Prototype controls** pill
in the top-right corner. From there you can:
- **Learner:** switch between about 20 fake learners, from brand new to on call with shifts.
- **Jump to state:** open any of about 150 screen states by ID (HM4, DB8, OC10…). The IDs come from
  `docs/screen-map.html`.
- **Screen: Desktop, Tablet or Phone.** Tablet (768 wide) and Phone (390 wide) show the app in a device frame, so the
  real tablet and phone layouts apply. The choice is remembered in your browser.
- **Admin, Go to fix, Copy page** (the debrief version switch was removed 1 Dec: Focused is the only debrief), and under **More**: plan (Free, Trial, Premium, Institution),
  brand colour and Light, Dark or System mode.

**Inside a simulation visit**, the top bar steps aside and the simulation's own bar takes over, at the **bottom
left** (the gear brings it back if it's hidden). From it you can:
- jump to any page of the visit
- switch patient (Daniel, or Eric, a dummy)
- switch the history mode
- set the professor's phase
- switch the look
- change the screen size
- see reports sent

"Patient page (leave the visit)" goes back to OnCall. Details: `docs/SIMULATION_IN_ONCALL.md` §4.

The design system is fixed to **F2 · Calm, tinted** and motion to **Lively**. The OS's reduced-motion setting still
turns animation off.

The controls live in `src/dev/` (OnCall) and `.cp-jump` in `src/simulation/App.tsx` (the simulation). They
**never ship**.

### Published preview
This combined prototype (OnCall plus Daniel Carter's simulation) is on a private link:
https://claude.ai/artifact/1acRoAGuNJ3mZwzZ5YCwXr ("OnCall prototype (with the simulation)", 30 Nov). Samyak shares it
with you. In it, Admin edits are saved in your own browser only. The older links are OnCall alone
(https://claude.ai/artifact/HWirtyJovhjAzpz2iUjhBw) and the simulation alone
(https://claude.ai/artifact/AHE23Vp21KyH6QypBt8uKG).

To republish: `npm run build:single`, strip the page shell into `dist/publish.html` (the command is in
`docs/current/08_Prototype_Brief.md`; title `<title>OnCall prototype (with the simulation)</title>`), then publish it
with `root` = `dist` and every other file in `dist/` except `index.html`. That is 393 files, over the 255-per-call
limit, so send them in two publishes of the same page.

---

## 3. What's in the repo

```
├── DEVELOPERS.md              ← this file
├── AGENTS.md                  ← rules for Codex and other coding agents
├── PRODUCT.md                 ← who it's for, the voice, the design principles
├── src/                       ← THE PROTOTYPE
│   ├── types/index.ts         ← shared types: Rotation, Patient, Learner, Attempt, Scores…
│   ├── data/                  ← content + helpers (the "content seam")
│   ├── state/app.tsx          ← the learner, routing and actions (the "learner seam")
│   ├── components/            ← presentational components, typed props, no data access
│   ├── screens/               ← pages; read state through useApp(). Visit.tsx opens the simulation
│   ├── admin/                 ← the authoring tool (the "admin seam": admin/store.tsx)
│   ├── simulation/            ← THE SIMULATION: the visit, with its own state, styles and content (§4a)
│   ├── styles/                ← design tokens (themes.ts) → CSS variables at runtime
│   └── dev/                   ← demo bar, fake learners, jump states, device frame. DELETE in production.
├── public/                    ← patient portraits, rotation icons, nurse avatar, brand, library pictures
│   ├── sim/                   ← the simulation's pictures (Daniel's views and talking frames in sim/dc/)
│   └── audio/prof/            ← Professor Bailey's 130 recorded lines
├── scripts/                   ← rotation export, token export, library build, dev-only Admin sync
├── content/rotations/         ← one JSON file per rotation (the Admin's import/export format)
├── skills/                    ← AI skills that score a visit and write the debrief
├── codex-skills/oncall-ui/    ← the UI skill for Codex
└── docs/
    ├── README.md              ← every doc, what it's for, how fresh it is
    ├── DEVELOPER_DECISIONS.md ← every open decision, both halves
    ├── SIMULATION_IN_ONCALL.md← how the visit connects to OnCall
    ├── current/               ← the live product documentation (wins over anything else)
    ├── simulation/            ← the simulation's developer docs (01–11, history, reference, professor voice)
    ├── codex/                 ← the implementation package for Codex
    └── screen-map.html        ← every OnCall screen state and its ID
```

Some things are not in this repo: the design workspace (`OnCall_Design/`), the frozen older prototypes, design
explorations, and the reference case exports with diagnoses. You don't need them: the case data you build on is your
own (§9).

### Stack
React 18, TypeScript and Vite.
- **Styles:** CSS Modules, with CSS variables for tokens. The simulation uses plain global CSS (§4a).
- **No libraries for UI, state or routing.** Routing is a plain hash, and state is one React context. The simulation
  adds its own context and a few tiny stores.
- **One extra dependency:** `html-to-image`, for Report a problem's screenshot.

This was chosen so it's easy to port. Use your production stack's conventions; port the behaviour and the look, not
the file structure.

---

## 4. How the learner site works

### Pages and routes
Routes are hash-based: `#page` or `#page-id`. They're listed in `src/main.tsx`.

| Route | Page | File |
|---|---|---|
| `#home` | Home: current rotation, paused patient, this week, competency map | `screens/Home.tsx` |
| `#rotations` | All rotations, phases, certificates | `screens/Rotations.tsx` |
| `#oncall` | OnCall shifts (after the first certificate): shift board, pool | `screens/OnCall.tsx`, `OnCallBoard.tsx` |
| `#patient-<id>` | Patient page (before the visit), with the voice overlay | `screens/PatientPage.tsx` |
| `#visit-<id>` | The visit: **the simulation**, at `#visit-<id>/<page>` (§4a), for every patient, always playing Daniel Carter's case. (`Visit.tsx` still holds the older "How did it go?" stand-in, now unused.) | `screens/Visit.tsx` → `simulation/Simulation.tsx` |
| `#debrief-<id>` | Debrief after a visit, the **Focused** version only (1 Dec): summary, Breakdown, the professor's notes on what to change | `screens/Debrief.tsx`, `DebriefNext.tsx`, `Milestone.tsx` |
| `#progress` | Competency radar, clinical habits, visits | `screens/Progress.tsx` |
| `#library`, `#library-c.<collection>`, `#library-a.<article>` | Library: home, collection, article | `screens/Library.tsx` (parts in `components/LibraryParts.tsx`, content in `data/library.ts`) |
| `#account` | Settings (profile, practice, nurse, sharing, plan) | `screens/Account.tsx` |
| `#portfolio`, `#eportfolio` | E-portfolio | `screens/MyPortfolio.tsx`, `screens/Portfolio.tsx` |
| `#landing`, `#onboarding`, `#plan`, `#signup`, `#signin`, `#plans`, `#checkout` | Public pages, onboarding, "Your plan", sign up and in, plans, Stripe-style checkout | `screens/Public.tsx`, `Auth.tsx`, `Checkout.tsx` |

`#settings` is reserved by claude.ai, which is why Settings is `#account`. In production, use real paths like
`/patients/:id`, `/visit/:id` and `/debrief/:patient/:attempt`.

The **charge nurse** (`screens/Nurse.tsx`) sits on every page outside the visit. She's a chat panel with "Show me
around" tours. Shared pop-ups (competency panel, certificate, rotation switch) are in `screens/Overlays.tsx`.

### The core loop
1. A rotation has **6 patients in 4 phases**: 1 Baseline, 1 Guided, 2 Supervised, 2 Independent (3 Dec). Phases unlock in order.
2. The learner opens a **patient page** and starts the **visit** (the simulation). They can **Pause visit, finish later**. Only
   one paused patient is kept per learner.
3. Finishing a visit opens the **debrief**:
   - scores for the 6 competencies, 0–100
   - what worked, what didn't, how to score higher
   - a Breakdown against the case's answer key
4. The **best attempt** counts. Patients can be seen again.
5. After all six, with every competency at the rotation's target (80% by default), the learner earns a
   **certificate**. It puts them on call: that rotation's patients join the **OnCall shift pool**. There is no
   sign-off patient.
6. **OnCall shifts** mix patients from certified rotations. They show a care setting, never the rotation, and can't
   be replayed.

The rules behind all this, with the reasons, are in `docs/current/01_Current_Rules.md`. A few that are easy to break
while porting:
- **Never show a diagnosis outside the debrief.** Shift patients never show their rotation or body system.
- **Say "competency" or the skill's name.** There are 6 competencies, scored 0–100, always with words, never colour
  alone. "EPA" appears in only three agreed places (see 01).
- **Never mention time to learners**: no timers, not even inside the visit. Visits are the weekly measure.
- **Learner copy says "rotation" and "patient"**, never "department" or "case".

### State and actions (`src/state/app.tsx`)
`useApp()` returns:
- `learner`, `route` and `view` (UI state such as open pop-ups)
- `go(page, id)` to navigate
- the learner actions: `start(id)`, `pause(id, where)`, `finish(id, quality)` and `setLearner(fn)`

`finish()` **invents scores** today, from a score band: excellent, strong, average or weak (`data/bands.ts`).
- The simulation hands over the visit's overall score, which becomes the nearest band.
- In production, results come from server scoring of the visit (`docs/DEVELOPER_DECISIONS.md` C1).

### Content and helpers (`src/data/`)
Screens read content **only through `data/catalog.ts`**. The main exports:
- `ROTATIONS`, `PATIENTS` and `rotation(id)`
- `statusOf(learner, patientId)`, which returns new, paused, seen, locked or premium
- `phaseState`, `best(attempts)`, `overall(scores)`, `rotationScores`, `nextPatient`, `whoToSeeAgain`
- `targetFor(rotationId)`: each rotation's own score target, defaulting to 80
- `OPEN_ROTATIONS`: rotations open to new learners

The other data files:

| File | What it holds |
|---|---|
| `cases.json` | Rotations and patients, exported from real CyberPatient cases, with no diagnoses |
| `content.ts` | Debrief text, nurse lines, onboarding options, tours |
| `breakdowns.ts`, `bands.ts` | Answer-key Breakdowns and the score bands |
| `rotationLook.ts` | Rotation colours and icons |
| `aiPrompt.ts` | The "copy for your AI" prompt |
| `pricing.ts` | Example regional prices |
| `library.json`, `library.ts` | The Library, built from the staging export by `scripts/build-library.mjs` |

**These helpers are pure functions of (learner, content).** You can keep them client-side and feed them real data,
or move them to the server. Either works.

### Design tokens
- **Tokens:** `src/styles/themes.ts` holds the token sets, written to CSS variables at runtime. Use
  **F2 · Calm, tinted** (`calmTint`), the only one the prototype uses; the others were comparisons.
- **Generated tokens** for any stack: `docs/codex/design-system/tokens.css` and `tokens.json` (`npm run tokens:export`).
- **App colour:** the logo navy, `#113358`, everywhere, inside the visit too for now.
- **Rotation colours:** each rotation's colour from `src/data/rotationLook.ts` (outside the visit).
- **Dark mode:** supported through `data-mode` on `<html>` (OnCall pages; the visit is light only).

---

## 4a. How the simulation works (`src/simulation/`)

The simulation is the visit with one patient, redesigned in OnCall's design system. Its own developer docs are
complete and current. Start at [`docs/simulation/README.md`](docs/simulation/README.md) and
[`docs/simulation/AGENTS.md`](docs/simulation/AGENTS.md).

**A visit** is a fixed list of pages, in sections:
1. Initial assessment: History taking → Physical exam → Emergent care → Differential diagnosis
2. Ancillary
3. Decisions
4. Hospital days (Day 1 to Day 10)
5. Send home

It is forward only: there's no going back, and the stepper never shows what's ahead.

**Layout.** Each page has three columns on desktop:
- what to do (left)
- the patient or results (middle)
- the **patient chart** (right; a drawer under 1200 px)

**What the learner does:**
- **History taking:** an AI conversation (talk or type to the patient), or choose questions from a list.
- **Physical exam:** by tools, views and places on the patient.
- **Orders, medicines, labs and decisions.**
- **A SOAP progress note** for each hospital day. The system fills in the numbers; the learner writes the rest.

**Professor Bailey** is inside the visit:
- **His help depends on the phase:**
  - Baseline: how each page works (his page tours), no medical help
  - Guided: the medical side (hints after a miss, and his briefings)
  - Supervised and Independent: no medical help
  - Every phase: his menu (How do I… questions, **Show me around** to replay the page tour, Pause visit)
- **Tries per question:** Baseline 1 · Guided 3 · Supervised 2 · Independent 1. A wrong answer on the last try shows
  "Let's keep going · That's not the one. We'll go through it together in your debrief." with Continue, and the visit
  moves to the next section. History taking has no tries.
- **Chart gates:** in Guided (and its replay), he holds the visit until that part of the chart is filled. Not in Baseline.
- **His briefings:** eight short slide briefings (the doctor's basics plus a part for the learner's rotation from the
  professor). Which one plays where and when, the first rotation vs a later one, the help-or-confident question, and
  the pointer lines are all in **[`docs/simulation/12-briefings.md`](docs/simulation/12-briefings.md)**; how they're
  made, changed by packs, animated and shown in the Admin is in **[`docs/BRIEFINGS_FOR_DEVELOPERS.md`](docs/BRIEFINGS_FOR_DEVELOPERS.md)**. Read it before
  porting; most of these rules aren't visible from the screen.
- **Pause visit, finish later** is in his menu.

**Report a problem** is on every page, and on each thing that can be wrong.

**Where the code is** (all in `src/simulation/`):

| File | What it holds |
|---|---|
| `App.tsx` | The shell and the visit's state |
| `steps.tsx` | One component per page kind |
| `ChartOC.tsx` | The chart |
| `professor.tsx`, `profHelp.ts`, `profBrief.ts`, `profClips.ts` | The professor |
| `foundations.ts`, `foundations.json`, `foundationsView.tsx`, `lecture.tsx`, `lectureStore.ts`, `lectureClips.ts` | His briefings (`docs/simulation/12-briefings.md`); the JSON is built from docs 32 and 33 by `npm run foundations:build` |
| `daniel.ts`, `data.ts`, `orders.ts` | Content |
| `report.tsx` | Report a problem |

**How it connects to OnCall** (patient page → visit → Pause visit, finish later or the debrief, the address, the styles, the
controls): [`docs/SIMULATION_IN_ONCALL.md`](docs/SIMULATION_IN_ONCALL.md).

---

## 5. How the Admin (authoring tool) works

The Admin is **internal**: only our team and the dev team use it, never learners or institutions. It has no
onboarding tour on purpose.

**What it does:** it's where everything the learner site shows is made:
- rotations, the cases in them and their looks
- reading, debriefs, shifts and certificates
- tours and the AI prompt
- learners, cohorts, plans and settings

It doesn't author the simulation's content yet: Daniel's visit is hand-written in `src/simulation/daniel.ts`
(`docs/DEVELOPER_DECISIONS.md` N2, N3).

**Pages** (`src/admin/Admin.tsx`; routes are `#admin-<page>`):

| Page | What it does |
|---|---|
| Overview | Problems found by the checks, changes waiting for review, last publish |
| Rotations → editor | Details (name, blurb, objectives, target), Patients (6 slots, pool), Look (icon, colour), Materials, Preview, JSON import/export, Unpublish |
| Cases | Every CyberPatient case from the roster, **with diagnosis (faculty only)**, where each is used |
| Shifts | The shift pool, the first shift, a care setting for every patient |
| Certificates | Certificate wording |
| Show me around | The nurse's tour stops per page |
| AI prompt | The template behind "Go deeper with your own AI" |
| Materials | Reading lists per rotation |
| Learners, Cohorts, Plans, Settings | Learner records (illustrative), institutions and seats, plan rules (read-only), onboarding answers |
| Review / Publish | Draft → In review → Published, one reviewer, version history, export `cases.json` |
| Debriefs | Built, but **hidden** in the nav for now (`HIDDEN` in `Admin.tsx`) |

**How it saves** (`src/admin/store.tsx`):
- `useAdmin()` exposes every action: `updateRotation`, `placeCase`, `setLive`, `setMaterials`, `sendForReview`,
  `approve`, `sendBack`, `publish`, `exportCases` and so on.
- Everything is kept in **browser storage** (`localStorage`, key `oncall-admin-v3`).
- The learner site reads that same storage on load (`catalog.ts`, `fromAdmin`), so an edit shows up immediately.
- In local dev, a small Vite plugin (`scripts/admin-sync-plugin.mjs`) shares saves between ports.

**None of this ships.** In production it becomes a content API (see `docs/current/15_Backend_Integration.md`).

**Content checks** (`src/admin/rules.ts`):
- Every content rule runs live, for example "no diagnosis in learner-facing text" and "every rotation has 6
  patients".
- It's plain TypeScript, so you can **run the same file on the server** before publishing.
- The rules are listed in `docs/current/09_Content_Model_and_Authoring.md` §3.

**Roles:** Author, Reviewer and Admin come from a "Viewing as" switch, which is prototype only. The server must
enforce them:
- nobody approves their own change
- only a Reviewer or Admin can publish
- publishing is blocked while there are unapproved changes or blocking problems

---

## 6. What's real, what's faked, what's planned

Every faked, stubbed or planned item is listed with what it should become:
- OnCall: **`docs/current/11_Backend_Handoff.md`**
- the simulation: **`docs/simulation/10-backend-integration.md`**

In short:

| Area | Today | Production |
|---|---|---|
| Content (rotations, patients) | Bundled `cases.json`, plus Admin edits from the browser | Published, versioned content from a content API |
| Learner | One fake learner in memory, reset on reload | The signed-in learner's record |
| Sign up / in, onboarding | Screens only, no checks | Real accounts (shared with CyberPatient's existing accounts), onboarding answers saved |
| **The visit** | Every patient: the redesigned simulation playing Daniel Carter's bundled case (so the patient page and the visit don't match), with a made-up answer key, a key-word "AI" patient and browser speech | The simulation on real case data, saving every answer on the server, with server-side answer keys and AI |
| Saving a visit | The simulation keeps the page, answers and chart in this browser tab | Saved on the server as the learner goes; resume on any device |
| Scores | Invented by `makeScores()` from a band (the simulation's average score picks the band) | Server scoring of the visit, per competency, against the case answer key |
| Debrief text | Illustrative per band; written for 7 patients, a template for the rest; not from the visit's own answers | Generated from the attempt and the answer key with `skills/`, grounded in the case |
| Breakdown | Real answer key for a few patients only | Answer key from the case service for every patient |
| Plans and payments | Plan switch in the demo bar, Stripe-style checkout drawn | Stripe Checkout + Customer Portal, plan read from the server |
| Charge nurse | Rule-based replies | AI chat limited to platform help and routing, never clinical advice |
| Professor | On the debrief: template answers, browser speech. In the visit: eight briefings (the basics recorded, rotation parts in the browser voice), saved in this browser, and 130 recorded lines (Daniel only) | Briefings and rotation parts from authoring, the learner's briefing record on the server (12-briefings §7); voice per case; the debrief's feedback generated with `skills/` |
| Report a problem | Kept in this browser, listed in the simulation's bar | Posted to the server, which stores the screenshot and posts to Slack |
| Certificates | Illustrative IDs, buttons do nothing | Issued on completion, verification page, PDF, LinkedIn link |
| Admin | Browser storage, demo roles | Content API with sign-in, real roles, server-side checks, versions |

**Delete before production.** The full list for both halves is in
[`docs/DEVELOPER_DECISIONS.md`](docs/DEVELOPER_DECISIONS.md) §10. In short:
- **OnCall:**
  - all of `src/dev/`
  - the "How did it go?" picker
  - the Admin's demo roles and its browser-storage overlay
  - the Admin sync plugin
- **The simulation:**
  - its prototype bar
  - the "CyberPatient today" look
  - Eric Thompson
  - the browser-tab saving
  - `visitScore.ts` and `Feedback.tsx`

---

## 7. Connecting it to our backend

**For OnCall**, see **`docs/current/15_Backend_Integration.md`**, the step-by-step guide. It covers:
- the four seams to swap
- a suggested data model and API
- shared sign-in with CyberPatient
- the simulation bridge events
- the content publishing pipeline
- Stripe
- the AI services
- a build order and a checklist

**For the simulation's side**, see **`docs/simulation/10-backend-integration.md`**. It covers:
- the visit record
- submitting a page (the server applies the tries rule)
- chart autosave
- AI history turns
- pause and finish
- reports

**Where the two meet:** in the prototype, the simulation calls `onStop`, `onExit` and `onFinish`. Map them onto the
bridge events in 15 §4, or keep them as calls if both live in one app. That choice is decision S3.

---

## 8. How to port a screen (with or without Codex)

1. Open the screen in the prototype. Use **Jump to state** (or, in the visit, the simulation's jump list) to see every
   state, at 1280 and at 390 wide.
2. Read the page:
   - OnCall pages: `docs/current/02_Pages_and_Flows.md` and its rules in `01_Current_Rules.md`
   - the visit: `docs/simulation/03`–`08`
3. Port the screen and its components. Reuse a production component where one matches; otherwise port ours.
4. Replace `useApp()` and `catalog.ts` reads (or the simulation's `useSim()` and `data.ts`) with real data calls.
   **List any field the API doesn't have yet. Don't invent it.**
5. Compare with the prototype at 1280 and 390. Check keyboard use and contrast (WCAG 2.1 AA).

**With Codex:** give it `AGENTS.md` and a prompt like this:

> Port `<screen>` from the OnCall prototype repo into this codebase. Match the prototype's states at 1280 and 390, and
> follow docs/current/01 and 02 (for the visit, docs/simulation/). Reuse our components where they match. Replace the
> prototype's data layer (catalog.ts and useApp, or the simulation's data.ts and useSim) with our API, and list any
> field we don't have yet.

---

## 9. Your case data comes first

Everything in this repo is design. There is no real learner data. The case data here is a copy exported from
CyberPatient cases so the screens look real:
- `src/data/cases.json`
- `src/admin/roster.json`
- the simulation's `src/simulation/daniel.ts`

**You already have the real case data on your side: use yours as the source of truth.**
- Where the two disagree (ids, names, ages, categories, answer keys), yours wins.
- Map our rotation and patient ids (`daniel-carter`) and the simulation's case onto your case ids, rather than the
  other way round.
- Tell Samyak if a screen needs a field your data doesn't have.

`docs/simulation/09-content-model.md` lists what the simulation needs from a case, and which parts of Daniel's case
were written by hand because the export lacks them.

## 10. Data you must protect

- **Diagnoses are faculty-only.**
  - `src/admin/roster.json` holds diagnoses and case IDs.
  - The simulation's case and answer key (`src/simulation/daniel.ts`, `data.ts`) reveal the diagnosis.
  - In production, serve them **only to signed-in Admin users**, never in a learner bundle or response.
  - The prototype bundles them because it's a design.
- **Answer keys never reach the browser.** The client submits an answer; the server says whether it's right and how
  many tries are left.
- **Learner data:** onboarding answers, country, school and scores belong to the learner.
  - The "copy for your AI" export has a strict allowlist (`11_Backend_Handoff.md` §11): no names, no IDs, no
    diagnoses.
  - Report a problem sends a screenshot and the browser's user agent: limit access to the content and support team.
- **Patient portraits, case data, the patient's pictures and the professor's recorded voice** are CyberPatient assets.
  Use them only inside the product.

---

## 11. Questions you'll probably ask

**Which folder do we build from?**
This repository: `src/` for OnCall and `src/simulation/` for the visit. Anything called `app-v2/` or `simulation/` in
older docs is now here.

**Is the simulation the CyberPatient simulation we already have?**
It's a redesign of it in OnCall's design system, built as a front-end prototype with one real case. Whether it becomes
OnCall's own simulation or replaces the one institutions use is the first open decision (S1 in
`docs/DEVELOPER_DECISIONS.md`). Some older docs (the Codex package, 15 §4) still say the simulation is shared and only
an overlay is OnCall's; S1 settles which holds.

**Is the code production-ready? Can we lift it straight in?**
The components and screens are clean React with typed props, and you can port them directly. Some parts are
prototype-only and have to be replaced:
- the data layer (`catalog.ts`'s Admin overlay, `state/app.tsx`'s invented scores)
- `src/dev/`
- the simulation's bundled case, answer keys and browser-only saving

Treat the prototype as the visual and behavioural spec, with a head start on the code.

**Why are there several design systems in `themes.ts`?**
They were compared during design. **F2 · Calm, tinted** (`calmTint`) is the one to build. The prototype is fixed to
it, and every screen was designed and checked in it. The others can go.

**Why does the simulation have its own copy of the tokens?**
It was built as a separate prototype. `src/simulation/oncall.css` copies OnCall's values. In production, use one set
(decision A6).

**Where does a learner's data come from today?**
`src/dev/scenarios.ts` builds fake learners. The `Learner` type in `src/types/index.ts` is the shape the screens need.
Use it as the starting point for the learner API response.

**What does the simulation need to send back?**
Started, paused (where), resumed, closed tab, and finished, with:
- scores per competency
- the chart as filled in
- active time
- per-item results for the Breakdown

In the prototype these are callbacks (`onStop`, `onFinish`; `docs/SIMULATION_IN_ONCALL.md`). See also
`15_Backend_Integration.md` §4, `docs/simulation/10-backend-integration.md`, and decisions S3–S5.

**Is the professor inside the simulation designed?**
Yes, since 25–26 Nov, and built into the simulation:
- his hello and page tours
- his guide for each page
- the tries rule and the chart gates
- Pause visit, finish later

See `docs/simulation/04-professor.md` and `docs/current/01_Current_Rules.md` §4. Older docs that call him an unbuilt
"overlay" are out of date on that point.

**How do scores and the pass mark work?**
- **Scores:** 6 competencies, each 0–100. A `null` means the patient doesn't test that skill. "Overall" is the average
  of the non-null scores.
- **Best attempt counts.**
- **Threshold:** each rotation can set its own target (default 80). Read it with `targetFor`.
- **On the server:** check the pass mark there, and snapshot the numbers on each attempt so a later change never takes
  back a pass.

**What do Free learners get?**
- **Free:** the Baseline and Guided patients of each rotation, plus the debrief summary.
- **Premium adds:**
  - Supervised and Independent
  - certificates and shifts
  - the full Breakdown
  - Progress's history tools

To see each case, use the demo bar's Plan switch or the Admin's Plans page. Where learners meet the limit is described
in `01_Current_Rules.md` §16a. **Enforce it on the server**, not only by hiding things in the UI.

**Where do prices come from?**
Today they're examples (`data/pricing.ts`). In production they come from Stripe Prices per region, and tax from
Stripe Tax.

**Can more than one patient be paused?**
No. One paused patient per learner. Starting another patient warns the learner before the pause is cleared.

**Do Admin edits reach learners immediately?**
Only in the prototype, on purpose, so designers see changes. In production:
- learners see only **published** content
- a learner keeps the content version they started a rotation with

**How do I add a rotation or change one?**
In the Admin, or by editing `content/rotations/<id>.json` and importing it in Admin → Rotations. The format is in
`09_Content_Model_and_Authoring.md` §2a. `npm run rotations:export` rewrites the files from the code.

**How do I add a patient to the simulation?**
Today it means writing a case file like `src/simulation/daniel.ts` and adding the patient's id to
`src/simulation/index.ts`. In production the platform serves each case (decisions S2, N2).

**What about mobile?**
It's the web app at 390 wide. Every screen works there, the visit included, and the bottom nav replaces the side nav
outside the visit. No native app is planned.

**What isn't designed yet?**
- each patient's own case in the simulation: today every patient plays Daniel Carter's (it needs each case's content; `docs/simulation/09-content-model.md`)
- a debrief made from the visit's own answers (today it's illustrative)
- the Library content
- email verification
- notifications and emails
- analytics
- the landing page

These are listed in `docs/current/08_Prototype_Brief.md` ("Not covered yet"), `docs/current/04_Open_Questions.md` and
`docs/DEVELOPER_DECISIONS.md`.

**Who do we ask?**
- **Design, behaviour or copy:** Samyak. The reason behind most decisions is in `docs/current/06_Design_Process_Log.md`
  (OnCall) or `docs/simulation/history/decision-log.md` (the simulation).
- **Clinical content and pass marks:** faculty (questions F1–F13 and DOC1–DOC8 in `04_Open_Questions.md`).
- **Anything you need from the existing platform:** the D-questions in `04_Open_Questions.md` and
  `docs/DEVELOPER_DECISIONS.md` are written for you. Answer them there so design can follow.

---

## 12. Docs map

The full index, with what each doc is for and how fresh it is: [`docs/README.md`](docs/README.md). The ones you'll use
most:

| File | What it is |
|---|---|
| `docs/DEVELOPER_DECISIONS.md` | Every open decision, OnCall and the simulation |
| `docs/SIMULATION_IN_ONCALL.md` | How the visit connects to OnCall |
| `docs/current/01_Current_Rules.md` | Every product rule. **Source of truth.** |
| `docs/current/02_Pages_and_Flows.md` | Every page, its content and states |
| `docs/current/09_Content_Model_and_Authoring.md` | The content contract: exact shapes, content rules, what changes when content changes |
| `docs/current/10_Admin_Tool_Brief.md` | The Admin: pages, roles, review and publish |
| `docs/current/11_Backend_Handoff.md` | Everything faked or planned in OnCall, and what it should become |
| `docs/current/15_Backend_Integration.md` | How to connect OnCall to the backend, step by step |
| `docs/current/04_Open_Questions.md` | Open questions, including the dev-team list (D1–D29) |
| `docs/simulation/README.md` → `01`–`11` | The simulation: architecture, visit logic, professor, history, exam, chart, reports, content, backend, prototype-only |
| `docs/simulation/history/decision-log.md` | Why every simulation behaviour is the way it is (search by version, e.g. "v109") |
| `docs/codex/README.md` | The Codex package: requirements, architecture, schema, API, flows, tasks, tests, one file per page |
| `docs/current/06_Design_Process_Log.md` | Why each OnCall decision was made |
| `docs/screen-map.html` | Every OnCall screen state and its ID |
| `skills/README.md` | The AI debrief pipeline |
