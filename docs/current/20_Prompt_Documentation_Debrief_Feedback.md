---
title: Claude Code prompt: Documentation scoring and the professor's Documentation feedback, from the agreed criteria
date: 2026-11-16
status: Ready to paste into Claude Code in this folder. Source of the criteria: 19_Documentation_and_Learning_Habits_Plan.md §2–3.
---

# Documentation in the debrief: Claude Code prompt

## What changes and why
Documentation is already scored and shown in the current debrief (`data/documentation.ts`, `data/bandNotes.ts`, `components/DebriefD.tsx` DocRecord): What it covers 60 (required elements per chart field) + How it reads 30 (9 PDQI-9 checks) + Accuracy 10. On 13 and 16 Nov Samyak agreed the criteria for **What it covers**: 10 items, 6 points each, Met / Partly / Missing, plus rules for how rationales are judged and how the professor talks about them. This prompt moves the prototype onto those criteria. PDQI-9 and Accuracy stay as built.

## Prompt

```
We're moving Documentation onto the criteria Samyak agreed. Read first, in this order: CLAUDE.md, docs/current/13_Sync_Log.md (open entries), docs/current/19_Documentation_and_Learning_Habits_Plan.md (§2 and §3 are the spec for this task), docs/current/18_Patient_Chart_and_Feedback_Audit.md (what the live chart holds), docs/current/01_Current_Rules.md §10 and §12 (the professor's one feedback format, the Breakdown/professor split), then src/data/documentation.ts, data/bandNotes.ts, data/professor.ts, data/bands.ts and components/DebriefD.tsx.

Say what you'll change and which files and jump states it touches before you start. Work in app-v2/ only.

1. SCORING (data/documentation.ts)
- Keep the score as What it covers 60 + How it reads 30 + Accuracy 10. Leave How it reads (9 PDQI-9 checks) and Accuracy ("written, not done", minus 2 each, floor 0) as they are.
- Rebuild What it covers as the 10 items in 19 §2, in that order, 6 points each, each Met (6) / Partly (3) / Missing (0). Every item lists the chart field(s) it reads from (19 §2 table) and the case-key elements it's judged against.
- Apply the item rules in 19 §2: grade the writing, not the decision; a rationale is Met only if it names a finding from this patient; circular or generic reasons are Missing; empty is Missing ("Not written"); made-up content costs points only in Accuracy; length earns nothing; any format is accepted.
- Item 9 includes a SOAP note for every POD day in the case (outpatient: rationale only). Item 4 reads the Physical exam Summary and the Emergent care Rationale together.
- Donna Williams: re-score her chart and each band version (bandNotes.ts) under the new items, so the four bands still read as clearly different. Adjust the band notes' text only where an item's verdict would otherwise be wrong for that band.
- Keep the types small and readable; if a content field changes, update 09_Content_Model_and_Authoring.md and its changelog in the same task.

2. BREAKDOWN (Documentation tab of the current debrief)
- One closed group per item (10 groups, then How it reads as the last group, as now). Each group: the item's name, its status in words (Met / Partly / Not written), what the learner wrote in its field(s), and the model answer. Facts only: the Breakdown never says "should" (01 §12). The PDQI-9 checks and the Met/Partly rules are never shown as a checklist; How it reads shows its result in words as it does today.
- Keep the existing look, accordions, animation and hover/pin behaviour. Only the grouping and wording change.

3. THE PROFESSOR'S DOCUMENTATION FEEDBACK (data/professor.ts Feedback, per band)
- Same one format as every skill: His read · What you did well (0–2) · What I'd change (0–3) · For your next patient. Numbered points link to the item groups they're about ("Show in breakdown").
- Choose and order points by 19 §3: missing reasons first, then reasons that don't point to a finding, then coverage gaps (items 1–3, 10), then anything written that wasn't done (always mentioned), then How it reads only if nothing above matters more.
- What I'd do is one sentence the learner could have written for Donna, country-neutral. For your next patient is one documentation rule that carries over; a stretch line at high bands.
- Include the "wrong decision, good reasoning" case and the empty-chart case (19 §3) in the band versions where they fit.
- No quoted chart text in his column; never praise or ask for length; never name a country's documentation standard.

4. PRODUCTION SPEC (docs/current/11_Backend_Handoff.md)
Add a 16 Nov entry: how production scores Documentation and writes the professor's feedback from the checks. Include: the inputs (chart text per field, the learner's selections, the case key), the per-item judgement rules from 19 §2, and the output shape: for each item {item id, status: met | partly | missing, points, field ids used, evidence (the learner's words it rests on, for the team's audit, not shown in the professor's column), case-key elements found / missing}, plus PDQI-9 results, accuracy deductions with what was written and why it's not in the record, and the Feedback object with each point's item ids. Note that the AI writes the words only after the checks, from them.

5. DOCS AND LOGS (same task)
- 01_Current_Rules.md §10: replace the Documentation scoring line's "by S/O/A/P" description with the 10 items (one line, pointing to 19 §2). Edit only that line.
- 06_Design_Process_Log.md: what changed and why (Samyak, 13 and 16 Nov).
- 13_Sync_Log.md: an entry for the Admin chat (the Documentation item ids and any field changes).
- Mark the 16 Nov "Documentation criteria" entry in 13_Sync_Log.md Done.

CHECKS
- npx tsc -b in app-v2 passes.
- Open every Documentation jump state and every debrief band for Donna at 1280 and 390: nothing blank, no overflow, each band's score matches its items (sum the points by hand for one band and say so).
- Read the professor's Documentation feedback for each band aloud in your head: it must follow 19 §3's order and never list items.

WHEN DONE
Report: files changed, the 10 item ids, each band's new Documentation score (and the old one), and anything in 19 §2–3 you couldn't apply or think is wrong. Don't change the real simulation's chart behaviour (19 §4); that's for the dev team.
```

## Open items the prompt works around
- DOC1: emergent care merged into item 4 (assumed).
- DOC2: post-op days are in the cases (item 9 assumes yes; the prototype's Donna case has POD1–3).
- DOC3: best attempt counts (assumed).
