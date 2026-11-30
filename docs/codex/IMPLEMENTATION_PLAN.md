# Implementation plan

Ordered so nothing is rebuilt: tokens and shared components first, then data contracts and pure logic (shared by client and server), then the backend, then pages from the outside in, then integrations. Every task is in [TASKS.md](TASKS.md) with acceptance criteria; tests in [TESTING.md](TESTING.md).

**Approach [PROPOSED]:** port the prototype rather than rewrite it. `src/components/`, `styles/`, `types/` and the pure helpers in `data/` move almost unchanged; screens move with their fetches swapped from `useApp()` fakes to the API. Keep `admin/rules.ts` and the scoring helpers as a shared package used by client and server.

| Phase | Goal | Tasks | Exit criteria |
|---|---|---|---|
| **P0 Setup** | Repo, tooling, CI, environments | T-001…T-005 | App boots at `/home` with a blank Frame; CI runs type-check, lint, unit tests |
| **P1 Design system** | Tokens, themes, rotation looks, every shared component | T-010…T-022 | Component gallery page matches the prototype at 1280 and 390, light and dark, reduced motion |
| **P2 Domain logic** | Types and pure functions (status, scores, progression, pricing, habits, language filter) | T-030…T-036 | Unit tests reproduce every prototype scenario's numbers |
| **P3 Backend foundation** | DB schema, content API, learner API, Admin content store | T-040…T-049 | `/api/content` and `/api/me` serve seeded data; migrations reversible |
| **P4 Auth and accounts** | Sign up/in, OAuth, forgot password, onboarding attach, sessions | T-050…T-056 | A visitor can onboard, sign up, sign in/out, reset password |
| **P5 Shell and core pages** | Frame, nav, Home, Rotations, Patient page, Debrief (read), Progress, Settings, Plans, Library, E-portfolio | T-060…T-075 | Every learner page renders from the API in every jump state |
| **P6 Main functionality** | Visits (simulation bridge), pause/resume, finish/progression, milestones, certificates, shifts | T-080…T-089 | A learner can complete a rotation end to end and go on call |
| **P7 Advanced & integrations** | Stripe checkout/billing, charge nurse (rules then AI), AI scoring & professor feedback, Admin workflow pages, emails | T-090…T-109 | Trial/pay works in Stripe test mode; Admin can publish a version learners receive |
| **P8 Testing & validation** | E2E, accessibility, visual regression per jump state, permission tests | T-110…T-115 | TESTING.md suites green; WCAG AA audit passes |
| **P9 Launch prep** | Delete prototype-only code, monitoring, analytics constraints, launch checklist | T-120…T-124 | Launch checklist in `15_Backend_Integration.md` complete |

**Dependencies between phases:** P1 and P2 can run in parallel after P0. P3 needs P2 types. P4 needs P3. P5 needs P1 + P3 (+P4 for auth guard). P6 needs P5 and the simulation bridge answer (D-series). P7 Stripe needs P4; AI needs P6 records. P8 runs continuously, signed off at the end.

**Blocked on clarifications (do not guess):** simulation transport (P6), Stripe account and prices (P7), AI provider (P7), production stack choice (P0 — the plan assumes React 18 + TS + Vite + React Router until told otherwise), see OPEN_QUESTIONS.md.
