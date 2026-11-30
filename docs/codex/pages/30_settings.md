# Settings (including Plan and billing, Appearance)

Prototype: `src/screens/Account.tsx` → `Settings`, `BillingCard`, appearance rows; `styles/appearance.ts`; `screens/settings.module.css`. Jump states **SE1–SE4, BL1–BL6**. Route `#account` / `#billing` (production `/settings`, `/settings/billing`). "Changes save as you go."

## A. Page information
| | |
|---|---|
| Purpose | The learner's profile, practice preferences, nurse, sharing, appearance, plan and billing, account. |
| Roles | All learners (Institution: billing replaced by access note). |
| Entry | Nav Settings (desktop), Me menu (phone), nurse, Plans back link, Checkout caption, Progress "Change it in Settings". |
| Exits | Plans, E-portfolio, Sign out modal, Checkout (via Plans). |

## B. Layout
Frame, h1 "Settings". Left (desktop): **jump list** `nav aria-label="Settings sections"` — Profile · Practice · Nurse · Sharing · Appearance · Plan and billing · Account (smooth scroll; instant with reduced motion). Right: **groups**, each a heading + quiet box with hairline rows (`Row`: name + hint on the left, control on the right). Phone: jump list becomes a horizontal chip row [verify] and rows stack.

## C. Groups and rows
### Profile
| Row | Hint | Control | Validation / data |
|---|---|---|---|
| Name on certificates | current value | **Change** → inline field + Save/**Cancel** | empty → "Enter the name you want printed." → `name_on_certificate` |
| Career or training stage | – | select (onboarding careers) | `career` |
| Country | "Where you live or train." | select | `country` |
| University or school | "Optional." | text | `institution` |
### Practice
| Your voice as the doctor | "Patients hear your questions in this voice. Tap the speaker to hear each one." | VoicePicker Female/Male + speaker | `voice` |
| Weekly goal | "Visits a week, about an hour each. Rotations and shifts both count; Clinical habits in Progress measures your hours against it." | stepper/select [verify] | `goal` |
### Nurse
| Tips | "On. One tip the first time you open each page." / "Quiet. She still answers when you ask her." | Toggle | `tips_quiet` |
| Read messages aloud | "On. She reads her messages aloud as well." / "Off. Tap the speaker on any message to hear it." | Toggle | `nurse_voice` |
### Sharing
| E-portfolio | "Shared. Anyone with the link can see it." / "Private until you share it." | Toggle + **Open** (→ Portfolio) | `portfolio_public` |
| Clinical habits on certificates | "Shown on your certificates and e-portfolio." / "Private. Only you see them, in Progress." | Toggle | `habits_on_certificates` |
### Appearance
| Colour mode | "Follows your device: {dark/light} now." / "Dark everywhere." / "Light everywhere." | Segmented Light · Dark · System | device/account |
| Theme | "Sets the app colour, the logo and the soft tints behind boxes and menus." | 16 palette chips (radio) | theme |
### Plan and billing (`BillingCard`, `billing` mode)
- **Free:** "You're on the free plan: the Guided patients in every rotation, your debriefs, the nurse and your map." **See plans**. After cancelling (`back-free`): "You're back on free. All your progress and certificates are kept. Supervised and Independent patients are locked again{, and {paused} stays paused until you return}."
- **Premium / Trial (`plan`):** rows Plan ("Premium trial, then {year} a year" / "Premium, yearly · {year}") · Trial ends / Next payment ({date}) · Payment method "Visa ending 4242" **Update** · Last receipt "{date} · {price}" **Download**. Actions **Change to monthly** · **Cancel Premium** (link). Tag "Premium trial"/"Premium".
- **Change (`change`):** Segmented Monthly · {month} | Yearly · {year} · Save N% ([MOCK] no-op); "The change starts at your next payment, on {date}."; **Confirm change** · Cancel.
- **Cancel (`cancel`):** "Cancel Premium?" bullets: "You keep all your progress, debriefs and certificates." · "Premium stays on until {end}, the end of what you've paid for." · "Then Supervised and Independent patients and shifts lock again.{ {paused} stays paused.}" **Cancel Premium** (danger → Free, `back-free`) · **Keep Premium**.
- **Trial ending (`trial-ending`):** alert "Your trial ends on {date}. Keep Premium, or go back to free. Everything you've done stays either way."
- **Payment problem (`payment-problem`, `role="alert"`):** "Your card was declined on renewal. Update it to keep Premium. Nothing is lost in the meantime."
- **Institution:** "Provided by {institution}" — "Everything is included."
### Account
| Email | {email} | – |
| Password | "Signed in with Google" (or change password [PROPOSED]) | – |
| Notifications and emails | "Not designed yet." | – (SE4 later) |
| Sign out | "Your progress is saved to your account." | **Sign out** → `signout` modal |
Download my data (icon "download") row exists [verify label in `Account.tsx`].

## D. Interactions
All toggles/selects save immediately (`PATCH /api/me`), optimistic with rollback + inline error on failure [PROPOSED]. Billing actions call `/api/billing/*` and wait for the server; Stripe webhooks update state.

## E. States
SE1 Settings · SE2 name on certificates editing · SE3 sign out · SE4 notifications (later) · BL1 your plan · BL2 change plan · BL3 cancel · BL4 trial ending · BL5 back on free · BL6 payment problem.
[MOCK] dates "14 Dec 2026", "14 Dec 2025", card "Visa ending 4242", institution "Western Health Sciences".
