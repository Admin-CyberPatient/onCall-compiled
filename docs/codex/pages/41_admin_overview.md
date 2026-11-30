# Admin → Overview (`#admin`)

Prototype: `src/admin/Overview.tsx`. Brief §7h, §7k.

## Purpose
The Admin's home: what needs attention.

## Sections (in order)
1. **Rotation cards row**: each rotation's icon, name, its check count or "Unpublished"; click → that rotation's editor.
2. **Counts**: To fix · Warnings · Waiting for review · Drafts — each links to Publish or Review. Empty texts: "Nothing to fix.", "No warnings.", "No unpublished rotations."
3. **Your unsent changes**: the viewer's drafts and sent-back changes, each linking to its area.
4. **Checks grouped by where they're fixed** (a rotation's reading, Shift settings, Certificates, …), worst first, three per group, each group linking to its page.
5. **Content jobs**: pool settings missing, empty pools, written debriefs (hidden while Debriefs hidden), rotations still on generic reading.
6. **Last three versions** ("When content was last published").

## States
All clear · problems · waiting for review · never published.

## Backend
`GET /api/admin/content` (+ problems) and `/api/admin/changes`, `/api/admin/versions`; counts computed server-side so every staff member sees the same numbers.
