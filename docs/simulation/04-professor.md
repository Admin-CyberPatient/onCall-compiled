# 04 · The professor

Professor Bailey is the teacher inside the simulation. One person, four kinds of help. Code: `src/simulation/professor.tsx`,
`src/simulation/profHelp.ts`, `src/simulation/profBrief.ts`, `src/simulation/profClips.ts`, styles in `src/simulation/prof.css`. Full plan:
`docs/simulation/reference/professor-plan.md`; current rules: `docs/simulation/history/rules.md` §4.

## Rules for how he speaks (keep them)

- Always in the first person, and he names the patient ("Daniel"), never "he" or "she", so a line can never read as
  him talking about himself.
- Short. He speaks only when needed.
- **Technical help** (how the simulation works) is always available, to every learner, every phase.
- **Medical help** (how to think about this step) only in Guided patient 2, first attempt. **Never the answer**: his
  lines never name a diagnosis, test or drug, and they are written once per step kind, for every patient.
- The two kinds never mix: technical help is only in his menu; medical help is only in his notes and the Help me
  think hints.

## Where he is

- **Always:** small, in the top bar's right corner (portrait, "Professor Bailey · Your professor"). What he says drops
  from him as a bubble. Clicking him opens his menu.
- **Guided patient 2:** also a card with his notes beside the page (`ProfCoach`, `ProfSide`), and a **Guide** button
  on the patient's stage (`ProfStage`) next to the **Patient chart** button.
- On a phone his bubble and menu run the full width under the top bar; his guide becomes a sheet attached to the
  bottom.

## His menu (`ProfMenu`)

"Ask Professor Bailey · How things work on this page", then **Show me around** (3 Dec, in every phase: `prof.showAround` replays this page's whole tour, the same highlighted stops as the first-visit tours: what the page is, each part the questions below point at, then the patient, the chart and him; for anyone who missed it or ended it early), then three or four questions about the page you're on
(`howTos(step, mode, phase)` in profHelp.ts), each opening in place, some with **Show me** (highlights the part of the
page it's about). At the foot, **Pause visit, finish later**, which asks first: "Pause visit, finish later? I'll keep your place. Next
time, you'll pick up Daniel's visit right where you left off." (Keep going / Pause visit, finish later).

## 1. His intro pop-up (`ProfTalk`, Baseline and Guided)

When a visit is started from the patient page (not on a reload or a jump to a page), the first page opens with his
pop-up, like a short chat:
- **Baseline:** "Hi, I'm Professor Bailey. I'll be with you for Daniel's visit. Want me to show you around each page
  first?" → yes starts his tour; no: "No problem. If you get lost, just click me at the top."
- **Guided:** he introduces himself and offers to talk you through the medical side of each step ("Would that help,
  or do you feel confident on your own?") → "Yes, talk me through it" opens his notes; no: "Sounds good. I'll be here
  if you get stuck."
- Other phases: no pop-up; one line in his bubble ("I'm Professor Bailey, and I'll be keeping an eye on things…").

## 2. Tours (`ProfTour`, Baseline)

The tour plays by itself (no Next, Next, Next): he points at the patient, the chart, and himself, then says what this
page is for. Each new **kind** of page gets its own short tour the first time it opens. It can be paused or muted,
not skipped. A highlight ring and a small bubble beside the target; on a phone, a small bubble beside its target.

## 3. His notes (Guided, `profBrief.ts`)

Each step has a page of notes: a title, a lead, and numbered sections of points (how to take a history, what to
examine first, what to weigh for a diagnosis…), written for this patient where the case is known. Before you start a
step he opens them and talks you through them, one sentence per section; after that they're a cheat sheet you can
open from **Guide**. They rest on the history checks (Calgary–Cambridge, Kalamazoo) and the EPA crosswalk
(`docs/simulation/reference/scoring-references.md`): every point is something the scoring rewards, never the answer.

**Help me think** (in his bubble on a step): up to two hints, `thinkLine` then `deeperLine` ("Another hint").
**Still for a while:** if the learner hasn't acted for about 25 seconds with his notes shut, he checks in once
("Stuck? My guide for this step might help."). **Removed 30 Nov** (Samyak: "annoying"): he no longer checks in after a still spell.

History nudges during AI history taking (`histCoach.ts`: repeated question, two at once, jargon, leading question, no
introduction…) exist but are **switched off** (`LIVE_TIPS = false`): word patterns fired at random. Turn them on only
when the history-scoring AI tags each question as it's asked (10).

## 3b. Foundations (30 Nov, `foundations.ts`, `foundationsView.tsx`)

> **The current briefing rules, in one place: [12-briefings.md](12-briefings.md).** What follows here (3b, 3c and the
> dated notes at the end) is how they got there, day by day; some of it was later replaced (for example `lecture.basics()`,
> `fromBasics` and Watch the basics / Skip to {rotation}, all removed 2 Dec). Where they disagree, 12 wins.

The doctor-approved basics (docs/current/30, 8 sections) are his guide on the steps they cover, by step title (History
Taking 1, Physical Exam 2, Emergent Care 3, Differential Diagnosis 4, Laboratory Tests 5, Working/Final Diagnosis 6,
Management Plan / Hospital Office Management / Hospital Setting 7, Send Home and Follow Up 8). In **Guided patient 2**
the section replaces his notes there and he reads its core idea aloud; steps with no section keep his notes. In the
**replay, Supervised and Independent** the same sections open from Guide (his card at 1200 px and wider, the stage
button below), shut until opened, with no hello, walk-through or check-in. **Guided patient 1** has no guide.
`guideOf(step, phase)` in professor.tsx decides which. The words come from doc 30 via `npm run foundations:build`;
never edit `foundations.json` by hand. Its photos are placeholders ("Picture to come"). On pages with no stage

(Medication, Inputs) Guide sits in the wide panel's top-right corner.

### 3c. Lectures (30 Nov, `lecture.tsx`, `lectureStore.ts`)

On a Foundations step, Guide opens his **lecture** for that section instead of a side panel: slides from doc 32 with
his script per slide, said a sentence at a time (`sayAloud`, browser voice) with captions; the next slide follows by
itself. Controls: back, play/pause, next, a dot per slide, captions, mute, Slides / Full text (doc 30), Minimise (Esc
or a click outside; a mini player bottom left keeps playing) and Close. Position (slide, sentence) is saved as it plays
and restored on reopen. `Lecture` auto-opens a section once ever (`lecture.autoOpen`), the first time its step comes up
in Guided patient 2 after the hello, with no gate, wrong-answer pop-up or tour up; those pop-ups pause it. When no
lecture has been seen yet, the Guided hello is `INTRO.g2first` (one button). The stuck check-in waits while a
lecture is open. Prototype bar: Reset lectures.

Briefings (30 Nov): the learner-facing name is "briefing". The deck is `deckOf(f, ROTATION, mode)`: `'full'` is the basics (doc 32, an objective slide first) then the rotation's part (doc 33) opened with its `after` lines; `'rot'` is the rotation's part alone, opened with its `alone` lines. `lecture.autoOpen` opens `'full'` the first time a section comes up in any rotation and `'rot'` in a later rotation (nothing if that rotation has no part); `lecture.modeFor` picks the same for Guide. Watch the basics (`lecture.basics()`) reopens as `'full'`. Saved in `oc-briefings` (`seen` as `section|rotation`, `basics`, positions by `deckId`). The hello in a later rotation's first Guided is `INTRO.g2later`. Prototype bar: Reset briefings, As a later rotation.

Which page shows which briefing (1 Dec, replaces the morning's guide card and step notes): `foundationFor(step)` and `playsHere(step)` in `foundations.ts`, by step title. On its own page a briefing opens by itself (`lecture.autoOpen`, Guided patient 2 only). On every other page `enterStep` sets his `pointerLine` once per kind of page per visit: "We covered this in the X briefing. Want to go over it again?" with `brief: { n, go }`, whose button (`Watch it again` / `Watch it`) calls `lecture.open(n)`; shown in `ProfStage`, `ProfCoach` or, after Guided patient 2, his corner (`Said`). His Briefing button (`ProfStage` / `ProfCoach`) is `lecture.toggle(f.n)`. `ProfSide` (his notes panel) is no longer rendered. His hello in the first Guided patient (`INTRO.g2first`, `g2later`) asks Yes, take me through it / I'm confident, saved as `st.walk`; `walk === false` stops `lecture.autoOpen` (lecture.tsx) and `pointerLine` offers the briefing on its own page instead. A jump or reload leaves `walk` null (unanswered: briefings open by themselves). Player (1 Dec): `.oc-lec[data-part='rot']` fades the rotation's colour (`--rot-c`, default `var(--learn)`) over the navy basics (`--lec-c`); `.oc-lec-part` labels each slide; `lecture.basics()` sets `fromBasics`, which shows Skip to {rotation} on the basics. Prototype-only `data-sample` (Look "briefings in a sample colour") sets Cardiology's red for a rotation with no colour.

v2 (30 Nov): a screen-share layout (slide left, his vertical portrait and speech bubble right, progress segments and

v4 (30 Nov): the build. Every point is fully visible from the start; only the highlight dims the rest. A flow's rail fills to the step he has reached (the first sentence that lights it; a run-through counts as it passes), and a figure in a point gets a drawn underline when he reaches it. (Faint waiting points and the word-by-word quote were tried and dropped the same day.) All derived from the slide's blocks and highlights (`firstLit()`, `figures()` in `lecture.tsx`), so it works for every lecture. The v3 animated scenes were dropped the same day (`docs/dropped/lecture-scenes-30nov/`). Every point on a slide is lit by at least one sentence of the script; one left unlit comes up with the point before it. The title and points scale to fill the slide (`--fit` on `.oc-lec-fit`, 1 to 1.5, 1.2 on a phone), shrinking to 0.85 if it must; a slide that still doesn't fit splits into parts (`pageOf`, `.oc-lec-parts` in `lecture.tsx`), and the part with the lit point shows. Slides never scroll, sideways or down. The lectures play in his recorded voice (30 Nov): one file per slide, each sentence a stretch of it (`lectureClips.ts` + `public/audio/prof/lectures/`, made by `scripts/lecture-audio-join.mjs`).
transport below). Each sentence of a slide is a `line` with the points it lights (`hl`, hand-set in
`docs/current/32_Foundations_Lecture_Highlights.json`); `'all'` steps through every point while he says it. Long
slides scroll the lit point into view. Tabs: Lecture and Notes (doc 30 with a contents rail; no player controls; opening
it pauses him). `lecture.toggle` from Guide reopens on the saved slide and sentence, paused, unless the lecture was
never started (`started` in `oc-lectures`). Class names use `oc-lp` for a point (`oc-pt` is taken elsewhere).

## 4. The tries rule and the chart reminder (always)

See 03. He says "Not quite" in a pop-up (`ProfOops`) with the tries left (one button). When you leave a page with
empty chart fields he reminds you (`ProfGate`): Fill in my chart or Move on, plus Don't remind me again for this
patient (3 Dec; it used to hold you). Both pop-ups wait for an answer. The reminder's line has no recorded clip yet,
so the browser voice reads it; the old "Fill in your chart first…" clips (chart-01 … chart-07) are no longer played.

## 4a. His lines go by themselves (3 Dec)

Every line he shows beside you (his card by the chart `ProfCoach`, his bubble on the stage `ProfStage`, his corner
line `ProfDock`) hides 5 s after it appears if it isn't answered: `hideLater()` and `NUDGE_MS` in professor.tsx. It
waits while he's still speaking and while the pointer or keyboard focus is on the bubble. Grace does the same on the
learner site (`src/screens/Nurse.tsx`: her hello after 5 s, her first-time page offer as if Not now was pressed).
Pop-ups that ask for a decision never time out.

## His voice

- **Recorded lines first.** 130 clips of Professor Bailey (ElevenLabs Multilingual v2, recorded for Daniel Carter's
  visit) in `public/audio/prof/<id>.mp3`. `profClips.ts` maps each line's **exact words** to a clip id. `clipsFor()`
  can build a longer line from several clips in a row (greedy longest-prefix match); they play in sequence.
- **Browser voice as fallback** for any line that isn't recorded (`speechSynthesis`, a male English voice picked by
  name, rate 1.15).
- Pause and Mute controls while he talks; the voice on/off choice is remembered (`sim-prof-voice`). With the voice
  off he moves on after reading time.
- A clip that fails to load is reported automatically (08).
- Scripts, clip ids and batches: `docs/simulation/professor-voice/`.

Production: key lines by id (not by their words) and generate clips per patient when content is authored (names and
pronouns change). See 10.

## Phase table

Which help appears in which phase: see the table at the end of 03.

Prototype bar, briefings (2 Dec): Reset briefings / As a later rotation call `lecture.reset()` / `lecture.laterRotation()` (both bump `resetN` in lectureStore.ts) and `prof.briefingsReset()` (walk back to null, pointer lines cleared). `Lecture` re-runs its auto-open on `resetN`, so the page's briefing reopens at once; `ProfTalk` recomputes its hello. App.tsx shows the confirmation (`.cp-jump-note`, fixed at the top, above the briefing).

Briefing parts (2 Dec): `deckOf` (foundations.ts) returns, for a briefing with a rotation part, `[basics title slide, …doc 32, rotation title slide, …doc 33]` in both modes; `DeckSlide.chapter` marks the title slides (no points; `chapterLines` for the basics, `after`/`alone` for the rotation). `mode === 'rot'` only sets where it starts (`home`) and the rotation title slide's lines; after entering the basics, `opening` becomes 'full'. Player: `.oc-lec-chap` switch with `toPart()` (remembers each part's slide and sentence in `left`), `.oc-lec-cover` title slides, `.oc-lec-progs` two labelled runs. `lecture.basics()` and `fromBasics` removed; `lecture.pos()` returns null when nothing is saved, and finishing deletes the place. Saved briefings data is v2 (old places dropped).

Later-rotation order (2 Dec, later): `deckOf(…, 'rot')` returns `[rotation title slide, …doc 33, basics title slide (refresherLines), …doc 32]`. Player: `groups` (the two parts in play order), `here` (the part you're in); in 'rot' it stops at the end of the first group (`rotDone`: end screen "That's {rotation} done", Refresh the basics → `toPart(false)`). The progress bar renders `here` as segments and the other group as `.oc-lec-pfold` (one bar, tap → `toPart`).
