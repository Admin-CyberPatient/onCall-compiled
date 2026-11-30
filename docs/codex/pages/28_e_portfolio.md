# E-portfolio

Prototype: `src/screens/Portfolio.tsx`. Jump states **EP1–EP4**. Route `#portfolio` (owner view; production `/portfolio`; public URL **NEEDS CLARIFICATION**, proposed `/p/:shareSlug`). Rules: §4.16.

## A. Page information
| | |
|---|---|
| Purpose | A shareable record of the learner's certificates, rotations and clinical skills (and optionally habits), for employers/schools. Private until shared. |
| Roles | Owner (signed in). Visitors via link when shared. |
| Entry | Progress → Share your e-portfolio; Settings → Sharing → E-portfolio **Open**; certificate modal. |
| Exits | **Back to Progress**; "Start your own" (visitor → onboarding/landing). |

## B. Layout
Frame for the owner. Top **owner strip**: sharing state "Private: only you can see this page" / "Shared: anyone with the link can see this page", sharing toggle (`aria-label="Sharing"`), **Copy link**, **Also show** toggles (`aria-label="Also show"`: Rotations in progress, Clinical habits). Then the document:
1. Header: learner's name, career/stage, "This week" [verify], **Add to LinkedIn**.
2. **Certificates** — each "Certificate · On call", rotation, date, "Verification ID {id}", **Download PDF**; note "Each can be checked with its verification ID". 
3. **Rotations** — "Six patients each, from guided to independent"; finished ones with "On call in" list; "Rotations in progress" (when `portfolioInProgress`), each "In progress".
4. **Clinical skills** — "Every patient combined, best visit each" radar/bars; empty "Skills appear after the first patient visit."
5. **Clinical habits** (only when `habitsOnCertificates`) — Habit word, Days practised, Hours with patients (hours spent with patients each day; allowed, 16 Nov).
6. Footer: "Built on OnCall by CyberPatient · **Start your own**"; privacy line "Patient names, diagnoses and single visits are never shown."
**Private (visitor, EP4):** "This e-portfolio is private" — "Its owner hasn't shared it, or has turned the link off. Ask them for a new link."

## C. Interactions
| Trigger | Behaviour | Backend |
|---|---|---|
| Sharing toggle | public ↔ private (link stops working when off) | `PATCH /api/me {portfolio_public}` |
| Copy link | copy public URL | – |
| Also show toggles | include/exclude sections | `PATCH /api/me` |
| Add to LinkedIn / Download PDF | [MOCK] | certificate endpoints |

## D. States
EP1 owner, private · EP2 public page · EP3 public, no certificates yet · EP4 not shared or link off.
