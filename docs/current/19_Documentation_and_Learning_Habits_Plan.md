---
title: Documentation criteria, patient chart changes, and learning habits
date: 2026-11-16
status: Agreed with Samyak (13 and 16 Nov). The Documentation criteria in §2 are the source for scoring Documentation and for the professor's Documentation feedback. If 01_Current_Rules.md disagrees on Documentation scoring, this file wins until 01 is updated from it. Facts about the live chart are in 18_Patient_Chart_and_Feedback_Audit.md. The build prompt is 20_Prompt_Documentation_Debrief_Feedback.md.
---

# Documentation, the patient chart, and learning habits

## 0. Why
- Documentation is a competency (the sixth since 16 Nov, replacing Discharge and follow-up): "good charting is essential for a medical professional".
- OnCall teaches **how to learn**, not only medicine: habit, consistency, practice again and again. Every learner action should carry a reason ("always have a rationale for why you did what you did"). Rationales stay even though real doctors don't write them every time: this is an education platform.
- Not tied to any one country's documentation standard (learners are in Canada, the Middle East and elsewhere). Grade content, never format or section order.

## 1. Constraints (Samyak, 13 Nov)
- The real simulation is CyberPatient's, shared with institutions. We may redesign parts of it, **frontend only**. No backend changes: institutions must still read old feedback for old cases.
- **No OnCall-only features inside the simulation.** Any change there ships to institutions too, so it must be good for both. (Open: does this also cover OnCall's own layer? Q4.)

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

## 3. The professor's Documentation feedback
Uses the one format for every skill (01 §12, 16 Nov): **His read · What you did well (0–2) · What I'd change (0–3, most important first: what happened, Why it matters, What I'd do) · For your next patient.** No quoted chart text in his column: the first sentence says what happened, then "Show in breakdown" links the item's rows. Exact words appear only in What I'd do, as a line the learner could have written.

What the professor focuses on, in this order:
1. **Missing reasons** (items 4–9 empty or circular): the habit this skill exists to build.
2. **A reason that doesn't point to a finding** (Partly).
3. **Coverage gaps** in items 1–3 and 10 against the case key.
4. **Accuracy**: anything written that wasn't done. Always mentioned when it happens, because it's a safety habit.
5. **How it reads** (PDQI-9) only when nothing above is worth more.

- **What you did well:** a habit, never a bare tick ("You tied each lab to a hypothesis, so your diagnosis reads as earned, not guessed"). Left out when there is nothing real.
- **What I'd do:** one sentence the learner could have written for this patient, country-neutral ("Fever and WBC 18.7 point to infection; the fluid smear will tell us if it's in the peritoneum.").
- **For your next patient:** one documentation rule that carries over ("Every reason should name a finding from this patient."). With a high score, a stretch line instead.
- **Wrong decision, good reasoning:** say so plainly ("Your reasoning held together even though the diagnosis was wrong; Decision making covers the choice itself.").
- **Empty chart:** His read says it in one sentence without blame; What I'd change starts with item 1 and the one line to write first.
- Never praise or ask for length. Never name a country's documentation standard.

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

## 6. Learning how to learn (product story and website)
- The loop, said the same everywhere (onboarding, debrief, website): **Try → Explain → Get feedback → Come back later → Try something new.**
- Already in OnCall: retrieval (choosing, writing rationales), spacing (weekly goal, returning shift patients), variation (shifts), feedback and explanation (debrief, Documentation), fading support (Guided → Supervised → Independent), consistency (visits this week).
- Key message: clicking an answer is recognition; writing the rationale is recall. "Recognising the right answer isn't knowing it. OnCall makes you explain it."
- **Rotations: no blocking, ever.** Rotations exist so learners master the basics of a system by heart; replays stay open any time. Spaced and varied practice lives in shifts.
- Confidence check before the debrief (proposed): one tap, "How sure were you? Guessing / Fairly / Very", shown against the result.
- Website: theory as background, evidence as proof. Høffding (recognition vs familiarity vs recall; the mind actively connecting things) can be the origin story; back claims with modern research (testing effect, spaced practice, deliberate practice, self-explanation). Check any Høffding quote against his original text before publishing.

## 7. Habit score (Samyak, 13 Nov: "def add that")
Builds on Clinical habits (today: visits vs weekly goal, Highly / Moderately / Lightly active, private).

| Habit | What counts |
|---|---|
| Steady | Practice spread over 3+ days a week, not one sitting |
| Comes back | Revisits a weak patient after a gap of 2+ days (rewards spacing without forcing it) |
| Explains | Fills in rationale boxes (completion only; quality is Documentation) |
| Reflects | Opens the Breakdown before starting the next patient |

- Stays a level, not a number. The nurse says one positive line plus one next step. Never "you missed 3 days".
- Separate from the radar and certificates.
- Reopens "Visits are the only measure" (01 §6); log it as a deliberate change when built.

## 8. Tests before building (no build needed)
1. Dev call: is calling Save Chart repeatedly safe? Can we hook into the section-end confirmation? Can OnCall read the chart text? Can the frontend copy one attempt's chart into the next? Can the chart tab follow the current step?
2. Faculty check: 2 faculty and the AI score the same 10 notes; aim for agreement within one step (Met / Partly / Missing) on 80%+ of items.
3. Learner session (5–6 learners): one Guided case with rationale boxes (count filler); one replay with the chart carried over; the dictation tip; a mock Progress card with the four habits.
4. Heads-up to institutions: their learners get the chart improvements too.

## 9. Open questions (also 04_Open_Questions.md, DOC1–DOC8)
- Q1 (DOC1): emergent care merged into item 4 to make 10 items?
- Q2 (DOC2): post-op days are in the cases (item 9 assumes yes).
- Q3 (DOC3): replays: best attempt counts and facts carry over (assumed), or Documentation counts only on the first attempt?
- Q4 (DOC4): does "no OnCall-only features" also cover OnCall's own layer (professor reminder, scoring, habit score)?
- Q5 (DOC5): rationale scores all in Documentation (assumed), or each counted towards the skill it explains?
- Q6 (DOC6): habit level private (as now) or showable on the e-portfolio?
