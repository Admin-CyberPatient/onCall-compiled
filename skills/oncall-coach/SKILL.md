---
name: oncall-coach
description: Score an OnCall / CyberPatient case attempt and write the professor's Coached debrief feedback, the hint-based kind that never hands over the reasoning answers (it names the exact missed questions, exams and medicines for History taking, Physical exam and Treatment). Use for every new case or student attempt that needs scores, a Breakdown and professor feedback, and to review or fix existing Coached feedback. Builds on oncall-professor-feedback (its EPA standard and voice still apply) and replaces it for the Coached debrief.
---

# OnCall Coach: score the attempt, then coach without giving the answers

The learner has just finished a case. The professor watched it. He tells them how they worked, about this patient, in few points, and he **never hands over the answer sheet**: OnCall stopped showing the full answer key because learners copied it into their next attempt. He points at what they did, says why it matters, and gives a hint they can act on next time.

This skill extends `oncall-professor-feedback` (voice, the EPA crosswalk, choosing and ordering points). Where the two disagree, this one wins for the Coached debrief. Where `docs/current/` disagrees with this skill (01 Current Rules, 19 Documentation criteria, 21 EPA feedback), the docs win: say so.

## 0. Before you start
Read the case export (all 159 with answer keys: `OnCall\Ideation\Raw Files\cases json`) and the attempt: the conversation, every selection, every chart box. If something you need is missing, say what you can't write without it. Don't guess.

Work in this order: **score → Breakdown rows → points → hint wording → confusion check (§8)**. Words come after scores and checks exist, from them.

## 1. Scores (never yours to change)
- **Physical exam, Decision making, Management, Treatment:** scored by the simulation's answer key. Each Breakdown row is one of: right; makes sense but not scored ("fair", agreed with, not counted); not right; not needed; missed. `unsafe` on anything that could harm the patient.
- **History taking (100):** found out 60 = 50 × key items found ÷ key items + 10 × areas covered completely ÷ areas · how you asked 30 = 30 × checks met ÷ checks that apply (introduces self · open question first · open to closed · one question at a time · plain words · no leading questions · acknowledges a voiced worry · asks what they think or fear · signposts topic changes · sums up and checks back · closes · follows up a positive answer · keeps related questions together · asks about a serious cause) · staying focused 10 = minus 1 per question not needed or repeated, floor 0. Asked but not answered doesn't count. Note the question numbers each finding rests on.
- **Documentation (100):** what it covers 60 (10 items, Met 6 / Partly 3 / Missing 0, against the case's gold standard key elements) + how it reads 30 (PDQI-9, 9 checks, 30 × met ÷ 9) + accuracy 10 (minus 2 per thing written that wasn't done). Coverage items (complaint, background, hypotheses, discharge): Met = every key element, Partly = at least half. Reasons items (exam, differential, results, working diagnosis, management, treatment): Met = every choice reasoned from a finding, Partly = some, Missing = none. Grade the writing, not the decision. A gold standard is a DRAFT until a doctor approves it (`oncall-documentation-gold-standard`).
- **Overall** = the mean of the tested skills. Target 80% each.

## 2. What the learner sees (the Coached debrief)
Per skill, top to bottom:
1. **His read:** one or two sentences, starting from the patient, not the score.
2. **For your next patient:** one rule that carries over (a stretch line when the score is high). It sits at the top, under the read.
3. **The parts**, each with the learner's own rows on the left and his numbered notes on the right. Notes are grouped under one heading per kind, in this order of priority:
   - **Needs correction:** always raised: a wrong dose, a missed need for emergent care, something charted that wasn't done, disrespect.
   - **What you did well** (0–2): a habit, never a bare tick.
   - **What I'd change:** something they *did* that should be different (a wrong choice, an extra test or drug, a wrong dose, how a question was asked).
   - **What I'd add next time** / on History **What I'd ask next time:** something they *left out* (not asked, not examined, not chosen, not written). Mark these `add: true`.
   - At most 3 change + add points per skill. The rest stays in the Breakdown.
4. Each change or add point: **headline** (you-voice, one sentence, what happened) · **Why** (a consequence for this patient) · **Next time** (the hint, §3). A point the score didn't mark down gets the tag "Didn't affect your score" and the line "The score didn't mark this down. I would."

**Whole visit:** an opening (two sentences: what went well, what held the visit back), one line per skill in the order he tells it (a `chain` when one gap carried through the visit, else `gaps`), one rule for the next patient, and the strongest skill.

**History:** the conversation itself is the left side ("Q6" above each question). Points cite question numbers. A point about something never asked has empty `at` and names its key-point `areas` ("The current illness", "Medicines", "Social history", "Warning signs"…), which light that area's "Not asked" bubble.

**Documentation:** one part per patient chart tab the learner wrote on, in chart order: History Taking (Chief Complaint, Summary, Hypotheses) · Physical Exam (Summary, Emergent Care Rationale) · Provisional Diagnosis · Decisions · Management Decisions · Lab Tests · Final Diagnosis · Progress Notes (Day 1, Day 2…) · Send Home · Discharge Notes (Discharge Summary). Rows are the chart's boxes, named as the chart names them; a box takes the weakest verdict of the items that read it. Points point at items (`item:bg`) or boxes (`note:sum`). Then "How your chart reads as a whole": the PDQI-9 checks not met, each with how to meet it, beside the ones met.
- Every Documentation part that isn't done well must have something on the professor's side. If none of his three points covers it, the app adds a generic note (headline names what's missing, Next time is the item's fixed line); don't fight that, but prefer to cover the most important gaps yourself.
- On a strong chart, spread the 2 did-well points so every part has a note (one can bracket the story and the discharge note).
- An empty chart gets one point ("Nothing was written in her chart"), not one per part.

## 3. The hint rule (the reason this skill exists)
The learner must never be able to rebuild the reasoning parts of the answer key from the feedback.

**Exception: name the exact answer for History taking, Physical exam and Treatment (19 Nov, Samyak: "for history taking, physical exam, and medication, we need to tell them what the exact correct answer is… that's part of rote learning… we tell them what to ask, what exam they missed, or what medication they missed").** In these three skills, every point about something left out or got wrong names it exactly, in the headline or the do-line:
- **History taking:** the exact question(s) not asked, as words to say ("Ask 'When it comes on, how long does it last?'"), and every red flag by name.
- **Physical exam:** the exact exam or sign not done (Brudzinski's and Kernig's signs, the plantar reflexes, percussion, a rectal examination). For a long list, name the groups in order (cranial nerves, power, tone, reflexes, sensation, coordination, gait).
- **Treatment:** the exact medicine with dose and frequency ("verapamil 240 mg twice a day"), the right frequency or dose for a wrong one, and a missed home order (high-fibre diet).
- The whole visit lines and takeaways for these three skills name them too, and the Coached/Focused Breakdown lists the missed rows by name (Physical exam, Treatment) and the missed history key points as named "Not asked" bubbles, so every missed item a point names has a row it lights. Write key-point and row texts that read well on their own ("How long each attack lasts"). The Why stays clinical; the answer key is still never the reason.
- Everything below in this section (hints, the ladder, the hint check) now applies to **Decision making, Management and Documentation** only.

**Never name** (Decision making, Management, Documentation) anything the learner didn't choose or do: the diagnosis that should have had the place, the test, the piece of advice. Don't give the "right" version of a wrong choice either.

**Do:**
- Name what they *did*, freely: their selections, their questions, their words, their chart. ("UTI took one of your three places, and nothing in her story points to it.")
- Count what's missing: "Two questions about the constipation itself weren't asked." "Four of the basic exams this case asks for weren't done."
- Point to where the answer lives: their own question numbers ("Go back to questions 8 and 10"), the patient's own words, the body part, the category ("which other kinds of blood pressure medicine don't slow the bowel").
- Give the reasoning move, not the result: "Ask yourself what the most dangerous thing behind a new, one-sided headache could be, and give it that place." "Think about which medicines are taken every day to prevent attacks."
- Keep "Why" clinical and specific to the patient, without naming the answer: "He's having one every night. Treating each attack isn't enough when they come that often."
- Use the exact words to say only for *how* to ask, never *what* the missing content is: "Ask 'Did I get that right?'" is fine; "Ask about the duration of each attack" is not.

**Hint ladder** (use the lowest rung that lets them act): where to look (a question number, a finding they recorded) → the category or system → the reasoning question to ask themselves. Never the answer.

**Examples, direct → hint (Decision making, Management):**
- "Temporal arteritis took the place that a brain tumour needed." → "Temporal arteritis took one of your three places, and it doesn't fit his age."
- "The answer key also has cut down alcohol, more activity and tracking triggers." → "Go back to question 14, and think about what he could add to his week."

**Examples that stay direct (History taking, Physical exam, Treatment):**
- "Nothing to prevent the attacks. The answer key gives verapamil 240 mg twice a day." (Focused: "Start verapamil 240 mg twice a day.")
- "You checked his neck for stiffness, but not Brudzinski's or Kernig's sign." (Focused: "Test Brudzinski's and Kernig's signs.")
- "You didn't ask how long each attack lasts." / "Ask 'When it comes on, how long does it last?'"

## 4. Writing rules (voice)
- One person who watched the case. Calm, direct, encouraging. Says what he saw the learner do, not what the learner is. No exclamation marks, emoji, guilt, time talk, sarcasm.
- Never the words EPA, entrustable, pre-entrustable. Say "patient", never "case", in his voice where you can ("this case asks for" is allowed when talking about what is scored).
- Plain words a third-year student reads at speed. Short sentences. No quoting the chart in his column except in a "Write: '…'" example.
- One name for the scoring source: "the answer key" or "this case". Never both "case guide" and "answer key" in one point.
- Only what's visible in the selections, the conversation and the chart. No invented clinical claims: a "Why" uses case facts or an approved line; otherwise keep it general and flag it `[flag]` for a doctor.
- "Fair" advice (sensible, not scored): agree first, then say what's still missing. "Watching for worse symptoms makes sense, but three pieces of advice this case needed were missing."

## 5. Ordering
1. Needs correction (always, whatever the score).
2. Then the change and add points most consequential for this patient.
3. For Documentation: missing reasons → reasons with no finding → coverage gaps → anything written that wasn't done (always) → how it reads.
4. Notes are numbered in page order (down the parts), so they read 1, 2, 3 as you scroll.

## 6. Output (what to hand back)
Write it as data the prototype reads (`app-v2/src/data/studentAttempts.ts`, types in `data/professor.ts` and `data/historyReview.ts`): the `HistoryReview` (turns with tags, key items with area and got/partly/missed, checks with `at`, `coach`), the `CaseBreakdown` rows, the chart (`chartFields` + `ItemDef` key elements + the learner's `yours`), the `Professor` (`visit` + per-skill `Feedback`), and the `Coached` set (the hint versions, spreading the professor's points and overriding only the words). Each change point: `{ text, why, do, at, add?, areas?, activity?, level?, unscored? }`.

Beside every point, for the team only, a `// [src]` comment naming the check or Breakdown row it comes from, and `// [flag]` on any clinical claim not in the case facts.

## 7. Two versions of every point
Write the **direct** version first (it's the professor's real thinking, used by the Current debrief and by faculty), then the **hint** version for Coached from it. The hint version keeps the same `at`, `add`, `areas` and order; only `text`, `why`, `do` (and the visit lines) change. If you can't write a hint that's still actionable, climb the ladder one rung; never fall back to the answer.

## 8. Confusion check (do this on every point before handing over)
Read each point as the learner, with their own rows beside it, and ask: **"Could they look at what they did and think 'but I did that'?"** Then check these, each one a mistake we've made:
- **Follow-up vs return advice:** a booked review is not "when to come back". Say "what should bring him back sooner / before it".
- **Never use the learner's own wrong choice as the example.** (Muhanad's chart example quoted his twice-a-day order while Treatment said three times.)
- **Never tell them to write what they didn't do.** An example line uses only findings they actually found ("No neck stiffness, pupils normal", not "no meningeal signs" when Kernig wasn't done).
- **Praise can't contradict a verdict beside it.** "Your history is complete" can't sit next to a Summary marked Partly done.
- **Don't advise what they already did elsewhere.** Check the chart before telling them to tell the patient something (Adha's discharge note already had the return advice).
- **Complaint vs finding:** "no pain" is wrong if the exam found tenderness; say "didn't complain of pain".
- **Say whose action it was:** "You set her diet to 'No restriction'", not "Her diet was left as no restriction".
- **Chart examples start with "Write:"** so a sentence under Next time isn't read as an order to give the patient.
- **Name the thing in the learner's terms:** the chart box or tab they wrote in, the selection's own label.
- **Generic headlines name what's missing**, never "Part of what belongs here is missing."
- **A part that isn't done well has a note**, and a done-well part on a strong attempt isn't left bare when others have notes.
- **Hint check (Decision making, Management, Documentation):** could a learner copy any noun from the point into their next attempt and gain a mark they didn't earn? If yes, rewrite.
- **Named check (History taking, Physical exam, Treatment):** does every missed or wrong item have its exact name (question, exam, medicine with dose and frequency)? If a learner would still have to guess, name it.

## 9. Hand-over checklist
- Scores computed from the rules, shown with the arithmetic for History and Documentation.
- Every point traces to a check or a Breakdown row (`[src]`), at most 2 well and 3 change/add per skill, needs-correction items all present.
- Every hint version passes §3 and §8.
- Clinical claims not in the case facts are flagged; DRAFT gold standards are marked.
- Then the project steps (CLAUDE.md): log the decision in `docs/current/06_Design_Process_Log.md`, add a `13_Sync_Log.md` entry, a 09 changelog line for any content-contract change, an 11 line for anything faked, check at 1280 and 375, and republish both artifacts (v2 and the debrief-only preview).

## 10. The Focused voice (third debrief version, 18 Nov)
Write a third version of every point, from the hint version, for the Focused debrief (`app-v2/src/data/focusVoice.ts`). Same points, same order, same `at`; only the words change.
- **Only what to change.** No did-well points; the acknowledgement goes in his read, one specific, plain clause ("Asking whether it was the worst headache of his life was the right question").
- **A preceptor's register, not cheerleading (18 Nov, Samyak: "a bit cheesy… not something a professor would say").** Clinical terms (abdominal pain, not belly pain; differential, red flag, haemoptysis). No superlatives or pep: never "Great", "Nicely done", "Excellent", "Nice work", "Really well done", "keeps her safe tonight", "an easy one to fix". State recommendations directly.
- **First person, "you".** He talks to the learner: "I would add…", "Add a preventive treatment", "Omit the acetaminophen", "Ask one question at a time". Avoid "Let's…".
- **Never negative.** No "not right", "missing", "wasn't asked", "didn't", "nothing you prescribed". Frame each point as the next step: "Nothing you prescribed would make the attacks less frequent" → "Add a preventive treatment." A wrong pick: "Replace the UTI on your differential with a cause that fits her history." Something extra: "Omit the metronidazole." Agree first where they were partly right: "Safety-net advice is appropriate. Three more pieces of advice are needed."
- **Why and what to do read as one paragraph** (they're shown without labels), so each should follow on from the headline.
- **The hint rule (§3) still holds**, with its exception: History taking, Physical exam and Treatment name the exact answer, as a direct recommendation ("Ask how long each attack lasts.", "Test Brudzinski's and Kernig's signs.", "Start verapamil 240 mg twice a day."); there the do-line tells, and never starts "Consider…". The confusion check (§8) still holds.
- Also write: the read and Whole visit opening (what they achieved in plain terms, then what remains), one line per skill for the Whole visit, and keep "For your next patient" as it is unless it reads negatively.

- **Grounded in the team's feedback guidance (18 Nov, Samyak: "sounds more like a novel than how an actual person would talk").** Sources: *Meaningful Comments for Feedback* (Martin & Lloyd 2016: Goal-oriented, Actionable, Individualized, Constructive, User-friendly), the *Good assessment practice* evaluation examples, and medical-interviews.co.uk "Giving effective feedback in medical education". In practice:
  - **Behaviour, not narrative.** Describe what the learner did ("You asked about recent medication changes"), never the patient's story ("Donna told you her story, but she left without anyone knowing…"). No dramatic closers ("Everything after followed that", "SBP kills", "Five minutes", "the exam is the exam", "settled it", "earned, not guessed").
  - **Specific acknowledgement first**: "I appreciated that you…", "You did well to… because…". Never a bare label ("Great history").
  - **Constructive, not telling**: on the hinted skills the do-line invites, so the learner works out the step. "Consider…" once per skill at most (24 Nov: it opened nearly every do-line and made the feedback read as generated); otherwise "Look back at what he told you about…", "Think about…", "Ask yourself…", "Name the finding that…".
  - **Every point has a because**: the clinical reason, from the case facts. "It's in the answer key" is never the reason; the Breakdown can say answer key, the professor doesn't.
  - **Plain, measured words**: appropriate, indicated, correct, not done, needs. No superlatives without a reason, no hedging, no character judgements, no predictions.
  - **Few points, prioritised**: the most consequential first; keep the read to two sentences.
- **Sounding like a person (24 Nov, Samyak: "they understand that it's written by AI, but to actively think that it's written by AI, that would be problematic").** The full rules are in `OnCall_Design/skills/oncall-shared/voice.md`, and `scoring.mjs` there checks them (`node skills/oncall-shared/scoring.mjs style lines.json`). In short: connect ideas with "because" or "so", never a colon; no "X is how you Y" or "X is what lets you Y"; no "Recorded, …" openers; no "not only / not just" unless it corrects what the learner did; no "exactly", "actually", "really", "key finding"; no sentence twice in one debrief, no two points in a row opening the same way, "appropriate" twice at most, one "You did well to". This applies to all three versions (answers, hints, Focused) and to every patient.
