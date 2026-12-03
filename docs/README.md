# Docs index

Every document in this repository: what it's for, who it's for, and how far to trust it. Start with
[`../DEVELOPERS.md`](../DEVELOPERS.md).

**When two docs disagree:** `current/01_Current_Rules.md` wins, then `current/02_Pages_and_Flows.md`, then the
simulation's docs, then `current/09_Content_Model_and_Authoring.md`, then everything else. If you find a disagreement,
tell Samyak and add it to [`DEVELOPER_DECISIONS.md`](DEVELOPER_DECISIONS.md).

**Paths in older docs.** The OnCall app used to be `app-v2/` and the simulation its own repository `simulation/`.
- File paths have been updated: `app-v2/src/X` → `src/X`, `simulation/src/X` → `src/simulation/X`.
- Prose may still say "app-v2" or "the simulation prototype"; read both as this repository.
- `reference/data/` (the case exports with diagnoses) stayed in the design workspace and isn't here.

**Labels:**
- **Read:** read before building.
- **Use:** look up while building.
- **Why:** the reasoning behind decisions; search it, don't read it start to finish.
- **Internal:** the design team's working files, kept for completeness.

## Written for the developers

| File | What it is | Label |
|---|---|---|
| [`../DEVELOPERS.md`](../DEVELOPERS.md) | Start here: the repo, running it, how both halves work, what's faked | Read |
| [`../AGENTS.md`](../AGENTS.md) | Rules for Codex and other coding agents | Read |
| [`DEVELOPER_DECISIONS.md`](DEVELOPER_DECISIONS.md) | Every open decision for OnCall and the simulation, with today's working assumption and who decides | Read |
| [`SIMULATION_IN_ONCALL.md`](SIMULATION_IN_ONCALL.md) | How the visit connects to OnCall: flow, address, pause, finish, styles, controls | Read |
| [`../PRODUCT.md`](../PRODUCT.md) | Who OnCall is for, its voice and design principles | Read |
| [`06_Dev_Handoff.md`](06_Dev_Handoff.md) | Porting screens with Codex: the production stack questions to fill in, layers, a screen checklist | Use |
| [`../content/rotations/README.md`](../content/rotations/README.md) | The rotation file format the Admin imports and exports | Use |
| [`../skills/README.md`](../skills/README.md) | The AI pipeline that scores a visit and writes the debrief | Use |
| [`../codex-skills/oncall-ui/SKILL.md`](../codex-skills/oncall-ui/SKILL.md) | The UI skill for Codex | Use |
| [`screen-map.html`](screen-map.html) | Every OnCall screen state and its ID (open in a browser) | Use |

## The product (`current/`): the live documentation

| File | What it is | Label |
|---|---|---|
| [`current/01_Current_Rules.md`](current/01_Current_Rules.md) | Every product rule. **Source of truth.** §4 is the professor in the simulation. | Read |
| [`current/02_Pages_and_Flows.md`](current/02_Pages_and_Flows.md) | Every OnCall page, its content and states | Read |
| [`current/09_Content_Model_and_Authoring.md`](current/09_Content_Model_and_Authoring.md) | The content contract: shapes, content rules, hard-coded ids, changelog | Read |
| [`current/15_Backend_Integration.md`](current/15_Backend_Integration.md) | Connecting OnCall to the backend: seams, data model, accounts, the simulation bridge, scores, content, Stripe, AI, build order | Read |
| [`current/11_Backend_Handoff.md`](current/11_Backend_Handoff.md) | Everything OnCall fakes or plans, and what it should become (§20: delete before production) | Use |
| [`current/04_Open_Questions.md`](current/04_Open_Questions.md) | Open questions: dev (D1–D29), faculty (F1–F13), authoring (A1–A17), documentation (DOC1–DOC8) | Use |
| [`current/03_Design_System_Plan.md`](current/03_Design_System_Plan.md) | The design system approach and components | Use |
| [`current/10_Admin_Tool_Brief.md`](current/10_Admin_Tool_Brief.md) | The Admin: pages, roles, review and publish | Use |
| [`current/07_Rotation_Curriculum.md`](current/07_Rotation_Curriculum.md) | The 12 rotations: objectives, patients, shift pools | Use |
| [`current/08_Prototype_Brief.md`](current/08_Prototype_Brief.md) | How the prototype is structured, run and published; "Not covered yet" | Use |
| [`current/16_Professor_In_Simulation_Plan.md`](current/16_Professor_In_Simulation_Plan.md) | The plan for the professor inside the visit (built since; `simulation/04-professor.md` is what exists) | Why |
| [`current/18_Patient_Chart_and_Feedback_Audit.md`](current/18_Patient_Chart_and_Feedback_Audit.md) | What CyberPatient's live chart holds | Use |
| [`current/19_Documentation_and_Learning_Habits_Plan.md`](current/19_Documentation_and_Learning_Habits_Plan.md) | **The Documentation criteria** (the 10 items, how they're scored) and professor feedback on Documentation | Use |
| [`current/21_EPA_Feedback_and_AI_Scoring_Criteria.md`](current/21_EPA_Feedback_and_AI_Scoring_Criteria.md) | How each competency is scored and how the AI writes feedback | Use |
| [`current/23_Gold_Standard_Donna_Williams_DRAFT.md`](current/23_Gold_Standard_Donna_Williams_DRAFT.md) | A worked Documentation gold standard (draft; `npm run gold:check`) | Use |
| [`current/40_Pages_and_Briefings_Map.md`](current/40_Pages_and_Briefings_Map.md) | Which page plays which briefing, and what the professor says on every page (2 Dec) | Use |
| [`BRIEFINGS_FOR_DEVELOPERS.md`](BRIEFINGS_FOR_DEVELOPERS.md) | Briefings end to end for developers: content, packs, scenes, the player, Admin → Briefings, production, and the professor's assets still missing (3 Dec) | Use |
| [`current/41_Briefing_Packs.md`](current/41_Briefing_Packs.md) | How briefing slides change: the pack file made in Claude Code and uploaded on Admin → Briefings (3 Dec) | Use |
| [`current/36_Rotation_Guides_Briefings_3_to_8.md`](current/36_Rotation_Guides_Briefings_3_to_8.md), [`current/37_Rotation_Briefings_3_to_8_Draft.md`](current/37_Rotation_Briefings_3_to_8_Draft.md) | Rotation parts of briefings 3–8, from the professor's body-system notes (drafts for review, 2 Dec) | Use |
| [`current/38_Documentation_Slides_by_Body_System_Draft.md`](current/38_Documentation_Slides_by_Body_System_Draft.md), [`current/39_Treatment_Slides_by_Body_System_Draft.md`](current/39_Treatment_Slides_by_Body_System_Draft.md) | Charting and treatment slides by body system, from the professor's notes (drafts, 2 Dec) | Use |
| [`current/24_Simulation_Design_Critique.md`](current/24_Simulation_Design_Critique.md) | The critique that started the simulation redesign | Why |
| [`current/12_Showcase_Feedback_Backlog.md`](current/12_Showcase_Feedback_Backlog.md) | What the team asked for after the 9 Nov showcase | Why |
| [`current/06_Design_Process_Log.md`](current/06_Design_Process_Log.md) | Why each OnCall decision was made, newest at the end (large) | Why |
| `current/06_Prompt_…`, `07_Prompt_…`, `17_Prompt_…`, `20_Prompt_…`, `22_Prompt_…` | Prompts the design team used to build features with AI | Internal |
| [`current/13_Sync_Log.md`](current/13_Sync_Log.md), [`current/14_Plan_13_Nov.md`](current/14_Plan_13_Nov.md) | The design team's coordination between chats, and a day plan | Internal |

## The simulation (`simulation/`)

| File | What it is | Label |
|---|---|---|
| [`simulation/README.md`](simulation/README.md) and [`simulation/AGENTS.md`](simulation/AGENTS.md) | Start here for the visit; what to keep exactly, what not to port, what moves to the server | Read |
| `simulation/01-what-this-is.md` → `09-content-model.md` | What it is, architecture, visit logic, the professor, history taking, physical exam, the chart, Report a problem, the content model | Read |
| [`simulation/10-backend-integration.md`](simulation/10-backend-integration.md) | Everything the simulation fakes and what it must become: data model, API, feature by feature | Read |
| [`simulation/11-prototype-only.md`](simulation/11-prototype-only.md) | What not to port | Read |
| [`simulation/history/decision-log.md`](simulation/history/decision-log.md) | Every simulation decision with its reason, by version (up to v127) | Why |
| [`simulation/history/rules.md`](simulation/history/rules.md) | The simulation's copy and behaviour rules | Use |
| [`simulation/history/backend-handoff-notes.md`](simulation/history/backend-handoff-notes.md) | Raw notes behind 10 | Why |
| `simulation/reference/` | The professor plan, the baseline brief, the design critique, the scoring sections the simulation cites | Use |
| `simulation/professor-voice/` | The professor's recorded lines and how they were made (ElevenLabs) | Use |

## The Codex package (`codex/`, 16 Nov; design system 20 Nov)

Written for an AI coding agent from the OnCall docs as they were on 16 Nov. Accurate for OnCall's pages. Some parts
are **out of date on the simulation**: `pages/23_visit_simulation.md`, ARCHITECTURE §8 and API §4 describe the visit as
a stand-in with an unbuilt professor overlay. Each now carries a note pointing to the current docs.

| File | What it is | Label |
|---|---|---|
| [`codex/README.md`](codex/README.md) | Index, tags ([IMPLEMENTED], [MOCK]…), precedence | Use |
| `codex/PRODUCT_REQUIREMENTS.md`, `USER_FLOWS.md` | Every business rule, formula, status and journey | Use |
| `codex/ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md` | A proposed architecture, schema and API | Use |
| `codex/IMPLEMENTATION_PLAN.md`, `TASKS.md`, `TESTING.md` | A phased plan, ordered tasks with acceptance criteria, tests | Use |
| `codex/OPEN_QUESTIONS.md`, `COVERAGE.md` | Contradictions found (OQ-01…), mocks, coverage | Use |
| `codex/pages/` | One file per page, shared modal and Admin page | Use |
| `codex/design-system/` | Tokens (`tokens.css`, `tokens.json`), foundations, components, layout, fidelity checklist | Use |

## Other

| File | What it is | Label |
|---|---|---|
| [`wording/index.html`](wording/index.html) | A review page of every line the nurse and professor say, with suggested rewording | Internal |
