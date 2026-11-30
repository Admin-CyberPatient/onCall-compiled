# Product requirements

Tags: **[IMPLEMENTED]** in the prototype · **[AGREED]** decided, not (fully) built · **[PROPOSED]** recommendation from this package · **[MOCK]** faked · **NEEDS CLARIFICATION** (see [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md)).
Source of truth: `docs/current/01_Current_Rules.md`. Rule IDs below (R-xx) are used by [TASKS.md](TASKS.md) and [TESTING.md](TESTING.md).

---

## 1. Purpose and objectives

| | |
|---|---|
| Product | **OnCall by CyberPatient**: a direct-to-learner virtual hospital on the web. |
| Problem | Learners need deliberate clinical practice on realistic patients with feedback that names what to fix, without needing a placement or a teacher on hand. |
| Core loop | Choose a rotation → meet a patient → run the visit in the CyberPatient simulation (professor inside) → debrief with six competency scores → see who to see again → earn the rotation certificate → go on call (weekly shifts of mixed patients). |
| Objectives | (1) A clear path through each rotation (2 Guided → 2 Supervised → 2 Independent). (2) Feedback that reads like a real preceptor. (3) A competency map that shows growth. (4) A certificate that means something (every skill at the target). (5) A calm, guilt-free weekly rhythm measured in visits. (6) A Free → Premium path that never takes away the learner's work. |
| Marketing message (later) | Lifelong learning; getting better and more confident. |
| Scope now | Every screen **outside** the simulation (desktop 1280 first, works at 390). The simulation's own interface is not redesigned; only the professor overlay is added (not yet designed). |

---

## 2. Users and roles

### 2.1 Learner-side roles
| Role | Who | Access |
|---|---|---|
| **Visitor** (signed out) | Anyone | Landing, onboarding, Your plan, Sign up, Sign in, Forgot password. A public e-portfolio link when the owner shared it [AGREED]. |
| **Learner · Free** | Signed-up learner without a subscription | Guided patients (phase 1) of every open rotation, their debriefs (Professor's feedback: whole visit readable; per-skill feedback locked; Breakdown free — see §3), Home, Rotations, Progress (Skills basic, Visit history, Certificates shelf, Clinical habits), Library, Settings, charge nurse. |
| **Learner · Trial** | Started the 7-day free trial (card up front) | Everything Premium has, until `trialEnds`. |
| **Learner · Premium** | Paying subscriber (monthly or yearly) | Everything. |
| **Learner · Institution** | Joined via a school's cohort invite | Everything; no plans or billing shown ("Provided by {institution}"). Cohort-restricted rotations: **NEEDS CLARIFICATION (A11)**. |

Learner profile facts used by the product: name, full name, name on certificates, email, career/training stage, country (required at sign-up), university/school (optional), weekly goal (visits), doctor's voice (Female/Male), nurse tips on/quiet, nurse reads aloud, e-portfolio public/private, show in-progress rotations on e-portfolio, Clinical habits on certificates.

### 2.2 Admin roles (CyberPatient staff only; no institution faculty accounts in v1) [AGREED, prototype simulates with a "Viewing as" switch]
| Role | Can |
|---|---|
| **Author** | Create and edit drafts of content; send changes for review. Sees account pages (Learners, Cohorts, team) read-only. |
| **Reviewer** | Everything an Author can, plus Approve / Send back (with a note) and Publish. Never approves their own change. |
| **Admin** | Everything, plus account records: learners (plan, cohort, reset a rotation), cohorts, team and roles. There is always at least one Admin. |

### 2.3 Characters (not users)
- **Charge nurse**: everywhere outside the simulation. Platform help and patient routing only. Never gives clinical guidance ("That's one for your professor. I can help you find a patient or a page."). Calm, brief, no exclamation marks. Never labelled AI.
- **Professor**: inside the simulation (overlay, planned) and in the debrief. Speaks only when needed, never upset, always encouraging.
- Looks: both women; 2D illustrated is the working assumption (style test pending). Static images for MVP: nurse 1 image; professor 5 states (Attentive · Nudge · Pleased · Warm · Curious). They never appear on the same screen. First appearance labelled "Your charge nurse" / "Your professor". Names are placeholders — **NEEDS CLARIFICATION**.

---

## 3. Plans and entitlements

R-PLAN-1 [IMPLEMENTED] Plan tiers: `free`, `trial`, `premium`, `institution`. `isPremiumPlan(l) = plan !== 'free'`.

| Capability | Free | Trial / Premium / Institution |
|---|---|---|
| Guided patients (slots 1–2) in every open rotation | Yes | Yes |
| Supervised and Independent patients (slots 3–6) | **Locked** (status `premium`; starting opens `upgrade:supervised`) | Yes |
| Debrief: whole-visit Professor's feedback | Yes | Yes |
| Debrief: per-skill professor feedback | Locked ("Unlock with Premium" → `upgrade:professor`) | Yes |
| Debrief: Breakdown tab | **Free** (confirmed by Samyak 16 Nov: "keep breakdown as free and professors feedback as a premium feature") | Yes |
| Competency map, My patients, charge nurse | Yes | Yes |
| Certificates and e-portfolio sharing | No (cannot finish a rotation) | Yes |
| Shifts | Locked (`upgrade:oncall`) | Yes, after the first certificate |
| Progress: compare with a date, Watch it grow, Table (legacy wording "Compare, Play and Table") | Locked (`upgrade:progress`) | Yes |
| Plans / billing UI | Shown | Institution: hidden ("Provided by {institution}. Everything is included.") |

R-PLAN-2 [AGREED] Locks must be enforced server-side too, not only hidden in the UI.
R-PLAN-3 [AGREED] Downgrade never deletes progress ("Everything you do stays yours on either plan").
R-PLAN-4 [IMPLEMENTED, MOCK prices] Prices per region (`data/pricing.ts`, example only): CA CA$19/mo · CA$149/yr; US US$15 · US$119; UK £12 · £95; EU €14 · €109; IN ₹499 · ₹3999; Other US$9 · US$69. Free shows the currency's zero. Yearly saving label = `Save {round((1 − year/(month×12))×100)}%`. Region default guessed from `navigator.language` country part (CA, US, GB→uk, IN, EU list IE FR DE ES IT NL BE PT AT FI → eu, else ca); changeable on Plans. Production: region from billing country/IP and prices from Stripe — **prices and regions NEEDS CLARIFICATION**.
R-PLAN-5 [AGREED] Trial: 7 days, card collected up front, reminder email 3 days before the end (on Stripe `customer.subscription.trial_will_end`), first charge at trial end unless cancelled.
R-PLAN-6 [IMPLEMENTED, MOCK] Tax line: CA "HST (Ontario, 13%)" at 13%; US "Sales tax" 0; others "VAT or GST" included. Production: Stripe Tax from card country + postal code.

### 3.1 Upgrade moments [IMPLEMENTED; design chosen 11 Nov]
Modal `upgrade:<kind>`; kinds and trigger:
| Kind | Trigger |
|---|---|
| `supervised` | Free learner starts or opens a Supervised/Independent patient; Home "next patient" is a premium patient; after the Guided phase milestone (`free-guided`). |
| `oncall` | Free learner opens Shifts or the Shifts mode. |
| `professor` | Free learner taps "Unlock with Premium" on per-skill professor feedback. |
| `progress` | Free learner uses compare-with-a-date or Watch it grow. |
| `breakdown` | Legacy kind still handled by the modal; no current trigger since Breakdown is free. Keep or delete — **NEEDS CLARIFICATION**. |
Every upgrade modal's primary action starts the trial checkout (`checkout`, `coStep: 'trial'`) for a Free learner; secondary "Not now" closes; a "Compare plans" link goes to Plans. Exact copy per kind: prototype `screens/Overlays.tsx`.

R-PLAN-7 [IMPLEMENTED] **Trial offer**: on the very first Home visit after sign-up for a Free learner (`firstVisit` true, not yet `trialOffered`), modal `trial-offer` ("Try Premium free for 7 days") opens once.

---

## 4. Business rules

### 4.1 Language (applies to every learner-facing string)
- R-LANG-1 Say "rotation" and "patient"; never "department" or "case" (Admin screens may say "case", "diagnosis").
- R-LANG-2 Name a patient by full name ("Nino Akobia"), never title + surname (`honorific(p) = p.name`). Pronouns from `sex`: Male → him/His, Female → her/Her, else them/Their.
- R-LANG-3 Never "EPA" except the debrief's "How this feedback was made" note.
- R-LANG-4 Spell **OnCall**. No exclamation marks from the nurse. No guilt, streaks, confetti, emoji, sparkle AI icons.
- R-LANG-5 Never a diagnosis outside the debrief (also not in reading titles before the debrief, nurse lines, shift cards, patient page, Home). Admin checks block learner fields that name the patient's diagnosis (rule 18).
- R-LANG-6 Shift patients never show rotation or body system; they show name, age, setting and complaint.

### 4.2 Competencies and scores
- R-COMP-1 [IMPLEMENTED] Exactly six competencies, in this order (index 0–5): **History taking** (short "History") · **Physical exam** · **Decision making** (short "Decisions") · **Management** · **Treatment** · **Documentation**. One-line meanings (shown in the competency panel):
  - History taking: "Asking the right questions, in a sensible order, and hearing what matters."
  - Physical exam: "Choosing the right examination and reading the findings correctly."
  - Decision making: "Building a differential and choosing the tests that narrow it."
  - Management: "Deciding what happens next: admit, refer, monitor or escalate."
  - Treatment: "Choosing safe, evidence-based treatment at the right dose."
  - Documentation: "Writing a note the next clinician can trust and act on."
  - "Discharge and follow-up" was removed 16 Nov; its items now score as Treatment, Management or Decision making (per `dev/competencyMapAgreed.ts`, agreed with professors — do not change).
- R-COMP-2 Each attempt stores `scores: (number|null)[6]`, integers 0–100; `null` = the patient does not test that competency.
- R-COMP-3 Target: global default `TARGET = 80`; each rotation may set `target` (Admin, 50–100). `targetFor(rotationId) = rotation.target ?? 80`. Faculty confirmation of 80 pending (F1).
  - **Which target a view uses (resolved 16 Nov, implemented):** anything about one rotation or one rotation patient compares with `targetFor(rotation)` — competency panel for a rotation, who to see again (`targetOfPatient`), the nurse's lowest skill and certificate answer, Home's map info, Progress certificate seals and lines, certificate wording, debrief New best and score plan. Combined views ("Everything combined" panel, Progress skills, AI prompt, Portfolio) use 80. Targets themselves stay as set in Admin (80% for most rotations); nothing changes values.
- R-COMP-4 History taking score (AI, from the recorded conversation) [AGREED 21 §5]: **What you found out (60)** = 50 × found ÷ required + 10 × parts covered completely ÷ parts (asked-but-unanswered doesn't count); **How you asked (30)** = 30 × met ÷ applicable (14 yes/no checks: introduces self; opens with open question; open→closed; one question at a time; plain words; no leading questions; acknowledges emotion; asks patient's ideas/fears; signposts topic change; summarises; closes; follows up a positive answer; keeps related questions together; asks about a serious cause); **Staying focused (10)** = 10 − 1 per unneeded or repeated question, floor 0. Prototype: `data/historyReview.ts` for Adha Hunt and Donna Williams.
- R-COMP-5 Documentation score (AI, from the chart) [AGREED 19 §2, 21 §6]: **What it covers (60)** = 10 items × 6 (Met 6 / Partly 3 / Missing 0): (1) chief complaint + HPI, (2) relevant background, (3) hypotheses, (4) exam findings tied to HPI + emergent-care reason, (5) differential rationale, (6) labs/imaging support/reject, (7) working diagnosis rationale, (8) management rationale, (9) treatment rationale + SOAP per post-op day, (10) discharge summary; judged by 2–5 key elements from the case's gold standard; **How it reads (30)** = 30 × met ÷ 9 PDQI-9 checks; **Accuracy (10)** = 10 − 2 per thing written but not done, floor 0. Where a visit has no note, the stored sixth score stands in. Prototype: `data/documentation.ts` (Donna Williams).
- R-COMP-6 Physical exam, Decision making, Management, Treatment scores come from the CyberPatient case answer key (Breakdown items with points). Exact scoring formula from the simulation — **NEEDS CLARIFICATION (D-series, owned by the simulation team)**.

### 4.3 Rotations and phases
- R-ROT-1 [IMPLEMENTED] A rotation has exactly 6 patients, in order: Guided 1, Guided 2, Supervised 1, Supervised 2, Independent 1, Independent 2. `phaseOf(index) = ['Guided','Supervised','Independent'][floor(index/2)]`.
- R-ROT-2 A rotation also has a **pool** of shift patients (joins shifts once certified), `presentations`, `blurb`, `objectives` (learners see the first 4 on Rotations; ObjectivesCard fits to height), optional `target`, `live`.
- R-ROT-3 `live === false` = unpublished: kept so learners already in it can finish; never offered to start (`OPEN_ROTATIONS`).
- R-ROT-4 Phase unlock: a patient in phase k>0 is `locked` until every patient of earlier phases has ≥1 attempt. Phases 2–3 are `premium` for Free learners (regardless of progress).
- R-ROT-5 The learner has one **current** rotation (`learner.current`). Switching (modal `switch:<rotationId>`) changes `current`, keeps all progress everywhere. A learner can switch any time.
- R-ROT-6 Help by phase (inside the simulation) [AGREED]: Guided 1 = technical help only (baseline, "where you started"); Guided 2 = technical + medical help (first attempt only); Supervised = technical only; Independent = none. **Learner wording (24 Nov):** never "technical" or "medical help"; technical help is "your professor shows you where to go next", medical help is "hints about what to ask, examine or prescribe" (`pages/22_patient_page.md` C4). Help belongs to the first attempt; replays get technical help only (proposed, faculty to confirm).
- R-ROT-7 Tries per step [AGREED, needs CEO + D8]: Guided 3 · Supervised 2 · Independent 1. History taking excluded.
- R-ROT-8 [IMPLEMENTED] All rotations list shows rotations that are open, or current, or started, or certified. Sort rank: current (0) → in progress (1) → completed/certified (2) → not started (3). Within ranks 1 and 2: most recent visit first; ties and rank 3: name A–Z. Tags: certified → "Completed" + "On shifts"; current → "Current · d of 6"; started → "In progress · d of 6"; else "Not started".

### 4.4 Patient status (per learner) [IMPLEMENTED `statusOf`]
Evaluated in this order:
1. `paused` if `learner.paused.id === patientId`.
2. `seen` if the learner has ≥1 attempt.
3. `new` if the patient is a pool (shift) patient.
4. `premium` if the patient's phase start index > 0 and the plan is Free.
5. `new` if every patient in earlier phases has ≥1 attempt, else `locked`.

**Next patient** (`nextPatient`): the first patient of the current rotation, in slot order, with no attempts and status not `locked`/`premium`; `null` if none.

### 4.5 Attempts, best attempt, replays, start over
- R-ATT-1 An **attempt** is created when a visit is finished (reaches the debrief). Paused visits are not attempts.
- R-ATT-2 **Best attempt** = the attempt with the highest overall; ties keep the earlier one. A patient counts by its best attempt **as a whole** (all six scores from that one attempt).
- R-ATT-3 `overall(scores)` = round(mean of non-null scores); 0 when all null.
- R-ATT-4 Rotation patients can be replayed any time; replays count as visits. Shift patients: **no replays**.
- R-ATT-5 **Start over** (modal `startover:<id>`): only on the patient page, only for Guided and Supervised patients, only when the patient is paused; confirmation "Erase and start …" discards the paused place and starts the patient fresh. Previous finished attempts are kept.
- R-ATT-6 Debrief header shows "Overall", "Completed" (date) and "Time spent" (e.g. 00:42:18) [Time spent is MOCK].
- R-ATT-7 After a replay, the debrief says whether it is a **new best** (NewBest) or "best stays" with the previous best.

### 4.6 Pausing
- R-PAUSE-1 [IMPLEMENTED] **One paused patient per learner**, across rotations and shifts. Stored: `{ id, where, thought?, closedTab? }` (`where` e.g. "physical exam"; `thought` = the learner's "leading thought" given on stop).
- R-PAUSE-2 Starting any other patient while one is paused opens `paused-warning:<newId>`: primary "Finish {paused} first" (goes to the paused patient), secondary starts the new patient and **clears** the paused one (`start(id, force=true)`), "Cancel"/"Not now" closes.
- R-PAUSE-3 Stop happens via the professor's menu inside the simulation ("Stop for today" is the first item). Prototype: "Stop for today" button on the visit stand-in.
- R-PAUSE-4 Resume from Home (paused hero card) or the patient page. Resuming sets `catchup: true` (the professor's catch-up before going back in — planned).
- R-PAUSE-5 Closing the browser tab mid-visit → **NEEDS CLARIFICATION (D18)**; `closedTab` flag exists.
- R-PAUSE-6 Multi-day patients are just paused patients. No ward days.

### 4.7 Finishing a visit (the `finish` algorithm) [IMPLEMENTED in `state/app.tsx`]
On finish of patient P with scores S:
1. Append attempt `{date, scores: S}` to `attempts[P]`.
2. If P was paused, clear `paused`.
3. `weekVisits += 1`; today's day mark becomes `today-visit`; `backAfterBreak = false`.
4. If P is a pool patient, set that shift patient's `seen = overall(S)`.
5. If P is a rotation patient and this is its **first** attempt:
   - If all 6 rotation patients now have attempts: if any `rotationScores` competency (non-null) < `targetFor(rotation)` → milestone `below`; else → milestone `cert` and add the rotation to `certificates`.
   - Else if P's phase is now complete: milestone `free-guided` if it was the Guided phase and plan is Free, else `phase`.
6. Store `lastVisit = { id, prevBest, now, replay, before }` for the debrief's new-best logic, reset debrief view to whole visit.
7. Navigate to `debrief-<P>`.
- **Replays earn the certificate (resolved 16 Nov, implemented):** certificate eligibility is re-checked after **every** finished rotation attempt, first visit or replay. The first time all six are seen and every skill is at target, the certificate is issued once and the `cert` milestone shows (also on a replay). Phase and `below` milestones still fire only on a patient's first visit.

### 4.8 Certificates
- R-CERT-1 [AGREED] A rotation certificate is earned when **all 6 patients have ≥1 attempt** and **every competency's rotation score (best attempts, non-null) ≥ the rotation target**. There is no sign-off patient (13 Nov).
- R-CERT-2 Earning it puts the learner **on call** for that rotation: its pool patients can join shifts.
- R-CERT-3 Issue date = date of the latest visit with any patient in the rotation (`lastVisitIn`).
- R-CERT-4 Wording is content (Admin → Certificates): heading, award line (with `{target}`), two stamp lines ("On call" stamp), optional per-rotation title (≤40 chars fits one line). Name printed = `nameOnCertificate` (editable in Settings; validation "Enter the name you want printed." when empty).
- R-CERT-5 Certificate milestone is two steps: confirm the name → show the certificate with **Add to LinkedIn**, **Copy link**, **Download PDF** [MOCK actions].
- R-CERT-6 Certificates are private until the e-portfolio is shared. Optional Clinical habits on certificates (`habitsOnCertificates`, off by default).

### 4.9 Shifts (On call)
- R-SHIFT-1 Locked until the first certificate (and Premium). Lock story: "Finish your first rotation and I'll start putting you on shifts." The way to shifts is shown as a 3-stop path: the rotation's six patients → its certificate → shifts.
- R-SHIFT-2 A shift mixes pool patients from **all certified rotations**. Never show rotation or body system; show name, age, setting, complaint. Learner chooses the order; one at a time.
- R-SHIFT-3 Shift page title "N patients waiting"; "N of M seen"; three rules: you choose the order (start with whoever sounds most urgent) · on your own: no help, no replays · each patient counts toward this week's goal.
- R-SHIFT-4 Shift visits count as visits and feed the combined radar. No replays. Full debrief; it ends with "Back to shifts". **No shift reports** (dropped 11 Nov).
- R-SHIFT-5 Returning patients: a patient done badly comes back after about 30 days; a better score replaces the old one. Threshold for "badly" — **NEEDS CLARIFICATION**.
- R-SHIFT-6 Unseen shift patients carry over; after a while they can be swapped ("seen by another team", no penalty). "A while" — **NEEDS CLARIFICATION**.
- R-SHIFT-7 Week done: nurse card "You've seen everyone on this week's shift" with **Assign me more patients** (adds 3 from the pool, `shift.extra += 3`), **Come back next week**, **All rotations**. Pool empty state exists (scenario `pool-empty`).
- R-SHIFT-8 First shift: the Admin picks exactly 3 pool patients with a setting, no repeats, settings should mix (warning).
- R-SHIFT-9 Shift generation (size, cadence, mix) beyond the first shift — **NEEDS CLARIFICATION (backend)**; prototype data is illustrative.

### 4.10 The week, visits and time
- R-WEEK-1 **Visits are the only weekly measure.** A visit = one patient seen through to the debrief (rotation or shift; replays count; paused doesn't until finished).
- R-WEEK-2 Weekly goal (visits) is set from onboarding's time answer: less than 1 hour → 1 · 1–3 hours → 3 · 3–6 hours → 5 · more than 6 hours → 10 (authored content, Admin → Settings). Editable in Settings.
- R-WEEK-3 Practised day = any day the learner started, resumed or finished a patient (event timestamps). Day row Mon–Sun in the sidebar This week card; month calendar in Progress → Clinical habits. Missed days neutral.
- R-WEEK-4 Week boundary: Monday–Sunday in the learner's time zone [PROPOSED]; time zone source — **NEEDS CLARIFICATION**.
- R-TIME-1 Never show time to learners. Allowed exceptions only: (a) onboarding time question, (b) Your plan "About N weeks" (weeks only), (c) debrief "Time spent" for that visit, (d) the onboarding reply defining a visit ("about an hour"), (e) Settings weekly-goal hint ("about an hour each"). (f) **Clinical habits** (Progress, and on certificates/e-portfolio when the learner turns it on) shows **hours spent with patients each day** — confirmed by Samyak 16 Nov. These hours are time inside patients only (simulation events), never time on the site, and appear nowhere else.
- R-TIME-2 No timers anywhere during a visit.

### 4.11 Clinical habits (activity index) [IMPLEMENTED, MOCK data, formula draft]
- Weekly target hours = `max(1, goal) × HOURS_PER_VISIT` (HOURS_PER_VISIT = 1).
- Each day's value = **hours spent with patients that day** (summed time inside patients, pauses excluded; days after today empty). Index = hours with patients in the last 7 days ÷ weekly target, as 0–100, capped at 100. Time counted = time inside patients (simulation events), not time on site.
- Habit word [IMPLEMENTED `habitWord`]: **Strong** (index ≥ 90) · **Steady** (≥ 60) · **Building** (≥ 30) · **Getting started** (< 30). (01 §6 still says "Highly / Moderately / Lightly active" — the code is newer; NEEDS CLARIFICATION which wording ships.) Private by default; never changes scores.
- Karim's per-day cap is parked (S7a). Formula owner: Karim — **NEEDS CLARIFICATION**.

### 4.12 Debrief
See `pages/24_debrief.md` for the full page. Rules:
- R-DB-1 The debrief is the only place a diagnosis may appear.
- R-DB-2 Header: portrait, name (h1 = name only), rotation · phase (or shift setting), Overall, Completed, Time spent. Breadcrumb ends "Debrief".
- R-DB-3 Two views (tabs on phone): **Professor's feedback** (whole visit + per skill) and **Breakdown** (item-by-item record from the answer key with All / Correct / To fix filter, Open all / Close all, "N to fix · N unsafe").
- R-DB-4 Score strip: six skill tiles (score vs target); selecting a tile filters to that skill (`dbSkill`). `all` = whole visit.
- R-DB-5 Professor feedback follows AAMC + AFMC EPA language internally; reads like a preceptor (21 §3). "For your next patient" advice. "Ask your professor" about any mistake (AI planned).
- R-DB-6 Patient chart modal (`dbChart`) shows the learner's chart for that visit.
- R-DB-7 Ends with **Up next** (rotation: next patient / resume / open rotation; shift: next shift patient / Back to shifts) and see-again suggestions.
- R-DB-8 Debrief version: prototype default "Current" (Direction D, `DebriefD.tsx`); a "Simple" version (E, `DebriefE.tsx`) exists. **Current (Direction D) is the default** (confirmed by Samyak 16 Nov). Build D; Simple is not shipped.
- R-DB-9 "How this feedback was made" note explains sources (the only place "EPA" appears).

### 4.13 Onboarding and recommendation
- R-OB-1 One question per screen before sign-up: You (career) → Why → [Placement, only if Why = "Upcoming placement or new job"] → Your week (time) → Your plan. No Skip; Continue disabled until answered with hint "Choose an answer to continue". Number keys pick answers, Enter continues, arrows move.
- R-OB-2 Careers: Medical student · Nursing student · Physician assistant student · Pre-med (including high school) · Resident or junior doctor · International medical graduate · Practising clinician · Something else (type it). Each has a nurse reply (authored).
- R-OB-3 Reasons: Preparing for a career in medicine or health · Preparing for an exam · Upcoming placement or new job · Continuing professional development · Something else. Exactly one reason asks about the placement.
- R-OB-4 Placement step (step 2, only when Why = the placement reason): "What do you want to practise first?" — "Your placement, or whatever you'd like to learn. I'll start you there." Options = open rotations (minus a `NOT_OFFERED` list), alphabetical, each with its rotation icon, three columns. (01 §5 words it "What's your placement in?"; the prototype copy above is newer.) If the chosen name matches an open rotation, recommend it; else **Cardiology** ("a good place to start: common patients, and the basics of everything else"). Career, exam and time never change the rotation.
- R-OB-5 Step order [IMPLEMENTED]: −1 nurse intro → 0 career ("Something else" reveals "Tell me in a few words") → 1 why ("What brings you to OnCall?" / "So your first rotation fits.") → 2 placement (conditional) → 3 time → 4 source ("How did you find us?" / "Last one. It helps us know where people hear about OnCall."; "Something else" reveals "Where did you hear about us?"; reply "Thanks. That's everything I need. Next, your plan.") → Your plan (thinking pause first). Progress labels: You (0) · Why (1–2) · Your week (3) · Your plan (4+). Back from 3 goes to 2 or 1 depending on Why.
- R-OB-6 Your plan: recommended rotation + reason, first patient, weekly goal, **About N weeks** where N = ceil(6 ÷ visits per week) (visits per week from the time answer, default 3), a step rail of the six visits then certificate then shifts, and "Choose another rotation" picker.
- R-OB-7 Answers held before sign-up and attached to the new account [AGREED D13; PROPOSED: server session or local storage until account creation].

### 4.14 Accounts
- R-ACC-1 Sign up: email + password (≥8 chars) or Google (Apple planned?) → **About you**: country (required), university or school (optional). Prototype validation: email must match `/^\S+@\S+\.\S+$/`; an email already in use shows an error (mock: anything starting "priya@"); password < 8 → "short" error.
- R-ACC-2 Sign in: email + password; "Keep me signed in" (long-lived session). Wrong credentials → error that does not reveal whether the email exists.
- R-ACC-3 Forgot password: request → "sent" state; sends a single-use link; never says whether the email has an account. Resend available.
- R-ACC-4 Invite (cohort) sign-up variant exists (`suInvite`).
- R-ACC-5 Email verification: planned, not designed — **NEEDS CLARIFICATION**.
- R-ACC-6 Sign-up has no name field in the prototype; name from Google/Apple or asked in Settings — **NEEDS CLARIFICATION** for email sign-ups.
- R-ACC-7 After sign-up: new learner = Free, `current` = plan rotation, `goal` from time answer, `firstVisit` true → Home (with trial offer and Your first week checklist).

### 4.15 Charge nurse
- R-NURSE-1 Fixed to a corner, movable by drag to another corner (position remembered per device, key `oncall-nurse-spot`). One-line status for the current page (`nurseLine`).
- R-NURSE-2 First-time tip per page (authored per page), "Got it" / "Show me around"; not shown when tips are quiet, during the tour, over a modal, or on the first visit.
- R-NURSE-3 Show me around: only on request; current page only; one area lit at a time. **Plays by itself (24 Nov):** her line shows as a caption and the tour moves on after the reading time; Pause / Back / Next / End; a stop marked `click` waits until the learner clicks the lit control. Each page's last stop points at the next page in the menu. Stop count: the old ≤5 limit no longer holds (Rotations has 7) — **NEEDS CLARIFICATION** whether Admin gets a limit. Only stops whose anchor is on screen; never empty (falls back to a stop at the nurse). Reduced motion: fade. Detail: `pages/01_charge_nurse.md` C3.
- R-NURSE-6 (24 Nov) Her voice: she runs the ward (books patients, speaks to them first, decides who the learner sees) and talks like a person; she never describes a page from outside, and anything about being tested or helped belongs to the professor. Applies to every line she says, including AI-generated answers in production.
- R-NURSE-4 Chat: opens on "what she'd bring up now" (up to 3 items), answers with a short "Checking…" line (550 ms; skipped under reduced motion), patient card, follow-up questions, Undo for changes she makes, "How I know this", "Was this helpful?" (goes to the team), "What I can help with" for out-of-scope, handoff to the professor for anything medical. Honesty line: "I can get things wrong. Your scores and patients are always on their own pages." Voice: reads messages aloud when on. Intents: see `pages/01_charge_nurse.md`.
- R-NURSE-5 Every screen must work with her closed.

### 4.16 E-portfolio and sharing
- R-EP-1 Private until shared (`portfolioPublic`). Shared = anyone with the link can see it.
- R-EP-2 Shows certificates, rotations (optionally in-progress ones), clinical skills, optionally Clinical habits. Add to LinkedIn.
- R-EP-3 Public URL format and what a visitor sees — **NEEDS CLARIFICATION** (prototype shows the owner's view with an owner strip).

### 4.17 Library
Built 20 Nov from the educational-resources export: see `pages/29_library.md` for the three pages and their rules. Collections are the source's categories; no reading time; no Skill filter until articles are tagged. Reading before the debrief is by presentation or skill, never diagnosis, Guided only, optional; after the debrief reading may name the condition. "More is on the way."

### 4.18 Appearance [IMPLEMENTED]
Colour mode Light / Dark / System; theme palette (16 options). Default: navy, light. Stored per device [PROPOSED: per account].

### 4.19 Notifications and emails
Not designed ("Notifications and emails: Later"). Only defined emails: trial reminder (3 days before end), receipts (Stripe), password reset. Tone: no guilt, streaks or time pressure.

### 4.20 Admin content rules
- R-ADM-1 Every content change: **Draft → In review → Published**, one reviewer, can't approve own change; editing a change again returns it to Draft. Learners only ever see Published.
- R-ADM-2 Account records (learners, cohorts, team) apply at once, Admin role only, audit-logged.
- R-ADM-3 Content checks (rules 1–30 in `09_Content_Model_and_Authoring.md` §3, implemented in `admin/rules.ts`) run live; blocking rules prevent Approve and Publish.
- R-ADM-4 Diagnoses and case ids never reach learners or `cases.json`.
- R-ADM-5 A rotation that is half-edited (empty slot, no name) is never served; learners see its last published version.

---

## 5. Formulas (reference)

| Name | Formula | Source |
|---|---|---|
| overall | round(mean(non-null scores)); 0 if none | `catalog.ts overall` |
| best attempt | max by overall, first wins ties | `catalog.ts best` |
| rotation score per competency | round(mean over rotation patients with an attempt of best-attempt score, non-null)); `n` = count | `rotationScores` |
| baseline ("where you started") | scores of the **first** attempt at Guided patient 1 | `startScores` |
| combined score (Progress) | same as rotation score but over patients filtered by `all` / `rotations` / `shifts` / `<rotationId>` (rotation patients of that rotation) | `combinedScores` |
| who to see again (skill i) | rotation patients with attempts (optionally in one rotation) sorted by best-attempt score on i ascending; optional `belowTarget` keeps < target | `whoToSeeAgain` |
| done count | rotation patients with ≥1 attempt | `doneCount` |
| phase state | for each phase: ids (2), done (0–2) | `phaseState` |
| certificate | all 6 done ∧ ∀ non-null rotation score ≥ targetFor | `finish` |
| weekly goal left | max(0, goal − weekVisits) | Shell, nurse |
| yearly saving | round((1 − year/(12 × month)) × 100)% | `pricing.ts` |
| checkout total | base + round(base × taxRate, 2) | `Checkout.tsx` |
| habits index | min(100, 100 × hoursLast7Days ÷ max(1, goal)) | `activity.ts` |
| History score | 60 + 30 + 10 parts, §4.2 R-COMP-4 | `historyReview.ts` |
| Documentation score | 60 + 30 + 10 parts, §4.2 R-COMP-5 | `documentation.ts` |

---

## 6. Status models

**Patient (per learner):** `locked` → `new` → (`paused` ⇄) → `seen`; `premium` for Free learners on slots 3–6 (becomes `new`/`locked` on upgrade).
**Visit (attempt lifecycle, simulation bridge):** `started` → (`paused` → `resumed`)* → `finished` (creates attempt) | `abandoned` (cleared by starting another patient; no attempt). Events: `attempt.started`, `attempt.paused`, `attempt.closed` (tab closed), `attempt.resumed`, `attempt.finished`, `attempt.abandoned` (`15_Backend_Integration.md`).
**Rotation (per learner):** not started → in progress (`doneCount` 1–5) → all six seen → certified (or below target, replay to lift).
**Subscription:** `free` → `trial` (checkout trial) → `premium` (trial converts or direct pay) → `free` (cancel at period end / trial cancelled / payment problem unresolved). Settings billing modes: `plan`, `change`, `cancel`, `trial-ending`, `back-free`, `payment-problem`.
**Content change (Admin):** `draft` → `review` → `approved` → published (cleared into a version) | `sent back` (with note) → `draft`. Rotation status: `draft` · `review` · `published` · `retired`; plus `live` false = unpublished from the site.

---

## 7. Permissions matrix (server must enforce)

| Action | Visitor | Free | Trial/Premium | Institution | Author | Reviewer | Admin |
|---|---|---|---|---|---|---|---|
| Read published content (rotations, patients sans diagnosis) | Landing/onboarding subset | ✓ | ✓ | ✓ (cohort subset, A11) | ✓ | ✓ | ✓ |
| Start Guided patient | – | ✓ | ✓ | ✓ | – | – | – |
| Start Supervised/Independent | – | ✗ (402/upgrade) | ✓ | ✓ | – | – | – |
| Start a shift patient | – | ✗ | ✓ if certified ≥1 | ✓ if certified ≥1 | – | – | – |
| Read own debrief | – | ✓ (per-skill professor locked) | ✓ | ✓ | – | – | – |
| Read diagnosis | only inside own debrief | same | same | same | ✓ | ✓ | ✓ |
| Share e-portfolio | – | ✓ | ✓ | ✓ | – | – | – |
| Billing | – | ✓ | ✓ | ✗ (hidden) | – | – | – |
| Edit content draft / send for review | – | – | – | – | ✓ | ✓ | ✓ |
| Approve / send back (not own) / publish | – | – | – | – | ✗ | ✓ | ✓ |
| Learners, cohorts, team changes | – | – | – | – | read | read | ✓ |

---

## 8. Edge cases (must be handled)
1. Learner with no attempts: radar shows the empty silhouette; headline encourages the first patient; Progress has empty states.
2. Paused patient in a rotation the learner switched away from: still the one paused patient; Home shows it.
3. Patient tests fewer than six competencies (null scores): excluded from that competency's mean and from overall.
4. Rotation unpublished while learner is in it: learner keeps access to finish; not offered to others.
5. Patient retired from a rotation: learners who saw it keep their visits; nobody new gets it.
6. Free learner finishes the Guided phase: milestone `free-guided` with upgrade path.
7. All six seen but below target: milestone `below` with "Helps most / Also helps" see-again picks on Home.
8. All rotations certified / pool empty: shift pool-empty state.
9. Trial ends: Settings `trial-ending`; plan → Premium if card OK, else `payment-problem` [AGREED as states; behaviour by Stripe].
10. Payment fails at checkout: `failed` step with "Your card was declined. Nothing was charged. Try another card, or pay with Apple Pay or Google Pay."
11. Back after a break (`backAfterBreak`): nurse "Good to see you again. Everything is where you left it." Home `break` scenario.
12. Weekly goal met: "Goal met. Anything more is extra practice."
13. Clipboard unavailable (Progress AI prompt copy): fallback shows the prompt to select manually.
14. Narrow screens: modals become bottom sheets ≤560 px; sidebar hidden ≤860 px.
15. Reduced motion: all transitions 0 ms; tours fade; showcase carousel does not autoplay.
16. Admin: a cohort with learners can't be removed; seats never below learners; last Admin can't be removed/demoted.

## 9. Automated and background behaviour
| Behaviour | Status |
|---|---|
| Trial reminder email 3 days before end | AGREED (Stripe webhook) |
| Trial converts / ends | AGREED (Stripe) |
| Weekly reset of `weekVisits` and day row every Monday | AGREED (implicit), PROPOSED job |
| Shift assignment per week, returning patients after ~30 days, swapping stale patients | AGREED rules, generator NEEDS CLARIFICATION |
| AI scoring of History taking and Documentation after each visit | AGREED (planned AI service) |
| AI professor feedback per visit / per mistake, "Ask your professor" | AGREED (planned) |
| Nurse chat as AI | AGREED (planned D11) |
| Content publish → learner site refresh | AGREED (on next load or push) |
| Link checking for reading items, icon/file upload | AGREED (server work) |

## 10. Error handling principles
- Every async action has loading, success and error states; errors say what happened and what to do, in one sentence, no blame.
- Never lose learner work: a failed save retries; a visit's paused place is kept server-side.
- Payment errors come from Stripe's decline reasons, shown under the card.
- Admin blocking checks show next to the field, as a count on list rows, and in full on Overview and Publish.
