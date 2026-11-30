# Rotations (Current rotation · All rotations)

Prototype: `src/screens/Rotations.tsx`, `screens/Covers.tsx`, `components/Patient.tsx` (PhasePath, PatientTile), `components/Radar.tsx`. Jump states **RT1–RT10**. Route `#rotations` (`rotTab` = `current|all`; production `/rotations`, `/rotations/all`). Rules: PRODUCT_REQUIREMENTS §4.3–4.4, R-ROT-8.

## A. Page information
| | |
|---|---|
| Purpose | **Current**: the rotation's path (six patients in three phases), its map, objectives and reading. **All**: every rotation with progress, to preview or switch. |
| Roles | All learners (Free sees the plan note). |
| Entry | Nav Rotations, Home "Open rotation", mode switch, nurse actions, Debrief "Open {rotation}", certificate "Choose your next rotation" (opens All). |
| Exits | Patient page (tiles), covers/preview/switch modals, competency panel, Library, Shifts, Plans. |

## B. Layout
Frame; on Current the page root carries the rotation's colour (`rotationId`). Header: h1 = rotation icon (36px) + rotation name (Current) or "Rotations" (All); header-right on Current: **What this rotation covers** (secondary → `covers` modal). Under the header: **Tabs** "Current rotation" | "All rotations".
Current grid: left column **Your path** card; right column **map** card above **What you'll practise** (objectives); full width **Reading and references**. Stacks on narrow page widths.

## C. Current rotation
### C1. Finished banner (certified only, `aria-label="Rotation finished"`)
Tags "Certificate earned", "On call"; h2 "{rotation} is done, and you're on call for it."; **Choose your next rotation** (learn → All tab) · **Open shifts**.
### C2. Your path
h2 "Your path"; PhasePath with labels "{phase} · done" / "{phase} · now · {n} of 2" / "{phase}", summary "{done} of 6 patients done". Then three phase groups, each h3 "{phase} · done" or "{phase} · {n} of 2", with two **PatientTile**s:
| Tile state | Status text | Click |
|---|---|---|
| seen | "Best {overall}% · {n} visit(s)" | Patient page |
| paused | "Paused at {where}" (tag Patient paused) | Patient page |
| new (unlocked) | "Not met yet" | Patient page |
| locked | "Opens after Guided" / "Opens after Supervised" (lock) | Patient page (locked card) [verify] |
| premium (Free) | "Part of Premium" (lock) | Patient page (premium card) / upgrade |
Tiles show portrait, name, age; never diagnosis.
### C3. Map card
h2 "Your {rotation} map" with info (same text as Home); Segmented Radar | Bars (`rotChart`); Radar with target ring `targetFor(rotation)`, caption "{rotation} competency map"; click a skill → competency panel (`panelScope = rotation`); cap "Click a skill to see which patients to see again." Empty silhouette before the first patient.
### C4. What you'll practise (`ObjectivesCard`)
h2 "What you'll practise": objectives list fitted to the map's height (shows as many as fit, up to 4); a link to see all opens `covers`.
### C5. Reading and references
h3 "Reading and references", link **Open Library**; material tiles (kind, title, note → Library); then "References and papers · {count}" list: title (link opens in a new tab when `url`), "{source}, {year}".
### C6. Free note
"On the free plan, the two Guided patients in every rotation are open. Supervised and Independent are part of Premium. **See plans**".

## D. All rotations
List of rotations per R-ROT-8 (open, or current, started, certified), sorted current → in progress → completed → not started; recent first within; A–Z otherwise. Each row/card: rotation icon in its colour, name, blurb, tags ("Completed" + "On shifts" / "Current · d of 6" / "In progress · d of 6" / "Not started"), actions: **Switch** (primary when not current → `switch:<id>` modal) / **Open** for current (→ Current tab), **Preview** link (→ `preview:<id>`). Unpublished rotations appear only if the learner is in them. Header line "Your map across all rotations" [verify placement].

## E. Interactions
| Trigger | Behaviour | Data / Backend | Next |
|---|---|---|---|
| Tab | switch view | `rotTab` | – |
| What this rotation covers | `covers` modal, `coversSeen=true` | flag | modal |
| Tile | `go('patient', id)` | – | Patient page |
| Skill click | competency panel | – | panel |
| Switch | modal → confirm | `PUT /api/me/current-rotation` | Current tab of new rotation |
| Preview | preview modal | – | – |
| See plans | – | – | Plans |

## F. States
RT1 current Guided · RT2 patient paused · RT3 Independent · RT4 finished · RT5 competency panel · RT6 what this rotation covers · RT7 All rotations · RT8 preview · RT9 switch · RT10 Free learner.
