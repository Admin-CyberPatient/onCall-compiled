# Your plan (recommendation before sign-up)

Prototype: `src/screens/Public.tsx` → `YourPlan()`, `PlanThinking`, `planRotation`. Jump states **YP0–YP4**. Route `#plan` (production `/start/plan`).

## A. Page information
| | |
|---|---|
| Purpose | Show the nurse's recommendation: first rotation (with one reason), first patient, weekly goal, how many weeks, and the path to a certificate and shifts. Lets the learner choose another rotation. Ends in sign-up. |
| Roles | Visitors who finished onboarding. |
| Entry | Onboarding step 4 Continue. |
| Exits | **Sign up** (save your plan) → `#signup`; progress labels back to onboarding steps. |

## B. Layout
Bare, `FlowSteps` at "Your plan". 
1. **Thinking pause** (`ypReady` false): three lines appear one after another (~1.1 s each, total ≈3.3 s; 2.1 s reduced motion): "Reading your answers" · "Finding your {placement} patients" or "Finding patients at your level" · "Choosing your first rotation and patient". Below, a ghost outline of the plan (no rotation or patient shown until chosen).
2. **Plan** (`ypReady` true): nurse heading + reason line; rotation card in the rotation's colour (icon, name); first patient (portrait, name, age, complaint — no diagnosis); weekly goal ("{n} visits a week"); badge **About {weeks} weeks** (calendar icon; sr-only "at {perWeek} visits a week"); a step **rail**: 6 visits grouped Guided · Supervised · Independent, then Certificate, then Shifts, with weeks under the stops (certificate comes with the last visit; shifts have no week). Desktop wide rail; phone vertical rail with each stop's tip text shown (no hover on phones). **Choose another rotation** opens a picker (`ypPick`) of open rotations; choosing stages it (`ypStaged`) and updates the plan. Primary CTA to sign up.

## C. Logic
- Rotation: placement match by name among open rotations, else `cardio` (Cardiology, reason "a good place to start: common patients, and the basics of everything else").
- weeks = ceil(6 ÷ perWeek); perWeek = `TIMES[obTime].visits` (default 3).
- First patient = rotation's Guided patient 1.
- Production [AGREED in 11]: keep the pause as a minimum (`Promise.all([recommend(), minDelay(3300)])`); on failure show an error with **Try again**.

## D. Interactions
| Trigger | Behaviour | Data |
|---|---|---|
| Page load | Thinking lines then reveal | `ypReady` |
| Choose another rotation | Opens picker | `ypPick` |
| Pick rotation | Stages and shows it as the plan | `planRotation` |
| Sign up CTA | `go('signup')` with plan in session | session |

## E. States
YP0 thinking · YP1 plan (default Cardiology) · YP2 placement match · YP3 picker open · YP4 another rotation chosen.
