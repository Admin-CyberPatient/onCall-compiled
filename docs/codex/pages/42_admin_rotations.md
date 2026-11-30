# Admin → Rotations (list, editor, first shift, places, JSON)

Prototype: `src/admin/Admin.tsx` (list), `admin/RotationEditor.tsx` (Details, Patients), `admin/RotationTabs.tsx` (Look, Materials, Preview), `admin/RotationJson.tsx`, `admin/rotationFile.ts`, `admin/Shifts.tsx` (first shift + places, now on this page). Brief §7a, §7e, §7i, §7k. Routes `#admin-rotations`, `#admin-rotation-<id>.<details|patients|look|materials|preview>`.

## 1. Rotations list
- **Table** in site order: icon, name, status (Draft · In review · Published · Retired · **Unpublished**), "6/6" slots filled, pool size, problems count. Reorder (drag; arrows fallback) → one change "Rotation order". **New rotation** (asks a name → editor on a Draft with its checks: blurb, objectives, 6 patients). Retired shown under "Retired". Empty: no rotations.
- **Upload rotation JSON**: validates the file → either a list of what to fix or every change it would make (before/after lines) → **Add as a draft change** ("{Rotation} · imported from JSON"). A file can edit details, look, certificate title, reading; add/change/remove its patients (settings, debriefs); add a new rotation; it can't take a patient from another rotation. Format: 09 §2a.
- **First shift** (moved from the old Shifts page): the three patients as learners see their shift cards, each a dropdown of pool patients (setting and rotation shown for faculty). Checks: exactly 3, pool patients, each with a setting, no repeats; warning if settings don't mix. One change "First shift".
- **The hospital's places**: the list of settings used by pickers.

## 2. Rotation editor
Header: icon + name + status; **Unpublish** (confirm) / **Publish again**; Unpublished banner (one change "{rotation} · on the site"); **Download JSON** / **Copy JSON** (includes unpublished edits). Tabs: **Details** · **Patients** ("{filled} of 6") · **Look** · **Materials** · **Preview**; each tab shows a dot when it has problems; side panel lists the tab's checks.

### 2a. Details
Name, id (editable until first publish, then locked), blurb, objectives (add, reorder, remove; a dashed line after item 4 marks where learners stop seeing them). Save as you type → draft. **Scores**: Target for every competency, 50–100, "Back to the default" (80) → change "{rotation} · scores".

### 2b. Patients
Three phase columns (Guided · Supervised · Independent), two slots each. Filled slot: portrait, age, sex, **diagnosis (faculty only)**, presentation, chief complaint, setting; **Edit details**, **Change**, **Remove**; arrows move a patient one slot earlier/later (can cross phases). **Pool** rows: chief complaint, inline setting (hospital list), Edit; "Fill N missing settings" with suggestions (inpatient → ward; acute words — sudden, severe, can't breathe, bleeding, chest pain… → Emergency; else clinic room).
- **Case picker**: all roster cases (159), filtered to the rotation's category by default, search by name or diagnosis, shows where each is used. Same-rotation case swaps places; a new case replaces the slot's patient (who returns to Unassigned). Cases in other rotations or not QA-passed can't be chosen (rule 10).
- **Remove** confirmation explains: anyone who saw the patient keeps their visits; nobody new gets them once published.
- **Edit details** side panel: faculty box (diagnosis, case id, QA, inpatient), then name, age, sex (flags a difference from the case file), presentation (not pool), chief complaint (with the case file's words, "Use the case's words", character count), setting, portrait.
- Diagnosis check (rule 18) live: a learner field that names the diagnosis is blocked.

### 2c. Look
Icon from the icon set (shows which rotation uses each) or Initials. Colour: Segmented **Navy** | **Own**; one main colour computes three shades (buttons, light tint, text on tint) passing 4.5:1; each shade adjustable with its ratio shown; sample rotation card updates live. Checks: contrast, hex format, warning when close to navy or another rotation. Change "{rotation} · look".

### 2d. Materials (reading)
Starts as the four generic titles (marked); editing any item makes the list the rotation's own. Per item: kind (Guide · Reading · Video · Grading · **Reference**), title, note, optional link; Reference adds source (required), year, link (rule 21); "Helps with" toggles for the six competencies (except Grading). Reorder, add, remove, "Go back to the generic titles". Checks: title, note, link format, time words, a rotation patient's diagnosis. Change "{rotation} · reading".

### 2e. Preview
The rotation page as a new learner sees it on day one (path with six patients, All rotations card, objectives, reading) in its colour, from the working copy. Segmented Width **Desktop** | **Phone**. Buttons do nothing.

## 3. Backend
`PATCH /api/admin/rotations/:id`, `/patients/:id`, `/first-shift`, `/places`; `POST /api/admin/rotations`; `PUT /api/admin/rotations/order`; `GET …/export.json`; `POST /api/admin/import/rotation`; uploads for icons (Planned).
