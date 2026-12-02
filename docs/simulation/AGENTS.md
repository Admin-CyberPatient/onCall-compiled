# AGENTS.md: notes for Codex and other coding agents

> **30 Nov 2026:** this simulation now runs inside the OnCall prototype (this repository), in `src/simulation/`. Its
> own patient page (`PatientPage.tsx`), app frame (`AppShell.tsx`, `shell.css`), entry (`main.tsx`) and device frame
> host were removed: OnCall provides those. How the two connect: [`docs/SIMULATION_IN_ONCALL.md`](../SIMULATION_IN_ONCALL.md).
> The rules for the whole repository are in the root [`AGENTS.md`](../../AGENTS.md); this file adds the simulation's.

You are porting a **design prototype** of the OnCall simulation into CyberPatient's production platform, and
connecting it to the real backend. This repo shows how the simulation must look and behave. It is not the
production architecture: it has no server, one bundled patient, a made-up answer key and fake AI.

## Read first

1. `README.md`, then `docs/simulation/01-what-this-is.md` to `docs/simulation/11-prototype-only.md`, in order.
2. `docs/simulation/10-backend-integration.md` before you write any data or API code. It lists everything the prototype fakes.
3. When you need to know *why* something is the way it is, search `docs/simulation/history/decision-log.md` (by feature name or
   by version, e.g. "v109"). Every behaviour was decided on purpose; don't "simplify" one away without checking it.
4. The source files open with long comments explaining their design and the decisions behind it. Read the top of a
   file before changing it.

## What to keep exactly

- **Behaviour and copy.** Every learner-facing word was written and reviewed. Keep wording, sentence case, and the
  rules in `docs/simulation/history/rules.md` (for example: the professor speaks in the first person and names the patient,
  never "he" or "she"; the simulation never shows what's ahead; the chart says what's empty, never what to write).
- **The OnCall look.** `look === 'oncall'` is the product. Tokens are CSS variables in `src/simulation/oncall.css` (from the
  OnCall design system, "F2 · Calm, tinted", navy `#113358`). Status colours: missed amber, wrong red. Words, not
  colour alone. No emoji, confetti or sparkle "AI" icons.
- **Accessibility.** Semantic HTML, labelled controls, focus handling in dialogs, `prefers-reduced-motion`
  respected, WCAG 2.1 AA contrast. Keep it.
- **Desktop first (1280 px), and every screen works on a phone (390 px).** Phone layouts are deliberate (see the
  `@media` blocks and the decision log, "on a phone").

## What not to port

See `docs/simulation/11-prototype-only.md`. In short: the prototype bar, the device frame (`src/simulation/device.tsx`), the
"CyberPatient today" look (`look === 'cp'` branches, `ChartCP` in `src/simulation/Chart.tsx`, `Start` and `Frame` in
`src/simulation/App.tsx`), Eric Thompson's dummy case, `rpoSample`, and the Reports sent list.

Careful with the styles: `src/simulation/sim.css` holds CyberPatient's current look **and** the base layout every page uses
(`.cp-grid`, `.cp-panel`…); the OnCall look is that base plus overrides under `html[data-look="oncall"]` in the other
CSS files. Port the result as one look (what you see with Look = "OnCall · navy"), not the two-look system.

## What must move to the server

- **Answer keys.** `correct`, `required` and `examRequired` ship to the browser here. In production the client must
  not receive them: submit the answer, the server says right or wrong and how many tries are left.
- **Scoring, tries, saving.** Every answer, try and chart field is saved to the visit as it happens, so a learner
  can stop and come back on any device.
- **AI.** The AI patient, the history question classifier and any professor AI run server-side.
- **Reports.** Report a problem posts to the server, which routes to Slack.
- **Briefings.** What the learner has been shown and where they stopped (`oc-briefings`) moves to their record; the
  rules that decide which briefing opens, and in which order, are in [12-briefings.md](12-briefings.md). Keep them exactly.

## Conventions in this code

- React 18 + TypeScript + Vite. No UI library, no state library: React state, context (`SimCtx` in `src/simulation/state.tsx`)
  and a few tiny `useSyncExternalStore` stores (the professor `prof`, the report sheet, the chart button).
- Content is plain TypeScript data (`src/simulation/daniel.ts`, `src/simulation/data.ts`, `src/simulation/orders.ts`); types in `src/simulation/data.ts`.
- `npx tsc -b` must pass. (`tsc --noEmit -p .` checks nothing here.)
- Dates in comments ("25 Nov", "v63") point to the decision log.
