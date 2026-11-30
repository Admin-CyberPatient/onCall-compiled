# Admin → Certificates, Show me around, AI prompt

Prototype: `src/admin/Admin.tsx` (Certificates section), `admin/Tour.tsx`, `admin/AiPrompt.tsx`, `data/aiPrompt.ts`. Brief §7h, §7j, §7k.

## 1. Certificates (`#admin-certificates`)
- Edits the wording every certificate shares: heading (`title`), award line (`rule`, may contain `{target}`), the two stamp lines (`stampTop`, `stampMain` — the "On call" stamp, so renaming it to "shifts" (S1) is one change).
- Optional **title per rotation** (≤40 characters fits one line).
- **Preview** by rotation, with or without the stamp.
- Content → goes through review ("Certificates"). Rule 24. Learner site's certificates (e-portfolio, Progress, Debrief, certificate pop-up) use it.
- The habits index on certificates (S8) waits for S7.

## 2. Show me around (`#admin-tour`)
- One tab per learner page: Home, Rotations, Shifts, Progress, Library, Patient page, Debrief, Settings (and Plans) — with stop counts.
- Per page: **First-visit tip** (empty = none) and **tour stops** in order. Each stop: a place from that page's list (`TOUR_PLACES`; places hidden on phones marked "desktop only") + one line. Move up/down, remove; **Add a stop** takes the next unused place. **Go back to today's tour** restores the default.
- **Preview**: tip bubble and tour card as the learner sees them, stepping through stops.
- One change "Show me around" (before/after per page). Checks: rule 28 (and 19, time words).
- New places need a `data-tour` anchor in the code first.

## 3. AI prompt (`#admin-ai`)
- The template for Progress → "Go deeper with your own AI" in a text box; **placeholders** you click to insert: `{scores}`, `{target}`, `{visits}`, `{rotations}`, `{focus}`, `{change}`, `{data}`, `{d}` (see `data/aiPrompt.ts` for meanings).
- **Preview** with a sample learner; **Go back to the original wording**; rule 30 checks (no diagnoses/patient names, required placeholders [verify]).
- One change "AI prompt".
