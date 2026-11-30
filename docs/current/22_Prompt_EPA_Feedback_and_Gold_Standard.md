---
title: Claude Code prompt: the professor's feedback on the EPA standard, History taking checks, the Documentation gold standard, and the sources note
date: 2026-11-16
status: Ready to paste into Claude Code after 20_Prompt_Documentation_Debrief_Feedback.md has been run. Spec: 21_EPA_Feedback_and_AI_Scoring_Criteria.md.
---

# EPA feedback and gold standard: Claude Code prompt

## Before pasting
1. Copy `21_EPA_Feedback_and_AI_Scoring_Criteria.md` into `docs/current/` in the repo.
2. Put the two source PDFs in `reference/epa/` as `AAMC_Core_EPAs_Toolkit_Abridged_2017.pdf` and `AFMC_EPAs_2016.pdf`. Claude Code doesn't need to read them to do the task (21 carries what it needs); they are there so the team can check the wording.
3. Run prompt 20 first. This prompt builds on its Documentation items.
4. **No skills for now (Samyak, 16 Nov).** The two Claude skills (`oncall-documentation-gold-standard`, `oncall-professor-feedback`) are not reviewed yet and are not to be used. Claude Code works from 21 only. `23_Gold_Standard_Donna_Williams_DRAFT.md` was produced by the unreviewed skill: it is an unapproved draft with gaps, for reference only.

## Prompt

```
We're putting the professor's feedback onto a published standard: the AAMC and AFMC Entrustable Professional Activities (EPAs). Scores from the simulation do not change. Read first, in this order: CLAUDE.md, docs/current/13_Sync_Log.md (open entries), docs/current/21_EPA_Feedback_and_AI_Scoring_Criteria.md (the spec for this task; every section number below refers to it), docs/current/19_Documentation_and_Learning_Habits_Plan.md §2–3, docs/current/01_Current_Rules.md §4, §10 and §12, then src/data/professor.ts, data/documentation.ts, data/bandNotes.ts, data/bands.ts, the History taking scoring and checks data, and components/DebriefD.tsx. The source PDFs are in reference/epa/ if you need to check a behaviour's wording.

Say what you'll change and which files and jump states it touches before you start. Work in app-v2/ only. Do not change how Physical examination, Decision making, Management or Treatment are scored. Do not use any oncall-* skill, even if one is available: they are not approved yet. Work from 21 directly. docs/current/23_Gold_Standard_Donna_Williams_DRAFT.md is an unapproved draft with gaps; you may read it for the case facts, but write Donna's gold standard for the prototype yourself from 21 §6–7 and the prototype's own case data, and mark it as a draft awaiting a doctor's approval.

1. THE PROFESSOR'S FEEDBACK, EVERY SKILL (data/professor.ts, per band)
- Keep the one format: His read · What you did well (0–2) · What I'd change (0–3) · For your next patient.
- Rewrite each skill's feedback for Donna Williams to follow 21 §3 (rules 1–9) and the crosswalk in 21 §4. Each point: an activity label in plain words (21 §3 rule 3), what he saw, "Show in breakdown" linking its rows, Why it matters (a consequence for this patient), What I'd do.
- Add the tag "Didn't affect your score" to any point about something the score didn't mark down, with the line "The score didn't mark this down. I would." Include at least one such point in a high band (an unneeded medication or test) so the case is visible.
- His read ends with the trust line (21 §3 rule 6), one of the three wordings, chosen by: any needs-correction point → "with you"; two or more developing points → "I'd check your [thing]"; otherwise → "only the key points". Put it behind one flag (SHOW_TRUST_LINE) so it can be switched off.
- Order: needs correction first (21 §4), then developing, most consequential first. Never the words entrustable or pre-entrustable. He never looks or sounds upset.
- Clinical "why" for system-scored skills: use only what the case data already says. Where the data gives no reason, keep Why it matters general (extra drugs, extra tests) rather than inventing a clinical claim. List every such point in your report.

2. HISTORY TAKING (the checks data and its feedback)
- Keep 60 / 30 / 10 and the What you found out formula as built.
- Reconcile the built "How you asked" checks with the 14 in 21 §5: keep what matches, add checks 12–14, and tell me which built checks have no match instead of deleting them. Each check carries its EPA 1 function (1, 2 or 3) and its instrument. Formula: 30 × met ÷ applicable; a check that can't apply leaves the count.
- Re-score Donna's bands and confirm the four bands still read as clearly different.
- The professor's History feedback names the function in plain words when it helps ("how you asked", "how your questions followed your thinking"), never the function number.

3. DOCUMENTATION (data/documentation.ts, after prompt 20)
- Add key elements to each of the 10 items (21 §6): 2 to 5 per item, each a short fact or claim, each with the chart field it belongs to.
- Decide Met / Partly / Missing by the rules in 21 §6 (coverage items by key elements present; reason items by a finding named for every choice).
- Write Donna's gold standard (21 §7): one text per chart field, following the draft rules in 21 §7 step 2. Use it as the Breakdown's model answer for every item, replacing any separate model-answer text.
- Add a small script or test (app-v2, run with the existing tooling) that does the two checks in 21 §7: the gold standard scored against the answer key's selections = 100; removing any one key element drops that item to Partly. Report the result.

4. HOW THIS FEEDBACK WAS MADE (right column of the debrief)
- Replace the note's text with the paragraph in 21 §8, word for word. It appears on every debrief. No logos. If the note has a "more" state, the full document titles and years go there.

5. PRODUCTION SPEC (docs/current/11_Backend_Handoff.md)
Add a 16 Nov entry:
- The gold standard pipeline (21 §7): inputs, the draft rules, the two tests, doctor approval through Draft → In review → Published, re-test on any edit. Stored per case: text per chart field, key elements per item, approval record.
- The feedback object: each point carries {skill, activity label, EPA ids (AAMC and AFMC), level: needs correction | developing | expected, source check or answer-key row ids, affectedScore: boolean}. The AI writes words only after the checks, from them.
- The History checks with their EPA 1 function.
- Open: per-case "why" lines approved alongside the gold standard (21 §9, E1).

6. DOCS AND LOGS (same task)
- 01_Current_Rules.md §10: change "Never 'EPA' in the product" to say the one exception is the How this feedback was made note (21 §8). §12: add one line pointing to 21 §3 for how the professor's feedback is chosen and worded. Edit only those lines.
- 19: add a line under §2 that 21 §6 defines Met / Partly / Missing by key elements.
- 06_Design_Process_Log.md: what changed and why (Samyak, 16 Nov).
- 13_Sync_Log.md: an entry for the Admin chat (gold standard fields, key elements, the feedback object).
- 09_Content_Model_and_Authoring.md and its changelog if a content field changed.

CHECKS
- npx tsc -b in app-v2 passes.
- Open every debrief band for Donna at 1280 and 390: nothing blank, no overflow, every "Show in breakdown" opens the right rows, the tag and the sources note show.
- Read each band's feedback as the learner: it should sound like one person who watched the case, never a list of checks.

WHEN DONE
Report: files changed; History checks kept, added and unmatched; each band's History and Documentation scores before and after; the gold standard test results; every point where Why it matters stayed general for lack of case data; anything in 21 you couldn't apply or think is wrong.
```

## Open items the prompt works around
- E1: no doctor-approved "why" lines yet, so the prompt forbids invented clinical reasons.
- E2: the trust line sits behind a flag.
- E5: activity names in plain words (assumed).
