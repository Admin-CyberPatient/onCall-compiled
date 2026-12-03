# Rotation files

One JSON file per rotation, with everything about it: name, blurb, objectives, whether it is on the learner site (`live`), its target (`target`, default 80), look, certificate title, reading list, and every patient (the 6 in order and the shift pool) with their setting, presentation, chief complaint (`complaint`, their opening words) and written debrief.

## How to use them

1. **Change a file.** Edit it yourself, or ask Claude: "update `gastro.json`: …".
2. **Upload it.** In the Admin, go to **Rotations → Upload rotation JSON**. The Admin checks the file and lists what will change before anything happens.
3. **Add it as a draft change.** It goes through **Review → Publish** like any other edit. Once published, the learner site shows it.

To get a rotation's current file from the Admin (with any edits made there), open the rotation and use **Download JSON** (the published prototype asks you to confirm the save; **Copy JSON** works anywhere). Save it here to keep this folder current.

## Rules for the file

- `rotation.id` and patient `id`s are lowercase words joined by hyphens (`gastro`, `adha-hunt`).
  - A new rotation `id` adds a rotation.
  - A new patient `id` adds a patient.
  - A patient left out of the file is removed from the rotation.
- `patients` always has 6 entries in order: Baseline, Guided, Supervised 1, Supervised 2, Independent 1, Independent 2 (3 Dec: was Guided 1, Guided 2). Use `null` for an empty slot. The Baseline patient is always the first.
- `setting` is a place in the OnCall hospital: "Emergency, Bay 4", "Ward 3B, Bed 12", "Clinic room 2".
- `presentation` never names the diagnosis. Learners see it before the visit.
- `debrief: null` uses the generic debrief.
- `reading` is the list learners see. Leaving it the same as the generic titles keeps it generic.
- `readOnly` (slot, diagnosis, first shift, answer key) is for reference. Uploading ignores it.
- `caseId` and `readOnly.diagnosis` are faculty-only. The learner site never shows them.

The full format and the content rules are in `docs/current/09_Content_Model_and_Authoring.md` (§2a and §3). The Admin runs the same checks on upload as on any other edit.

## Regenerating from the code

From `app/`, run `npm run rotations:export`. It rewrites every file here from the content in code (`cases.json`, `content.ts`, `rotationLook.ts`). It doesn't know about edits that exist only in the Admin, so download those first.

There is no sign-off patient (13 Nov): the certificate puts a learner on call. An older file that still has `signoff` or `signoffPass` uploads fine; that patient joins the pool and the pass mark is ignored, with a warning.
