# Patient page

Prototype: `src/screens/PatientPage.tsx`, `screens/patient.module.css`, `components/Radar.tsx`. Jump states **PP1–PP16**. Route `#patient-<patientId>` (production `/patients/:patientId`). Rules: PRODUCT_REQUIREMENTS §4.4–4.6.

## A. Page information
| | |
|---|---|
| Purpose | Everything before (and between) visits with one patient: handover on arrival, what kind of visit it is, past visits and their debriefs, and **one main action** in a sticky bottom bar. |
| Roles | All learners; content gated by status (premium/locked). |
| Entry | Home top card, Rotations tiles, Shifts cards, competency panel "Visit patient", nurse patient cards, Progress visit history, Debrief "Open {name}", Checkout "Meet {name}". |
| Exits | Visit (Meet / Resume / See again), Debrief (row "Debrief"), Plans / upgrade, back crumb ("Back to {rotation}" / previous page), Start over modal, paused-warning, voice modal. |

## B. Layout
Frame; rotation colour for rotation patients, navy/perform for shift patients. Breadcrumbs (rotation → patient, or Shifts → patient); visible h1 is hidden for screen readers only (`titleHidden`: "{name}, {age}") — the head card shows the face.
Order: **Head card** → (Premium card | Locked card | Visit-kind card) → **Visits card** (after ≥1 visit) or **After your visit** empty card → reading ("Optional reading · no spoilers") → **sticky CTA bar**.
CTA bar: pinned to the bottom of the viewport (above the phone tab bar), full width of the content column; left: title + meta line; right: optional **Start over** (secondary lg, restart icon) and the main button (lg).

## C. Sections
### C1. Head card (`aria-label="On arrival"`, `data-tour="ppheader"`)
Portrait (large), where the patient belongs above the name (rotation · phase · "Patient n of 6", or "Shift patient" + setting), name + age + sex, **Presentation** (rotation patients) or **Setting** (shift patients), the complaint in quotes (patient's own words), the nurse's handover (also in the nurse line). Tag **Paused** when paused. Never a diagnosis.
### C2. Premium card (status `premium`, `aria-label="Premium"`)
h3 "{phase} patients are part of Premium"; benefit line; **Compare plans** (→ Plans) and the main bar opens `upgrade:supervised`.
### C3. Locked card (status `locked`)
h3 "Opens after both Guided patients" / "Opens after both Supervised patients"; no start action.
### C4. Visit-kind card (`data-tour="ppstart"`, before a first visit, and as the rules reminder) (reworded 24 Nov)
h3 = "{phase} visit" or "Shift visit". Under it, a list (`ul.rules`) of plain statements, each an icon in a small disc (check, close or restart; muted when the thing is off), a bold statement and one line that explains it. Written for someone who has never opened a visit: no "technical help", "medical help", "screen", "step" or "tries" on its own. Three across on desktop, stacked on a phone.
| Kind | Statement 1 | Statement 2 | Statement 3 |
|---|---|---|---|
| Guided 1 | **Your professor shows you where to go next** · "From the history to the exam, tests, treatment and your note." | **No hints about what to ask, examine or prescribe** · "This first patient is your baseline, so your professor wants to see what you already know." | **Three tries when you get something wrong** · "After the third, your professor shows you the correct answer and you carry on." |
| Guided 2 | same as Guided 1 | **Hints about what to ask, examine or prescribe** · "Your professor steps in when you need one." | Three tries (as above) |
| Supervised | same as Guided 1 | **No hints about what to ask, examine or prescribe** · "From here the decisions are yours." | **Two tries when you get something wrong** · "After the second, your professor shows you the correct answer and you carry on." |
| Independent | **No help from your professor** · "You find your own way and make every decision." | **One try at each answer** · "Your first answer is the one that counts." | – |
| Shift | **No help from your professor** (as above) | **One try at each answer** (as above) | **No replays** · "Shift patients are seen once." |
These are learner words for R-ROT-6 and R-ROT-7: "shows you where to go next" is the technical help, "hints" is the medical help. "Your professor shows you the correct answer and you carry on" is the prototype's assumption of what happens after the last try; confirm against the simulation (11_Backend_Handoff).
### C5. Visits card (`data-tour="ppvisits"`, ≥1 attempt)
h3 "Your visit" / "Your visits".
- **Radar** of the best attempt (target ring `targetFor`).
- **Best score**: big "{best}%" with info "Your highest overall score with this patient. A lower score on a replay never pulls it down…"; label "Your best"/"Your score"; bar with target mark; `At or above the {target}% target` when met.
- **Work on next**: the lowest skill of the best attempt, "{skill} {score}%".
- **Trend chart** (≥2 visits): overall per visit, oldest first, target line; "Tap a point to find that visit"; sr "Overall score on each visit, oldest first: …%. Target 80%."
- **Visits list**: 5 per page, newest first; each row "Visit {i}" (or "First visit"), date, overall, delta vs previous ("{n} up/down on the visit before" / "same as the visit before"), **Debrief** (sm secondary; `aria-label` "Debrief, visit {i}") → `debrief-<id>` with `dbVisit = i`. Pager **Newer** / **Older** (`ppVisitPage`); selecting a point highlights the row (`ppVisitSel`).
### C6. Empty "After your visit" card (no attempts)
Explains the debrief and map appear after the first visit.
### C7. Optional reading (Guided only, "no spoilers")
Reading by presentation or skill, never diagnosis.
### C8. Sticky CTA bar — the main action (first match)
| Condition | Title | Meta | Button |
|---|---|---|---|
| paused | "Paused at {where}" | closed tab: "You closed the page mid-visit, so your place is saved at the last step." else "Your professor will catch you up before you go back in." | **Resume** (learn); + **Start over** if Guided/Supervised |
| seen, rotation patient | "Practise again" | "Your professor shows you where to go next, with no hints. Only your best score counts." | **See {name} again** |
| new, rotation | "First visit" | "{phase} · Patient {n} of 6" | **Meet {name}** |
| new, shift | "Shift patient" | "Counts toward this week's goal" | **See {name}** (perform) |
| seen shift / locked | no main action (shift: seen once) | | |
| premium | | | opens `upgrade:supervised` |
Not found: "We couldn't find that patient." + **Go Home**.

## D. Interactions
| Trigger | Preconditions | Behaviour | Backend | Next |
|---|---|---|---|---|
| Main button (first ever start) | voice not chosen | open `voice:<id>` | – | voice modal → Visit |
| Main button | another patient paused | `paused-warning:<id>` | – | modal |
| Main button | premium | `upgrade:supervised` | – | modal |
| Main button | otherwise | `start(id)` | `POST /api/attempts` | Visit (`catchup` when resuming) |
| Start over | paused, Guided/Supervised | `startover:<id>` modal | `/start-over` | Visit |
| Debrief (row) | – | open that attempt's debrief | `GET /api/attempts/:id/debrief` | Debrief |
| Newer/Older | >5 visits | page | – | – |
| Compare plans | premium card | – | – | Plans |

## E. States
PP1 first patient not met · PP2 Guided not met · PP3 Supervised/Independent not met · PP4 paused · PP5 seen · PP15 seen ten times · PP16 older visit picked · PP6 start over confirmation · PP7 another patient paused · PP8 later-phase locked · PP9 shift patient not seen · PP10 shift seen · PP13 Free, premium patient · PP14 first patient: choose voice.
