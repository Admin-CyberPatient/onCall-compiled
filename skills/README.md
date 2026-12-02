# OnCall debrief skills

Five skills that turn any patient visit into a debrief: the two AI-scored skills, the professor's written feedback and what he says on the call. They work for every CyberPatient case, the 159 we have and every one we add, because everything patient-specific comes from a **case pack** made once per patient and approved by a doctor. Nothing in these skills names a patient.

For the dev team: each skill is a prompt plus rules. Run them with structured (JSON) output at temperature 0, then run the checks in `oncall-shared/scoring.mjs` on what comes back. Numbers are never the AI's: it makes narrow yes/no judgements with evidence, and the code adds them up.

## The pipeline

```
ONCE PER PATIENT (authoring, a doctor approves)          EVERY VISIT (on the spot, after the learner finishes)
──────────────────────────────────────────────          ──────────────────────────────────────────────────────
case export (+ question texts, diagnosis names)          the attempt: conversation, selections, chart
        │                                                        │
  1. oncall-case-pack ──► case pack (Draft → Published) ─────────┤
                                                                 ├─► 2. oncall-score-history ───────┐
                                                                 ├─► 3. oncall-score-documentation ─┤  (run in parallel)
                                                                 │                                   │
   code, not AI: Breakdown rows from the answer key;             │                                   ▼
   Physical exam, Decision making, Management and     ───────────┴──────────► 4. oncall-debrief-feedback
   Treatment scores from the simulation; overall                                      │
                                                                                      ▼
                                                                         5. oncall-walkthrough-script ──► TTS
```

| # | Skill | When | Reads | Writes |
|---|---|---|---|---|
| 1 | `oncall-case-pack` | Once per patient, before it goes live; again after any case edit | The case export | History key, answer key with approved "why" lines, case facts, Documentation gold standard + key elements, readings |
| 2 | `oncall-score-history` | Every visit | Conversation + case pack | Every question tagged, key points found/unclear/missed, 15 communication checks, takeaway. Score from `scoreHistory()` |
| 3 | `oncall-score-documentation` | Every visit with a chart | Chart + what the learner did + case pack | 10 items Met/Partly/Missing with evidence, things written that weren't done, PDQI-9. Score from `scoreDocumentation()` |
| 4 | `oncall-debrief-feedback` | Every visit | Scores, Breakdown, the two reviews, case pack | The professor's written debrief: Whole visit, six skills, My recommendation |
| 5 | `oncall-walkthrough-script` | Every visit (when the call is offered) | The written debrief | One spoken line per walkthrough step, ready for TTS |

Shared by all five: `oncall-shared/` (the data contract, the professor's voice, the calculators and checks).

## Why five, not four
Samyak's four (score History, score Documentation, write the feedback, write the script) are the per-visit skills. The fifth, the case pack, is what makes them work for any patient: the case export has no question wording, no plain-words history key, no reasons why a choice is wrong for this patient and no Documentation gold standard. Without it the per-visit skills would have to invent those on the spot, differently each time, and with clinical claims no doctor has checked.

## Consistency, in short
- The same case pack for every learner who sees that patient.
- Narrow judgements (one key point, one check, one key element at a time), each citing the question numbers or chart text it rests on.
- Fixed formulas in code (`scoring.mjs`), the same as the prototype's `scoreHistory` and `chartReview`.
- **One voice, checked by code.** How the professor words things (`oncall-shared/voice.md`, including "Sounding like a person", 24 Nov) is the same for every patient, and the `validate*()` checks enforce it: banned words, the wording habits that make feedback read as generated (`tellsIn`), and anything repeated across one debrief or one call (`repeatsIn`). The walkthrough's fixed lines and leads live in one place (`SCORE_LEADS`, `NEXT_LEADS`, `PREAMBLE`, `ONE_THING` in `scoring.mjs`). To check any text by hand: `node oncall-shared/scoring.mjs style lines.json`, where the file is `[{ "where": "hx.1", "text": "…" }]`.
- Structured output, temperature 0, and `validate*()` checks before anything reaches a learner. If a check fails, re-run once; if it fails again, show the scores and Breakdown without the professor's words and log it.
- Faculty agreement test before launch (21 §9): two faculty and the AI score 10 transcripts and 10 charts; agree on 80%+ of items.

## Sources
`docs/current/01_Current_Rules.md`, `19_Documentation_and_Learning_Habits_Plan.md` §2–3, `21_EPA_Feedback_and_AI_Scoring_Criteria.md` §3–7, and the prototype's `src/data/` (historyReview.ts, documentation.ts, professor.ts, focusVoice.ts, profSpoken.ts). If a skill disagrees with `docs/current/`, the docs win; fix the skill.

## Other skills (added 2 Dec 2026)
Three more skills sit beside the five. They were used by the design team, not wired into the pipeline above, and are here so nothing lives only on one machine:

| Skill | What it does | Relation to the five |
|---|---|---|
| `oncall-coach` | Scores an attempt and writes the professor's **Coached** debrief: hints that name the exact missed questions, exams and medicines but never hand over the reasoning answers (learners copied the full key into their next attempt) | Builds on `oncall-professor-feedback` and wins over it for the Coached debrief; its rules should be folded into `oncall-debrief-feedback` + `oncall-shared/voice.md` before production |
| `oncall-professor-feedback` | The original professor feedback skill: the EPA standard, his voice, how to choose and order points | Superseded by `oncall-debrief-feedback` and `oncall-coach`; kept for its EPA crosswalk |
| `oncall-documentation-gold-standard` | Drafts the Documentation gold standard (model chart + key elements) for a case and prepares it for a doctor's approval | The Documentation part of `oncall-case-pack`, as a standalone authoring step |

Separately, `codex-skills/oncall-ui/` is the UI skill for porting screens with Codex (see `DEVELOPERS.md`).

The professor's **briefings** in the visit are not AI-generated: they are fixed, approved content (`docs/simulation/12-briefings.md`).
