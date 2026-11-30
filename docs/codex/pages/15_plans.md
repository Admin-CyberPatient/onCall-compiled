# Plans

Prototype: `src/screens/Public.tsx` → `Plans()`, `FEATURES`; prices `data/pricing.ts` (`usePrice`, `REGIONS`). Jump states **PL1–PL3**. Route `#plans`. Layout: Frame (nav = Settings), styled like Settings (`screens/settings.module.css`).

## A. Page information
| | |
|---|---|
| Purpose | Compare Free and Premium, start the free week, see regional prices. |
| Roles | Signed-in learners; Institution learners see the access note only. |
| Entry | Sidebar plan note "See plans"; Settings → Plan and billing "See plans"; upgrade modals "Compare plans"; Landing "Plans". |
| Exits | **← Settings** (back link where the jump list sits); **Start my free week** → Checkout (trial); **Manage in Settings** → Settings. |

## B. Layout and sections
Left: back link "Settings" (in the jump-list position). Right: headed groups in quiet boxes.
1. **Free and Premium** — sub "Everything you do stays yours on either plan." Two plan boxes side by side (stacked on phone); the learner's plan box is highlighted (`planOn`).
   - **Free**: name, tag "Your plan" if free; price = region's zero (e.g. "CA$0"); "The Guided patients and their debriefs, in every rotation."
   - **Premium**: name; tag "Trial · ends {date}" / "Your plan" / "7 days free"; price "{year or month price} a {period}"; **Segmented** "Billing period": **Yearly** (tag "Save N%") | **Monthly** (default yearly); "Every patient, certificates and shifts."; Free → **Start my free week** (learn) + "Free for 7 days, then {price} a {period}. Cancel any time before."; Premium/Trial → **Manage in Settings** (secondary).
2. **What's included** — table: columns Feature (sr-only) · Free · Premium; check icon (sr "Included") or "–" (sr "Not included"):
   | Feature | Free | Premium |
   |---|---|---|
   | Guided patients in every rotation | ✓ | ✓ |
   | A debrief and its Breakdown for every visit | ✓ | ✓ |
   | Your competency map and My patients | ✓ | ✓ |
   | The charge nurse | ✓ | ✓ |
   | Your professor’s feedback on every skill | – | ✓ |
   | Supervised and Independent patients | – | ✓ |
   | Certificates and e-portfolio sharing | – | ✓ |
   | Weekly shifts | – | ✓ |
   | Compare, Play and Table in Progress | – | ✓ (wording outdated: now compare-with-a-date and Watch it grow) |
3. **Prices** — row "Prices for" + hint "Example prices. If your school provides access, you won't see plans at all." + region select (Canada, United States, United Kingdom, European Union, India, Other countries).
**Institution:** only group "Access": "Provided by Western Health Sciences" [MOCK name] — "Everything is included, so there's nothing to choose here."

## C. Interactions
| Trigger | Behaviour | Data | Next |
|---|---|---|---|
| Billing period | updates price text | `period` | – |
| Start my free week | `setView({coStep:'trial', coBack:'plans'})` | – | Checkout |
| Manage in Settings | – | – | Settings |
| Prices for (select) | changes region and all prices | `region` | – |
| ← Settings | – | – | Settings |
Backend: `GET /api/billing/prices?region=`.
