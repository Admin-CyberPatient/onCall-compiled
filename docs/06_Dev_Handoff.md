# Dev handoff: from this prototype to production (Codex)

**Start with `DEVELOPERS.md` (repo root) and `docs/current/15_Backend_Integration.md`.** This file covers porting screens with Codex.

**Goal:** developers can take a finished screen from this repo and rebuild it in the production React platform with Codex, without guessing.

## Production stack (fill in with Mohib before scaffolding)
| Question | Answer |
|---|---|
| React version | ? |
| TypeScript or JavaScript | ? |
| Build tool (Vite, Next.js, CRA, Webpack) | ? |
| Routing | ? |
| Styling (CSS Modules, Tailwind, styled-components, MUI, …) | ? |
| Existing component library or design system | ? |
| State and data fetching (Redux, React Query, Context, …) | ? |
| Icons | ? |
| Testing (Jest, Vitest, Playwright, Storybook?) | ? |
| Lint and format rules (ESLint / Prettier config) | ? |
| Where OnCall will live (same app as institutions, or a new app) | ? |
| How the simulation is embedded (route, iframe, component) | ? |

**Easiest:** ask Mohib for the production `package.json`, the ESLint and Prettier configs, and one example screen component. Put them in `reference/production/`. Claude should match their conventions exactly.

## The design system
The prototype in `app-v2/` is the reference. The design system is F2 · Calm, tinted (`calmTint`; the others in the file were comparisons). Tokens for each design system are in `src/styles/themes.ts` (written to CSS variables at runtime); the app colour is the logo navy and each rotation's colour is in `src/data/rotationLook.ts`. Components are in `src/components/`. The older `design-system/` export (5 Nov) was rejected on 7 Nov and isn't the reference.

## What the developers receive per screen
1. **Code:** the screen and its components, in the conventions above.
2. **States:** every learner state and every empty or error state, reachable in the prototype (demo bar) and the gallery. Storybook optional.
3. **Screenshots (optional):** 1280 / 390 for each state (`screenshots/`).
4. **Spec:** `docs/specs/<screen>.md`, containing:
   - purpose, entry points, exits
   - layout per breakpoint
   - components used, with props
   - every state (loading, empty, error, offline)
   - final copy
   - **data contract:** the TypeScript types the screen needs and where each field comes from (existing CyberPatient API, a new OnCall service, or simulation events)
   - analytics events
   - accessibility notes
   - open questions
5. **Data contract:** `src/types/index.ts` holds the shared types (Rotation, Patient, Phase, Scores, Attempt, Learner, ShiftPatient, PastShift…). Content (rotations and patients) is `src/data/cases.json`, read only through `src/data/catalog.ts`; debrief copy and breakdowns are in `src/data/content.ts` and `breakdowns.ts`. Learner state is demo data in `src/dev/scenarios.ts`. The full content contract, including what happens when content changes, is `docs/current/09_Content_Model_and_Authoring.md`.

## How developers use it with Codex
1. Clone this repo (https://github.com/Admin-CyberPatient/OnCall3.5) next to the production repo (or add it to the workspace).
2. In the production repo, give Codex `AGENTS.md` from this repo (copy it in or reference it), then prompt:
   > Port `<screen>` from the OnCall_Design repo into this codebase. Follow docs/specs/<screen>.md and the prototype's states. Reuse our existing components where they match; otherwise port the OnCall component and adapt it to our conventions. Replace the prototype's data layer (catalog.ts and the demo learner) with real data calls using the data contract; list any API fields we don't have yet. Match the prototype at 1280 and 390. Don't change behaviour that the spec defines.
3. **Review:** compare the production screenshots with `screenshots/`, and use the spec's acceptance checklist.

## Definition of done (design side)
- [ ] All learner states and empty / error / loading states designed and reachable
- [ ] Checked at 1280 and 390
- [ ] Spec written, including the data contract and copy
- [ ] No demo-only code inside components
- [ ] Passes an accessibility check (axe)
- [ ] Decisions logged in `docs/current/06_Design_Process_Log.md`; content changes logged in the changelog of `docs/current/09_Content_Model_and_Authoring.md`

## What the prototype fakes
Everything simulated, placeholder or planned (the simulation bridge, scores, the nurse as AI chat, the professor overlay, plans and billing, certificates, the Admin's saving, future AI feedback) is listed with its intended behaviour in `docs/current/11_Backend_Handoff.md`. Read it before scaffolding the backend. The approaches there are suggestions; the behaviour is fixed by `docs/current/01_Current_Rules.md`.
