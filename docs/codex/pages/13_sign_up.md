# Sign up and About you

Prototype: `src/screens/Public.tsx` → `SignUp({mode:'signup'})`; layout `screens/Auth.tsx` → `AuthSplit`, `Showcase`, `RisingRadar`. Jump states **SU1–SU9** (shared with sign in). Route `#signup` (production `/signup`). Rules: PRODUCT_REQUIREMENTS §4.14.

## A. Page information
| | |
|---|---|
| Purpose | Create the account and save the plan; then two questions (country, school). |
| Roles | Visitors (normally after Your plan). |
| Entry | Your plan CTA. ("Sign up" from Sign in goes to onboarding first.) |
| Exits | Home (first visit: trial offer + Your first week). "Sign in instead" → Sign in. |

## B. Layout — `AuthSplit`
Two halves on desktop: **left form column** (`aria-labelledby` heading), **right Showcase** (inset panel). Phones: showcase hidden; form first.
**Form column:** flow steps on top; the nurse's face beside the heading.
- Heading **"Save your plan."** + line "Make an account and {first patient's first name} …" (copy in `Public.tsx`).
- **Google** and **Apple** buttons (secondary, `aria-label="Continue with Google/Apple"`).
- Divider, then **Email** (placeholder "name@example.com", `autocomplete=email`) and **Password** (show/hide toggle "Show password"/"Hide password", hint "At least 8 characters").
- **Create account** (learn, full, lg).
**Showcase (right):** four auto-playing slides (6 s each, CSS only, 24 s cycle), with labelled progress bars that are also tabs, and a pause/play button:
1. **Patients** — "Talk to {first}" / "Ask what you'd ask on the ward, and examine {him/her/them}. Every patient answers in their own words." (chat card: patient's complaint bubble, "When did it start?", typing dots then the reply).
2. **Your calls** — "Make your calls" / "Order tests, decide what's wrong, and treat. Your choices change what happens next."
3. **Debrief** — "Get your debrief" / "Six clinical skills scored after every patient, with what went well and what to try next." (RisingRadar: sample LOW [54,42,58,38,62,45] → HIGH [86,74,82,68,88,71], skills rising one at a time in order [0,2,4,1,3,5], target ring).
4. **Rotations** — "Learn across {N} rotations" (all open rotations).
Choosing a tab pauses on that slide and plays it once; Play resumes from the **next** slide; keyboard focus on tabs pauses. Reduced motion: no autoplay, first slide, tabs to move, no play button.

## C. Validation (prototype → production)
| Check | Error state | Message |
|---|---|---|
| Email format `/^\S+@\S+\.\S+$/` | `email` | "Enter an email like name@example.com." |
| Email already has an account | `email-used` | "That email already has an account. **Sign in instead**" [MOCK: any email starting "priya@"] |
| Password < 8 | `short` | "Use at least 8 characters." |
| Google didn't finish | `google` | "Google sign-in didn't finish. Try again, or use your email." (`role="alert"`) |
Fields get `aria-invalid`; errors appear under the field.

## D. About you (second step, `suDetails`)
Heading **"Nearly there."** — "Two quick questions to finish your account. You can change them any time in Settings."
- **Your country** select (required; `autocomplete=country-name`; short example list `data/countries.ts` + "Another country") → error "Choose your country." (`details`). Production: full ISO list.
- **University or school** (optional), placeholder "e.g. University of Toronto".
- **Continue** → `finishSignup`: new learner (Free, `current` = plan rotation, `goal` from TIMES, `firstVisit` true, country/institution set) → Home.
Purpose of these fields: internal research only; don't claim it changes prices or links a school.

## E. Interactions
| Trigger | Behaviour | Backend |
|---|---|---|
| Create account | Validate → About you | `POST /api/auth/signup` |
| Google / Apple | → About you (new) or Home (existing) | `POST /api/auth/oauth/*` |
| Continue (About you) | Validate country → Home | `PATCH /api/me/about` |
| Sign in instead | → Sign in | – |
Sign up and sign in clear the saved nurse spot.

## F. NEEDS CLARIFICATION
No name field for email sign-ups (name from provider or Settings?); Apple sign-in support; email verification; invite sign-up variant (`suInvite`) details.
