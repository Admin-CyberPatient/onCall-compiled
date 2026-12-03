# 41 · Briefing packs

How the professor's briefing slides change after launch (Samyak, 3 Dec): "I will work with you in Claude Code, make the animation I want, and then upload whatever is needed… I'll never use the tools inside the authoring tool to make this work." So the Admin has no slide editor. A change is a **briefing pack**, made in Claude Code and uploaded on **Admin → Briefings**. The pack says where it goes. If it passes the checks, it is live at once.

The checker is `readPack` in `src/simulation/briefingEdits.ts`. If this doc and the code disagree, the code wins: fix this doc.

## For Claude Code: making a pack

1. **Start from what's there.** On Admin → Briefings → Packs, use **Download** for an existing pack. For the doctor's original words, use `src/simulation/foundations.json`: `sections[n-1].lecture` for the basics, and `rotations[].parts[]` for a rotation's part.
2. **Write the pack** in a folder of its own, such as `briefing-packs/<name>/`, outside `src/`. It has one `.json` file, plus any `.css` files, pictures or clips it names.
3. **Make it work on phone and tablet too (Samyak, 3 Dec: "whatever we make or upload has responsiveness for phone as well, phone and tablet").** Every pack with CSS says what changes on a phone and on a tablet, in `phone` and `tablet` (see Phone and tablet below), unless the CSS already fits both as it is.
4. **Check it** with the checker (`readPack`) and the type-check. Don't open a browser yourself (Samyak, 3 Dec): tell Samyak what to look at; he checks it in his own Chrome. His check: upload it in the Admin on the dev server, play it on Admin → Briefings as Desktop, Tablet and Phone, and play it in the Guided patient at 1280, 820 and 390 wide.
5. **Hand Samyak the folder.** He uploads all its files together, by dropping them in or choosing them.
6. **Wording:** slides and scripts follow the doctor's words (docs 30–33). New medical wording needs the doctor's check before it goes live. The briefing rules still apply:
   - general to the rotation, never about one patient's case (no diagnosis);
   - learner copy says "rotation" and "patient", never "case";
   - one sentence per script line.

## The file

```json
{
  "name": "Briefing 1 · Endocrinology · rise motion",
  "parts": [
    {
      "briefing": 1,
      "part": "Endocrinology",
      "patient": "jane-doe",
      "css": "motion.css",
      "slides": [
        {
          "title": "Slide title",
          "blocks": [{ "t": "ul", "items": ["First point", "Second point"] }],
          "lines": [
            { "text": "What he says while the first point lights.", "hl": [0] },
            { "text": "Then the second.", "hl": [1] }
          ],
          "motion": "rise",
          "css": ":scope h3 { color: #113358; }",
          "media": { "src": "diagram.png", "alt": "What the picture shows" }
        }
      ]
    }
  ]
}
```

A pack that changes one part can leave out `parts` and put that part's fields at the top level, beside `name`.

| Field | Required | What it does |
|---|---|---|
| `name` | no | How the pack is listed. If left out, the file name is used. |
| `briefing` | yes | Which briefing, 1–9 (the order on Admin → Briefings; 9 is Treatment, 3 Dec), or `"treatment"`. |
| `part` | no | `"basics"` (the default: every rotation) or a rotation's name, as listed under Part. A rotation that has no part for this briefing yet gets one. |
| `patient` | no | A patient's id or full name: only that patient's visits get this part. If left out, every patient gets it. |
| `slides` | at least one of these | Replaces **all** of the part's slides, in this order. |
| `documentation` | at least one of these | One slide (the same fields as a slide) on how to write this part up in the patient chart. It plays after the part's slides (3 Dec, Samyak: "one small slide that says how to fill out the chart for that section"). A basics part's documentation slide plays after the basics; a rotation's plays after that rotation's slides. |
| `after`, `alone` | rotation parts only | What the professor says to open the rotation's part: `after` when he has just given the basics, `alone` when he gives the rotation's part on its own. A list of sentences. |
| `scenes` | at least one of these | Scenes for slides the part already has, by slide title: `{ "Slide title": { "kind": … } }`. Adds scenes without restating the slides. |
| `css` | at least one of these | CSS for every slide of the part. Either the CSS text itself or the name of a `.css` file uploaded with the pack. |
| `phone`, `tablet` | with CSS | CSS for every slide of the part on phones or tablets only, as text or a `.css` file name. |

Each slide:

| Field | Required | What it does |
|---|---|---|
| `title` | yes | The slide's heading. |
| `blocks` | no | What's on the slide, in the same shapes as `foundations.json`: `p`, `h`, `ul`, `ol`, `flow`, `quote`, `formula`, `table`, `img`, `example`, `avoid`, `remember`. |
| `lines` | yes, or `script` | What he says, one sentence each. `hl` lists the points it lights (see below), or is `"all"` to light them in turn. |
| `script` | instead of `lines` | A plain list of sentences that light nothing. |
| `motion` | no | How it comes in: `slide` (today's), `fade`, `rise` (the title, then each point), `zoom` or `none`. |
| `css` | no | CSS for this slide only, as text or a `.css` file name. |
| `phone`, `tablet` | with CSS | This slide's CSS for phones or tablets only. |
| `media` | no | A picture or clip under the points. `src` is an uploaded file's name or an `https://` address; `alt` says what it shows. The prototype holds 1.5 MB per file. |
| `scene` | no | A Stage Show scene that opens the slide while the professor says its first sentences; the points take over when both have ended (3 Dec). See Scenes below. |

**Points are numbered from 0, in order across the slide's blocks:**
- each `ul`, `ol` and `flow` item;
- each `table` row;
- each `p`, `quote` and `formula`.

**CSS:**
- `:scope` stands for the slide: write `:scope li { … }`, not a bare `li { … }`.
- `@keyframes` work. Give them names of your own so they don't clash with the app's.
- `prefers-reduced-motion` is respected for the built-in motions. Custom CSS must add its own `@media (prefers-reduced-motion: reduce)` rule.
- A part's CSS comes before each slide's own CSS, so the slide's CSS wins.

## Scenes

Samyak, 3 Dec: the History taking Stage Show scenes (30 Nov) are "not overboard and not too subtle… use that as the template". A slide's `scene` plays under its title while he says its first sentence or two (`lines`, 1 to 4, default 1); he waits for the scene if he's quicker, then the points come in and light as usual. A Replay button by the title plays it again. With reduced motion, no scene. The code is `src/simulation/lectureScenes.tsx` (with the Stage Show kit in `src/simulation/stageshow/kit/`).

| `kind` | Items | What it shows |
|---|---|---|
| `builtin` | none; `name` instead | One of the eight History taking scenes: `why-history`, `symptom-to-diagnosis`, `chief-complaint`, `old-carts`, `causes-apart`, `background`, `review-of-systems`, `putting-together`. |
| `steps` | 1 to 6 | A checklist under `head` that ticks off item by item, with a count. |
| `chart` | 1 to 4, each with `text` | The patient chart (`head`, default "Patient chart"): each field (`label`) written in (`text`), then Saved. For documentation slides. |
| `columns` | 2 to 4 | Cards side by side (`label`), each lighting as its line (`text`) drops in. |
| `alert` | 1 to 5 | A red banner (`head`; without one, the first item is the warning) and what to act on as chips with their lines. |
| `focus` | 1, with `text` | One idea: its label, then its line word by word. |

An item is `{ "label": "…", "text": "…" }` or just a string (the label). **Every word in a scene comes from the slide:** a point's bold lead is its label and the first sentence after it its line, shortened with "…" where it's long. No new wording, no patient details.

## Phone and tablet

Learners use OnCall on phones and tablets as well as computers, so every slide must work on all three.

- **`phone`** applies when the screen is at most 640px wide: the simulation's phone layout. The slide is about 350px wide there.
- **`tablet`** applies from 641px to 1024px wide, which covers an iPad held either way up. The slide is about 680px wide there.
- **`css`** applies everywhere, and `phone` or `tablet` adds to it on those screens. Write `phone` and `tablet` like `css`, with `:scope`. They're wrapped in their media queries for you, so don't write the `@media` yourself.
- Part-level `phone` and `tablet` come before a slide's own, so the slide's own win.
- **The checker refuses** CSS that sets a fixed size wider than the slide on that screen, unless that screen has its own CSS. The limits are about 320px on a phone and 640px on a tablet. The sizes checked are `width`, `min-width`, `flex-basis`, `left`, `right`, margins, `grid-template-columns` and `translate`. It also refuses `phone` CSS that is itself too wide.
- **CSS with neither `phone` nor `tablet` gets a warning,** not a refusal: colour or timing changes need neither. Look at it as Phone and Tablet anyway.
- **Rules of thumb:**
  - use `%`, `fr` and `max-width` rather than fixed px;
  - keep movement distances small on a phone;
  - shorten or stagger less on a phone if a long list would take too long to come in;
  - pictures and clips already shrink to the slide's width.
- On Admin → Briefings, **Screen: Desktop · Tablet · Phone** plays the learner's player at that screen's real width, with that screen's CSS.

## The packs Claude Code has made

`briefing-packs/` (3 Dec) holds the drafts from the briefings review page, ready to upload, each checked with `readPack`:
- `documentation-basics/`: the basics' documentation slide for briefings 1 to 9, from the doctor's EPA lectures (Foundation of Clinical Competencies.docx) and doc 19 §2.
- `scenes-basics/`: scenes for the basics already in the app, by slide title: briefing 1 gets the eight History taking scenes, the rest are drawn from each slide.
- one folder per rotation: its draft parts for briefings 3 to 8 and Treatment (9), each with that rotation's documentation slide where doc 38 has one. Where it has none, the last slide adds "Document it the way we covered in the basics." Parts 1 and 2 are already in the app, so their packs only add the documentation slide.

They are drafts: the new wording needs the doctor's check (docs 37 to 39) and a recording (Remake audio) before learners hear his voice. They are rebuilt from the review page's sources by `packs.py` in Claude Code's working folder; edit the docs, not the JSON.

## In the Admin

Admin → Briefings was rebuilt on 3 Dec (Samyak: "very confusing… I don't know what off means… the animation… doesn't look like the ones we made for inside our simulation. The old cards table is not there"). It's built around the learner's own player, so what plays there is what learners get.

- **Pick a briefing, then the basics or one rotation.** The basics play alone; a rotation plays only its own part, opened by its title slide (Samyak, 3 Dec: "When I'm looking at the basics, I only see the basics. When I'm seeing rotation specific stuff, I only see the rotations"). Learners still get both, as `docs/simulation/12-briefings.md` says. "As seen by" appears when a pack is for one patient.
- **The player** is the simulation's own, in a frame (`src/admin/BriefingFrame.tsx`, the app opened at `#briefing-frame`): the same slides, tables, scenes, highlights, captions and voice, in the rotation's colour. Screen: Desktop, Tablet or Phone gives the frame that screen's real width, scaled to fit. It starts paused; press play to hear him.
- **Slides and script, under the player.** Click a slide to go there. The script shows what he says on the slide that's showing, the sentence he's on marked "Now", which points each sentence lights, and whether it's recorded. Remake audio works on the slide or the whole briefing.
- **Showing: Live for learners | With the drafts.** Live is what learners get today. With the drafts plays Claude Code's drafts for this briefing too, in the Admin only.
- **Drafts: not live yet.** Live is what the doctor and professor approved. Drafts are what Claude Code wrote from their notes: documentation slides, the animations, and rotation parts for briefings 3 to 9. They go live **by group**, one row each: **Make the basics live**, **Make all of Cardiology live**, and so on (Samyak, 3 Dec: "make basics live, make all of gastroenterology live… I don't think [every page] is needed"). Have the doctor check the wording first. **Take it off** makes a group not live again. There's no need to upload them. (Inside, each pack is still kept per briefing part: `draft-<folder>/<briefing>/<rotation or basics>`.)
- **Change a briefing: upload a pack** is at the top, under the title (drop the files on it or Choose files). The uploaded packs are listed at the bottom (Live / Not live, Show, Download, Remove).
- Nothing is edited on the page: slides, script, highlights, scenes and CSS change only by packs.

## What happens on upload

- **The pack is checked before anything is saved.** If anything is wrong, the whole pack is refused with one sentence saying what and where. For example: no `briefing`, an unknown rotation or patient, a slide with no script, an unknown block type, or a named file that wasn't uploaded.
- **Warnings don't stop the upload:** a picture with no `alt`, a sentence lighting a point the slide doesn't have, or a chosen file the pack doesn't name.
- **Packs apply in upload order:** where two packs change the same part, the later one wins.
  - **Not live** keeps a pack without using it.
  - **Remove** deletes it.
  - **Download** gives the pack back, with its CSS written in.
- **Learners see it on their next visit.** Their slides, the script he reads and the points it lights all come from the pack.
- **New sentences need a recording.** Until Remake audio is run, they play in the browser's voice. In the prototype, Remake audio only marks them as recorded (11, "Briefing audio").
- **Prototype limits:** packs live in browser storage, at most 3 MB per pack, about 5 MB for the whole Admin. In production, packs go to the content API and media to a file store, and the server checks the CSS (11 §18).
