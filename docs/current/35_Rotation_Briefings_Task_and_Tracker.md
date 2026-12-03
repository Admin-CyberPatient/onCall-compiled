---
title: Rotation briefings, task for Claude Code and content tracker
date: 2026-12-01
status: Live. Written in the claude.ai Project chat with Samyak on 1 Dec. §2–§4 are the task. §5 is the tracker: keep it current every time content is added or arrives.
---

# Rotation briefings: task and tracker

## 1. Why this exists
Each briefing in Guided patient 2 has two parts: **the basics** (doc 30 → doc 32 slides, the same in every rotation) and a **rotation part** (doc 33). Doc 33's only rotation so far, Endocrinology, was **drafted by Claude**, not by the doctor. Samyak (1 Dec): remove that and use only what the doctor and professor gave us.

What we have from them:
- `30_Foundations_Content_Student.md`: the basics (8 sections). Doctor-approved. Already built.
- `34_Rotation_Guide_History_and_Exam.md`: the professor's history and physical exam points for 12 body systems. **This is the only rotation-specific content we have.** It covers briefings 1 and 2 only.

## 2. The rule
1. A rotation part may contain **only** content from doc 34 (or later documents from the doctor or professor). Nothing Claude wrote from general knowledge.
2. Turning the professor's points into slides and `Say:` scripts is allowed: group points onto slides, write the segues, ending with one or two spoken sentences on what the part covers (no objective slide, 2 Dec), explain a point in plain words. **No new clinical facts, examples, tables or numbers** beyond the points. If a script needs one, leave it out and note it in §6.
3. Keep the professor's wording on the slides. Scripts may rephrase it, never change its meaning.
4. Where we have nothing, there is **no rotation part**: the briefing plays the basics only. Never fill a gap with a draft.

## 3. The task, in order
1. **Read** this file, doc 34, doc 33 (its "How this file is used" format) and 01 §7 (briefings).
2. **Take out the Claude-drafted Endocrinology part** (all 8 sections). Don't delete it: move it to `docs/_archive/33_Endocrinology_draft_removed_1Dec.md` and log it in `06` (dropped work is kept).
3. **Check the build handles missing sections.** 01 §7 says a rotation with no part plays the basics alone. Now a rotation will have parts for briefings 1 and 2 but not 3–8. Make sure briefings 3–8 then play the basics only (the first time, as today), with no empty rotation slide and no "now let's look at [rotation]" segue. Say what you change before changing it.
4. **Write the rotation parts for briefings 1 and 2** in doc 33, from doc 34, for every rotation marked "Build" in §5. Two or three slides each, in doc 33's format, with `{n}` pointers.
5. **Rebuild and check:** `npm run foundations:build`, then play Daniel Carter (Endocrinology) in `oncall/` through briefings 1–8 and confirm: 1 and 2 show the professor's Endocrine points; 3–8 show the basics only.
6. **Update the tracker (§5)**, 01 §7 (rotation parts come only from the doctor or professor), `06`, `09` changelog if the file format changes, and add a sync log entry.

Work in `oncall/` (CLAUDE.md). The content files are in `docs/current/` of the design workspace.

## 4. Which system goes with which rotation
Rotation ids are the files in `content/rotations/`. Use the rotation's own name as the `##` heading in doc 33.

| Rotation (id) | Name in doc 33 | Doc 34 section to use | Briefing 1 History | Briefing 2 Exam |
|---|---|---|---|---|
| cardio | Cardiology | Cardiovascular | Build (include its reference link) | Build (include its reference link) |
| resp | Respirology | Respiratory | Build | Build |
| gastro | Gastroenterology | Digestive | Build | Build |
| msk | Musculoskeletal | Musculoskeletal | Build | Build |
| neuro | Neurology | Neurological | Build | Build |
| endo | Endocrinology | Endocrine | Build (replaces the draft) | Build (replaces the draft) |
| derm | Dermatology | Skin | Build | Build |
| obgyn | OB-GYN | Reproductive | Build | Build |
| uro | Urology | Urinary | **Missing** (professor wrote exam only) | Build |
| eyes | Ophthalmology | Special senses: **only** the Vision history point and the Eyes and Focused eye examination points | Build (eye points only) | Build (eye points only) |
| peds | Pediatrics | None | Missing | Missing |
| surgery | Surgery | None | Missing | Missing |

Ophthalmology is held (cases in review). Build it anyway so it's ready; it's not shown while the rotation is unpublished.

Not used yet: Hematologic, Lymphatic and immune, and the rest of Special senses (hearing, dizziness, smell and taste, ears, nose). No rotation needs them today. ENT is a short module without its own rotation file.

## 5. Tracker (keep this current)
Legend: **Built** = in doc 33 and the build · **To build** = we have the content, not built yet · **Missing** = waiting on the professor · **Basics only** = no rotation part planned yet.

| Rotation | 1 History | 2 Exam | 3 Stable? | 4 Reasoning | 5 Labs | 6 Diagnosis | 7 Management | 8 Discharge |
|---|---|---|---|---|---|---|---|---|
| Cardiology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Respirology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Gastroenterology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Musculoskeletal | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Neurology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Endocrinology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Dermatology | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| OB-GYN | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Urology | Missing | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Ophthalmology (held) | Built (1 Dec) | Built (1 Dec) | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Pediatrics | Missing | Missing | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |
| Surgery | Missing | Missing | Basics only | Basics only | Basics only | Basics only | Basics only | Basics only |

## 6. What's missing (ask the professor or doctor)
**Rotation parts**
- Urology: history taking.
- Pediatrics: history and exam (birth, growth, development, feeding, immunisations).
- Surgery: history and exam (acute abdomen, trauma first look). Open: could it borrow Digestive and Musculoskeletal instead? Samyak to decide.
- OB-GYN: pregnancy-specific history and exam (3 patients are pregnant; Reproductive has one line on it).
- Endocrinology: the rotation's depression and sleep apnea patients aren't covered by the Endocrine points.
- Reference links: only Cardiovascular has them.
- Briefings 3–8 for every rotation: nothing rotation-specific exists. OPEN: will the professor write these, or do rotation parts stay history and exam only? (Asked 1 Dec, not answered.)

**The basics (from doc 30)**
- Prescribing (drug, dose, route, frequency, duration, allergies, interactions, renal dosing).
- Writing orders: admission orders, inputs (IV fluids, blood), home orders.
- Documentation during the case: history summary, hypotheses, rationale per decision, supports/rejects per lab, SOAP progress notes.
- The hospital day: choosing the setting, daily review, repeat vs new orders.
- Consultations; imaging; communication (optional).

**Parked**
- The kidney lecture (doc 29), for the rotation that needs it.
- Hematologic and Lymphatic/immune points (doc 34).

**Placeholders**
- Every image in doc 30 is a third-party photo: replace before launch.

## 7. Change log
- 2026-12-01: file created (claude.ai Project chat). Endocrinology draft marked for removal; history and exam parts to build for 10 rotations.
- 2026-12-01: Endocrinology done (website chat, `oncall/`). Claude's draft of all 8 parts archived to `docs/_archive/33_Endocrinology_draft_removed_1Dec.md`. Doc 33 Endocrinology now has only §1 and §2, three slides each: an objectives slide, then the professor's Endocrine points word for word (History: symptoms; context. Exam: vital signs and the thyroid; signs elsewhere); the scripts say them in plainer words with nothing added. Briefings 3–8 play the basics only (the player already falls back when a part is missing). `npm run foundations:build`: Endocrinology 2 parts, 6 slides. The other rotations are still To build.
- 2026-12-01: every rotation with the professor's content built (website chat, `oncall/`): briefings 1 and 2 for Cardiology, Respirology, Gastroenterology, Musculoskeletal, Neurology, Dermatology, OB-GYN and Ophthalmology; briefing 2 only for Urology. Same shape as Endocrinology: an objectives slide, then his points word for word on two slides (Ophthalmology: one, it has only the eye points); the scripts say them in plainer words with nothing added. Cardiology's two reference links are on its slides (a `Reference: [title](url)` line, opens in a new tab). Built: 10 rotations, 19 parts, 55 slides. Pediatrics and Surgery stay Missing; briefings 3–8 stay basics only everywhere. Only Endocrinology can be played in the prototype today (Daniel Carter); the others are in `foundations.json` for when their patients have a visit.
- 2026-12-02: the professor's body-system notes for reasoning, management and documentation (zip, 2 Dec) organised in doc 36 for briefings 3–8, with a review page. Not built: most teach through a named diagnosis that a rotation's patient has, or that none of them has (doc 36 §2, 04).
- 2026-12-02: draft slides for briefings 3–8 (doc 37): 45 parts across 10 rotations, general points only, in doc 33's format. On the review page; not in the prototype until approved.
- 2026-12-02 (later): Samyak asked for everything on slides, unfiltered. Doc 37 replaced with all 251 points (156 slides), doc 38 added for documentation (36 slides); general-only draft archived.
