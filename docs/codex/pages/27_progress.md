# Progress (Skills · Visit history · Certificates and habits)

Prototype: `src/screens/Progress.tsx`, `components/HabitsChart.tsx`, `components/Radar.tsx`, `data/activity.ts`, `data/aiPrompt.ts`. Jump states **PG1–PG12**. Route `#progress` (`pgTab` = skills|history|certs; production `/progress`, `/progress/history`, `/progress/certificates`). Rules: §4.2, §4.11, §4.16.

## A. Page information
| | |
|---|---|
| Purpose | Everything combined (rotations + shifts): skills against the target and growth, every visit, certificates, and private clinical habits. |
| Roles | All learners; compare-with-a-date and Watch it grow are Premium. |
| Entry | Nav Progress; Your first week "See how your skills are tracked"; nurse. |
| Exits | Debrief (visits), Patient page (Resume paused / who to see again), competency panel, E-portfolio, Rotations ("Browse rotations"), Settings ("Change it in Settings"), upgrade:progress. |

## B. Layout
Frame, navy. h1 "Progress". Tabs: **Skills** · **Visit history** · **Certificates and habits**.

## C. Skills tab
1. **Headline** (`role="status"`): fewer than 2 patients seen → "Early days. Your map fills in with every patient."; else the skill with the largest gain since the baseline → "{Skill} has grown the most since you started." (no points); else "Your six skills, everything combined." Empty: "See a patient to start your map."
2. **Sentence controls** (one line, two selects): "**Showing** [all your patients · rotation patients · shift patients · One rotation: {seen rotations}] **compared with** [where you started · where you were on {date} (Free: "{date} (Premium)") · nothing]". Choosing the date option on Free opens `upgrade:progress`. [MOCK] fixed date "8 Oct".
3. **Watch it grow** button: replays the shape from where you started to now ("Playing…" while animating); Free → `upgrade:progress`.
4. **Radar** (h2 "Competencies, everything combined"; info "Your six competencies on one shape, each from 0 to 100%. The ring marked target is 80%. Each patient counts once, with your best visit.") with the compare shape ("Where you started" faint) + **skill rows** beside it ("Your skills against the target"): each skill bar, target mark, score, check at target; click → competency panel ("Select a skill for who to see again and what to read."). Shift filter with none: "Shift patients appear once you're on call."
5. **Go deeper with your own AI** card (generic AI mark allowed here): "A ready-made prompt with your scores. Your AI chat explains what you're missing and plans what to practise next." Steps: Copy the prompt · Paste it into an AI chat ("Any one you trust. Ask it follow-up questions too.") · Come back and see the patients it points you to ("Practise it here"). Buttons **Copy prompt** (→ "Prompt copied. Now paste it into an AI chat.") and **See the prompt** (modal "Your prompt": "This is exactly what you'll paste into your AI chat. Nothing else leaves OnCall."; sections "What to ask your AI", "Your scores, as data" with "The block below looks like code. It's your visits and scores in a layout AI chats read well (called JSON), so its advice can be specific to you."; assurances: "Just text, nothing that runs." "Plain text." "No one else's details." "Only your practice." "No patient names or diagnoses are ever shown."; **Close**). Clipboard failure: "Your browser didn't let us copy it, so the prompt is selected below. Press Ctrl+C (Cmd+C on a Mac), or on a phone, press and hold to copy." Template authored in Admin → AI prompt (rule 30). No API call.

## D. Visit history tab
Segmented **Show**: All · Rotations · Shifts (`pgFilter`). **Paused** on top (patient, "Paused at …", **Resume**). Then visits grouped by month, newest first: portrait, name, rotation · phase (or "Shift"), "Visit n" / "First visit", date, overall → row opens the Debrief. Empty: "No visits here yet." + **Browse rotations**.

## E. Certificates and habits tab
1. **Certificates** shelf: per rotation started, a seal with two rings — `Seal` "Patients seen" (6 segments) and "Skills at 80%" (6 segments); status lines: "Ready to issue", "All six seen · {n} skills under 80%", "No skills at the 80% target yet", "The certificate comes with Premium." (Free); certified → **Open your {rotation} certificate** (`cert:` modal). Empty "No certificates yet." **Share your e-portfolio** → E-portfolio.
2. **Clinical habits** (`data-tour="habits"`, "Only you can see this"): **Activity index** stat with info "Hours with patients in the last 7 days against your own weekly target of {target} ({goal} visits)…", habit word by index: **Strong** (≥90) · **Steady** (≥60) · **Building** (≥30) · **Getting started** (<30); one sentence; `HabitsChart` (daily hours bars vs target, zoomable across all weeks); "Your weekly target comes from the time you said you could give each week. **Change it in Settings**". Month calendar "November 2026" (`role="grid"`, practised days filled, today ring, later days faded; aria "November: {n} practised days").
3. **Totals** card: Patients, Visits, Rotations finished.
**Hours are allowed here** (Samyak, 16 Nov): each day's bar is the hours spent with patients that day (time inside patients only, not time on the site). The index never changes scores.

## F. Interactions
| Trigger | Behaviour | Backend |
|---|---|---|
| Showing / compared with | recompute | `GET /api/me/scores` |
| Watch it grow | animate start → now | – |
| Skill row / radar axis | competency panel | `GET /api/me/see-again` |
| Copy prompt | clipboard / fallback | template + `/api/me/scores` |
| Visit row | Debrief | – |
| Resume | `start(paused)` | `POST /api/attempts` |
| Open certificate | cert modal | – |

## G. States
PG1 overview · PG2 show filter · PG3 compare with a date · PG4 table view (legacy, replaced by skill rows) · PG5 play · PG6 competency panel · PG7 early days · PG8 My patients (visit history) · PG9 certificates and activity · PG10 clinical habits · PG11 certificates and stamps · PG12 Free learner.

## H. Notes
Dead code: an old Portfolio export in `Progress.tsx` (~line 454, "View as You / A visitor") — not routed; the real page is `Portfolio.tsx`. Certificate seals and lines use each rotation's target ("Skills at {target}%"); the combined skill rows use 80 (16 Nov).
