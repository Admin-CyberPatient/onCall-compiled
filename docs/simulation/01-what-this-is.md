# 01 · What this is

## The product

**OnCall by CyberPatient** is a virtual hospital on the web for medical learners. Outside the simulation (home,
rotations, progress, debrief) is the OnCall app in this repository's `src/`; **the simulation is `src/simulation/`**:
the visit with one patient, from the moment the learner presses Start on OnCall's patient page to the end of the visit
(30 Nov 2026: the two prototypes were combined; see `docs/SIMULATION_IN_ONCALL.md`).

A learner works through **rotations**. Each rotation has 6 patients: **1 Baseline · 1 Guided · 2 Supervised · 2 Independent** (3 Dec; Baseline is the first: interface help only, no medical help, one try).
The phase decides how much help the professor gives and how many tries a question allows. After the visit, a debrief
(not in this repo) scores six competencies from what the learner did and wrote.

## Words we use (and in learner copy)

| Word | Meaning |
|---|---|
| Patient | One case. Never "case" in learner copy. |
| Visit | One attempt at a patient, start to finish. |
| Phase | Baseline, Guided, Supervised, Independent. In the prototype: `base`, `guided`, `guidedR` (Guided replay), `sup`, `ind` (`src/simulation/profHelp.ts`; were `g1`, `g2`, `g2r` until 3 Dec). |
| Section | A part of the visit: Initial assessment, Ancillary, Decisions, Day 1 … Day n (code: `POD1` … `PODn`), Send home. |
| Step / page | One screen inside a section, with one task (History taking, Physical exam, Working diagnosis…). |
| Chart | The patient chart the learner writes in, on the right of every page. Part of the score. |
| Professor | Professor Bailey, the teacher inside the simulation. Outside the simulation it's the charge nurse (Grace); she never appears here. |
| Tries | How many attempts a scored question allows: Baseline 1, Guided 3, Supervised 2, Independent 1. History taking has none. |
| Hospital day | `POD1` … `POD10`. Each day has its own pages and a SOAP progress note. |

## A visit, start to finish

1. **Patient page (intro).** OnCall's own patient page (`src/screens/PatientPage.tsx`); the simulation's copy of it
   was removed when the prototypes were combined. Its design, for reference: it shows the patient's portrait, name and age, their opening complaint "in
   their words", sex and presentation; what kind of visit this is (the phase's rules); an optional reading (no
   spoilers); an empty skills radar ("After your visit"). One main action: **Meet Mr. Carter**.
2. **Before you meet the patient (overlay).** In the combined prototype this is OnCall's voice overlay, which so far
   only asks for the voice; the history mode and Your English below are not on it yet (open decision, see
   `docs/DEVELOPER_DECISIONS.md`). The simulation's design: pick your voice as the doctor (female or male, with a sample), and how
   you'll take the history: **Ask in your own words** (AI conversation, the default) or **Choose questions**. With
   AI, set **Your English** (accent hint for speech recognition). Then **Meet Mr. Carter** starts the visit.
3. **The visit frame.** `src/simulation/OnCallFrame.tsx`: a bare page (no side menu) with the logo, the patient, Report a
   problem, and the professor in the top right corner (click him for his menu, including **Pause visit, finish later**). Under
   it, the **stepper** shows only the sections done and the current one, never what's ahead.
4. **Each page has three columns** (desktop): the task panel on the left (what to do), the stage in the middle (the
   patient, results), the chart on the right. Under 1200 px the chart becomes a drawer opened from a **Patient chart**
   button on the stage. On a phone, pages are re-laid out to fit one screen where possible.
5. **Pages, in Daniel Carter's visit:**
   - Initial assessment: History taking → Physical exam → Emergent care → Differential diagnosis
   - Ancillary: General order → Inputs → Medication
   - Decisions: Laboratory tests → Working diagnosis → Management plan → Hospital office management → Ancillary care
   - Day 1: Hospital setting → General order → Inputs → Medication → Consultations
   - Days 2 to 5: Hospital setting → Inquiry → Physical exam → Laboratory tests → General order → Medication
   - Send home: Home orders → Recommendations → Consultations → Medication → Follow up
6. **Submitting a page** saves it and moves on; there is no going back. A scored question uses the **tries rule**
   (professor pop-up "Not quite", tries left; out of tries, the visit moves on and it's discussed in the debrief).
7. **Chart gates.** In the Guided phase (not Baseline, 3 Dec) you can't leave a part of the chart empty when the next page moves to another
   part: the professor asks you to fill it in first. In every phase, you can't leave a hospital day without its
   progress note (S, O, A, P).
8. **End of the visit.** If chart fields are still empty, a check lists them ("Go to the chart" or "Finish anyway").
   Then OnCall's debrief for the patient (`src/screens/Debrief.tsx`). The simulation's own feedback page
   (`src/simulation/Feedback.tsx`) is a placeholder kept for the prototype bar.

## The two patients in the prototype

- **Daniel Carter, 35** (default): a real CyberPatient case (Endocrinology, thyroid) with its own images, talking
  frames, exam views and lab values from the case export. Parts the export lacks were written by hand (see 09).
- **Eric Thompson, 60**: dummy content copied from screenshots of today's simulation (chest pain). Prototype only.

## What's in scope here, and what isn't

In `src/simulation/`: everything inside the visit, the professor, Report a problem, the visit's end check. In the
OnCall app around it (`src/`): the patient page and voice overlay, home, rotations, progress, the debrief, accounts,
payments.
