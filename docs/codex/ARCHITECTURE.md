# Architecture

Tags as in [README.md](README.md). Backend plan source: `docs/current/15_Backend_Integration.md`; fakes: `docs/current/11_Backend_Handoff.md`.

## 1. Stack

| Layer | Established | Notes |
|---|---|---|
| Frontend | **React 18 + TypeScript + Vite** [AGREED until the production stack is filled in] | CSS Modules + CSS variables for tokens. **No UI library, no state library.** React Router in production [AGREED]; the prototype uses hash routing because claude.ai reserves `#settings`. |
| Backend | Not chosen | [PROPOSED] Node/TypeScript API (re-uses `admin/rules.ts` and `data/*.ts` scoring helpers as shared packages), PostgreSQL, object storage for portraits/icons/files. CyberPatient's existing platform may dictate otherwise — **NEEDS CLARIFICATION**. |
| Auth | Email + password, Google (Apple?) [AGREED] | [PROPOSED] Session cookie (httpOnly, SameSite=Lax), long-lived when "Keep me signed in". Staff: SSO suggested. |
| Payments | **Stripe** Checkout Sessions + Elements (Express Checkout Element above the Payment Element, Appearance API), Stripe Tax, promotion codes, 3D Secure [AGREED] | Webhooks drive plan state. |
| Simulation | The existing CyberPatient simulation [AGREED, not ours to redesign] | Embedded/launched per visit; reports events through the **simulation bridge**. Transport (iframe postMessage vs redirect vs server events) — **NEEDS CLARIFICATION (D-series)**. |
| AI services | Planned: History scoring, Documentation scoring, professor feedback, Ask your professor, nurse chat, "how to score higher" plan [AGREED as intent] | Provider/model — team's call. |

## 2. Frontend layers (keep separate) [AGREED, mirrors `src/`]

```
src/
  components/   presentational, typed props, no data fetching   (basics.tsx, Shell.tsx, Radar.tsx, Patient.tsx, …)
  screens/      compose components, read state through hooks    (Home.tsx, Rotations.tsx, PatientPage.tsx, …)
  data/         content access and pure helpers (scoring, status, pricing)
  types/        shared types (index.ts)
  state/        app state provider (learner, route, view)
  styles/       themes.ts (tokens → CSS variables), global.css, appearance.ts
  admin/        the Admin area (own store, rules, pages)
  dev/          demo bar, jump states, scenarios — NEVER shipped, never imported by components
```

Rules: components never import from `screens/`, `state/` or `dev/`. Screens read state through one hook (`useApp()` in the prototype; in production split into `useLearner()`, `useRoute()`, `useViewState()` [PROPOSED]). No inline styles except dynamic values (rotation colour, chart geometry).

## 3. The four seams (where the prototype fakes things) [IMPLEMENTED]

| Seam | Prototype | Production |
|---|---|---|
| **Content** | `data/catalog.ts` (+ `content/cases.json`, `content.ts`, `breakdowns.ts`, `rotationLook.ts`), overlaid by the Admin's browser copy | `GET /api/content` (published version), cached; learners keep the version they started [AGREED] |
| **Learner** | `state/app.tsx` `useApp()` holds a fake `Learner` object | `GET /api/me` + mutations; server is the source of truth |
| **Admin** | `admin/store.tsx` `useAdmin()`, localStorage `oncall-admin-v3`; dev sync via `/__admin-sync` | Content API with the same actions (edit, send for review, approve, send back, publish, discard, export) |
| **Demo** | `src/dev/` (demo bar, ~150 jump states, 18 scenarios, brand sheet) | Deleted |

## 4. Routing

### 4.1 Prototype hash routes [IMPLEMENTED, `state/app.tsx parseHash/toHash`, `main.tsx` Router]
Format `#page` or `#page-id`.

| Route | Screen | Layout | Auth |
|---|---|---|---|
| `#landing` | Landing [PLACEHOLDER] | Bare | public |
| `#onboarding` | Onboarding (steps −1…4) | Bare | public |
| `#plan` | Your plan (thinking pause → plan) | Bare | public |
| `#signup` | Sign up / About you / invite | AuthSplit | public |
| `#signin` | Sign in / Forgot password | AuthSplit | public |
| `#home` | Home | Frame (sidebar) | learner |
| `#rotations` | Rotations (tabs Current / All) | Frame | learner |
| `#patient-<patientId>` | Patient page | Frame | learner |
| `#visit-<patientId>` | Simulation stand-in | Bare/full | learner |
| `#debrief-<patientId>` | Debrief (latest attempt; older via `dbVisit`) | Frame | learner |
| `#oncall` | Shifts board / locked | Frame (Shifts mode) | learner |
| `#report-<id>` | Shift report — **legacy**, dropped 11 Nov; route still exists | Frame | learner |
| `#progress` | Progress (Skills · Visit history · Certificates and habits) | Frame | learner |
| `#portfolio` | E-portfolio (owner view) | Frame | learner |
| `#library` | Library [PLACEHOLDER] | Frame | learner |
| `#account` (also `#billing`) | Settings (claude.ai reserves `#settings`) | Frame | learner |
| `#plans` | Plans | Frame | learner |
| `#checkout` | Checkout (steps pay · trial · confirm · failed · welcome · trialok) | Bare | learner |
| `#admin`, `#admin-<page>`, `#admin-rotation-<id>.<tab>` | Admin | Admin shell | staff |
| `#brand`, `#competency-map` | Dev pages | – | dev only |

### 4.2 Production routes [PROPOSED]
`/` (landing) · `/start` (onboarding) · `/start/plan` · `/signup` · `/signin` · `/forgot-password` · `/reset-password/:token` · `/home` · `/rotations` · `/rotations/all` · `/patients/:patientId` · `/visit/:patientId` · `/debrief/:patientId/:attemptId?` · `/shifts` · `/progress` · `/progress/history` · `/progress/certificates` · `/portfolio` · `/p/:shareSlug` (public e-portfolio, NEEDS CLARIFICATION) · `/library` · `/settings` · `/settings/billing` · `/plans` · `/checkout` · `/admin/*`. Modal state may stay in local component state or a `?modal=` param; the sidebar back crumb uses `location.state.from`.

### 4.3 Navigation model
- Primary nav (sidebar ≥861 px; bottom tab bar ≤860 px): **Home · Rotations · Shifts · Progress · Library · Settings** (phone tab bar: 5 items; Settings behind the initial/Me menu).
- Mode switch in the sidebar: **Rotations | Shifts** (Shifts shows a lock + InfoTip until the first certificate).
- Back crumb: pages reached from another page show "← {from page}" (`FROM_PAGES`, `view.from`).
- Deep links: patient, debrief, rotation tab (`rotTab`), Progress tab (`pgTab`), Settings section anchors.

## 5. Sitemap

```
Public
  Landing ─► Onboarding (You · Why · [Placement] · Your week · Source) ─► Your plan ─► Sign up ─► About you ─► Home (first visit)
  Sign in ─► Home ;  Sign in ─► Forgot password ─► Sent
Learner app (Frame)
  Home ─┬─► Patient page ─► Visit (simulation) ─► Debrief ─► Milestone overlay? ─► Up next (Patient page / Rotations / Shifts)
        ├─► Rotations (Current | All) ─► Patient page ; ─► Rotation overview modal ; ─► Switch modal
        ├─► Shifts (locked path | board) ─► Patient page (shift) ─► Visit ─► Debrief ─► Back to shifts
        ├─► Progress (Skills | Visit history | Certificates and habits) ─► Debrief ; ─► E-portfolio
        ├─► Library
        └─► Settings ─► Plans ─► Checkout ─► Welcome / Trial started ; Settings ─► E-portfolio ; Sign out
  Overlays anywhere: trial offer · upgrade:<kind> · paused warning · voice · start over · switch · rotation overview · certificate · sign out · competency panel · charge nurse chat · tour
Admin (#admin)
  Overview · Rotations (list ─► editor: Details | Patients | Look | Reading | Preview) · Certificates · Show me around · AI prompt · Learners · Cohorts · Plans · Settings · Review · Publish
  Hidden (feature flags): Cases · Shifts · Materials · Debriefs
```

## 6. State model (prototype) [IMPLEMENTED]

`useApp()` exposes `learner`, `setLearner`, `route`, `go(page, id?)`, `view` (transient UI state, persisted in history), `setView(partial)`, `useView(key, default)`, and actions `start(patientId, force?)`, `pause(patientId, where)`, `finish(patientId, quality)`, `load(learner, route, view?)` (dev). All view keys are listed in [DATABASE_SCHEMA.md §6](DATABASE_SCHEMA.md#6-client-view-state-not-persisted-server-side).

Production [PROPOSED]:
- Server state via a thin fetch layer with caching (no state library; `useSyncExternalStore` or context + `fetch`).
- Optimistic updates only for settings toggles; visits, payments and content changes wait for the server.
- `view` keys become URL params (tabs, filters) or local component state (modals).

## 7. Content pipeline

1. Authors edit in Admin (draft) → review → publish → a **content version** is frozen.
2. `GET /api/content` returns the published version: rotations (with looks, objectives, reading, target, live), patients (learner-facing fields only), first shift, materials, certificate wording, tour setup, onboarding lists, AI prompt template.
3. Learners keep the version they started for an in-progress visit [AGREED]; a new version applies on next load.
4. Faculty-only data (diagnoses, case ids, QA) served only to staff (`/api/admin/*`).
5. Rotation JSON import/export (`content/rotations/*.json`, format 09 §2a) and `cases.json` export stay as Admin tools.

## 8. Simulation bridge [AGREED interface, transport NEEDS CLARIFICATION]

> **Update, 30 Nov 2026:** the simulation has since been redesigned and built (`src/simulation/`), with the professor inside it. In the prototype the bridge is three callbacks (`onStop`, `onExit`, `onFinish`). What exists now: `docs/SIMULATION_IN_ONCALL.md` and `docs/simulation/`. Open questions about it: `docs/DEVELOPER_DECISIONS.md` §2 (S1 first).
OnCall launches the simulation for `(learnerId, patientId, phase, attemptNo, helpLevel, triesPerStep, voice)` and receives events:

| Event | Payload (min) | OnCall does |
|---|---|---|
| `attempt.started` | attemptId, patientId, at | Mark practised day; set status "in visit" |
| `attempt.paused` | attemptId, where, thought?, at | Set `paused`; mark day |
| `attempt.closed` | attemptId, at | `paused.closedTab = true` (D18) |
| `attempt.resumed` | attemptId, at | Mark day; catch-up shown |
| `attempt.finished` | attemptId, at, record (answers, chart, conversation, time in case) | Score (answer key + AI for History/Documentation), create Attempt, run `finish` rules (week, certificate, milestones, shift seen), generate debrief |
| `attempt.abandoned` | attemptId, at | Clear paused; no attempt |

The prototype replaces the simulation with `screens/Visit.tsx` (1.8 s logo-trace loading, a "How did it go?" band picker excellent/strong/average/weak, **Finish the visit** / **Stop for today**, "Back to patient page") — dev-only, delete.

## 9. AI services [AGREED intent, PROPOSED shape]
| Service | Input | Output | Where shown |
|---|---|---|---|
| History scoring | conversation transcript + case question key | 60/30/10 parts, per-check results | Debrief History record |
| Documentation scoring | chart + gold standard key elements | 10 items Met/Partly/Missing, PDQI-9, accuracy deductions | Debrief Documentation record |
| Professor feedback | visit record + Breakdown + scores | whole-visit + per-skill feedback, "For your next patient" | Debrief |
| Ask your professor | a mistake + visit context | short answer | Debrief (AskProfessor) |
| Professor's guidance per competency | learner's scores | guidance lines | Competency panel |
| Nurse chat | learner state + page | routed answer (no clinical content) | Charge nurse |
| Progress "your own AI" prompt | template (Admin) + learner data | text to copy (no API call) | Progress |
All AI output must obey the language rules (no diagnosis outside debrief, no time, no EPA wording).

## 10. Delete before production [AGREED, `11_Backend_Handoff.md` §20]
Everything in `src/dev/` (demo bar, jump states, scenarios, brand sheet, justFixed, adminSync), the "How did it go?" picker in `Visit.tsx`, the Admin's "Viewing as" role switch and "Prototype: start again", the Admin overlay in `catalog.ts` (`fromAdmin`), `demoLearnerFromAdmin()` in `main.tsx`, the reloads in `dev/DemoBar.tsx` and `admin/Admin.tsx`, `admin/people.ts` illustrative records, `scripts/admin-sync-plugin.mjs`, the "Show a declined card" link in Checkout, the `#report-<id>` legacy route (if confirmed dropped), the dead Portfolio export in `Progress.tsx` (~line 454).

## 11. Non-functional requirements
- Accessibility: WCAG 2.1 AA, 44 px targets, focus visible, modals trap focus + Esc + restore focus + lock page scroll, `aria-live` for nurse replies and validation, reduced motion honoured.
- Performance [PROPOSED]: LCP < 2.5 s on 4G for Home; content bundle cached by version.
- Privacy: diagnoses never in learner payloads before the debrief; staff search of learner email is personal data (audit log). The user's personal data never in URLs.
- Browser support [PROPOSED]: last 2 versions of Chrome, Edge, Safari, Firefox; iOS Safari 16+.
