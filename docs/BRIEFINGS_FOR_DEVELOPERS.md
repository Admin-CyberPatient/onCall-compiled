# Briefings: how they work, and how to build them (3 Dec 2026)

The professor's **briefings** are short slide talks he gives inside the visit: the slides, what he says, the points that light up as he says them, and a short animated scene that opens a slide. This page explains the whole system for developers: where the content comes from, how it changes after launch, the player, the Admin page, and what production needs. In the code a briefing is still called a "lecture" (`lecture.tsx`, `lectureStore.ts`).

Read alongside:
- [`simulation/12-briefings.md`](simulation/12-briefings.md): **when** each briefing plays (phases, pages, first rotation vs a later one, saved places). Those rules aren't visible from the screen.
- [`current/41_Briefing_Packs.md`](current/41_Briefing_Packs.md): the **pack format**, field by field. If this page and the checker (`readPack`) disagree, the code wins.

## 1. What a briefing is made of

There are **nine briefings**, one per part of the visit: 1 History taking, 2 Physical exam, 3 Emergent care, 4 Differential diagnosis, 5 Laboratory tests, 6 Working and final diagnosis, 7 Patient management, 8 Send home and follow-up, 9 Treatment.

Each briefing has up to two **parts**:
- **The basics**, the same in every rotation (written by the doctor).
- **A rotation's part**, for example Cardiology's (from the professor's notes). Played after the basics the first time, on its own in a later rotation (12-briefings §4).

Each part is a list of **slides**. Each slide has:
- `title` and `blocks`: what's on the slide (paragraphs, lists, flows, **tables**, quotes, formulas, pictures).
- `lines`: what he says, one sentence each. Each sentence's `hl` lists the **points** it lights (points are numbered from 0 across the slide's list items, table rows and paragraphs; `pointsOf()` in `foundations.ts`).
- Optional: `motion` (how the slide comes in), `css` / `phone` / `tablet` (styling), `media` (a picture or clip), `scene` (the opening animation).

A part can also end on a **documentation slide**: how to write that part up in the patient chart.

Types: `Foundation`, `Slide`, `Line`, `DeckSlide`, `RotationPart` in `src/simulation/foundations.ts`; `SceneSpec`, `BriefingPack`, `BriefingEdits` in `src/simulation/briefingEdits.ts`.

## 2. Where the content comes from

```
docs 32 / 33 (doctor's and professor's words)
        │  npm run foundations:build
        ▼
src/simulation/foundations.json          ← what ships, as the doctor approved it (ORIGINAL)
        │
        │  + briefing packs (uploaded in the Admin), applied in upload order
        ▼  applyBriefingEdits(ORIGINAL, edits, patientId)
what the learner sees
        │  deckOf(foundation, rotation, mode, part)
        ▼
the deck the player plays (title slides + basics + rotation part + documentation slides)
```

- **Never edit `foundations.json` by hand.** It's rebuilt from the docs.
- **After launch, nobody edits slides in the Admin.** Samyak's rule (3 Dec): changes are made in Claude Code as a **briefing pack** and uploaded on **Admin → Briefings**. The Admin has no slide editor on purpose.

## 3. Briefing packs (how briefings change after launch)

A pack is a folder: one `.json` file plus any `.css` files, pictures or clips it names. Full format in doc 41. In short:

```json
{
  "name": "Briefing 1 · Cardiology",
  "parts": [
    {
      "briefing": 1,
      "part": "Cardiology",
      "slides": [ { "title": "…", "blocks": [ … ], "lines": [ { "text": "…", "hl": [0] } ], "scene": { "kind": "steps", "items": [ … ] } } ],
      "documentation": { "title": "…", "lines": [ … ] },
      "scenes": { "Existing slide title": { "kind": "focus", "items": [ { "label": "…", "text": "…" } ] } }
    }
  ]
}
```

- **`readPack(files, rotations, patients)`** (`briefingEdits.ts`) checks a whole pack before anything is saved: refuse with one sentence saying what and where, or accept with warnings. It also refuses CSS that's too wide for a phone or tablet unless the pack gives `phone` / `tablet` CSS.
- **Packs apply in upload order.** Where two change the same part, the later wins. A pack can be for one patient only (`patient`).
- A part's `slides` replaces all its slides; `scenes` adds scenes to slides it already has, by title; `documentation` adds the documentation slide; `after` / `alone` are a rotation part's opening lines.
- Stored on `AdminContent.briefings` (`BriefingEdits`: `packs`, `slides` for audio state, `removedDrafts`).

### Drafts from Claude Code

`briefing-packs/` in this repo holds packs Claude Code has written (documentation slides for every briefing, scenes, and rotation parts for briefings 3–9). They're **drafts**: the new wording needs the doctor's check and a recording.

- `src/admin/draftPacks.ts` reads them at build time (`import.meta.glob`) and splits each into **one draft per part**, id `draft-<folder>/<briefing>/<rotation or basics>`, **not live** (`on: false`).
- On Admin → Briefings drafts go live **by group**: the basics, or one rotation (**Make the basics live**, **Make all of Cardiology live**, **Take it off**). `removedDrafts` still hides a draft for good, though the page no longer offers it.
- **Production:** these become packs the content API holds as not live, not files bundled into the app.

## 4. Scenes (the animation)

A slide can open on a short **Stage Show scene** while the professor says its first sentence or two (`lines`, default 1). He waits for the scene if he's quicker; then the points come in and light as usual. Replay button by the title. **No scene with reduced motion.** Samyak picked the 30 Nov History taking scenes as the template: "not overboard and not too subtle".

| `kind` | What it shows |
|---|---|
| `builtin` | One of the eight History taking scenes, by `name` (`why-history`, `old-carts`, …) |
| `steps` | A checklist that ticks off item by item |
| `chart` | The patient chart, each field written in, then Saved (documentation slides) |
| `columns` | 2–4 cards side by side, each lighting in turn |
| `alert` | A red banner and what to act on |
| `focus` | One idea, word by word |

Code: `src/simulation/lectureScenes.tsx` + `.css`, built on the Stage Show kit in `src/simulation/stageshow/kit/` (uses `lucide-react`). Rule: **every word in a scene is the slide's own.**

## 5. The player

`Player` in `src/simulation/lecture.tsx` plays a deck: slides, his voice, captions, points lighting with each sentence, scenes, the part switch, progress, Notes.

- **Voice:** a sentence plays its ElevenLabs recording if one exists (`lectureClips.ts` maps exact sentence text → file in `public/audio/prof/lectures/`); otherwise the browser's speech reads it. Editing a sentence's words means it needs re-recording.
- **Styles:** the simulation's CSS mounts while the player is open (`simStyles.ts`, `mountSimStyles(look, rotation)`), in the rotation's colour.
- Props used by the Admin: `embedded` (no close button, Esc and outside clicks don't close, no end button), `jump` (go to a slide), `onPlace` (reports slide, sentence, playing, ended).

## 6. Admin → Briefings

`src/admin/Briefings.tsx`. Built around the learner's own player so the Admin shows exactly what learners get.

1. **Change a briefing: upload a pack** (top). Drop or choose the pack's files; `readPack` checks them; if accepted, live at once.
2. **Pick** a briefing, then the basics or one rotation. The Admin plays **one part at a time**: the basics alone, or the rotation's part alone (`adminDeck` in `briefingFrameProtocol.ts`). Learners still get both (12-briefings §4). "As seen by" appears when a pack is for one patient.
3. **Showing: Live for learners | With the drafts.** The second plays the picked group's waiting drafts too, in the Admin only.
4. **The player in a frame.** An `<iframe>` of this same app at `#briefing-frame`, which renders only `src/admin/BriefingFrame.tsx` (see `main.tsx`). Desktop 1280 / Tablet 820 / Phone 390 wide, scaled to fit. The frame keeps the simulation's global CSS away from the Admin's.
   - Messages (`src/admin/briefingFrameProtocol.ts`, same origin only): page → frame `oc-brief-load` `{ f, rotation, part, start }` and `oc-brief-goto` `{ i }`; frame → page `oc-brief-ready` and `oc-brief-place` `{ s, k, ended, playing }`.
5. **Slides and script** under the player: click a slide to go there; the script of the current slide with the sentence he's on marked "Now", the points each sentence lights, recording state, **Remake audio** (slide or whole briefing).
6. **Drafts: not live yet**, one row per group (the basics, each rotation), with Make live / Take it off.
7. **Uploaded packs** at the bottom: Live / Not live, Show, Download (the pack back, CSS written in), Remove.

## 7. What's prototype only, and what production needs

| Piece | Prototype | Production |
|---|---|---|
| Packs | Saved in browser storage with the Admin's content (3 MB per pack, ~5 MB total) | Content API; media to a file store; server repeats `readPack`'s checks, including the CSS |
| Drafts | Bundled from `briefing-packs/` at build time | Packs stored as not live in the content API |
| Remake audio | Marks sentences as recorded; makes no sound | Generate the professor's voice for every new or changed sentence (ElevenLabs, his voice) and store the clip, keyed by sentence |
| Learner's place and what they've seen | `localStorage` `oc-briefings` | The learner's record on the server (12-briefings §7) |
| Admin player | iframe of the same app at `#briefing-frame` | Keep an iframe of the learner app's briefing route, or render the player directly once the Admin and learner app share styles |
| Custom CSS in packs | Scoped per slide in the browser | Sanitise on the server; only `:scope` rules, no external URLs |

Prototype-only, delete before production: the "Reset briefings" / "As a later rotation" bar buttons (12-briefings §8) and `Look → sample colour`.

## 8. Still missing: the professor's assets

**The repository doesn't have the professor's final assets. CyberPatient needs to add them.** What's here today is temporary:

- **Portrait and photos.** `src/assets/professor/` and `src/simulation/assets/` hold a tentative portrait (`professor-desk.webp`, `professor-avatar.webp`, and older crops). Replace them with the real professor's images at the same file names and crops (`src/data/professorLook.ts` explains each crop), or swap the imports there and in `professor.tsx` / `lecture.tsx`.
- **His recorded voice.** Only these are recorded: the basics of the original eight briefings (52 clips in `public/audio/prof/lectures/`, mapped in `lectureClips.ts`) and 130 visit lines for Daniel Carter (`public/audio/prof/`, mapped in `profClips.ts`). **Not recorded, playing in the browser's voice:** every rotation part, the title-slide lines, Treatment (briefing 9), every documentation slide, every draft in `briefing-packs/`, any sentence edited since, and his visit lines for every patient other than Daniel. Add the recordings and map them by exact sentence text, or build the production Remake audio (section 7).
- **Pictures on slides.** Pictures from the doctor's material are third-party, so they show as "Picture to come". Licensed or redrawn versions need adding; never ship the originals.

These are CyberPatient assets: use them only inside the product.

## 9. Files at a glance

| File | What it does |
|---|---|
| `src/simulation/foundations.json` | The approved briefings (built by `npm run foundations:build`) |
| `src/simulation/foundations.ts` | Types, `applyBriefingEdits`, `deckOf`, `pointsOf`, which page plays which briefing |
| `src/simulation/briefingEdits.ts` | Pack format, `readPack` (the checker), scenes' types |
| `src/simulation/lecture.tsx`, `prof.css` | The player |
| `src/simulation/lectureScenes.tsx`, `.css`, `stageshow/kit/` | Scenes |
| `src/simulation/lectureStore.ts` | What the learner has seen, saved places |
| `src/simulation/lectureClips.ts`, `public/audio/prof/lectures/` | His recorded briefing sentences |
| `src/simulation/simStyles.ts` | Mounts the simulation's CSS |
| `src/admin/Briefings.tsx`, `BriefingFrame.tsx`, `briefingFrameProtocol.ts`, `draftPacks.ts` | Admin → Briefings |
| `briefing-packs/` | Claude Code's draft packs |
| `docs/current/41_Briefing_Packs.md` | Pack format |
| `docs/simulation/12-briefings.md` | When each briefing plays |
