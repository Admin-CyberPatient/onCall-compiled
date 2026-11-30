# OnCall by CyberPatient: implementation documentation for Codex

**Written:** 16 Nov 2026, from the design workspace `OnCall_Design/` (prototype `app-v2/`, decisions in `docs/current/`).
**Audience:** an AI coding agent (OpenAI Codex) and the CyberPatient developers who will build the production product.
**Status:** documentation only. Nothing in `app-v2/` was changed to write it.

> **Update, 30 Nov 2026:** this package predates the simulation redesign. The visit is now built (`src/simulation/`, docs in `docs/simulation/`, the seam in `docs/SIMULATION_IN_ONCALL.md`), and the professor is inside it. Where this package says the simulation is "not redesigned" or the professor "not designed", those docs win. Every open decision: `docs/DEVELOPER_DECISIONS.md`.

## 1. What OnCall is

OnCall is a direct-to-learner **virtual hospital on the web**. Medical learners (students, residents, international medical graduates, nurses and other health learners) practise on real CyberPatient patients, one patient at a time, inside **rotations** (Gastroenterology, Respirology, Cardiology …). Each rotation has six patients in three phases: two **Guided**, two **Supervised**, two **Independent**. After each patient the learner gets a **debrief** from their **professor** that scores six clinical competencies (History taking, Physical exam, Decision making, Management, Treatment, Documentation) from 0 to 100. When every competency reaches the rotation's target (default 80%) and all six patients have been seen, the learner earns the rotation's **certificate**, which puts them **on call**: they can then take weekly **shifts** of mixed patients from every certified rotation, with no help and no replays.

Outside the simulation a **charge nurse** helps the learner find their way (tips, a "Show me around" tour, a chat). Inside the simulation a **professor** helps (an overlay, not yet designed). A Free plan covers the Guided patients; Premium (7-day trial, card up front, Stripe) opens everything; institutions can provide access.

Behind it, the **OnCall Admin** (same app, `#admin`) is where CyberPatient's team authors rotations, patients, reading, certificates, the tour, the Progress AI prompt, and manages learners, cohorts, plans and settings, with a Draft → Review → Publish workflow.

## 2. How to read these files

| Tag | Meaning |
|---|---|
| **[IMPLEMENTED]** | Built and working in the prototype `app-v2/` (behaviour can be checked there). |
| **[AGREED]** | Decided by Samyak / the team in `docs/current/` but not (fully) built, or built only as a stand-in. |
| **[PROPOSED]** | A technical recommendation written for this package. Not a product decision. Codex may follow it; the team may change it. |
| **[MOCK]** | Faked in the prototype (hard-coded values, no backend, demo-only behaviour). Must be replaced. |
| **[PLACEHOLDER]** | A page or area that exists but has no real design yet. |
| **NEEDS CLARIFICATION** | Unknown or contradictory. Do not invent an answer; use the stated working assumption and leave a visible TODO. |

**Precedence when anything disagrees:** `docs/current/01_Current_Rules.md` > `docs/current/02_Pages_and_Flows.md` > `docs/current/09_Content_Model_and_Authoring.md` > these files > the prototype code. These files were written to agree with all of them; where they found a disagreement it is listed in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

**The prototype is the visual reference.** Every page file names the prototype source files. When a layout detail or a string is not written here, copy it from the prototype; do not redesign. Strings quoted in these files are the current copy.

## 3. Documentation index

### Product and system
| File | What it holds |
|---|---|
| [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md) | Product overview, users and roles, plans, every business rule, formulas, statuses, permissions, edge cases. **Start here.** |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Frontend layers, routing, state, content pipeline, simulation bridge, services, sitemap, what to delete from the prototype. |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) → [design-system/](design-system/README.md) | The design system (20 Nov): generated tokens (`tokens.css`/`tokens.json`), foundations, components, layout and patterns, and a fidelity checklist for matching the prototype. |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | Entities, fields, types, relations, constraints, defaults (content, learner, billing, admin). |
| [API_SPECIFICATION.md](API_SPECIFICATION.md) | Endpoints, payloads, auth, errors, webhooks, simulation events, AI services. |
| [USER_FLOWS.md](USER_FLOWS.md) | Every journey end to end, with branches, errors and data changes. |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | The phased roadmap and why it is ordered that way. |
| [TASKS.md](TASKS.md) | Ordered, independently testable tasks (Task ID, objective, instructions, dependencies, acceptance criteria, DoD). |
| [TESTING.md](TESTING.md) | Acceptance criteria and test cases per feature, permission and integration tests. |
| [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) | Every NEEDS CLARIFICATION item, mock and placeholder, and missing information. |
| [COVERAGE.md](COVERAGE.md) | Final coverage checklist: every page, modal and feature, and where it is documented. |

### Pages (one file each) — `pages/`
**Shared**
- [00_app_shell.md](pages/00_app_shell.md): sidebar, phone top bar and tab bar, This week card, Me menu, Rotations | Shifts switch, plan note, back crumbs
- [01_charge_nurse.md](pages/01_charge_nurse.md): nurse card/strip, first-visit tips, chat panel, Show me around tour
- [02_shared_modals.md](pages/02_shared_modals.md): trial offer, upgrade, paused warning, voice, start over, switch rotation, rotation overview, certificate, sign out, competency panel

**Public and account creation**
- [10_landing.md](pages/10_landing.md) · [11_onboarding.md](pages/11_onboarding.md) · [12_your_plan.md](pages/12_your_plan.md) · [13_sign_up.md](pages/13_sign_up.md) · [14_sign_in.md](pages/14_sign_in.md) · [15_plans.md](pages/15_plans.md) · [16_checkout.md](pages/16_checkout.md)

**Learner app**
- [20_home.md](pages/20_home.md) · [21_rotations.md](pages/21_rotations.md) · [22_patient_page.md](pages/22_patient_page.md) · [23_visit_simulation.md](pages/23_visit_simulation.md) · [24_debrief.md](pages/24_debrief.md) · [25_milestones.md](pages/25_milestones.md) · [26_shifts.md](pages/26_shifts.md) · [27_progress.md](pages/27_progress.md) · [28_e_portfolio.md](pages/28_e_portfolio.md) · [29_library.md](pages/29_library.md) · [30_settings.md](pages/30_settings.md)

**Admin**
- [40_admin_shell_and_workflow.md](pages/40_admin_shell_and_workflow.md) · [41_admin_overview.md](pages/41_admin_overview.md) · [42_admin_rotations.md](pages/42_admin_rotations.md) · [43_admin_certificates_tour_ai.md](pages/43_admin_certificates_tour_ai.md) · [44_admin_people_plans_settings.md](pages/44_admin_people_plans_settings.md) · [45_admin_review_publish.md](pages/45_admin_review_publish.md) · [46_admin_hidden_pages.md](pages/46_admin_hidden_pages.md)

**Development only (not shipped)**
- [90_dev_tools.md](pages/90_dev_tools.md): demo bar, jump states, scenarios, brand sheet, competency map page, "How did it go?" picker

## 4. Source files in the design workspace

| Need | File |
|---|---|
| Every current rule | `docs/current/01_Current_Rules.md` |
| Every page, its content and states | `docs/current/02_Pages_and_Flows.md` |
| Open questions with working assumptions | `docs/current/04_Open_Questions.md` |
| Content contract (rotations, patients, looks, debriefs, rules 1–30) | `docs/current/09_Content_Model_and_Authoring.md` |
| Admin brief | `docs/current/10_Admin_Tool_Brief.md` |
| What the prototype fakes | `docs/current/11_Backend_Handoff.md` |
| Backend integration plan | `docs/current/15_Backend_Integration.md` |
| Documentation scoring criteria | `docs/current/19_Documentation_and_Learning_Habits_Plan.md` |
| EPA feedback and History/Documentation scoring | `docs/current/21_EPA_Feedback_and_AI_Scoring_Criteria.md` |
| Developer quick start | `DEVELOPERS.md`, `docs/06_Dev_Handoff.md` |
| Ready tokens and component CSS | `codex-skills/oncall-ui/references/tokens.css`, `components.css`, `checklist.md` |
| Jump-state IDs (every screen state) | `docs/screen-map.html`, `src/dev/states.ts` |

Run the prototype: `cd app-v2 && npm install && npm run dev` → http://localhost:5180. The demo bar (top) jumps to any of ~150 states (IDs such as `HM2`, `DB7`, `CO4`). Type-check with `npx tsc -b`.

## 5. Non-negotiables (read before writing any learner-facing code)

1. Desktop first at 1280 px; every screen also works at 390 px (and 320 / 768 / 861–1100).
2. Charge nurse outside the simulation, professor inside. The simulation itself is never redesigned.
3. **Never show a diagnosis outside the debrief.** Shifts never show the rotation or body system.
4. Six competencies by name, never "EPA" (one exception: the debrief's "How this feedback was made" note). Scores 0–100 on a radar with a target ring.
5. Visits are the only measure of the week. Never show time to learners (listed exceptions in PRODUCT_REQUIREMENTS §4.10). No timers.
6. Rotation = 2 Guided · 2 Supervised · 2 Independent. Best attempt counts. Certificate (every skill at the rotation target) is the gate to shifts. No sign-off patient.
7. One paused patient per learner. No ward days, no Practice section, no Session done page.
8. One app colour (logo navy #113358) outside a rotation; inside a rotation, the rotation's own colour. Status colours stay. Words over colour. No streak resets, guilt, confetti, emoji, sparkle AI icons or atmosphere images.
9. Learner copy says "rotation" and "patient", never "department" or "case". Spell the product **OnCall** (one word, capital O and C).
10. WCAG 2.1 AA; 44 px touch targets; no text under 12 px; semantic HTML; respects reduced motion.

## AI debrief skills (19 Nov)
Scoring History taking and Documentation, the professor's written feedback and what he says on the call are five skills in `skills/` (start at `skills/README.md`): one case pack per patient, approved by a doctor, then four per-visit skills. Data contract: `skills/oncall-shared/contract.md`. Formulas and output checks: `skills/oncall-shared/scoring.mjs`.

**Wording is part of the contract (24 Nov).** The feedback must not read as generated. The rules are in `skills/oncall-shared/voice.md` ("Sounding like a person") and they are enforced in code, for every patient, by `validateDebrief()` and `validateScript()` in `scoring.mjs`: banned words, the sentence habits that give generated text away (`tellsIn`), lines repeated across one debrief or one call (`repeatsIn`), "Consider" at most once per skill, and the walkthrough's fixed leads (`SCORE_LEADS`, `NEXT_LEADS`, `PREAMBLE`, `ONE_THING`). Run the validators on every generated debrief and script and regenerate on a failure; do not ship output that fails. To check any text by hand: `node skills/oncall-shared/scoring.mjs style lines.json` with `[{ "where": "hx.1", "text": "…" }]`. The six patients in the prototype (`src/data/focusVoice.ts`, `profSpoken.ts`) pass these checks and are the reference output.
