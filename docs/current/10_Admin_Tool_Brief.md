---
title: OnCall Admin (authoring tool) brief
updated: 2026-12-03
status: Current. The plan for the Admin area: who uses it, every page and its states, the data it adds, and the build order. The content shapes it must produce are in `09_Content_Model_and_Authoring.md`, which wins if the two disagree.
---

# OnCall Admin

**What it is.** The area of the OnCall account where CyberPatient's team sets up everything the learner site needs: rotations, the cases in them, reading materials, debriefs, shifts, learners, cohorts, plans and site settings. If the learner site shows it, the Admin is where it's made.

**Decided (Samyak, 9 Nov):**
- **Since 11 Nov the Admin runs from `app-v2/`** (`src/admin/`, port 5181; `app/` is the frozen old prototype). Saves reach the learner app on any app-v2 port in local dev (08_Prototype_Brief).
- Lives at `#admin` in the same app (`app/src/admin/`), sharing `src/types/` and `src/data/catalog.ts`. Reached from the demo bar's **Admin** button.
- Authors are CyberPatient's team only. No institution faculty accounts in v1.
- ~~Every content change goes **Draft → In review → Published**, with one reviewer.~~ **3 Dec: no Review or Publish.** Every edit goes live at once (see §0).
- **Design only.** It shows the interaction; it doesn't need a database or server (Samyak, 9 Nov). Edits are kept in the browser and show on the learner site in the same prototype (see "Saving"). Developers build the real saving. It always exports `cases.json` in the §2 shapes.
- First version covers all of: rotations, cases, materials, debriefs and breakdowns, shifts, learners, cohorts, plans and settings.

---

## 0. The Admin since 3 Dec (Samyak) · wins over the rest of this file

**Pages (left rail): Rotations · Briefings · Emails · Certificates · Show me around · Settings.** Rotations is the first page (`#admin` opens it).

**Removed (code deleted; history in git, commit ce49742 and earlier):** Overview, Cohorts, Learners, AI prompt, Plans (read only), Review, Publish, and the hidden Cases, Shifts, Materials and Debriefs pages with their flags (`features.ts`). The first shift and the hospital list stay on Rotations (`Shifts.tsx` keeps only those two parts). Old links to removed pages open Rotations. The learner site's Progress AI prompt keeps its built-in wording (`data/aiPrompt.ts`); it just isn't editable any more. `people.ts` stays for Settings → Team and the demo learner's plan.

**Edits go live at once.** No drafts, review or version list: `store.tsx`'s `edit()` copies the working copy to `published` on every edit. A **new rotation** starts off the learner site (`live: false`); **Publish** on the rotation puts it on, and is disabled while the rotation has a blocking problem. Unpublish takes it off at once. The role switcher stays for Settings → Team.

**Rotations → a rotation → Patients: four phase boxes** (Baseline 1 patient · Guided 1 · Supervised 2 · Independent 2, `PHASE_SLOTS`). Each box has:
- **Tries at each answer**, 1–5 (defaults 1 · 3 · 2 · 1). 1 = a mistake is pointed out and the learner moves on.
- **Professor's debrief**, on or off (default on). Off: the learner's debrief page shows the visit's scores only (screens/Debrief.tsx), and the professor's out-of-tries line no longer promises a debrief.
- Back to the defaults. Only settings that differ from the defaults are stored (`Rotation.phases`, 09 §2 and §2a).
The Rotations table shows each rotation's tries as "1 · 3 · 2 · 1" and any phase with the debrief off. The simulation reads the setting for the visit's patient (`profHelp.ts` `setupFor`): tries in `useTries`, and the tries line he says.

**Briefings** (`Briefings.tsx`, loads only when opened): the professor's eight briefings in the Guided patient. **No slide editing (Samyak, 3 Dec, later: changes are made in Claude Code and uploaded).** The page has three parts:
- **Upload a briefing pack:** drop or choose the pack's .json file together with any CSS, pictures or clips it names. The pack says which briefing, which part (the basics or a rotation) and which patients, so there's nothing to fill in. It's checked (one sentence says what's wrong, and nothing is saved), then live at once. Download an example pack. Format: doc 41.
- **Packs:** every pack, newest last (the later wins), with what it changes (click to see it), its files, On/Off, Download and Remove.
- **What learners see:** briefing, part and (if a pack is for one patient) As seen by; the slide list; the slide preview with Play the motion and Screen: Desktop · Tablet · Phone (each screen's width and its own CSS); what he says, each sentence with its recording state (Recorded · New recording · Needs a recording) and the points it lights; **Remake audio** per slide or part. Prototype: it waits a moment and marks them recorded; nothing is generated (11, "Briefing audio").
Packs are stored as `briefings.packs` in the Admin content and laid over the doctor's words when the simulation loads (`simulation/briefingEdits.ts`, `foundations.ts` `applyBriefingEdits`).

**Emails** (`Emails.tsx`, `emailTemplates.ts`): every email OnCall sends, in four groups: **Account** (welcome, verify email, password reset, invitation), **Plan and billing** (trial started, trial ending, receipt, plan cancelled), **Progress nudges** from Grace (weekly summary, patient waiting, certificate earned, new shift ready) and **Announcements** (New announcement: blank, to everyone or one plan's learners). Each has From, Subject, Preview line, the email in a small markup (bold, link, heading, list, `{{placeholders}}`) with a toolbar, and an optional button. Preview at desktop or phone width with sample values; warnings for an empty subject or an unknown placeholder. **Send test** and, for announcements, **Send** (with a confirmation) are faked: they add a line to the template's history (11, "Emails"). Emails never reach the learner site.

**Kept as they were:** Certificates, Show me around (Samyak: keep it as it is for now), Settings (onboarding answers, competencies and target, team).

## 1. Who uses it

| Role | Can | Notes |
|---|---|---|
| **Author** | Create and edit drafts, send them for review | Clinical team, content team |
| **Reviewer** | Everything an author can, plus approve or send back, and publish | One reviewer per change; can't approve their own change |
| **Admin** | Everything, plus learners, cohorts, plans and team roles | Small group |

In the prototype a role switcher sits in the Admin's top bar (demo only), so each state can be seen.

## 2. Words and rules on Admin screens

- Faculty-facing: "case", "diagnosis", "rotation", "cohort" are all fine here.
- **Anything a learner will see** (rotation name, blurb, objectives, presentation, complaint, setting, material titles) is checked against the learner rules: no diagnosis, no "case" or "department", no time estimates. Fields like this carry a small **Learners see this** label.
- Diagnoses are shown in a faculty-only style (muted, with a lock icon and "Faculty only") so nobody pastes one into a learner field by mistake.
- Same app colour (navy) and design system as the learner site; the Admin is denser (tables, 14 px body) but uses the same tokens and components. Rotation colours appear only as the rotation's icon and swatch, never as the Admin's chrome.
- Desktop first (1280). At 390 every page is readable and the quick fixes work (edit a field, approve a review); heavy editing (slot drag and drop) can show "Easier on a larger screen" with a tap-to-move fallback.

## 3. Pages

Navigation (left rail), **since 3 Dec: Rotations · Briefings · Emails · Certificates · Show me around · Settings** (§0). Until 3 Dec: Overview · Rotations · Cases · Shifts · Certificates · Show me around · Materials · Learners · Cohorts · Plans · Settings, with Review and Publish at the top right. The table below is the original plan; rows for removed pages are history.

| # | Page | What it does | Key states |
|---|---|---|---|
| 1 | **Overview** | What needs attention: problems found by the checks (§4), changes waiting for review, the 58 pool patients missing a setting, rotations with an empty pool. Last publish. | All clear · problems · waiting for review · never published |
| 2 | **Rotations** | All rotations in site order: icon, name, status, 6/6 slots filled, pool size, problems. Drag to reorder. New rotation. | Default · with problems · draft only (unpublished) · retired shown under "Retired" · empty (no rotations) |
| 3 | **Rotation editor** | Tabs: **Details** (name, id, blurb, objectives) · **Patients** (6 slots in 3 phases, pool) · **Look** (icon, colour, contrast check) · **Materials** · **Preview** (as a learner sees it). | New · editing a draft · in review (read-only for the author) · published with unpublished changes · retired · id locked |
| 4 | **Cases** | Every CyberPatient case from the roster: name, age, sex, category, **diagnosis (faculty only)**, QA status, where it's used (rotation, role) or Unassigned. Search and filter. | All · unassigned · used · not QA-passed (can't be assigned) · no results |
| 5 | **Case editor** (side panel) | The learner-facing patient fields: presentation, complaint (trimmed from the case's own words, with the original shown beside it), setting, portrait, sex. Faculty-only: diagnosis, case id, QA status. | Rotation patient · pool · unassigned · retired |
| 6 | **Shifts** | The pool across all rotations, the first shift (3 patients), and where every patient is seen: a setting for all 145 (filter: shift pool, rotation patients, everyone), picked from the OnCall hospital map. Bulk-fill settings. | Missing settings · all set · first shift invalid |
| 7 | **Debriefs** | Per patient: what happened, what worked, what didn't (chose / why / should), do better, reading; and the Breakdown from the case's answer key. Shows which patients use the generic template. | Written · generic · from case file · illustrative |
| 7a | **Certificates** | What every rotation certificate says (heading, award line, on-call stamp) and each rotation's own title, with a preview. Added 9 Nov from the showcase (T1). | Default wording · own title · signed off or not |
| 8 | **Materials** | Per rotation: the reading list (guide, reading, video, grading), each with title, note, link or file. Also reachable from the Rotation editor's Materials tab. | Has materials · uses generic titles · broken link |
| 9 | **Learners** | Search learners: plan, cohort, current rotation, certificates, on call for. Open one to see progress (read-only), change plan or cohort, reset a rotation. | List · learner detail · no results |
| 10 | **Cohorts** | Institutions and their cohorts: which published rotations each cohort gets, in what order, how many seats, invite link. | List · cohort detail · no rotations assigned (warn) |
| 11 | **Plans** | Free, Trial, Premium, Institution: what each unlocks (shown from `01_Current_Rules.md` §17). Prices. | Read-only in v1 (A12) |
| 12 | **Settings** | Onboarding lists (careers and their replies, reasons), the 6 competencies (fixed), the 80% target (shown, locked until faculty answer F1), team and roles. | Default · locked values |
| 13 | **Review** | Changes waiting for review, grouped by rotation or area: what changed (before / after), who, when, problems. Approve, send back with a note. | Empty · waiting · sent back · approved |
| 14 | **Publish** | What will go live (a diff since the last publish), any blocking problems, Publish. Then: Export `cases.json`. Version history. | Ready · blocked by problems · nothing to publish · published |

## 4. Checks

Every rule in `09_Content_Model_and_Authoring.md` §3 runs live in `app/src/admin/rules.ts`. Each problem has a level, a plain sentence, and a link to the field.
- **Blocks publishing:** rules 1–4, 6, 8–14, 16, 18, 19, and 20 when a setting gives away the rotation. Rule 13 (missing setting) blocks since every patient got one on 9 Nov (pool by the Admin chat, rotation patients by the website chat). A new case placed in a rotation gets a suggested setting from the case; the case editor shows the setting, the hospital list and a suggestion for every role.
- **Warns only:** rule 20 when a setting doesn't start with Emergency, Ward or Clinic; rule 16 when the first shift doesn't mix settings; rule 5 (empty pool), 15 (sex mismatch), 17 (look contrast or hue too close).
- Shown in three places: next to the field, as a count on each row in lists, and in full on Overview and Publish.

## 5. Data the Admin adds

The learner site's shapes don't change. The Admin keeps extra fields alongside them that never reach learners. If a learner-site field is needed, add it to `09` §2 first.

```ts
type Status = 'draft' | 'review' | 'published' | 'retired'

interface Meta { status: Status; updatedBy: string; updatedAt: string; reviewer?: string; note?: string }

// Faculty-only, per patient
interface PatientAdmin { caseId: string; diagnosis: string; qa: 'active' | 'unverified'; meta: Meta }

// Materials (replaces EXAM / materialsFor's generic titles)
interface Material { kind: 'Guide' | 'Reading' | 'Video' | 'Grading'; title: string; note: string; url?: string }

// Cohorts (A4, A11)
interface Cohort { id: string; institution: string; name: string; rotations: RotationId[]; seats: number }

interface AdminContent {
  rotations: Rotation[]; patients: Record<PatientId, Patient>; firstShift: PatientId[]   // = cases.json
  looks: Record<RotationId, RotationLook>
  materials: Record<RotationId, Material[]>
  debriefs: Record<PatientId, DebriefContent>
  admin: { rotations: Record<RotationId, Meta>; patients: Record<PatientId, PatientAdmin> }
  cohorts: Cohort[]
  version: number; publishedAt: string | null
}
```

## 6. Saving

- **Now (prototype):** `app/src/admin/store.tsx` loads today's content from `catalog.ts`, `rotationLook.ts` and `content.ts`, keeps the working copy in browser storage (wrapped so it never breaks), and can export `cases.json`. Edits don't change the learner site yet.
- **Learner site:** on page load, `data/catalog.ts` reads the Admin's saved copy (latest edits, not only published ones) so any change shows for learners. A rotation that's half-edited (an empty slot, no name) shows its last published version instead, so the learner site never breaks. Switching back from the Admin reloads the page.
- **No shared saving:** each viewer of the published prototype has their own copy. Not planned; the prototype is design only.
- **Production (developers):** an API behind sign-in. The roster with diagnoses is served only to the Admin (A10).

## 7. Build order

One page with all its states per task, like the learner site.

1. **Shell + Rotations list** (rail, top bar with role switcher, Review and Publish, checks running). Done 9 Nov.
2. **Rotation editor: Details and Patients tabs** (slots, pool, case picker), plus New rotation. Done 9 Nov.
3. **Cases + Case editor.** Done 9 Nov.
4. **Shifts** (first content job: settings for 58 pool patients). Done 9 Nov.
5. **Rotation editor: Look, Materials, Preview.** Done 9 Nov.
6. **Review and Publish, with export.** Done 9 Nov.
7. **Debriefs and Breakdowns.** Done 9 Nov.
8. **Learners, Cohorts, Plans, Settings.** Done 9 Nov.
9. ~~Wire the shared database~~ Dropped: design only. The learner site reads the Admin's edits from the browser instead. Done 9 Nov.
10. **Overview, Materials (all rotations), Certificates.** Done 9 Nov.

## 7a. How the Rotation editor works (built 9 Nov)

- **Details:** name, blurb and objectives save as you type, as a draft. The id is editable until the rotation is first published, then shown locked. Objectives can be added, reordered and removed; a dashed line marks where learners stop seeing them on the Rotations page (after 4). The side panel lists the Details checks and a count of the Patients tab's checks.
- **Patients:** three phase columns, two slots each. Each filled slot shows the portrait, age and sex, the **diagnosis (faculty only)**, the learner-facing presentation (editable), the complaint, and Change and Remove. Arrows move a patient one slot earlier or later, which can move it between phases. Then the pool, where each pool patient's shift setting can be typed in place.
- **Case picker:** all 159 roster cases, filtered to the rotation's own category by default, searchable by name or diagnosis. Each case shows where it is used. A case from this rotation swaps places with the slot's patient. A new case replaces the slot's patient, who goes back to Unassigned. Cases in other rotations, or not QA-passed, can't be chosen (rule 10).
- **Remove:** a confirmation that says what happens to learners: anyone who saw the patient keeps their visits; nobody new gets them once published (retire, 09 §5).
- **Diagnosis check (rule 18) is live:** each patient's diagnosis comes from the roster, so a presentation, complaint or setting that names it is blocked. Today's content passes.
- **New rotation:** a name, then the editor opens on a Draft with its checks (blurb, objectives, 6 patients).
- Not yet: Look, Materials and Preview tabs; drag and drop (arrows for now); portraits for newly added cases (they show initials); pool settings across all rotations at once (Shifts page).

## 7b. How Cases works (built 9 Nov)

- **List:** all 159 roster cases with age, sex, category, the **diagnosis (faculty only)**, where each is used (rotation and slot, linked) or **Unassigned**, and its checks. Filters: All · Unassigned (14 today) · In the six · Pool · With problems, plus search by name or diagnosis and a category filter.
- **Side panel** (click a name): a faculty-only box (diagnosis, case id, QA, inpatient, sex in the case file), then:
  - **Used:** the learner-facing fields: presentation (not for pool patients), complaint with the case file's words beside it and "Use the case's words", shift setting (pool only), sex (flags a difference from the case file), and portrait (offers the file when one exists in `public/patients/`). Then Open the rotation, or Remove.
  - **Unassigned:** Add to a rotation: choose the rotation (the one matching the category is suggested) and a place (pool or an empty slot). A category mismatch warns but doesn't block.
- The side panel now starts below the prototype's demo bar (shared `.panel` style; no change without the demo bar).

## 7c. How Shifts works (built 9 Nov)

- **Totals:** pool patients, with a setting, missing a setting, and a progress bar.
- **First shift:** the three patients as learners see their shift cards, each with a dropdown of pool patients (setting and rotation shown for faculty). Checks: exactly 3, pool patients, each with a setting, no repeats, and a warning if the settings don't mix.
- **Settings:** every pool patient with their opening words (to judge where they'd be seen) and an editable setting. Show Missing (default), All or Problems, filtered by rotation.
  - **Suggestions:** inpatients go to a ward, complaints with acute words (sudden, severe, can't breathe, bleeding, chest pain…) to Emergency, the rest to a clinic room. One button per row, or "Fill N with suggestions" for everything shown. They're a starting point to review, not an answer.
  - **Bulk:** tick patients, type one setting (with a list of settings already used), Apply.
  - All setting edits fold into one draft change, "Shift settings", for review.
- **Watch:** filling all 58 with suggestions gives 39 clinic rooms, 12 ward beds and 8 emergency bays (with the 3 existing settings). A hospital on-call shift probably wants more ward and emergency patients; faculty should decide the mix.

## 7d. How Review and Publish work (built 9 Nov)

- **A change** is one area: a rotation's details, its patients, the rotation order, the shift settings, the first shift, or one patient's fields. Editing an area again turns its change back into a draft, even if it was waiting or approved, so nothing goes live unseen.
- **Review** (`#admin-review`): tabs Waiting · Drafts · Sent back · Approved, each with its count. Each change card shows who made it, its status, the before and after lines learners would see, any checks on it, and a link to open it.
  - **Author:** Send for review, one by one or all at once. A sent-back change shows the reviewer's note and "Send for review again".
  - **Reviewer or Admin:** Approve or Send back (with a note). Never on their own change. Approve is disabled while the change has a blocking problem.
- **Publish** (`#admin-publish`): a checklist (nothing to fix; every change approved, with what's still waiting and a link to Review), then "Publish version N" with a confirmation. Only a Reviewer or Admin can publish. Publishing saves a copy of what learners see, adds a line to Versions (who, when, what) and clears the change list.
- **What changes for learners:** every before and after line since the last publish.
- **Discard all changes:** puts the working copy back to the live version, after a confirmation.
- **Export:** `cases.json` from the published version or the working copy, in exactly the 09 §2 shape. Diagnoses and case ids are never in it.
- **Prototype only:** the learner site shows the latest edits, approved or not, so you can see a change straight away. In production learners see only published versions. "Start again from the original content" resets everything.
- **Working assumption:** anyone can discard all changes, including other people's (A14).

## 7e. How Look, Materials and Preview work (built 9 Nov)

- **Look:** choose an icon from `app/public/rotations/` (each shows which rotation already uses it) or Initials. Colour: the app navy, or the rotation's own. One main colour works out the three shades (buttons, light tint, text on the tint) so they pass contrast; each shade can be adjusted, with its ratio shown. A sample rotation card updates as you go. Checks: contrast (4.5:1), hex format, and a warning when the colour is close to the navy or another rotation.
- **Materials:** the reading list learners see on Home and the rotation page. It starts as the four generic titles (marked as such); editing any item makes the list the rotation's own. Kind, title, note and an optional link per item; reorder, add, remove, or go back to the generic titles. Checks: title, note, link format, time words, and a rotation patient's diagnosis.
- **Preview:** the rotation's page as a new learner sees it on day one (path with the six patients, the All rotations card, objectives, reading) in its own colour, from the working copy. Desktop or Phone width. Buttons do nothing.
- **Review:** look and reading are their own changes ("Respirology · look", "Respirology · reading"), each with its before and after line and only its own checks.
- **Learner site:** shows the new icon, colour and reading on load, like every other Admin edit.
- **For the developers:** uploading icons and reading files, and checking links really open, are server work (`11_Backend_Handoff.md` §18).

## 7f. How Debriefs work (built 9 Nov; hidden 9 Nov)

**Hidden (Samyak, 9 Nov):** debriefs are written in CyberPatient's separate case authoring tool, so the Admin doesn't show them. Everything below is kept and comes back by setting `SHOW_DEBRIEFS` to true in `app/src/admin/features.ts`. While hidden: no Debriefs in the menu; `#admin-debriefs` and `#admin-debrief-<id>` open the Overview; debrief checks (rule 22, and rules 18, 25 and 26 on debrief text) aren't listed or blocking; the Overview doesn't count written debriefs. Unchanged: the learner site's debrief, the written debriefs in `content.ts`, the `debrief` field in rotation JSON files, and the Debrief tab line on Plans.


- **Debriefs page:** every patient (145), with filters (All, Written, Generic, Answer key connected, With problems), a rotation filter and search. Each row shows the rotation and place, the diagnosis (faculty only), whether the debrief is written or generic, whether the Breakdown comes from a real answer key or a sample, and its checks.
- **Debrief tab:** What happened (may name the diagnosis), What worked, What didn't work (each mistake: what they chose, why it was wrong, what to do), What to do better, and Reading. A patient with no written debrief shows the generic one read-only, with "Write {name}'s debrief", which starts from the generic text with What happened empty. "Go back to the generic debrief" undoes it.
- **Breakdown tab:** read only. The item-by-item Breakdown comes from the CyberPatient case's answer key (only Adha Hunt is connected today), so it's edited in the case, not here. The learner's marks shown are a sample.
- **Answer key and coaching tab** (replaced the read-only Breakdown tab, 9 Nov): how much the plan reveals (Full explanation or Hints only), then each competency in a collapsible row with an optional coaching note and, for a connected answer key, every item with its tag, criterion id, a “why it matters” note (needed on items that cost points) and points (0–10, blank = 1). Beside it, “How to score higher” as a learner sees it with the sample scores. A generic-debrief patient is asked to write the debrief first.
- **Reading tags:** every debrief reading and every reading-list item (Materials tab, except Grading) has “Helps with” toggles for the six competencies.
- **Preview tab:** the learner's Debrief page with sample scores, Desktop or Phone width.
- **Checks (rule 22):** What happened is required; every mistake needs all three parts; every reading item needs a title (these block). Empty What worked or Do better warns. Debriefs don't get the time check (rule 19): a clinical timing such as "review within 48 hours" is advice, not an estimate of the learner's time.
- **Review:** each patient's debrief is its own change ("Adha Hunt · debrief"), with a before and after line per section, or "Generic template → Written debrief".
- **Learner site:** shows the edited debrief on load.
- **In the product,** What worked, What didn't and Do better should be written from each learner's own visit against the answer key (D22); the authored text is the example and fallback (`11_Backend_Handoff.md` §8).

## 7g. How Learners, Cohorts, Plans and Settings work (built 9 Nov)

- **Account changes vs content:** learners, cohorts and the team are account records. Changes apply at once (no Draft → Review → Publish), only the Admin role can make them, and each is logged under "Recent account changes" on Cohorts. Authors and Reviewers see these pages read only.
- **Learners:** 20 illustrative learners. Filter by plan or cohort, search name or email. A learner's panel: plan, cohort, and read-only progress per rotation (patients done, certificate, on call), with "Reset {rotation}" behind a confirmation. A reset clears the visits but keeps certificates (A15). Joining a cohort gives Institution access; leaving one moves the learner to Free (A16).
- **Demo learner:** Priya Raman is the learner the prototype's learner site shows. Changing her plan here shows there on load (the demo bar's Plan still overrides).
- **Cohorts:** grouped by institution: rotations (warns when none), seats used, invite code. A cohort's panel: institution, name, seats (never below the learners already in it), its rotations in order (add, reorder, remove; published rotations only), and the invite link with Copy. A cohort with learners can't be removed. A cohort's rotations aren't applied to the learner site yet (A11).
- **Plans:** read only (A12): what Free, Trial, Premium and Institution unlock (from `01_Current_Rules.md` §17), learners per plan, prices "not set".
- **Settings:**
  - **Onboarding answers** are content: learners read them, so edits go through review like everything else ("Onboarding" on Review, before/after per list). Careers with the nurse's reply, reasons (exactly one asks about the placement), and the weekly time answers with their goal in patients. Rule 23 checks them. The learner site's onboarding shows them on load.
  - **Competencies and target:** the 6 competencies and the 80% target, locked until faculty answer F1.
  - **Team and roles:** name, email, role. An Admin adds, changes roles and removes; the last Admin can't be removed or demoted.
- **For the developers:** `11_Backend_Handoff.md` §3, §4 and §18.

## 7h. How Overview, Materials and Certificates work (built 9 Nov)

- **Overview** is now the Admin's home (`#admin`). Counts at the top (to fix, warnings, waiting for review, drafts) link to Publish and Review. "Your unsent changes" lists the viewer's drafts and sent-back changes. Checks are grouped by where they're fixed (a rotation's reading, a debrief, Shift settings, Certificates…), worst first, three per group, each group linking to its page. Content jobs: pool settings, empty pools, written debriefs, own reading lists. The last three versions.
- **Materials** (all rotations): own list or generic titles, item kinds, how many have links, checks. Each row opens that rotation on its Materials tab (`#admin-rotation-<id>.materials`). A note explains the references faculty still owe (S5).
- **References (S5):** a reading item can now be a **Reference**, with a source (journal, publisher or guideline body), a year and a link. Learners see "Source, year" under its title. Rule 21: no source blocks; no year, an odd year or no link warns. Gastroenterology starts with 6 published guidelines and papers (added by the website chat, `STARTER_REFERENCES`) for faculty to confirm; other rotations have none yet.
- **Certificates (T1):** the wording every certificate shares (heading, award line with `{target}`, the two stamp lines) and an optional title per rotation (40 characters fits one line). Preview by rotation, with or without the stamp. It's content, so edits go through review ("Certificates" on Review). Rule 24. The learner site's certificates (e-portfolio, Progress, Debrief, the certificate pop-up) show it on load. The stamp's "On call" is editable here so S1 (renaming to "shifts") is one change if it's agreed. The habits index on certificates (S8) waits for S7.
- Every Admin page is now built.

## 7i. Rotation JSON files (built 9 Nov)

- **Why:** Samyak keeps one file per rotation (`content/rotations/`), asks for changes to the file, and uploads it.
- **Download:** every rotation's page has **Download JSON** and **Copy JSON**. In the published prototype, Download asks the viewer to confirm the save (the artifact's `downloads` capability, `admin/saveFile.ts`); locally it's a normal download. The same goes for the cases.json export on Publish. The file includes any unpublished Admin edits.
- **Upload:** Rotations → **Upload rotation JSON**. The Admin checks the file and shows either a list of what to fix, or every change it would make (the same before/after lines as Review). **Add as a draft change** records one change, "<Rotation> · imported from JSON", which goes through Review and Publish.
- **What a file can do:** edit the rotation's details, look, certificate title and reading; add, change or remove its patients (and their settings and debriefs); add a new rotation. It can't take a patient from another rotation (remove them there first).
- **Format and rules:** 09 §2a. The usual checks (§3) run on the result.

## 7j. Show me around (built 10 Nov)
- **Asked (Samyak, 10 Nov):** add, edit or remove the charge nurse's "Show me around" stops and the tooltip she shows the first time a learner opens each page.
- **Page:** one tab per learner page (Home, Rotations, Shifts, Progress, Library, Patient page, Debrief, Settings) with its stop count. For each: the **first-visit tip** (empty = none) and the **tour stops** in order. Each stop picks a place from that page's list and says one line; move up, move down, remove; **Add a stop** takes the next unused place. "Go back to today's tour" restores the default. Places hidden on phones are marked "desktop only".
- **Preview:** the tip bubble and the tour card as the learner sees them, stepping through the stops.
- **Review:** one change, "Show me around", with a before and after line per page's tip and tour.
- **Checks:** rule 28 (and 19). The learner site shows the edits on load.
- **Not here:** adding a new place. A place needs a `data-tour` anchor in the code first; then it's added to `TOUR_PLACES`.

## 7k. Rotations hold everything (built 12 Nov)
- **Asked (Samyak, 12 Nov):** unpublish a rotation; edit patient details and the chief complaint inside the rotation (rotation patients and pool); no Shifts page; Materials not separate; Cohorts kept for later; edit the Progress AI prompt; each rotation's target (default 80; the sign-off pass mark went on 13 Nov); everything in the rotation's JSON.
- **Menu:** Overview, Rotations, Certificates, Show me around, AI prompt, Learners, Cohorts, Plans, Settings. Cases, Shifts and Materials are hidden, not deleted (`features.ts`); their links open Rotations.
- **Overview:** a row of rotation cards at the top (icon, name, checks or Unpublished), each opening that rotation; checks and content jobs below as before.
- **Rotation header:** Unpublish (with a confirm) or Publish again; an Unpublished banner. One change, "<rotation> · on the site".
- **Details:** Scores: Target for every competency, 50–100, with Back to the default. One change, "<rotation> · scores".
- **Patients:** each card shows presentation, chief complaint and setting, with Edit details. The pool rows show the chief complaint, an inline setting (hospital list) and Edit; "Fill N missing settings" fills with suggestions. Edit details opens a side panel: faculty box (diagnosis, case id, QA, inpatient), then name, age, sex, presentation (not pool), chief complaint (with the case file's words and a character count), setting, portrait.
- **Rotations page:** the table (Unpublished status), then the First shift (from the old Shifts page) and the hospital's places.
- **AI prompt:** the template in a text box, placeholders you click to insert, a preview with a sample learner, Go back to the original wording, rule 30 checks.

## 8. Open

From `04_Open_Questions.md`: A5–A8 still open; new A10 (roster with diagnoses in the prototype bundle), A11 (cohort rotation subsets), A12 (plan locks editable?), A13 (shift setting mix), A14 (who can discard). Use the working assumption and mark it on screen with a small "Assumption" tag.
