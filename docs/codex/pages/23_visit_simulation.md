# Visit (the simulation) and the professor overlay

> **Update, 30 Nov 2026:** the simulation has since been redesigned and built (`src/simulation/`), with the professor inside it. This page describes the earlier stand-in and is out of date wherever it says the simulation is not redesigned or the professor is not designed. The stand-in in §B still opens for every patient except Daniel Carter. What exists now: `docs/SIMULATION_IN_ONCALL.md` and `docs/simulation/`. Open questions about it: `docs/DEVELOPER_DECISIONS.md` §2 (S1 first).

Prototype: `src/screens/Visit.tsx` (stand-in only), `data/bands.ts` (score bands). Jump states **SM1, SM8, SM9**. Route `#visit-<patientId>` (production `/visit/:patientId`). Architecture: ARCHITECTURE §8; API §4.

## A. What is real and what is not
| Part | Status |
|---|---|
| The simulation (talk, examine, order, decide, treat, chart) | **Existing CyberPatient product. Not redesigned. Not built by OnCall.** Shared with the institutional product; OnCall never forks it. |
| Professor overlay on top of the simulation | **[AGREED rules, NOT DESIGNED]** — see §C. |
| `Visit.tsx` screen | **[MOCK, delete]** stand-in so the prototype can finish/pause a visit. |

## B. The stand-in (prototype only)
Bare full screen. Loading: the OnCall logo heartbeat stroke traces for 1.8 s. Then h1 "The simulation runs here", the patient, a **"How did it go?"** picker of score bands — excellent (modelled on a 100 report) · strong (90) · average (76.4) · weak (57.6) — then **Finish the visit** (→ `finish(id, band)` → Debrief) and **Stop for today** (→ `pause(id, where)` → Home with the patient paused), and **Back to patient page**. Resume shows the catch-up placeholder (SM8); SM9 = closed the tab mid-patient.

## C. Professor overlay rules (to implement when designed) [AGREED, 01 §4]
- Always visible in a corner; click her for a menu; **"Stop for today" is the first item**. No change to the simulation's interface.
- Never upset; no sad/annoyed faces; never more serious with each miss. Five static faces: Attentive · Nudge · Pleased · Warm · Curious.
- Tries per step: Guided 3 · Supervised 2 · Independent 1 (History taking excluded). Lines:
  - Wrong, tries left: "Not quite. Have another look." (Nudge; Guided may add a one-line hint). Guided can hear it twice, Supervised once, Independent never.
  - Right after a retry: "That's it. Good recovery." (Pleased).
  - Out of tries: "Let's carry on with the correct step. We'll go through this one in the debrief." (Nudge).
  - Right first time: silent (Attentive).
  - Section with no mistakes: "Clean section." (Pleased; proposed P1).
  - After about an hour in one sitting (once): suggests a break (Warm).
  - On stop: "What's your leading thought so far?" + reminder to save the patient chart (Curious) → stored as `pause.thought`.
  - First patient only: "You can stop any time. Just click me." (Warm).
- One bubble at a time; a new line replaces the last.
- Open: speak on every wrong attempt or once settled (working assumption: every attempt; D20, D9/F5).
- Help levels per phase: R-ROT-6. Catch-up before resuming: planned.

## D. Launch and events
`POST /api/attempts` → launch token → open the simulation (iframe/route/new tab — **NEEDS CLARIFICATION**) → events `attempt.started|paused|closed|resumed|finished|abandoned` (API §4). On `finished`, OnCall scores, stores the attempt, runs progression and opens the Debrief. No timers shown at any point.

## E. NEEDS CLARIFICATION
D2, D17–D21 (event transport, live mistake events, sitting time), D18 (closed tab), D7/D8 (help level and tries implementation), professor overlay design and character names.
