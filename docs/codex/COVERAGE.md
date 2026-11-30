# Coverage checklist

✓ = documented (page file + requirements + tests). ◐ = documented but depends on an open question. ○ = placeholder / not designed (documented as such).

## Routes and pages
| Route | Page | Doc | Requirements | Tests | Status |
|---|---|---|---|---|---|
| `#landing` | Landing | pages/10 | – | T-GLOBAL | ○ |
| `#onboarding` | Onboarding (−1…4) | pages/11 | §4.13 | T-OB | ✓ |
| `#plan` | Your plan | pages/12 | §4.13 | T-OB 6 | ✓ |
| `#signup` | Sign up + About you | pages/13 | §4.14 | T-AUTH | ◐ (Apple, name) |
| `#signin` | Sign in, Forgot, Resend | pages/14 | §4.14 | T-AUTH | ◐ (OQ-10) |
| `#plans` | Plans | pages/15 | §3 | T-SET/T-CO | ◐ (OQ-13) |
| `#checkout` | Checkout (6 steps) | pages/16 | §3 | T-CO | ◐ (Stripe) |
| `#home` | Home (+Shifts mode) | pages/20 | §4.3–4.9 | T-HOME | ✓ |
| `#rotations` | Rotations Current / All | pages/21 | §4.3 | T-ROT | ✓ |
| `#patient-<id>` | Patient page | pages/22 | §4.4–4.6 | T-PP | ✓ |
| `#visit-<id>` | Visit / simulation / professor overlay | pages/23 | §4.6–4.7 | T-VISIT | ◐ (simulation, overlay not designed) |
| `#debrief-<id>` | Debrief | pages/24 | §4.12 | T-DB | ◐ (AI) |
| (overlay) | Milestones | pages/25 | §4.7–4.8 | T-PROG | ✓ |
| `#oncall` | Shifts | pages/26 | §4.9 | T-SHIFT | ◐ (shift rules) |
| `#report-<id>` | Shift report (legacy) | pages/26 §E | – | – | dropped (OQ-08) |
| `#progress` | Progress (3 tabs) | pages/27 | §4.2, §4.11 | T-PG | ✓ |
| `#portfolio` | E-portfolio | pages/28 | §4.16 | – (add with T-072) | ◐ (public URL) |
| `#library` | Library | pages/29 | §4.17 | – | ○ |
| `#account` / `#billing` | Settings + billing | pages/30 | §4.18, §3 | T-SET/T-BILL | ✓ |
| `#admin…` | Admin (shell, Overview, Rotations, Certificates, Tour, AI prompt, Learners, Cohorts, Plans, Settings, Review, Publish, hidden pages) | pages/40–46 | §4.20 | T-ADMIN | ✓ / ◐ cohorts |
| `#brand`, `#competency-map` | Dev pages | pages/90 | – | – | not shipped |

## Shared UI
| Item | Doc | Status |
|---|---|---|
| App shell (sidebar, This week, plan note, Me menu, mode switch, phone bars, back crumb, skip link) | pages/00 | ✓ |
| Charge nurse (status, tips, chat, intents, tour, voice, drag) | pages/01 | ✓ (AI planned) |
| Modals: trial offer, upgrade ×5, paused warning, voice, start over, switch, overview/preview, certificate, sign out | pages/02 | ✓ |
| Competency panel | pages/02 §10 | ✓ |
| Design tokens, themes (16), modes, rotation looks (10), motion, breakpoints, components, icons, states | design-system/ | ✓ (tokens generated from code, 20 Nov) |

## Features and rules
| Feature | Where | Status |
|---|---|---|
| Plans and entitlements, upgrade moments, trial offer | PRD §3 | ✓ |
| Competencies, scores, targets, History/Documentation scoring | PRD §4.2 | ◐ (other four formulas from simulation) |
| Rotations, phases, status, next patient, sort | PRD §4.3–4.4 | ✓ |
| Attempts, best attempt, replays, start over | PRD §4.5 | ✓ |
| Pausing (one per learner) | PRD §4.6 | ◐ D18 |
| Finish/progression algorithm | PRD §4.7 | ✓ |
| Certificates | PRD §4.8 | ✓ |
| Shifts | PRD §4.9 | ◐ |
| Week, visits, time rules, habits | PRD §4.10–4.11 | ✓ |
| Debrief | PRD §4.12, pages/24 | ◐ |
| Onboarding and recommendation | PRD §4.13 | ✓ |
| Accounts | PRD §4.14 | ◐ |
| Nurse | PRD §4.15 | ✓ |
| E-portfolio | PRD §4.16 | ◐ |
| Appearance | PRD §4.18 | ✓ |
| Notifications | PRD §4.19 | ○ |
| Admin workflow and checks | PRD §4.20, pages/40 | ✓ |
| Data model | DATABASE_SCHEMA | ✓ (proposed tables) |
| API | API_SPECIFICATION | ✓ (proposed) |
| Flows F1–F16 | USER_FLOWS | ✓ |
| Roadmap and tasks P0–P9 | IMPLEMENTATION_PLAN, TASKS | ✓ |
| Tests incl. permissions, integration, visual per jump state | TESTING | ✓ |

## Jump states covered
LP1 · OB0–OB8 · YP0–YP4 · SU1–SU9 · PL1–PL3 · UP1–UP4 · CO1–CO6 · BL1–BL6 · TR1 · HM2–HM16 · PP1–PP16 · SM1, SM8, SM9 · DB1–DB19 · MO1–MO4, MO7, MO8 · RT1–RT10 · OC1–OC12 · PG1–PG12 · EP1–EP4 · LB1–LB2 · SE1–SE4 · NR1–NR7 — each named in its page file.

## Verification notes
1. Every route in `src/main.tsx` has a page file (including legacy and dev routes).
2. Every `view.modal` value handled by `Overlays.tsx` is in pages/02; milestones in pages/25.
3. Navigation in and out of each page is listed in each page's section A and in ARCHITECTURE §5 (sitemap).
4. Items marked `[verify]` in page files are small details (exact copy or placement) the agent should read from the prototype source named at the top of that file.
5. Not covered in depth because they belong to other products or aren't designed: the simulation's own interface, the professor overlay's visuals, the case authoring tool (debrief writing), marketing site.
