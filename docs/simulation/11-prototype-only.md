# 11 · Prototype only: don't port

| Thing | Where | Why it exists |
|---|---|---|
| The prototype bar (jump to, Patient, History, Phase, Look, screen size, Reports sent, hide) | `App.tsx` (`.cp-jump`), styles `.cp-jump*` | Demo and review |
| Opening any page from the address (`#exam`) | `fromHash` in `App.tsx` | Demo. Production routing is the platform's |
| Screen-size switch (Desktop / Tablet / Phone) | `src/simulation/device.tsx` (drives OnCall's `src/dev/DeviceFrame.tsx`) | Review at other widths |
| Opening the visit's page from the address (`#visit-daniel-carter/exam`), `sim-step` | `fromHash`, `opening` in `App.tsx` | Demo and resume in one tab. Production resumes from the server |
| `visitScore.ts` and the band it becomes | `src/simulation/visitScore.ts`, `Visit.tsx` | Stand-in for server scoring |
| "CyberPatient today" look | every `look === 'cp'` branch, `ChartCP` (`Chart.tsx`), `Start` and `Frame` (`App.tsx`), the unscoped look in `sim.css` | To compare with today's simulation. Keep `sim.css`'s base layout (see AGENTS.md) |
| "OnCall · rotation colour" look | `oncall-cardio`, `[data-rotation]` rules | Comparison only; the rule is navy everywhere for now |
| Eric Thompson | `ERIC*` in `data.ts`, `ToolExam` in `steps.tsx`, `public/sim/*.jpg` | Dummy patient from screenshots |
| Patient switch (`sim-case`) | `data.ts` `pick()` | Demo |
| The exam by body region | `src/simulation/bodyExam.tsx` (not imported) | Dropped design, kept as history |
| History nudges | `src/simulation/histCoach.ts` (off) | Waiting for the scoring AI (10) |
| `rpoSample` | `steps.tsx` | Fills yesterday when you jump to a later day |
| Made-up monitoring values | `monReading` in `autoNote.ts` | No real data yet |
| Reports sent list | `SentReports` in `report.tsx` | Shows what Slack would get |
| Keeping the visit in sessionStorage | `kept` / `keep` in `App.tsx` | Survive a reload (10) |
| The artifact dictation path | `claude.use('dictation')` in `report.tsx` | Only works when published as a Claude artifact; production uses the browser's speech recognition |
| Feedback page | `src/simulation/Feedback.tsx` | Placeholder for the OnCall debrief |
| `npm run build:single` | `vite.config.ts` | Publishing as a single-file Claude artifact |

## Placeholders to replace with real content

- Daniel's sandbox pages and their answer keys (09).
- The charge nurse never appears inside the visit; she belongs to the OnCall app around it.
- `public/sim/nurse-avatar.png` and `public/sim/logo.png` (CyberPatient's logo) are only used by the "CyberPatient
  today" look.
