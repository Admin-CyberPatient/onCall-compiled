# AGENTS.md: for Codex and other coding agents

This repo is the **design prototype** for CyberPatient OnCall. It is the reference for building OnCall in the
production platform. It has three parts in one React app:
- the **learner site** (`src/`)
- the **Admin** (`src/admin/`)
- the **simulation**, the visit with one patient (`src/simulation/`; one real case, Daniel Carter's, which every patient opens in the prototype)

**Humans start with `DEVELOPERS.md`.** Before writing any data or API code, read:
- `docs/DEVELOPER_DECISIONS.md`
- `docs/SIMULATION_IN_ONCALL.md`
- `docs/current/15_Backend_Integration.md`
- `docs/simulation/10-backend-integration.md`

Older docs call the learner site `app-v2/` and the simulation `simulation/`:
- `app-v2/src/X` is `src/X`.
- `simulation/src/X` is `src/simulation/X`.

## What's authoritative (newest first)
1. `docs/current/01_Current_Rules.md`: product rules. **Wins over everything else.**
2. `docs/current/02_Pages_and_Flows.md`: OnCall pages, content, states.
3. **The simulation's docs** (`docs/simulation/01`–`11`) and its decision log
   (`docs/simulation/history/decision-log.md`). Every behaviour in the visit was decided on purpose: search the log
   before "simplifying" one away.
4. `docs/current/09_Content_Model_and_Authoring.md`: the content contract. It covers data shapes, content rules,
   which ids are hard-coded, and what happens when content changes.
5. `docs/SIMULATION_IN_ONCALL.md`: how the visit connects to OnCall.
6. `docs/codex/`: the implementation package (16 Nov; the design system part 20 Nov). It predates the simulation
   redesign: where it calls the simulation "existing, not redesigned" or the professor an "unbuilt overlay", items 1
   to 5 win.
7. **The prototype itself**, at 1280 and 390, with the prototype controls reaching every state:
   - design tokens: `src/styles/themes.ts` (generated copy: `docs/codex/design-system/tokens.css`)
   - rotation colours: `src/data/rotationLook.ts`
   - the simulation's tokens: `src/simulation/oncall.css`
8. Types:
   - OnCall: `src/types/index.ts`
   - the simulation: `src/simulation/data.ts`, `src/simulation/state.tsx`

The source files, the simulation's especially, open with comments explaining their design and the decisions behind it.
Read the top of a file before changing it.

## Rules when porting into production
- **The case data in this repo is a design copy.** The production team's own case data is the source of truth. Map
  this repo's rotation, patient and case ids onto it, and flag any field the screens need that it lacks.
- **Use the production repo's conventions** (styling, state, routing, lint). Port behaviour and visuals, not the
  prototype's file structure.
- **Prefer existing production components** when they match. Otherwise port the OnCall component.
- **Replace the prototype's data layer with real data:**
  - OnCall content comes from `src/data/cases.json` through `src/data/catalog.ts`.
  - The learner is demo data from `src/dev/scenarios.ts`.
  - The simulation's case is `src/simulation/daniel.ts` through `src/simulation/data.ts`.
  - List every field the API doesn't provide yet; never invent it silently.
- **Open decisions** are in `docs/DEVELOPER_DECISIONS.md`. Use the stated working assumption, and leave a visible TODO
  naming the decision's ID.
- **Never port the prototype-only parts** (`docs/DEVELOPER_DECISIONS.md` §10):
  - `src/dev/`
  - the simulation's prototype bar, its "CyberPatient today" look, Eric Thompson, `device.tsx`, `visitScore.ts`,
    `Feedback.tsx`
  - the browser-storage saving
- **The simulation is one look:** port what you see with Look = "OnCall · navy". That is `sim.css`'s base layout plus
  the `[data-look='oncall']` overrides, not the two-look system.
- **Server-side, never in the browser:**
  - answer keys (`correct`, `required`, `examRequired`)
  - scoring, tries and time
  - the AI patient and the history classifier
  - debrief generation
  - Report a problem's delivery
- **Keep product rules:**
  - never show a diagnosis outside the debrief
  - shifts never show the rotation or body system
  - 6 competencies by name; scores 0–100 with words, never colour alone; "EPA" only where 01 allows it
  - visits are the only weekly measure; never mention time to learners; no timers, inside the visit too
  - one paused patient per learner; warn before anything clears it
  - shift patients can't be replayed; rotation patients can, and the best attempt counts
  - learner-facing copy says "rotation" and "patient"
  - the charge nurse is outside the visit; the professor is inside it and on the debrief
  - the visit is forward only: no going back to a page, no side menu, the stepper never shows what's ahead; "Pause visit,
    finish later" is the one way out
- **Keep the copy.** Every learner-facing word was written and reviewed: keep wording and sentence case. Simulation
  copy rules are in `docs/simulation/history/rules.md`. For example, the professor speaks in the first person and
  names the patient, and the chart says what's empty, never what to write.
- **Accessibility:** WCAG 2.1 AA. Semantic HTML, labelled controls, focus handling in dialogs,
  `prefers-reduced-motion` respected.
- **Desktop first (1280), and every screen works at 390.**

## Conventions in this code
- React 18, TypeScript, Vite.
  - OnCall: CSS Modules plus CSS variables.
  - The simulation: plain global CSS, added only while a visit is open (`src/simulation/Simulation.tsx`).
- No UI, state or router library.
  - OnCall: one context (`useApp()` in `src/state/app.tsx`).
  - The simulation: `SimCtx` plus a few tiny `useSyncExternalStore` stores (the professor, the report sheet, the chart
    button).
- `npx tsc -b` must pass. (`tsc --noEmit -p .` checks nothing here.)
- Dates in comments ("25 Nov", "v63") point to `docs/current/06_Design_Process_Log.md` (OnCall) or
  `docs/simulation/history/decision-log.md` (the simulation).
