# 07 · The patient chart

The chart is part of the learner's score (Documentation), so it's designed to be easy to fill in and impossible to
ignore, without ever saying what to write. Code: `src/simulation/ChartOC.tsx`, `src/simulation/autoNote.ts`, `src/simulation/chartBtn.ts`, styles in
`src/simulation/chart.css`. Scoring criteria: `docs/simulation/reference/scoring-references.md` (19 §2).

## Shape

CyberPatient's horizontal tabs, as a white page of notes. Tabs as learners read them (`CHART_NAME`):

| Tab (code) | Learners see | Fields (chart keys) |
|---|---|---|
| History Taking | History | `cc` Chief complaint, `summary` Summary, `h1` `h2` `h3` Hypotheses 1–3 |
| Physical Exam | Physical exam | Vital signs (filled in by the exam), `findings` Findings, `rationale:pe` |
| Provisional Diagnosis | Provisional diagnosis | `rationale:ddx` |
| Decisions | Orders and medicines | `rationale:dec` |
| Lab Tests | Lab tests | `lab:<test>` "supports or rejects" per test ordered, `rationale:labs` |
| Final Diagnosis | Working diagnosis | `rationale:final` |
| Management Decisions | Management | `rationale:mgmt` |
| Progress Notes | Progress notes | per day: `pod<n>:s`, `pod<n>:o`, `pod<n>:a`, `pod<n>:p` (S, O, A, P) |
| Send Home | Discharge plan | `rationale:home` |
| Discharge Notes | Discharge summary | `discharge` |

`rationale:*` fields are labelled "Your reasoning" ("Why you chose this. Your professor reads it."). Each tab also
lists what the learner submitted on its pages (grey blocks, four lines then "Show all"), built with `yours()`.

`fieldsFor(tab, days, answers)` is the single list of fields; `emptyFields()` uses it for counts, gates and the end
check. **Production should take this list from the Documentation criteria for the patient**, so "empty" means what
scoring means.

## Behaviour

- **It moves with you.** The tab for the current page is selected and scrolled into view by itself. Only the sections
  reached so far show: the tabs never hint at what's ahead.
- **It says what's left.** Each tab counts its empty fields (a tick when none); each field has a circle that fills
  with a tick once written. **Find empty fields** jumps to the next empty one, across tabs. It never says what to
  write.
- **Saved.** "Saving…" then "Saved" after typing (in the prototype, sessionStorage only).
- **Drawer under 1200 px.** The chart becomes a drawer from the right, opened from the **Patient chart** button on the
  patient's stage (with the empty count).
- **Vital signs** land in the Physical exam tab from the exam (06). Nothing else is written for the learner there.
- **Progress notes.** One SOAP note per hospital day, following the day you're on. Objective and Plan show
  "Filled in from today" system lines above the learner's box (vital signs, monitoring readings with a "See
  readings" link, lab results; room, orders, fluids, medicines, tests, consultations). Subjective and Assessment are
  the learner's own. The system lines are not part of the learner's text (03).
- **Gates and the end check** use the same empty-field list (03).
- **Write my note** and **Find empty fields** from the professor's gate go to the right box.

## For production

- Save each field to the visit as the learner types (debounced), restore it on return. Save per section with the
  step id, so the debrief can show what was written when.
- Store the progress note as `{ system: lines[], learner: text }` per SOAP section, written by the server, so scoring
  reads only the learner's text and can compare it with the numbers.
- See 10.
