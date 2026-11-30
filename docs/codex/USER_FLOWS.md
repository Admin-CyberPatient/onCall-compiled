# User flows

Each flow: entry → steps (pages) → decisions → system responses → data changes → alternatives → errors → completion. Page details are in `pages/`; rules in PRODUCT_REQUIREMENTS.

---

## F1. New learner: from landing to first patient
**Entry:** Landing → Get started.
| # | Page | User | System | Data |
|---|---|---|---|---|
| 1 | Onboarding −1 | Start | – | – |
| 2 | Onboarding 0 (You) | Choose career (or Something else + text) | Nurse reply | session `career` |
| 3 | Onboarding 1 (Why) | Choose reason | – | `why` |
| 3a | Onboarding 2 (only placement reason) | Choose a rotation to practise first | – | `placement` |
| 4 | Onboarding 3 (Your week) | Choose time | Reply defines a visit; goal = 1/3/5/10 | `time` |
| 5 | Onboarding 4 | Choose source | "Thanks…" | `source` |
| 6 | Your plan | wait ≈3.3 s; optionally Choose another rotation | Recommendation (placement match else Cardiology); About N weeks | `planRotation` |
| 7 | Sign up | Google/Apple or email + password → Create account | Validates; creates Free learner | account, profile, onboarding attached |
| 8 | About you | Country (required), school (optional) → Continue | – | country, institution |
| 9 | Home (first visit) | – | `trial-offer` opens once | `trial_offered` |
| 10a | Trial offer → Start my free week | | Checkout (trial) → F6 | |
| 10b | Not now | | Home with Your first week checklist; "Meet {first patient}." | |
| 11 | Patient page (Guided 1) → Meet | First ever start → voice modal → choose voice → start | | `voice` |
| 12 | Visit (simulation) | … | | attempt started |
**Errors:** invalid email, email in use (→ Sign in instead), short password, Google didn't finish, country missing, recommendation call fails (Try again). **Alternatives:** Back at any onboarding step; progress labels jump back; sign in instead.
**Completion:** first visit started.

## F2. Seeing a rotation patient (visit → debrief → next)
**Entry:** Home top card / Rotations tile / Patient page / nurse / Debrief Up next.
1. Patient page shows status. Decision by status: `premium` → upgrade:supervised (F7) · `locked` → no action · `paused` → Resume (+ Start over) · `seen` → See again · `new` → Meet.
2. Start: if another patient is paused → paused warning (F4). If voice unset → voice modal.
3. `POST /api/attempts` → simulation opens (help/tries by phase).
4. Finish → `attempt.finished` → server scores (answer key + AI for History/Documentation), stores attempt, `weekVisits+1`, practised day, shift seen, progression (milestones, certificate).
5. Debrief opens (whole visit). Replay → New best / best stays. Milestone overlay if set (F5).
6. Up next: Meet next / Resume / Open rotation / See again.
**Data:** attempt, pause cleared, week, certificates. **Errors:** simulation fails to launch (show retry, keep the patient unchanged [PROPOSED]); scoring delayed (debrief shows "being prepared" [PROPOSED] — NEEDS CLARIFICATION).
**Completion:** attempt stored and debrief read.

## F3. Stop and resume
1. In the simulation: professor menu → Stop for today → "What's your leading thought so far?" → `attempt.paused` (where, thought) → Home shows "{name} is waiting. Paused at {where}".
2. Closing the tab → `attempt.closed` → paused with `closed_tab` ("You closed the page mid-visit, so your place is saved at the last step.") (D18).
3. Resume (Home, Patient page, Progress visit history, nurse) → catch-up from the professor → simulation continues → `attempt.resumed`.
4. Start over (Guided/Supervised only) → confirmation → old attempt abandoned, new one starts.

## F4. Starting another patient while one is paused
Start B while A paused → `paused-warning:B`: **Finish A first** → A's patient page · **Start B** → A abandoned (pause cleared), B starts · Cancel. One pause per learner always (Must).

## F5. Finishing a phase / rotation, certificate
- Phase 1 done (Free) → `free-guided` milestone → Meet {next} with Premium → upgrade (F7).
- Phase done (paid) → `phase` milestone → Read your debrief.
- All six done, some skill under target → `below` → Start with {skill} → competency panel → who to see again → replay (F2). Home shows "All six patients seen." with Helps most / Also helps. When replays lift every skill to target → certificate and the `cert` milestone (16 Nov).
- All six done and all at target → `cert` → confirm name → certificate (LinkedIn, Copy link, PDF) → "Shifts are open" → Open shifts (F8) or back to debrief. Home: "You're on call for {rotation}." → Choose your next rotation (F9).

## F6. Trial / payment (Stripe)
**Entry:** trial offer, upgrade modal, Plans, Settings.
1. Checkout (`trial` or `pay`); choose Yearly/Monthly; region decides prices/tax.
2. Wallet (Apple/Google Pay, Link) or card (Payment Element); optional promotion code.
3. Submit → `confirm` (3D Secure by bank via Stripe).
4. Success → webhook updates subscription → `trialok` ("Your free trial has started") or `welcome` ("You're on Premium") → Meet next patient / Go to Home.
5. Decline → `failed` message; retry or wallet.
6. Trial: reminder email 3 days before end; converts at end unless cancelled; Settings shows `trial-ending`.
**Data:** subscription, plan. **Completion:** plan = trial/premium.

## F7. Hitting a Premium lock (Free)
Supervised/Independent patient, Shifts, per-skill professor feedback, Progress compare/Watch it grow → `upgrade:<kind>` → Try Premium (F6) · Not now · Compare plans (Plans). Nothing the learner did is lost.

## F8. Shifts
**Precondition:** Premium + ≥1 certificate (else locked path / upgrade:oncall).
1. Shifts: "N patients waiting", rules, cards (name, age, setting, complaint; never rotation).
2. Choose any patient → patient page (shift) → See {name} → visit (no help, one try, no replays).
3. Debrief (shift) → Next on your shift / Back to shifts.
4. All seen → "You've seen everyone on this week's shift" → Assign me more patients (+3) / Come back next week / All rotations; pool empty message.
5. Returning patients (~30 days after a weak score) and swapped ("Seen by another team") appear later.

## F9. Switching rotation
Rotations → All → Switch (or Preview → Switch) → switch modal → confirm → `current` changes → Rotations Current tab in the new colour. Paused patient stays paused. Progress kept.

## F10. Reviewing progress
Progress → Skills (choose scope/compare; Watch it grow; click skill → panel → Visit patient) · Visit history (Resume paused; open debriefs) · Certificates and habits (open certificate; Share your e-portfolio; Change goal in Settings) · Copy prompt for own AI.

## F11. Sharing the e-portfolio
Progress → Share your e-portfolio (or Settings → Sharing) → E-portfolio owner view → toggle Sharing on → Copy link / Add to LinkedIn → visitors open the public link; turning sharing off shows "This e-portfolio is private" to visitors.

## F12. Settings changes
Each toggle/select saves immediately; name on certificates validates; billing: Change to monthly → confirm; Cancel Premium → confirm (stays until period end) → `back-free`; payment problem → Update card.

## F13. Charge nurse help
Click nurse → chat (Right now items) → ask → Checking… → answer (+patient card/action/follow-ups) → Undo if she changed a setting; out of scope → What I can help with + Ask your professor; Show me around → tour (Back/Next/Stop). First-visit tip per page → Got it / Show me around.

## F14. Sign in / sign out / forgot password
Sign in (email+password, keep me signed in, or Google/Apple) → Home. Wrong → error. Forgot password → Send reset link → Check your email (always) → link → reset. Resend invitation → Check your email. Sign out (Me menu → modal) → Sign in page; nurse spot reset.

## F15. Admin: content change to publish
Author edits (rotation details/patients/look/reading/scores/on-site, first shift, certificates, tour, onboarding, AI prompt) → Draft change → Send for review → Reviewer approves (or sends back with note → author fixes → resend) → Publish version N (no blocking problems, all approved) → learners get the new version on next load (in-progress visits keep their version).
**Alternatives:** Discard all changes; Upload rotation JSON → draft change; Unpublish a rotation (learners in it can finish).

## F16. Admin: account records
Admin opens Learners → panel → change plan/cohort (via billing in production) or Reset {rotation} (confirm) → audit log. Cohorts: create, seats, rotations, invite link (planned). Settings → team roles (last Admin protected).

## Cross-feature dependencies
- Certificates gate Shifts; plan gates phases 2–3, Shifts, per-skill professor, Progress compare.
- The single pause affects every start (rotation and shift).
- Finishing any visit updates: week (sidebar, nurse, Home), Progress, patient page, rotation map, certificate eligibility, shift board.
- Admin content (targets, settings, tour, onboarding lists, certificate wording, AI prompt) changes what learners see after publish.
- Rotation target changes must never revoke a certificate (target snapshot, Must).
