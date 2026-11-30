# Admin → Learners, Cohorts, Plans, Settings

Prototype: `src/admin/Learners.tsx`, `admin/Cohorts.tsx`, `admin/PlansSettings.tsx`, `admin/people.ts` (20 illustrative learners, 4 cohorts, team, activity log — [MOCK]). Brief §7g. Account records: apply at once, **Admin role only**, audit-logged; Authors and Reviewers see them read-only.

## 1. Learners (`#admin-learners`)
- List: name, email, plan, cohort, current rotation, certificates, on call for. Filter by plan or cohort; search name or email (personal data — audit).
- Learner panel: plan, cohort (change: production via billing, never by editing a field), read-only progress per rotation (patients done, certificate, on call), **Reset {rotation}** (confirmation; clears that rotation's visits but keeps certificates — A15; production: keep attempts on record, mark as not counting, D5).
- Joining a cohort → Institution access; leaving → Free (A16).
- Prototype: Priya Raman is the demo learner; changing her plan here shows on the learner site [MOCK].
- States: list · learner detail · no results.

## 2. Cohorts (`#admin-cohorts`) — Planned feature, "kept for later"
- Grouped by institution: rotations (warn when none), seats used, invite code.
- Cohort panel: institution, name, seats (never below learners in it), its rotations in order (add, reorder, remove; published only), invite link with **Copy**. A cohort with learners can't be removed.
- "Recent account changes" log.
- Cohort rotations are **not applied** to the learner site yet (A11).

## 3. Plans (`#admin-plans`) — read only (A12)
What Free, Trial, Premium and Institution unlock (from rules §17 / PRODUCT_REQUIREMENTS §3), learners per plan, prices "not set".

## 4. Settings (`#admin-settings`)
- **Onboarding answers** (content → review, "Onboarding"): careers with the nurse's reply; reasons (exactly one asks about the placement); weekly time answers with their goal in visits; sources. Rule 23.
- **Competencies and target**: the 6 competencies (fixed) and the 80% default target, locked until faculty answer F1 (per-rotation targets live in the rotation's Details).
- **Team and roles**: name, email, role. Admin adds, changes roles, removes; the last Admin can't be removed or demoted.
