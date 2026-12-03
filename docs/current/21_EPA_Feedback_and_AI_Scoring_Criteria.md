---
title: EPAs as the standard for the professor's feedback; scoring criteria for History taking and Documentation; the Documentation gold standard
date: 2026-11-16 (second version, same day)
status: Direction agreed with Samyak on 16 Nov. Details are Claude's proposal until Samyak and faculty confirm. This file is the spec for 22_Prompt_EPA_Feedback_and_Gold_Standard.md. It refines 19 §2 (how Met / Partly / Missing are decided) and changes 01 §10 ("Never EPA in the product" gets one exception). Sources: AAMC, Core Entrustable Professional Activities for Entering Residency, abridged toolkit (2017); AFMC, Entrustable Professional Activities for the Transition from Medical School to Residency (2016).
---

# EPAs in the debrief

## 1. Decided (Samyak, 16 Nov)
- **The system's scoring is not touched.** Physical examination, Decision making, Management and Treatment keep the simulation's numbers.
- **The AI scores two skills:** History taking (a free conversation) and Documentation. Both rules should rest on the EPAs.
- **The professor's feedback for every skill is based on the EPAs** and stays connected to the Breakdown. He says what was wrong even when the score didn't mark it down.
- **Only Documentation gets a gold standard.** It is written for every case before launch, drafted by the AI from the criteria, then approved by a doctor. A learner who writes it word for word gets full marks or close.
- **The debrief says the feedback is based on the AAMC and AFMC documents.**

## 2. How the two frameworks are used
- AFMC was built from the AAMC list, so their overlap is the country-neutral core.
- The AAMC's three columns set the professor's priorities: **needs correction → developing → expected**. AFMC's two columns are used to check wording.
- The AAMC says its schematics are not an assessment instrument, so EPAs never produce a number for the system-scored skills. For History taking and Documentation, the scoring rule is organised by the EPA's key functions and scored with instruments built for scoring (Bates, Calgary–Cambridge, Kalamazoo, PDQI-9).
- **Only behaviours visible in our data** (selections, the conversation, chart text). Never commented on: oral presentation, handover, teamwork, consent, procedures, evidence searching, quality improvement, difficult conversations, cost, shared decisions.

## 3. The professor's feedback: how a real professor would say it
The format stays (01 §12): His read · What you did well (0–2) · What I'd change (0–3) · For your next patient. What changes is what he looks for and how he says it.

1. **He starts from the patient, not the score.** What happened to her because of what the learner did.
2. **He says what he saw, not what the learner is.** One specific action, linked to its Breakdown rows ("Show in breakdown").
3. **Each point names the professional activity in plain words** (the EPA, without the jargon): Taking a history · Examining the patient · Recognising urgency · Building a differential · Choosing and reading tests · Ordering and prescribing · Planning discharge and follow-up · Documentation.
4. **Why it matters is a consequence for this patient,** then What I'd do, concretely.
5. **When the score and good practice differ, he says so.** The point carries the tag "Didn't affect your score" and one plain line: "The score didn't mark this down. I would."
6. **His read ends with a trust line** (proposed). EPAs are about trust, and it is how a preceptor talks: "Next time I'd do this part with you" · "Next time you'd go ahead and I'd check your orders" · "Next time you'd go ahead and I'd only check the key points". About this patient and this skill only. Never stored, never a status, never on the e-portfolio.
7. **He credits reasoning even when the choice was wrong,** and still never looks upset (01 §4).
8. **Few points, safety first.** Needs correction is always raised; then developing behaviours, most consequential first; the cap of three stays. What you did well names an expected behaviour as a habit.
9. **Every point starts from a check or an answer-key mismatch** (§4). No free observation. Never the words entrustable or pre-entrustable.

### Two examples (wording only; the clinical content must come from the case file and be checked by faculty)
**Treatment, scored 92%.**
> **Ordering and prescribing** · Didn't affect your score
> You added a second pain medicine that wasn't in the plan for her. *Show in breakdown*
> **Why it matters:** every extra drug is one more interaction to check, and she was already on three.
> **What I'd do:** give the first one time to work, then reassess before adding another.
> The score didn't mark this down. I would. Next time you'd go ahead and I'd check your prescriptions.

**History taking, scored 88%.**
> **Taking a history**
> You found nearly everything by asking nearly everything: 41 questions, 19 not needed for her. *Show in breakdown*
> **Why it matters:** a history that follows your thinking shows me your thinking. This one didn't.
> **What I'd do:** after her first answer, pick your two likeliest causes and ask what separates them.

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

## 6. Documentation: scoring rule (AI, from the chart)
The agreed rule stands (19 §2): What it covers 60 · How it reads 30 · Accuracy 10. It maps onto the three functions of AAMC EPA 5 and onto AFMC EPA 6 ("clear, focused and accurate").

| Part | AAMC EPA 5 function |
|---|---|
| What it covers (10 items) | A problem list, differential and plan supported through clinical reasoning |
| How it reads (PDQI-9) | Prioritise and synthesise into a cogent narrative |
| Accuracy | Accurate, verified documentation (truthfulness) |

**Refinement, so the gold standard and the score can't drift apart: key elements.**
- Every item has 2 to 5 **key elements**: short facts or claims the item must contain, taken from the gold standard's own text.
- Items 1–3 and 10 (coverage): **Met** = every key element present, in any words. **Partly** = at least half. **Missing** = fewer, or empty.
- Items 4–9 (reasons): the key elements are the findings a reason may point to. **Met** = every choice in the field has a reason that names at least one finding from this patient. **Partly** = some choices explained, or the reasons are real but generic. **Missing** = circular, generic throughout, or empty.
- "Grade the writing, not the decision" still holds: a different decision explained from this patient's findings can be Met.

## 7. The Documentation gold standard
**What it is.** For each case, the chart as a careful doctor would have written it after making the answer key's decisions. One text per chart field (18), and under each of the 10 items its key elements. The same text is the Breakdown's model answer.

**The rule it must satisfy.** A learner who makes the answer key's decisions and writes the gold standard word for word scores **100**. (A learner who copies it without having done those exams or tests loses Accuracy points, as they should.)

**How it is written.**
1. The AI drafts it from the case file (answer key, the patient's answers to the required questions, exam findings, results, each POD day) and §6.
2. Rules for the draft: every key element appears in the text · every reason names a finding from this patient · only findings the answer key's path produces · passes all nine PDQI-9 checks · short (a rationale is one to three sentences) · country-neutral, no format rules beyond SOAP in progress notes.
3. **Self-test before review:** the scorer marks the draft against the answer key's selections. Anything under 100 goes back.
4. **Control test:** remove one key element and that item must fall to Partly. If it doesn't, the element isn't doing anything.
5. A doctor approves the text and the key elements together (Draft → In review → Published, 01 §17a). Any edit re-runs both tests.

## 8. What the debrief says about its sources
In **How this feedback was made** (right column, every debrief):
> Your professor's feedback follows the activities a new doctor is trusted to carry out on day one of residency, as set out by the Association of American Medical Colleges (Core Entrustable Professional Activities for Entering Residency) and the Association of Faculties of Medicine of Canada (Entrustable Professional Activities for the Transition from Medical School to Residency). History taking and Documentation are scored against published guides (Bates' Guide, the Calgary–Cambridge Guide, the Kalamazoo Consensus Statement, PDQI-9). Scores for the other skills come from the simulation's answer key.

This is the one place the product says "Entrustable Professional Activities" (changes 01 §10).

## 9. Assumptions and tests
- **Riskiest: the AI explains why a choice was wrong for this patient with no doctor-approved reason behind it.** The answer key says a medication wasn't needed; it doesn't say why it's a bad idea. Proposal: in the same approval pass as the gold standard, the AI drafts one "why" line per answer-key item and the doctor approves them. Until then, he says what was not needed and stays general about why.
- **AI consistency on a free conversation.** 2 faculty and the AI score 10 transcripts; agree on 80%+ of items and checks (as DOC8).
- **The trust line** could read as a grade. Show it to the 5–6 learners in the planned session and ask what it told them.
- **Authoring time.** Do Donna Williams first and time the doctor's review.

## 10. Open questions
- E1: per-case "why" lines approved with the gold standard, or the AI explains live?
- E2: the trust line in His read: keep, or drop?
- E3: can the virtual patient voice a worry unprompted and answer "what do you think is going on" (checks 7 and 8)?
- E4: do repeated unscored points count towards anything, or stay advice?
- E5: activity names in plain words (assumed), or the EPA titles as written?
