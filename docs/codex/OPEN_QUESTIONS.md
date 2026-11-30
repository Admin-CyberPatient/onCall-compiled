# Open questions, mocks, placeholders and missing information

The team's own list is `docs/current/04_Open_Questions.md` (D1–D29 dev, F1–F13 faculty, A1–A17 admin, S* showcase, P1–P3 professor, DOC1–DOC8 documentation) — each has a working assumption; use it and flag it. This file adds what writing the package found. **Do not invent answers.**

## 1. Contradictions found (NEEDS CLARIFICATION)
| ID | Issue | Where | Working assumption for Codex |
|---|---|---|---|
| OQ-01 | Production stack not chosen (React version, router, data fetching, hosting; inside the CyberPatient app or a new app) | 15 §0 | React 18 + TS + Vite + React Router, CSS Modules, no UI/state library |
| OQ-02 | ~~Debrief version~~ **Resolved 16 Nov:** Current (Direction D) is the default | – | Build `DebriefD` |
| OQ-03 | ~~Breakdown on Plans~~ **Resolved 16 Nov:** Breakdown free, professor's per-skill feedback Premium. Plans table fixed in the prototype. Legacy `upgrade:breakdown` copy has no trigger | `Overlays.tsx` | Drop the legacy kind |
| OQ-04 | **Resolved 16 Nov for Clinical habits:** it keeps hours = hours spent with patients that day. Still open: Landing "About an hour" | Landing | Keep as built |
| OQ-05 | ~~Global 80% vs the rotation's target~~ **Resolved 16 Nov (Samyak, 16 Nov: "make those changes as you see fit"):** rotation views use `targetFor`, combined views 80. Implemented in the prototype; targets unchanged | – | – |
| OQ-06 | ~~Certificate after replay~~ **Resolved 16 Nov (Samyak, 16 Nov: "make those changes as you see fit"):** re-checked after every rotation attempt; a replay that lifts every skill to target issues it and shows the `cert` milestone. Implemented in `state/app.tsx finish` | – | – |
| OQ-07 | `checklistDismissed` exists but Your first week has no dismiss control | `Home.tsx` | Hide after week 1 only |
| OQ-08 | Shift reports dropped (11 Nov) but `#report-<id>` and `ShiftReport` still exist | `main.tsx`, `OnCall.tsx` | Don't build; delete |
| OQ-09 | Habit words: code "Strong/Steady/Building/Getting started" vs 01 "Highly/Moderately/Lightly active" | `activity.ts`, 01 §6 | Use the code's words |
| OQ-10 | Sign-in error "That password doesn't match…" implies the email exists; rules say never reveal it | `Public.tsx` | Use one generic message for unknown email and wrong password |
| OQ-11 | ~~Sign-off wording in Checkout~~ **Resolved 16 Nov:** no sign-off anywhere. Checkout now says "A certificate for each rotation you finish" · "Shifts, once you have a certificate" | – | – |
| OQ-12 | `codex-skills/oncall-ui/SKILL.md` lists old competency names; `AGENTS.md` says 7 competencies | those files | Six competencies (R-COMP-1) |
| OQ-13 | Plans row "Compare, Play and Table in Progress" describes removed controls | `Public.tsx` | Ask for copy ("Compare with a date and Watch it grow") |
| OQ-14 | Greeting "Good afternoon" is fixed; a time-of-day greeting may conflict with the no-time rule | `Home.tsx` | Keep "Good afternoon/Welcome back" until decided |
| OQ-15 | Tour max 5 stops (01 §3) vs Admin can add more | `Tour.tsx` | Enforce ≤5 in Admin checks |
| OQ-16 | "How do you want to start?" (`#start`, `startChoice`) is in 11/15 but not in app-v2 (trial offer modal on Home replaced it) | 11, 15 §3 | Use the trial offer modal; no `#start` |
| OQ-17 | Onboarding placement copy: 01 "What's your placement in?" vs code "What do you want to practise first?" | 01 §5, `Public.tsx` | Use the code's copy |

## 2. Missing information that blocks implementation
| Area | What's missing | Owner |
|---|---|---|
| Simulation bridge | Launch method (iframe/route/tab/domain), event transport and signing, pause state storage, closed-tab behaviour (D2, D17–D21, D18) | CyberPatient dev team |
| Scoring | Formula for Physical exam, Decision making, Management, Treatment from the answer key; retries in scoring (D9/F5) | Simulation team, faculty |
| AI | Provider/model, review process for generated feedback, latency budget (debrief "being prepared" state not designed) | Team |
| Professor overlay | Not designed (D19–D21, P1–P3); character names and final art (style test) | Design |
| Payments | Stripe account, real prices/regions/currencies, proration on period change, refund policy, invoice/receipt branding | Business |
| Shifts | Weekly size and cadence, generation order, "weak" threshold for returning, ~30-day timer, swap timing, what resets weekly | Product/faculty |
| Accounts | Apple sign-in, email verification, name for email sign-ups, account deletion/data export, institution SSO | Product/dev |
| Cohorts | Cohort rotation subsets (A11), seat billing, invite flow | Product |
| E-portfolio | Public URL format, SEO/indexing, verification page for certificate IDs | Product |
| Library | Real design and content | Design/faculty |
| Landing | Real design | Design/marketing |
| Notifications | Not designed beyond the trial reminder | Product |
| Week | Time zone source and week start | Dev |
| Targets | Faculty confirmation of 80% (F1) | Faculty |
| Documentation item merge | 11 → 10 items (DOC1) | Faculty |

## 3. Mock and placeholder inventory (replace before launch)
| Mock | Where | Real source |
|---|---|---|
| Fake learner Priya Raman and 18 scenarios | `dev/scenarios.ts` | Server |
| Week visits/days, "week 6", stage | `Learner.days`, `weekVisits` | Practised days + attempts |
| Attempt date fixed "2026-11-08", score bands picker | `state/app.tsx`, `Visit.tsx`, `bands.ts` | Simulation record |
| Time spent "00:42:18" | Debrief | active_seconds |
| Hours with patients | `activity.ts` | time-in-case events |
| Compare date "8 Oct" | Progress | learner's history |
| Trial dates 12 Nov / 15 Nov | Checkout, Overlays | Stripe |
| Billing "14 Dec 2026", "14 Dec 2025", "Visa ending 4242" | Settings | Stripe |
| Card stand-ins (4242…, 09/29, M5V 2T6), "Show a declined card" | Checkout | Stripe Elements |
| Prices and tax per region | `pricing.ts`, `Checkout.tsx` | Stripe Prices + Tax |
| "Western Health Sciences" | Plans, Settings | Institution record |
| Email-in-use rule ("priya@"), wrong password ("wrong") | `Public.tsx` | Auth service |
| Forgot/resend send nothing | `Public.tsx` | Email service |
| Countries short list | `data/countries.ts` | ISO list |
| LinkedIn / Copy link / Download PDF | Milestone, certificate modal, Portfolio | Real endpoints |
| Nurse answers (regex), "Was this helpful" goes nowhere | `Nurse.tsx` | AI + feedback endpoint |
| Professor feedback, guidance, Ask your professor | `professor.ts`, `AskProfessor.tsx` | AI |
| Patient chart samples (except Adha Hunt) | `patientChart.ts` | Simulation chart |
| Breakdown samples (only Adha Hunt, Donna Williams connected) | `breakdowns.ts` | Answer keys |
| Library items | `Account.tsx Library` | Content |
| Landing | `Public.tsx` | Design |
| Admin storage, roles switch, people, sync | `admin/*`, `dev/adminSync.ts` | APIs |
| Legacy: Shift report, Portfolio export in Progress, `upgrade:breakdown` | various | Delete |
