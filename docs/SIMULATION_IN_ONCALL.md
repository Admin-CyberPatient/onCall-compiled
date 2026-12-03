# The simulation inside OnCall: how the two connect

_Written 30 Nov 2026, when the OnCall prototype (app-v2) and the simulation prototype (simulation4.0) were combined
into this repository. Read this before touching `src/screens/Visit.tsx`, `src/simulation/` or the prototype controls._

OnCall is the website around a visit: Home, rotations, the patient page, the debrief, progress, shifts, the Admin.
The simulation is the visit itself: one patient, from the first page of the history to sending them home. In this
prototype both are one React app. This page describes exactly where they meet, what is real, what is a stand-in, and
what production has to decide.

---

## 1. The flow, end to end

```
OnCall patient page ──Start──▶ voice overlay ──Meet──▶ #visit-<id>
                                                         │
                         every patient (plays Daniel Carter's case)
                                                         ▼
                                 loading moment (OnCall logo heartbeat, 1.8 s)
                                                         ▼
                                 <Simulation> (src/simulation/Simulation.tsx)
                                   #visit-<id>/<page>   e.g. #visit-daniel-carter/exam
                                                         │
          ┌──────────────────────────────┬───────────────┴───────────────┬────────────────────────────┐
     Pause visit, finish later                Leave (prototype bar)           Last page / Finish anyway     Reload / screen size
   (professor's menu)          "Patient page (leave the visit)"                                   │
          ▼                              ▼                              ▼                         ▼
   onStop(where)                    onExit()                     onFinish(overall)        reopens on the same page
   → OnCall pause(id, where)        → OnCall go('patient', id)   → OnCall finish(id, band)  (sim-step in sessionStorage)
   → Home, patient paused           progress forgotten           → #debrief-<id>
   progress kept for resume                                       progress forgotten
```

| Step | Where in the code | Notes |
|---|---|---|
| Which patients open the simulation | `src/simulation/index.ts` (`hasSimulation`) | **Every patient** (Samyak, 30 Nov). The simulation has one case, so every patient plays Daniel Carter's: start Shadi Maha and the visit shows Daniel. The patient page and the visit won't match; this is only to show the design. `Visit.tsx`'s placeholder visit is no longer reached. |
| Start, the voice overlay, the paused-patient warning | `src/screens/PatientPage.tsx`, `start()` in `src/state/app.tsx` | OnCall's, unchanged. The simulation's own copy of the patient page and app frame was removed. |
| The visit page | `src/screens/Visit.tsx` | Shows the loading moment, then lazy-loads `../simulation/Simulation` for a simulation patient, else the placeholder. |
| The visit's address | `#visit-<id>/<stepId>` | `parseHash` in `src/state/app.tsx` drops everything after `/` for the route, so OnCall sees `{ page: 'visit', id }`. The simulation reads the part after `/` (`fromHash` in `src/simulation/App.tsx`) and rewrites it with `history.replaceState` (no `hashchange`, so OnCall doesn't re-render). |
| Pause visit, finish later | `stop` in `src/simulation/App.tsx` → `onStop(where)` → `pause(id, where)` | `where` is the section's learner name, lower case ("initial assessment", "day 2"). OnCall shows the patient as the one paused patient and goes Home. |
| The OnCall logo | `Logo` in `src/simulation/OnCallFrame.tsx` | Goes Home, as on every OnCall page (Samyak, 30 Nov). Inside a visit it first shows the same pop-up as Pause visit, finish later ("Pause Daniel's visit?", Keep going / Pause); Pause pauses the patient and goes Home. |
| Coming back | `opening()` in `src/simulation/App.tsx` | With no page in the address, the visit opens on the page it was last on (`sim-step`), with its answers and chart (`sim-answers`, `sim-chart`). `sim-of` records whose visit that is (the visit's address), so starting another patient starts fresh instead of reopening the last one's. A new visit starts on the first page and the professor's hello plays. |
| Finishing | `finish` in `src/simulation/App.tsx` → `onFinish(overall)` → `finish(id, nearestBand(overall))` | `overall` = `visitScore(answers)` (`src/simulation/visitScore.ts`): the average score of every scored page, unanswered pages counting 0. OnCall turns it into the nearest score band (`nearestBand` in `src/data/bands.ts`), records the attempt, runs progression and opens the debrief. |
| Leaving without pausing | `go('start')` → `onExit()` → `go('patient', id)` | Only from the prototype bar's jump list ("Patient page (leave the visit)") and the old feedback page's Restart. Forgets the visit's progress. |

### The component contract (`src/simulation/App.tsx`)

```ts
type Props = {
  base: string                        // the visit's address, e.g. "#visit-daniel-carter"
  onStop: (where: string) => void     // Pause visit, finish later: OnCall pauses the patient
  onExit: () => void                  // leave without pausing
  onFinish: (overall: number) => void // the visit is done: overall 0–100
}
```

`src/simulation/Simulation.tsx` wraps it (default export, loaded with `React.lazy`) and handles styles (§3).

---

## 2. What is real and what is a stand-in at the seam

| Thing | In the prototype | In production |
|---|---|---|
| Which case the simulation plays | Daniel Carter's case is bundled (`src/simulation/daniel.ts`) and every patient plays it; the prototype bar can switch to Eric Thompson (dummy) | The platform serves the case for the patient id; every patient with a built case opens it |
| Saving the visit | This browser tab only (`sessionStorage`) | The server saves every answer, chart field and try as it happens; resume on any device (`docs/simulation/10-backend-integration.md`) |
| The paused patient | OnCall's learner state (`learner.paused`), in memory | The visit record (`status: paused`, `currentStepId`) |
| The score at the end | `visitScore()` → nearest band → the band's illustrative scores per competency | Scored on the server per competency, from the answers, the chart and the history transcript (`docs/current/21_EPA_Feedback_and_AI_Scoring_Criteria.md`, `docs/simulation/reference/scoring-references.md`) |
| The debrief's content | The band's illustrative Breakdown and professor feedback (modelled on real reports), **not this visit's answers** | Generated from this visit's attempt and the case's answer key (`skills/`, `docs/current/19`–`22`) |
| The professor's phase | From the prototype bar (`sim-phase`, default Guided) | From the learner's rotation: which of the six patients this is, and replay or not |
| History mode, Your English | Prototype bar; AI conversation by default | Chosen on OnCall's voice overlay (not built there yet) and kept on the learner's profile |
| The doctor's voice | The simulation's first voice; OnCall's overlay choice (`learner.voice`) isn't passed in | Passed in when the visit starts |
| Time spent | Counted per page in a ref, not sent to OnCall | Active time on the server, shown only as "Time spent" on the debrief |

Every one of these is also a line in [`DEVELOPER_DECISIONS.md`](DEVELOPER_DECISIONS.md).

---

## 3. Styles: two systems on one page

- **OnCall** uses CSS Modules (hashed class names) and design tokens written to CSS variables on `<html>` at runtime
  (`src/styles/themes.ts`), plus one global sheet (`src/styles/global.css`).
- **The simulation** uses plain global CSS (`.cp-*`, `.oc-*` classes) with its own tokens under
  `html[data-look='oncall']` (`src/simulation/oncall.css`).

So they never collide, `src/simulation/Simulation.tsx`:
1. imports the simulation's ten stylesheets as text (`?inline`) and adds them in one `<style data-simulation>` only
   while a visit is open, removing it when the visit closes;
2. sets `<html data-sim>` and `data-look` before the first paint, and removes them (and `data-rotation`) on close;
3. resets `--lift` to `0px`, an OnCall motion token the simulation reads but never defined.

`src/styles/global.css` wraps its six "subtle motion" rules in `:where(:root:not([data-sim]))`, so OnCall's hover
easing, press scale, fold, tab and picture fade-ins don't reach the visit. Checked element by element at 1280 px on
eight pages against the standalone simulation: identical positions, sizes, fonts and colours.

**For production:** port the simulation as **one look** (what you see with Look = "OnCall · navy"): `sim.css`'s base
layout plus the `[data-look='oncall']` overrides, without the "CyberPatient today" look. Whether to move it to CSS
Modules or keep it global behind a scope is your call (`DEVELOPER_DECISIONS.md`, Styles).

---

## 4. Prototype controls (never ship)

| Where you are | Controls | Code |
|---|---|---|
| Any OnCall page | The bar at the **top**: screen size, learner, jump to any of ~150 states, Admin, Go to fix, Copy page, More (plan, brand colour, mode) | `src/dev/DemoBar.tsx` |
| Inside a simulation visit | The top bar steps aside; the simulation's bar at the **bottom left**: jump to any page, patient (Daniel / Eric), history mode, phase, look, screen size, Reports sent, hide (gear brings it back) | `.cp-jump` in `src/simulation/App.tsx` |
| Inside a visit on Tablet or Phone | The visit runs in OnCall's device frame; its bar starts folded to the gear inside the frame. The outer page keeps only a Desktop · Tablet · Phone switch, bottom left | `src/dev/DeviceFrame.tsx`, `.simScreen` in `src/dev/demo.module.css` |

The screen size is one setting (`oncall-demo-device` in localStorage). The simulation's switch sends an
`oncall-set-device` event that `DemoBar` handles, so the learner, page and visit carry into and out of the frame.

---

## 5. Words that differ between the two codebases

| Concept | OnCall (`src/`) | Simulation (`src/simulation/`) |
|---|---|---|
| A patient id | `PatientId` string, e.g. `daniel-carter` (`cases.json`) | `CASE.id`: `daniel` / `eric` (`data.ts`) |
| Phase | Baseline · Guided · Supervised · Independent (`phaseOf`, patient 1–6; 3 Dec) | `base` · `guided` · `guidedR` (Guided replay) · `sup` · `ind` (`profHelp.ts`; were `g1` · `g2` · `g2r`) |
| Sections | — | `Initial Assessment`, `Ancillary`, `Decisions`, `POD1`…`POD10` (Day 1…10), `Send Home` |
| Score | 0–100 per competency, `null` if not tested; Overall = average of non-null | `score(step, value)` per page, 0–100 share of key lines found; `null` if unscored |
| Quality / band | `excellent` · `strong` · `average` · `weak` (`data/bands.ts`) | — |
| The professor | Professor Bailey on the debrief (`components/ProfWalk.tsx`, `data/professor.ts`) | Professor Bailey in the visit (`professor.tsx`, `profBrief.ts`, `profClips.ts`) |
| The charge nurse | Grace, outside the visit | Never appears |

---

## 6. Known mismatches in the prototype (not bugs in the seam)

- **Every patient's visit is Daniel Carter's case.** Shadi Maha's patient page, then Daniel inside the visit. On purpose, to show the design (Samyak, 30 Nov).

- **Daniel Carter is a shift patient in OnCall's demo data, but the simulation treats his visit as a Guided rotation
  patient** (the professor's hello, tries per phase). The simulation's phase comes from its own bar.
- **The debrief after Daniel's visit shows illustrative feedback** for the band his score maps to, not what he did.
- **OnCall's voice overlay doesn't ask for the history mode or Your English** (the simulation's own overlay did).
- **Reloading on Tablet or Phone** reopens the frame on Home (an existing OnCall prototype behaviour); switching size
  from inside a visit keeps the visit.
