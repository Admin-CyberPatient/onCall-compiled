# Debrief (professor's feedback and Breakdown)

Prototype: `src/screens/Debrief.tsx` (frame, header, version switch), `components/DebriefD.tsx` (**current version, Direction D — build this**), `components/DebriefE.tsx` (Simple version, E), `screens/DebriefNext.tsx` (up next), `components/Breakdown.tsx`, `HistoryReview.tsx`, `ScorePlan.tsx`, `AskProfessor.tsx`, `NewBest.tsx`, `PatientChart.tsx`, `HowMade.tsx`; data `data/professor.ts`, `breakdowns.ts`, `bands.ts`, `bandNotes.ts`, `historyReview.ts`, `documentation.ts`, `patientChart.ts`. Scoring and feedback criteria: `docs/current/19_…`, `21_EPA_Feedback_and_AI_Scoring_Criteria.md`. Jump states **DB1–DB19**. Route `#debrief-<patientId>` (`dbVisit` = attempt index; production `/debrief/:patientId/:attemptId`). Rules: PRODUCT_REQUIREMENTS §4.12.

## A. Page information
| | |
|---|---|
| Purpose | After every finished visit: the professor's feedback (whole visit and per skill), the item-by-item Breakdown, the patient chart, and what to do next. **The only place a diagnosis may appear.** |
| Roles | The learner who did the visit. Free: per-skill professor feedback locked; Breakdown free. |
| Entry | Automatically after `attempt.finished`; Patient page visits list; Progress visit history; nurse "Ask your professor"; Shifts seen cards "Debrief". |
| Exits | Up next (patient page / Resume / Open rotation / next shift patient / Back to shifts), See again patients, Milestone overlay (on top), Plans (Unlock with Premium → `upgrade:professor`), Patient page ("Open {name}"). |

## B. Layout
Frame, rotation colour (shift debrief: navy/perform). Breadcrumb ends "Debrief"; h1 = patient name only.
1. **Patient header**: portrait, name, "{rotation} · {phase}" (or the shift setting); right side facts: **Overall score** (info: "Your overall score for this visit: the average of the competencies it tested. Your best visit with each patient is the one that counts."), **Completed** (date), **Time spent** (e.g. 00:42:18) [MOCK value].
2. **Older visit line** when viewing an earlier attempt: "Visit {i} of {n}" + **See your latest visit**.
3. **New best / best stays** (`NewBest`, replays only): new best shows the score change per skill vs the previous best; otherwise says the best (with its score) stays.
4. **Score strip**: six skill tiles (name, score %, at-target check, "Not tested" when null) + **Whole visit** tile; selecting a tile sets `dbSkill` (`all|hx|ex|dm|mg|tx|doc`). Documentation tile marked **New** where a note was written.
5. Two panes — desktop side by side, phone as tabs "**Professor's feedback**" | "**Breakdown**":
   - **Professor's feedback** (left).
   - **Breakdown** (right).
6. **Weekly line**: "That's {v} of {goal} visits this week." (+ " Goal met.").
7. **Up next** (`DebriefNext`) and a sticky **UpNextBar** on scroll.
8. **How this feedback was made** (`HowMade`) — the one place that names the AAMC/AFMC Entrustable Professional Activities.
Empty: "No visits yet, so there's no debrief." + link to the patient.

## C. Professor's feedback pane
### C1. Whole visit (`dbSkill = all`)
- "Your professor" with portrait (professor face), "Your professor's read": a short preceptor-style summary of the visit (21 §3: what they did, the moment that mattered, why it matters, what to do next time; no checklist talk).
- **Whole visit table**: Skill · Score · one-line takeaway per skill, each with "Show in breakdown".
- **How one gap carried through the visit**: the professor's chain linking one early gap to later points ("Point n").
- **For your next patient**: 1–3 concrete actions.
- Free: the whole-visit read is open.
### C2. One skill (`dbSkill = hx|ex|dm|mg|tx|doc`)
- Skill head: name, score vs target, professor's per-skill feedback: **Why it matters.** · **What I'd do.** · "Model answer" where relevant; "Where your points went"; links "Point n: show it in your professor's feedback" ↔ "Show in breakdown".
- **History taking**: "Your conversation" (the recorded turns, with question numbers), "What you didn't find out", "You could have asked", "The questions this point is about"; "Questions n to m" links; tags "Not asked" / "You didn't ask about this". Score parts 60/30/10 (R-COMP-4).
- **Documentation** (New): "You wrote" per chart field; "Not written."; "Written, not done." deductions; **How it reads** (PDQI-9) "Reads well: …" / "Not yet: …". Score parts 60/30/10 (R-COMP-5).
- "Not tested with this patient." when the skill is null.
- **Ask your professor about this** (`AskProfessor`) under any mistake → short answer (AI planned); **Listen** to hear the professor (`HearProfessor`, voice).
- **How to score higher** (`ScorePlan`): opens the lowest skill; others one line.
- **Free:** per-skill feedback replaced by a Locked card: "**Hear what your professor has to say about each skill**" — "The moment that mattered, why it matters, and what to do next time, for every skill. Your breakdown stays free." **Unlock with Premium** → `upgrade:professor`. Tag "Premium".

## D. Breakdown pane (`Breakdown`)
- Per competency: record accordions of items: "Your selections" vs "Correct answers", status per item: Correct · Incorrect · Not asked · No clear answer · **Unsafe to miss** (safety red) · Written, not done; "All correct" / "None here" / "Nothing here" empties.
- Filter segmented: **All** · **Correct ({n})** · **To fix ({n})**; **Open all** / **Close all**; summary "N to fix · N unsafe".
- History group shows "Your conversation"; "Back to your professor's feedback" / "Back to your breakdown" / "Back to your conversation" cross-links.
- **View patient chart** → `dbChart` modal (`PatientChart`): the chart as the learner filled it in during this visit (sections and fields; empty fields stay empty; non-connected patients show a marked sample).
- Status words always accompany colour.

## E. Up next (`DebriefNext`)
Rotation patient — one card, three parts: (1) "Your patients in {rotation}" with "N of 6 patients done" and the six faces grouped Guided · Supervised · Independent (done tick / next ring / locked lock; names and scores in tooltip and sr); (2) big **Up next**: face, "Up next · {phase}", name, complaint, **Meet {name}** (or **Resume** "Paused at {where}", or **Open {rotation}**); (3) "**See {name} again**" suggestions: "Want a higher score? Your best attempt is the one that counts." Also "Back to {rotation}" and "See where you are and who to revisit."
Shift patient — "Next on your shift · {n} waiting" with the next shift card (**See {name}**), or "Shift done" / "Everyone has been seen" — "All {n} seen. Each has a debrief on Shifts." **Back to shifts** — "Past shifts and their debriefs are kept there."
The UpNextBar (`aria-label="Up next"`) appears when the Up next card is off screen; "More options, further down this page" scrolls to it.

## F. Milestones
If `view.milestone` is set by `finish`, the milestone overlay opens over the debrief (see `25_milestones.md`).

## G. Interactions
| Trigger | Behaviour | Data / Backend | Next |
|---|---|---|---|
| Skill tile | show that skill | `dbSkill` | – |
| Show in breakdown / Point n | scroll + highlight linked item, open accordion | – | – |
| Filter / Open all / Close all | filter items | – | – |
| View patient chart | open chart modal | `dbChart` | – |
| Ask your professor | answer | `POST /api/attempts/:id/ask-professor` | – |
| Unlock with Premium | upgrade modal | – | Checkout |
| See your latest visit | `dbVisit = null` | – | – |
| Meet / Resume / See again | `start` or go patient | `POST /api/attempts` | Visit / Patient |
| Back to shifts | – | – | Shifts |

## H. States
DB1 whole visit · DB2 one skill · DB3 replay new best · DB12 best stays · DB13 latest of ten · DB14 earlier visit (3 of 10) · DB4 weekly goal met · DB5 last of a phase · DB6 sixth patient · DB7 shift debrief · DB8 last shift patient · DB10 Free, one skill · DB11 chart open · DB15–DB19 Donna Williams (real answer key: whole visit, history taking real run, treatment, documentation new, treatment Free).
Score bands in the prototype come from the stand-in picker (excellent/strong/average/weak), modelled on four real CyberPatient reports; production uses the real record.

## I. NEEDS CLARIFICATION
Time spent source (active seconds) · AI feedback generation and review · which patients have a connected answer key (only Adha Hunt and Donna Williams today).
