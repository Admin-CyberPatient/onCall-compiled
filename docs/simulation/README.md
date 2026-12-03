# OnCall simulation: design prototype

The redesigned CyberPatient simulation for **OnCall** (CyberPatient's learner product), as a working front-end
prototype. A learner meets a patient, takes the history (talking to an AI patient or picking questions), examines the
patient, orders tests, makes decisions, looks after the patient over a hospital stay of several days, and sends them
home, while filling in a patient chart. Professor Bailey guides them inside the visit.

**This is a design prototype, not production code.** It has no backend: it runs entirely in the browser, with one
patient's content bundled in, a made-up answer key and fake AI. It exists so the developers can see exactly how the
simulation should look and behave, and rebuild it on CyberPatient's real platform and backend.

## For the developers

Start with [`AGENTS.md`](AGENTS.md) (written for Codex, useful for anyone), then the docs in order:

| Doc | What it covers |
|---|---|
| [01 · What this is](01-what-this-is.md) | The product, the words we use, a visit from start to finish |
| [02 · Architecture](02-architecture.md) | Files, state, routing, storage, styles, assets, build |
| [03 · Visit logic](03-visit-logic.md) | Step kinds, answers, moving on, the tries rule, chart reminders, hospital days, Repeat, monitoring |
| [04 · The professor](04-professor.md) | Phases, his four kinds of help, tours, briefings, his voice |
| [05 · History taking](05-history-taking.md) | AI conversation (talk or type), choose questions, Inquiry, the talking patient |
| [06 · Physical exam](06-physical-exam.md) | Tools, views, places to examine, vital signs, framing |
| [07 · The patient chart](07-patient-chart.md) | Fields, empty-field counts, Find empty fields, the progress note |
| [08 · Report a problem](08-report-a-problem.md) | Flags, reasons, context sent, screenshots, speech to text |
| [09 · Content model](09-content-model.md) | The case data shape, what is real and what is made up |
| [10 · Backend integration](10-backend-integration.md) | **Everything faked here and what it must become**: data, APIs, events |
| [11 · Prototype only](11-prototype-only.md) | What not to port |
| [12 · Briefings](12-briefings.md) | **The professor's briefings: which plays on which page, first rotation vs later, help-or-confident, pointer lines, saved places** |

Background, kept for context: `docs/simulation/history/` (every design decision with its reason, the current rules, the raw
handoff notes), `docs/simulation/reference/` (the professor plan, the baseline brief, the design critique, the scoring sections
the simulation cites) and `docs/simulation/professor-voice/` (the professor's recorded lines).

## Run it

The simulation is part of the OnCall prototype now (30 Nov 2026). From the repository root:

```bash
npm install
npm run dev          # http://localhost:5200, then open any patient page and press Start (every patient plays Daniel Carter's case)
npx tsc -b           # type-check
npm run build        # production build into dist/
```

Daniel's visit also opens straight from the address: `#visit-daniel-carter/history`, `#visit-daniel-carter/exam`…
How it is wired into OnCall (routing, pause, finish, styles, prototype controls): [`../SIMULATION_IN_ONCALL.md`](../SIMULATION_IN_ONCALL.md).

Node 18 or newer. Use Chrome or Edge to try talking to the patient (the prototype uses the browser's own speech
recognition).

The dark bar at the bottom left is the **prototype bar** (not part of the product): jump to any page, switch patient
(Daniel Carter or Eric Thompson), history mode, the learner's phase, the look, the screen size, and see reports sent.
The gear icon brings it back if it's hidden. In the combined prototype, "Patient page (leave the visit)" in its jump
list goes back to OnCall, and "Feedback page" shows the simulation's own placeholder feedback (prototype only).

## Status

Prototype version v127 (26 Nov 2026). Designed by Samyak (UI/UX, CyberPatient) with Claude. Published privately as a
Claude artifact for review. Questions about intent: ask Samyak; the reason behind almost every decision is in
`docs/simulation/history/decision-log.md`.
