# Admin → Review and Publish

Prototype: `src/admin/Publishing.tsx`, `admin/diff.ts`, `admin/saveFile.ts`. Brief §7d. Routes `#admin-review`, `#admin-publish`.

## 1. Review
- Tabs with counts: **Waiting** · **Drafts** · **Sent back** · **Approved** ("Approved, not yet published").
- Change card: area name, who made it, status, the before/after lines learners would see, checks on it, link to open the area.
- Author: **Send for review** (one) / send all; sent back → reviewer's note + **Send for review again**.
- Reviewer/Admin: **Approve** (disabled with blocking problems or own change) · **Send back** (note required).
- Empty state per tab.

## 2. Publish
- Checklist: nothing to fix; every change approved (what's still waiting, link to Review).
- **What changes for learners**: every before/after line since the last publish.
- **Publish version N** (Reviewer/Admin only) → confirmation → saves a copy of what learners see, adds a line to **Versions** (who, when, what), clears the change list.
- **Discard all changes** (confirmation) → working copy back to the live version.
- **Export `cases.json`** from the published version or the working copy, exactly the 09 §2 shape; diagnoses and case ids never included. (Prototype downloads ask for confirmation in the artifact viewer.)
- States: ready · blocked by problems · nothing to publish · published.
- Prototype only: "Start again from the original content".

## Backend
`/api/admin/changes*`, `/api/admin/publish` (server re-runs `rules.ts`; 409 when blocked), `/api/admin/discard`, `/api/admin/versions`, `/api/admin/export/cases.json`.
