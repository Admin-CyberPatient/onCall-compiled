# 03 · Visit logic

How a visit moves, what each page saves, and the rules that sit between pages. Code: `src/simulation/App.tsx` (`done`),
`src/simulation/state.tsx`, `src/simulation/steps.tsx`, `src/simulation/professor.tsx` (`useTries`), `src/simulation/autoNote.ts`.

## Steps

A case is an ordered list of steps (`CASE.steps`). Each step has an `id`, a `section`, a `title`, the `chartTab` it
writes to, a `scene` (what the stage shows) and a `kind`. The visit always goes forward through the list; there is
no Back.

| Kind | The page | Answer saved as `answers[step.id]` | Scored by |
|---|---|---|---|
| `history` | History taking or Inquiry: AI conversation or choose questions (05) | `string[]`: the case questions asked (AI questions are mapped to case questions) | `required` questions asked |
| `exam` | Physical exam (06) | `{ general: string[], additional: string[] }`: what was examined | `CASE.examRequired` |
| `radio` | One answer (Emergent care, Working diagnosis, Hospital setting, Follow up…) | `string` | `correct` |
| `check` | Pick several (Differential diagnosis) | `string[]` | `correct` (all of them) |
| `orders` | General order / Home orders: categories, each opened in a pop-up | `Record<category, "Group \| Option">`, plus `<id>:freq` for monitoring frequencies | each category's `correct` |
| `inputs` | Fluids: find, set rate and duration, add | `Record<group, {item, rate, duration}[]>` | not scored in the prototype |
| `meds` | Medication as a prescription: find, dose, how often, IV, instructions | `{id, name, strength, freq, iv, ivDur, note?}[]` | not scored in the prototype |
| `labs` | Order tests, then open each result (Image or Report for imaging) | `string[]`: tests ordered | `correct` (or the first `applicable` tests) |
| `tags` | Consultations, Recommendations (search and pick; Recommendations also take free text, unscored) | `string[]` | `correct` |
| `either` | A two-way choice (perform the exam or skip; repeat medicines or add new) | `string` | not scored |

`yours(step, value)` turns any answer into lines of text (used by the chart, the feedback page and Repeat).
`expected(step)` is the key; `score()` is the share of key lines found in the learner's lines; `isRight()` is 100%.

**Scoring here is a stand-in.** It exists so the tries rule and the feedback page work. Real scoring belongs to the
platform (10).

## Submitting a page: `done(value)` in App.tsx

In order:
1. Save `answers[step.id] = value`.
2. Find the next step. If this step is an `either` listed in `optionalAfter` and the learner chose its `choice`
   (e.g. Skip the exam), the next step (`skip`) is jumped over.
3. **Chart reminders, not gates (3 Dec).** Nothing ever holds the learner. Both reminders below use the professor's
   pop-up `ProfGate` (professor.tsx): a title with the count, the empty fields as tags (never what to write), the line
   "You can move on and come back to it. The more you write, the higher your Documentation score.", **Fill in my
   chart** (opens the chart on the first empty field; the gate is hidden, and pressing the page's button again checks
   again) and **Move on** (runs `gate.next`, which goes to the next step). A checkbox, **Don't remind me again for this
   patient**, sets `st.chartQuiet`; `prof.shouldRemind()` is false after that. `prof.reset()` (a new patient) clears it.
   - **Day note reminder (every phase).** On the last page of a hospital day, if that day's progress note has an
     empty S, O, A or P: "Your Day 2 note isn't written yet".
   - **Chart part reminder (every phase).** On leaving any page whose chart tab (`step.chartTab`, except Progress
     Notes, which the day reminder covers) has empty fields (`emptyFields(...).filter(f => f.tab === step.chartTab)`):
     "3 fields in History taking are empty". It fires on every page, including two pages that share a tab (Physical
     exam → Emergent care), and every time, until the checkbox is ticked.
5. Show the toast: "Submitted." In the OnCall look a scored question never says right or wrong here (the professor
   already did); other pages say "That wasn't the expected answer" only where the key says so.
6. If the section changes and the learner answered scored questions in it with no misses, the professor says "Nice.
   No slips in that section." on the next page (`prof.sectionDone`).
7. **End check (always; `st.chartQuiet` never skips it).** After the last step, if any chart field is empty, a
   dialog says "{n} chart fields are still empty · You can finish now. The more you write, the higher your
   Documentation score.", lists them by tab, and offers **Go to the chart** or **Finish the visit**. Then the visit ends: OnCall records the attempt and opens its debrief (`onFinish` in
   `src/simulation/App.tsx`, see `docs/SIMULATION_IN_ONCALL.md`).

## The tries rule (`useTries` in professor.tsx)

Applies, in the OnCall look, to the `radio`, `check`, `orders` and `tags` pages that have an answer key (including
the same pages on hospital days, with or without Repeat). History taking, the exam, labs, inputs and medicines have
no tries.

- Tries per question: **Guided 3 · Supervised 2 · Independent 1** (`TRIES`).
- Wrong, tries left: the professor's pop-up "Not quite" / "Still not it" with the tries used ("1 of 3"), a hint
  (Guided only: a thinking hint, never the answer; otherwise "Have another look…" / "Think back to what Daniel told
  you…"), button **Try again**. The page stays.
- Wrong, no tries left: "Let's keep going. That's not the one. We'll go through it together in your debrief." The
  answer is locked and the visit moves on.
- Right after a miss: "There it is. Nice recovery." (said on the next page, not over the gate).
- Once settled (right, or out of tries), the answer is locked and the button says Continue. If the chart reminder was
  closed with Fill in my chart, Continue checks the chart again.
- The pop-up has a Report a problem flag ("Not quite" may itself be wrong).

## Hospital days (POD1 … PODn)

- A stay has up to 10 days (`POD1` … `POD10`). Daniel has 5. Learners see "Day 1" … "Day 5".
- Days 2+ open with Hospital setting (room), then **Inquiry** (history by choosing questions only: `modeFor()` forces
  `click` on hospital days, never the AI conversation), the exam, labs, orders, medicines. (Eric's Day 2 shows the
  `either` pages: perform the exam or skip it; repeat medicines or add new ones. Daniel's days don't.)
- The chart's Progress notes tab follows the day you're on (`chart.podDay`), with one SOAP note per day.

### Repeat previous orders (RPO)

On Day 2 and later, the Hospital setting, Laboratory tests, General order and Medication pages show a strip at the
top: yesterday's choices as one line, a **Repeat** button that copies them into today's page, and "See your Day 1
note" (read only). Repeat only fills the page in: the learner can change it and still submits as usual, and the
answer is checked with the full tries (Samyak: repeating wrong orders still costs tries). "Same as Day 1" shows once
the page matches yesterday. Yesterday for Day 2's labs is the admission page (`labs`).
`rpoSample()` invents a believable yesterday when you jump to a later day without doing the one before: prototype only.

### Monitoring readings

When Monitoring is ordered (manual: per measure QD / BID / TID; or continuous), the order shows its readings in a
pop-up (`MonitorReadings`): one row per measure at the set times (QD 08:00; BID 08:00, 20:00; TID 08:00, 14:00, 20:00;
continuous every 4 hours). The prototype **makes the values up** from the exam's vital signs plus a small fixed
variation per measure, day and time (`monReading` in autoNote.ts).

### The progress note (S, O, A, P)

Each day's note has four boxes. The system fills in what's quantitative; the learner writes what's qualitative
(`autoNote.ts`):
- **Objective** gets, as system lines: vital signs taken that day, monitoring readings, lab results.
- **Plan** gets, as system lines: room, general orders, fluids, medicines with their instructions, tests,
  consultations.
- **Subjective** and **Assessment**, and exam findings other than vital signs, are the learner's own.

The system lines sit apart from the learner's text and are **not saved into the note**: they're rebuilt from the
answers each time. Scoring must read only what the learner wrote.

## Lab results

`LABS[test]` is either a table (`{ kind: 'table', rows: [field, value, standard, unit][] }`) or an image
(`{ kind: 'image', src, report? }`, shown with an Image | Report switch). The page flags
High / Low by reading the Standard text ("a - b", "< x", "> x", the male range when two are given): `outOfRange` in
autoNote.ts. Production should get the flag from the lab data.

## Phases in this prototype

The phase comes from the prototype bar (`sim-phase`). Production: from the learner's rotation (which patient of six)
and whether this is a first attempt or a replay. What changes by phase:

| | Baseline | Guided | Guided replay | Supervised | Independent |
|---|---|---|---|---|---|
| Tries (wrong on the last one: "Let's keep going", Continue, next section) | 1 | 3 | 3 | 2 | 1 |
| Professor's intro pop-up | yes, leads to his tour | yes, offers to walk you through | no | no | no |
| Page tours | yes | no | no | no | no |
| His notes and medical help | no | yes | no | no | no |
| Hints after a miss | no | yes | no | no | no |
| Chart part reminder (3 Dec: a reminder, never a hold) | yes | yes | yes | yes | yes |
| Day note reminder | yes | yes | yes | yes | yes |
| End-of-visit check (ignores Don't remind me) | yes | yes | yes | yes | yes |
| How do I… (technical help) | yes | yes | yes | yes | yes |

Check `profHelp.ts` and `professor.tsx` for the exact conditions; see 04.
