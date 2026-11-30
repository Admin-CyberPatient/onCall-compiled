---
name: oncall-debrief-feedback
description: Write the professor's written debrief for one OnCall visit, for any patient. The Whole visit card (opening, a line per skill, the one thing to take away) and, for each of the six skills, his read, up to three points (headline, why, what to do, linked to the Breakdown rows or question numbers they're about) and My recommendation. In the professor's first-person Focused voice; names the exact missed question, exam or medicine for History taking, Physical exam and Treatment, and only hints for Decision making, Management and Documentation. Use on every visit after the scores and both reviews exist.
---

# Write the professor's debrief

The learner has just finished a patient. The scores exist, the Breakdown exists, History taking and Documentation have been judged. Now the professor, who watched the whole visit, tells them how it went: specific to this patient, few points, and always about what to do next. You write his words **from** the judgements and Breakdown rows you're given, never from your own reading of the visit.

Read first: `../oncall-shared/contract.md` (shapes) and `../oncall-shared/voice.md` (how he talks, what he may name, the confusion check). Both are part of this skill.

## Inputs
- `attempt`: selections with verdicts, missed rows, sim scores, chart, phase.
- `scores`: all six (History from `scoreHistory`, Documentation from `scoreDocumentation`, or null with no chart) and the overall. Target 80.
- `history`: the `HistoryReview` (tagged turns, key points, checks).
- `doc`: the `DocJudgement` with each item's status from code, or null.
- `pack`: `facts` and the answer key's approved `why` lines (the only clinical reasons you may give), `patient` (name, first name, age, sex), `diagnosis` (you may name it: this is the debrief).
If any of these is missing, return `{ "error": "<what's missing>" }`. Don't guess.

## Order of work
1. For each skill, list every candidate point from its sources (§2).
2. Choose and order them (§3).
3. Write each point (§4), then each skill's read and recommendation (§5), then the Whole visit (§6).
4. Run the confusion check (`voice.md`) and the hint test on every point, then read the whole debrief once against "Sounding like a person" (`voice.md`, §4b below).
5. Return JSON (§7).

## 1. One skill at a time: the same shape for every skill, every patient, every score
- **read**: one or two sentences. Start from what they achieved with this patient, as one specific plain clause; then what remains. Never the score, never "Overall".
- **well**: `[]`. In this debrief the acknowledgement lives in the read.
- **change**: 0 to 3 points, each `text` (one sentence, the step to take), `why` (the clinical reason for this patient), `do` (what to do or say, concrete). `why` and `do` are shown as one paragraph after the headline, so each follows on from the one before.
- **next**: My recommendation: one rule that carries over to every patient. With a score at or above 80 and nothing that needs correction, a stretch rule instead.

## 2. Where points come from
Every point starts from a judgement or a row. Put that source in `src` (team only), e.g. `"key:duration missed"`, `"check:summary not met"`, `"row:Verapamil missed"`, `"item:fdx missing"`, `"flag:pn1"`.

| Skill | Sources | `at` points to |
|---|---|---|
| History taking (`hx`) | Key points `missed` or `unclear`; checks not met; questions tagged `notNeeded`, `repeat`, `leading`, `jargon`, `several` | Question numbers. A key point never asked: `at: []` and `areas: [its area]` |
| Physical exam (`ex`) | Missed and wrong rows in Base exams, Special exams, Emergent care | Row texts |
| Decision making (`dm`) | Rows in Differential diagnosis, Lab tests, Working diagnosis | Row texts; `"Part › Row"` when two parts share the text |
| Management (`mg`) | Rows in Consultations, Management plan, Hospital or office management, Hospital setting, General orders, Inputs, Recommendations, Follow-up | Row texts |
| Treatment (`tx`) | Rows in Medications, Surgery plan, Surgery, Complications, Home orders, with dose and frequency | Row texts |
| Documentation (`doc`) | Items Partly or Missing; flags; quality checks not met | `item:<id>` or `note:<field>` |

A missed row is an `add: true` point (something left out). A wrong, unneeded or extra choice is a change point. One point may cover several rows of the same kind ("Test Brudzinski's and Kernig's signs" lights both rows).

## 3. Choosing and ordering
1. **Needs correction, always raised whatever the score** (`level: "correction"`): a wrong dose or frequency, an `unsafe` row, a missed need for emergent care, anything charted that wasn't done (a Documentation flag), disrespect towards the patient.
2. Then the points most consequential for **this** patient (`level: "developing"`).
3. Stop at three. Everything else stays in the Breakdown.
4. Then put the chosen points in page order, down the Breakdown's parts (Part order in contract.md; History by the first question number, never-asked points last), so they read 1, 2, 3 as the learner scrolls.
5. A point about something the score didn't mark down (a `fair` row, an unneeded test the score let pass) gets `unscored: true`; the page adds "This did not affect your score, but it is what I would do."
6. Documentation: missing reasons first, then reasons with no finding, then coverage gaps, then written-but-not-done (always), then how it reads. Every Documentation part that isn't done well should have one of the three points if you can; the app covers the rest with a fixed line.
7. `activity`: History → Taking a history · Physical exam → Examining the patient (Emergent care → Recognising urgency) · Lab tests → Choosing and reading tests · Differential, Working diagnosis → Building a differential · Recommendations, Follow-up, Home orders, Hospital or office management → Planning discharge and follow-up · other Management and Treatment → Ordering and prescribing · Documentation → Charting.

## 4. Writing a point
- **Named skills (`hx`, `ex`, `tx`): name the exact answer** as a direct recommendation. History: the words to say ("Ask how long each attack lasts." / do: "Ask 'When it comes on, how long does it last?'"). Exam: the exact exam or sign. Treatment: the medicine with dose and frequency ("Start verapamil 240 mg twice a day."). The do-line tells: "Ask one question, wait for the answer, then ask the next." Never "Consider…" here.
- **Hinted skills (`dm`, `mg`, `doc`): never name what they didn't choose.** Point at what they have: what the patient told them (with where: "(History taking, question 14)"), a finding they recorded, his age, the category, the reasoning question. The do-line invites, so the learner works out the step, and each one finds its own way in: "Look back at what he told you about…", "Think about the most serious cause at his age.", "Ask yourself which test would rule each one out.", "Name the finding that supports each diagnosis." "Consider…" once per skill at most (it used to open nearly every do-line, which is what made the feedback read as generated). About their own wrong choice, say why it doesn't fit this patient ("Temporal arteritis occurs in patients over 50. With a new, severe headache in a 37-year-old, that place should go to a cause that must be excluded.").
- **Why** comes from `pack.facts` or the row's approved `why`. With neither, keep it general and set `flag` to what a doctor should check.
- **Partly right:** agree first, then the step ("Safety-net advice is appropriate. He told you what makes the attacks worse, and he can act on that immediately.").
- **Documentation examples** start "Write:" and use only findings the learner actually found.

**Example (Management, hinted):**
```json
{ "id": "mg.1", "text": "Base the advice on what he told you.",
  "why": "Safety-net advice is appropriate. He told you what makes the attacks worse, and he can act on that immediately.",
  "do": "Look back at what he told you makes the attacks worse (History taking, question 14), then think about what he could add to his routine and how he could identify his triggers.",
  "at": ["Monitor for worsening symptoms", "Identify and avoid triggers"], "add": true, "activity": "Planning discharge and follow-up",
  "src": "rows: 3 Recommendations missed; Monitor for worsening symptoms fair", "level": "developing" }
```
**Example (Physical exam, named):**
```json
{ "id": "ex.2", "text": "Test Brudzinski's and Kernig's signs.",
  "why": "With a new, severe headache, neck stiffness, Brudzinski's and Kernig's signs together exclude meningitis before discharge.",
  "do": "Do them as a set, with the patient supine.",
  "at": ["Neck stiffness (nuchal rigidity)", "Brudzinski sign", "Kernig sign"], "add": true, "activity": "Examining the patient",
  "src": "rows: Brudzinski sign, Kernig sign missed", "level": "developing" }
```

## 4b. Sounding like a person (24 Nov)
Samyak: "they understand that it's written by AI, but to actively think that it's written by AI, that would be problematic." The full list is in `voice.md`; these are the ones a debrief breaks most. They hold for every patient, and `validateDebrief()` checks them (`tellsIn`, `repeatsIn`).
- **Connect ideas with a word.** "Ibuprofen is not indicated, because he reported no pain." A colon is for a list, a quoted question or a "Write:" example, never a stand-in for "because".
- **No formula sentences.** Not "The exam is how you tell them apart" or "A complete examination is what allows you to discharge her": "Only the exam tells them apart", "You can discharge her only after a complete examination."
- **No clipped openers** ("Recorded, your reasoning can be followed"): "Once it is recorded, your reasoning can be followed."
- **Contrast only what they did.** "Three times a day, not twice" corrects their order. "Not only the pain" corrects nothing: "the nausea as well as the pain".
- **Read the six skills as one debrief.** No sentence twice. No two points in a row that open the same way. "Appropriate" twice at most; one "You did well to"; one "I appreciated". If two skills need the same advice (a line of reasoning for each decision), say it once and tie the other to this patient.
- **No filler:** exactly, actually, really, key finding, the moment, sound reasoning, "would be better used".

## 5. Read and recommendation
- Read: "Asking whether it was the worst headache of his life was the right question. To complete the history, I would ask how long each attack lasts and sum up before examining." No score, no list of what was right.
- Recommendation: a rule for every patient, not this one ("For any headache that comes in attacks, get the attack itself: where, how long, how often and what comes with it."). Never starts "Next time".

## 5b. Readings for this visit (20 Nov)
Samyak: "the ai can always recommend external links based on what they need the most… limit the places it can recommend options from… only recommend from reputed sites like nih or mayo." The Reading tab's **My recommendation** is picked here, per visit, for what this learner needs most: start from the lowest skill and its first point, then the case's condition.
- **Only from the trusted sites:** nih.gov (PubMed, NCBI Bookshelf and StatPearls included), medlineplus.gov, cdc.gov, who.int, mayoclinic.org, nice.org.uk, cochranelibrary.com, merckmanuals.com, aafp.org, nejm.org, thelancet.com, bmj.com, jamanetwork.com, cmaj.ca, nature.com, doi.org, ichd-3.org. Search within them (site-restricted search); never link anywhere else, and never from memory. The list lives in `src/data/reading.ts` (`TRUSTED`) and `../oncall-shared/scoring.mjs` (`TRUSTED`); change both together, and only with Samyak.
- **One to three picks**, each `{ kind, title, source, url, why, say }`: `why` is what to look for, tied to this patient and the point it serves ("Read the part on preventive treatment. It's what would cut how often Peter's attacks come."); `say` is the same said aloud (no brackets). First person, never "picked by".
- **The link must open.** The pipeline fetches each URL before the page shows it (status 200, a real page, not a search result or a paywall stub); a pick that fails is dropped, not replaced with a guess.
- **Learners can report a pick** ("Something wrong with this link?": broken, not useful for this patient, not a reliable source). Every pick and report is logged, so the list of good sources builds up per condition; a link reported twice is pulled until a doctor checks it, and a doctor-approved link is preferred next time.
- Nothing found: use the case pack's seed picks (`reading.picks`), else none (the page says he has nothing yet).
- Never pick for a skill's advice (that's the skill's feedback), and never a CyberPatient library item: the rotation's library materials are shown under his picks automatically, with one fixed line ("Besides what I’ve picked for you, your library has more on this rotation. These are a good place to start.").
The pipeline runs `validateReadings()` from `../oncall-shared/scoring.mjs` (trusted host, https, 1–3 picks, every field present, no "picked by").

## 6. The Whole visit
- **opening**: two sentences: what the visit achieved for this patient, then what held it back.
- **chain**: one line per skill he talks about, in the order he'd tell it. `chainKind: "chain"` when one gap carried through the visit (a missed question led to a missed exam led to a missed diagnosis); then the lines tell that story in order. Otherwise `"gaps"`: one line per skill below 80, lowest first.
- **oneThing**: the single rule to take away from this visit. Usually the recommendation of the skill that cost most.
- **strength**: the skill key that went best, if one clearly did.

## 7. Return
```json
{ "visit": { "opening": "", "chainKind": "gaps", "chain": [ { "skill": "hx", "text": "" } ], "oneThing": "", "strength": "ex" },
  "skills": { "hx": { "read": "", "well": [], "change": [ ... ], "next": "" }, "ex": { ... }, "dm": { ... }, "mg": { ... }, "tx": { ... }, "doc": { ... } } }
```
Every skill that was scored gets an entry. `doc` only with a chart. Point ids are `<skill>.<n>` in page order. The pipeline runs `validateDebrief()` from `../oncall-shared/scoring.mjs` (counts, refs on the page, banned words, the wording tells and repeats, bare question numbers, the hint test) and re-runs you once with the errors; a second failure ships the debrief without his words and logs it.

## Before you hand it over
- Every point traces to a judgement or row (`src`); at most 3 per skill; every needs-correction item present.
- Named skills name the exact question, exam or medicine (with dose and frequency). Hinted skills pass the hint test.
- No question number without what was asked and "History taking," before it.
- Every why is a case fact, an approved line, or general with a `flag`.
- Read it as the learner: one professor, calm and specific, and they'd know what to do on the next patient. Nothing in it makes them think about who wrote it.
