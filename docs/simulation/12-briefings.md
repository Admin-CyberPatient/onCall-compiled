# 12 · The professor's briefings: what plays, when (current as of 2 Dec 2026)

For the whole system (content, briefing packs, scenes, the Admin page, production and the missing professor assets) start with [`../BRIEFINGS_FOR_DEVELOPERS.md`](../BRIEFINGS_FOR_DEVELOPERS.md); this file is the rules for when each plays.

This is the one place for the briefing rules as they work today. `04-professor.md` §3b–3c tells the story of how they got here, day by day; where the two disagree, **this file wins**. The learner-facing word is "briefing". In the code it's still "lecture" (`lecture.tsx`, `lectureStore.ts`).

Code: `src/simulation/foundations.ts` (content, decks, which page), `lectureStore.ts` (what the learner has seen, saved places), `lecture.tsx` (the player and auto-open), `professor.tsx` (his hello, `walk`, pointer lines), `App.tsx` (prototype bar buttons).

## 1. What a briefing is

There are eight briefings, one per Foundations section. Each has up to two parts:

| Part | Source | Who approved it | Same for every rotation? |
|---|---|---|---|
| **The basics** | `docs/current/32_Foundations_Lecture_Scripts.md` (slides + script), highlights in `32_…Highlights.json`; full text (Notes tab) from doc 30 | The doctor | Yes |
| **The rotation's part** | `docs/current/33_Rotation_Briefings.md`, built from the professor's points in doc 34 | The professor | No: one per rotation, and only where he wrote one |

**Content rule (doc 35):** a rotation part contains only what the professor or doctor wrote. Slide text keeps their wording, word for word. Scripts may say it in plainer words but add no facts. Never fill a gap with generated medical content. A briefing with no rotation part plays the basics only.

**Status today** (doc 35 §5):
- Briefings 1 (History taking) and 2 (Physical exam) have rotation parts for Cardiology, Respirology, Gastroenterology, Musculoskeletal, Neurology, Endocrinology, Dermatology, OB-GYN and Ophthalmology.
- Urology has a part for briefing 2 only.
- Pediatrics and Surgery have no parts.
- Briefings 3–8 are basics only everywhere.
- Only Endocrinology can be played in the prototype, because every patient opens Daniel Carter's visit.

## 2. Which page plays which briefing (`foundations.ts`)

Matched by the **step title** as the case names it, never by a patient's step id, so any patient can be the Guided one.

| Briefing | Plays on its own page | Also points from |
|---|---|---|
| 1 History taking | History Taking | Inquiry (hospital days) |
| 2 Physical exam | Physical Exam | Physical Exam (hospital days) |
| 3 Emergent care | Emergent Care | |
| 4 Differential diagnosis | Differential Diagnosis | |
| 5 Laboratory tests | Laboratory Tests | Laboratory Tests (hospital days) |
| 6 Working / final diagnosis | Working Diagnosis | Final Diagnosis |
| 7 Patient management | Management Plan | every other page, and anything else on a hospital day |
| 8 Send home and follow-up | Home Orders | the rest of Send Home |

`foundationFor(step)` gives the briefing that covers a step. `playsHere(step)` is true only on its own page. Hospital-day pages (section `POD…`) only ever point.

## 3. By phase

| Phase | Briefings |
|---|---|
| Baseline patient (`base`) | None at all. It's the baseline (01 §7). No Briefing button and no pointer lines. |
| **Guided patient (`guided`)** | Open **by themselves** on their own page (rules below), unless the learner said "I'm confident". |
| Replay (`guidedR`), Supervised (`sup`), Independent (`ind`) | Never open by themselves. Always available from the Briefing button. Pointer lines still show. |

## 4. The rules for opening by itself (Guided patient 2 only)

The learner's **first** Guided patient 2 with the professor teaching (`lecture.firstTime()`) opens with his hello, `INTRO.g2first`. He asks: "I’m here to help you with the medicine: what to ask, what to examine and what to prescribe. Before each part of the visit, I can also walk you through how I’d approach it. Would that help, or do you feel confident on your own?"
- **Yes, take me through it** (`walk = true`): each briefing opens by itself on its own page. It does so in **every visit** where the learner says Yes, even a second try of the same Guided patient (3 Dec fix: before, a briefing opened once per rotation, so a repeat try's Yes opened nothing). `lecture.openForVisit` remembers what it opened this visit (cleared by `prof.start()`), and a repeat shows the deck the way it first opened in this rotation (`modeAt` in `oc-briefings`: the full deck, or the rotation's part alone). It opens after his reply line ("Great. Close it whenever…") finishes.
- **I'm confident** (`walk = false`): none opens by itself. On its own page he offers it once, in one line ("I have a short briefing for this page. Want to watch it?").
- **Unanswered** (`walk = null`, after a reload or a jump into the visit): treated as yes.

A briefing opens by itself (`lecture.autoOpen`, called from `Lecture` in lecture.tsx) only when **all** of these hold:
1. The phase is Guided patient 2.
2. This is the briefing's own page (`playsHere`).
3. `walk !== false`.
4. No hello pop-up, gate, wrong-answer pop-up or tour is showing. They take precedence, and a pop-up arriving later pauses the briefing.
5. It hasn't already opened by itself **in this rotation** (`seen` holds `section|rotation`).

It opens 450 ms after the page settles. **It opens once per section per rotation, never again by itself.** After that it's the learner's to open from Briefing.

### Which version opens: the first rotation vs a later one

`basics` holds the sections whose basics the learner has been shown, in any rotation.

| Situation | Opens as | Order | Stops |
|---|---|---|---|
| **First time this section comes up, ever** (basics not seen) | `'full'` | **The basics first, then the rotation's part.** Each part opens with a title slide. On the basics title slide he says: "This briefing has two parts. First, the basics: how to approach this in every rotation. Then what's specific to {rotation}." | After the last slide of the rotation's part (the whole briefing). |
| **A later rotation**: basics seen, and this rotation has a part for this section | `'rot'` | **The rotation's part first, then the basics as an optional refresher.** The rotation title slide uses the professor's `alone` lines. | **After the rotation's last slide.** End screen: "That's {rotation} done. The basics are here as a refresher, whenever you want them." (Back to the patient / Refresh the basics / Watch again). The basics never start by themselves. |
| A later rotation with **no part** for this section | nothing | Nothing opens by itself. The basics stay a tap away under Briefing. | |
| A section with no rotation part, first time | `'full'` | The basics only (no title slides, no part switch). | End of the basics. |

The basics count as seen the moment a briefing **opens** by itself, not when it's finished. `lecture.modeFor(n)` gives the same choice when the learner opens it from Briefing.

The hello in the first Guided patient **of a later rotation** (`lecture.newRotation()`) is `INTRO.g2later`: "…I can take you through what's specific to {rotation}". Once every briefing has come up in this rotation (`allMet`), the hello is the plain `INTRO.g2` with nothing to choose.

## 5. Moving between the two parts (the player)

The deck is `deckOf(f, rotation, mode)`: two groups, each led by a title slide (`DeckSlide.chapter` = `'basics'` | `'rot'`).
- **Part switch** (`.oc-lec-chap`, in the header) shows both parts in play order, with the current one marked. Tapping the other part goes to where the learner left it in that part, otherwise to its start (`toPart()`, positions in the `left` ref), and plays.
- **Title slides** say which part it is ("For every rotation" / "Specific to this rotation" / "A refresher, for every rotation") and show a two-step map of the briefing.
- **Every slide** carries a small part tag (`.oc-lec-part`), and the counter reads "{part} · 2 of 4".
- **Progress bar:** only the current part is shown slide by slide. The other part is folded into one short labelled bar (`.oc-lec-pfold`), which is full when you're past it, and tapping it switches part. This keeps a long briefing from looking long.
- **Colour:** the basics are the app navy. The rotation's part is the rotation's colour (navy where a rotation has none yet, so Endocrinology today is told apart by shape and words only).
- The Notes tab holds the basics' full text only (doc 30). There are no notes for rotation parts yet.

## 6. Pointer lines (pages that aren't a briefing's own)

The first time each **kind** of page comes up in a visit (`pointed`, kept in memory for the visit), the professor says one line with a button:
- If met in this rotation (it opened by itself, or the learner has watched it): "We covered this in the {title} briefing. Want to go over it again?" → **Watch it again**.
- Otherwise: "The {title} briefing covers this. Want to watch it?" → **Watch it**.

These show in every phase but Guided patient 1: on his stage or coach card in Guided patient 2, and in his corner afterwards.

## 7. Saving the learner's place

- Where they stopped (slide + sentence) is saved per **section, way of watching (`full`/`rot`) and rotation** (`deckId`), as it plays. Reopening returns to that slide and sentence.
- Reopening from Briefing is **quiet** (paused) unless the briefing has never been heard (`started`).
- Finishing deletes the saved place, so the next open starts from the beginning (from the rotation's part in `'rot'`).
- No mini player (3 Dec, Samyak: "either you're watching the slides or you're doing something"). Close, Esc or a click outside closes it; it reopens where you stopped, under Briefing.

Prototype: all of this lives in `localStorage` `oc-briefings`, format `{ v: 2, seen, basics, done, started, pos, where }`. Places saved before v2 are dropped on load. **Production:** keep it on the learner's record so it follows them across devices and rotations (11_Backend_Handoff, "Briefings").

## 8. Prototype bar (not for production)

- **Reset briefings** → `lecture.reset()` + `prof.briefingsReset()`: as for a new learner, so the first case plays the basics then the rotation. It also forgets the help-or-confident answer and the pointer lines, and the page's briefing reopens at once.
- **As a later rotation** → `lecture.laterRotation()`: the basics are marked seen, so briefings open on the rotation's part.
- Both bump `resetN`, so the current page re-applies the rules immediately, and show a confirmation at the top (`.cp-jump-note`).
- **Look → briefings in a sample colour** (`data-sample`) shows Cardiology's red for a rotation that has no colour. It's for design review only.

## 9. Content pipeline

- Edit doc 32 (basics) or doc 33 (rotation parts), then run `npm run foundations:build` to rewrite `src/simulation/foundations.json`. Never edit the JSON by hand.
- In doc 33:
  - rotation names must match the case's `rotation.name` exactly (e.g. `OB-GYN`);
  - every Say sentence needs a `{n}` tag for the point it lights;
  - a slide line `Reference: [title](https://…)` becomes a link that opens in a new tab (Cardiology).
- Voice: the basics play from ElevenLabs recordings (`public/audio/prof/lectures/`, mapped by exact sentence in `lectureClips.ts`). The rotation parts and the title-slide lines aren't recorded yet and use the browser voice. An edited sentence also falls back to the browser voice until it's re-recorded.
- Pictures from doc 30 are third-party, so they show as "Picture to come". **Never ship the originals.**

## Scenes (3 Dec)

A slide can open on a Stage Show scene (`lectureScenes.tsx`; kinds and rules in `docs/current/41_Briefing_Packs.md`, Scenes). It plays under the title while the professor says the slide's first sentence or two; he waits for it if he's quicker; then the points come in and light as usual. Replay by the title. None with reduced motion. Scenes come only from briefing packs.
