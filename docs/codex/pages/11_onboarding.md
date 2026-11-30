# Onboarding (questions before sign-up)

Prototype: `src/screens/Public.tsx` → `Onboarding()`, `NurseIntro`, `NurseSays`, `FlowPage`, `FlowSteps` (`screens/Flow.tsx`); content `data/content.ts` (`CAREERS`, `CAREER_REPLY`, `WHYS`, `PLACEMENT_WHY`, `TIMES`, `SOURCES`, authored in Admin → Settings). Jump states **OB0–OB8**. Route `#onboarding` (production `/start`). Rules: PRODUCT_REQUIREMENTS §4.13.

## A. Page information
| | |
|---|---|
| Purpose | Learn who the learner is, why they're here and how much time they have, so the nurse can recommend a first rotation and a weekly goal. Uxcel-style: one question per screen. |
| Roles | Visitors. |
| Entry | Landing "Get started"; Sign in page's "Sign up" link (`swap('signup')` goes to onboarding, not straight to the form). |
| Exits | Your plan (after the last question); Back from the intro → Landing [verify]. |

## B. Layout
Bare. Top: logo + labelled **step progress** (`FlowSteps`): **You · Why · Your week · Your plan** (clickable to go back to answered steps). Main: the nurse's face beside the question heading (`NurseSays`: title = question, line = why-line or her reply, `aria-live`), then answer options as a `radiogroup` of `.choice` rows (number badge 1–8 on each), then a **bottom bar**: **Back** · hint · **Continue** (disabled until answered; hint "Choose an answer to continue"; label shows "Enter" key hint on desktop). Placement options render in three columns with rotation icons. Phone: single column, bottom bar fixed.

## C. Steps (`view.obStep`)
| Step | Progress label | Question | Why-line | Options | Reply after choosing |
|---|---|---|---|---|---|
| −1 | – | Nurse intro: "Let's start" — "A few quick questions. Then I'll suggest where to start." | | **Start** button | |
| 0 | You | Career question (copy in `Public.tsx`) | | Medical student · Nursing student · Physician assistant student · Pre-med (including high school) · Resident or junior doctor · International medical graduate · Practising clinician · Something else | `CAREER_REPLY[career]` (one tailored line each). "Something else" reveals input "Tell me in a few words". |
| 1 | Why | "What brings you to OnCall?" | "So your first rotation fits." | Preparing for a career in medicine or health · Preparing for an exam · Upcoming placement or new job · Continuing professional development · Something else | |
| 2 (only if Why = Upcoming placement or new job) | Why | "What do you want to practise first?" | "Your placement, or whatever you'd like to learn. I'll start you there." | Open rotations (excluding `NOT_OFFERED`), A–Z, with icons | |
| 3 | Your week | Time per week question (copy in `Public.tsx`) | | less than 1 hour · 1–3 hours · 3–6 hours · more than 6 hours | Turns into a goal: 1 · 3 · 5 · 10 visits; first mention defines a visit: "A visit is one patient, from hello to debrief, about an hour." |
| 4 | Your plan | "How did you find us?" | "Last one. It helps us know where people hear about OnCall." | `SOURCES` + Something else (input "Where did you hear about us?") | "Thanks. That's everything I need. Next, your plan." |
Then → Your plan (`#plan`).

## D. Interactions
| Trigger | Preconditions | Behaviour | Data | Next |
|---|---|---|---|---|
| Choose an option (click, or number key 1–n) | – | Selects; nurse reply replaces the why-line (live region); Continue enabled | `obCareer`/`obWhy`/`obPlacement`/`obTime`/`obSource` (session) | – |
| Continue / Enter | answered (and "Something else" text non-empty [verify]) | Next step per table (1→2 only when placement reason) | step | next step |
| Back / ← | – | 3→2 or 1 (by Why); 4→3; else step−1 (min −1) | step | previous |
| Arrow keys | focus in options | Move selection | | |
| Click a progress label | that step answered | Jump back | | |
- Backend: none until sign-up. [PROPOSED] keep answers in session storage + `POST /api/auth/signup { onboarding }` attaches them (D13).
- No Skip (removed 11 Nov). Every question must be answered.

## E. States
OB0 intro · OB1 career · OB2 career + reply · OB3 Something else input · OB4 why · OB5 placement · OB6 time · OB7 time + visit definition · OB8 source. Reduced motion: no slide transitions.

## F. Acceptance
TESTING.md §T-OB.
