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

"Ask Professor Bailey · How things work on this page": three or four questions about the page you're on
(`howTos(step, mode, phase)` in profHelp.ts), each opening in place, some with **Show me** (highlights the part of the
page it's about). At the foot, **Pause visit, finish later**, which asks first: "Pause visit, finish later? I'll keep your place. Next
time, you'll pick up Daniel's visit right where you left off." (Keep going / Pause visit, finish later).

## 1. His intro pop-up (`ProfTalk`, Guided 1 and Guided 2)

When a visit is started from the patient page (not on a reload or a jump to a page), the first page opens with his
pop-up, like a short chat:
- **Guided 1:** "Hi, I'm Professor Bailey. I'll be with you for Daniel's visit. Want me to show you around each page
  first?" → yes starts his tour; no: "No problem. If you get lost, just click me at the top."
- **Guided 2:** he introduces himself and offers to talk you through the medical side of each step ("Would that help,
  or do you feel confident on your own?") → "Yes, talk me through it" opens his notes; no: "Sounds good. I'll be here
  if you get stuck."
- Other phases: no pop-up; one line in his bubble ("I'm Professor Bailey, and I'll be keeping an eye on things…").

## 2. Tours (`ProfTour`, Guided 1)

The tour plays by itself (no Next, Next, Next): he points at the patient, the chart, and himself, then says what this
page is for. Each new **kind** of page gets its own short tour the first time it opens. It can be paused or muted,
not skipped. A highlight ring and a small bubble beside the target; on a phone, a small bubble beside its target.

## 3. His notes (Guided 2, `profBrief.ts`)

Each step has a page of notes: a title, a lead, and numbered sections of points (how to take a history, what to
examine first, what to weigh for a diagnosis…), written for this patient where the case is known. Before you start a
step he opens them and talks you through them, one sentence per section; after that they're a cheat sheet you can
open from **Guide**. They rest on the history checks (Calgary–Cambridge, Kalamazoo) and the EPA crosswalk
(`docs/simulation/reference/scoring-references.md`): every point is something the scoring rewards, never the answer.

**Help me think** (in his bubble on a step): up to two hints, `thinkLine` then `deeperLine` ("Another hint").
**Still for a while:** if the learner hasn't acted for about 25 seconds with his notes shut, he checks in once
("Stuck? My guide for this step might help.").

History nudges during AI history taking (`histCoach.ts`: repeated question, two at once, jargon, leading question, no
introduction…) exist but are **switched off** (`LIVE_TIPS = false`): word patterns fired at random. Turn them on only
when the history-scoring AI tags each question as it's asked (10).

## 4. The tries rule and the gates (always)

See 03. He says "Not quite" in a pop-up (`ProfOops`) with the tries left, and asks for the chart to be filled in
(`ProfGate`) before you move on. Both pop-ups are his: his face, a title, one line, one button.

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
