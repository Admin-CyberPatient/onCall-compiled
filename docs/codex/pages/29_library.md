# Library

Prototype: `src/screens/Library.tsx` (parts: `components/LibraryParts.tsx`, styles: `components/library.module.css`), content from `data/library.ts` + `data/library.json`. Jump states **LB1–LB13**. Routes `#library`, `#library-c.<collection slug>`, `#library-a.<article slug>` (production `/library`, `/library/c/:slug`, `/library/a/:slug`).

## A. Page information
| | |
|---|---|
| Purpose | CyberPatient's teaching library (articles and videos) inside OnCall. Supplementary: nothing here is required. |
| Roles | All learners. |
| Entry | Nav Library; Home/Rotations materials tiles and "Open Library"; Your first week; competency panel reading; the debrief's Reading tab. |
| Exits | Links inside articles (new tab). |

## B. Layout
**Library home.** Frame, eyebrow "Library", h1 "Library". First-time note (soft box) + **Got it** (`librarySeen`). Search box (`data-tour="libsearch"`). Card **For {rotation}** (`data-tour="libshelf"`): rotation select (default: current); left "Rotation materials" (the rotation's study materials, not clickable); right "From the library" (article rows, each "Helps with {skill}"). **Collections** (`data-tour="libcollections"`): cards, 3 across (2 under 1100px, 1 under 720px): name, "{n} articles", up to three collections inside then "{n} more", Open. **Other professions**: same cards.

**Search results** replace everything under the box. Heading "{n} articles for “{q}”" (`role="status"`); All / Video / Reading filter only when both kinds match; rows show the collection path instead of the opening line; first 40. Empty: "Nothing for “{q}”" + hint + Clear search.

**Collection.** Crumbs Library › parents › name. h1 name, subtitle "{n} articles". "In this collection": cards for child collections. "Articles" (or "Also here"): rows = icon (play or document), title, opening line (one line, hidden on phones), "Video · 3 videos · 4 sections", chevron. Filter as above.

**Article.** Crumbs to the article; eyebrow = its collection; h1 title. Card (max 760px): tag Video or Reading + size; sections (h2 + blocks: text, video, image); Previous / Next within the collection it was opened from. Contents list "In this article" (sticky, right, 260px) when 3+ named sections; under 1100px it is a fold above the article. The current section is marked as you scroll.

**Pictures.** Home collection cards: cover across the top, 16:9, `object-fit: cover`; three covers side by side when the collection has `covers` instead of `cover`; a tile with the Library mark when it has neither. Collection page: the cover beside the title (128x80; 88x56 on phones). Collections inside a collection: a 64px picture beside the text only when at least one of them has a cover, else text only. Article rows: a 64x48 slot (56x42 on phones) with the article's `thumb`, or a Video tile (dark, play mark) or Reading tile (soft, document mark); a video with a thumbnail carries a small play badge. All of these are decorative (`alt=""`); a picture that fails to load falls back to the tile.

## C. Rules
- Collections are the source's categories. Order and grouping: `01_Current_Rules.md` §13. Introduction to Simulation is not shown; empty collections are not shown.
- **Never a reading time.** Video = has at least one video; else Reading. Size = number of videos, then number of named sections (when more than one).
- The rotation shelf is by skill or presentation, never diagnosis. Search and browsing may show titles that name a condition.
- A section titled "Section" has no heading. A section the old site marked "Image requires recovery…" shows "Image unavailable" and no heading. An image that fails to load shows "Image unavailable".
- Video: a poster button (16:9) with the video's name when it has one; pressing it swaps in the player and starts it. If it fails: "This video can’t play here. Try again in a moment."
- Article HTML is cleaned to plain tags before it is rendered; links open in a new tab.

## D. NEEDS CLARIFICATION
Tagging by rotation and skill (and bringing back the Skill filter); whether the Other professions collections stay; broken and lost media; duplicates; whether rotation materials become library articles; continue reading / read marks. See `docs/current/04_Open_Questions.md` and `11_Backend_Handoff.md` ("The Library").
