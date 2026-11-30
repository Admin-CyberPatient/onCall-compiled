# Testing and acceptance criteria

Statements are testable ("GIVEN … WHEN … THEN …" shortened to "Given/When/Then" where useful). IDs are referenced from TASKS.md and pages. Use the 18 scenario fixtures (pages/90) as seeds and the jump states as the visual checklist.

## T-GLOBAL (every page)
1. No horizontal scroll at 320, 390, 768, 1024, 1280, 1440.
2. Every interactive element ≥44×44 px on touch; text ≥12 px.
3. Tab order follows visual order; focus is always visible.
4. Colour contrast ≥4.5:1 for text (3:1 large/UI) in light and dark, in every rotation colour.
5. With `prefers-reduced-motion`, no element animates position/scale; content appears immediately.
6. No learner-facing string contains "case", "department", "EPA" (except HowMade), a duration (except allowed exceptions), "sign off"/"signed off", "On call" spelled "On Call"/"Oncall", or any roster diagnosis outside the debrief (automated grep over rendered text per state).
7. Every page works with the nurse chat closed.

## T-SHELL
1. Sidebar visible above 860 px, hidden at ≤860 with a 64 px top bar and a 5-item tab bar.
2. This week card shows "{v} of {goal} visits", `goal` pips with `v` filled (capped), Mon–Sun with today highlighted.
3. Free learner sees "Free plan · See plans"; trial "Premium trial · ends {date}"; premium none.
4. Shifts nav/mode for a learner without a certificate opens the locked Shifts page (never a dead click); lock has sr text.
5. Me menu opens with Enter/Space, arrows move, Esc closes and returns focus; Sign out opens the confirm modal.

## T-MODALS
1. Opening any modal moves focus inside; Tab cycles within; Esc closes; focus returns to the opener.
2. Page behind doesn't scroll while open; ≤560 px renders as a bottom sheet where only the sheet scrolls.
3. Trial offer opens exactly once on the first Home visit of a new Free learner.
4. Each upgrade kind shows its title/benefits (pages/02 table); primary goes to Checkout (trial for Free).
5. Paused warning: "Finish {A} first" opens A; "Start {B}" clears A's pause and starts B; after it, only one pause exists (DB check).
6. Start over only offered for paused Guided/Supervised patients.
7. Switch: current rotation changes; attempts unchanged.
8. Competency panel lists rotation patients lowest first on that skill and uses the rotation target.

## T-OB (onboarding)
1. Continue disabled until an answer; hint "Choose an answer to continue".
2. Number keys select the matching option; Enter continues.
3. Choosing "Upcoming placement or new job" shows the placement step; other reasons skip it; Back mirrors it.
4. "Something else" reveals an input.
5. Time answers map to goals 1/3/5/10; first time reply defines a visit.
6. Your plan: placement match recommends that rotation; otherwise Cardiology; weeks = ceil(6/visits); thinking pause ≥3.3 s (2.1 s reduced motion).

## T-AUTH
1. Invalid email → "Enter an email like name@example.com."; password <8 → "Use at least 8 characters."; existing email → "That email already has an account. Sign in instead".
2. About you without country → "Choose your country."; with country → Home as a Free learner with the plan's rotation current and the chosen goal.
3. Forgot password returns the same screen and HTTP response for existing and unknown emails.
4. Wrong password shows an error; account existence not revealed (see OQ-10).
5. Keep me signed in → session survives browser restart; unticked → session cookie.
6. Sign-in, sign-up and sign-out reset the nurse to top middle.

## T-HOME
1. Title "Good afternoon/Welcome back, {name}"; Shifts mode "{n} patients waiting, {name}" / "Your shifts, {name}".
2. Top card state priority: certified → all six below target → paused rotation patient → premium next (Free) → next patient.
3. Below-target picks: ≤2 cards, one per weakest skill, no repeated patient, each only patients under target.
4. Map: empty silhouette before first patient; radar target ring = rotation target; Bars keeps the same card height.
5. Your first week shows only in week 1; items tick themselves; "See how your skills are tracked" appears after the first patient.
6. Free line shows only for Free and opens the trial offer.

## T-ROT
1. Tiles show the status texts in pages/21; Free sees "Part of Premium" on slots 3–6.
2. Locked tiles say which phase they open after.
3. All rotations sort and tags per R-ROT-8; unpublished rotations hidden unless the learner is in them.
4. Finished banner only when certified.

## T-PP (patient page)
1. Exactly one main action, in the sticky bar, per the table in pages/22.
2. First ever start opens the voice modal; subsequent starts don't.
3. Visit-kind facts match phase (Help/Tries/Replays).
4. Visits list shows 5 per page newest first; Newer/Older page; Debrief opens that attempt.
5. Head card never shows a diagnosis; shift patients show setting, not rotation.
6. Unknown id → "We couldn't find that patient." + Go Home.

## T-VISIT / T-PROG (server)
1. `POST /api/attempts` returns 402 for Free on slots 3–6 and shifts; 409 LOCKED when earlier phase incomplete; 409 PAUSED_EXISTS unless force.
2. `finished` creates an attempt with scores[6], overall = round(mean non-null).
3. Week visits +1; practised day recorded in the learner's time zone.
4. First completion of a phase sets milestone `phase` (or `free-guided` for Free Guided).
5. First completion of all six with all ≥ target issues a certificate with wording and target snapshots; otherwise `below`.
6. A replay lifting all scores to target issues the certificate once and shows the `cert` milestone; a later replay shows no milestone.
7. Best attempt = highest overall; lower replays never reduce displayed best.
8. Shift patient finished sets seen score; second start → 409 (no replays).
9. Changing a rotation's target later never revokes an issued certificate.

## T-DB (debrief)
1. Header shows name, rotation · phase (or setting), Overall, Completed, Time spent.
2. Skill tiles switch content; null skills show "Not tested".
3. Free: per-skill feedback locked with "Unlock with Premium" → upgrade:professor; Breakdown visible.
4. Breakdown filter counts match items; "N to fix · N unsafe" correct; Open all/Close all work.
5. "Show in breakdown" ↔ "Point n" links scroll to and focus the linked item.
6. Replay shows NewBest or "best stays" correctly.
7. Up next shows Meet/Resume/Open rotation for rotation patients; Next on your shift/Back to shifts for shifts.
8. Diagnosis may appear; verify it appears nowhere else for the same state.

## T-SHIFT
1. Locked for Free (upgrade:oncall) and for no-certificate learners (3-stop path).
2. Board title "N patients waiting", "x of y seen", three rules.
3. Cards never show rotation/body system (DOM + API payload).
4. Week done: Assign me more patients adds 3 (or pool-empty message); Come back next week → Home.

## T-PG (progress)
1. Headline rules (early days / grown most / default).
2. Showing filter changes scores per `combinedScores`.
3. Free choosing "a date" or Watch it grow opens upgrade:progress.
4. Copy prompt: copies template filled with data, no patient names/diagnoses; clipboard failure shows manual instructions with the text selected.
5. Visit history: paused on top, months newest first, filter All/Rotations/Shifts.
6. Habits: index = min(100, 100×hours7d/goal); word thresholds 90/60/30; calendar marks practised days.

## T-SET / T-BILL
1. Every toggle persists after reload.
2. Name on certificates empty → "Enter the name you want printed."
3. Cancel Premium keeps access until period end, then Free; progress unchanged; paused patient remains.
4. Trial ending and payment problem states show their alerts.
5. Institution learners see no billing or plans.

## T-CO (checkout)
1. Trial: Due today 0; timeline dates = start+7 and end−3.
2. Pay: total = base + tax rounded to cents; button "Pay {total}".
3. 3DS: "Confirming with your bank…" disables the form; cancel → failed state.
4. Decline shows the decline message under the card; nothing charged.
5. Plan becomes trial/premium only after the webhook; success screen offers Meet {next patient}.
6. Promotion code applies a Stripe promotion code.

## T-NURSE
1. Medical questions (diagnosis/dose/drug/treat/symptom) never get clinical content; reply offers Ask your professor.
2. Tips quiet/voice changes have working Undo.
3. Tour: only on-screen stops; never empty; Back/Next/Stop; Esc stops.
4. First-visit tip shows once per page, not during first visit or over modals.
5. Feedback Yes/No posts and shows "Thanks. That goes to the CyberPatient team."

## T-ADMIN
1. Author can't approve; reviewer can't approve own change; Approve disabled with blocking problems.
2. Publish blocked until all changes approved and no blocking problem; creates version N+1.
3. Editing an approved change returns it to Draft.
4. Learner payload after publish reflects the change; before publish it doesn't (production).
5. `cases.json` export contains no diagnosis or case id.
6. Last Admin can't be removed/demoted; cohort with learners can't be deleted; seats ≥ members.
7. Rotation id locked after first publish; unpublished rotation hidden from new learners but available to enrolled ones.
8. Each rule 1–30 shows its message at the field and counts on rows.

## P — Permission tests
1. Learner session → any `/api/admin/*` → 403; staff session → learner endpoints of another learner → 403.
2. Learner A cannot read learner B's attempts, debriefs, portfolio (unless public), billing.
3. Diagnosis fields never in any learner endpoint (automated over all endpoints with roster).
4. Free learner can't start slots 3–6 or shifts via API even if the UI is bypassed.

## Integration tests
Simulation events (signed, idempotent, out-of-order resume/pause), Stripe webhooks (replayed events), email sending (trial reminder content), content publish → `/api/content` ETag change, enrolment pinning across a publish.

## T-VISUAL
For every jump state ID (pages/90), a screenshot at 1280 and 390 compared with the prototype `app-v2` (`npm run dev`, demo bar). Differences require sign-off.
