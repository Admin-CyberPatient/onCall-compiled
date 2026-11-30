# Admin → hidden pages (Cases, Shifts, Materials, Debriefs)

Built 9 Nov, hidden by flags in `src/admin/features.ts` (all `false`). Their links open Rotations (Debriefs → Overview). **Do not build for v1 unless the team turns them back on** (NEEDS CLARIFICATION). Kept here so nothing is lost. Brief §7b, §7c, §7e, §7f.

| Page | Flag | What it did | Where it lives now |
|---|---|---|---|
| **Cases** (`admin/Cases.tsx`) | `SHOW_CASES_PAGE` | All 159 roster cases: age, sex, category, diagnosis (faculty only), where used / Unassigned, checks; filters All · Unassigned · In the six · Pool · With problems; side panel to edit learner-facing fields or add an unassigned case to a rotation (category mismatch warns). | Case picker + Edit details in the rotation editor |
| **Shifts** (`admin/Shifts.tsx`) | `SHOW_SHIFTS_PAGE` | Totals (pool, with/missing setting), first shift, settings for every pool patient with suggestions and bulk apply; all edits fold into "Shift settings". | First shift + places on Rotations; pool settings inline in each rotation |
| **Materials** (all rotations) | `SHOW_MATERIALS_PAGE` | Own list vs generic per rotation, kinds, links, checks; row opens the rotation's Materials tab; note on references faculty owe (S5). | Rotation editor → Materials |
| **Debriefs** (`admin/Debriefs.tsx`) | `SHOW_DEBRIEFS` | Per patient: What happened, What worked, What didn't (chose/why/should), Do better, Reading; Answer key and coaching tab (reveal Full/Hints, coaching notes, item points 0–10, "why it matters"); Preview; rule 22. | Written in CyberPatient's separate case authoring tool |
