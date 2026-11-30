# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Explorations: built inside this Claude Code project and previewed in the browser pane (user's answer, 4 Nov 2026). Prototype: portable React for Codex handoff. Until Mohib supplies the production stack, React 18 + TypeScript + Vite, React Router, CSS Modules plus CSS variables (see `CLAUDE.md` and `docs/06_Dev_Handoff.md`).

## Users
Clinical learners who want to keep their skills current as a weekly habit: pre-med (including high school), medical, nursing and physician assistant students, interns and residents, graduate doctors and international medical graduates, and practising clinicians doing CPD. They come in short sessions around study, placements or work, stop mid-patient, and come back days later.

## Product Purpose
OnCall by CyberPatient is a direct-to-learner virtual hospital. Learners see real, clinician-written CyberPatient patients. **Rotations are for learning** (one specialty, 2 Guided + 2 Supervised + 2 Independent, help fading each phase, a certificate at the end that puts you on call; no sign-off patient since 13 Nov). **Shifts are for performing** (unlabelled patients, no help, a short shift report; open after the first certificate). Success is a learner who keeps practising week after week and gets measurably better across 7 competencies.

## Positioning
The same real patients medical schools use, wrapped in a hospital that runs your week: a charge nurse organises it, a professor teaches inside the case and debriefs after. Feedback is one fix that matters, not a percentage. Nothing punishes a missed day.

## Operating Context
- The weekly loop: Home → patient → stop any time → debrief → session done → Home.
- The CyberPatient simulation is shared with the institutional product. OnCall designs everything up to and including the simulation entry page, not the simulation inside.
- Two characters: the **charge nurse** helps outside the simulation (Home, tips, Help, the week); the **professor** helps inside it and gives the debrief. Names and looks are not decided (placeholders "RN" and "Prof").
- Hospital days: admitted patients come back day by day ("On your ward").
- Demo learner states: new (week 1), mid-rotation with a paused patient, mid-shift, back after a break, rotation just finished.

## Capabilities and Constraints
- Never show a diagnosis as a label; only the professor walkthrough names the expert diagnosis.
- Shifts never show the rotation or body system.
- 6 competencies by name, never "EPA": History taking, Physical examination, Decision making, Management, Treatment, Discharge and follow-up (Documentation dropped 12 Nov). Levels exactly: Consistently strong · Usually handles key steps · Practise key steps · More evidence needed · Not started.
- No streaks that reset, no guilt, no timers. The only time mentioned is time on the platform.
- Learner-facing copy says "rotation" (never "department") and "patient" (not "case").
- Desktop first; every screen must also work on phone.
- Undecided: Home priority between a ready shift and a paused patient; previews of other rotations; percentages on the map; what counts as a practised day; the characters' names and looks.
- Full detail: `docs/current/01_Current_Rules.md`, `docs/current/02_Pages_and_Flows.md`.

## Brand Commitments
- Name: OnCall by CyberPatient. Brand green #B1D061 (from CyberPatient).
- Voice: short, calm, professional. No exclamation marks, no confetti, no guilt. Patients are people ("Mr Lampard is ready").

## Evidence on Hand
- Real patient names, ages, opening words and settings: `reference/data/` (`OnCall_department_rotation_mapping.csv`, case JSON files). Diagnoses in the data are for us only.
- CyberPatient simulation screenshots (Eric Thompson walkthrough): `../Ideation/Raw Files/CyberPatient-case-screenshots.zip`.
- All scores, levels and learner history are illustrative. No testimonials, user numbers, pricing or accreditation claims exist; don't invent them.

## Product Principles
1. A habit, not a course: small sessions add up, and missing a day costs nothing.
2. Patients are people, met by their words, never by their diagnosis.
3. Learn with help, then perform without it.
4. One fix that matters beats a score.
5. Words over colour: every level, status or flag says what it means.

## Accessibility & Inclusion
WCAG 2.1 AA. Visible focus, keyboard reachable, levels and flags readable without colour, dialogs trap focus, reduced motion respected.
