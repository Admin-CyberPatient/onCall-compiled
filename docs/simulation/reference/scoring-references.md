# Scoring references the simulation cites

> Copied from the OnCall design workspace (`docs/simulation/current/19_… and 21_…`) on 26 Nov 2026. It is the design history, kept for context: where it disagrees with the code or with the numbered docs in this folder, the code and those docs win. Paths like `simulation/src/…` are this repo's `src/simulation/…`; `app-v2/` is the separate OnCall web app prototype, not in this repo.

The chart's fields and the professor's notes point at these sections (19 §2, §4, §5 and 21 §4, §5). The scoring itself (the debrief) is out of this repo's scope.

# From 19_Documentation_and_Learning_Habits_Plan.md

## 2. Documentation criteria (the scoring source)

### Score: 100 = What it covers 60 + How it reads 30 + Accuracy 10
Same shape as History taking (Samyak, 16 Nov: "10 items inside 60/30/10"). Learners never see the checklist; it only makes the score and the professor's feedback.

**What it covers (60): the 10 items, 6 points each.** Each item is Met (6), Partly (3) or Missing (0), judged against the case key.

| # | Item | Chart field(s) | Met means |
|---|---|---|---|
| 1 | Chief complaint + HPI | History: Chief complaint, Summary | The complaint with its duration, and the case's required HPI features (from the case's Required history questions) |
| 2 | Background **relevant to the chief complaint** | History: Summary | The past history, meds, allergies, family and social points that bear on this complaint. Unrelated background earns nothing. |
| 3 | Hypotheses | History: Hypothesis 1–3 | Plausible causes that follow from the history so far |
| 4 | Exam findings, how they relate to the HPI, and the emergent care reason | Physical exam: Summary + Emergent care Rationale | Key findings interpreted (not the vitals copied out), tied back to the history, plus why emergent care was or wasn't needed |
| 5 | Differential (provisional) rationale | Provisional diagnosis: Rationale | A reason for or against each diagnosis on the list |
| 6 | Labs and imaging: why they support or reject the hypotheses | Lab tests: Supports / Rejects + Rationale | Key abnormal results named and linked to the hypotheses they support or reject |
| 7 | Working diagnosis rationale | Final diagnosis: Rationale | Why this diagnosis over the alternatives, from this patient's findings |
| 8 | Management rationale | Management decisions: Rationale | Why this plan and where the patient goes (surgery, admit, office) |
| 9 | Treatment rationale + a SOAP note for every post-op (POD) day | Decisions: Rationale · Progress notes (S/O/A/P per POD day) · Send Home: Rationale | Why these orders, fluids and meds; each POD day has S, O, A and P consistent with that day. Outpatient case: the rationale only. |
| 10 | Discharge summary | Discharge notes | Diagnosis, course, meds, follow-up, and when to come back |

Samyak's list (13 Nov) had emergent care as its own item (11 items); it is merged into item 4 to make 10 (Claude's proposal, DOC1: confirm).

**How it reads (30): the 9 PDQI-9 checks** (Physician Documentation Quality Instrument; Stetson et al.): up to date, accurate, thorough, useful, organised, comprehensible, succinct, synthesised, internally consistent. 30 × met ÷ 9, as already built.

**Accuracy (10):** minus 2 for each thing written that wasn't done or contradicts the record (a finding never examined, a test never ordered), floor 0. As already built ("written, not done"). **An empty chart scores 0 in all three parts (Samyak, 17 Nov: "if they had nothing in the chart we should score them as 0"):** nothing written can't read well or be accurate.

**Key elements (16 Nov):** `21_EPA_Feedback_and_AI_Scoring_Criteria.md` §6 defines Met / Partly / Missing by key elements (2 to 5 per item, taken from the case's gold standard, §7). Built in the prototype for Donna Williams (`data/documentation.ts`).

### Rules for every item
- **Grade the writing, not the decisions.** A wrong choice explained honestly from this patient's findings can be Met. Decision making, Management and Treatment already score the choice itself.
- **A rationale is Met only if it points to a finding from this patient** ("WBC 18.7 and fever, so infection is likely"). Circular or generic reasons ("because it's indicated", "standard of care") are Missing.
- **Partly:** a reason that is real but generic, or some choices in the field explained and others not.
- **Empty field:** Missing, shown in words as "Not written".
- **Made-up content** loses points in Accuracy only (not twice), but an item can't be Met on the strength of it.
- **Length earns nothing.** Any order, layout or headings are accepted, apart from the SOAP structure the simulation's progress note already has.
- Every item and check names the chart field(s) it rests on, so the Breakdown can show it and the professor can link to it.
- The AI writes the professor's words only after the checks, from them (same as History taking).

### Where the score lives
- The simulation's data is never written to. OnCall reads the chart text the feedback already returns, scores it, and stores the score on its own side.
- Old cases, and attempts before launch: Documentation shows "not scored" (not 0).
- OnCall's overall is its own, labelled differently from the simulation's Knowledge Score (which never includes Documentation).
- Best attempt counts, like every other skill (assumed; Q3).

## 4. Chart changes inside the real simulation (frontend only, for OnCall and institutions; for the dev team, not the prototype unless Samyak asks)
1. The chart opens the current step's tab and puts the cursor in its Rationale box when the step is submitted.
2. Autosave through the existing Save Chart endpoint a few seconds after typing stops and on tab change. The professor's "save the chart" reminder at Stop becomes "Your chart is saved."
3. At the end of each section (the existing "You won't be able to return to this section" confirmation): "2 chart boxes are empty here · Chart now / Continue anyway". Never blocks.
4. Sentence starters as greyed-out placeholders: "I chose ___ because this patient ___". Never saved.
5. Carry-over between attempts of the same patient (proposed; Q3): chief complaint, history summary and discharge summary copy in from the last attempt; **every rationale box starts empty**, with a read-only "Your last reasoning" link. Each attempt keeps its own copy.
6. Dictation: no build for now. One tip line: "Press Win+H (Windows) or Fn twice (Mac) to dictate." If built later: verbatim into the box, learner edits, no AI clean-up.

Not doing: hiding fields, merging boxes (changes stored data), minimum word counts, hard locks, AI rewriting the learner's text. Hypothesis boxes stay and are scored (item 3).

## 5. Getting the chart filled without nagging
1. The right box is already open with the cursor in it.
2. One check per section, never a block.
3. The professor says one line if a section ends uncharted ("Your chart's empty for this section"), then stays quiet.
4. The score does the enforcing: "Not written" items in the debrief. Junk text earns nothing.
Fallback if learners write filler in more than a third of rationales: ask "why" at 3 random steps per patient.

# From 21_EPA_Feedback_and_AI_Scoring_Criteria.md

## 4. Crosswalk: what he can see, by step

| Step | AAMC / AFMC | Developing (he raises it) | Expected (he can praise it) | Evidence |
|---|---|---|---|---|
| History taking | 1 / 1 | Too much or too little asked; fixed order whatever the answers; ignores a cue | Organised, prioritised, follows the hypotheses, responds to cues | Conversation |
| Physical exam | 1 / 1 | Key exam missing; head-to-toe or unrelated exams | Targeted to the complaint; findings interpreted | Selections, exam Summary |
| Emergent care | 10 / 8 | Urgency not recognised, or called without a reason | Recognised from vitals and findings, reason stated | Choice, rationale |
| Differential, working diagnosis | 2 / 2 | Too narrow, too broad, a common cause missing; not updated after results; not justified | Right breadth, updated, justified from findings | Selections, rationales |
| Lab tests and imaging | 3 / 3 + 4 | Unneeded tests; key test missing; result read wrongly | Tests that change the plan; results linked to hypotheses | Selections, Supports / Rejects, rationale |
| Orders, medications, management | 4 / 5 | Incomplete or excessive orders; dose or frequency off; no reason given | Complete, prioritised, safe, reason stated | Selections, rationales |
| Send home, follow-up | – / 12 | Follow-up or return advice missing | Clear follow-up and when to come back | Selections, discharge summary |
| Documentation | 5 / 6 | Unneeded detail; no reasoning; results copied, not interpreted | Concise, accurate, reasoning shown | Chart |

**Needs correction (always raised):** a wrong dose or a missed need for emergent care (both already in the answer key), anything written in the chart that wasn't done, and disrespect towards the patient in the conversation.

## 5. History taking: scoring rule (AI, from the recorded conversation)
No new gold standard: it uses the case's existing question key (Required · Relevant · Not needed, with the patient's answers). The shape stays 60 / 30 / 10, now organised by the three history functions of AAMC EPA 1.

**Function 1: a complete and accurate history, in an organised way → What you found out (60).** Unchanged: the case's required items grouped in the order of a standard history (Bates); 50 × found out ÷ required + 10 × parts covered completely ÷ parts. Asked but not answered doesn't count.

**Functions 2 and 3 → How you asked (30): yes / no checks, 30 × met ÷ applicable.** Proposed list, to reconcile with the 13 already built.

| # | Check | EPA 1 function | Instrument |
|---|---|---|---|
| 1 | Introduces self and role | 2 Patient-centred interview | Calgary–Cambridge, Kalamazoo |
| 2 | Opens with an open question and lets the patient finish | 2 | same |
| 3 | Moves from open to closed questions | 2 | same |
| 4 | One question at a time | 2 | same |
| 5 | Plain words, or explains a term | 2 | same |
| 6 | No leading questions | 2 | same |
| 7 | Acknowledges an emotion or worry the patient voices | 2 | same |
| 8 | Asks what the patient thinks or fears is going on | 2 | same |
| 9 | Says when the topic changes | 2 | same |
| 10 | Sums up and checks it back | 2 | same |
| 11 | Closes: anything else, what happens next | 2 | same |
| 12 | **New:** follows up a positive answer before moving on | 3 Clinical reasoning | AAMC EPA 1 |
| 13 | **New:** related questions kept together | 1 Organised | AAMC EPA 1 |
| 14 | **New:** asks about a serious cause that needs ruling out | 3 | AAMC EPA 1, AFMC EPA 1 |

A check that can't apply (the patient voiced no emotion) leaves the count.

**Function 3: focused information → Staying focused (10).** Minus one per question not needed or repeated, floor 0. Unchanged.

Dropped from the first version because they need new authoring per case: critical items counting double, pertinent negatives as their own part.
