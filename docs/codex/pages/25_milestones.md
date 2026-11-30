# Milestone overlays (phase finished, all six seen below target, certificate)

Prototype: `src/screens/Milestone.tsx`, `components/Certificate.tsx`. Set by `finish()` as `view.milestone` (PRODUCT_REQUIREMENTS §4.7); shown as a modal over the Debrief. Jump states **MO1–MO4, MO7, MO8**.

## A. Kinds
| Kind | When | Jump |
|---|---|---|
| `phase` | First completion of a phase's 2nd patient (not the last phase) | MO1 |
| `free-guided` | Same, Guided phase, Free plan | MO7 |
| `below` | First completion of all 6, some competency < target | MO2 |
| `cert` | All 6 seen and every competency ≥ the rotation's target, the first time (first visit **or replay**) → certificate added | MO3, MO4, MO8 |
`phase`, `free-guided` and `below` fire only on a patient's **first** attempt. `cert` fires whenever an attempt (replays too) first brings the rotation to its certificate (16 Nov).

## B. Phase finished (`phase` / `free-guided`)
Modal title "{rotation}: {phase} finished". Rotation badge (icon/seal in rotation colour); h2 "{phase} finished"; **Track**: the three phases with done count. Line "Next is {next phase}: {NEXT_LINE[next]}, starting with {next patient}." — Free: "…, with a certificate at the end. It's part of Premium."
NEXT_LINE (from landing copy): Supervised — "Less help now. You get two tries at each step."; Independent — "On your own, one try at each step, like the real thing." [verify exact `NEXT_LINE` in `Milestone.tsx`].
Actions: `phase` → **Read your debrief** (closes). `free-guided` → **Meet {next} with Premium** (→ `upgrade:supervised`) + Read your debrief.

## C. All six patients seen (`below`)
Title/h2 "All six patients seen"; badge without seal. "Your {rotation} certificate needs every skill at {target}%. {One is / N are} still under:" then a list of under-target skills (lowest first): name, mini bar with target mark, "{score}%". Actions: **Start with {lowest skill}** (closes, opens competency panel for that skill in this rotation) + Read your debrief.

## D. Certificate (`cert`) — full-size modal, two steps
1. **Name step**: badge; h2 "You've earned your {rotation} certificate"; "All six patients seen, every skill at {target}% or more. Check your name before it's printed."; field "Name on the certificate" (prefilled `nameOnCertificate`; help "You can change it later in Settings."); **Show my certificate** (disabled when blank) → saves `nameOnCertificate`.
2. **Certificate step**: the `Certificate` (rotation colour, icon, name, wording, date = `certDate`/`lastVisitIn`, verification id `certId`, target, on-call stamp). "It's in your e-portfolio, private until you share it." Actions: **Add to LinkedIn** · **Copy link** (→ "Link copied" with check) · **Download PDF**. Next line: first certificate — "Shifts are open: you're on call for {rotation}."; later — "You're on call for {rotation}: its patients join your shifts." + **Open shifts** · **Back to your debrief**.
[MOCK] LinkedIn, copy link and PDF do nothing real. Production: LinkedIn "Add to profile" URL with certification fields; public verification URL; server-rendered PDF (`GET /api/me/certificates/:rotationId/pdf`).

## E. Backend
Certificate is issued server-side on `attempt.finished` (snapshot wording and target, Must). The client shows the milestone from the finish response (`milestone` field).
