> Copied from the OnCall design workspace (`docs/simulation/current/16_Professor_In_Simulation_Plan.md`) on 26 Nov 2026. It is the design history, kept for context: where it disagrees with the code or with the numbered docs in this folder, the code and those docs win. Paths like `simulation/src/…` are this repo's `src/simulation/…`; `app-v2/` is the separate OnCall web app prototype, not in this repo.

---
title: The professor inside the simulation: plan before the prototype
date: 2026-11-13
status: Draft for Samyak. Feeds 14_Plan_13_Nov item 4 (rebuild the simulation in the prototype with the professor overlay). Rules live in 01 §4; this file is the working detail.
---

# The professor inside the simulation

## 1. What the simulation actually is (from Adha Hunt's case file)
Three sections, 11 steps. They are not all the same kind of question, and that decides how the tries rule can work.

| Section | Step | Kind |
|---|---|---|
| Initial assessment | History taking | Conversation. **Excluded from tries** (rules §7) |
| | Physical exam | **Build**: pick exams from a catalogue |
| | Ancillary care | **Choice**: one right answer (Yes / No) |
| | Provisional diagnosis | **Pick several**: a right set (differential) |
| Decisions | Lab tests | **Build**: order tests from a catalogue |
| | Final diagnosis | **Choice** |
| | Hospital or office management | **Choice** (Admit / Observation / Send home…) |
| Send home | Home orders | **Choice** per category (activity, diet…) |
| | Medications | **Build**: drug, dose, frequency; alternatives allowed |
| | Consultations | **Pick several** |
| | Follow-up | **Choice** (who, and when) |

- **Choice** and **Pick several**: right and wrong are clear. The tries rule fits.
- **Build**: "wrong" is fuzzy: something missing, something unneeded, a wrong dose. Retries here turn into guessing (add every test until the professor is happy), and the score already penalises both missing and unneeded items.

**Proposal (needs Samyak, then faculty F4):** tries apply to Choice and Pick-several steps. Build steps get one submit; if it isn't right, the professor names the *kind* of gap once, without naming the item, and the case carries on with the correct set.

## 1b. What the real simulation already has (screenshots, 13 Nov)
The Eric Thompson walkthrough (`reference/simulation-screenshots/eric-thompson/`) shows three things the overlay must live with:
- **Its own doctor.** On the start page the learner picks a doctor (Dr. James Bailey or Dr. Jenny Park, with voice), and that doctor sits at a desk in the middle of the screen for every decision step. A professor in the corner would be a second doctor on the same screen. Options: (a) the professor *is* the simulation's doctor (same face in the corner); (b) a separate professor, visually distinct from the desk doctor; (c) ask the dev team whether OnCall can hide the desk doctor. Decide before the overlay is built.
- **Its own right/wrong feedback.** After each submit a toast at the bottom right says "Question submitted!" or "You didn't choose the right option." The professor's "Not quite" would repeat it, and the toast sits in the bottom-right corner we planned for her. Either OnCall turns the toast off (dev question) or the professor takes another corner.
- **A "Guide me" button** at the top right. It overlaps with the professor's Guided hints. Find out what it does before writing hints.
Also: the real case has more steps than Adha Hunt's export (general orders, inputs, imaging, management plan, POD days with SOAP notes). OnCall's rules dropped ward days; whether the simulation can skip POD days is a dev question.

## 2. The overlay
- **Where:** a corner the simulation never uses for its own controls (dev to confirm which, D33). Bottom right by default; the learner can drag her to another corner, like the nurse.
- **Avatar:** circle on a dark background (white coat must not vanish), 88 px desktop, 56 px phone. Labelled "Your professor" the first time.
- **Bubble:** beside the avatar. One line, plus a hint line in Guided. Shows the try count as text when it matters ("Try 2 of 3"). Stays until the learner acts or closes it (×); no timeout. One bubble at a time: a new one replaces the old.
- **Menu (click her):** **Stop for today** (first) · Show last comment · How tries work (one line per phase).
- **Faces:** static images swapped with the event. No animation; with reduced motion, no crossfade either.
- **Never covers** the simulation's Submit or Next buttons. On phone the bubble becomes a strip above the simulation's bottom controls.
- Screen readers: bubble text announced politely (`aria-live="polite"`); the face is decorative, the text carries the meaning.

## 3. What she does, event by event

| Event | Line | Face |
|---|---|---|
| Case opens, first patient ever | "You can stop any time. Just click me." | Warm |
| Case opens, resuming | Catch-up: where you stopped, last things said, vitals, your leading thought (02 §9) | Warm |
| Right first time | Nothing | Attentive |
| Wrong, tries left (Choice / Pick several) | "Not quite. Have another look." + hint (see §4) | Nudge |
| Right after a retry | "That's it. Good recovery." | Pleased |
| Out of tries | "Let's carry on with the correct step. We'll go through this one in the debrief." | Nudge |
| Build step not right (one submit) | "You've left out something important." / "One of these isn't needed." / "Check the dose." then "We'll go through it in the debrief." | Nudge |
| Section finished, no mistakes (P1, proposed) | "Clean section." | Pleased |
| About an hour in (once) | "You've been at this a while. A short break helps; I'll keep your place." + Stop for today | Warm |
| Stop for today | "What's your leading thought so far?" + save-the-chart reminder | Curious |
| Case finished | "Let's go through it." → debrief | Warm |

She never looks upset and never escalates (01 §4).

## 4. By phase

| | Guided | Supervised | Independent / shift |
|---|---|---|---|
| Tries (Choice, Pick several) | 3 | 2 | 1 |
| "Have another look" | up to twice | once | never |
| Hint after a miss | 1st miss: a general hint for the step. 2nd miss: adds the kind of mistake ("Something important is missing" / "One of your choices isn't right") | No hint, try count only | None |
| Build steps | Kind of gap named | Kind of gap named | "We'll go through it in the debrief." only |
| Replays | Same tries, **no hints** (help belongs to the first attempt) | Same | No replays for shifts |

**Hints for the MVP: generic per step, not per case.** One line per step, written once (about 11 lines), never naming a diagnosis, test or drug: e.g. Physical exam "Start from her complaint: which systems does it point to?"; Final diagnosis "Which option explains all of the findings, not just the main one?". The 2nd-miss hint gets more specific by naming the kind of mistake, which comes free from the answer key. Per-case authored hints: later, as a field in the authoring tool.

## 5. Edge cases
- **Stopping mid-step:** tries already used are kept on resume (otherwise Stop becomes a free reset).
- **The one-hour nudge** waits for the next step boundary, never right after a mistake or mid-step.
- **History taking:** silent throughout.
- **Two events at once** (e.g. good recovery that also ends a section): show the more important one (recovery), skip "Clean section."
- **Closing the tab:** treated as paused at the last saved point (D18); the catch-up skips the leading thought.
- **Diagnosis rule:** hints never name a diagnosis. "Carry on with the correct step" happens inside the simulation, which already reveals the right answer as the case moves on.

## 6. What to build in the prototype (14 item 4)
Rebuild `screens/Visit.tsx` as a stand-in simulation. We are not redesigning the simulation: keep it plain and neutral grey so the overlay is what's being judged.
1. The three-section header and **four representative steps** using Adha Hunt's case data: Physical exam (Build), Provisional diagnosis (Pick several), Management (Choice), Medications (Build). Others listed as done or upcoming, not playable.
2. The professor overlay exactly as in §2–§4: avatar, bubble, menu, Stop flow, resume catch-up.
3. Demo controls (in the prototype bar): phase (Guided / Supervised / Independent / Replay), "Skip to 1 hour", "Make my next answer wrong", and the professor style (Illustrated / Realistic) so both image sets can be shown in place.
4. Placeholder faces until the images exist; then swap in round 1 (`character-design/professor/round-1/`) and later the chosen set (`character-design/professor/final/`).
5. Use the new photoreal patient look (Adeline Yen Mah, `character-design/professor/references/`) as the stand-in patient, so the professor is judged next to how patients will look, not how they look today.
6. Check at 1280 and 390.

## 7. Questions for the dev team (new ones continue the D list)
- D8 (existing): tries per step set per phase. **Extended:** does the simulation already support re-answering a step, or is retrying a simulation change? (The overlay can react to retries; it cannot create them.)
- D19–D21 (existing): Stop from the overlay, live mistake events, sitting time.
- **D30:** does the step event say which step, its kind, and the kind of mistake (missing / wrong / unneeded / wrong dose)?
- **D31:** after tries run out, can the simulation fill in the correct answer and move on?
- **D32:** can the overlay know when a section ends (for "Clean section.")?
- **D33:** which corner of the simulation is safe for the overlay on desktop and phone?
- **D34:** can OnCall hide or replace the simulation's own doctor, its submit toast and its Guide me button for OnCall learners? Can it skip the start page (doctor and level) and the POD days?

## 8. Decisions needed from Samyak
1. Tries on Build steps, or one submit with the kind of gap named? **Recommendation: one submit.**
2. Speak on every wrong attempt, or once the step is settled (P2)? Working assumption: every attempt.
3. Generic per-step hints for the MVP? **Recommendation: yes.**
4. "Clean section." (P1)? Working assumption: yes.

The riskiest assumption is D8: that the shared simulation can let a learner retry a step at all. Ask Mohib before building retries into the prototype; if the answer is no, the overlay still works (it reacts to one answer per step) and only the tries rows change.

## 9. Help: technical and medical (25 Nov, plan of attack, for Samyak)
Samyak (25 Nov): "we need to figure out where it's gonna stay, how users interact with it, and what exactly it does." What changed since §1–§8: we now own the simulation's interface (`simulation/`, 24 Nov), so D34 is answered on our side. The OnCall look has no desk doctor, no submit toast and no Guide me button; the professor takes over all three jobs.

### 9a. Proposed model
- **One professor, never two.** Technical help ("how do I…") and medical help ("help me think") are two kinds of question to the same person. A second helper would mean two faces, two voices and the question "which one do I ask?". The charge nurse stays outside the simulation (01 §2).
- **Same character as the debrief.** Same face, name and five states. The person who watched you work is the one who goes through it with you.
- **What each kind of help is:**

| | Technical help | Medical help |
|---|---|---|
| What it answers | How the simulation works: where the chart is, how to use a tool, how to order, how tries work | How to think about this patient's step, never the answer |
| When it's on | Every patient, every phase, every replay | Guided patient 2, first attempt only (01 §7, F3) |
| How it starts | Only when asked | Asked for, plus a hint after a wrong try |
| Does it cost score | No | Proposed no (open, Q-H2) |

- **Guided patient 1 is the baseline:** the professor is there, explains the interface when asked, and says "Not quite. Have another look." on a miss, with no hint.

### 9b. Where and how
- **Dock:** the professor's avatar sits in the bottom-left corner of the simulation, with his name under it. Bottom left because the right side holds the chart button and the vital card. He's always there, in every phase.
- **Click him:** a small panel opens from the dock (a bottom sheet on phone) with:
  1. **Stop for today** (first item, 01 §4).
  2. **How do I…?** Three or four questions picked for the current step (for example, on Physical exam: "How do I use a tool?", "Where do my findings go?"), plus a box to type one. The answer is one or two lines, with a **Show me** that lights the control on the page.
  3. **Help me think** (Guided patient 2 only): one question that points at the reasoning ("What in his story points to one system?"). It never names a diagnosis, test or drug.
  4. **Quiet.**
- **Bubble:** what he says on his own (a miss, a recovery, Clean section) appears in a bubble beside the dock, as in §2. One bubble at a time, closed with ×.
- **Quiet, not gone.** In Guided the learner can't remove him. Quiet stops what he says on his own (orientation lines, "Good recovery", "Clean section") and turns off his voice if he has one. Mistake lines still show, because they carry the tries rule. Help still answers when asked. Quiet holds for the rest of the patient.
- **A typed question that's really medical,** outside Guided patient 2, gets a polite no: "That one's yours to work out. I'll go through it with you afterwards."

### 9c. The mistake rule on screen
Use §3–§4 as they stand, with these changes now that the simulation is ours:
- **The verdict goes on the step,** beside the Submit button: "Not quite · 2 tries left". The professor's bubble gives the line and the hint. Nothing covers the step; no modal.
- **What the learner sees is wrong:** open (Q-H3). Proposed: in Guided, the step shows *that* it's wrong and the hint names the kind of mistake on the second miss. It never marks which option is wrong.
- **Out of tries:** the step fills in the correct answer, marked as given ("Answer shown"), and the bubble says "Let's carry on. We'll go through this one afterwards." Independent never shows it; the debrief does.
- **Build steps** (Physical exam, Lab tests, Medications): one submit, kind of gap named (§1 proposal, still to confirm).
- **History taking:** no tries. What medical help does there is open (Q-H4).

### 9d. Order of work
1. Settle the model (9a) and the questions below.
2. Build the professor in `simulation/`: dock, panel, bubble, Quiet and Stop for today, at 1280 and 390, with a phase switch in the prototype bar (Guided 1 · Guided 2 · Supervised · Independent · Replay) and "Make my next answer wrong".
3. Technical help: write the How do I questions and answers for each step (about 3 per step), and Show me for each.
4. The mistake rule on two steps first: one Choice step (Final diagnosis or Management) and one Pick-several step (Provisional diagnosis), in every phase, with recovery, out of tries and Clean section.
5. Medical help for Guided patient 2: a Help me think line per step, and the hints after a miss.
6. Resume catch-up (§3) and the one-hour line.
7. Then the Build steps and history taking.

### 9e. Questions for Samyak (also in 04)
- **Q-H1:** Is the professor a he or a she? Rules §4 and this file say "she"; the debrief and the 18 Nov notes say "he" (Professor Bailey). The simulation's old desk doctor was also "Dr. James Bailey".
- **Q-H2:** Does asking for medical help lower the score? Proposed: no, it's Guided.
- **Q-H3:** After a miss, does the step show which choice was wrong? Proposed: no, only that it isn't right.
- **Q-H4:** In history taking (Guided patient 2), may Help me think point to an area not yet asked about ("You haven't asked about his medicines")?
- **Q-H5:** Does he speak aloud (a voice), or is he text only for now? Quiet only needs a voice setting if he speaks.
