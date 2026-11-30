# Tasks (ordered)

Do them in order; each is independently testable. Field key: **Obj** objective · **Where** pages/components · **Do** instructions · **Dep** dependencies · **Out** deliverables · **AC** acceptance criteria · **Test** testing.

**Definition of done (every task):** type-check passes (`tsc -b`), lint clean, unit/E2E tests for the AC written and green, renders correctly at 1280 and 390 (and 320 without sideways scroll) in light and dark, keyboard and screen-reader checked for new UI, reduced motion respected, no learner-facing string breaks the language rules (PRODUCT_REQUIREMENTS §4.1), no diagnosis outside the debrief, docs updated if behaviour differs.

---

## P0 Setup
**T-001 Repository and toolchain.** Obj: production app skeleton. Do: React 18 + TS + Vite + React Router (unless the team names another stack), CSS Modules, ESLint, Prettier, Vitest, Playwright; path aliases `components/ screens/ data/ types/ state/ styles/ admin/`. Dep: –. Out: repo, scripts `dev build test e2e typecheck`. AC: `npm run dev` serves a page; `npm test` runs. Test: CI smoke.
**T-002 CI.** Do: pipeline running typecheck, lint, unit, e2e (headless), build. Dep: T-001. AC: PRs blocked on failure.
**T-003 Environments and config.** Do: `.env` for API base, Stripe publishable key, feature flags (Admin hidden pages, debrief version), staff origin. Dep: T-001. AC: config read in one module; no secrets in the client.
**T-004 Router and route table.** Do: routes from ARCHITECTURE §4.2 with lazy screens; auth guard placeholder; 404 page. Dep: T-001. AC: every route renders a placeholder; unknown route → 404.
**T-005 Port shared types.** Do: copy `src/types/index.ts`; update competencies to six; add API DTO types from API_SPECIFICATION. Dep: T-001. AC: types compile; no `any` in DTOs.

## P1 Design system
**T-010 Tokens and global CSS.** Where: `styles/`. Do: import `docs/codex/design-system/tokens.css` (generated; design-system/01_FOUNDATIONS), Figtree, `global.css` (focus-visible, no scrollbars ≤640, reduced motion). Dep: T-001. AC: computed values equal DESIGN_SYSTEM tables; dark via `html[data-mode=dark]`. Test: snapshot of CSS variables.
**T-011 Themes and appearance.** Do: port `themes.ts` palettes (16) + `appearance.ts` (mode light/dark/system, palette) writing CSS vars at runtime; only calmTint as the design system. Dep: T-010. AC: switching palette changes app colour/logo/tints; System follows OS live.
**T-012 Rotation looks.** Do: `rotationLook.ts` + `data-rotation` vars; navy fallback. Dep: T-010. AC: each rotation page uses its colours; contrast ≥4.5:1 (unit test).
**T-013 Icons, Logo, AppIcon, RotationIcon.** Dep: T-010. AC: all 35 icon names render; logo draw-once animation honours reduced motion.
**T-014 Button, Tag, Segmented, Tabs, Toggle.** Spec design-system/02_COMPONENTS §A; port `components/ui.module.css`. Dep: T-010. AC: all variants/sizes/states; 44px targets on touch; `aria-pressed`/`role=switch`/tablist keyboard.
**T-015 Form controls.** Field, input, select, choice rows, error line. AC: `aria-invalid` + `role=alert` error; 46px height.
**T-016 Modal and bottom sheet.** Do: port `Modal` (sizes default/wide/full, focus trap, Esc, restore focus, scroll lock, exit animation, sheet ≤560px). AC: TESTING T-MODALS-1..5.
**T-017 SidePanel, InfoTip/WithInfo.** AC: Esc, outside click, keyboard open.
**T-018 Patient components.** Portrait (initials fallback), HeroPatient, PatientTile (states), ShiftCard (never rotation), PhasePath. AC: visual match; tile status texts per pages/21.
**T-019 Competency visuals.** Radar (target ring, start shape, empty silhouette, clickable axes, animKey), CompBars, StatRow, CompChanges, CompHighlights, CompetencyResults, ScoreBar. AC: values from props; null shows "Not tested"; accessible names.
**T-020 Charts.** HabitsChart/HabitStat, Trend chart, PatientChart. AC: zoom, target line, empty days.
**T-021 Feedback components (presentational).** Breakdown, HistoryReview views, ScorePlan, SkillGuidance, AskProfessor/HearProfessor, NewBest, HowMade, Certificate, VoiceCards/VoicePicker. Dep: T-014..T-019. AC: render from fixture data of Adha Hunt and Donna Williams identically to the prototype.
**T-022 Component gallery.** Do: one internal page showing every component and state. Dep: T-010..T-021. AC: reviewed against prototype at 1280/390.

## P2 Domain logic (shared package, pure)
**T-030 Catalog helpers.** Port `overall`, `best`, `phaseOf`, `statusOf`, `phaseState`, `doneCount`, `rotationScores`, `startScores`, `combinedScores`, `whoToSeeAgain`, `nextPatient`, `lastVisitIn`, `targetFor`, `isOpen`, pronouns, `initials`. Dep: T-005. AC: PRODUCT_REQUIREMENTS §4.4/§5 cases pass. Test: table tests incl. nulls and ties.
**T-031 Progression (`finish`).** Pure function `(learner, patient, scores) → {learner', milestone, certificate?}` per §4.7, with the certificate re-evaluated after every rotation attempt (decided 16 Nov). AC: phase/free-guided/below/cert; pause cleared; shift seen; week +1.
**T-032 Pricing and tax.** `REGIONS`, `priceOf`, saving %, `taxOf`, totals. AC: CA yearly 149 → "Save 35%"; totals rounding.
**T-033 Habits.** `weeklyTarget`, activity index, `habitWord`. AC: thresholds 90/60/30.
**T-034 History and Documentation scoring.** Port `historyReview.ts` `scoreHistory` and `documentation.ts` `scoreDocumentation` (60/30/10). AC: Donna Williams fixtures reproduce prototype numbers.
**T-035 Content rules.** Port `admin/rules.ts` (1–30) unchanged. AC: today's content passes; seeded bad content produces each rule's message.
**T-036 Learner language filter.** Function flagging "case", "department", "EPA", time words, diagnosis names (given the faculty roster). AC: used by rules and AI output post-processing.

## P3 Backend foundation
**T-040 Database schema and migrations.** DATABASE_SCHEMA §1–3. Dep: T-005. AC: migrations up/down; constraints (one pause per learner, unique certificate per rotation, 6 patients per rotation).
**T-041 Seed content.** Import `content/rotations/*.json` + `cases.json` + looks/materials/certificate/tour/onboarding/AI prompt; roster into `patient_faculty`. AC: `/api/content` equals prototype catalog (minus faculty fields).
**T-042 Content API.** `GET /api/content` (published version, ETag, learner-facing only, live + enrolled rotations). AC: no diagnosis/case id in payload (test greps for every roster diagnosis).
**T-043 Public onboarding + recommend.** AC: R-OB-4 matches.
**T-044 Learner API: `/api/me`, PATCH, current rotation.** AC: validation messages; switching keeps progress.
**T-045 Attempts and visits read APIs.** `/api/me/attempts`, `/visits`, `/scores`, `/rotations/:id/summary`, `/see-again`, `/habits`, `/certificates`. Dep: T-030. AC: numbers equal T-030 functions on seeded scenarios.
**T-046 Enrolment pinning.** AC: a published change doesn't alter an in-progress visit's content.
**T-047 Admin content store.** Working copy + changes + versions tables and service. Dep: T-040, T-035.
**T-048 Scenario fixtures.** Turn `dev/scenarios.ts` into DB seeds for tests. AC: each of 18 scenarios loadable by a test helper.
**T-049 Asset storage.** Portraits, rotation icons, nurse/professor images in object storage/CDN. AC: URLs in content payload.

## P4 Auth and accounts
**T-050 Email sign-up.** Dep: T-044. AC: validation (email regex, ≥8, email in use) and onboarding attach; creates Free learner with goal and current rotation.
**T-051 Google (and Apple — NEEDS CLARIFICATION) sign-in/up.**
**T-052 Sign in, keep me signed in, sign out.** AC: generic error; long-lived session when ticked; sign out clears nurse spot.
**T-053 Forgot/reset password and resend invitation.** AC: identical responses whether or not the email exists; single-use expiring token.
**T-054 About you step.** AC: country required.
**T-055 Auth guard and redirects.** AC: protected routes → sign in → back to requested page.
**T-056 Staff auth (SSO) and roles.** AC: learners can't reach `/admin` or `/api/admin/*`.

## P5 Shell and core pages
**T-060 Frame and shell.** pages/00. Dep: P1, T-044. AC: T-SHELL.
**T-061 Overlays host and shared modals (static).** pages/02 (trial offer, upgrade kinds, sign out, switch, preview/covers, start over, paused warning, voice, certificate). AC: T-MODALS.
**T-062 Competency panel.** Uses `targetFor(scope)`. AC: who to see again order; reading list.
**T-063 Landing placeholder.** pages/10.
**T-064 Onboarding.** pages/11. AC: T-OB.
**T-065 Your plan.** pages/12. AC: min 3.3 s pause; weeks formula; picker.
**T-066 Sign up / sign in pages with showcase.** pages/13–14. AC: carousel controls, reduced motion.
**T-067 Home.** pages/20. AC: T-HOME (every top-card state).
**T-068 Rotations.** pages/21. AC: T-ROT (tile states, sort, switch).
**T-069 Patient page.** pages/22. AC: T-PP (sticky bar per status, visits paging).
**T-070 Debrief (read).** pages/24 with DebriefD. AC: T-DB (tabs, filters, links, Free lock).
**T-071 Progress.** pages/27. AC: T-PG.
**T-072 E-portfolio (owner + public).** pages/28.
**T-073 Library placeholder.** pages/29.
**T-074 Settings.** pages/30 (excluding real billing actions). AC: T-SET.
**T-075 Plans.** pages/15.

## P6 Main functionality
**T-080 Attempt start API.** `POST /api/attempts` with all checks (plan, phase, pause, shift rules, voice). Dep: T-031. AC: T-VISIT-1..6.
**T-081 Simulation launch.** Open the CyberPatient simulation with a launch token (transport per D-answers). Blocked: NEEDS CLARIFICATION.
**T-082 Simulation events endpoint.** Signed webhook; `started/paused/closed/resumed/finished/abandoned`. AC: idempotent; one pause.
**T-083 Finish pipeline.** On `finished`: scoring, attempt, progression (T-031) server-side, certificate issue with snapshots, practised day, week. AC: T-PROG.
**T-084 Debrief generation (non-AI first).** From answer key → Breakdown, whole-visit/per-skill using authored debrief content as fallback. AC: debrief API complete.
**T-085 Pause/resume/start over UI wiring.** AC: F3/F4.
**T-086 Milestones wiring.** pages/25. AC: shows once per event.
**T-087 Certificate PDF, verification, LinkedIn link.** AC: PDF contains name, rotation, date, verification id, wording snapshot.
**T-088 Shifts backend.** Weekly shift generation, first shift, +3 more, returning, swap (rules pending). AC: payload never includes rotation.
**T-089 Shifts page.** pages/26. AC: T-SHIFT.

## P7 Advanced and integrations
**T-090 Stripe products/prices per region.** Blocked on prices.
**T-091 Checkout Session + Elements page.** pages/16. AC: T-CO (trial, pay, 3DS, decline, success).
**T-092 Stripe webhooks and subscription state.** AC: plan only changes from webhooks; idempotent.
**T-093 Billing in Settings.** change period, cancel, update card, receipts, trial-ending, payment-problem. AC: T-BILL.
**T-094 Trial reminder and transactional emails.** trial_will_end, password reset, invite. AC: tone rules.
**T-095 Upgrade gating end to end.** Server 402s ↔ client upgrade kinds.
**T-096 Charge nurse (rules version).** pages/01 intents as specified. AC: T-NURSE.
**T-097 Show me around tour + tips from content.** AC: never empty; on-screen stops only.
**T-098 Nurse AI (planned D11).** Same scope and guardrails; language filter. Blocked: provider.
**T-099 History taking AI scoring.** 21 §5. Blocked: provider; AC: deterministic fixture evaluation.
**T-100 Documentation AI scoring.** 19 §2, 21 §6–7 with gold standards. Blocked.
**T-101 Professor feedback AI + Ask your professor + guidance.** 21 §3. Blocked.
**T-102 Progress AI prompt (copy).** Template from content; clipboard fallback.
**T-103 Admin shell, roles, change workflow service.** pages/40.
**T-104 Admin Overview.** pages/41.
**T-105 Admin Rotations list/editor (Details, Patients, Look, Materials, Preview), first shift, places.** pages/42.
**T-106 Admin rotation JSON import/export, cases.json export.**
**T-107 Admin Certificates, Show me around, AI prompt.** pages/43.
**T-108 Admin Learners, Cohorts, Plans, Settings, audit log.** pages/44.
**T-109 Admin Review and Publish, versions, discard.** pages/45.

## P8 Testing and validation
**T-110 E2E suites per flow** (USER_FLOWS F1–F16). **T-111 Visual regression per jump state** (list in pages/90). **T-112 Accessibility audit** (axe + manual). **T-113 Permission tests** (TESTING §P). **T-114 Content-safety tests** (no diagnosis leaks; language filter). **T-115 Performance budget.**

## P9 Launch prep
**T-120 Delete prototype-only code** (ARCHITECTURE §10). **T-121 Monitoring and error reporting.** **T-122 Analytics within constraints** (no time shown back to learners; no diagnosis per learner outside debrief). **T-123 Privacy policy fields** (country, school, onboarding). **T-124 Launch checklist** (`15_Backend_Integration.md`).
