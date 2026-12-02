---
title: Claude Code handoff, Foundations content for the first Guided case
date: 2026-11-30
status: Ready for Claude Code. Written in the claude.ai Project chat with Samyak on 30 Nov. Content is decided; where and how it shows is not (see §4). Propose before building.
---

# Handoff: Foundations content for the first Guided case

## 1. Read first
- `30_Foundations_Content_Student.md`: **the content to use.** 8 sections, student-facing, cleaned. Its top table maps each section to a simulation step and a competency.
- `29_Professor_Lectures_Source_ChatGPT.md`: the raw source (8 ChatGPT lectures, copied word for word). Use only to check wording or recover something cut. Do not build from it.
- For context on the professor and his guide: `oncall/src/simulation/professor.tsx`, `profHelp.ts`, and the simulation docs in `oncall/docs/`.
- Project docs 24–28 (help and professors plan, walkthrough findings, scoring review, rebuild prompt, product evaluation response) live in the claude.ai Project "OnCall By CyberPatient". Not all are in `docs/current/` yet; ask Samyak if you need one.

## 2. What was decided (Samyak, 30 Nov)
1. A doctor reviewed and edited the lectures. They are the final, medically approved version. **Do not change clinical meaning.** If layout needs a sentence shortened, flag it for the doctor rather than rewriting it.
2. The content is shown in the learner's **first-ever Guided case**, to teach the basics of working as a clinician. Rotation-specific teaching comes later.
3. **Not a slide deck.** Take the content and present it in OnCall's own design.
4. Teaching-only material (classroom exercises, "students should", series plans, timings) was removed. Only information useful to the student remains.
5. The **kidney** lecture is parked; it comes back with rotation content.
6. The **images** are third-party web photos (Getty Images, news sites, publishers) kept as placeholders. Do not ship them; mark them as placeholders in the prototype or swap in neutral placeholders, and log them in `11_Backend_Handoff.md` as "replace with our own art".

## 3. The 8 sections and where they belong
| # | Section | Simulation step |
|---|---|---|
| 1 | History taking | History taking |
| 2 | Physical examination | Physical exam |
| 3 | Is the patient stable? | Emergent care |
| 4 | Clinical reasoning and the differential diagnosis | Differential diagnosis |
| 5 | Laboratory tests | Lab tests |
| 6 | Working diagnosis and final diagnosis | Working diagnosis, Final diagnosis |
| 7 | Patient management | Management plan, Hospital or office management, Hospital setting |
| 8 | Discharge, follow-up and the discharge summary | Send home steps, Follow up, Discharge notes |

## 4. Open: ask Samyak before building
- **Q1, placement (most important):** does each section appear **at its step** (through the professor's guide on that screen), or are all eight read **before the case starts**? Claude's recommendation in the chat: at its step, through the professor's existing guide. Reasons: no hour of reading before a brand-new learner's first patient, the lesson lands when it is used, and no new page.
- **Q2, baseline:** rules (01 §7, doc 24 §2.7) make Guided patient 1 the **baseline with no medical help**. Showing Foundations in the first Guided case conflicts with that. Does the baseline move (for example to Guided patient 2), or do we drop it?
- **Q3:** do learners see Foundations again on later cases (for example, reachable from the professor's guide or the Library), or only in the first case?

## 5. Still missing (to add later; do not invent)
Prescribing (Treatment) · writing orders, inputs and home orders · charting during the case, including SOAP progress notes · the hospital day (setting, daily review, repeat vs new orders) · consultations · imaging · communication (optional) · kidney (parked). Details in doc 30's last table.

## 6. When you build
- Work in `oncall/` (CLAUDE.md, 30 Nov).
- Keep the content as data, not hard-coded in components (for example one file per section), so it can be edited and moved into the authoring tool later. If you add a content field, update `09_Content_Model_and_Authoring.md` and its changelog.
- Follow CLAUDE.md "How to work": say what changes and which states first; one component group per task; check 1280 and 390; log decisions in `06`, add a sync log entry.
