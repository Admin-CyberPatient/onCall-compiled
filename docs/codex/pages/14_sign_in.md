# Sign in, Forgot password, Resend invitation

Prototype: `src/screens/Public.tsx` → `SignUp({mode:'signin'})`, layout `AuthSplit` (same showcase as sign up). Jump states within **SU1–SU9**. Route `#signin` (production `/signin`, `/forgot-password`, `/reset-password/:token`).

## A. Page information
| | |
|---|---|
| Purpose | One sign-in for OnCall learners and CyberPatient institutional users (Must); after sign-in each user goes to their own product. |
| Entry | Landing "Sign in", Sign out, "Sign in instead" on sign up, any protected route when signed out [PROPOSED]. |
| Exits | Home (or the protected page originally requested [PROPOSED]); onboarding via "Sign up". |

## B. Sign in form
Heading **"Welcome back"** — "Sign in to pick up where you left off." Google / Apple buttons; Email; Password row with **Forgot password?** link at the label's right; show/hide password; **Keep me signed in** checkbox; primary **Sign in**. Footer: "Invited by your school? **Resend invitation**"; a link to sign up (goes to onboarding).
Errors: email format → "Enter an email like name@example.com."; wrong credentials → "That password doesn't match. Try again or reset it." [MOCK: password "wrong" or empty]. Production must not reveal whether an email exists (use the same message for unknown email) — the current copy implies the email exists → **NEEDS CLARIFICATION (OQ-10)**.

## C. Forgot password (`suForgot: true` → `'sent'`)
Heading **"Reset your password"** — "Enter your email and we'll send you a link." Email field; **Send reset link**; **Back to sign in**. Invalid email → format error. Sent: **"Check your email"** — "If {email} has an account, a link to reset your password is on its way." + "No email? Check spam, or" resend link; Back to sign in.
Production: single-use, time-limited link → reset page (new password ≥ 8) [reset page not designed — PROPOSED minimal form using the same layout].

## D. Resend invitation (`suInvite: true` → `'sent'`)
Heading **"Resend your invitation"** — "Enter the email you were invited with and we'll send it again." **Resend invitation**. Sent: "Check your email" — "If {email} has an invitation, we've sent it again." Never says whether invited.

## E. Interactions
| Trigger | Behaviour | Backend | Next |
|---|---|---|---|
| Sign in | validate → session | `POST /api/auth/signin {keepSignedIn}` | Home |
| Forgot password? | show forgot form | – | |
| Send reset link | always "sent" | `POST /api/auth/password/forgot` (always 202) | |
| Resend invitation | always "sent" | `POST /api/auth/invite/resend` | |
| Back to sign in | clears forgot/invite | – | |
