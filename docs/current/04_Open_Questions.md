---
title: OnCall open questions
updated: 2026-11-13
status: Live list. The editable version with an Answer column is the Claude Doc "OnCall open questions: dev team and clinical faculty" (https://claude.ai/artifact/TMhCMv9Q6NVryd1rCCs9yG). Keep both in step.
---

# Open questions

## For the dev team (Mohib)
| # | Question |
|---|---|
| D1 | Only one paused patient per learner is saved. Could we save more later? |
| D2 | Can OnCall read where a learner paused (which section)? |
| D3 | Can a paused attempt be cleared on request (Start over)? |
| D4 | Start, resume and finish timestamps per patient, per day (for practised days)? |
| D5 | Do we store every attempt with a score per competency? |
| D6 | Which competencies can each case actually score? |
| D7 | Can medical help be switched per attempt (first attempt vs replay)? |
| D8 | Can the number of tries per step be set per phase (3 / 2 / 1) and per attempt? Exclude history taking? |
| D9 | How are items answered right on a retry scored? |
| D10 | Can AI history taking give a numeric score per competency, ideally against a fixed checklist? |
| D11 | The nurse as an AI chat: model, data access, scope enforcement, cost per learner. |
| D12 | Corner avatar with status bubbles and a spotlight "Show me around": effort for each? |
| D13 | How onboarding answers and the recommendation carry into the new account. |
| D14 | ~~Sign-off patient~~ Dropped 13 Nov (Samyak): no sign-off patient. The certificate adds that rotation's patients to the learner's shifts. |
| D15 | Shift patients one at a time, report generated after all are done. |
| D16 | Library resources tagged by rotation, presentation and competency (not diagnosis). |
| D17 | On stop, does the simulation keep the current page's inputs, or only finished sections? |
| D18 | If the learner closes the tab, does the patient count as paused at the last saved point? (Design assumes yes.) |
| D19 | Can the professor overlay offer "Stop for today" without changing the simulation's interface? |
| D20 | Can the overlay know the moment a mistake happens (live event), or only at section ends? |
| D21 | Can the overlay time the current sitting (for the one-hour nudge)? |
| D22 | If the AI writes each debrief, how do we keep it consistent and grounded in the case's answer key? |
| D23 | Returning shift patients after ~30 days, and swapping long-unseen ones ("seen by another team"). |
| D24 | Future: "Copy for your AI" export: only the signed-in learner's own data, skills-level, no patient names or diagnoses. |
| D25 | Future: AI feedback or an AI chatbot on the learner's dashboard (Samyak, 9 Nov). Where it lives (nurse chat, a Progress card, the professor), chat or written feedback, and who speaks. Needs design first. See `11_Backend_Handoff.md` §10. |

## For professors and doctors
| # | Question | Working assumption |
|---|---|---|
| F1 | Certificate target per competency: 75, 80 or 85? | 80 |
| F2 | Count each patient's best attempt; is repeating six core patients OK? | Yes; the certificate needs every skill at the target across the six (13 Nov: no extra unseen patient) |
| F3 | Medical help only on the first attempt of Guided patient 2? | Yes |
| F4 | Tries per step: Guided 3 · Supervised 2 · Independent 1; history taking excluded; replays? | As stated; replays open |
| F5 | Right on the 2nd or 3rd try: full or partial credit? | Open (partial suggested) |
| F6 | Baseline patient counts by its best attempt? | Yes |
| F7 | Is "Supervised" (two tries, no explanations) right for phase 2? | Yes, needs CEO |
| F8 | ~~Sign-off pass mark~~ | Closed 13 Nov (Samyak): no sign-off patient, so no pass mark. The 80% target (F1) is the only threshold. |
| F9 | Six patients enough per competency, given thin discharge coverage? (Documentation dropped 12 Nov.) | Average only over patients that test it |
| F10 | Handover rule and reading-by-presentation: spoiler check | Handover = age, sex, setting, complaint, stable or not |
| F11 | The six most common patients per rotation, and each shift pool | Open |
| F12 | What does medical help look like in Guided patient 2? | Open |
| F13 | May a rotation's learning objectives name a condition that one of its patients has? Today 11 objectives do (for example Respirology: pneumothorax, pneumonia, anaphylaxis; OBGYN: ectopic pregnancy, endometriosis), and learners see them before meeting the patient. | Admin warns, doesn't block; faculty reword or confirm | Open |

## For the authoring tool (added 2026-11-09)
Context and working assumptions in `09_Content_Model_and_Authoring.md` §8. Use the assumption until answered and flag it on screen.

| # | Question | Working assumption | Status |
|---|---|---|---|
| A1 | Where does the authoring tool live: inside this app, or a separate app? | Samyak (9 Nov): an Admin area at `#admin` in the same Vite app, sharing types and helpers | Answered |
| A2 | Who authors: CyberPatient's clinical team only, or institution faculty too? | Samyak (9 Nov): CyberPatient's team only | Answered |
| A3 | Review before publishing (draft → reviewed → published)? | Samyak (9 Nov): yes, draft → in review → published, one reviewer | Answered |
| A4 | Does "assign rotations" mean choosing which rotations a learner, cohort or institution gets? | Samyak (9 Nov): the admin covers learners, cohorts and plans in its first version. Which rotations a cohort gets, and how plans gate them, is designed in the Admin brief (`10_Admin_Tool_Brief.md`) | Answered (detail open: A10–A12) |
| A5 | What happens to learners mid-rotation when a rotation changes? | They keep the version they started | Open |
| A6 | Do issued certificates keep the rotation name they were issued under? | Yes | Open |
| A7 | Keep the rotation's `presentations` list, or read each patient's `presentation` only? | Write both; drop the duplicate later | Open (dev team) |
| A8 | Can one case sit in more than one rotation? | No: one case, one rotation, one role | Open (faculty) |
| A9 | Where does the prototype authoring tool save? | Samyak (9 Nov): the prototype is design only (Samyak, 9 Nov, replacing "shared database"): no database or server. Edits are kept in the viewer's browser and the learner site shows them on load. Developers build the real saving. It still exports `cases.json`. | Answered |
| A10 | Is the faculty-only roster (with diagnoses) acceptable inside the published prototype bundle? The learner site must never receive diagnoses; in production the admin sits behind sign-in and reads the roster from an API. | Prototype only: Admin loads the roster; production must not ship it to learners | Open (dev team) |
| A11 | Cohorts: does an institution cohort see only the rotations assigned to it, in an order it sets? | Yes: a cohort gets a chosen subset of published rotations; direct learners get all | Open |
| A12 | Plans: is the Free plan's lock (Guided only) set per rotation in the admin, or fixed for all? | Fixed for all; the admin shows it but doesn't edit it in v1 | Open |
| A13 | Free plan: the two Guided patients of every rotation (01, 20 Nov), or three patients in the chosen rotation (Samyak, 27 Nov, also "maybe three wherever they want")? | Keep 01 (Guided of every rotation) until Samyak decides; the welcome footer names no number | Open |
| A14 | Who can discard all unpublished changes? Today anyone can, including other people's changes. | Any team member, with a confirmation | Open |
| A15 | When the team resets a learner's rotation, what goes? | Their visits in that rotation; certificates (and so being on call) stay, and attempts are kept on record | Open |
| A16 | When a learner leaves a cohort, what plan do they move to? | Free, keeping all progress and certificates | Open |
| A17 | A case set to Hints only hides the answers in How to score higher, but the Breakdown tab still lists every item. Hide them there too? | No: the Breakdown is the learner's own result | Open |
| A13 | What mix of settings should OnCall shifts have (emergency, ward, clinic)? The Admin's suggestions give 39 clinic, 12 ward, 8 emergency across 61 pool patients. | Faculty set each patient's setting; suggestions are only a start | Open (faculty) |

## From the 9 Nov showcase (added 2026-11-09)
| # | Question | Working assumption | Status |
|---|---|---|---|
| S7a | The activity index formula (Karim) | Changed 9 Nov: target = the learner's own weekly goal at about 1 hour a visit (from the onboarding time answer); last 7 days; 0–100. Karim's per-day cap is parked: with small goals it marks a learner who met their goal in one sitting as behind. Does a visit really take about an hour? | Open (Karim) |
| S7b | Is "time inside patients" the right clock (not time on the site)? | Yes: opening a patient to finishing or stopping it | Open (Karim, Mohib) |
| S8a | Should the habits index ever show on certificates by default? | No: off until the learner turns it on | Open (Karim) |
| S9a | Which regions and prices? | Six example regions in `data/pricing.ts` | Open (CEO) |
| S5a | References and papers per rotation: who supplies and checks them? | Faculty; Gastroenterology has a starter list of six to confirm | Open (faculty) |
| S4b | How much may the "How to score higher" plan reveal for patients the learner hasn't seen yet? | Only about the patient just debriefed; general advice otherwise | Open (Karim, Mohib) |
| S4a | Which model answers "Ask about this", and does it read the case file? | Mohib's call; answers grounded in the case | Open (Mohib) |
| S10a | Assistant honesty without an AI label (10 Nov research): may the nurse's panel carry one quiet line, "I can get things wrong. Your scores and patients are always on their own pages.", and a "How I know this" link under answers built from the learner's data? Rule 18 forbids "AI" labels and sparkles, not honesty. | Yes to both, no AI wording | Built 10 Nov on that assumption; confirm (Samyak) |
| S10b | Should a thumbs up/down on the nurse's and professor's answers go to the team (styled as a note to CyberPatient, not to the character)? | Yes, prototype only. Built 10 Nov for the nurse; not yet on the professor | Open (Samyak, Mohib) |

- **Screenshots of the simulation for Your plan (10 Nov).** The "Your first visit" strip uses drawn stand-ins. Wanted: three frames from the real CyberPatient simulation, ideally Steven Lampard's patient, about 1280px wide: (1) talking to the patient, (2) examining or ordering tests, (3) the debrief cropped to the competency scores (no diagnosis). A 5–10s silent loop would be better still. Working assumption: keep the stand-ins.

## Characters (added 2026-11-13)
| # | Question | Working assumption |
|---|---|---|
| P1 | Positive moments inside the simulation. Decided: "Good recovery" after a right answer on a retry. Still open: "Clean section." once per section finished with no mistakes, so learners who never slip still hear from her. Depends on D20. | Yes to both |
| P2 | Does the professor speak on every wrong attempt, or only once the step is settled (recovered or out of tries)? Every attempt helps Guided hints; once per step means fewer interruptions and less dev work. | Every attempt |
| P3 | 2D or realistic for both characters? Decided by the style test (`07_Prompt_Character_Style_Test.md`). | 2D until tested |

## Proposed rule to confirm first
Help belongs to the first attempt: first attempt gets the phase's help; every replay gets technical help only. Answers F3, F4 (replays) and D7–D8 together.

## For the CEO
- One-mistake rule for Supervised (two tries per step).
- Practice section removed; shifts are the practice.
- Sign-off moved from the end of rotations to the gate for shifts; then dropped on 13 Nov (the certificate is the gate).
| D26 | "Copy for your AI" richer export: include the diagnosis of finished patients? It would help the AI suggest reading, but it's the most shareable "answer" between learners (Samyak, 11 Nov: unsure; spoon-feeding vs helping). Working assumption: presenting complaint yes, diagnosis no. See `11_Backend_Handoff.md` §11. |
| D27 | **Decided 11 Nov (Samyak): card up front** (01 §16a). Free trial: ask for a card up front, or no card? (checkout proposal, 11 Nov). Stripe does both: card up front is its default and what every trial checkout on Mobbin did (nothing charged until the trial ends); `payment_method_collection: if_required` starts it with no card, and the trial cancels or pauses at the end. Working assumption on the canvas: card up front. Today's prototype starts the trial with no card. |
| D28 | **Decided 11 Nov (Samyak): keep the link** (01 §16a). Promotion codes at checkout? Stripe can show an "Add a promotion code" link (schools, partners, events). The proposal shows it quietly; drop it if CyberPatient won't hand out codes (the upgrade rules say no discounts in upgrade moments). |
| D29 | Onboarding claims the site doesn’t keep yet (clarify pass, 11 Nov; left as they are): the career question says "So I can pick patients at the right level", but career doesn’t change the patients or the rotation (01 §5); the why question says "So your first rotation fits", true only for the placement answer. Honest options: career "You can change it later in Settings", why "If you have a placement, I’ll start you there". Also the IMG reply "the way patients are managed here": where is "here"? |

## Documentation, patient chart and habits (added 2026-11-16)
Full plan in `19_Documentation_and_Learning_Habits_Plan.md`.

| # | Question | Working assumption | Who |
|---|---|---|---|
| DOC1 | Merge the emergent care reason into item 4 (exam findings) so What it covers has 10 items? | Yes | Samyak |
| DOC2 | Post-op (POD) days are in the cases: item 9 scores a SOAP note per POD day. | Yes | Samyak |
| DOC3 | Replays: best attempt counts for Documentation, facts carry over, rationales start empty? Or Documentation counts only on the first attempt? | Best attempt + carry-over of facts only | Samyak, faculty |
| DOC4 | "No OnCall-only features" applies inside the real simulation. Does it also cover OnCall's own layer (professor reminder, scoring, habit score)? | Simulation only | Samyak |
| DOC5 | Rationale scores all in Documentation, or each counted towards the skill it explains? | All in Documentation | Samyak, faculty |
| DOC6 | Habit level private (as Clinical habits is today) or showable on the e-portfolio? | Private | Samyak |
| DOC7 | Dev: is calling Save Chart repeatedly safe? Can we hook into the section-end confirmation? Can OnCall read chart text for scoring? Can the frontend copy one attempt's chart into the next? Can the chart tab follow the current step? | Yes to all, unconfirmed | Mohib |
| DOC8 | Faculty: do 2 faculty and the AI agree within one step (Met / Partly / Missing) on 80%+ of items across 10 notes? | Test before launch | Faculty |

- **(16 Nov) OnCall's EPA 1–6 vs the AAMC's numbers.** The radars now number the six competencies EPA 1–6 (Samyak). The AAMC numbers differ (History taking and Physical exam are both its EPA 1; Management and Treatment both its EPA 4), and the debrief's How this feedback was made card cites the AAMC and AFMC. Should the professors confirm the numbering, and should the debrief and patient page radars use it too? Working assumption: OnCall's own 1–6, on Home, Rotations and Progress only.
- **Coached: a speaker inside each part (17 Nov, Samyak: "add it inside each part").** What should it read: the part's notes in full (point, why, next time), or only the points? Removed from the skill head for now.
- ~~**History: link a "never asked" point to its own key points (17 Nov).** Today such a point lights every not-asked bubble. Should the feedback data name which key points (or which area) each point is about, so it lights only that area's bubble? Needs a content field (09).~~ **Answered 17 Nov (Samyak: "Yes, link them"):** each such point names its areas (`areas`, 09); it lights only those areas' bubbles.
- **Where the professor sits on the debrief (18 Nov):** the charge nurse is gone from the debrief and the professor replaces her, but not floating (Samyak). Working assumption: nothing in her place yet; his notes stay where they are. Open: a header presence, a message panel, or something else.
- **Professor walkthrough (18 Nov):** whose voice and which face (art needed; browser voice for now)? Should it start by itself the first time a learner opens a Focused debrief, or only from the button (working assumption: only the button)?
- **The professor's name and image (18 Nov):** he'll have a name, always with the title ("Professor …"); not chosen yet. Working assumption: "Your professor" until then, with the tentative seated photo. When the name is set, the panel and player say "Professor …", and the image should match a named person (real faculty photo, or one consistent portrait made for him).
- **Library content (20 Nov, from the staging export):**
  - **Tags.** No article is tagged by rotation, presentation or skill. Working assumption: a hand-written stand-in for the rotation shelf (`picksFor()` in `data/library.ts`); who tags the 307 articles, and where (Admin field)?
  - **2 Dec:** the 12 specialty articles (eyes, skin, ENT) arrived tagged with a specialty and skills (01 §13). The other 307 still have none. Will the rest of the Library be written the same way, and is ENT meant to become a rotation (3 patients in the 20 Nov audit)?
  - **What belongs in OnCall.** Introduction to Simulation is left out; nursing, midwifery, physiotherapy and interprofessional collections are kept under Other professions. Should those stay, or is the OnCall library for medical learners only?
  - **Broken media.** 31 articles have an image the old site lost, about 940 pictures are stored on the old site's own path, about 1,500 sit on Google-hosted links that can expire, and 374 links go to an old LMS (lms.can-health.org). Who repairs or removes them?
  - **Duplicates.** 13 titles appear twice. One article ("Wound Assessment Quiz") has no category and doesn't show.
  - **Rotation materials in the Library.** They're listed on the shelf but don't open anything. Should each become a library article?
- **Help inside the simulation (25 Nov, 16 §9e).** Q-H1 the professor's pronoun (rules say she, debrief says he) · Q-H2 does medical help lower the score (working assumption: no) · Q-H3 after a miss, show which choice was wrong (working assumption: no, only that it isn't right) · Q-H4 may Help me think in history taking name an area not yet asked about (**decided 25 Nov, Samyak: "Yes, name the area"**; 01 §4) · Q-H5 voice or text only. Working model, not yet agreed: one professor gives both technical and medical help; he can be folded down but not removed (Quiet dropped 25 Nov).
- **Is the professor picked once per learner, or for each debrief? (2026-12-01)** Working assumption: it can change; the welcome says "one of our professors", which fits either.

## Rotation guides for briefings 3–8 (2 Dec, doc 36)
- The professor's body-system notes each teach through one named diagnosis, which gives the answer away in five rotations and doesn't fit the patients in five others. Ask the professor to rewrite 3–8 as the rotation's approach (what to rule out, when to escalate, what to write), and move the worked examples to the debrief or the Library? Working assumption: nothing from doc 36 plays during a visit until this is settled.
- **Dermatology and Ophthalmology fit the Library articles better than the professor's notes (2 Dec).** The professor's Dermatology notes (4–8, Treatment) teach through melanoma and Ophthalmology's through a retinal problem; the rotations' six patients present with sores, itchy bumps, scaly patches, a red swollen leg, a band of pain and rash, genital blisters (Dermatology) and red itchy eyes, something in the eye, dim vision, a diabetic eye check, a painful eye with nausea, blurry vision on waking (Ophthalmology). The new Library articles cover those presentations (rash, painful red skin, blisters; red eye, eye injury, gradual and sudden vision change). **Decided (Samyak, 2 Dec: "Yes, redraft them"):** briefings 3–8 and Treatment for both now come from the articles (docs 37, 39); the professor's parts are archived. Still open: their documentation slides (doc 38) are the professor's melanoma and retina notes.
- **Doc 37 draft (2 Dec; superseded the same day: Samyak asked for everything in, unfiltered, to cut later):** the professor and the doctor to approve the draft slides for 3–8 part by part, and to rule on the two judgement calls ("monitor for arrhythmia" in Cardiology 3; "a hot joint means septic arthritis" in Musculoskeletal). Working assumption: nothing plays until a part is approved and moved into doc 33.
- ~~Where do the 12 documentation notes go?~~ **Answered 3 Dec (Samyak):** a small documentation slide closes each briefing part, the basics' first and then the rotation's (01 §briefings; packs in `oncall/briefing-packs/`). Still open: the doctor to check the drafted documentation basics (doc 38, "The basics") before they are uploaded.
- Hematologic (iron deficiency anaemia) and Lymphatic/immune (anaphylaxis) have no rotation. Pediatrics and Surgery have no notes at all, and Urology still has no history points.

- **Treatment briefing and the page map (2 Dec, doc 40).** Working assumption: Treatment plays on the first visit's Medication page; Inputs and hospital-day Inputs/Medication point to it; Send home Medication stays with Discharge (8); every pointing page gets a link sentence. Samyak to confirm before it goes into the app. Also open: where the documentation notes (doc 38) live, since the chart has no page or briefing.

## Rotation structure: Baseline (3 Dec)
- **Chart gate on Baseline?** **Settled 3 Dec (Samyak): the gate is now a reminder and shows in every phase, Baseline included (01 §7).** Was: working assumption no. Baseline plays like Independent, so only the end-of-visit check; the gate (fill this part of the chart before moving on) is Guided only. If Samyak sees the gate as interface help rather than help with the medicine, it goes back on Baseline (`App.tsx`, one line).
- **Does Baseline count towards best attempt and the certificate?** Working assumption: yes, like any of the six (01 §7 already counted Guided 1). Its first attempt is also "where you started".
- **Free plan:** working assumption Baseline and Guided (the first two patients, as before). The Premium ask now comes after Guided.
- **Guided-only professor notes and briefings** stay on the one Guided patient (patient 2), first attempt, as before; Baseline has none. Confirm nothing should open on Baseline.
- **Supervised tries:** the brief says "the 1-mistake rule, as today": kept as 2 tries per question (one mistake allowed).
