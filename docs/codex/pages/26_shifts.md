# Shifts (On call): locked path, shift board, week done, past shifts

Prototype: `src/screens/OnCallBoard.tsx` (`ShiftsLocked`, `BoardPreview`, `ShiftIntro`, `PausedStrip`, board, week done), `screens/OnCall.tsx` (`ShiftVisits` table; legacy `ShiftReport`), `components/Patient.tsx` (`ShiftCard`). Jump states **OC1–OC12**. Route `#oncall` (production `/shifts`); legacy `#report-<id>`. Rules: PRODUCT_REQUIREMENTS §4.9.

## A. Page information
| | |
|---|---|
| Purpose | Being on call: each week a board of mixed patients from every certified rotation, seen in the learner's order, alone, once. |
| Roles | Locked for Free (upgrade) and for learners with no certificate (way-to-shifts path). |
| Entry | Nav Shifts, mode switch (Home becomes the compact board), certificate "Open shifts", nurse "Open shifts", debrief "Back to shifts". |
| Exits | Patient page (shift patient), Debrief (seen card), Rotations, Home, upgrade modal. |

## B. Locked (`ShiftsLocked`) — OC1, OC12
Nurse line: "Finish {current rotation} and I'll start putting you on shifts." (generic: "Finish your first rotation and I'll start putting you on shifts."). **The way to shifts** (`aria-label`) — a 3-stop path: (1) the rotation's six patients (progress "d of 6"), (2) "Your {rotation} certificate" — "Every skill at {target}%", (3) "Your shifts" — "Mixed patients, your order". Action **Continue {rotation}** / **Start {rotation}** → Rotations. **BoardPreview**: a faded sample board ("Your shift board. Patients arrive here once you're on call.") with three cards (Bay 2, Room 5, Clinic 1 settings). Free learners: **Go on call with Premium** → `upgrade:oncall`.

## C. Board (on call) — OC3, OC4, OC8, OC9
- Title (page h1): "**{n} patients waiting**" (no eyebrow). Under it: "{seen} of {total} seen" — never which rotations.
- **ShiftIntro**, three rules with icons: "You choose the order: start with whoever sounds most urgent." · "On your own: no help, and no replays." · "Each patient counts toward this week's goal."
- **PausedStrip** when a patient is paused (blocks? see OC5: "Blocked by a paused patient" → starting a shift patient opens the paused warning): paused patient name, "Paused at {where}", **Resume {name}**.
- Shift cards (`ShiftCard`): portrait, name, age, setting, complaint; button **See {name}** / **See patient** (→ patient page); badges: **Returning patient**; **Swapped** ("Seen by another team. No change to your shift."); seen: score + **Debrief**. Never rotation or body system.
- New rotation on call (OC2): the board after a new certificate includes its patients.

## D. Week done — OC10, OC11
Nurse card (Charge nurse): h2 "You've seen everyone on this week's shift"; "I can assign you more patients now, or you can come back next week. Up to you." Actions: **Assign me more patients** (adds 3 pool patients; `shift.extra += 3`) · **Come back next week** (→ Home) · **All rotations**. Pool used up: "I've no more patients for you right now. Finishing another rotation adds more to your shifts."

## E. Past shifts / visit history — OC7 (and legacy OC6)
`ShiftVisits` table: Shift ("This week's shift" / "Week of {Monday}" / "Earlier shift") · Patient · Score · **Debrief**. Heading "Visit history"/"Debriefs" (verify). **No shift reports** (dropped 11 Nov): the legacy `ShiftReport` (report with "Who you saw first", "Did you spot the problem?", "Safety", "One fix", "No unsafe decisions this shift.") is still routed at `#report-<id>` — **do not build**; delete after confirmation (OQ-08).

## F. Interactions
| Trigger | Preconditions | Behaviour | Backend | Next |
|---|---|---|---|---|
| See {name} | on call | patient page (shift) | – | Patient page |
| Start from patient page | another paused | paused warning | `POST /api/attempts {mode:'shift'}` | Visit |
| Debrief (seen) | seen | open debrief | – | Debrief |
| Assign me more patients | week done, pool not empty | +3 patients | `POST /api/me/shift/more` | board |
| Come back next week | – | Home | – | Home |
| Go on call with Premium | Free | upgrade:oncall | – | Checkout |

## G. NEEDS CLARIFICATION
Weekly shift size (prototype: first shift 3; "Three mixed patients a week" in the upgrade copy), generation and ordering, "returning" threshold and ~30 days, swap timing, what "week done" resets, the paused-patient interplay on the board.
