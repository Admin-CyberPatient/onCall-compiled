---
name: oncall-case-pack
description: Build the case pack for one OnCall / CyberPatient patient, once, from the case export, for a doctor to approve. The plain-words history key (one key point per Required question, in Bates' order, with what to ask), the red flags, the answer key in OnCall's fixed parts with a doctor-checkable "why" per row, the case facts the professor may cite, the Documentation gold standard with its key elements (self-tested to score 100), and the readings. Everything the per-visit scoring and feedback skills need so they never invent patient details. Use for every existing patient before it goes live, every new patient, and again after any case edit.
---

# Build a patient's case pack

The per-visit skills (`oncall-score-history`, `oncall-score-documentation`, `oncall-debrief-feedback`, `oncall-walkthrough-script`) work for any patient because everything patient-specific comes from here. You draft it from the case export; a doctor approves it. Until then it's a draft, and the per-visit skills refuse to use it.

Read first: `../oncall-shared/contract.md` (`CasePack`).

## Inputs
- The case export (the JSON in `OnCall\Ideation\Raw Files\cases json`, or the same from the database): `patientName`, `patientDetails`, `diagnosis`, `inPatient`, `sections`, `questionDocuments` (historyTaking, physicalExam, provisionalDiagnosis, finalDiagnosis, managementPlan, hospitalOfficeManagement, recommendations, followUp, medications, homeOrder, ancillaryCare…).
- From the database (the export holds only ids): the **wording of every history question** (`historyTakingQuestionId`), the **names of diagnoses** (`diagnosisId`), **recommendations** (`recommendationIds`), tests and their results, exam findings per tool and hotspot, and each POD day for inpatient cases.
If any of these is missing, list it under `gaps` and leave that part empty. **Never fill a gap with a plausible clinical fact.**

## 1. Patient and facts
- `patient`: name, first name, age, sex, setting (inpatient / outpatient). `diagnosis`.
- `facts`: 8–20 short statements the professor may rest a "why" on, each with its `source` in the export ("historyTaking: answer to 657ca7c9…", "physicalExam: neck stiffness negative"). Things like: what the patient said that matters, key findings, key results, why this setting. Only what the export says.

## 2. History key
- `bank`: every question in the export, with its wording, the patient's answer, its category and relevance (Required / Relevant / Irrelevant), as given.
- `items`: one key point per **Required** question, in Bates' order (Presenting complaint, The current illness, Past history, Medicines, Social history, Warning signs). Map categories as contract.md says.
  - `text`: the point in plain words that read well alone, as the Breakdown's "Not asked" bubble shows it: "How long each attack lasts", "Whether it wakes him at night". Not the question, not jargon.
  - `ask`: the words a learner could say, in plain English: "When it comes on, how long does it last?"
  - `answer`: the patient's answer, shortened.
  - Two Required questions asking for the same information become one item with both `questionIds`.
- `redFlags`: 1–4 serious causes a good history rules out for this complaint, each `text` and `ask`. Draft them from Required and Relevant questions in the bank that rule out danger (worst-ever headache, fever with a stiff neck, blood in the stool). Mark each for the doctor: these drive the `redflag` check.

## 3. Answer key
Turn every scored question document into rows under OnCall's fixed parts (contract.md: Part), in that order:
- `physicalExam` → Base exams (scored base tools) and Special exams (scored hotspots and special tools), named in plain clinical words ("Neck stiffness (nuchal rigidity)", "Kernig sign").
- `ancillaryCare` / emergent care → Emergent care. `provisionalDiagnosis` → Differential diagnosis. Tests → Lab tests. `finalDiagnosis` → Working diagnosis. Consults → Consultations. `managementPlan`, `hospitalOfficeManagement`, setting, orders, inputs, `recommendations`, `followUp` → their parts. `medications` → Medications, with `detail` "dose, frequency" in plain words ("240 mg, twice a day"). `homeOrder` → Home orders.
- `verdict`: correct / incorrect / notNeeded, exactly as the export marks it.
- `why`: **one line a doctor can approve**, saying why this row is right or wrong for this patient, from the facts ("Verapamil prevents attacks; he has one every night."). This is the only clinical reasoning the professor may give about that row. If the export gives you nothing to rest it on, leave `why` empty: the professor will stay general.

## 4. Documentation gold standard
The chart as a careful doctor would have written it after making the answer key's decisions. One `model` text per chart field: History Taking (Chief Complaint `cc`, Summary `sum`, Hypotheses `hyp`), Physical Exam (Summary `pes`, Emergent Care Rationale `pe`), Provisional Diagnosis rationale `ddx`, Decisions rationale `dec`, Management Decisions rationale `mgmt`, Lab Tests supports/rejects `lab`, Final Diagnosis rationale `fdx`, Progress Notes `pn1`, `pn2`… (S/O/A/P, one per POD day; inpatient only), Send Home rationale `sh`, Discharge Summary `dis`.

Rules for the text:
- Every reason names at least one finding from this patient ("WBC 18.7 and fever, so infection is likely"). Nothing circular or generic.
- Only findings the answer key's path produces. Short: a rationale is one to three sentences. Interpret, don't copy out vitals. Units on every value. Country-neutral. Passes all nine PDQI-9 checks.

The 10 items and their key elements (2–5 each, every one copied from the model text and tagged with its field):

| id | Item | Fields | Kind |
|---|---|---|---|
| `cc` | Chief complaint and history of the illness | cc, sum | coverage |
| `bg` | Background that bears on the complaint | sum | coverage |
| `hyp` | Hypotheses | hyp | coverage |
| `exam` | Exam findings and why emergent care | pes, pe | reasons |
| `ddx` | Reasons for the differential | ddx | reasons |
| `lab` | What the results support or reject | lab | reasons |
| `fdx` | Why this working diagnosis | fdx | reasons |
| `mgmt` | Why this management plan | mgmt | reasons |
| `tx` | Why this treatment, and a note for each day | dec, pn1…, sh | reasons |
| `dis` | Discharge summary | dis | coverage |

Coverage elements are facts the item must contain. Reasons elements are findings a reason may point to, one or more per choice.

**Self-tests (required, report both):**
1. **Full marks:** score the gold standard as if a learner who made the answer key's decisions wrote it, with `oncall-score-documentation`'s rules and `scoreDocumentation()`. It must score 100. If not, fix the text or the elements and re-score.
2. **Control:** for each item, remove one key element from the text: the item must drop to Partly (or lose that choice's reason). If nothing changes, the element is decoration: replace it.

## 5. Readings
`lead`: the professor's one line above them, first person ("These are the three I'd read after a patient like Peter."). `picks`: one to three, each a real, stable source (a guideline, a review, a textbook chapter, a reputable video), with `title`, `source`, `url`, `why` (what to look for, tied to this patient) and `say` (what he says about it on the call, spoken English, no brackets). Never invent a source or URL; leave picks empty if you can't verify one. These are optional seed picks (20 Nov): the professor's picks are now made per visit by `oncall-debrief-feedback` (§5b), from the trusted sites only; a seed pick is used when the per-visit search finds nothing better.

## 6. For the reviewing doctor
At the end, a review list:
- Every `why` line, `fact`, red flag and gold-standard inference, each with the export fact it rests on.
- `gaps`: everything the export didn't give.
- Both self-test results.
- Status: `"draft"`. Only the doctor's approval sets `"in_review"` → `"published"`, with `approvedBy`, `approvedOn` and a new `version`.

## 7. Return
The `CasePack` JSON (contract.md), plus the review list as `review: { claims: [...], gaps: [...], tests: { fullMarks, control } }`.

## Revising
Apply a doctor's edits exactly, update the elements to match, re-run both self-tests, bump `version`. Attempts already scored keep the version they used.

## Never
- Invent a finding, result, dose, history answer, source or URL.
- Mark it published, or use a draft for scoring.
- Put a learner's name, or anything from a learner's attempt, in a case pack.
