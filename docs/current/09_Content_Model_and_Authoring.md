---
title: OnCall content model and authoring tool handoff
updated: 2026-11-09
status: Current. The contract between the learner site (this prototype) and the authoring tool. Any change to the learner site's data needs updates this file and adds a line to the changelog at the bottom.
---

# Content model and authoring tool handoff

**Who this is for.** The authoring chat (building the faculty tool that creates rotations and assigns cases) and the learner-site chat (changing the website). Both read this file first. It says what content exists, its exact shape, the rules it must follow, and what the learner site does with it.

**The split.**
- The **learner site** (`app/`, published at https://claude.ai/artifact/YN1KzEQgLw5J3h32Rv9Ch1) reads content. It never edits it.
- The **authoring tool** (not built yet) creates and edits content. It produces exactly the shapes below, so the learner site keeps working without changes.
- If the authoring tool needs a new field, add it here first (with a changelog line), then use it in both places.

**Words.** Faculty-facing screens in the authoring tool may say "case" and "diagnosis". Anything the authoring tool writes that a **learner** sees (rotation name, blurb, objectives, presentation, complaint, setting) follows the learner rules in `01_Current_Rules.md`: "rotation" and "patient", never "case" or "department", and never a diagnosis.

---

## 1. What content exists today

| Content | Where it lives | Count |
|---|---|---|
| Rotations (name, blurb, objectives, 6 patients, pool, presentations) | `app/src/data/cases.json` → `rotations` | 12 |
| Patients (learner-facing profile only, no diagnosis) | `app/src/data/cases.json` → `patients` | 145: 72 rotation, 73 pool (13 Nov: the 12 sign-off patients joined their pools) |
| First shift (the 3 patients of a learner's first OnCall shift) | `app/src/data/cases.json` → `firstShift` | 3 |
| Rotation icon and colour | `app/src/data/rotationLook.ts` → `ROTATION_LOOK` | 10 of 12 (Endocrinology and Dermatology have none) |
| Debrief copy (what happened, what worked, what didn't, do better, reading) | `app/src/data/content.ts` → `D` (private), read through `debriefFor()` | 7 patients written; the rest use a generic template |
| Item-by-item Breakdown (from the case's answer key) | `app/src/data/breakdowns.ts` → `BREAKDOWNS`, read through `breakdownFor()` | Adha Hunt (from her real case file), Shadi Maha (illustrative); the rest are built from the debrief |
| Rotation materials (guide, reading, video, grading) | `app/src/data/content.ts` → `EXAM`, `materialsFor()` | 12 |
| The 6 competencies and target | `app/src/data/catalog.ts` → `COMPETENCIES`, `TARGET` | fixed |
| Portraits | `app/public/patients/<patient-id>.png` | 59; patients without one show initials |
| Rotation icons | `app/public/rotations/<rotation-id>.png` | 10 |
| Faculty-only source data (diagnoses, case files, case ids) | `reference/data/` | see §6 |
| Curriculum written for faculty review (order, objectives, diagnoses, pools) | `docs/current/07_Rotation_Curriculum.md` | 12 rotations |

**Where `cases.json` came from.** It was built by hand on 8 Nov from `reference/data/case-roster.json` (all 159 CyberPatient cases) and `reference/data/OnCall_department_rotation_mapping.csv`, following `07_Rotation_Curriculum.md`. There's no generator script. Fourteen cases were left out: Neoplasms (4), Psychiatry (4) and ENT (3) have too few for a rotation, and Hannah Collins, Michael Brown and Eva Spencer are filed under categories that don't match their cases.

---

## 2. The exact shapes

Types are in `app/src/types/index.ts`. The learner site imports these types, never the JSON directly.

### Rotation
```ts
interface Rotation {
  id: string            // short, lowercase, stable: 'gastro', 'resp', 'obgyn'
  name: string          // learner-facing: 'Gastroenterology'
  blurb: string         // one sentence, learner-facing
  objectives: string[]  // learning objectives, written for faculty to approve (6 each today)
  patients: string[]    // exactly 6 patient ids, in order: Baseline, Guided, Supervised 1, Supervised 2, Independent 1, Independent 2 (3 Dec)
  pool: string[]        // 0 or more patient ids; join OnCall shifts once the learner is signed off
  presentations: string[] // 6 strings, one per entry in `patients`, same order; equals each patient's `presentation`
  live?: boolean        // 12 Nov: false = unpublished (nobody new can start it; learners already in it finish it). Missing = on the site
  target?: number       // 12 Nov: competency target % for this rotation. Missing = 80 (TARGET)
  phases?: Partial<Record<'Baseline' | 'Guided' | 'Supervised' | 'Independent', PhaseSetup>> // 3 Dec: only phases that differ from PHASE_DEFAULTS
}
interface PhaseSetup {
  tries: number         // tries at each answer, 1–5. 1 = a mistake is pointed out and the learner moves on
  debrief: boolean      // false = no professor's debrief after this phase's patients: the debrief page shows the scores only
}
// PHASE_DEFAULTS (types/index.ts): Baseline 1 · Guided 3 · Supervised 2 · Independent 1 tries, debrief on. phaseSetup(r, phase) fills them in.
```

### Patient
```ts
interface Patient {
  id: string                 // slug of the name: 'adha-hunt'; key in the patients map
  name: string               // 'Adha Hunt' (from the case file)
  age: number | string       // 29
  sex: string                // 'Male' | 'Female' | anything else (the site then uses they/them)
  rotation: string           // the one rotation this patient belongs to
  role: 'rotation' | 'pool'
  presentation: string | null // learner-facing presentation, never a diagnosis: 'Chronic abdominal pain'. null for pool patients
  complaint: string          // the patient's opening words, from the case file, trimmed so they never name the condition
  portrait: string | null    // 'patients/adha-hunt.png' or null (initials are shown)
  setting: string | null     // every patient (9 Nov): where in the OnCall hospital they're met, 'Emergency, Bay 4'. Shifts show it instead of a rotation
  inpatient: boolean
}
```

Example rotation patient and pool patient, exactly as stored:
```json
{ "id": "adha-hunt", "name": "Adha Hunt", "age": 29, "sex": "Female", "rotation": "gastro", "role": "rotation",
  "presentation": "Chronic abdominal pain", "complaint": "I've been suffering from pain in my stomach for a long time.",
  "portrait": "patients/adha-hunt.png", "setting": "Clinic room 3", "inpatient": false }

{ "id": "jack-robinson", "name": "Jack Robinson", "age": 26, "sex": "Male", "rotation": "resp", "role": "pool",
  "presentation": null, "complaint": "I can't breathe properly and it's getting worse.",
  "portrait": "patients/jack-robinson.png", "setting": "Emergency, Bay 4", "inpatient": true }
```

### cases.json, the whole file
```ts
{
  rotations: Rotation[]               // array order is the order rotations are listed on the site
  patients: Record<string, Patient>   // keyed by patient id
  firstShift: string[]                // 3 pool patient ids for the first shift (today: jack-robinson, charlotte-heys, ali-abbas, all Respirology)
}
```

### Rotation look (`rotationLook.ts`)
```ts
interface RotationLook {
  image: string | null // 'rotations/gastro.png' or null
  accent?: string      // colour sampled from the icon: icon tint, bars, radar shape (decorative)
  learn?: string       // darker shade: buttons and filled bars; white text on it must pass 4.5:1
  ink?: string         // text colour on `soft`; must pass 4.5:1 (today's all pass 5.5:1)
  soft?: string        // light tint for cards and tags
}
```
No look (or `image: null` with no colours) means the rotation uses the app navy (#113358) and shows its initials instead of an icon. `rotationVars(id)` turns a look into the CSS variables `--learn`, `--learn-ink`, `--learn-soft` and `--rot-accent`.

### Debrief content (`content.ts`)
```ts
interface DebriefContent {
  happened: string                                  // the professor's account; may name the diagnosis (debrief only)
  worked: string[]
  didnt: { chose: string; why: string; should: string }[]
  better: string[]
  reading: { title: string; note: string; skills?: string[] }[]  // may name the condition (debrief only); skills: competency names it helps
  breakdown: { yours: string; correct: string }[]   // legacy; filled automatically when empty
  coaching?: string[]                               // optional, one per competency in COMPETENCIES order ('' = none): "Your professor's tip"
  reveal?: 'full' | 'hints'                         // how much "How to score higher" reveals; absent = full
  key?: Record<string, { note?: string; points?: number }>  // Admin edits to the case's answer key, by criterion id
}
```
Reading-list items (`Material`, rotation materials) also take `skills?: string[]` (competency full names). The debrief's "How to score higher" plan (`data/scorePlan.ts`, shared by the learner debrief and the Admin preview) picks, for each skill under target, a reading tagged with that skill first, then one matched by words.

### Breakdown (`breakdowns.ts`)
Structured like CyberPatient's case answer keys (`reference/data/*-case.json`).
```ts
type Mark = 'done' | 'missed' | 'extra' | 'wrong' | 'alt' | 'right'
interface BItem { text: string; mark: Mark; tag?: string; note?: string; id?: string; points?: number; should?: string } // should (11 Nov): for a wrong choice, the right answer shown beside it; if missing, the next missed item in the same group is used // tag: 'Required' | 'Relevant' | 'Not needed' | 'In the answer key' | 'Accepted alternative'
interface BGroup { title: string; items: BItem[] }   // title: one of PART_ORDER (19 Nov), see below
interface BComp { takeaway: string; groups: BGroup[] }   // one per competency, in competency order
interface CaseBreakdown { source: 'case' | 'illustrative'; comps: BComp[] }
```
The answer key (`text` and `tag`) is case content. The `mark` is what one learner did, so in production it comes from the simulation, not from authoring.
- `id`: the criterion's id. In production it's the case key's own id; in the prototype `criterionId(competency, text)` makes one from the competency and the item's words (`history.do-you-feel-fatigued`).
- `note`: why the item matters. "How to score higher" reads it to learners as coaching, so every item that can cost points needs one (rule 25).
- `points`: what the item is worth, a whole number 0–10 (1 when absent). The plan shows the two costly items worth most.
- `title` (19 Nov): one of the case’s parts, never a custom name: Base exams, Special exams (Physical exam); Emergent care, Differential diagnosis, Lab tests, Working diagnosis, Consultations; Management plan, Hospital or office management, Hospital setting, General orders, Inputs, Recommendations, Follow-up; Medications, Surgery plan, Surgery, Complications, Home orders (`PART_ORDER`). A part the case lacks is left out; a multi-day case adds the day after a comma ("Medications, day 1"); no counts. `keyed()` puts them in this order. History taking and Documentation keep their own groups.
- `breakdownFor(id, debrief, scores, target)` gives every item its id and applies the debrief's `key` edits (note, points) on top of the case key; it never changes `BREAKDOWNS`.

### Professor's feedback (`professor.ts`, `historyReview.ts`, 16 Nov)
Code-only for now (not authored); in production AI writes it. One shape for every skill and for History, `Feedback<At>`:
- `read` (string, required): one or two sentences.
- `well` (0–2 of `{ text, at[] }`): a habit and why it mattered. Never a bare correct answer.
- `change` (0–3 of `{ text, why, do, at[] }`, most important first): what happened (you-voice), why it matters for this patient, what he'd do (for History, the words to ask in “…”).
- `next` (string, required): one rule for the next patient; a stretch line when `change` is empty.
- `at`: what the item points to. Skills: Breakdown item texts (and `item:<id>` / `note:<field>` refs for Documentation, 16 Nov). History: question numbers in the conversation; empty means the question was never asked.
Section names are fixed (`SECTION` in `professor.ts`). For patients without written feedback the site builds the same shape from the Breakdown: `well` only from a correct item whose answer-key note says why it mattered; `change` from up to two items (wrong, then missed, then not needed; ones with a note first), worded per skill ("You didn't order …", "Add … to your orders.").

### 2a. Rotation files (`content/rotations/<id>.json`, added 9 Nov)
One file per rotation with everything about it, for keeping and editing outside the Admin (Samyak: "update the JSON, then upload it"). Made by `app/src/admin/rotationFile.ts`; `npm run rotations:export` writes all 12 from the content in code; the Admin downloads one (with its edits) from the rotation's page and uploads one on Rotations.
```ts
interface RotationFile {
  format: 'oncall-rotation'; version: 1; about: string
  rotation: { id; name; blurb; objectives: string[]; live?: boolean; target?: number
              phases?: Record<Phase, PhaseSetup> }       // 3 Dec: all four written on export; missing on upload = the defaults
  look: RotationLook                                    // image, accent, learn, ink, soft
  certificateTitle: string                              // '' = the rotation's name
  reading: Material[]                                   // as learners see it; equal to the generic titles = stays generic
  patients: (FilePatient | null)[]                      // exactly 6, in slot order; null = empty slot
  pool: FilePatient[]
}
interface FilePatient {
  id; name; age; sex; presentation; complaint; setting; inpatient; portrait   // as Patient, without rotation and role (from the slot)
  caseId: string | null                                 // faculty only: the CyberPatient case
  debrief: Omit<DebriefContent, 'breakdown'> | null     // null = the generic debrief
  readOnly: { slot; diagnosis; onFirstShift; answerKey } // for reference; ignored on upload
}
```
Upload: the file is checked (shape, ids, colours, 6 slots, no patient that belongs to another rotation, phases: tries a whole number 1–5 and debrief true or false), then the Admin lists what changes. Applying it goes live at once (3 Dec; it was one draft change before), and every rule in §3 runs as usual. `readOnly.slot` names: Baseline, Guided, Supervised 1, Supervised 2, Independent 1, Independent 2. A new rotation id adds a rotation; a new patient id adds a patient; a patient left out is removed (with their debrief and first-shift place).

### Show me around (`content.ts`, added 10 Nov)
The charge nurse's first-visit tip and her "Show me around" tour, per learner page. Edited in Admin → Show me around.
```ts
interface TourStop { target: string; text: string }   // target: a data-tour place on that page (TOUR_PLACES)
interface TourPage { tip: string; stops: TourStop[] } // tip '' = no tip; stops [] = no tour on that page
type TourSetup = Record<string, TourPage>             // keys: home, rotations, oncall, progress, library, patient, debrief, account
```
Defaults: `DEFAULT_TOUR`. The learner site reads `tourFor(page)`. Places (`TOUR_PLACES`) exist only where the code has a `data-tour` anchor; some are desktop only (switch, side menu, This week), and the tour skips a place that isn't on screen. A new place needs an anchor first.

### Fixed values (not authored)
- **Competencies, in this order** (every `Scores` array uses it; 16 Nov): History taking, Physical exam, Decision making, Management, Treatment, Documentation. A score is 0–100, or `null` when that patient doesn't test it.
- `TARGET = 80`: the rotation certificate needs all 6 competencies at 80% or more (best visit with each patient).
- No sign-off pass mark (13 Nov): the certificate (every competency at the rotation's target) puts a learner on call.

### Learner data that points at content
These are per learner (`Learner` in `types/index.ts`), not authored, but they hold content ids. That matters when content is removed (§5).
- `attempts: Record<patientId, Attempt[]>`: every finished visit.
- `paused: { id: patientId, … } | null`: the one paused patient.
- `current: rotationId`, `certificates: rotationId[]` (a certificate means on call for that rotation).
- `shift.patients[].id`, `pastShifts[].patients[].id`.

---

## 3. Rules authored content must follow

The authoring tool should check every one of these (rules 1–20) before content can be published, and say which rule failed in plain words.

**Rotations**
1. `id` is unique, lowercase letters only (or with hyphens), and **never changes once learners have used it**. Rename with `name`, not `id`.
2. Exactly **6** rotation patients, in phase order (3 Dec): position 1 Baseline, 2 Guided, 3–4 Supervised, 5–6 Independent. Phase is worked out from position (`phaseOf(index)` with `PHASE_SLOTS` in `src/types/index.ts`: Baseline [0,1), Guided [1,2), Supervised [2,4), Independent [4,6)), so reordering moves patients between phases. (Until 3 Dec: 1–2 Guided, `phaseOf` = position ÷ 2.)
3. Order within the 6 goes from common, foundational presentations to acute or must-not-miss ones. Position 1 is the Baseline patient (Progress compares against the learner's first visit with it); it gets no medical help, so any patient of the rotation can sit there.
4. *Retired 13 Nov:* there is no sign-off patient. (Older files with `signoff` still load: that patient joins the pool, with a warning.)
5. The pool may be empty, but a rotation with an empty pool gives a signed-off learner nothing new on shifts (OB-GYN today). Warn, don't block.
6. `presentations` has 6 entries matching the 6 patients' `presentation`, same order. (It's duplicated today; the authoring tool should write both from the patient, or the learner site should stop using `presentations`. See question A7.)
7. `name`, `blurb` and `objectives` are learner-facing: no diagnosis words unless they're the rotation's topic (for example "upper GI bleed" is fine in an objective; a specific patient's diagnosis isn't).
8. At least one objective. The Rotations page shows the first 4 and "All N objectives".

**Patients**
9. `id` is a slug of the name (`adha-hunt`). If two patients share a name, add a suffix (`john-smith-2`). Never reuse an id.
10. Each patient belongs to **exactly one rotation** and has **exactly one role**. The role must match where it's listed: `rotation` ⇔ in `patients`, `pool` ⇔ in `pool`. No patient is listed in two places.
11. `presentation` is required for rotation patients and must never be a diagnosis ("Chronic abdominal pain", not "Crohn's disease"). Pool patients have `null`: shifts never show the rotation, body system or presentation.
12. `complaint` is the patient's own words from the case file, cut so they never name the condition (Jack Robinson's "…and I think I am having a bad asthma attack" was cut).
13. `setting` is required for **every** patient (changed 9 Nov, Samyak: OnCall is a virtual hospital, so every patient is met somewhere in it). Shift cards show it in place of the rotation; rotation tiles and the patient page show it alongside the rotation. All 145 have one (pool 73, rotation 72, chosen by the case; the pool includes the 12 former sign-off patients since 13 Nov), so a missing setting blocks publishing. Moving a patient between roles keeps its setting.
14. `portrait` is `patients/<id>.png` when an image exists in `app/public/patients/`, otherwise `null`.
15. `sex` should match the case. Known mismatch: Daniela Alcon is recorded as male in an OBGYN case.

**First shift**
16. `firstShift` is exactly 3 pool patients, from a rotation learners typically finish first, each with a `setting`, in a mix of settings (emergency, ward, clinic).

**Looks**
17. A look is optional. When one is given, every colour is a 6-digit hex (blocks otherwise), `learn` passes 4.5:1 with white text and `ink` passes 4.5:1 on `soft`. Its hue should be clearly different from the app navy and from other rotations: under 10° apart warns (Urology and Neurology were already nudged for this; Respirology's blue is close to the navy, still open).

**Never**
18. No diagnosis in any learner-facing field. The diagnosis only appears in the debrief (`happened`, `reading`, the Breakdown). The whole diagnosis blocks; its one core word ("pneumothorax" from "Spontaneous Pneumothorax") warns. Applies to patient fields and to rotation reading (against the diagnoses of that rotation's 6 patients). Objectives are held to it too (Samyak, 9 Nov): all 12 rotations' objectives were reworded in symptom terms ("a patient vomiting blood or passing black stools", not "upper GI bleed"). The check on objectives still only warns, because faculty own the curriculum (F13).
19. No time estimates on patients or rotations. Visits are the only measure.

**Reading** (added 2026-11-09)
21. A rotation's reading list is optional; none means the four generic titles. Each item has a kind (Guide, Reading, Video, Grading or Reference) and a title (blocks without one), a one-line note (warns without one), and an optional link starting with https:// (warns otherwise; the prototype checks the format only). A Reference also has a `source` (blocks without one) and a `year` (warns without one or when it isn't a year), and warns without a link; its note is optional.

**Debriefs** (added 2026-11-09)
22. A written debrief needs What happened (blocks), and every mistake needs what they chose, why it was wrong and what to do (blocks). Every reading item needs a title (blocks). Nothing under What worked or Do better warns. Debriefs may name the diagnosis (rule 18 doesn't apply) and may mention clinical timings (rule 19 doesn't apply). The Breakdown isn't authored here: it comes from the case's answer key.

**Onboarding answers** (added 2026-11-09)
23. Onboarding has at least 2 careers, 2 reasons and 2 weekly time answers. Every item needs a label and no two labels repeat in a list (blocks). A career without the nurse's reply warns. Exactly one reason asks about the placement (blocks). Each time answer's goal is a whole number of patients from 1 to 20 (blocks) and grows down the list (warns). The time answers are the one place learners see time, so rule 19 doesn't apply.

**Certificates** (added 2026-11-09)
24. The certificate heading, the award line and both stamp lines are required (blocks). The award line should include `{target}` (warns without it). No time words (rule 19). A rotation's own title is optional; over 40 characters warns.

**How to score higher** (added 2026-11-09)
25. Answer keys: every item that can cost points in a visit (missed, wrong, not needed) needs a “why it matters” note (blocks); points are whole numbers 0–10 (blocks). A debrief set to hints only with no coaching notes warns.
26. Every reading item (debrief readings and rotation reading lists, except Grading) should be tagged with the competencies it helps (warns).
27. Name patients by their **full name** in learner-facing text (debrief “What happened”, notes, readings): “Nino Akobia has coeliac disease”, never “Ms Akobia” (Samyak, 10 Nov). The learner site already does this everywhere it names a patient. Suggested check: “Mr/Ms/Mrs + surname” in learner text warns.

**Show me around** (added 2026-11-10)
29. A rotation's `target` is a whole number from 50 to 100 (blocks). At least one rotation must be on the site (blocks).
30. The Progress AI prompt can't be empty, and only uses the known placeholders: `{{training_stage}}`, `{{rotations}}`, `{{patients_seen}}`, `{{visits}}`, `{{target}}`, `{{scores}}`, `{{focus}}`, `{{focus_skills}}`, `{{data}}` (blocks). No `{{data}}` or `{{scores}}`, or text after `{{data}}`, warns.
28. Every tour stop needs a line and a place on that page, and a place gets one stop per page (blocks). A tip over 120 characters, a stop over 140, more than 8 stops, an exclamation mark, or a tour whose every stop is desktop only warns. No time words (rule 19).

**Settings** (added 2026-11-09; every patient since 9 Nov)
20. A `setting` is a place, never a clue. It starts with **Emergency**, **Ward** or **Clinic** (“Emergency, Bay 4”, “Ward 3B, Bed 12”, “Clinic room 2”), because the learner site reads “Emergency” as the most urgent patient on a shift. It never names the rotation, a body system or a specialty ward (“Cardiology ward”, “Children’s ward”, “Maternity”). Naming one blocks; another opening word warns. Every setting should be a place in the OnCall hospital (`app/src/admin/hospital.ts`: Emergency Resus 1–3, Bays 1–12, Minors 1–6; Wards 2A–5B with beds 1–24 and side rooms 1–2; Clinic rooms 1–8 and a clinic side room); a setting outside it warns. Choose by the case (how unwell, admitted or not), never by rotation.

---

## 4. How the learner site uses the content

All reads go through `app/src/data/catalog.ts`. Screens never read `cases.json` directly. To swap in real data later, replace this file's top lines (`ROTATIONS`, `PATIENTS`, `FIRST_SHIFT`) and keep the helpers.

| Helper | What it does with the content |
|---|---|
| `ROTATIONS`, `PATIENTS`, `FIRST_SHIFT` | The loaded content. |
| `rotation(id)`, `patient(id)` | Look-ups. `rotation()` falls back to the first rotation for an unknown id; `patient()` returns undefined. |
| `phaseOf(index)` | Position in `patients` → Baseline, Guided, Supervised or Independent (`PHASE_SLOTS`). `phaseIds(r, phase)`, `phaseBefore(phase)` are new (3 Dec). |
| `statusOf(learner, id)` | new, paused, seen, locked (an earlier phase isn't finished) or premium (Free plan, Supervised onwards: Baseline and Guided are free). |
| `doneCount`, `phaseState` | Patients finished per rotation and per phase (`phaseState` now also returns `total` and `complete`, since phases are 1 · 1 · 2 · 2). |
| `rotationScores`, `startScores`, `combinedScores` | Competency scores from each patient's best visit; the baseline is the first visit with the Baseline patient (position 1). |
| `whoToSeeAgain`, `nextPatient` | Suggestions, from the rotation's patients in order. |
| `OnCallBoard` pool | Pool patients of every signed-off rotation, minus ones already seen or on the current shift. "Assign me more patients" adds 3. |
| `materialsFor(rotation)` | Rotation materials: the list written in the Admin (`Material[]`, type in `app/src/types/index.ts`), else `genericMaterials()`, built from `EXAM[rotation.id]` and the first 3 `presentations`. |
| `debriefFor(patient)` | The Admin's debrief (prototype), else the written one, else `genericDebrief(patient)` built from the patient's `presentation`. Returns a copy. |
| `breakdownFor(id, …)` | The answer-key Breakdown, or one built from the debrief. |
| `lookOf(id)`, `rotationVars(id)`, `lookVars(look)` | The rotation's icon and colour, or navy. In the prototype the Admin's saved looks win. |

**Hard-coded content ids in the app** (the authoring tool must keep these, or the code needs a change first):
- `screens/Public.tsx`, `planRotation()`: the default recommended first rotation is `cardio`. A learner's placement is matched to a rotation by **name**.
- `data/catalog.ts`: patches Ali Abbas's portrait (added after the export).
- `dev/scenarios.ts` (demo only): learner scenarios are built from `resp` and `gastro` and their patients by position, plus `adha-hunt`. Demo data, but the demo breaks if those rotations lose patients.
- `data/content.ts`: debrief copy and `EXAM` are keyed by patient and rotation id.
- `screens/OnCall.tsx`, the shift report: the most urgent patient is the first whose `setting` contains “Emergency” (rule 20).

---

## 5. What happens when content changes

The prototype loads content once and assumes it never changes under a learner. In production it will. These are the cases the authoring tool and the platform must handle. Working assumptions are marked; the real answers are questions A1–A8 below.

| Change | What breaks today | Working assumption |
|---|---|---|
| Remove a patient someone has seen | `statusOf` and patient cards read `PATIENTS[id]` and fail on a missing id. Their scores and debriefs vanish. | Never hard-delete. **Retire** the patient: it stays readable for learners who saw it and is hidden from everyone else. |
| Remove the paused patient | The paused visit points at nothing. | Retiring keeps it resumable; the learner can finish it. |
| Swap one of a rotation's 6 | Learners who finished the old one would see a new unfinished patient, and may lose a phase or the certificate. | Changes apply to learners who haven't started the rotation. Learners already in it keep the version they started. |
| Reorder the 6 | Patients move between phases; locks change under the learner. | Same as above: versioned per learner. |
| Add or remove pool patients | Fine. Shifts read the pool live. | Apply immediately. |
| Remove a rotation | Certificates, `signedOff` and `current` point at nothing. | Retire it: earned certificates and on-call status stay; nobody new can start it. |
| Rename a rotation | Fine (ids don't change). Certificates show the new name. | Ask faculty whether issued certificates keep the old name (A6). |
| Edit a complaint, presentation or objectives | Fine. | Apply immediately; log the change. |

---

## 6. Faculty-only data (never sent to the learner site)

- **Diagnosis**: `dx` in `reference/data/case-roster.json`, `diagnosis` in `OnCall_department_rotation_mapping.csv`, and the diagnosis column in `07_Rotation_Curriculum.md`. Faculty need it to build rotations; the learner site must never receive it.
- **CyberPatient case id** (`id` in the roster, `case_id` in the CSV, the `_id` in a case file name). This is how an OnCall patient links to the simulation case. `cases.json` doesn't carry it yet; the authoring tool should store it (proposed field: `caseId`, faculty-only until the dev team decides how the simulation is launched).
- **Case status** (`status` in the roster: active; "verify current QA status" in the CSV). Only active, QA-passed cases should be assignable.
- **Case file** (`reference/data/Adha-Hunt-case.json`, `Steven-Lampard-case.json`): format `{ format, version, exportedAt, case, sections, assets }`. Holds the answer key the Breakdown uses.

Roster entry shape, for the authoring tool's case picker:
```json
{ "file": "Adam-Beach-65f0780491a934d42517c421.json", "id": "65f0780491a934d42517c421", "name": "Adam Beach",
  "age": 32, "sex": "Male", "cat": "Respirology", "inpt": false, "status": "active",
  "dx": "Tuberculosis", "cc": ["I have been coughing for a few weeks."], "mod": "caseSimulation" }
```
Mapping from roster to patient: `name` → `name`, `age` → `age`, `sex` → `sex`, `inpt` → `inpatient`, `cc[0]` (trimmed per rule 12) → `complaint`, `cat` → suggests the rotation, `dx` → stays faculty-only, `id` → `caseId`.

---

## 7. What the authoring tool should do (scope from Samyak, 9 Nov)

Samyak's words: "assign cases, assign rotations, make rotations, add cases, remove cases, whatever we want to do."

**Rotations**
- List rotations in site order; reorder them.
- Create a rotation: name, id (suggested from the name, locked after publishing), blurb, objectives (add, edit, reorder, remove), icon and colour (with the contrast checks in rule 17; none = navy).
- Edit and retire a rotation (§5).

**Cases in a rotation**
- Pick cases from the roster (search by name, category, diagnosis; faculty can see the diagnosis here).
- Place 6 cases in the Baseline, Guided, Supervised and Independent slots (1 · 1 · 2 · 2, 3 Dec); drag to reorder.
- Add and remove pool cases.
- Write or edit each patient's learner-facing fields: presentation, complaint, setting, portrait. **First content job (Samyak, 9 Nov):** give the 58 pool patients without a `setting` one, so their shift cards stop showing an empty location line. Left for the authoring tool on purpose, not fixed in the learner site.
- Show which cases are unassigned, and which are used where.

**Checks and output**
- Run every rule in §3 and show problems next to the field.
- Preview the rotation as a learner sees it (no diagnosis anywhere).
- Export `cases.json` (and the look entries) in exactly the shapes in §2, so the learner site can load it unchanged.

**Also in the first version (Samyak, 9 Nov; was "later")**
- Debrief copy and Breakdown authoring (`content.ts`, `breakdowns.ts`).
- Rotation materials, the reading list per rotation (`EXAM`, `materialsFor()`).
- Shift settings and the first shift.
- Learners, cohorts and plans, including which rotations a cohort gets (A4, A11, A12).
- Site-wide settings: onboarding lists, the 80% target (shown, locked until faculty answer F1).

The page-by-page plan for all of this is `10_Admin_Tool_Brief.md`.

---

## 8. Open questions for the authoring tool

Also in `04_Open_Questions.md`. Until answered, use the working assumption and flag it on screen.

| # | Question | Working assumption |
|---|---|---|
| A1 | Where does the authoring tool live? | **Answered (Samyak, 9 Nov):** an Admin area at `#admin` in the same Vite app (`app/src/admin/`), sharing `src/types/` and `catalog.ts`, reached from the demo bar. |
| A2 | Who authors? | **Answered:** CyberPatient's team only. |
| A3 | Is there review before publishing? | **Answered:** draft → in review → published, one reviewer. |
| A4 | Does "assign rotations" mean choosing which rotations a learner, cohort or institution gets? | **Answered:** yes, learners, cohorts and plans are in the first version. Detail in `10_Admin_Tool_Brief.md` (A11, A12 open). |
| A5 | What happens to learners mid-rotation when a rotation changes? | They keep the version they started (§5). |
| A6 | Do issued certificates keep the rotation name they were issued under? | Yes. |
| A7 | `presentations` duplicates each patient's `presentation`. Keep both, or drop the rotation copy? | The authoring tool writes both from the patient; drop the duplicate later. |
| A8 | Can one case be used in more than one rotation (for example a chest pain case in Cardiology and Respirology)? | No: one case, one rotation, one role (rule 10). |
| A9 | Where does the authoring tool save in the prototype? | **Answered:** the prototype is design only (Samyak, 9 Nov, replacing "shared database"): no database or server. Edits are kept in the viewer's browser and the learner site shows them on load. Developers build the real saving. It still exports `cases.json`. |

---

## 9. Keeping the two chats in step

**Learner-site chat** (this design workspace, changing the website):
- Any change that adds, removes or changes a content field, a rule in §3, a hard-coded id in §4, or how the site reads content: update this file and add a changelog line below in the same task.
- Changes that are only visual (layout, colour, copy that isn't authored content) don't need a line.

**Authoring chat:**
- Read this file, `01_Current_Rules.md` (learner rules) and `07_Rotation_Curriculum.md` (today's rotations) first.
- Treat §2 as fixed. If the tool needs a new field, add it to §2 and the changelog before using it, and tell Samyak the learner site needs to read it.
- Log authoring decisions in `06_Design_Process_Log.md` under an "Authoring tool" section.

---

## Content contract changelog

Newest at the bottom. One line per change: date · what changed · who must act.

- 2026-11-08 · `cases.json` created: 12 rotations, 145 patients, `firstShift`. · —
- 2026-11-09 · `rotationLook.ts` added: per-rotation icon and colours; no look = navy. · Authoring: offer icon and colour per rotation.
- 2026-11-09 · `breakdowns.ts` added: answer-key Breakdown per patient (Adha Hunt from her case file). · Authoring later: Breakdown comes from the case file's answer key.
- 2026-11-09 · Certificates show the rotation name, icon and colour, plus a verification ID (`OC-<ROTATION ID>-…`). · Authoring: rotation ids must stay stable (rule 1).
- 2026-11-09 · This file written as the contract for the authoring tool. · Both chats: read it first.
- 2026-11-09 · Authoring answers: Admin lives at `#admin` in this app (`app/src/admin/`); team-only authors; draft → in review → published; shared database; scope widened to debriefs, materials, shifts, learners, cohorts, plans and settings. New questions A10–A12. · Both chats: read `10_Admin_Tool_Brief.md`.
- 2026-11-09 · Admin links each patient to its CyberPatient case (`caseOf`, faculty-only, in the Admin store, not in `cases.json`), from `app/src/admin/roster.json` (built by `scripts/build_admin_roster.py`; all 145 patients linked via the mapping CSV). The Admin writes `presentations` from the patients on every change (A7 working assumption). Draft rotations may hold empty slots (`''`) inside the Admin; publishing is blocked until all 6 are filled. · Learner site: nothing to change.
- 2026-11-09 · Rule 20 added: shift settings start with Emergency, Ward or Clinic and never give away the rotation or body system; `OnCall.tsx` reading “Emergency” listed as a hard-coded read. The Admin's Shifts page fills settings (suggestions: inpatient → ward, acute words → emergency, else clinic). · Learner site: keep the Emergency/Ward/Clinic vocabulary if the shift report changes.
- 2026-11-09 · How the site reads content: `data/catalog.ts` now starts from `SEED` (the imported `cases.json`) and, in the prototype, overlays the Admin's saved copy (browser storage key `ADMIN_KEY`) when the page loads. Half-edited rotations fall back to their published version. A9 changed: design only, no shared database. · Learner site: import content from `catalog.ts` as before; never read `cases.json` directly.
- 2026-11-09 · Looks and reading become authored: `Material` type added (`types/index.ts`); `materialsFor()` reads the Admin's list, else `genericMaterials()`; `lookOf()` reads the Admin's looks (prototype: browser storage via `catalog.ts`, `ADMIN_LOOKS`, `ADMIN_MATERIALS`). Rule 17 adds the hex and hue checks, rule 18 the core-word warning and reading, new rule 21 (reading items). · Learner site: keep reading through `materialsFor()` and `lookOf()`.
- 2026-11-09 · Rule 18 now also checks objectives against the rotation's diagnoses (warn only, F13). Today: 11 warnings in Gastroenterology, Respirology, Cardiology, Musculoskeletal and OBGYN. · Learner site: nothing to change.
- 2026-11-09 · Debriefs become authored: `content.ts` exports `WRITTEN_DEBRIEFS` and `genericDebrief()`; `debriefFor()` reads the Admin's debriefs first (prototype: browser storage via `catalog.ts`, `ADMIN_DEBRIEFS`) and returns a copy. New rule 22. · Learner site: keep reading through `debriefFor()`.
- 2026-11-09 · Onboarding answers become authored: `content.ts` adds the `Onboarding` type and `DEFAULT_ONBOARDING`; `CAREERS`, `CAREER_REPLY`, `WHYS`, `TIMES` and new `PLACEMENT_WHY` are built from the Admin's copy (prototype: browser storage via `catalog.ts`, `ADMIN_ONBOARDING`) or the default. The placement follow-up now keys on the reason marked `placement`, not on the third reason. New rule 23. · Learner site: read `PLACEMENT_WHY` instead of `WHYS[2]` (done in `screens/Public.tsx`).
- 2026-11-09 · References and certificates: `Material` gets kind `Reference` with optional `source` and `year` (`types/index.ts`); `materialsFor()` shows a reference's "source, year" as its note line. New `CertificateWording` type, `certificateFor(rotation)` and `DEFAULT_CERTIFICATE` in `content.ts` (prototype: the Admin's copy via `catalog.ts`, `ADMIN_CERTIFICATE`); `components/Certificate.tsx` takes a `wording` prop instead of fixed text. New rule 24. · Learner site: pass `wording={certificateFor(r)}` wherever a certificate is drawn (done).
- 2026-11-09 · Shift settings filled: all 58 missing pool-patient settings set in `data/cases.json` (only the `setting` lines changed), chosen by the case. New hospital map `admin/hospital.ts`. Rule 13 now blocks; rule 20 warns for a place outside the hospital map. · Learner site: nothing to change (shift cards already read `setting`).
- 2026-11-09 · Website: `STARTER_REFERENCES` in `data/content.ts` (6 Gastroenterology guidelines, `Reference` kind, raw) are part of a rotation's default materials; `splitMaterials()` separates study tiles from references for the rotation page; mistakes' `chose`/`why`/`should` also feed the spoken explanation and "Ask about this". · Admin: references stay editable in Materials; write mistakes as full sentences.
- 2026-11-09 · Website: the onboarding `times` answers' `visits` now also set the Clinical habits hours target (1 visit = about 1 hour, `HOURS_PER_VISIT` in `data/activity.ts`), so a time answer's label and its visits should agree (for example "1–3 hours" → 3 visits). No field change. · Admin: in Settings → onboarding, say that the visits number is also the learner's weekly hours goal.
- 2026-11-09 · Website: the debrief's "How to score higher" plan reads each competency's breakdown `takeaway` and its missed / wrong / extra items with `note`, plus the debrief `reading` and the rotation's study materials (matched to skills by title words until readings are tagged). · Admin: proposed new optional fields (not built yet): per-criterion coaching notes, readings tagged to competencies, a per-case reveal level. See 13_Sync_Log.md.
- 2026-11-09 · Every patient has a `setting` (Samyak, comment on the prototype): the 84 rotation and sign-off patients got one in `data/cases.json` (only those `setting` lines changed), chosen by the case from the hospital map (outpatients → clinic rooms, infectious → clinic side room, acute → Emergency Resus/Bays/Minors, admitted → ward beds). Rule 13 now requires a setting for every patient (`admin/rules.ts`); `admin/store.tsx` `fitRole` no longer clears it. Learner site shows it on rotation tiles and the patient page. · Admin: the Shifts page only lists pool patients; please add a way to see and edit rotation and sign-off settings (Cases or Rotation editor), using the same hospital picker and rule 20.
- 2026-11-09 · How to score higher, asks (1)–(5) (Samyak: build all five): `DebriefContent` adds `coaching?` (per competency), `reveal?` ('full' | 'hints') and `key?` (answer-key notes and points by criterion id); reading items and `Material` add `skills?` (competency names); `BItem` adds `id?` and `points?`. New `data/scorePlan.ts` `planFor()` builds the plan for the learner debrief and the Admin preview. 17 missing answer-key notes written for Adha Hunt and Shadi Maha (for faculty to confirm); coaching seeded for both; written debrief readings, generic titles and Gastroenterology starter references tagged. Rules 25 (answer-key notes and points, blocks) and 26 (untagged reading, warns). · Learner site: `screens/Debrief.tsx` now calls `planFor()`; `ScorePlan` shows “Your professor’s tip” and a hints-only line.
- 2026-11-09 · Rotation files: one JSON per rotation in `content/rotations/` (§2a), `admin/rotationFile.ts` (export, check, apply), `npm run rotations:export`, Admin upload on Rotations and Download/Copy JSON on each rotation. No content field changed. · Learner site: nothing to change (uploads arrive through Admin storage like any edit).
- 2026-11-09 · Website: Gastroenterology starter references trimmed to ones that don't name a rotation diagnosis (rule 18); the IBD, coeliac, pancreatitis, upper GI bleeding and Blatchford references moved to their patients' debrief `reading` (source and year in the note). New written debriefs: larry-simpson, mary-washington. Rotation files re-exported. No field change.
- 2026-11-09 · Website: rule 18 now covers objectives (Samyak). 17 objectives across 9 rotations reworded in symptom terms in `data/cases.json` (only those strings) and in `07_Rotation_Curriculum.md`; rotation files re-exported. No field change.
- 2026-11-09 · Debrief content (`DebriefContent`, answer key, coaching, reveal) is authored in CyberPatient's separate case authoring tool; the Admin's Debriefs section is hidden (`admin/features.ts`). No field changed; the learner site reads debriefs as before. · Case authoring tool: owns debriefs and answer keys. Admin: none.
- 2026-11-09 · Website: the competency side panel's "Your professor's guidance" also reads each case's breakdown items (`note`, `points`), `coaching[ci]` and `reveal`, and prefers readings whose `skills` include that competency. No field change.
- 2026-11-10 · Website: Current rotation's What you'll practise now shows as many `objectives` as fit beside the map (at least four, often all), not always the first four. Order matters more: put the most important objectives first. No field change.
- 2026-11-10 · Website: the debrief can show any visit, not only the latest (My patients and the patient page link each visit). Same debrief content per patient; scores come from that visit. No field change.
- 2026-11-10 · Website: patients are named by full name in all learner copy (new rule 27); `honorific()` now returns the full name. The nine debriefs' “What happened” lines in `app/src/data/content.ts` were changed from “Ms Hunt”/“Mr Simpson” to full names, and `content/rotations/*.json` were re-exported (`npm run rotations:export`). Admin: consider a warning for “Mr/Ms + surname” in learner text.
- 2026-11-10 · New `TourSetup` (`tour`): the nurse's first-visit tip and Show me around stops per learner page, moved from `screens/Nurse.tsx` to `content.ts` (`DEFAULT_TOUR`, `TOUR_PAGES`, `TOUR_PLACES`, `tourFor()`); `ADMIN_TOUR` in `catalog.ts`. Rule 28. · Website: new pages or places need a `TOUR_PLACES` entry and a `data-tour` anchor. Admin: built (Show me around).
- 2026-11-10 · Website: the `obgyn` rotation's name is now “OB-GYN” (Samyak), in `cases.json` and `content/rotations/obgyn.json`. Id unchanged, no field change. The generated reading title keeps an all-capitals name as is (“Common OB-GYN presentations”).
- 2026-11-10 · Website: saved Admin data from before the OB-GYN rename is renamed as it loads (`renameOld()` in `catalog.ts`, used by `admin/store.tsx`).
- 2026-11-11 · Website: onboarding default answers reworded (clarify pass, no field change): reason "Upcoming placement or new post" → "Upcoming placement or new job" (still the placement reason); replies for Resident or junior doctor ("Good. Use it to stay sharp on the patients you see at work.") and Practising clinician ("Welcome. Each rotation ends with a certificate you can keep."). Admin-saved onboarding answers keep their own wording.
- 2026-11-11 · Website (app-v2): `BItem` adds `should?` (a wrong choice's right answer, shown beside it in the side-by-side Breakdown). Without it the Breakdown pairs a wrong choice with the next missed item in its group. Set on Shadi Maha's final diagnosis ("Medication-related constipation"); the fallback breakdown sets it from the debrief's `should`. New learner-only `data/patientChart.ts` (`chartFor()`): the patient chart shown from the Breakdown; not authored content, no Admin change needed.
- 2026-11-12 · Website (app-v2): Show me around on every page. `TOUR_PAGES` adds `plans`. `TOUR_PLACES` adds `libfilters`, `libitems` (library); `dbscore`, `dbfix`, `dbmap`, `dbread`, `dbnext` (debrief); `setnav`, `set-profile`, `set-practice`, `set-nurse`, `set-sharing`, `set-plan` (account; `setnav` also plans); `plchoose`, `plwhat` (plans); `lockedpath` (oncall, before sign-off). `DEFAULT_TOUR` now has stops for library, debrief, account and plans, and two more for oncall. `tourFor` falls back to `DEFAULT_TOUR` for a page whose saved Admin setup has no stops, and the learner site adds default stops at places a saved setup never mentions. No field change.
- 2026-11-12 · Admin (app-v2): Settings → Onboarding answers now edits `Onboarding.sources` (How did you find us?). A saved setup with no `sources` shows the defaults; saving writes them. Rule 23 adds: at least 2 sources, none blank, no duplicates.
- 2026-11-12 · Admin (app-v2): `Rotation` adds `live?`, `target?`, `signoffPass?` (09 §2); rotation files carry them in `rotation` (`live: true, target: 80, signoffPass: 85` when unset; all 12 files in `content/rotations/` updated; older files without them load as on the site at the defaults). Learner site: `catalog.ts` `targetFor(rid)`, `passFor(rid)`, `isOpen`, `OPEN_ROTATIONS`; `ROTATIONS` still lists unpublished rotations so learners in one can finish it. `Radar` takes `target`. Admin content adds `aiPrompt` (the Progress prompt template; `data/aiPrompt.ts` `DEFAULT_AI_PROMPT`, `AI_PROMPT_FIELDS`, `fillAiPrompt`; learner reads `ADMIN_AI_PROMPT`). Patients' `name` and `age` are now editable in the Admin. Rules 29 and 30 added.
- 2026-11-12 · Website: `debriefFor()` now falls back to the written debrief in code when the saved Admin data has `null` for that patient (`ADMIN_DEBRIEFS?.[id] ?? D[id]`). Donna Williams's debrief added to `content/rotations/gastro.json`. New, code-only for now: `data/historyReview.ts` holds a history review per patient (the recorded conversation, the case's required history items by area: Presenting complaint, The current illness, Past history, Medicines, Social history, Warning signs; and the 13-item communication checklist with sources). Only Donna has one. Not in the rotation file yet; if the Admin should author the required items per patient, add them to §2 first.
- 2026-11-12 · Website: `HistoryReview` gains `coach` (the professor's feedback: `opening`, `keep[]` with question numbers, `work[]` with `title`, `turns`, optional `missing`, `why`, optional `try`, and `takeaway`). Code-only for now (Donna). For histories without a recording, the site builds the same feedback from the case key (required questions not asked, questions not needed); no new authored field.
- **12 Nov · Six competencies.** Documentation removed. Scores are six values in COMPETENCIES order; a debrief's `coaching` and `breakdown` hold six entries. The site trims any seventh entry on read, so older files still load. `content/rotations/gastro.json` updated.
- 2026-11-13 · Website: debrief Direction D. New, code-only (no authored field yet): `data/documentation.ts` (a progress-note review per patient: S/O/A/P sections with yours, model, required elements, an optional written-not-done flag, 9 quality checks and the three score parts; only Donna Williams) and `data/professor.ts` (the professor’s feedback: whole visit and per skill, each point with `refs` to breakdown item texts; Donna’s written, others built from the breakdown and debrief). `data/breakdowns.ts` gains Donna Williams’s answer key (hard-coded id `donna-williams`). Scores stay six long; Documentation isn’t in them. If faculty should author notes or professor points, add the fields to §2 first.
- 2026-11-13 · Website + Admin: **no sign-off patient** (Samyak: "remove the mention of sign off patient from everywhere… the requirement of 80% is hard enough"). `Rotation.signoff` and `signoffPass` removed; `Patient.role` is `'rotation' | 'pool'`; `Learner.signedOff` and `signoff` removed (`certificates` means on call); `SIGNOFF_PASS` and `passFor` removed. The 12 sign-off patients are now pool patients (`presentation: null`), in `data/cases.json` and all 12 files in `content/rotations/` (no `signoff`, no `rotation.signoffPass`). Rule 4 retired; rule 29 checks `target` only. Saved Admin data and older rotation files are converted on load (`catalog.ts` `dropSignoff`; uploads warn). Admin: Sign-off section, column, filter, pass mark field and Look preview removed; the certificate stamp reads "Cleared for · On call" (a saved "Signed off" shows as "Cleared for").
- 2026-11-16 · Website: **Discharge and follow-up is no longer a competency; Documentation is the sixth.** `Scores` keep six values; the sixth now means Documentation (old stored values there are read as Documentation, illustrative). "Physical examination" is renamed "Physical exam" (`COMPETENCIES[1].name` and `.short`). Breakdowns hold five skill entries plus, where the case has one, the note checklist as the sixth: a case's old discharge entry moves into Treatment (home orders, take-home medicines), Management (advice, follow-up) or Decision making (referrals), as `dev/competencyMapAgreed.ts` says. Criterion ids for the sixth entry start `documentation.` (were `discharge.`), so an Admin key edit saved against a `discharge.` id no longer applies. A reading's `skills` must use the new names. `SkillKey` loses `dc`.
- 2026-11-16 · Website: the professor's feedback has one shape, `Feedback<At>` (`read`, `well[]`, `change[]` with `why` and `do`, `next`), for every skill and History. Replaces `ProfSkill { how, points[] }` (kinds keep / moment / next) and History's `coach { opening, keep[], work[], takeaway }`. Code-only, no authored field; see §2 "Professor's feedback". If faculty or the Admin tool show or edit professor feedback, use these four fields and the section names in `SECTION`.
- 2026-11-16 · Website: **Documentation moved onto the agreed criteria (19 §2).** Code-only (`data/documentation.ts`), no authored field yet. `DocReview` is now `fields[]` (chart field: `k`, `tab`, `name`, `yours`, `model`, optional `given`, optional `flag`) and `items[]` (the 10 What-it-covers items: `id`, `n`, `name`, `fields` it reads, `status` met | partly | missing, `points` 6/3/0, `key` = the case-key elements, faculty only), plus `quality` (9 PDQI-9 checks), `parts` and `takeaway`. Removed: `sections`, `els`, `short`. Item ids, stable: `cc`, `bg`, `hyp`, `exam`, `ddx`, `lab`, `fdx`, `mgmt`, `tx`, `dis`. Professor refs for Documentation: `item:<id>` and `note:<field>` (`row:` and `el:` are gone). If the Admin tool authors Documentation keys, it needs per case: each field's model answer and each item's key elements.
- 2026-11-16 · Website: **New optional field on an answer-key item: `unsafe: true`** (`BItem` in `data/breakdowns.ts`). Set it on a choice that could harm the patient, or on a required item whose absence could (a late antibiotic). The learner sees "Unsafe" / "Unsafe to miss" in red, and the professor's point about it leads. Set in the prototype: Donna's IV furosemide; Weak band morphine, the missing cefotaxime and ibuprofen; Strong band once-a-day cefotaxime. The Admin answer-key editor should let a clinician tick it per item. Also: History's `toFix` now counts only required items not found out (communication checks still score but aren't counted).
- 2026-11-16 · Website: **EPA standard (spec 21).** (1) New optional answer-key field `unscored: true` (`BItem`, `data/breakdowns.ts`): the answer key doesn't mark this choice down; it costs no points, but the professor raises it, tagged "Didn't affect your score". (2) Documentation items now carry **key elements** (`elements: { text, field, find }[]`, 2–5 per item) and a `kind` (coverage: items 1–3, 10; reasons: items 4–9); Met / Partly / Missing is judged from them (`judgeItem`), no longer hand-set (`ChartSpec.items` is now `expect`, used only by the check). (3) Each case gets a **Documentation gold standard**: one text per chart field (= the Breakdown's model answer) plus the key elements; Donna's is a draft in `DONNA_CHART`, awaiting a doctor. `npm run gold:check` runs 21 §7's two tests. (4) History checks carry `fn` (AAMC EPA 1 function) and may be `na`; new check ids `signpost`, `redflag`. (5) Professor points may carry `activity`, `level` (correction | developing) and `unscored`. Admin: the answer-key editor should offer `unscored` per item; the Documentation key editor needs key elements per item, each with its field, and the gold standard text per field.

- 2026-11-17 · Website: **Real student attempts** (`data/studentAttempts.ts`, code-only): a patient with a `StudentAttempt` (date, time, report total, happened, scores ex/dm/mg/tx, History review, Breakdown, professor) shows it as its debrief. Not authored in Admin. Also Shadi Maha's `happened` corrected to diltiazem.
- 2026-11-17 · Website: **Coached feedback** (code-only): optional `coached` on `StudentAttempt` (`professor`, `hxCoach`, `takeaways` per competency), the same points reworded as hints for the Coached debrief. When authored later, hint text may never name an answer-key item the learner didn't choose (01 §12).
- 2026-11-17 · Website: **Optional `count` on an answer-key item** (`BItem`, `data/breakdowns.ts`): one row standing for several key items whose names the source lacks ("24 more neurological tests"). It counts as that many missed items in the Coached debrief. Real case keys name every item, so production shouldn't need it. Also: two new Respirology pool patients, `muhanad-kattan` and `emiliano-paris` (ENT cases, placed there so their student attempts open; working assumption), and Muhanad, Emiliano and Melissa Moore student attempts.
- 2026-11-17 · Website: **The differential is three picks** (how the site reads content, no new field): in a Breakdown group titled "Differential diagnosis", each `wrong` item without a `should` is paired with the next `missed` item, which is then shown as its `should` ("In place of …") and not counted as a separate miss. Authors can keep writing wrong and missed rows as before, or set `should` to choose the pairing.
- 2026-11-17 · Website: **New optional field on an answer-key item: `fair: true`** (`BItem`, `data/breakdowns.ts`). On an `extra` (a choice outside the answer key, mainly the learner's own written recommendation): it makes sense for this patient, so the site shows it with a check as "Makes sense · not scored", never as a mistake, and doesn't count it as a fix. Production: whoever judges free-text advice (faculty, or the AI with a check) sets it.
- 2026-11-17 · Website: **New optional field on a professor "What I'd change" point: `areas: string[]`** (`Feedback.change`, `data/professor.ts`), History only. For a point about something never asked (`at: []`), the key-point areas it is about, spelled as the History `key` items' `area` ("The current illness", "Medicines", "Social history", "Warning signs"…). The Coached debrief lights only those areas' "Not asked" bubbles; without it, all of them. Set on the Shadi, Muhanad and Emiliano attempts and the sample review.
- 2026-11-17 · Website: **A professor point can name one row in one Breakdown part** (how the site reads `at`, no new field): an `at` entry "[part title] › [row text]" (`rowRef` in `data/professor.ts`, e.g. "Working diagnosis › Medication-related constipation") matches only that part's row. A plain row text still matches every row with that text. For when two parts share a row (the differential and the working diagnosis).
- 2026-11-17 · Website: **A fixed line per How it reads check: `QUALITY_HOW`** (`data/documentation.ts`, keyed by the nine `QUALITY` names). Shown under a check that is Not yet in Documentation's How it reads. Not authored per patient; renaming a check in `QUALITY` needs the same key here.
- 2026-11-17 · Website: **Two more attempts in `STUDENT_ATTEMPTS`:** `adha-hunt` and `peter-white`, with `transcript: 'sample'` (written, not recorded). Same shape as the others; no new fields.
- 2026-11-17 · Website: **New optional field on a professor "What I'd change" point: `add: boolean`** (`Feedback.change`, `data/professor.ts`). True for a point about something left out (not asked, done, chosen or written); the Coached debrief groups those under "What I’d ask next time" (History) or "What I’d add next time". Built feedback sets it on missed items. Also **`ITEM_HOW`** (`data/documentation.ts`): one fixed line per Documentation item, shown under a Partly done or not-written item no professor point is about.
- 2026-11-17 · Website: **`CHART_TABS`** (`data/documentation.ts`): the live patient chart's tabs in order. A chart field's `tab` must be one of them, spelled the same; the Coached Documentation debrief groups by it.
- 2026-11-17 · Website: **New Documentation chart field `pes`** (Physical Exam tab, "Summary": the exam findings), beside `pe` (now named "Emergent Care Rationale"). The exam item reads both (`fields: ['pes', 'pe']`); a key element with field `pe` is matched against either. A chart where nothing was examined leaves `pes` out. The `hyp` field is named "Hypotheses".
- 2026-11-18 · Website: **New tour page `portfolio`** in `DEFAULT_TOUR` (tip and three stops: `pfshare`, `pfcerts`, `pfover`), for the new Portfolio tab; Progress gains the stop place `better`. The public e-portfolio's page id is now `eportfolio`. No other content field changed.
- 2026-11-17 · Website: **`ITEM_GAP`** (`data/documentation.ts`): per Documentation item, the headline of its generic professor note (Partly done, Not written).
- 2026-11-18 · Website: **Focused debrief voice** (`data/focusVoice.ts`): per student attempt, the professor's read, next, change points (text / why / do, same order as Coached) and Whole visit opening, skill lines and one thing, in a warmer first-person voice; `FOCUS_ITEM_GAP` for the generic Documentation notes. Optional: a patient without it shows its Coached words. Debrief pages no longer show the charge nurse.
- 2026-11-18 · Website: wording pass on professor and summary text (`focusVoice.ts` rewritten; "belly" → abdomen in professor, summary, key-point and model-chart text). No fields changed.
- 2026-11-18 · Website: professor text rewritten to the team's feedback guidance (focusVoice.ts, studentAttempts.ts, historyReview.ts, bands.ts, bandNotes.ts, professor.ts). No fields changed.
- 2026-11-18 · Website: **spoken script** (`data/profSpoken.ts`): per Focused opening, read and point, what the professor says aloud in the walkthrough, keyed by the start of the on-screen text. Not shown on screen.

- 19 Nov · The professor's `next` rule (shown as **My recommendation**, was "Next time") never starts with "Next time,"; the seven written that way in `data/studentAttempts.ts` were reworded. Section headings: What I’d also ask / What I’d also add (were "… next time").
- 2026-11-19 · Professor feedback rule: History taking, Physical exam and Treatment points name the exact missed question, exam or medicine (dose and frequency) in every debrief version; hints stay for Decision making, Management and Documentation (`studentAttempts.ts` Coached sets, `focusVoice.ts`, `profSpoken.ts`). · Authoring: feedback for those three skills names the answer.
- 2026-11-19 · Breakdown `BGroup.title` is one of the fixed case parts in `PART_ORDER` (`breakdowns.ts`), sorted by `keyed()`; all existing Breakdowns renamed (Base exams / Special exams for the physical exam).
- 2026-11-19 · The professor has an identity: `PROFESSOR = { name, intro }` (`data/professorLook.ts`), shown wherever he speaks in the debrief and said as one sentence before his walkthrough. One professor (Professor Bailey) for now; a random set later (11).
- 2026-11-19 · Debrief Reading tab: `data/reading.ts` holds per case `objectives` ({part, items}, from the case file’s `learningObjectives`), optional hand-written `picks` ({kind, title, source, url | body, skill, why}) and `refs` (the case file’s `references` shape, {label, link}). Without picks, `readingFor()` uses `DebriefContent.reading` items by their `skills`, else OnCall’s note per skill. Credits and the two feedback standards are the same for every case.
- 2026-11-19 · Reading simplified: `data/reading.ts` per case holds optional `picks` ({kind, title, source, url, why}) and `refs` ({label, link}); no objectives, no skill notes. Without picks, `readingFor(id, debrief, profName)` uses `DebriefContent.reading` (title, its note as the reason).
- 2026-11-19 · Reading: per case optional `lead` (the professor's first-person line above the readings); `readingFor(id, debrief, first, profName)`.
- 2026-11-19 · Reading: optional `say` per reading (what the professor says about it on the walkthrough). The walkthrough's recorded audio has 9 sections per patient, Reading before Wrapping up.
- 2026-11-19 · Professor feedback text (`do`, spoken lines): a question number never stands alone. Name what was asked or answered and where: "(History taking, question 14)" in written text; "in your history" with no number in spoken lines.
- 2026-11-20 · Reading tab: new per-case `credits.people` (name, credentials?, org, role Authored | Peer reviewed, date, lead? — at most three leads, shown before et al.); placeholder in `data/reading.ts` (`PEOPLE`) for every patient. The professor's readings are picked per visit by AI from the trusted sites only (`TRUSTED` in `data/reading.ts`); a link on any other site is dropped. The rotation's study materials (`materialsFor`, minus References and Grading) now also show on the debrief's Reading tab, so a rotation's reading list reaches the end of every patient in it. `readingFor()` takes the rotation's materials as a fifth argument.
- 2026-11-20 · The charge nurse has a name, Grace, in `data/nurseLook.ts` (`NURSE.name`, `NURSE.role`). Learner copy that introduces or labels her reads it; authored nurse lines (tips, tour stops, career replies) should say "I" and never hard-code another name.
- 2026-11-20 · New site copy: `WARD_LINES` (10 strings, `data/content.ts`), one shown at random under Home's greeting. Plain statements about the hospital; no exclamation marks, no time, nothing about the learner's own progress.
- 2026-11-20 · Library rebuilt from the educational-resources export. New read-only content file `data/library.json` (written by `scripts/build-library.mjs`; shapes in `data/library.ts`: `LibCollection`, `LibArticle`, `LibSection`, `LibBlock`). Not authored in the Admin. Tour places for the Library changed: `libfilters` and `libitems` are gone; `libsearch`, `libshelf`, `libcollections` replace them (`TOUR_PLACES`, `DEFAULT_TOUR.library`). New route ids: `#library-c.<collection slug>`, `#library-a.<article slug>`.
- 2026-11-20 · Library pictures: `LibCollection.cover?` / `covers?` and `LibArticle.thumb?` (paths under `public/library/`, written by `scripts/library-images.py` then `scripts/build-library.mjs`). Not authored in the Admin.
- 2026-11-24 · Show me around: `TourStop.click?: boolean` (`data/content.ts`). On, the tour waits at that stop until the learner clicks the highlighted place, then carries on. Off or missing, the stop plays by itself. No stop in `DEFAULT_TOUR` uses it yet; the Admin's Show me around editor can offer it as a "Wait for a click here" switch per stop.
- 2026-11-24 · Show me around: six new places, `nav-home`, `nav-rotations`, `nav-oncall`, `nav-progress`, `nav-portfolio`, `nav-library` (`TOUR_PLACES`; the menu items, in the side menu on desktop and the bar on phones). Each page's default tour now ends on one, pointing at the next page. A page may now have more than one stop at the same place (Rotations has three on `path`, one per phase). `tourFor()` ignores a saved Admin page whose lines are all pre-24-Nov defaults (`OLD_TOUR_LINES`) and uses today's defaults; a page with any edited line still wins.
- 2026-11-26 · Endocrinology has its own colour (Samyak: "give endocrinology its own colour"): `look` in `content/rotations/endo.json` and `ROTATION_LOOK.endo` (`src/data/rotationLook.ts`) now carry `accent #a24ab0`, `learn #8a3596`, `ink #74297f`, `soft #f6ecf8` (plum; white on learn 6.9:1, ink on soft 7.7:1). No new field; Dermatology is now the only rotation on the app navy. Re-upload endo.json on Admin → Rotations so a saved Admin copy picks it up.
- 2026-11-26 · Reverted the same day: Endocrinology's plum is dropped (Samyak: "too harsh on the eyes"). `endo.json` `look` and `ROTATION_LOOK.endo` are back to `{ image: null }` (the app navy). Nothing to re-upload.
- 2026-11-30 · Foundations (oncall/): new content, `src/simulation/foundations.json`, built from `docs/current/30_Foundations_Content_Student.md` by `npm run foundations:build` (never edited by hand; the doctor approves the wording in doc 30). Shape: `sections[]` of `{ n, title, supports, core, blocks[] }`; a block is `h`, `p`, `ul`/`ol` (`items`), `table` (`head`, `rows`), `flow` (`steps`), `formula`, `quote`, `img` (placeholder: `alt`, `source`, `count`) or a box `example` (`title`)/`avoid`/`remember` with its own `blocks`. A step gets a section by its title (`foundationFor` in `src/simulation/foundations.ts`: History Taking 1, Physical Exam 2, Emergent Care 3, Differential Diagnosis 4, Laboratory Tests 5, Working/Final Diagnosis 6, Management Plan, Hospital Office Management, Hospital Setting 7, every Send Home step and Follow Up 8). The authoring tool should hold these sections as editable content, with a doctor sign-off, and keep the step-title mapping.
- 2026-11-30 · Foundations lectures (oncall/): each section in `foundations.json` gains `lecture: { title, blocks[], say }[]`, its slides (blocks as above) and what the professor says over each, built from the new `docs/current/32_Foundations_Lecture_Scripts.md` (`## N.` a lecture, `### ` a slide, `Say:` the script) by the same `npm run foundations:build`. The build fails if a section has no lecture or a slide has no script. The authoring tool should hold the slides and scripts with the section, with the doctor's sign-off, and later the recorded audio per slide.
- 2026-11-30 · Foundations lectures v2 (oncall/): each slide gains `lines: { text, hl }[]`, its script as sentences, each with the slide points it lights (`hl`: indexes into the slide's points in reading order, a list item, table row, flow step or line; `'all'` runs through them). Set by hand in the new `docs/current/32_Foundations_Lecture_Highlights.json` (per lecture, per slide title, one entry per sentence; 1-based there). The build warns and guesses when a slide's sentence count no longer matches, so update the file whenever a script changes. The authoring tool should let the author pick the point for each sentence.
- 2026-11-30 · Lecture build (oncall/): the highlights file now also decides when each point first appears on its slide (a point waits until the first sentence that lights it), so a point no sentence lights is shown from the start. OLD CARTS' last sentence lights all ten rows (was a second run-through). No new fields. (The lecture scenes added and dropped the same day left nothing in the content.)
- 2026-11-30 · Doc 32 scripts: every point on a slide must be lit by at least one sentence (16 slides gained sentences; their highlights grew to match). A point left unlit comes up with the point before it. No new fields.
- 2026-11-30 · Lecture slides: the highlights no longer decide when a point appears (every point shows from the start); they still drive the highlight, a sequence's rail and a figure's underline. No new fields.
- 2026-11-30 · Briefings (oncall/): the lectures are now "briefings". Doc 32 gains an objective slide ("In this briefing") at the start of each section and loses its four worked-example slides. New doc 33 (`docs/current/33_Rotation_Briefings.md`) holds each rotation's part of each briefing: `## Rotation name` (as the case names it), `### N. Section`, `After the basics:` and `On its own:` (his two openings), then `####` slides with `Say:` scripts whose sentences end in `{n}` (the point lit; `{0}` none, `{2,3}` several, `{*}` all). Built into `foundations.json` as `rotations: { name, parts: { n, after: Line[], alone: Line[], slides: Slide[] }[] }[]`. Only Endocrinology so far. The authoring tool will need a place to write a rotation's briefing parts (per rotation, per section), and the rule that they never name a patient's diagnosis.
- 2026-12-01 · Every step has a briefing (oncall/): new doc 34 (`docs/current/34_New_Briefings_Draft.md`, placeholder content) adds briefings 9 (Orders, fluids and medicines) and 10 (The daily ward round), same format as doc 32 plus a `**Core idea:**` line; built into `foundations.json` with `draft: true` (the Notes tab shows the slides as text). Step to briefing (`foundationFor` in `src/simulation/foundations.ts`): by step title (`BY_TITLE`; General order, Inputs, Medication → 9; Ancillary care → 7), Send home section → 8, every hospital-day (`POD`) step → 10. Step to slide (`slideFor`: `SLIDE_BY_ID`, then `SLIDE_BY_TITLE` for hospital days): which slide "The part for this step" plays. Hospital-day step notes are their own (`DAY` in `profBrief.ts`). The authoring tool will need: per step kind, its briefing and its slide; per step, the professor's note (first visit and hospital day apart).
- **2026-12-01** · Tour places `phase-0`, `phase-1`, `phase-2` added on Rotations (a phase's pips and its two patients); the default Rotations tour's three phase stops use them instead of `path`.
- 2026-12-01 (later) · Which page shows which briefing (oncall/): replaces the morning's entry. Eight briefings only (doc 34's 9 and 10 dropped, its parser off). `src/simulation/foundations.ts`: `HOME` (step title → the briefing that plays there), `playsHere(step)`, `foundationFor(step)` (Send Home → 8; hospital day: Inquiry 1, Physical Exam 2, Laboratory Tests 5, else 7; otherwise `HOME`, Final Diagnosis 6, else 7). By step title as the case names it, never a step id. No per-step professor notes are shown any more. The authoring tool needs only: which page title each briefing plays on, and which briefing every other page title points to (per first visit, hospital day and Send home).
- 2026-12-01 · Rotation briefings (oncall/): doc 33 now holds briefings 1 and 2 for 10 rotations, only from the professor's points (doc 34); a rotation may have parts for some briefings and not others (Urology: 2 only). New in the format: a slide line `Reference: [title](url)` is a link (Cardiology's references), shown underlined and opening in a new tab; `inline()` reads `[text](https://…)` anywhere in slide text. The authoring tool's briefing editor will need a link field.
- 2026-12-02 · Slot order (oncall/): in 5 rotations the patient with the professor's worked-example diagnosis moved to Guided patient 2, swapping with its occupant (cardio, resp, gastro, obgyn, uro; list in 06). No field changed. `content/rotations/` re-exported. · Learner site: nothing to change.
- 2026-12-02 · Library specialty articles (oncall/): new read-only content file `src/data/librarySpecialty.json` (same shape as `library.json`: `collections`, `articles`), written by `scripts/library-docx.py` from a Word document. `LibArticle.skills?: string[]` (new, optional): the competencies an article helps with, by name. New collection slugs: `oncall-specialty-articles`, `specialty-eyes`, `specialty-skin`, `specialty-ent`. Not authored in the Admin. · Learner site: done.
- **2026-12-03** · Rotation structure (oncall/, Samyak): 6 patients are now **1 Baseline · 1 Guided · 2 Supervised · 2 Independent** (was 2 · 2 · 2). No field added or removed and no patient moved: position 1 (was Guided 1) is now Baseline, position 2 (was Guided 2) is Guided. `Phase` gains `'Baseline'`; `PHASES`, `PHASE_SLOTS`, `phaseSize` (types) and `phaseIds`, `phaseBefore` (catalog) are new; `phaseOf` and `phaseState` read the slots. Rotation files: `readOnly.slot` reads "Baseline" and "Guided" for positions 1 and 2 (edited by hand in `content/rotations/`; the Admin's `SLOT_NAMES` in `src/admin/rotationFile.ts` still says Guided 1 / Guided 2, so `npm run rotations:export` would put the old names back until the Admin is redone; `slot` is read-only and ignored on upload). Tour places: `phase-0` … `phase-3` (Baseline, Guided, Supervised, Independent; `phase-3` new, `phase-0` now Baseline). Simulation phase ids: `base` · `guided` · `guidedR` · `sup` · `ind` (were `g1` · `g2` · `g2r`). · Admin: not changed (Samyak will redo it); its Rotations tab still draws three phases.
- **2026-12-03 (later)** · Admin rework (oncall/, Samyak). (1) `Rotation.phases?: Partial<Record<Phase, PhaseSetup>>`, `PhaseSetup { tries: 1–5; debrief: boolean }`, `PHASE_DEFAULTS` (1 · 3 · 2 · 1, debrief on) and `phaseSetup(r, phase)` in `src/types/index.ts`; set in Admin → a rotation → Patients (four phase boxes). Only phases that differ from the defaults are stored. Rotation files carry all four in `rotation.phases` (format version unchanged: optional on upload); `SLOT_NAMES` now says Baseline and Guided, and `content/rotations/` was re-exported. The learner site reads it: the debrief page shows the scores only where a phase's debrief is off; the simulation's tries come from the visit patient's rotation (`profHelp.ts` `setupFor`, `triesFor`). (2) New Admin content `briefings: BriefingEdits` (`src/simulation/briefingEdits.ts`): per-slide edits keyed `"<briefing n>|<rotation name or basics>|<slide index>"` (`title`, `blocks`, `lines`, `motion`, `css`, `image`, `audio`) and uploads (`deck` slides or `motion` CSS, for the basics or a rotation, optionally one patient). `foundations.ts` lays them over foundations.json when the simulation loads (`applyBriefingEdits`); `Slide` gains optional `key`, `motion`, `css`, `image`. The doctor's words in docs 30–33 stay the source; edits replace them for learners. (3) New Admin-only content `emails: EmailTemplate[]` (`src/admin/emailTemplates.ts`), never sent to the learner site. (4) Removed from the Admin content: `aiPrompt` (the learner site keeps `DEFAULT_AI_PROMPT`), `changes`, `version`, `versions`; content saved before is cleaned on load. Edits go live at once (`published` always equals the working copy). A new rotation starts with `live: false`. · Learner site: done (same repo).
- **2026-12-03 (latest)** · Briefing packs (oncall/, Samyak: "just upload the code and it does it automatically"). Admin → Briefings no longer edits slides. `BriefingEdits` gains `packs: BriefingPack[]` (`{ id, name, files, parts: { n, rotation, patient, slides?, css? }[], at, by, on }`); the 3 Dec `uploads` are read as one-part packs (`packsOf`), and `slides` (per-slide edits) now only carries Remake audio's `audio` record. The pack file format and its checks: doc 41 (`readPack` in `src/simulation/briefingEdits.ts`). Pack slides may carry `motion`, `css` and `media` (stored as `Slide.image`). The authoring tool needs: an upload that runs the same checks and stores packs in order, with On/Off. · Learner site: done (same repo).
- **2026-12-03 (phone and tablet)** · Briefing packs carry `phone` and `tablet` CSS (part and slide), next to `css`; `Slide` and `PackPart` gain `phone?` and `tablet?`. They apply at ≤ 640px and 641–1024px wide (`DEVICES`, `slideCss` in `src/simulation/briefingEdits.ts`). `readPack` refuses CSS with a fixed size wider than a phone's or tablet's slide unless that device has its own CSS (`tooWide`). Doc 41, Phone and tablet. The authoring tool's upload must run the same check. · Learner site: done (same repo).
- **2026-12-03 (Treatment and documentation)** · Briefing 9 is Treatment (oncall/): `foundations.json` has 9 sections (`scripts/build-foundations.mjs` checks 9); `foundations.ts` `HOME` adds Medication 9, `DAY` adds Inputs and Medication 9, `playsHere` keeps Send home's Medication on 8. Packs (`briefingEdits.ts` `PackPart`): `briefing` 1–9 or "treatment"; new optional `documentation` (one slide, same shape as a slide; plays after the part's slides; `Foundation.documentation`, `RotationPart.documentation`, `withDoc`), `after` and `alone` (a rotation part's openers, lists of sentences). Slide keys count the documentation slide as the part's next index. Activity "Charting" renamed "Documentation" in `professor.ts`, `studentAttempts.ts`, `bands.ts`.
- **2026-12-03 (scenes)** · Briefing scenes (oncall/): `Slide.scene?: SceneSpec` (`briefingEdits.ts`: `{ kind: 'builtin' | 'steps' | 'chart' | 'columns' | 'alert' | 'focus', name?, head?, items?: { label, text? }[], lines? }`, checked by `readScene`); `PackPart.scenes?: Record<slide title, SceneSpec>` (applied after slides, by title). `BriefingEdits.removedDrafts?: string[]` (Claude Code's draft packs, `briefing-packs/`, listed Off in the Admin until removed). `deckOf` takes an optional rotation part. New dependency `lucide-react` (the Stage Show kit, `src/simulation/stageshow/kit/`).
- **2026-12-03 (Admin briefing player)** · Briefing drafts are one per part (oncall/): id `draft-<folder>/<briefing>/<rotation or basics>` (was one per pack folder; old whole-folder ids in `packs` are ignored). `removedDrafts` holds these ids. The app opened at `#briefing-frame` shows only the Admin's briefing player (`src/admin/BriefingFrame.tsx`, messages in `briefingFrameProtocol.ts`).
