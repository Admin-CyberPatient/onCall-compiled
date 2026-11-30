# API specification

**Status:** every endpoint here is **[PROPOSED]** unless marked. The endpoint names in `docs/current/15_Backend_Integration.md` are suggestions too; the *behaviour* they must have is established (marked **Must**). JSON over HTTPS, `application/json`, cookie session auth. Times ISO 8601 UTC. Errors use one envelope.

```json
{ "error": { "code": "PLAN_REQUIRED", "message": "Supervised patients need Premium.", "details": {} } }
```
Common codes: `UNAUTHENTICATED` 401 · `FORBIDDEN` 403 · `PLAN_REQUIRED` 402 (body includes `upgradeKind`: supervised|oncall|professor|progress) · `LOCKED` 409 (phase not unlocked) · `PAUSED_EXISTS` 409 (body `pausedPatientId`) · `NOT_FOUND` 404 · `VALIDATION` 422 (body `fields: {name: message}`) · `CONFLICT` 409 · `RATE_LIMITED` 429.

---

## 1. Auth and account

| Method | Path | Body | Success | Errors / rules |
|---|---|---|---|---|
| POST | `/api/auth/signup` | `{ email, password, onboarding }` | 201 `{ learner }`; session cookie | 422 `email` invalid (`/^\S+@\S+\.\S+$/`), `password` < 8; 409 `EMAIL_IN_USE` ("email-used"). Onboarding answers attached (D13). Creates Free learner, `current_rotation` = recommended, `goal` from time answer, `first_visit` true. |
| POST | `/api/auth/oauth/google` (and `/apple` NEEDS CLARIFICATION) | `{ idToken, onboarding? }` | 200/201 `{ learner, isNew }` | 401 provider error ("google" error state) |
| PATCH | `/api/me/about` | `{ country (R), institution? }` | 200 | 422 country required ("details") |
| POST | `/api/auth/signin` | `{ email, password, keepSignedIn }` | 200 `{ learner }`; long-lived cookie when keepSignedIn | 401 generic "That email and password don't match" — never reveal whether the email exists |
| POST | `/api/auth/signout` | – | 204 | Clears session; client resets nurse spot |
| POST | `/api/auth/password/forgot` | `{ email }` | **always** 202 | Sends single-use link if account exists; response identical either way (Must) |
| POST | `/api/auth/password/reset` | `{ token, password }` | 204 | 400 invalid/expired token; 422 password < 8 |
| POST | `/api/auth/invite/resend` | `{ email }` | always 202 | Re-sends institution invite; never says whether invited |
| POST | `/api/cohorts/join` | `{ inviteCode }` | 200 `{ plan: 'institution' }` | 404 code; 409 no seats |

## 2. Content (learner)

| Method | Path | Success | Rules |
|---|---|---|---|
| GET | `/api/content` | 200 `{ version, rotations[], patients{}, firstShift[], looks{}, materials{}, certificateWording, tour, onboarding, aiPromptTemplate, places[] }` | **Must:** published content only; learner-facing fields only; never diagnoses, case ids, answer keys. Rotations: `live` ones plus any the learner is enrolled in (pinned version per enrolment). Cache by `version` (ETag). Cohort learners: cohort rotation subset (A11, NEEDS CLARIFICATION). |
| GET | `/api/public/onboarding` | 200 `{ careers, reasons, times, sources, openRotations[{id,name,icon}] }` | No auth; for onboarding and Your plan. |
| POST | `/api/public/recommend` | `{ why, placement? }` → `{ rotationId, reason, firstPatient, goal, weeks }` | Rule R-OB-4; weeks = ceil(6/visits). Client keeps a 3.3 s minimum "thinking" pause; on failure show error with Try again. |

## 3. Learner state

| Method | Path | Body | Success | Notes |
|---|---|---|---|---|
| GET | `/api/me` | – | `{ profile, subscription, current, paused, certificates[], week: { goal, visits, days[7] }, flags: { firstVisit, trialOffered, tipsSeen, … } }` | One call to boot the app |
| PATCH | `/api/me` | any of: `name_on_certificate`, `career`, `country`, `institution`, `goal` (1–20 [PROPOSED bounds]), `voice`, `nurse_voice`, `tips_quiet`, `portfolio_public`, `portfolio_in_progress`, `habits_on_certificates`, `theme`, `colour_mode`, flags | 200 `{ profile }` | Settings "changes save as you go". 422 `name_on_certificate` empty → "Enter the name you want printed." |
| PUT | `/api/me/current-rotation` | `{ rotationId }` | 200 | Switch rotation; 404 if not open and not enrolled. Keeps all progress. |
| GET | `/api/me/attempts?patientId=&page=` | – | `{ attempts[], best, total }` | Patient page visits (5 per page, newest first) |
| GET | `/api/me/visits?filter=all|rotations|shifts&cursor=` | – | `{ paused?, months: [{ month, visits[] }] }` | Progress → Visit history |
| GET | `/api/me/scores?scope=all|rotations|shifts|<rotationId>&compare=start|date|none&date=` | – | `{ scores[6]: {score|null, n}, start[6]|null, compare[6]|null, headline }` | Progress Skills; `compare=date` requires Premium (402 progress) |
| GET | `/api/me/rotations/:id/summary` | – | `{ done, phases[3], scores[6], start[6], target, status: in_progress|below|certified }` | Home, Rotations |
| GET | `/api/me/see-again?competency=0..5&rotationId=&belowTarget=` | – | `[{ patientId, score }]` lowest first | Competency panel, Home "below" |
| GET | `/api/me/habits?range=14d|all` | – | `{ target, index, label, days: [{date, hours|null, today}] }` | Clinical habits (private) |
| GET | `/api/me/certificates` | – | `[{ rotationId, issuedAt, verificationId, wording, title }]` | |
| GET | `/api/me/certificates/:rotationId/pdf` | – | `application/pdf` | Download PDF [AGREED action, MOCK in prototype] |
| GET | `/api/me/portfolio` | – | owner view | |
| GET | `/api/public/portfolio/:slug` | – | public view or 404 when private | NEEDS CLARIFICATION (URL, contents) |
| POST | `/api/nurse/feedback` | `{ messageText, rating: yes|no, page }` | 204 | |

## 4. Visits (the simulation bridge)

> **Update, 30 Nov 2026:** the simulation has since been redesigned and built (`src/simulation/`), with the professor inside it. The simulation's own API (visit record, page submit, chart autosave, AI history turns, reports) is in `docs/simulation/10-backend-integration.md`. What exists now: `docs/SIMULATION_IN_ONCALL.md` and `docs/simulation/`. Open questions about it: `docs/DEVELOPER_DECISIONS.md` §2 (S1 first).

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/attempts` | `{ patientId, mode: rotation|shift, force?: boolean }` | 201 `{ attemptId, launchToken (short-lived, signed), resume: boolean, catchup? }` | 402 `PLAN_REQUIRED` (upgradeKind supervised/oncall); 409 `LOCKED`; 409 `PAUSED_EXISTS` unless `force` (then the old pause is abandoned, Must: one pause); 409 shift patient already seen (no replays); 403 shift before first certificate. If the patient is the paused one, returns the paused attempt with `resume: true`. Requires `voice` set (else 409 `VOICE_REQUIRED` → client shows voice modal). |
| POST | `/api/attempts/:id/start-over` | – | 201 new attempt | Only Guided/Supervised and only the paused patient; emits `attempt.abandoned` for the old one |
| GET | `/api/attempts/:id/debrief` | – | `{ patient, header: {overall, completedAt, timeSpent}, scores[6], target, startScores, newBest: {now, prevBest, replay}, professor: {wholeVisit, perSkill (locked for Free)}, breakdown, historyReview, documentationReview, chart, upNext, seeAgain, milestone? }` | Diagnosis allowed here only. Free: `perSkill` replaced by `{ locked: true }`. |
| POST | `/api/attempts/:id/ask-professor` | `{ mistakeId, question? }` | `{ answer }` | AI, planned; rate-limited |

**Simulation → OnCall events** (server-to-server webhook, or postMessage relayed and verified; never trusted from the browser alone — Must):
`POST /api/sim/events` with HMAC signature header. Bodies:
- `attempt.started { attemptId, at }`
- `attempt.paused { attemptId, where, savedStateRef, thought?, at }` → upsert `pause`, practised day
- `attempt.closed { attemptId, lastSavedPoint, at }` → pause with `closed_tab=true` (D18)
- `attempt.resumed { attemptId, at }` → clear closed_tab, practised day
- `attempt.finished { attemptId, at, scores[6]|null-per-item, chart, activeSeconds, items[], conversation }` → score History/Documentation (AI), store attempt, run progression (PRODUCT_REQUIREMENTS §4.7, server-side, Must), generate debrief
- `attempt.abandoned { attemptId, at }` → clear pause
Professor overlay events (planned, D19–D21): mistake events, stop-for-today, sitting time for the one-hour nudge.

## 5. Shifts

| Method | Path | Success | Rules |
|---|---|---|---|
| GET | `/api/me/shift` | `{ locked: boolean, onCallFor: rotationId[], patients: [{ id, name, age, setting, complaint, portrait, seenScore?, returning?, swapped? }], seen, total, pastShifts[] }` | **Never** rotation or body system in the payload (Must). 402 for Free. |
| POST | `/api/me/shift/more` | `{ patients }` (+3 from pool) | 409 when the pool is empty |
| POST | `/api/me/shift/patients/:id/swap` | 200 | Only when stale (NEEDS CLARIFICATION) |

## 6. Billing (Stripe) [AGREED provider and features]

| Method | Path | Body | Success | Notes |
|---|---|---|---|---|
| GET | `/api/billing/prices?region=` | – | `{ region, currency, month, year, saving, tax: {label, included} }` | From Stripe Prices per region/currency |
| POST | `/api/billing/checkout-session` | `{ period: month|year, trial: boolean, region }` | `{ clientSecret }` | Stripe Checkout Session, `ui_mode: embedded/custom` with Elements; `subscription_data.trial_period_days = 7` when trial; `payment_method_collection: always`; `allow_promotion_codes: true`; Stripe Tax on |
| GET | `/api/billing/subscription` | – | `{ plan, period, nextPaymentAt, amount, card: {brand,last4}, trialEndsAt, status }` | Settings → Plan and billing |
| POST | `/api/billing/change-period` | `{ period }` | 200 | "Change to monthly"/yearly — prototype is a no-op (NEEDS CLARIFICATION proration) |
| POST | `/api/billing/cancel` | – | 200 `{ cancelAt }` | Cancel at period end ("Cancel Premium" → "Keep Premium") |
| POST | `/api/billing/portal` | – | `{ url }` | Update card / receipts [PROPOSED: Stripe Customer Portal or Elements] |
| POST | `/api/stripe/webhook` | Stripe event | 200 | Handle `checkout.session.completed`, `customer.subscription.created/updated/deleted`, `customer.subscription.trial_will_end` (send reminder email, 3 days before), `invoice.paid` (receipt), `invoice.payment_failed` (→ `payment-problem` state). Idempotent by event id. |
Client flow: show Express Checkout Element (Apple Pay, Google Pay, Link) above the Payment Element; submit → `confirm` (3D Secure "Confirming with your bank…") → success → `welcome` (paid) or `trialok` (trial); decline → `failed` with Stripe's reason under the card.

## 7. Admin (staff only, SSO) — `/api/admin/*`
All require a staff session; role checks per row. Responses include `problems[]` from `rules.ts`.

| Method | Path | Role | Notes |
|---|---|---|---|
| GET | `/api/admin/content` | any | Working copy + meta + problems |
| GET | `/api/admin/roster` | any | All CyberPatient cases with diagnoses, QA (staff only, Must) |
| PATCH | `/api/admin/rotations/:id` | author+ | details, patients, pool, look, materials, target, certificate title, live (Unpublish/Publish again) → upserts the area's `change` to draft |
| POST | `/api/admin/rotations` | author+ | New rotation (name) → draft |
| PUT | `/api/admin/rotations/order` | author+ | Rotation order change |
| PATCH | `/api/admin/patients/:id` | author+ | name, age, sex, presentation (not pool), complaint, setting, portrait |
| PATCH | `/api/admin/first-shift` · `/certificate` · `/tour` · `/onboarding` · `/ai-prompt` · `/places` | author+ | Each its own change |
| GET | `/api/admin/changes?status=` | any | Waiting · Drafts · Sent back · Approved |
| POST | `/api/admin/changes/:id/send` | author (own) | → review |
| POST | `/api/admin/changes/send-all` | author | |
| POST | `/api/admin/changes/:id/approve` | reviewer/admin, **not author**; blocked if blocking problem | → approved |
| POST | `/api/admin/changes/:id/send-back` | reviewer/admin | `{ note }` required → returned |
| POST | `/api/admin/publish` | reviewer/admin | Runs rules server-side; 409 if any change unapproved or any blocking problem; creates `content_version` N |
| POST | `/api/admin/discard` | any (A14 working assumption) | Working copy → live version |
| GET | `/api/admin/versions` | any | History |
| GET | `/api/admin/export/cases.json?source=published|working` | any | 09 §2 shape; never diagnoses/case ids |
| GET | `/api/admin/rotations/:id/export.json` | any | Rotation JSON (09 §2a) |
| POST | `/api/admin/import/rotation` | author+ | Validates; returns diff lines or problems; "Add as a draft change" |
| GET/PATCH | `/api/admin/learners`, `/:id` | read any; write admin | plan/cohort change (production: via billing), `POST /:id/reset-rotation { rotationId }` (keeps certificates, A15; keep attempts on record marked not counting) |
| GET/POST/PATCH/DELETE | `/api/admin/cohorts` | read any; write admin | seats ≥ members; cannot delete with learners |
| GET/POST/PATCH/DELETE | `/api/admin/team` | admin | last admin can't be removed/demoted |
| GET | `/api/admin/audit` | admin | Recent account changes |
| POST | `/api/admin/uploads` | author+ | Icons/files (Planned): type and size checks |

## 8. AI services (internal) [AGREED intent]
`POST /internal/ai/history-score`, `/documentation-score`, `/professor-feedback`, `/ask-professor`, `/skill-guidance`, `/nurse-reply`. Every output passes a language filter (no diagnosis outside debrief contexts, no time words, no "EPA" except HowMade, no "case/department" for learners). Nurse replies: no clinical guidance; out-of-scope → handoff.

## 9. Rate limits and security [PROPOSED]
Auth endpoints 10/min/IP; forgot-password 5/hour/email; AI endpoints 30/hour/learner; CSRF token on cookie-auth mutations; staff endpoints on a separate origin or path with SSO; all learner data scoped by session account id.
