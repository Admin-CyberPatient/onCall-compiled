# Checkout (Stripe)

Prototype: `src/screens/Checkout.tsx`, `screens/checkout.module.css`. Design chosen 11 Nov (01 §16b; CO1–CO6). Jump states **CO1–CO6**. Route `#checkout` (production `/checkout`). Layout: `Bare` with top "← Back".

## A. Page information
| | |
|---|---|
| Purpose | Start the 7-day trial (card up front) or pay for Premium. Built for **Stripe Checkout Sessions with Elements**: Express Checkout Element (Apple Pay, Google Pay, Link) above the Payment Element, styled with the Appearance API. OnCall never sees the card number. |
| Roles | Free learners (trial or pay); ex-trial learners (pay). Not institution. |
| Entry | Trial offer "Start my free week", upgrade modals, Plans "Start my free week", Settings billing. `coStep` = `trial` or `pay`; `coBack` = where Back goes (`home`/`plans`; default: trial → home, pay → plans). |
| Exits | Back → `coBack`; success → Welcome / Trial started → **Meet {next patient}** or **Go to Home**. |

## B. Layout — two columns (stacked on phone, summary first)
**Left: summary** (`aria-labelledby="co-sum"`):
- Eyebrow "OnCall Premium".
- Big price: trial → "**7 days free**" / "Then {base} a year|a month from {trial end}"; pay → "**{base}**" / "a year|a month, tax included|plus tax".
- **Billing period** radiogroup (two radio cards): Yearly (tag "Save N%", "{year} a year") · Monthly ("{month} a month"). Disabled while confirming.
- What you get (checks): "Every patient in every rotation" · "A certificate for each rotation you finish" · "Shifts, once you have a certificate". (There is no sign-off; never use the words "sign off" or "signed off" in learner copy.)
- **Next up** mini card: next patient (as if Premium) portrait, name, "{rotation} · {phase}".
- Lines (`dl`): "Premium, yearly|monthly[, from {trial end}]" → base · tax label → amount or "Included" · "Add a promotion code" (link button; Stripe promotion codes) · **Due today** → 0 for trial, else total · "From {trial end}" / "Then" → "{total} every year|month".
- Trial only: timeline "How the trial works": **Today** — "Premium opens. Nothing is charged." · **{reminder}** — "We email you a reminder." · **{trial end}** — "Your first payment, unless you cancel before."
**Right: pay** (`aria-labelledby="co-pay"`):
- h1 "Start your free trial" / "Pay for Premium"; sub "Add a card for after the trial. You won't be charged today." / "Cancel any time in Settings."
- Express wallets row: Apple Pay, Google Pay, Link (Stripe Express Checkout Element).
- "or pay with card"; Payment Element (prototype stand-ins: Card number with brand marks, Expiry, Security code, Country, Postal code).
- Submit (learn, full, lg): "Start my free trial" / "Pay {total}"; while confirming: spinner + "Confirming with your bank…", all fields disabled.
- Terms: trial — "Nothing today. From {trial end}, {total} every year|month until you cancel. By starting, you allow CyberPatient to charge this card then."; pay — "{total} today, then every year|month until you cancel. By paying, you allow CyberPatient to charge this card for it."
- Secure line: lock icon "Payments by **stripe**." "OnCall never sees your card number." + link (terms/privacy [verify]).
- [MOCK, delete] "Show a declined card" link.

## C. Steps (`coStep`)
| Step | What shows | Next |
|---|---|---|
| `pay` / `trial` | Form | Submit → `confirm` |
| `confirm` | Bank dialog over the page (`role="dialog"`): "Your bank" / **"Confirm it's you"** / "Your bank may ask you to approve this in its app, or send a code. Stripe shows its window here; OnCall waits until it's done." **Approve** · **Cancel** | Approve → `trialok` (sets plan trial, trialEnds) or `welcome` (plan premium); Cancel → `failed` |
| `failed` | Card field invalid + alert "Your card was declined. Nothing was charged. Try another card, or pay with Apple Pay or Google Pay." | resubmit |
| `welcome` | Done card (tick): **"You're on Premium"** — "Every patient, certificates and shifts are open. We've emailed your receipt: {total}, renews every year|month." + Next up patient; **Meet {name}** (lg) / **Go to Home** link; cap "Change your plan, card or receipts any time in Settings → Plan and billing." | Patient page / Home |
| `trialok` | **"Your free trial has started"** — "Everything is open until {trial end}. Nothing was charged today. We'll email you on {reminder}, three days before it ends." + Your next patient; same buttons; cap "Cancel any time before {trial end} in Settings → Plan and billing, and you won't pay." | |
In production the 3D Secure window is Stripe's; `confirm` is "waiting for Stripe".

## D. Calculations
base = region year or month price; tax per region (R-PLAN-6; production Stripe Tax); total = base + round(base × rate, 2); due today = 0 for trial. [MOCK] dates: trial end 15 Nov, reminder 12 Nov; card "4242 4242 4242 4242", "09 / 29", postal "M5V 2T6".

## E. Backend
`POST /api/billing/checkout-session {period, trial, region}` → client secret; confirm with Stripe.js; plan becomes trial/premium **only from the webhook** (`checkout.session.completed`, `customer.subscription.*`), the client polls `/api/billing/subscription` until updated [PROPOSED]. Receipt email by Stripe.
