> Copied from the OnCall design workspace (`docs/simulation/current/17_Prompt_Simulation_Baseline.md`) on 26 Nov 2026. It is the design history, kept for context: where it disagrees with the code or with the numbered docs in this folder, the code and those docs win. Paths like `simulation/src/…` are this repo's `src/simulation/…`; `app-v2/` is the separate OnCall web app prototype, not in this repo.

---
title: Codex prompt: simulation baseline inside the prototype
date: 2026-11-13
status: Superseded 24 Nov. The baseline was built as its own prototype in `simulation/` (with the start page, POD days and Feedback page), not inside app-v2; see 06 (24 Nov). Original note: Ready to paste. Baseline only (look and feel, a few working buttons). The professor overlay comes after, from 16_Professor_In_Simulation_Plan.md.
---

# Simulation baseline: Codex prompt

## What the screenshots show (Eric Thompson walkthrough, 49 screens)
- **Frame:** thin lime-green left rail with icons · top bar (CyberPatient logo; Report issue, icons, profile on the right) · breadcrumb line "Section | Patient: Eric Thompson" with a "?" and a **Guide me** button at the right end.
- **Three columns:** task panel on the left (lime header bar with the step name, instructions, content, big lime button at the bottom) · a scene in the middle (the patient, the doctor at his desk, a hospital room, lab results or an X-ray) · **Patient Chart** on the right (lime header, tabs with ‹ › arrows, form fields, Save Chart button).
- **Patterns:** category list → question list (history); a grid of exam tools that change the scene; radio questions (Submit is grey until you choose); checkbox questions; order categories that open a modal with radios (Cancel red, Submit lime); searchable tables (medications with an Rx pad, lab tests with a results table); a confirmation popover before finishing a section ("You won't be able to return to this section"); a toast at the bottom right after a submit ("Question submitted! You didn't choose the right option.").
- **Sections:** Initial Assessment · Ancillary · Decisions · POD1 · POD2 · Send Home, then the simulation's own Feedback page.

## Prompt

```
We're adding a stand-in for the CyberPatient simulation to the OnCall prototype, so we can design OnCall's professor overlay on top of it later. This step is a BASELINE ONLY: it should look and feel like the real simulation, with a few buttons working to move through it. Nothing is scored, nothing is saved.

Read first: CLAUDE.md, docs/simulation/current/08_Prototype_Brief.md, docs/simulation/current/16_Professor_In_Simulation_Plan.md (§6), then look at every screenshot in reference/simulation-screenshots/eric-thompson/ (README.txt explains the order; 22 duplicates 21; 38 is out of order).

Work in app-v2/ only. Don't touch app/.

WHAT TO BUILD
Replace the stand-in in app-v2/src/screens/Visit.tsx with a simulation that copies the screenshots' look: the lime-green left rail, top bar, breadcrumb line with "?" and "Guide me", and the three columns (task panel, scene, Patient Chart). Match their colours (sample them from the screenshots), spacing, type sizes, borders and button styles. This is CyberPatient's interface, not OnCall's, so give it its own CSS module (sim.module.css) and do NOT use the OnCall theme tokens; the rest of the app must look exactly as before.

Put the simulation code in app-v2/src/screens/sim/ (a shell, one small component per step type, and simSteps.ts that lists the steps in order). Scene images: crop the centre scene from the screenshots and save them to app-v2/public/sim/ (patient seated, face close-up, back with stethoscope, abdomen palpation, doctor at desk, hospital room, chest X-ray). Icons: simple line icons in the same style; they don't have to match exactly.

Steps to include, in this order (the screenshot numbers to copy are in brackets):
Initial Assessment
 1. History taking: categories [02] → click a category → question list [03]; clicking a question shows the patient's answer as a caption on the scene. "Finish Patient History" → confirmation popover [04] → next.
 2. Physical exam: the tool grid [05]; clicking a tool swaps the scene (face [07], back [08], abdomen [09]) and the hover label [10]. "Finish Physical Examination" → popover [11] → next.
 3. Emergent care: Yes / No radio, Submit grey until chosen [12].
 4. Differential diagnosis: checkboxes, choose three [13].
Ancillary
 5. General orders: the category list; Activity opens the modal [14]. Only Activity needs to work; the other categories can open the same modal with their own option list or do nothing.
 6. Medications: the searchable table and the Rx pad [18]; clicking a row's add button puts it on the pad.
Decisions
 7. Lab tests: the list, results table [19]; one imaging item shows the X-ray [20].
 8. Working diagnosis: radio [21].
 9. Hospital or office management: radio [24].
Send Home
 10. Follow-up: radio plus the timing dropdown [44]; Submit ends the case.
Skip: the start page (doctor and level selection [01]; OnCall decides the level), the POD1 and POD2 days, and the simulation's own Feedback pages (OnCall's debrief replaces them).

After every Submit, show the simulation's toast at the bottom right [25/26 style], alternating "Question submitted!" and "Question submitted! You didn't choose the right option." so we can see how often it appears. The breadcrumb shows the current section. The Patient Chart tabs switch and its fields can be typed in; Save Chart does nothing. "Guide me", "Report issue" and "?" do nothing.

When the case ends, go on to the existing outcome chooser (Strong / Average / Weak) that Visit.tsx shows today, so the debrief and every flow after it keep working. Reuse that code; don't rewrite it.

Use Eric Thompson's content from the screenshots (questions, answers, options) as written. Whichever patient the learner opened, the baseline shows Eric for now; the header and breadcrumb can use the opened patient's name.

Leave an empty layer above the simulation for the professor overlay (a component that renders nothing yet), positioned so it can sit in any corner without the simulation reflowing.

DEMO BAR
Add jump states SM1–SM10, one per step above, to the Jump to state list (see src/simulation/dev/). Each opens the simulation at that step.

SIZES
Desktop first: check at 1280 and 1440. The real simulation isn't built for phones; at 390, stack the three columns (task, scene, chart) so nothing breaks, without polishing.

CHECKS
- npx tsc -b in app-v2 passes.
- Every SM jump state opens, and every existing jump state still opens (none blank).
- Side by side with screenshots 02, 05, 13, 14, 18 and 19 at 1280: list anything that still looks clearly different.

WHEN DONE
Add a short entry to docs/simulation/current/06_Design_Process_Log.md (what was built, what was skipped), update the "Not covered yet" line in 08_Prototype_Brief.md, and report: the files you added or changed, the jump states, and the differences you couldn't close.
```

## After the baseline
1. Samyak reviews it and lists changes.
2. Then the professor overlay, from 16 §2–§6, with the round-1 professor images.
