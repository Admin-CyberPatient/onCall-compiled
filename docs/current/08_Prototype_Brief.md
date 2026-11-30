---
title: OnCall interactive prototype brief
updated: 2026-11-09
status: Current. Everything agreed for the first interactive build. Rules themselves live in 01_Current_Rules.md.
---

# Interactive prototype brief

## What it is
A clickable prototype of every OnCall screen outside the simulation, used to choose the design system and to test the flows before the developers port it.

- Local: `app/` (React 18 + TypeScript + Vite, CSS Modules plus CSS variables). Run `npm run dev` in `app/` (port 5173).
- **New prototype, `app-v2/` (11 Nov, Samyak: "create a copy of the prototype. Leave the old one alone").** Everything designed on the canvas up to v88, with its animations: onboarding and Your plan, sign up and sign in, the trial offer on Home, Plans in the Settings layout, Stripe-style checkout, upgrade moments, debrief (patient header, Up next, How to score higher, Breakdown), milestone overlays, Home, Shifts, Rotations, Progress, patient pages, Settings. Run `npm run dev` in `app-v2/` (port 5180, `oncall-v2` in `.claude/launch.json`); type-check with `npx tsc -b` there. `app/` is kept as it was and is not edited. **The Admin moved with it (11 Nov, Samyak: "Yes, move Admin"):** `oncall-admin` in `.claude/launch.json` now runs `app-v2/` on port 5181 (same port as before, so content already saved there carries over). **Admin edits show in the learner app on any port (Samyak: "whatever changes I make in the admin are also reflected inside the app"):** in local dev every app-v2 server shares the Admin's saves through `app-v2/.admin-sync.json` (`scripts/admin-sync-plugin.mjs`, `src/dev/adminSync.ts`), and an open learner tab reloads itself within about 2 seconds of an Admin save. Not in the published build.
- Published (private): https://claude.ai/artifact/YN1KzEQgLw5J3h32Rv9Ch1 (old prototype, `app/`)
- **`oncall/` published (private, 30 Nov): https://claude.ai/artifact/1acRoAGuNJ3mZwzZ5YCwXr** ("OnCall prototype (with the simulation)", no capabilities). app-v2 plus Daniel Carter's simulation. Same steps as below, run in `oncall/`; title line `<title>OnCall prototype (with the simulation)</title>`; `root` = `oncall/dist`, every file in `dist/` except `index.html` and `publish.html` in `files`. That is 393 files (the simulation adds `audio/prof/` and `sim/`), over the 255-per-call limit: publish the first 250, then publish the same page again with the rest.
- **`app-v2/` published (private, 11 Nov): https://claude.ai/artifact/HWirtyJovhjAzpz2iUjhBw** ("OnCall prototype v2", `downloads` capability). Same steps as below, run in `app-v2/`; the title line written into `dist/publish.html` is `<title>OnCall prototype v2</title>`; publish with `root` = `app-v2/dist` and every file in `dist/` except `index.html` and `publish.html` in `files` (brand, rotations, patient portraits, the library pictures, and all three nurse pictures: `nurse-avatar.png`, `nurse-cut.png` and `nurse.png`, the last one for her tile on Show me around, 24 Nov). In the artifact the learner site and the Admin (`#admin`) are one page, so Admin edits show after Back to the learner site (it reloads); the dev-only sync isn't needed there.
- Not pushed to git (Samyak's call, 8 Nov). The folder isn't a git repository.

## Check and publish
1. Type-check: `npx tsc -b` in `app/`. Not `npx tsc --noEmit -p .`, which checks nothing because the root tsconfig only holds project references.
2. Check the change at 1280 and 390 in the dev server. After a risky change, open every jump state in the demo bar and make sure none is blank.
3. Build the one-file version: `npm run build:single` (runs `tsc -b` first, writes `dist/index.html`).
4. Strip the page shell (the Artifact tool adds its own), from `app/`:
   ```
   python -c "import re;p='dist/index.html';s=open(p,encoding='utf-8').read();s=re.sub(r'<!doctype html>|</?html[^>]*>|</?head>|</?body[^>]*>|<meta[^>]*>|<title>.*?</title>','',s,flags=re.I|re.S);open('dist/publish.html','w',encoding='utf-8').write('<title>OnCall prototype</title>\n'+s)"
   ```
5. Publish `app/dist/publish.html` with the Artifact tool, same file path, so it updates the same artifact. The artifact declares the `downloads` capability (since 9 Nov, so the Admin's Download JSON and cases.json export work in the viewer): leave `capabilities` out when publishing, which keeps it; never pass `{}`, which removes it.
6. Comments on the published page: read with `ArtifactComments`, reply in their own thread, don't resolve.
7. **Design canvas (11 Nov):** every jump state is also on a Claude Design canvas, "OnCall screens" (https://claude.ai/artifact/TEQPW1nAi4Hi7eYao8PneT), all on one page with the sections in rows that read left to right (Start here at the top left is the contents list), every board clickable, 1280 wide, light mode, default design system. To refresh it: with the dev server running, `node scripts/design-canvas/capture.mjs <out>` then `node scripts/design-canvas/build.mjs css` and `boards <css url>` (it captures the rendered markup and styles, so screens match the site). Edits Samyak makes there are carried back into `app/` by hand; the canvas is never the source of truth. `build.mjs` still writes one page per section; after a rebuild, run `scripts/design-canvas/onepage.mjs`, then `widepack.mjs`, then the link scripts again.

Demo tips: hot reload resets the learner to the default scenario (`paused`). Hash routes are `#home`, `#patient-<id>`, `#debrief-<id>`, `#progress`, `#account`, `#portfolio`, `#brand` (the brand sheet); pop-ups open through the view state (`cert:<id>`, `switch:<id>`, `preview:<id>`).

## What Samyak asked for (8 Nov)
1. All screens, interactive, as a website.
2. A design-system switcher with A to E (as on the canvas).
3. Real patient images where they exist; missing ones show initials.
4. Cases organised into rotations, with learning objectives accurate enough to show doctors and professors.
5. A learner-state selector like the old mockup, covering every state in the screen map.
6. All interactions, plus some animation options.
7. Charge Nurse D (`00-reference.png`) as the nurse.
8. No simulation interior: only the patient page before and the debrief after.
9. Keep the current design: build from `app/` itself (its components and `src/styles/themes.ts`); the old OptC and X3-Mode canvas files are history (Samyak, 10 Nov).

## Structure (for the developers)
- `src/components/`: presentational pieces with typed props: Shell (side nav, This week), basics (buttons, tags, icons, portraits, modal, side panel), Radar and StatRow, Patient cards, Results, Breakdown (answer-key breakdown), Certificate, RotationIcon, Logo, VoicePicker (doctor's voice with spoken previews) and InfoTip (the "i" button that explains a stat: hover, tap or keyboard).
- `src/screens/`: pages that read state through `useApp()` (Home, Rotations, OnCall, Progress, Library, Settings, patient page, debrief, onboarding, plan, sign-up, plans, checkout) plus the nurse layer and shared overlays.
- `src/data/`: `cases.json` (no diagnoses), `catalog.ts` (helpers: status, phase lock, best attempt, rotation averages), `content.ts` (debrief copy, reading, nurse lines, onboarding options), `breakdowns.ts` (answer-key breakdowns), `rotationLook.ts` (rotation icons and colours). The full contract is `09_Content_Model_and_Authoring.md`.
- `src/styles/themes.ts`: the eight token sets (first ported from OptC), written to CSS variables at runtime.
- `src/dev/`: demo bar, learner scenarios and the state presets. Nothing else imports from here.
- Routing is a plain hash (`#home`, `#patient-adha-hunt`, `#debrief-nino-akobia`). Settings is `#account` because `#settings` is reserved by claude.ai.

## Demo bar
**Condensed 18 Nov (Samyak: "way too crowded… I have to scroll"):** the bar reads Desktop / Tablet / Phone · Learner · Jump to state (with Student debriefs at the top) · Debrief: Current / Coached · Admin · Go to fix · Copy page · More · Hide. More holds Plan, Brand colour, Mode, Open the competency map and Replay the hover hint. The map's Line / Wedges switch is gone. At 700px or less, Admin, More and Hide stay pinned right and Go to fix / Copy page drop out. Fits at 1280 without scrolling.

**Paused for now (12 Nov, later): open by default and remembered while we work; the rule below comes back before the next push (14, item 14). Start-up and the Just fixed list: see `dev/justFixed.ts`.** **Hidden on every load (12 Nov, Samyak: "always start the prototype with the controls off… if people click on the prototype controls, they can activate it").** A small Prototype controls pill sits in the top-right corner, where Hide sits in the open bar (Samyak, 12 Nov: "put the prototype control button on the top right"); Hide is pinned to the bar's right edge so it stays visible. It isn't remembered between visits. Capture scripts click it first.

**Trimmed 12 Nov (Samyak: "hide the design system type… remove the nurse chip as well as motion. Motion should always be lively"):** the bar now has Brand colour, Mode, Learner, Plan, Jump to state, Admin / Learner site and Hide. The design system is fixed to F2 · Calm, tinted and motion to Lively; nurse tips stay off (jump states that need them still turn them on). The table below is the older full list. **Screen (12 Nov, Samyak: "desktop, tablet, and phone… it persists until I change it back"):** Desktop / Tablet / Phone buttons first in the bar. Tablet (768×1024) and Phone (390×844) run a second copy of the app in an iframe made from the page's own HTML (`srcdoc`), so media queries apply; the bar drives it through `window.__oncallDemo` (`dev/DeviceFrame.tsx`, `FrameBridge` in `main.tsx`). Switching carries the learner and page across. Remembered in localStorage (`oncall-demo-device`). The "Prototype" title left the bar so everything fits at 1280.

| Control | What it does |
|---|---|
| Design system | A Airbnb, C Mintlify, D Notion (finalists); B IBM Carbon, E Vercel, Wireframe (comparison); Intercom, Oura (dropped). Remembered per browser. |
| Learner | 20 scenarios, from a new learner to a used-up on-call pool. The default is `paused` (Respirology signed off, Gastroenterology in progress with Adha Hunt paused). |
| Plan | Premium, Free, Trial, Institution. |
| Jump to state | Any of the 134 screen-map states by ID (HM4, OC10…). Some show a hint, such as "Press Play". |
| Motion | Calm (default), Lively, None. Reduced motion always turns it off. |
| Nurse tips | Shows the first-time tip on each page. Off by default so screens stay clean. |

## Decisions made while building
- Phone nav: six items fit in the bottom bar at 390, so no menu button.
- The nurse's status bubble is hidden on phone; the avatar and chat stay.
- Onboarding: the nurse's reply to an answer replaces her "why" line in the speech bubble, so it's visible without scrolling.
- Milestone overlays appear over the debrief as soon as it opens. Closing them shows the debrief.
- The simulation placeholder lets you pick how the visit goes (Strong, Average, Weak) so every outcome can be demoed.
- Example prices by region (`app/src/data/pricing.ts`), e.g. CA$19 a month, CA$149 a year (save 35%); the saving is worked out per region, so it differs a little (UK 34%). Not real prices.
- Institution example: "Western Health Sciences" (placeholder).

## Not covered yet
- Inside the simulation (SM2 to SM7: professor overlay, mistakes, break nudge, stopping).
- Landing page, Library content, forgot password, email verification, notifications (all marked later).
- Debrief copy is written for 7 patients (Adha Hunt, Shadi Maha, Nino Akobia, Jack Robinson, Charlotte Heys, Ali Abbas, David Mason). Others use a clearly generic template.

## For faculty review
- `07_Rotation_Curriculum.md`: rotation order, objectives, shift pools.
- The debrief copy in `app/src/data/content.ts`.
- Data issues found: Daniela Alcon is recorded as male in an OBGYN case; Hannah Collins, Michael Brown and Eva Spencer sit in categories that don't match their cases; Endocrinology only has thyroid cases.

## Debrief-only preview (17 Nov)
A second artifact for people who should only read debriefs: https://claude.ai/artifact/PUxQK8c45bbgu7FQUAJanL ("OnCall debrief preview"). Same code; build with `npm run build:debrief` (output `dist-debrief/index.html`), strip the page shell into `dist-debrief/publish.html` with the same command as the main publish (title `OnCall debrief preview`), and publish that file to the URL above. In dev, `?debrief-only` turns it on. Its bar has only the patient list; nothing outside the debrief opens. Republish it whenever a debrief change should reach it. Pass the images it uses as `files` (published path → `public/...`): the seven debrief patients' portraits, the shift patients in the "Next on your shift" bar (jack-robinson, charlotte-heys, ali-abbas, nino-akobia, larry-simpson, mary-washington, diane-james, alicia-bolts, john-oak, lita-damokosh, andrew-evans) and `nurse-avatar.png`; without them the portraits are blank. It is also on GitHub at Admin-CyberPatient/oncall_debrief (built files; local copy `OnCall/oncall_debrief/`): after a rebuild, copy `dist-debrief/` there minus `publish.html`, commit and push.

## Simulation prototype (24 Nov)
`simulation/` is its own app and its own private artifact: https://claude.ai/artifact/AHE23Vp21KyH6QypBt8uKG ("CyberPatient simulation prototype"). From `simulation/`: `npm run build:single`, strip the page shell into `dist/publish.html` with the command above (title `CyberPatient simulation prototype`), then publish that file with `root` `dist` and the 13 images in `dist/sim/` as `files` (`sim/<name>` → `sim/<name>`). No capabilities.

