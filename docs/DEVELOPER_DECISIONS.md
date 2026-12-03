# Decisions the developers need to make (or get made)

_Written 30 Nov 2026, when OnCall and the simulation were combined into this repository. One list of every open
decision that affects how OnCall and its simulation are built, for both halves._

**How to use it.** Each row says what has to be decided, what the prototype does today (use that as the working
assumption until someone decides), where the detail is, and who decides:

- **Dev:** the development team. How it's built is your call.
- **Samyak:** design and behaviour.
- **Faculty:** clinical content and scoring.
- **Business:** CEO, pricing, contracts.

When a row is decided, write the answer in the row, in the doc it points to and, for product rules, in
`docs/current/01_Current_Rules.md`.

The IDs in brackets are the original question numbers:
- `D`, `F`, `A`, `DOC`: `docs/current/04_Open_Questions.md`
- `OQ`: `docs/codex/OPEN_QUESTIONS.md`

**Decide these first.** They change the most:
1. **S1.** Is the redesigned simulation OnCall's own, or the shared CyberPatient simulation?
2. **A1.** Does OnCall live in the existing CyberPatient app or a new one?
3. **S3.** How does OnCall open the simulation and hear back from it?
4. **C1.** Where do scores come from?

---

## 1. Architecture and stack

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| A1 | Does OnCall live inside the existing CyberPatient app, or in a new app on the same accounts? | Its own app | `docs/current/15_Backend_Integration.md` §0, §3 | Dev, Business |
| A2 | Production front end: React version, router, styling, component library, data fetching (OQ-01) | React 18 + TypeScript + Vite, CSS Modules plus CSS variables, hash routing, one React context, no UI, state or router library | `docs/codex/ARCHITECTURE.md` §1 | Dev |
| A3 | Routes | Hash routes (`#patient-<id>`, `#visit-<id>/<page>`, `#debrief-<id>`, `#admin-…`). Suggested production paths: `/patients/:id`, `/visit/:id`, `/debrief/:patient/:attempt`, `/admin/...` | `DEVELOPERS.md` §4, `docs/codex/ARCHITECTURE.md` §4 | Dev |
| A4 | Is the simulation part of the OnCall front end (same app, same bundle), or a separate app OnCall opens? | Same React app; the simulation's code loads only when a visit opens (`React.lazy`) | `docs/SIMULATION_IN_ONCALL.md` | Dev, with S1 |
| A5 | Simulation styles: keep global CSS behind a scope, or move to CSS Modules like the rest of OnCall? | Global CSS, added to the page only while a visit is open (`src/simulation/Simulation.tsx`) | `docs/SIMULATION_IN_ONCALL.md` §3 | Dev |
| A6 | One set of design tokens for both. The simulation keeps a copy of OnCall's (`src/simulation/oncall.css`), duplicated by hand. | Two copies with the same values | `src/styles/themes.ts`, `docs/codex/design-system/tokens.css` (`npm run tokens:export`) | Dev |
| A7 | Shared pieces written twice: the logo (`components/Logo.tsx`, `simulation/OnCallFrame.tsx`), icons, the professor's portrait and copy (debrief and visit) | Duplicated | Both folders | Dev |
| A8 | Week time zone and week start, for "visits this week" | The browser's | `docs/codex/OPEN_QUESTIONS.md` §2 | Dev |

## 2. The simulation and OnCall together

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| **S1** | **Is the redesigned simulation OnCall's own, or does it replace the CyberPatient simulation that institutions also use?** The older docs say the simulation is shared with the institutional product and must never be forked: OnCall-only things go in an overlay. The simulation prototype (24–26 Nov) redesigns the whole visit in OnCall's design system, with the professor built in. | The OnCall look is the product inside OnCall; "CyberPatient today" is kept only to compare | `docs/current/15_Backend_Integration.md` §4 "Must"; `docs/simulation/AGENTS.md` "The OnCall look"; `docs/current/01_Current_Rules.md` §1, §4 | Samyak, Business, Dev |
| S2 | Which patients open the simulation, and when is a case "ready"? | Every patient opens the simulation, and every one plays Daniel Carter's case (`src/simulation/index.ts`, Samyak 30 Nov), to show the design. The patient page and the visit don't match. Production: each patient opens their own case once it's built; decide what a patient without a built case does | `docs/SIMULATION_IN_ONCALL.md` §1, `docs/simulation/09-content-model.md` | Samyak, Dev, Faculty |
| S3 | How OnCall opens the simulation and hears back: function calls in one app, `postMessage` from an iframe, or server events (`attempt.started/paused/closed/resumed/finished/abandoned`) | Plain callbacks: `onStop`, `onExit`, `onFinish` | `docs/current/15_Backend_Integration.md` §4, `docs/simulation/10-backend-integration.md` | Dev |
| S4 | Pause and resume: does Stop keep the current page's inputs, or only finished pages (D17)? Where is the pause stored (D2)? | Keeps every answer and chart field so far, and the page, in this browser tab | `docs/simulation/10-backend-integration.md` "Saving the visit" | Dev |
| S5 | Closed tab mid-visit: does it count as paused at the last saved point (D18)? | Design assumes yes. The prototype keeps the tab's progress for a reload only. | `docs/current/04_Open_Questions.md` D18 | Dev |
| S6 | One paused patient per learner. Starting another warns, then clears the old pause (D1, D3). Who clears the simulation's saved visit when OnCall clears the pause? | OnCall clears `learner.paused`. The simulation's tab copy is only cleared when a visit finishes or is left. | `docs/current/01_Current_Rules.md` §8 | Dev |
| S7 | How the learner's place in a rotation becomes the simulation's phase: patient 1 → Guided 1, patient 2 → Guided 2, a replay of patient 2 → Guided 2 replay, patients 3–4 → Supervised, 5–6 → Independent, shift patients → ? (D7, D8) | Phase comes from the simulation's prototype bar (default Guided 2) | `docs/simulation/04-professor.md`, `docs/SIMULATION_IN_ONCALL.md` §5 | Dev, Samyak (shifts) |
| S8 | Tries per step: Guided 3, Supervised 2, Independent 1, History taking excluded. Can it be set per phase and per attempt (D8)? Replays? (F4) | As stated; in the browser (`useTries`) | `docs/simulation/03-visit-logic.md` | Dev, Faculty |
| S9 | History mode (AI conversation or choose questions), Your English and the doctor's voice: where the learner picks them and where they're kept. OnCall's voice overlay only asks for the voice today, and that choice isn't passed into the simulation. | The simulation uses AI conversation, its first voice and its own language setting | `docs/simulation/01-what-this-is.md` step 2, `docs/current/01_Current_Rules.md` §5 | Samyak (where), Dev (wiring) |
| S10 | Time spent: active time only (pauses excluded), sent at finish, shown only as "Time spent" on the debrief. Never a timer. | Counted per page in the browser, not sent | `docs/current/15_Backend_Integration.md` §4 | Dev |
| S11 | Shift patients in the simulation: no help, no replays, a care setting instead of the rotation. Which professor behaviour applies? | Not modelled (Daniel is a shift patient in OnCall's data but Guided in the simulation) | `docs/current/01_Current_Rules.md` §9 | Samyak, Dev |
| S12 | Report a problem: Slack channels, the webhook, screenshot storage, who can read reports | Kept in localStorage; a "Reports sent" list in the prototype bar | `docs/simulation/08-report-a-problem.md` | Dev |
| S13 | Can the professor know the moment a mistake happens (D20)? Can he time a sitting, for the one-hour nudge (D21)? Can "Pause visit, finish later" sit in his menu without changing the simulation (D19)? | All in the browser, live | `docs/current/04_Open_Questions.md` D19–D21 | Dev, depends on S1 |

## 3. Scoring and the debrief

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| **C1** | **Where scores come from:** six competencies, 0–100, `null` if the patient doesn't test it, computed on the server from the visit | `visitScore()` (average of the scored pages) becomes the nearest band, then the band's illustrative scores | `docs/SIMULATION_IN_ONCALL.md` §2, `docs/current/15_Backend_Integration.md` §5 | Dev, Faculty |
| C2 | Which competencies each case can actually score (D6) | Band data | `docs/current/04_Open_Questions.md` D6 | Faculty, Dev |
| C3 | Right on the 2nd or 3rd try: full or partial credit (D9, F5) | Open; partial suggested | `docs/current/04_Open_Questions.md` | Faculty |
| C4 | History taking scored by AI from the transcript: Required, Relevant or Irrelevant from the matched case questions, plus communication checks (D10) | Required questions asked | `docs/current/21_EPA_Feedback_and_AI_Scoring_Criteria.md`, `docs/simulation/reference/scoring-references.md` | Dev, Faculty |
| C5 | Documentation: one field list for the chart's empty counts, the gates and scoring. Can OnCall read chart text, and save it repeatedly (DOC7)? | Fixed field list per chart tab (`fieldsFor`) | `docs/current/19_Documentation_and_Learning_Habits_Plan.md`, `docs/simulation/07-patient-chart.md` | Dev, Faculty |
| C6 | The debrief from this visit's answers: Breakdown per item, professor feedback, how to score higher. Generated by AI and kept consistent and grounded in the answer key (D22). | Illustrative per band. Written for 7 patients, a template for the rest. | `skills/` (scoring, debrief, walkthrough), `docs/current/20`–`22`, `docs/current/11_Backend_Handoff.md` §8 | Dev |
| C7 | Answer keys never reach the browser: submit the answer, the server says right or wrong and how many tries are left | `correct`, `required` and `examRequired` ship in the bundle | `docs/simulation/AGENTS.md` "What must move to the server" | Dev (decided: must) |
| C8 | Snapshot the target on each attempt and certificate, so a later change never takes a pass back | In memory | `docs/current/15_Backend_Integration.md` §5 | Dev (decided: must) |
| C9 | The latency budget for an AI-written debrief, and its "being prepared" state (not designed) | Instant | `docs/codex/OPEN_QUESTIONS.md` §2 | Dev, Samyak |

## 4. Content

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| N1 | Your case data is the source of truth. Map OnCall's rotation and patient ids (`daniel-carter`) and the simulation's case (`daniel.ts`) onto your case ids. | `src/data/cases.json` (OnCall) and `src/simulation/daniel.ts` (simulation) are separate design copies | `DEVELOPERS.md` §9, `docs/simulation/09-content-model.md` | Dev |
| N2 | What the case export must add so the simulation can be generated rather than hand-written: exam media per place, each hospital day's pages and keys (up to 10), monitoring values, lab flags, talking frames | Much of Daniel's case was written by hand | `docs/simulation/09-content-model.md`, `docs/simulation/10-backend-integration.md` | Dev, Faculty |
| N3 | The professor's notes and hints per step: authored per case, or generated and checked by a clinician? His voice clips: generated at authoring time? | Fixed text and 130 recorded clips for Daniel (`profBrief.ts`, `profClips.ts`, `public/audio/prof/`) | `docs/simulation/04-professor.md`, `docs/simulation/professor-voice/` | Samyak, Faculty, Dev |
| N4 | The content API behind the Admin: publish, versions, and which content version a learner keeps when content changes mid-rotation | Browser storage (`oncall-admin-v3`), learners see edits straight away | `docs/current/09_Content_Model_and_Authoring.md`, `docs/current/10_Admin_Tool_Brief.md` | Dev |
| N5 | Diagnoses are faculty-only: never in a learner bundle or response | Bundled (it's a design) | `DEVELOPERS.md` §10 | Dev (decided: must) |
| N6 | Rotation files: `content/rotations/*.json` is the import and export format for the Admin | Local files; `npm run rotations:export` | `content/rotations/README.md`, `docs/current/09…` §2a | Dev |
| N7 | Library: tagging 307 articles, broken media, duplicates, what belongs in OnCall | Stand-in shelf | `docs/current/04_Open_Questions.md` (Library), `scripts/build-library.mjs` | Samyak, Faculty |

## 5. AI and voice

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| I1 | AI provider and model, cost per learner, review of generated feedback | None: rules and templates | `docs/current/15_Backend_Integration.md` §8 | Dev, Business |
| I2 | The AI patient: a language model playing the patient from the case file, answering only what the case supports. Keep the classifier (question → case question ids) separate from the reply, and store the transcript. | Key-word match (`aiPatient.ts`) | `docs/simulation/05-history-taking.md` | Dev |
| I3 | Speech to text stays in the browser (CyberPatient's decision: no paid speech service) | Web Speech API | `docs/simulation/05-history-taking.md` | Decided |
| I4 | The patient's and professor's voices: recorded or TTS per patient; lip sync from the audio | Browser speech plus recorded clips; mouth frames timed per letter | `docs/simulation/10-backend-integration.md` | Dev |
| I5 | The charge nurse chat: model, data access, scope enforcement (platform help only, never clinical advice) (D11) | Rule-based replies | `docs/current/11_Backend_Handoff.md` §24 | Dev |
| I6 | History nudges and debrief scoring from the same AI, so they agree | Switched off (`LIVE_TIPS = false`) | `docs/simulation/04-professor.md` | Dev |

## 6. Accounts, plans and payments

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| P1 | Shared sign-in with CyberPatient's existing accounts, roles and institution seats; Apple sign-in; email verification; account deletion | Screens only | `docs/current/15_Backend_Integration.md` §3 | Dev, Business |
| P2 | Stripe: account, real prices per region and tax, proration, refunds. Card up front for the trial (D27, decided), promotion codes link kept (D28, decided). | Example prices (`data/pricing.ts`), drawn checkout | `docs/current/01_Current_Rules.md` §16a–b, `docs/current/15…` §7 | Business, Dev |
| P3 | Enforce the plan on the server (Free gets the Guided patients and the debrief summary), not only by hiding things | Demo bar plan switch | `DEVELOPERS.md` §11 | Dev (decided: must) |
| P4 | Cohorts: rotation subsets, seat billing, invites (A11) | Illustrative | `docs/current/10_Admin_Tool_Brief.md` | Business |

## 7. Shifts, progression, everything else

| ID | Decision | Today in the prototype | Where | Who |
|---|---|---|---|---|
| G1 | Shift size, cadence, generation order; patients seen one at a time, report after all (D15); weak patients back after about 30 days (D23) | Simulated | `docs/current/01_Current_Rules.md` §9 | Samyak, Faculty, Dev |
| G2 | Store every attempt with scores per competency (D5); start, resume and finish times per patient per day (D4) | In memory | `docs/current/15_Backend_Integration.md` §2 | Dev |
| G3 | Certificates: verification page, PDF, LinkedIn link, e-portfolio URL | Illustrative | `docs/current/11_Backend_Handoff.md` §13 | Dev, Samyak |
| G4 | Notifications and emails, analytics | Not designed | `docs/current/11_Backend_Handoff.md` §17, §19 | Samyak, Dev |
| G5 | "Copy for your AI" export allowlist: no names, ids or diagnoses (D24, D26) | Built, off Progress since 18 Nov | `docs/current/11_Backend_Handoff.md` §11 | Samyak |

## 8. Questions for others that block parts of the build

These are not yours to decide, but you'll hit them. Each has a working assumption in its list:
- **Faculty:** F1–F13 (targets, tries, credit for retries, which patients per rotation), DOC1–DOC8 (Documentation
  scoring). See `docs/current/04_Open_Questions.md`.
- **Admin and authoring:** A1–A17. See `docs/current/04_Open_Questions.md` and `docs/current/09_Content_Model_and_Authoring.md` §8.
- **Things found while writing the Codex package:** OQ-01 to OQ-17, with working assumptions. See
  `docs/codex/OPEN_QUESTIONS.md` §1–2.
- **The simulation's help:** Q-H1 to Q-H3 (the professor's pronoun, whether medical help lowers the score, what to
  show after a miss). See `docs/current/04_Open_Questions.md` and `docs/current/16_Professor_In_Simulation_Plan.md` §9e.

## 9. Already decided: don't reopen without Samyak

From `docs/current/01_Current_Rules.md`, the rules most often broken while porting:
- Never show a diagnosis outside the debrief. Shifts never show the rotation or body system.
- 6 competencies by name, scored 0–100, always with words, never colour alone.
- Visits are the only weekly measure; never mention time to learners; no timers, anywhere in the visit either.
- Rotations: 1 Baseline · 1 Guided · 2 Supervised · 2 Independent (3 Dec; Baseline: interface help only, no medical
  help, one try at each answer). Tries: Baseline 1 · Guided 3 · Supervised 2 · Independent 1 (Samyak confirmed
  3 Dec); a wrong last try says so and moves on. The best attempt counts. The certificate (every skill at the
  rotation's target, default 80) is the gate to shifts. There is no sign-off patient.
- One paused patient per learner.
- The debrief is the **Focused** version only (1 Dec). Current and Coached are not to be built.
- The charge nurse is outside the simulation; the professor is inside it and on the debrief.
- The simulation is forward only: no going back to a page, no side menu inside a visit, the stepper never shows
  what's ahead, and "Pause visit, finish later" is the one way out.
- One app colour (the logo navy, `#113358`) everywhere, the visit included for now. Status colours stay. No emoji,
  confetti or sparkle "AI" icons.
- Learner copy says "rotation" and "patient", never "department" or "case".
- WCAG 2.1 AA, desktop first (1280), and every screen works at 390.

## 10. Prototype-only: delete before production

**OnCall** (`docs/current/11_Backend_Handoff.md` §20):
- all of `src/dev/`
- the placeholder visit's "How did it go?" picker (`src/screens/Visit.tsx`)
- the Admin's demo role switch and "Prototype: start again"
- the Admin overlay in `src/data/catalog.ts` (`fromAdmin`, `ADMIN_*`)
- `demoLearnerFromAdmin()` in `src/main.tsx`
- `scripts/admin-sync-plugin.mjs`

**The simulation** (`docs/simulation/11-prototype-only.md`):
- the prototype bar
- the "CyberPatient today" look (`look === 'cp'`, `ChartCP`, `Frame`)
- the rotation-colour look
- Eric Thompson, the patient switch, `rpoSample` and the made-up monitoring values
- the Reports sent list
- the sessionStorage visit (`sim-answers`, `sim-chart`, `sim-step`)
- `visitScore.ts`
- `Feedback.tsx`
- `src/simulation/device.tsx`
- `src/simulation/bodyExam.tsx` (not imported)

**Both:** `npm run build:single` and `npm run build:debrief` (publishing as a Claude artifact).
