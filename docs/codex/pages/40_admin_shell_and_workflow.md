# Admin: shell, roles and the content workflow

Prototype: `src/admin/Admin.tsx` (shell, nav, routing), `admin/store.tsx` (`useAdmin`, localStorage `oncall-admin-v3`), `admin/rules.ts` (checks), `admin/diff.ts` (before/after lines), `admin/features.ts` (hidden pages), `admin/people.ts` (illustrative account records). Brief: `docs/current/10_Admin_Tool_Brief.md` (§7k is the latest menu). Routes `#admin`, `#admin-<page>`, `#admin-rotation-<id>.<tab>` (production `/admin/*`, staff sign-in, SSO suggested, internal only — Must).

## A. Who and what
| | |
|---|---|
| Purpose | Where CyberPatient's team sets up everything the learner site shows. |
| Roles | Author · Reviewer · Admin (PRODUCT_REQUIREMENTS §2.2). No institution faculty in v1. Prototype role via "Viewing as" switch [MOCK, delete]. |
| Words | Faculty-facing: "case", "diagnosis", "cohort" allowed. Learner-visible fields carry a **Learners see this** label and are checked against learner rules. Diagnoses shown in a faculty-only style (muted, lock icon, "Faculty only"). |
| Look | Same tokens/components as the learner site, denser (tables, 14px body). Navy chrome; rotation colours only as icon/swatch. Desktop first; at 390 every page readable, quick fixes work; heavy editing may say "Easier on a larger screen". |

## B. Shell
- **Left rail** (current menu, 12 Nov): **Overview · Rotations · Certificates · Show me around · AI prompt · Learners · Cohorts · Plans · Settings**. Hidden by flags (links open Rotations/Overview): Cases (`SHOW_CASES_PAGE`), Shifts (`SHOW_SHIFTS_PAGE`), Materials (`SHOW_MATERIALS_PAGE`), Debriefs (`SHOW_DEBRIEFS`). Each nav item has a "does" list used in its empty/help text.
- **Top bar**: page title, **Review** (count badge of waiting changes) and **Publish** at the top right; "Viewing as" role switch [MOCK]; "Prototype: start again" [MOCK].
- Checks run live everywhere: next to fields, as counts on list rows, in full on Overview and Publish.
- Mark working assumptions on screen with a small "Assumption" tag.

## C. Content workflow (Must on the server)
1. Any edit creates or updates the area's **change** as **Draft** (areas listed in DATABASE_SCHEMA §3). Editing again returns it to Draft even if it was waiting or approved.
2. Author: **Send for review** (one or all). Sent-back changes show the reviewer's note + "Send for review again".
3. Reviewer/Admin: **Approve** or **Send back** (note required). Never on their own change ("A reviewer can't approve their own change"). Approve disabled while the change has a blocking problem.
4. **Publish** (Reviewer/Admin): only when every change is approved and nothing blocks → "Publish version N" with confirmation → snapshot + version line, change list cleared.
5. **Discard all changes** (confirmation) → working copy back to the live version (anyone, A14).
6. Account records (learners, cohorts, team) skip the workflow: apply at once, Admin only, audit-logged ("Recent account changes").
Prototype only: the learner site shows the latest edits (approved or not) so changes can be seen immediately; production learners see only published versions.

## D. Checks
Rules 1–30 (`09_Content_Model_and_Authoring.md` §3, `admin/rules.ts`). Blocking vs warning per DATABASE_SCHEMA §5. Each: level, plain sentence, link to the field.

## E. Acceptance
TESTING.md §T-ADMIN.
