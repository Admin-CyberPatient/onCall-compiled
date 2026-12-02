---
name: "oncall-documentation-gold-standard"
description: "Draft or revise the Documentation gold standard (model chart plus key elements) for an OnCall / CyberPatient case from its case file, score it against the Documentation criteria, and prepare it for a doctor's approval."
---

# OnCall: Documentation gold standard

The gold standard is the patient chart as a careful doctor would have written it after making the answer key's decisions. It is the scoring reference for the Documentation skill and the model answer learners see in the Breakdown. The AI drafts it; a doctor approves it. Never present a draft as approved.

The rule it must satisfy: a learner who makes the answer key's decisions and writes the gold standard word for word scores 100.

Source of the criteria: OnCall project docs `19_Documentation_and_Learning_Habits_Plan.md` §2 and `21_EPA_Feedback_and_AI_Scoring_Criteria.md` §6–7. If those docs are available and disagree with this skill, the docs win; say so.

## 1. Inputs you need
From the case file:
- Patient basics and setting; the patient's opening words.
- The required history questions with the patient's answers.
- The answer key for every step: exams, emergent care, differential, orders and medications (dose, frequency), lab tests and imaging with results, working diagnosis, management, each post-op (POD) day, send-home orders and follow-up.
- Exam findings and vitals the answer key's exams produce.

If something is missing, ask for it or list it as a gap. Never fill a gap with a plausible clinical fact. Use only what the case file says.

## 2. What to write
One text per chart field, in this order:

| Chart field | Item it serves |
|---|---|
| History: Chief complaint | 1 |
| History: Summary | 1, 2 |
| History: Hypothesis 1–3 | 3 |
| Physical exam: Summary | 4 |
| Emergent care: Rationale | 4 |
| Provisional diagnosis: Rationale | 5 |
| Lab tests: Supports / Rejects per test, and Rationale | 6 |
| Final diagnosis: Rationale | 7 |
| Management decisions: Rationale | 8 |
| Decisions (orders, fluids, medications): Rationale | 9 |
| Progress notes: S / O / A / P for every POD day in the case | 9 |
| Send Home: Rationale | 9 |
| Discharge notes: Discharge summary | 10 |

The 10 items and what Met means:
1. Chief complaint + HPI: the complaint with its duration, and the case's required HPI features.
2. Background relevant to the chief complaint: past history, medications, allergies, family and social points that bear on this complaint. Unrelated background earns nothing, so leave it out.
3. Hypotheses: plausible causes that follow from the history so far.
4. Exam findings, how they relate to the HPI, and the emergent care reason: findings interpreted (not vitals copied out), tied to the history, and why emergent care was or wasn't needed.
5. Differential rationale: a reason for or against each diagnosis on the list.
6. Labs and imaging: key abnormal results named and linked to the hypotheses they support or reject.
7. Working diagnosis rationale: why this diagnosis over the alternatives, from this patient's findings.
8. Management rationale: why this plan and where the patient goes.
9. Treatment rationale + a SOAP note for every POD day: why these orders, fluids and medications; each day's S, O, A and P consistent with that day. Outpatient case: the rationale only.
10. Discharge summary: diagnosis, course, medications, follow-up, and when to come back.

## 3. Rules for the text
- Every reason names at least one finding from this patient ("WBC 18.7 and fever, so infection is likely"). No circular or generic reasons ("because it's indicated", "standard of care").
- Only findings the answer key's path produces. Nothing the answer key's doctor wouldn't have examined, asked or ordered.
- Short. A rationale is one to three sentences. Length earns nothing; a long model answer teaches learners to pad.
- Interpret, don't copy. Results and vitals are linked to a meaning, not listed.
- Country-neutral. No country's charting standard, abbreviations list or legal wording. The only fixed structure is S / O / A / P in progress notes.
- Plain clinical language; units on every value.
- It must pass all nine PDQI-9 checks: up to date, accurate, thorough, useful, organised, comprehensible, succinct, synthesised, internally consistent.

## 4. Key elements
Under each item, list 2 to 5 key elements: short facts or claims, each copied from the gold standard's own text and tagged with its chart field.
- Items 1–3 and 10 (coverage): the elements are the facts the item must contain.
- Items 4–9 (reasons): the elements are the findings a reason may point to, grouped by the choice they explain.
- Every element must be findable in the text. If it isn't, fix the text or drop the element.

## 5. Score your own draft (required before handing over)
Score the draft as if a learner who made the answer key's decisions had written it.

**What it covers (60):** 10 items, 6 points each. Met 6 · Partly 3 · Missing 0.
- Items 1–3, 10: Met = every key element present in any words. Partly = at least half. Missing = fewer, or empty.
- Items 4–9: Met = every choice in the field has a reason naming a finding from this patient. Partly = some choices explained, or reasons real but generic. Missing = circular, generic throughout, or empty.

**How it reads (30):** 30 × PDQI-9 checks met ÷ 9.

**Accuracy (10):** minus 2 for each thing written that wasn't done or contradicts the record; floor 0.

Then run two tests and report both:
1. **Full-marks test:** the draft scores 100. If not, revise and re-score. Do not hand over a draft under 100.
2. **Control test:** for each item, imagine one key element removed. The item must fall to Partly (or a reason item must lose a choice's reason). If removing it changes nothing, the element is decoration: replace it.

## 6. Output
1. The gold standard, field by field (§2 order).
2. Key elements per item.
3. The score table and both test results.
4. **For the reviewing doctor:** every clinical claim that is an inference rather than a fact stated in the case file, each with the case fact it rests on. Plus any gaps in the case file.
5. Status line: "Draft. Not approved. Needs review by a doctor."

## 7. Revising after review
Apply the doctor's edits exactly. Update the key elements to match the new text, then re-run §5. Report what changed and the new test results. Only the doctor's sign-off makes it approved.

## Never
- Invent a finding, result, dose or history fact.
- Name the diagnosis anywhere a learner could see it before the debrief; the gold standard is debrief-only content.
- Add format rules, word counts or headings as requirements.
- Soften the full-marks rule to pass a weak draft.