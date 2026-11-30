# Shared modals and panels

Prototype: `src/screens/Overlays.tsx` (all of these), `screens/Covers.tsx` (rotation overview), `components/basics.tsx` (`Modal`, `SidePanel`). Opened by setting `view.modal` (or `view.panel`). All use the Modal contract in DESIGN_SYSTEM §4.5 (focus trap, Esc, scroll lock, bottom sheet ≤560px). Exact copy: `Overlays.tsx`.

| Key | Name | Jump state |
|---|---|---|
| `trial-offer` | Trial offer | TR1 |
| `upgrade:<kind>` | Upgrade | UP1–UP4 |
| `paused-warning:<id>` | Unfinished visit | MO1 |
| `voice:<id>` | Your voice as the doctor | MO2 |
| `startover:<id>` | Start over | MO3 |
| `switch:<rotationId>` | Switch rotation | MO4 |
| `preview:<rotationId>`, `covers` | Rotation overview / preview | MO7 |
| `cert:<rotationId>` | Certificate | MO8 |
| `signout` | Sign out | (SE) |
| `panel` | Competency panel (side panel) | HM/RT/PG states |

---

## 1. Trial offer (`trial-offer`) [IMPLEMENTED]
- **When:** automatically on the first Home visit after sign-up, Free plan, once (`trialOffered`).
- **Content:** title "Try Premium free for 7 days"; "How your free week works" timeline: Today — "Premium opens: every patient, certificates and shifts." · {reminder date} — "We email you a reminder." · {end date} — "Your trial ends. Cancel before then and you won't pay." Price line "Free for 7 days" then the region's price. Note: "Free keeps the Guided patients and their debriefs in every rotation. You can try Premium any time from Home."
- **Actions:** **Start my free week** (primary, learn) → `checkout` with `coStep: 'trial'`, `coBack: 'home'`. **Not now** → close; learner stays Free on Home.
- **Data:** `trial_offered = true` on open.
- [MOCK] dates fixed (reminder 12 Nov, end 15 Nov). Production: start + 7 days; reminder at end − 3 days (Stripe `trial_will_end`).

## 2. Upgrade (`upgrade:<kind>`) [IMPLEMENTED, design chosen 11 Nov]
Layout: title, one line, 3 benefit rows with check icons, primary button, "Not now", footnote "Everything you've done stays yours on any plan." + **Compare plans** link.
| Kind | Title | Line | Benefits | Primary |
|---|---|---|---|---|
| supervised | "Supervised and Independent are part of Premium" (variant when shifts also locked: "Supervised, Independent and shifts are Premium") | "Four more patients with less help, then a certificate." | Supervised and Independent patients in every rotation · A certificate for each rotation · Weekly shifts once you have one | "Meet {next} with Premium" when a next patient exists, else "Try Premium free for 7 days" |
| oncall | "Shifts are part of Premium" | "Earn a rotation's certificate and the nurse puts you on the board each week." | Every certified rotation's patients on your shifts · Three mixed patients a week, in the order you choose · A full debrief for every shift patient | "Go on call with Premium" |
| professor | "The professor's feedback is part of Premium" | "Hear what your professor says about each skill" / "The moment that mattered, why it matters, and what to do next time, for every skill. Your breakdown stays free." | Feedback on every skill, linked to your breakdown · Why each choice mattered, and what an expert would do · For every visit, including replays | Try Premium free for 7 days |
| progress | "Progress tools are part of Premium" | "Look back on how far you've come" / "Your radar and patients stay free. Premium adds ways to compare." | Compare with where you were on any date · Watch your shape grow from where you started | Try Premium free for 7 days |
| breakdown (legacy) | "The Breakdown tab is part of Premium" | "See the right answer for every step" | Your answer and the correct answer, side by side · Grouped by the six competencies · For every visit, including replays | — no current trigger (OQ-03) |
Primary → `checkout` (`coStep: 'trial'` for Free; Premium-ended learners → `pay` [PROPOSED]). Close: ×, Esc, Not now.

## 3. Unfinished visit (`paused-warning:<newId>`) [IMPLEMENTED]
- **When:** `start(newId)` while another patient is paused.
- **Content:** title "Finish {paused patient} first?" style; the paused patient's card (portrait, name, where stopped); explains only one patient can be paused and starting the new one clears the other place.
- **Actions:** primary **Finish {paused}** (perform tone) → `go('patient', pausedId)`; secondary **Start {new}** → `start(newId, force=true)` → clears pause, opens the visit; **Cancel**.
- **Backend:** `POST /api/attempts {force:true}` abandons the paused attempt (`attempt.abandoned`).

## 4. Your voice as the doctor (`voice:<id>`) [IMPLEMENTED]
- **When:** the first time a signed-up learner starts any patient (voice not chosen).
- **Content:** "Choose your voice as the doctor"; `VoiceCards` Female / Male, each with a speaker to hear a sample; "You can change it any time in Settings."
- **Action:** the button starts the visit for `<id>` with the chosen voice (`voice` saved). Not shown on the patient page itself.

## 5. Start over (`startover:<id>`) [IMPLEMENTED]
- **When:** "Start over" on the patient page (Guided or Supervised, paused patient only).
- **Content:** title "Start over"; "Where you stopped will be cleared. " + what is kept (earlier finished visits).
- **Actions:** **Erase and start …** (danger) → `start(id, true)` fresh; **Keep my place** → close.

## 6. Switch rotation (`switch:<rotationId>`) [IMPLEMENTED]
- **Content:** title "Switch to {rotation}"; you keep progress everywhere; the paused patient (if any) stays paused.
- **Actions:** primary **Switch to {rotation}** → `current = rotationId`, go Rotations (Current tab); **Stay in {current}** → close.
- **Backend:** `PUT /api/me/current-rotation`.

## 7. Rotation overview / preview (`preview:<rotationId>`, `covers`) [IMPLEMENTED, `Covers.tsx`]
- **Title:** "What {rotation} covers" (first-time cover on Rotations: `covers`, once per learner `coversSeen`) or "Preview: {rotation}" (from All rotations).
- **Content:** rotation facts (six patients, phases), **How it runs** (2 Guided → 2 Supervised → 2 Independent, best visit counts, certificate at the target), objectives list.
- **Actions:** **Switch to {rotation}** (preview of another rotation) → switch modal behaviour; **Close**.

## 8. Certificate (`cert:<rotationId>`) [IMPLEMENTED, actions MOCK]
- **Content:** `Certificate` component: heading wording, "Awarded to" {nameOnCertificate}, award line (with target), rotation title, date, verification id, on-call stamp; optional Clinical habits line with toggle "Show on certificates"/"Hide from certificates".
- **Footnote:** "Shown on your e-portfolio." (public) or "In your e-portfolio, which is private until you share it."
- **Actions:** **Add to LinkedIn**, **Copy link**, **Download PDF**, **Open shifts**.

## 9. Sign out (`signout`) [IMPLEMENTED]
"Sign out of OnCall?" — "Everything is saved." **Sign out** → `go('signin')` (clears session, resets nurse spot); **Cancel**.

## 10. Competency panel (`view.panel = index`, `panelScope = rotationId | 'all'`) [IMPLEMENTED]
SidePanel 420px. Opened by clicking a radar axis / bar / skill row (Home, Rotations, Progress) or the nurse's "Your professor's guidance".
1. Skill name, scope ("Everything combined" or rotation), score vs target bar ("Not scored yet" / "No patient has tested this yet." when null).
2. One-line meaning (R-COMP-1).
3. **Who to see again**: patients sorted lowest first on that skill (rotation patients; `whoToSeeAgain`), each "Visit {name}" / **Visit patient** button → patient page; the nurse's reason line ("{Name} is pulling your {skill} down…").
4. **Your professor's guidance** (`SkillGuidance`, AI planned).
5. Reading for that skill "From the Library."
- Target: the rotation's own (`targetFor(panelScope)`) for a rotation; 80 for "Everything combined" (16 Nov).

Acceptance: TESTING.md §T-MODALS.
