# Development-only tools (do not ship)

Prototype: `src/dev/` (`DemoBar.tsx`, `states.ts`, `scenarios.ts`, `justFixed.ts`, `adminSync.ts`, `BrandSheet`, `CompetencyMap`, `competencyMapAgreed.ts`), `screens/Visit.tsx` band picker.

| Tool | What it does | Production |
|---|---|---|
| **Demo bar** | Top bar: design system, learner scenario, plan, jump to any of ~150 states, newest fix (`justFixed.ts`). | Delete |
| **Jump states** (`states.ts`) | IDs LP1, OB0–8, YP0–4, SU1–9, PL1–3, UP1–4, CO1–6, BL1–6, TR1, HM2–16, PP1–16, SM1/8/9, DB1–19, MO1–4/7/8, RT1–10, OC1–12, PG1–12, EP1–4, LB1–2, SE1–4, NR1–7. | Use as the QA checklist (TESTING.md §T-VISUAL); delete code |
| **Scenarios** (`scenarios.ts`) | new, week1, locked, paused (default: Priya, week 6, Gastroenterology, Adha Hunt paused at physical exam, Respirology certified), many-visits, ready, independent, break, goal, below, certified, first-cert, shift-progress, shift-returning, week-done, pool-empty, guided-free, trial. | Turn into seed fixtures for tests [PROPOSED] |
| **Brand sheet** (`#brand`) | Tokens and logo sheet. | Delete (or internal Storybook) |
| **Competency map page** (`#competency-map`) | Shows `competencyMapAgreed.ts`: how answer-key items map to the six competencies, **agreed with the professors — never change without Samyak**. | Keep the mapping as data for scoring; delete the page |
| **"How did it go?" picker** (Visit) | Picks a score band excellent/strong/average/weak. | Delete; real simulation |
| **Admin sync** (`adminSync.ts`, `/__admin-sync`) | Shares Admin edits across local ports. | Delete |
