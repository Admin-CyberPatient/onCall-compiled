# Home

Prototype: `src/screens/Home.tsx` (+ `screens/OnCallBoard.tsx` compact for Shifts mode), `components/Patient.tsx` (HeroPatient, PhasePath), `components/Radar.tsx`. Jump states **HM2–HM16, TR1**. Route `#home` (production `/home`).

## A. Page information
| | |
|---|---|
| Purpose | The learner's daily start: current rotation, the one next action (next / paused patient), the rotation's competency map, reading. In Shifts mode, the shift board. |
| Roles | All signed-in learners. |
| Entry | After sign-up/sign-in; nav Home; Checkout "Go to Home"; Debrief "Go to Home" [verify]. |
| Exits | Patient page (Meet / View patient), Visit (Resume, See again), Rotations (Open rotation, Choose your next rotation), Shifts, Library, Progress (checklist), modals (trial offer, covers, certificate, upgrade), competency panel. |

## B. Layout
Frame. Header: h1 title + header-right **ModeSwitch** (Rotations | Shifts; locked when no certificate or Free). Title:
- Rotations mode: "Good afternoon, {name}" or "Welcome back, {name}" (back after a break). Greeting time-of-day: prototype is fixed "Good afternoon" → [PROPOSED] morning/afternoon/evening by local time; **NEEDS CLARIFICATION** (time-of-day greeting vs "never mention time").
- Shifts mode: "{n} patient(s) waiting, {name}" or "Your shifts, {name}".
Content (Rotations mode), wrapped in the current rotation's colour vars:
1. **Your first week** checklist (only `week ≤ 1` and not dismissed) — full width.
2. Two-column grid (stacks below ~960px page width): **Rotation card** (left, wider) · **Competency map card** (right).
3. **{Rotation} materials** card — full width.
Phone: single column; materials as a 2×2 grid of plain tiles split by hairlines, "Open Library" top right.

## C. Sections
### C1. Your first week (`FirstWeek`)
h3 "Your first week"; sub "A few things to get you started. These tick themselves." (after the first patient: "{n} left. These tick themselves."). Link **New here? Show me around** (starts the tour, marks the Home tip seen). Checklist items (button rows, tick box, sr ", done"):
1. **Meet your first patient** → patient page of Guided 1 (done when it has an attempt).
2. **See what {rotation} covers** → `covers` modal (done: `coversSeen`).
3. (only after the first patient) **See how your skills are tracked** → Progress (done: `progressSeen`).
4. **Find extra reading in the Library** → Library (done: `librarySeen`).
No dismiss control exists although `checklistDismissed` is in the model → **NEEDS CLARIFICATION (OQ-07)**; hides automatically after week 1.

### C2. Rotation card (`data-tour` rotation)
- Head: rotation icon (36px) + h2 rotation name; sub "{done} of 6 patients finished"; link **Open rotation** → Rotations.
- **PhasePath** (slim): three steps labelled "Guided ✓" / "Guided · now" / "Supervised" … (locked phases for Free show a lock and never "now"); "{done} of 6" count; sr summary "Rotation path: … {done} of 6 patients finished."
- Free line: "Guided is free. Supervised, Independent and shifts come with Premium. **Try it free for 7 days**" (opens trial offer).
- **Top card** (`data-tour="patient"`), first matching state:
  1. **Certified** (6 done and certificate): tags "Certificate earned", "On call ✓"; h3 "You're on call for {rotation}."; "{rotation} patients now join your shifts. Pick your next rotation whenever you're ready; everything here is kept."; **Choose your next rotation** (learn → Rotations, All tab) · **Open shifts** · **See your certificate** (`cert:` modal).
  2. **All six seen, below target**: h3 "All six patients seen."; "{k} of 6 skills are at the {target}% target. Bring up {skill A} and {skill B} …"; up to 2 face cards, one per weakest skill (no repeated patient; `whoToSeeAgain(belowTarget)`): label "Helps most · {skill}" / "Also helps · {skill}", "{name}, {age}", "{skill}: {score}% with {name}.", **See {name} again** (first learn, second secondary) → `start(id)`.
  3. **Paused rotation patient**: HeroPatient "{name} is waiting." meta "{age} · {sex} · {phase} · Patient {i} of 6"; line "**Paused** at {where} · {n} visits"; **Resume** (learn → `start`) · **View patient**.
  4. **Next is a Premium patient** (Free, no unlocked next): HeroPatient "Next: {name}" (Supervised), line "The nurse has {name} ready for you. Supervised patients are part of Premium."; button opens `upgrade:supervised` (design kept as the normal card; the upgrade is an overlay on click).
  5. **Next patient**: HeroPatient "Meet {name}." (first) or "Next: {name}"; meta as above; line "The nurse has {name} ready for you." or "Pick up with your next patient whenever you're ready."; **Meet {first name}** → patient page.
### C3. Competency map card (`data-tour="map"`)
Eyebrow rotation name; h2 "Competency map" with info: "Your scores for the whole of {rotation}, not one patient: each competency averages your best visit with every patient you've seen here. The target is {target}%. Click a skill for details." Segmented **Radar | Bars** (`homeChart`, learn tone). Fixed-height body (radar height; bars fit inside so the card never stretches).
- No patients: grey silhouette radar + "Your map appears after your first patient. It starts from what you already know."
- Else: Radar (target ring = `targetFor`, caption "{rotation} competencies from {done} patients") or CompBars; clicking a skill opens the competency panel (`panel`, `panelScope = rotation`).
- Footer cap "{done} of 6 patients done. Click a skill for details."
### C4. Materials card (`data-tour="reading"`)
h3 "{rotation} materials"; sub "Reading and grading guides for this rotation."; link **Open Library**. Up to 4 tiles (study items): kind icon + kind, title, note → Library.
### C5. Shifts mode
`OnCallBoard compact` (see `26_shifts.md`). Locked → the way-to-shifts path.

## D. Interactions
| Trigger | Preconditions | Behaviour | Data / Backend | Next |
|---|---|---|---|---|
| First load after sign-up | Free, `firstVisit`, not offered | Open `trial-offer` | `trial_offered=true` | modal |
| Meet {name} | – | – | – | Patient page |
| Resume | paused | `start(id)` → catch-up | `POST /api/attempts` (resume) | Visit |
| See {name} again | – | `start(id)`; may open paused warning or voice modal | `POST /api/attempts` | Visit |
| Radar/Bars | – | switch view | `homeChart` | – |
| Click skill | patients ≥1 | open competency panel | – | panel |
| Mode switch | – | Shifts mode / locked page | `homeMode` | – |
| Checklist item | – | per item | flags | per item |

## E. States
HM16 Free week 1 (trial already offered) · HM2 checklist new · HM3 checklist partly done · HM4 patient paused · HM5 nothing paused · HM6 Shifts locked · HM7 shift ready · HM8 shift ready + paused · HM9 back after break · HM10 weekly goal met · HM11 finished, on call · HM12 finished, below target · HM13 Home in Shifts mode · HM14 Free, Guided finished · HM15 trial running · TR1 first visit trial offer.

## F. Notes
Weekly goal lives in the sidebar This week card (and nurse line), not on Home's body. Never show a diagnosis on Home. Acceptance: TESTING.md §T-HOME.
