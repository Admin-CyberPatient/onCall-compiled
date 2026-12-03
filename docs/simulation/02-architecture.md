# 02 · Architecture

React 18 + TypeScript + Vite, no UI or state library. Since 30 Nov 2026 the simulation is a part of the OnCall app
in this repository: OnCall's Visit page (`src/screens/Visit.tsx`) loads it, lazily, for a patient listed in
`src/simulation/index.ts`. The page is after the visit's own address: `#visit-daniel-carter/history`,
`#visit-daniel-carter/exam`, `#visit-daniel-carter/feedback`. The full seam (props, pause, finish, styles, controls)
is in [`../SIMULATION_IN_ONCALL.md`](../SIMULATION_IN_ONCALL.md).

## Files

### Shell and frame
| File | What it does |
|---|---|
| `src/simulation/index.ts` | Which OnCall patients open the simulation (`hasSimulation`). Every patient; all play Daniel Carter's case in the prototype. |
| `src/simulation/Simulation.tsx` | What OnCall mounts: adds the simulation's stylesheets (in order) while a visit is open and removes them after; sets `html[data-sim]`. Default export, loaded with `React.lazy`. |
| `src/simulation/visitScore.ts` | The visit's overall score (average of the scored pages, unanswered = 0) handed to OnCall on finish. Prototype stand-in. |
| `src/simulation/App.tsx` | The shell: which screen is open, the answers and chart state, `done()` (submit a page and move on), the chart reminders, the end-of-visit check, the toast, the prototype bar. |
| `src/simulation/OnCallFrame.tsx` | The bare visit frame (logo, patient, Report a problem, professor slot) and the section `Stepper`. `SECTION_LABEL` turns `POD3` into "Day 3". |
| `src/simulation/state.tsx` | `SimCtx` (answers, chart, look, history mode…), `yours()` (an answer as lines of text), `expected()` (the answer key), `score()`, `isRight()`, `modeFor()`, `sentence()` (sentence case). |

### Pages (steps)
| File | What it does |
|---|---|
| `src/simulation/steps.tsx` | One component per step kind: `HistoryStep` (choose questions), `AiHistoryStep` (AI conversation), `ExamStep`, `RadioStep`, `CheckStep`, `OrdersStep` (+ `OrderModal`, `MonitorReadings`), `InputsStep`, `MedsStep`, `LabsStep` (+ `Imaging`), `TagsStep`, `EitherStep`, `RpoStep` (Repeat on hospital days). `StepView` picks one. Shared: `Panel`, `Scene`, `Modal`. |
| `src/simulation/toolExamDc.tsx` | Daniel's physical exam: the tool grid, views, places to examine. |
| `src/simulation/bodyExam.tsx` | An earlier exam by body region. **Not imported anywhere**: kept as dropped work (decision log, 24–25 Nov). Don't port. |
| `src/simulation/vitalCard.tsx` | A vital sign's reading on the patient, animated into the chart. |
| `src/simulation/stage.tsx` | Daniel's scenes: `DcStage` (a view with positioned markers), `TalkingPatient` (mouth frames timed per letter, blinking), the room behind him. |
| `src/simulation/framing.ts` | Frames each 700 × 700 picture like a camera at any size, keeping hotspots on their spot. |
| `src/simulation/aiPatient.ts` | Fake AI patient: matches a question to the case's question list by key words. |
| `src/simulation/voiceTalk.ts` | Talking to the patient: browser speech recognition, end-of-turn timing, the patient's voice. |
| `src/simulation/histCoach.ts` | History nudges by word patterns. **Switched off** (`LIVE_TIPS = false` in professor.tsx). |
| `src/simulation/autoNote.ts` | What the system writes into a day's progress note (Objective: numbers; Plan: what was ordered), monitoring readings, lab High/Low flags. |

### Chart
| File | What it does |
|---|---|
| `src/simulation/ChartOC.tsx` | The patient chart (OnCall look): tabs, fields, empty-field counts, Find empty fields, the drawer, the progress note. `fieldsFor`, `emptyFields`, `CHART_NAME`. |
| `src/simulation/Chart.tsx` | Picks `ChartOC` or the CP-look chart (`ChartCP`, prototype only). |
| `src/simulation/chartBtn.ts` | Tiny store so the Patient chart button on the stage knows the empty count and opens the drawer. |

### Professor
| File | What it does |
|---|---|
| `src/simulation/professor.tsx` | Everything he does: the store `prof` (state `st`), `useTries` (the tries rule), his top-bar dock and menu, the intro pop-up (`ProfTalk`), tours (`ProfTour`), the chart reminder pop-up (`ProfGate`), `hideLater` (lines go after 5 s), the wrong-answer pop-up (`ProfOops`), his notes panel (`ProfSide`), his card (`ProfCoach`), the stage buttons (`ProfStage`), and speaking (`sayAloud`). |
| `src/simulation/profHelp.ts` | Phases and tries (`PHASES`, `TRIES`), How do I… answers, Help me think lines, hints after a miss. |
| `src/simulation/profBrief.ts` | His notes per step (title, lead, sections of points) and the one sentence he says per section. |
| `src/simulation/profClips.ts` | His recorded lines: exact words → clip id (`public/audio/prof/<id>.mp3`). |

### Report a problem
| File | What it does |
|---|---|
| `src/simulation/report.tsx` | The flag, the sheet, context gathering, automatic screenshot, speech to text for the note, auto-reports of files that fail to load, the Reports sent list (prototype). |

### Content
| File | What it does |
|---|---|
| `src/simulation/data.ts` | Types (`Step`, `CaseData`, `Section`…), Eric Thompson's dummy case, and the exports every file reads (`CASE`, `PATIENT`, `STEPS`, `LABS`…). Picks the patient once at start-up. |
| `src/simulation/daniel.ts` | Daniel Carter's case (history with lip timings, exam views and spots, labs, steps for every section and Days 1 to 5). |
| `src/simulation/orders.ts` | Order categories and option lists shared by both patients (activity, diet, monitoring, rooms, consultations…). |

### Small pieces
`src/simulation/icons.tsx` (line icons), `src/simulation/examIcons.ts` (CyberPatient's exam tool icons, traced), `src/simulation/toolNames.ts`,
`src/simulation/toolTip.tsx`, `src/simulation/logoPaths.ts`, `src/simulation/device.tsx` (prototype only: the bar's screen-size switch, which drives OnCall's device frame), `src/simulation/assets/` (the professor's portrait
and desk photo).

## State

- **Answers:** `answers: Record<stepId, unknown>`, set when a page is submitted (`done(value)` in App.tsx). Shapes per
  kind are in 03. A few pages save extra keys: `exam:findings`, `exam:spots`, `<stepId>:freq` (monitoring
  frequencies).
- **Chart:** `chart: Record<fieldKey, string>` (keys in 07), updated as the learner types.
- Both are kept in **sessionStorage** (`sim-answers`, `sim-chart`) so a reload keeps earlier days. A new visit,
  finishing or Restart clears them; Pause visit, finish later keeps them so the visit resumes where it stopped.
- **The professor** keeps his own state in a module store (`st` in professor.tsx): phase, intro answered, tours
  seen, the gate, the open pop-up, tries per page are React state in `useTries`. Not saved: a reload starts him quiet.
- **Time per page** is counted in a ref (`times`) for the feedback page.

## Browser storage keys (all prototype; production replaces them, see 10)

| Key | Where | Holds |
|---|---|---|
| `sim-answers`, `sim-chart` | sessionStorage | The visit in progress |
| `sim-case` | localStorage | Which patient (prototype bar) |
| `sim-phase` | localStorage | The learner's phase (prototype bar) |
| `sim-look-4` | localStorage | Which look (prototype bar) |
| `sim-bar` | localStorage | Prototype bar shown or hidden |
| `sim-step` | sessionStorage | The page the visit is on, to come back to it after Pause visit, finish later, a reload or a screen-size change (cleared on finish or leaving) |
| `oncall-demo-device` | localStorage | Screen size, shared with OnCall's prototype controls |
| `sim-ai-lang` | localStorage | "Your English" (speech recognition locale) |
| `sim-ai-auto` | localStorage | "Ask when I pause" on or off |
| `sim-prof-voice` | localStorage | Professor's voice on or off |
| `sim-prof-lift` | localStorage | Where the professor's card was dragged to |
| `sim-reports` | localStorage | Reports sent (newest 30) |

## Styles

Plain, global CSS (not CSS Modules), imported as text (`?inline`) by `Simulation.tsx` and added to the page in this
order only while a visit is open. `<html data-look="oncall">` turns on the OnCall look; `<html data-sim>` marks an
open visit, and OnCall's global motion rules (`src/styles/global.css`) skip it.

| File | Layer |
|---|---|
| `sim.css` | Base layout (`.cp-grid`, `.cp-panel`, …) and CyberPatient's current look. Unscoped. |
| `oncall.css` | OnCall design tokens (CSS variables) and the OnCall look of every page. Most rules are under `[data-look='oncall']`. Also Report a problem's styles at the end. |
| `patient.css` | Pop-ups and sheets used in the visit (`.oc-ov`, `.oc-sheet`, the end check). Its patient-page rules are now unused. |
| `chart.css` | The chart. |
| `aihistory.css` | AI history taking. |
| `steps-oc.css` | Page details (history rows, orders, meds…). |
| `dc.css` | Daniel's stage and exam. |
| `hierarchy.css` | Reading order across the three columns; phone layouts. |
| `prof.css` | The professor. |
| `colour.css` | The colour pass (one hue, `--learn`, with status colours). |

Tokens to know: `--learn` (the app colour, navy), `--o-ink`, `--o-body`, `--o-muted`, `--o-surface`, `--o-s2`,
`--o-hair`, `--o-border`, `--r-card`, `--r-inner`, `--font` (Figtree).

## Assets

| Folder | What |
|---|---|
| `public/sim/dc/` | Daniel Carter: 700 × 700 webp views (sitting, head and torso at four angles, lying down, hands, legs, arms raised, BP and pulse views), 12 talking frames + blink, room, portrait, thyroid ultrasound. From CyberPatient's asset library. |
| `public/sim/` | Eric Thompson's scenes (cropped from screenshots), CyberPatient logo, the nurse avatar. Prototype only. |
| `public/audio/prof/` | 130 mp3 clips of Professor Bailey (ElevenLabs Multilingual v2), named by line id. Scripts in `docs/simulation/professor-voice/`. |
| `src/simulation/assets/` | The professor's portrait and desk photo (bundled by Vite). |

Paths are relative (`sim/dc/…`, `audio/prof/…`) because Vite's `base` is `./`.

## Build

`npm run build` (or `npm run build:single`, which inlines JS and CSS into one HTML file for publishing as a Claude
artifact; images and audio stay as files). The prototype is published at a private Claude artifact for review.
