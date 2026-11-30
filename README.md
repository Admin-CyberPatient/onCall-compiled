# OnCall prototype (app-v2 + the simulation)

Repository: https://github.com/Admin-CyberPatient/onCall-compiled (private). Developers start with [`DEVELOPERS.md`](DEVELOPERS.md).

The OnCall learner site, the Admin (authoring tool) and the simulation in one app (30 Nov: app-v2 and the simulation
prototype combined). React 18, TypeScript, Vite and CSS Modules. This is a design prototype with no backend.

```bash
npm install
npm run dev          # http://localhost:5200  (Admin: /#admin)
npx tsc -b           # type-check (not `tsc --noEmit -p .`, which checks nothing)
npm run build        # dist/
npm run build:single # one self-contained HTML file (used for the private preview link)
npm run rotations:export  # rewrite ../content/rotations/*.json from the code
```

## How the two fit together

- **The site** is `src/` as it was in app-v2 (`screens/`, `components/`, `data/`, `state/`, `admin/`, `dev/`).
- **The simulation** is `src/simulation/`, the simulation prototype's code (simulation4.0) with its own patient page and
  app frame removed: OnCall's patient page comes before it. Its developer docs are in `docs/simulation/` (start with
  `docs/simulation/README.md`); its pictures and the professor's voice clips are in `public/sim/` and `public/audio/`.
- **Which patients open it:** every patient (`src/simulation/index.ts`). **Every patient plays Daniel Carter's case (prototype only, 30 Nov).** Start on any patient (Shadi Maha, Peter White, anyone) opens the simulation, but the visit inside is always Daniel's: his name, portrait, history, exam and chart. The patient page outside and the visit inside won't match. This is on purpose, to show what the visit looks like for every patient. In production each patient opens their own case (`DEVELOPER_DECISIONS.md` S2).
- **The flow:** patient page → Start → `#visit-daniel-carter/<page>` (the simulation; the page is in the address so a
  reload lands on it) → **Pause visit, finish later** pauses the patient in OnCall and goes Home; coming back opens the page it
  stopped on → finishing the last page records the attempt (the visit's score as the nearest score band) and opens
  OnCall's debrief.
- **Styles:** the simulation's CSS is global (not CSS Modules). `src/simulation/Simulation.tsx` adds it to the page only
  while a visit is open and takes it away after, and `html[data-sim]` keeps OnCall's global motion rules
  (`styles/global.css`) out of the visit. Nothing in OnCall's pages changes.
- **Prototype controls:** on OnCall's pages, the bar at the top (`dev/DemoBar.tsx`). Inside a simulation visit it steps
  aside and the simulation's bar at the bottom takes over (jump to any page, patient, history version, phase, look,
  screen size). The screen size is one setting for both; on Tablet and Phone the visit runs in the device frame and the
  outer page keeps only the size switch.

Prototype controls: a bar at the top on OnCall's pages (shown or hidden with the **Prototype controls** pill, top right); inside a simulation visit, the simulation's own bar at the bottom left.

- **Start here:** [DEVELOPERS.md](DEVELOPERS.md), then [docs/DEVELOPER_DECISIONS.md](docs/DEVELOPER_DECISIONS.md) and [docs/SIMULATION_IN_ONCALL.md](docs/SIMULATION_IN_ONCALL.md)
- **Every doc:** [docs/README.md](docs/README.md)
- **For Codex:** [AGENTS.md](AGENTS.md)
- **Connecting to the backend:** [docs/current/15_Backend_Integration.md](docs/current/15_Backend_Integration.md) (OnCall) and [docs/simulation/10-backend-integration.md](docs/simulation/10-backend-integration.md) (the simulation)
