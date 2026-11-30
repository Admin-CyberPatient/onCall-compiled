# Plan for 13 Nov 2026

Set by Samyak at the end of 12 Nov (published prototype at v45). Work through these one at a time; push to GitHub only once Samyak is happy with all of them.

## Samyak's list
1. [x] **Phone pass.** Every page and state at 390; fix what breaks. *Built 12 Nov, waiting for Samyak's review (06, 12 Nov, Phone pass).*
1b. [x] **Responsiveness pass (Samyak, 12 Nov).** Every state at 320, 768, 880, 1024 and 1280; fix what breaks. *Built 12 Nov, waiting for Samyak's review (06, 12 Nov, Responsiveness pass).*
2. [ ] **Debrief breakdown.** Rework the Breakdown tab. *On hold (Samyak, 12 Nov: "skip debrief for now"). Open question: fixes first, an answer-key checklist, or polish only?*
3. [ ] **Payments.** Walk Plans, Checkout, the upgrade prompts and what free learners hit, end to end.
4. [ ] **Simulation and the professor.** Rebuild the simulation in the prototype so Samyak can work inside it, with the professor overlay on top (look and feel).
5. [ ] **Professor in more places.** From onboarding on, make it clear that the charge nurse and the professor are both there to help.
6. [ ] **Team review.** Show the team, collect feedback, add or remove what they ask for.

## Added by Claude
7. [ ] **Docs catch-up.** Bring 02 (pages and flows), 11 (backend handoff) and 09 (content contract, where relevant) up to date with 12 Nov's changes: the debrief source tag, the sticky bars, the shift endings, no sign-off patient (13 Nov), the AI prompt overlay.
8. [x] **Update CLAUDE.md.** Done 12 Nov (app-v2, 5180, v2 link, push plan).
9. [ ] **Two open questions.** Do free learners see the whole patient chart? The "About 1 week" fix for "More than 6 hours".
10. [ ] **Patient page tag.** Should the patient page header get the same Rotation / Shift tag as the debrief?
11. [ ] **Out-of-date demo states.** Prune or fix jump states that describe dropped features (e.g. DB8 "leads into the shift report").
12. [ ] **Admin chat sync.** The open tour-places entry in `13_Sync_Log.md`.

## Pushing (two pushes, Samyak 12 Nov)
13. [x] **First push done 12 Nov** (commit 174e1fb on `main`, pushed as Admin-CyberPatient; 369 files, ~23 MB; `.gitignore` leaves out node_modules, dist, app/, the archives, reference portraits, design-canvas scripts). **Ready for the first push (done 12 Nov):** prototype controls hidden on load; developer guide `DEVELOPERS.md`, `docs/current/15_Backend_Integration.md`, README, AGENTS and app-v2 README updated.
    **First push: a snapshot of what's there now,** so the developers can start on it. Only when Samyak says go ("don't push just yet", 12 Nov). The folder isn't a git repository yet: decide what goes in (app-v2 and docs; probably not `app/`, the archives or the reference portraits), add a `.gitignore` (`node_modules`, `dist`, screenshot folders), then commit and push to Admin-CyberPatient/OnCall3.5.
14. [ ] **Second push** once the items above are done. Samyak keeps working after the first push and pushes the rest then.

Found on 12 Nov: `gh` isn't installed, and the private repo answers "not found" until someone signs in. Git Credential Manager is installed, so the first push will open a GitHub sign-in window for Samyak.
14. [ ] **Before the next push: prototype controls hidden on load again.** Paused 12 Nov at Samyak's request ("get rid of the rule… just while we're working here… before we push it, you can add that rule back"). In `dev/DemoBar.tsx` go back to `useState(false)` with no storage (the comment there says so), and undo the line in 08 and CLAUDE.md. Decide then whether a fresh load should still start on the newest fix (`dev/justFixed.ts`) or on Home.
