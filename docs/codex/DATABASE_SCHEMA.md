# Data model and database schema

**Established** = shapes in `src/types/index.ts`, `docs/current/09_Content_Model_and_Authoring.md` §2 and the "Must" items of `docs/current/15_Backend_Integration.md` §2/§5. **Proposed** = table names, SQL types, keys and indexes in this file (the dev team decides). Types below use PostgreSQL notation.

Legend per field: **R** required · O optional · D default · U unique.

---

## 1. Content (versioned, written by the Admin, read by learners)

### 1.1 `content_version` [PROPOSED table; versioning AGREED]
| Field | Type | | Notes |
|---|---|---|---|
| id | uuid | R, PK | |
| number | int | R, U | 1, 2, 3 … ("Publish version N") |
| published_at | timestamptz | R | |
| published_by | uuid → staff_user | R | |
| summary | text | O | The "what changes for learners" lines |
| snapshot | jsonb | R | The full learner payload (§1.2–1.9) frozen at publish. Rows in the tables below may be stored per version or the snapshot alone may be the source [PROPOSED: tables hold the working copy; snapshot holds published]. |

### 1.2 `rotation` [ESTABLISHED shape `Rotation`]
| Field | Type | | Notes |
|---|---|---|---|
| id | text (slug, e.g. `gastro`) | R, PK | Editable until first publish, then **locked** |
| name | text | R | Learner-facing. e.g. "Gastroenterology" |
| blurb | text | R | Learner-facing; no diagnosis, no time words |
| objectives | text[] | R (≥1) | Learners see the first 4 |
| patients | text[6] → patient.id | R, exactly 6 | Order = Guided 1, Guided 2, Supervised 1, Supervised 2, Independent 1, Independent 2 |
| pool | text[] → patient.id | R (may be empty; empty warns) | Shift patients |
| presentations | text[] | R | |
| live | boolean | D true | false = unpublished from the site |
| target | int 50–100 | D 80 | Competency target for this rotation |
| sort_order | int | R | Admin site order |
| look | jsonb `RotationLook` | O | `{ image?: string, accent, learn, ink, soft }` hex; absent → navy |
| materials | jsonb `Material[]` | O | absent → generic titles |
| certificate_title | text ≤40 | O | Per-rotation certificate title |
| status | enum `draft|review|published|retired` | D draft | Admin meta |
| updated_by / updated_at | uuid / timestamptz | R | Admin meta |
Constraints: a patient id appears in at most one rotation (either `patients` or `pool`); rule 10 — only QA-passed cases can be placed.

### 1.3 `patient` (learner-facing) [ESTABLISHED shape `Patient`]
| Field | Type | | Notes |
|---|---|---|---|
| id | text | R, PK | e.g. `adha-hunt` |
| name | text | R | Full name; never title + surname |
| age | int or text | R | |
| sex | text | R | Male / Female / other; flagged when differs from case file |
| rotation | text → rotation.id | R | |
| role | enum `rotation|pool` | R | |
| presentation | text | R for rotation patients, null for pool | Never a diagnosis |
| complaint | text | R | The patient's opening words (trimmed from the case file) |
| portrait | text (asset URL) | O | null → initials |
| setting | text | R (rule 13, blocks) | Where the patient is seen ("Emergency · Bay 2", "Ward · Room 5", "Clinic 1"); must not give away the rotation (rule 20) |
| inpatient | boolean | R | |

### 1.4 `patient_faculty` — **staff only, never in learner payloads (Must)**
| Field | Type | | |
|---|---|---|---|
| patient_id | text → patient.id | R, PK | |
| case_id | text | R, U | CyberPatient case id |
| diagnosis | text | R | Faculty only |
| qa | enum `active|unverified` | R | Unverified can't be assigned |
| meta | jsonb `Meta` | R | status, updatedBy, updatedAt, reviewer?, note? |

### 1.5 `answer_key` / breakdown (from the CyberPatient case service) [ESTABLISHED as source; storage NEEDS CLARIFICATION]
Per patient: competencies → items `{ tag, criterionId, label, points 0–10 (blank = 1), why (required on items that cost points) }`; history question key (Required · Relevant · Not needed, with the patient's answers); Documentation gold standard with 2–5 key elements per item (21 §7). Reveal setting: Full explanation | Hints only. Never sent to learners except as the post-visit Breakdown of their own attempt.

### 1.6 `debrief_content` [ESTABLISHED in `content.ts`; authored in the case authoring tool]
Per patient: whatHappened (may name diagnosis), whatWorked[], whatDidnt[] `{ chose, why, should }`, doBetter[], reading[] `Material`. Generic template used when absent. In production written per learner visit by AI against the answer key; authored text = example and fallback (D22).

### 1.7 `material` (embedded in rotation) [ESTABLISHED `Material`]
`{ kind: 'Guide'|'Reading'|'Video'|'Grading'|'Reference', title R, note R, url O, source O (R for Reference), year O, skills O: competency names ("Helps with") }`. Rule 21 for references.

### 1.8 Site content singletons
| Entity | Shape | Notes |
|---|---|---|
| `first_shift` | patient.id[3] | Exactly 3 pool patients with settings, no repeats |
| `certificate_wording` | `{ kind, title, rule (award line, may contain {target}), stampTop, stampMain }` | Shared by all certificates; per-rotation title on rotation |
| `tour_setup` | `Record<pageId, { tip: string, stops: { target, text }[] }>` | Pages: home, rotations, oncall, progress, library, patient, debrief, account (and plans) |
| `onboarding_options` | `{ careers: {label, reply}[], reasons: {label, placement?: true}[] (exactly one placement), times: {label, visits}[], sources: string[] }` | Rule 23 |
| `ai_prompt_template` | text with placeholders | Rule 30 |
| `hospital_places` | text[] | Setting list for pickers |

---

## 2. Accounts and learners

### 2.1 `account` [AGREED: shared with CyberPatient — one sign-in]
id uuid PK · email citext R U · password_hash O (null for Google/Apple) · google_sub / apple_sub O U · created_at · email_verified_at O (verification NEEDS CLARIFICATION) · last_sign_in_at.

### 2.2 `learner_profile` [ESTABLISHED fields of `Learner`]
| Field | Type | | Default / notes |
|---|---|---|---|
| account_id | uuid PK → account | R | |
| name | text | R | First name used in greetings ("Welcome back, Priya") |
| full_name | text | R | |
| initial | char(2) | derived | Me menu avatar |
| name_on_certificate | text | R | D = full_name |
| career | text | R | From onboarding; editable |
| country | text (ISO 3166) | R | Asked at sign-up (About you) |
| institution | text | O | "University or school (optional)" |
| goal | int (visits/week) | R | From onboarding time answer (1/3/5/10); D 3 |
| voice | enum `Female|Male` | O until first start | Chosen on first patient start |
| nurse_voice | boolean | D false | "Read messages aloud" |
| tips_quiet | boolean | D false | |
| portfolio_public | boolean | D false | |
| portfolio_in_progress | boolean | D true | Show not-yet-certified rotations on e-portfolio |
| habits_on_certificates | boolean | D false | |
| current_rotation | text → rotation.id | R | D = recommended rotation |
| first_visit | boolean | D true | Drives first-visit overlays (trial offer, first week) |
| checklist_dismissed | boolean | D false | Your first week checklist (no dismiss control today — OQ) |
| trial_offered | boolean | D false | `view.trialOffered` in prototype |
| covers_seen, progress_seen, library_seen | boolean | D false | First-time covers |
| tips_seen | jsonb `Record<page, true>` | D {} | |
| theme / colour_mode | text / enum `light|dark|system` | D navy / light | [PROPOSED] move from device storage to account |
| onboarding | jsonb `{ career, careerOther?, why, placement?, time, source, sourceOther? }` | R | Attached at account creation (D13) |
| start_choice | enum `free|trial` null | O | From 11 §"How do you want to start?" — not in app-v2 (trial offer modal replaced it) — NEEDS CLARIFICATION |
| stage, week | text, int | derived | Prototype-only display ("week 6") |

### 2.3 `enrolment`
learner_id + rotation_id (PK) · content_version_id R (pinned at start, Must) · started_at R.

### 2.4 `attempt` [ESTABLISHED `Attempt` + 15 §2]
| Field | Type | | Notes |
|---|---|---|---|
| id | uuid | PK | |
| learner_id | uuid | R | |
| patient_id | text | R | |
| mode | enum `rotation|shift` | R | |
| content_version_id | uuid | R | |
| attempt_no | int | R | 1-based per learner+patient |
| phase | enum Guided/Supervised/Independent | R for rotation | help level used |
| status | enum `started|paused|finished|abandoned` | R | |
| started_at / finished_at | timestamptz | R / O | Dates only shown, never durations (except Time spent) |
| active_seconds | int | O | Pauses excluded; shown only as debrief "Time spent" |
| scores | smallint[6] (nullable elements) | R when finished | Index = competency order |
| overall | smallint | R when finished | round(mean non-null) |
| target_at_time | smallint | R | Snapshot (Must) |
| chart | jsonb | O | Patient chart as filled in |
| record | jsonb | O | Per-item results (Breakdown), conversation, history review, documentation review |
| debrief | jsonb | O | Generated feedback snapshot |
Index: (learner_id, patient_id, finished_at). Best attempt computed, not stored [PROPOSED; or materialised].

### 2.5 `pause` — **one per learner (Must)**
learner_id PK · patient_id R · attempt_id R · where text R (section, e.g. "physical exam") · thought text O (leading thought) · closed_tab boolean D false · saved_at R · saved_state_ref O (simulation's own pointer).

### 2.6 `practised_day`
learner_id + date (PK, learner's local date) — written on started/resumed/finished events. Day row and calendar read it. [PROPOSED materialisation; source AGREED = event timestamps]

### 2.7 `certificate`
id uuid PK · learner_id R · rotation_id R · issued_at R (= latest visit date in rotation) · verification_id text R U (`certId`) · wording_snapshot jsonb R · target_snapshot smallint R · U(learner_id, rotation_id).

### 2.8 `shift` and `shift_patient`
`shift`: id · learner_id · week_start date · extra int D 0 (Assign me more patients +3 each).
`shift_patient`: shift_id + patient_id PK · order int · seen_score smallint O · returning boolean D false · swapped boolean D false · added_at.
`pool_state` [AGREED concept]: learner_id + patient_id · last_score · comes_back_at (≈ +30 days when weak; NEEDS CLARIFICATION threshold) · swapped_at.

### 2.9 `subscription`
learner_id PK · plan enum `free|trial|premium|institution` D free · period enum `month|year` O · region text O · stripe_customer_id U O · stripe_subscription_id U O · trial_ends_at O · current_period_end O · cancel_at_period_end boolean D false · status (Stripe status mirror: trialing, active, past_due, canceled, incomplete) · payment_method_summary (brand, last4) O.

### 2.10 Institutions [AGREED concept, Planned]
`institution`: id · name. `cohort`: id · institution_id · name · rotations text[] ordered (A11) · seats int (≥ learners in it) · invite_code U. `seat`: cohort_id + learner_id. Joining a cohort → plan institution; leaving → free (A16).

### 2.11 Feedback signals
`nurse_feedback`: id · learner_id · message_text · rating `yes|no` · page · at ("Was this helpful? Your answer goes to the CyberPatient team").

---

## 3. Admin

| Table | Fields |
|---|---|
| `staff_user` | id · name · email U · role enum `author|reviewer|admin` · active. Rule: ≥1 admin always. |
| `change` | id · area (e.g. "Respirology · details", "· patients", "· look", "· reading", "· scores", "· on the site", "Shift settings", "First shift", "Rotation order", "Onboarding", "Certificates", "Show me around", "AI prompt", "<Patient> · details", "<Rotation> · imported from JSON") · status enum `draft|review|returned|approved` · author_id · reviewer_id O · note O · before jsonb · after jsonb · lines text[] (before/after lines learners would see) · problems jsonb · updated_at. Editing the area again → status draft. |
| `version_history` | content_version rows (who, when, what). |
| `audit_log` | id · staff_id · action · target (learner/cohort/team) · before · after · at ("Recent account changes"). |

---

## 4. Relationships (summary)
```
account 1─1 learner_profile 1─1 subscription
learner_profile 1─* enrolment *─1 rotation
learner_profile 1─* attempt *─1 patient *─1 rotation
learner_profile 1─0..1 pause ─1 attempt
learner_profile 1─* certificate *─1 rotation
learner_profile 1─* shift 1─* shift_patient *─1 patient(role=pool)
patient 1─1 patient_faculty (staff only)
cohort *─1 institution ; cohort 1─* seat *─1 learner_profile
change *─1 staff_user ; content_version *─1 staff_user
```

## 5. Content checks (validation, run on save and before publish)
Rules 1–30 are defined in `docs/current/09_Content_Model_and_Authoring.md` §3 and implemented in `src/admin/rules.ts` (reuse server-side as is). Summary of levels (10 §4):
- **Block publishing:** rules 1–4, 6, 8–14, 16, 18, 19, 20 (setting gives away the rotation), 21 (reference without source), 22 (debriefs, when shown), 23, 24, 28, 30 as defined.
- **Warn:** 5 (empty pool), 15 (sex mismatch), 16 (first shift settings don't mix), 17 (look contrast/hue too close), 20 (setting not starting Emergency/Ward/Clinic), 21 (no year / odd year / no link).
Each problem: level, plain sentence, link to the field.

## 6. Client view state (not persisted server-side)
Prototype `view` keys (in `useApp().view`, persisted in history). In production these become URL params or component state:
`modal` (`trial-offer`, `paused-warning:<id>`, `voice:<id>`, `startover:<id>`, `switch:<rotationId>`, `preview:<rotationId>`, `covers`, `upgrade:<kind>`, `cert:<rotationId>`, `signout`), `panel` (competency index) + `panelScope`, `milestone` (`phase|free-guided|below|cert`), `dbSkill` (`all|hx|ex|dm|mg|tx|doc`), `dbVisit`, `dbChart`, `lastVisit`, `homeMode`, `homeChart`, `rotTab`, `rotChart`, `pgTab`, `pgShow`, `pgCompare` (`start|date|none`), `pgFilter`, `epView`, `seName`, `billing` mode (`plan|change|cancel|trial-ending|back-free|payment-problem`), `coStep` (`pay|trial|confirm|failed|welcome|trialok`), `coTrial`, `period` (`year|month`), `region`, `coBack`, `obStep` (−1…4), `obCareer`, `obWhy`, `obPlacement`, `obTime`, `obSource`, `ypReady`, `ypPick`, `ypStaged`, `planRotation`, `suError` (`email|email-used|short|password|details|google`), `suDetails`, `suForgot` (`true|'sent'`), `suInvite`, `tour` (stop index), `chat`, `chatLeaving`, `nurseAsk`, `nurseField`, `tipsSeen`, `from` (back crumb), `coversSeen`, `progressSeen`, `librarySeen`, `trialOffered`, `ppVisitSel`, `ppVisitPage`, `catchup`.
Device storage: `oncall-nurse-spot` (nurse corner, reset on sign-in/up/out), appearance (theme, mode), `oncall-admin-v3` (prototype Admin — delete).
