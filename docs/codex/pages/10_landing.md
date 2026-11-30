# Landing page — [PLACEHOLDER]

Prototype: `src/screens/Public.tsx` → `Landing()`. Jump state: **LP1**. Route: `#landing` (production `/`).

## A. Page information
| | |
|---|---|
| Purpose | Public entry point. The real marketing page is **not designed** ("Landing page: later" note on the prototype). |
| Roles | Visitors (signed out). Signed-in learners → redirect to Home [PROPOSED]. |
| Entry | Direct URL, marketing links, Sign out (via Sign in). |
| Exits | **Get started** → Onboarding · **Sign in** → Sign in · **Plans** → Plans [verify: Plans uses Frame and needs a learner in the prototype]. |

## B. Layout (prototype placeholder)
Bare layout. Top: logo, links **Plans**, **Sign in**. Hero: h1 "Get better with every patient." Sub: "Practise on real patients in a virtual hospital, guided step by step, and grow more confident for the rest of your career." Primary **Get started**. Section "How OnCall works", three steps:
1. **See a patient** — "Talk to them, examine them, order tests and treat, as you would on the ward. About an hour, and you can stop any time."
2. **Get your debrief** — "Your six clinical skills scored, what went well, and what to try with your next patient."
3. **Finish a rotation** — "Six patients, with less help every two. Every skill at the target earns your certificate, and puts you on call." with a path Guided · Supervised · Independent · Certificate · On call.
A visible note "Landing page: later".

## C. Rules
- Copy must follow learner language rules (rotation/patient, no diagnosis, OnCall spelling). "About an hour" here is an allowed visit definition (R-TIME-1 note) — **NEEDS CLARIFICATION** whether time may appear on the landing page.
- Marketing message for later: lifelong learning, getting better and more confident.

## D. Interactions
| Trigger | Result |
|---|---|
| Get started | `go('onboarding')` (step −1, nurse intro) |
| Sign in | `go('signin')` |
| Plans | `go('plans')` |

## E. NEEDS CLARIFICATION
Final landing design, SEO, pricing display for visitors, cookie banner (privacy-preserving defaults required). Build the placeholder as is; leave a TODO.
