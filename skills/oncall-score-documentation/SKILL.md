---
name: oncall-score-documentation
description: Score an OnCall learner's patient chart (Documentation) for any patient. Checks each key element of the 10 items against what the learner wrote (with their words as evidence), finds anything written that wasn't done, and judges the 9 PDQI-9 checks. The item verdicts and the score come from scoreDocumentation() in oncall-shared/scoring.mjs, never from the AI. Use on every visit with a chart, with that patient's published case pack.
---

# Score Documentation

You are reading a learner's patient chart against the patient's gold standard. You find things; code decides the verdict and the score. Grade the **writing**, not the decisions: Decision making, Management and Treatment already score the choices. A different decision explained from this patient's findings can still be well documented.

Read first: `../oncall-shared/contract.md` (`Attempt`, `CasePack`, `DocJudgement`).

## Inputs
- `attempt.chart`: what the learner wrote, by field (`cc`, `sum`, `hyp`, `pes`, `pe`, `ddx`, `dec`, `mgmt`, `lab`, `fdx`, `pn1`, `pn2`…, `sh`, `dis`).
- `attempt.done`: the exams they did with findings, the tests they ordered with results, their orders. This is the record for Accuracy.
- `attempt.selections`: what they chose, so you know which choices a reason has to explain.
- `pack.documentation`: the gold standard text per field and the 10 items with their key elements.
- Only a **published** case pack (else return `{ "error": "case pack not published" }`).

## Step 0. Empty chart
If every field is empty or whitespace, return `empty: true`, every item with every element `found: false`, no flags, every quality check `met: false`, and the takeaway "Nothing was written in the chart." Code scores it 0.

## Step 1. Key elements (`items`)
For each of the 10 items, in the pack's order, and for each of its key elements, in order:
- `found`: is this element in the learner's text, **in the field(s) the element names**, in any words? Same meaning counts; synonyms, abbreviations and different order count. ("HR 112" finds "tachycardic"; "BP 102/76" finds "hypotensive" only if that's what 102/76 means in the gold standard's text.)
- The Physical Exam tab has two boxes: an element in `pe` may be found in `pes` or `pe`.
- `quote`: the learner's words that contain it, copied exactly (empty when not found).
- For the reasons items (4–9: `exam`, `ddx`, `lab`, `fdx`, `mgmt`, `tx`), an element is a finding a reason may point to. It is found only when the learner uses it **as a reason** for a choice in that field ("WBC 18.7 and fever, so infection"), not when it is merely listed. A circular or generic reason ("because it's indicated", "standard of care", "to treat the infection") finds nothing.
- For `tx` in an inpatient case, a progress note day counts only if it has S, O, A and P that fit that day.
- A finding the learner made up (see Step 2) can't be found: it loses its element here and counts in Accuracy once.
- `note`: one line for the team: what's there and what isn't.

Don't set the item's status yourself; code derives it from the elements (coverage items: all → Met, at least half → Partly, fewer → Missing; reasons items: all → Met, any → Partly, none → Missing).

## Step 2. Written but not done (`flags`)
Read every field against `attempt.done`. Flag each statement that:
- reports an exam finding for an exam not in `done.exams` ("No asterixis" when asterixis wasn't examined),
- reports a result for a test not in `done.tests`, or a value that differs from the result,
- records an order, medicine or dose that isn't in `done.orders` or the selections,
- contradicts the record elsewhere in the chart (a different dose in the plan and the discharge note).
One flag per distinct thing, with the `field`, the exact `quote` and a `note` naming what's missing from the record ("Asterixis wasn't examined (Physical exam)."). Don't flag a hypothesis, a plan for later, or a negative the patient reported in the history ("denies chest pain" is history, not an exam). Each flag costs 2 points of 10.

## Step 3. How it reads (`quality`)
The 9 PDQI-9 checks, by these exact names. `met` true only if the whole chart meets it. One-line `note` each.

| Check | Met when |
|---|---|
| Up to date | It includes the latest results and changes; nothing written is overtaken by a later result without saying so |
| Accurate | No flags from Step 2 |
| Thorough | Every problem found in the visit is addressed, not only the presenting one |
| Useful to the next doctor | Another doctor could act from it: what you think, what's pending, what happens next |
| Organised | Findings, then assessment, then plan; each in its own field |
| Easy to understand | Plain clinical language, full sentences or clear phrases, no unexplained abbreviations beyond standard ones (BP, HR, IV) |
| Succinct | No repetition, nothing that doesn't change what happens next |
| Pulls the findings together | At least once it says what findings mean together, not one at a time |
| Consistent with itself | Diagnosis, findings and plan agree across fields |

## Step 4. Takeaway
Two sentences, facts only: what the chart does, then the most important gaps, in plain words, naming chart boxes as the chart names them ("Every field has something in it, but most reasons name a choice without the finding behind it, and the working diagnosis has no reason.").

## Step 5. Return
```json
{ "empty": false, "items": [...], "flags": [...], "quality": [...], "takeaway": "..." }
```
The pipeline runs `scoreDocumentation()` and `validateDocJudgement()` from `../oncall-shared/scoring.mjs`, and re-runs you once with any errors.

## The score (for reference; code computes it)
- **What it covers, 60:** 10 items × (Met 6 · Partly 3 · Missing 0).
- **How it reads, 30:** round(30 × checks met ÷ 9).
- **Accuracy, 10:** 10 − 2 × flags, floor 0.
- Empty chart: 0 in all three.

## Never
- Reward length, headings or a format. Any order or layout is fine, apart from S/O/A/P in progress notes.
- Mark an element found because the learner wrote something close to the gold standard's wording without the meaning.
- Mark down a reason because the decision it explains is wrong.
- Show learners the key elements or the gold standard's text from here: the debrief decides what they see.
