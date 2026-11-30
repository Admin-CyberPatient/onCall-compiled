---
title: Connecting OnCall to the backend
updated: 2026-11-12
status: Current. For Mohib and the developers. A step-by-step path from the prototype (app-v2/) to a production OnCall on CyberPatient's backend.
---

# Connecting OnCall to the backend

**How to read this.** The prototype fixes what learners and authors see. This document suggests how to wire it to real data. Every endpoint name, table and service here is a **suggestion**: how to build it is the dev team's call. The things that must not change are marked **Must**.

Related docs:
- `DEVELOPERS.md` at the repo root: start there.
- `11_Backend_Handoff.md`: every faked item and what it should become, in detail.
- `09_Content_Model_and_Authoring.md`: the content shapes and rules.
- `04_Open_Questions.md`: the D-questions for the dev team.

---

## 0. What we don't know yet (please fill in)

The design side doesn't know the production stack, so these are open. Most answers change *how* you build, not *what* you build.

| Question | Why it matters |
|---|---|
| Production front end: React version, router, styling, component library, state and data fetching | Decides how screens are ported (§9) |
| Does OnCall live inside the existing CyberPatient app, or in a new app on the same accounts? | Decides routing, the shell and sign-in (§3) |
| How is the simulation opened: same app route, iframe, new tab or a separate domain? | Decides the bridge (§4) |
| Can the simulation send events (pause, finish, scores) to OnCall, or only write results to a shared database? | Decides the bridge (§4); questions D2, D17–D21 |
| Where are cases and answer keys stored today, and is there an API for them? | Content (§6), Breakdown and debrief (§8) |
| Does CyberPatient already have accounts, roles and institution seats? | Accounts (§3), cohorts |
| Is there an existing Stripe account or another payment provider? | Payments (§7) |

---

## 1. The four seams

Everything fake in the prototype sits behind four places. Swap them and the screens keep working.

| Seam | Prototype file | Replace with |
|---|---|---|
| **Content** | `src/data/catalog.ts` (+ `cases.json`, `content.ts`, `breakdowns.ts`, `rotationLook.ts`) | The published content version from a content API |
| **Learner** | `src/state/app.tsx` (`useApp()`: `learner`, `start`, `pause`, `finish`) | The signed-in learner from the learner API; results from the simulation |
| **Admin** | `src/admin/store.tsx` (`useAdmin()`) | An admin content API behind staff sign-in |
| **Demo** | `src/dev/` | **Delete.** Nothing in components or screens imports it except `main.tsx` |

**Suggested way in:**
1. Keep the types in `src/types/index.ts` as the API contract to start from.
2. Make `catalog.ts` and `useApp()` the only places that fetch.
3. Screens and components then barely change.

---

## 2. Suggested data model

Names are suggestions. Fields map to `src/types/index.ts`.

**Content (versioned, written by the Admin):**
- `content_version`: id, number, published_at, published_by, summary.
- `rotation`: id (slug, locked once published), name, blurb, objectives[], patients[6] (in phase order), pool[], presentations[], **live**, **target** (default 80), order, look (icon, colour), materials[], certificate wording. Stored per content version.
- `patient` (learner-facing): id, name, age, sex, rotation, role (rotation · pool), presentation, complaint, portrait, setting, inpatient.
- `patient_faculty` (**Admin only, never sent to learners**): patient id, case id, diagnosis, QA status.
- `debrief_content` per patient, the `answer_key` (from the case service), `tour` stops, `onboarding` options, the `ai_prompt` template, and `first_shift`.

**Learner:**
- `account`: shared with CyberPatient (§3).
- `learner_profile`:
  - name, name on certificate, stage and career, country, institution
  - weekly goal, voice, nurse voice, tips quiet, theme and colour mode
  - portfolio public, portfolio in progress, habits on certificates
  - onboarding answers, start choice
- `enrolment`: learner, rotation, **content_version pinned at start**, started_at.
- `attempt`: learner, patient, content version, started_at, finished_at, active seconds, scores[7] (null = not tested), overall, chart (as filled in), debrief snapshot, **target and pass mark at the time**.
- `pause`: **one per learner (Must)**. Patient, where (the section), saved at, closed tab, leading thought.
- `certificate`: learner, rotation, issued_at, verification id, wording snapshot.
- `shift`: learner, patients in order, seen and scores, report. `pool_state` covers returning and swapped patients.
- `subscription`: plan (free · trial · premium · institution), Stripe ids, trial end, status.
- `cohort` and `seat`, for institutions (Planned).

**Admin:**
- `staff_user` and role (author · reviewer · admin)
- `change` (draft · review · returned · approved, with before and after, author, reviewer, note)
- `version` history
- an audit log of learner-record edits

---

## 3. Accounts and sign-in

- **One sign-in for OnCall and CyberPatient institutional users (Must).** It's one page (`#signin`), and after signing in each user goes to their own product. Resend invitation re-sends an institution invite and never says whether the email exists.
- **Sign up** is Google, Apple or email. Its second step asks country, career and an optional school, for internal research only. Don't tell learners it changes prices.
- **Onboarding happens before the account.** Keep the answers (career, why, time per week → weekly goal) in the session or a cookie, and attach them when the account is created (D13).
- **Free or trial after sign-up:** store the learner's choice, which stays null until they choose. While it's null, sign-in returns them to that choice.
- **Password reset:** a single-use link. Never reveal whether an email has an account.
- **Staff (Admin)** sign in separately (SSO suggested). Roles come from staff accounts.
- **The Admin is internal (Must):** never reachable by learners or institutions, and its data (diagnoses, case ids) is never sent to a learner.

---

## 4. The simulation bridge

> **Update, 30 Nov 2026:** the simulation has since been redesigned and built (`src/simulation/`), with the professor inside it. The prototype's `screens/Visit.tsx` now opens it for Daniel Carter; the stand-in below remains for everyone else. Whether the "shared, never forked" rule below still holds is decision S1. What exists now: `docs/SIMULATION_IN_ONCALL.md` and `docs/simulation/`. Open questions about it: `docs/DEVELOPER_DECISIONS.md` §2 (S1 first).

The prototype's `screens/Visit.tsx` stands in for the CyberPatient simulation. In production, **Start** opens the real simulation for that patient, and the simulation tells OnCall what happened.

**Must:**
- The simulation is **shared with the institutional product**. OnCall never forks it. OnCall-only things inside a case go in the **professor overlay**, which sits on top of the simulation and never changes its interface.
- **One paused patient per learner.** Starting another patient warns first, then clears the old pause.
- No timers are shown to the learner.

**Suggested launch:**
1. OnCall calls `POST /api/attempts` with patient id and mode (rotation · shift). The server checks the learner may start it (plan, phase unlocked, shift rules) and returns an attempt id plus a short-lived signed **launch token**.
2. OnCall opens the simulation with that token. The simulation reads the patient, the help level for the phase (D7, D8) and any saved pause point.

**Events the simulation should send** (server to server, or `postMessage` relayed to the server, never trusted from the browser alone):

| Event | When | Payload | OnCall does |
|---|---|---|---|
| `attempt.started` | Simulation loaded | attempt id | Mark the attempt started |
| `attempt.paused` | Learner stops for today | attempt id, where (section), saved state ref, leading thought | Save the one pause; show "Paused" on Home and the patient page |
| `attempt.closed` | Tab closed or connection lost | attempt id, last saved point | Treat as paused at the last saved point (D18), with "closed tab" set |
| `attempt.resumed` | Learner continues | attempt id | Clear "closed tab" |
| `attempt.finished` | Visit complete | attempt id, scores per competency (0–100 or null), the chart as filled in, active seconds (pauses excluded), per-item results for the Breakdown | Store the attempt, compute progression (§5), open `#debrief` |
| `attempt.abandoned` | "Start over" | attempt id | Clear the pause (D3) |

**For the professor overlay** (not designed yet; questions D19–D21): mistake events (live or per section), "Pause visit, finish later" from the overlay, and sitting time for the one-hour nudge.

---

## 5. Scores and progression (server-side)

These are pure functions in the prototype (`data/catalog.ts`, `state/app.tsx` `finish()`). In production, **compute them on the server**, and copy them to the client only for display.

- **Overall** is the average of the non-null scores.
- **The best attempt counts** per patient, and every attempt is stored (D5).
- **Phases:** Guided (patients 1–2), Supervised (3–4), Independent (5–6). A phase unlocks when the previous one is done. Free learners stop after Guided.
- **On call:** there is no sign-off patient (13 Nov). The certificate puts the learner on call for that rotation; its pool joins their shifts. **Snapshot the target on the certificate (Must)**, so a later change never takes one back.
- **Certificate:** issued when the rotation is complete and signed off. It stores the wording it was issued with.
- **OnCall pool:** signing off adds that rotation's pool patients. Shifts show a setting, never the rotation (Must). A shift's patients are seen one at a time, and the report is made after all of them (D15). Weak patients come back after about 30 days (D23).
- **Target:** each rotation's `target` (default 80) drives "at target", the radar ring and "who to see again".
- **The week:** visits are counted from attempt timestamps in the learner's time zone. Visits are the only weekly measure (Must).

---

## 6. Content pipeline (Admin → learners)

- **Draft → In review → Published**, with one reviewer who isn't the author. Only a Reviewer or Admin publishes. Publishing is blocked while any change is unapproved or any blocking problem remains.
- **Run `src/admin/rules.ts` on the server before publishing.** It's plain TypeScript with no browser dependencies, so you can reuse it as is.
- **Learners only ever receive published content (Must),** and keep the version they started a rotation with (`enrolment.content_version`).
- **What a learner payload contains:**
  - rotations: only `live` ones for new enrolments; enrolled learners keep theirs
  - patients: learner-facing fields only
  - looks, materials, the tour, the onboarding options, and the certificate wording
  - **Never** diagnoses, case ids or answer keys (Must).
- **Rotation JSON files** (`content/rotations/<id>.json`, format in 09 §2a) become an import/export endpoint. An upload is validated, creates a draft, and goes through review.
- **Assets:** portraits (`public/patients/<id>.png`), rotation icons (`public/rotations/`) and the nurse avatar move to your asset storage or CDN. The Admin needs an upload for icons and files (Planned).
- **Prototype-only, remove:**
  - the overlay in `catalog.ts` (`fromAdmin`, `ADMIN_*`), which shows unpublished edits on purpose
  - `src/dev/adminSync.ts`
  - `scripts/admin-sync-plugin.mjs`

**Suggested endpoints:**

```
GET  /api/content                    → published version for this learner (pinned per enrolment)
GET  /api/admin/content              → working copy (staff only)
PATCH /api/admin/rotations/:id       (and patients, looks, materials, debriefs, tour, onboarding, ai-prompt, certificate, first-shift)
POST /api/admin/changes/:id/review | approve | send-back
POST /api/admin/publish              → runs rules.ts, creates a version
GET  /api/admin/export/cases.json
POST /api/admin/import/rotation
GET  /api/admin/roster               → cases with diagnoses (staff only)
```

---

## 7. Plans and payments (Stripe)

The checkout design (`#checkout`, 01 §16b) is drawn for **Stripe Checkout Sessions with Elements**:
- the Express Checkout Element (Apple Pay, Google Pay, Link) above the Payment Element
- both inside OnCall's page, styled with the Appearance API

Suggested setup:
- **Products and prices:** one Product (Premium) with a yearly and a monthly Price per region and currency. Today's examples are in `data/pricing.ts`.
- **Tax:** Stripe Tax, shown as its own line.
- **Trial:** 7 days, card up front (decided, D27): `subscription_data.trial_period_days = 7`.
- **Codes:** promotion codes on (decided, D28).
- **Webhooks:**
  - `checkout.session.completed` → Premium on
  - `customer.subscription.trial_will_end` → the reminder email, 2 days before the end (it's on Your plan)
  - `customer.subscription.updated` and `customer.subscription.deleted` → keep the plan in sync
- **Plan and billing in Settings:** opens the Stripe Customer Portal.
- **Must:** the plan is read from the server and **enforced on the server** (what a learner can start, the full Breakdown, shifts), not only hidden in the UI. A downgrade keeps all progress.
- **Institutions:** cohort seats by agreement. Invite links join a cohort (Planned; Admin → Cohorts has the shape).

---

## 8. AI and voice services

All of these are rule-based or template-based in the prototype. Choosing the models is Mohib's call. Grounding and scope are **Must**.

| Feature | Prototype | Production | Must |
|---|---|---|---|
| **Charge nurse chat** (`screens/Nurse.tsx`) | Fixed intents | LLM with tools that read only this learner's state and can navigate | Platform help and routing only. **Never** a diagnosis or clinical advice; clinical questions go to the professor. Calm, brief. The test set is in 11 §24 |
| **Professor in the debrief** (`components/AskProfessor.tsx`, `ScorePlan.tsx`, `SkillGuidance.tsx`) | Templates from the debrief text | LLM grounded in the case answer key and the learner's actual choices | No invented facts; honour each case's reveal level |
| **Debrief text** | Written for 7 patients, a template for the rest | Generated per attempt from the answer key (D22) | Consistent between learners; diagnosis allowed only here |
| **"Go deeper with your own AI"** (Progress) | Prompt built in the browser | Server builds the prompt from the Admin's template plus the `oncall-coach v1` export | Strict allowlist (11 §11): no names, ids or diagnoses; never store the prompt |
| **Voice** (nurse, professor, doctor's voice) | Browser speech | Text-to-speech or recorded clips | Learner's voice choice saved to their profile |
| **Speaking to the nurse** | Browser speech recognition | Same API or a speech-to-text service | Ask for the microphone only on first tap |

---

## 9. Suggested build order

1. **Accounts and sign-in** (shared with CyberPatient), the learner profile, and onboarding answers carried into the account.
2. **Content API (read)** serving the published version. Point `catalog.ts` at it. Port Home, Rotations and the patient page.
3. **Simulation bridge** (§4): start, pause, finish. Store attempts. Port the debrief with the summary and Breakdown from real results.
4. **Progression on the server** (§5): phases, best attempt, certificates, then shifts and the pool.
5. **Plans and Stripe** (§7), with server-side enforcement.
6. **Admin API** (§6): working copy, review, publish, versions, `rules.ts` on the server, faculty-only roster.
7. **Progress, Settings, portfolio, certificate verification.**
8. **AI services** (§8), starting with the nurse's scope tests.
9. **Remove the prototype-only code** (below), then run accessibility checks (WCAG 2.1 AA) at 1280 and 390.

---

## 10. Delete before production

- all of `src/dev/`: demo bar, scenarios, jump states, brand sheet, Admin sync
- `scripts/admin-sync-plugin.mjs` and its use in `vite.config.ts`
- `demoLearnerFromAdmin()` and `startLearner()` in `main.tsx`
- the Admin overlay in `data/catalog.ts` (`fromAdmin`, `ADMIN_LOOKS`, `ADMIN_MATERIALS`, `ADMIN_DEBRIEFS`, `ADMIN_ONBOARDING`, `ADMIN_CERTIFICATE`, `ADMIN_TOUR`, `ADMIN_AI_PROMPT`)
- the "How did it go?" picker in `screens/Visit.tsx`
- `makeScores()` in `state/app.tsx`
- the Admin's "Viewing as" role switch and "Prototype: start again"
- the illustrative learners and cohorts in `admin/people.ts`
- `admin/roster.json` in any learner bundle (serve it to staff only)
- the reloads when switching between the Admin and the learner site

---

## 11. Checklist before launch

- [ ] No diagnosis, case id or answer key reaches a learner (check the network responses, not just the screens)
- [ ] Shift patients never show their rotation or body system
- [ ] One pause per learner, enforced on the server
- [ ] Plan limits enforced on the server
- [ ] Certificate checked on the server with the target snapshotted on it
- [ ] Learners only see published content and keep their enrolment's version
- [ ] Admin roles enforced on the server: no self-approval, only reviewers publish
- [ ] `rules.ts` runs before every publish
- [ ] The AI export passes its allowlist test (11 §11)
- [ ] The nurse passes the scope test set (11 §24)
- [ ] No time shown to learners outside the onboarding question and the debrief's Time spent
- [ ] Every screen checked at 1280 and 390, keyboard and screen reader (WCAG 2.1 AA)
- [ ] `src/dev/` and everything in §10 removed

## Changelog
- 2026-11-12 · Written for the first push to GitHub: seams, data model, accounts, simulation bridge, progression, content pipeline, Stripe, AI, build order, delete list, launch checklist.
