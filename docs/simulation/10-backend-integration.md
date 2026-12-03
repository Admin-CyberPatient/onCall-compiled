# 10 · Backend integration

Everything the prototype fakes, and what it must become on CyberPatient's platform. **How to build it is the
developers' call**; the "suggested" column is a starting point. The raw notes, written as each piece was built, are
in `docs/simulation/history/backend-handoff-notes.md`.

## Principles

1. **The server owns the visit.** Every answer, try, chart field and choice is saved as it happens, so a learner can
   stop ("Pause visit, finish later") and come back on any device, mid-hospital-stay. One paused patient per learner.
2. **Answer keys never reach the browser.** The client submits; the server checks, counts tries and returns the
   result. (Here `correct`, `required` and `examRequired` are in the bundle.)
3. **The learner's own words are kept apart from anything the system writes** (the progress note's filled-in lines),
   so scoring reads only what the learner wrote.
4. **One field list** for the chart's empty counts, the gates and Documentation scoring.
5. **AI runs server-side**: the patient, the question classifier, any professor AI. Speech to text stays in the
   browser (CyberPatient's decision: no paid speech service).

## Suggested data model

```text
Visit            id, learnerId, caseId, rotationId, phase (base | guided | sup | ind), replay: bool,
                 historyMode (ai | click), doctorVoice, lang, status (active | paused | finished),
                 currentStepId, startedAt, pausedAt, finishedAt, professor: { introAnswered, walkThrough, toursSeen[] }
StepAnswer       visitId, stepId, value (JSON, shapes in 03), submittedAt, tries, settled (right | out), timeOnStep
Try              visitId, stepId, n, value, right: bool, at
ChartField       visitId, key (07), text, updatedAt            (history of edits if the debrief wants "when")
ProgressNote     visitId, day, section (s | o | a | p), system: lines[], learner: text
HistoryTurn      visitId, stepId, n, question, matchedQuestionIds[], answer, understood: bool, at
ExamAction       visitId, stepId, tool, place, view, at
BriefingRecord   learnerId, section (1–8), basicsSeenAt                         (any rotation: later rotations open on their own part)
BriefingInRot    learnerId, section, rotationId, autoOpenedAt, startedAt, finishedAt, mode (full | rot), slide, sentence
                 (12-briefings §4 and §7; the walk answer is Visit.professor.walkThrough)
Report           id, learnerId, visitId, caseId, stepId, assetId, kind, reason, details[], medical, note,
                 screenshotUrl, context, auto: bool, createdAt
```

## Suggested API

| Call | Does |
|---|---|
| `POST /visits` | Start a visit (from the patient page: case, phase, history mode, voice, language). Returns the case content without answer keys. |
| `GET /visits/:id` | Resume: current step, answers so far, chart, notes, professor state. |
| `POST /visits/:id/steps/:stepId/submit` | Submit a page. Returns `{ right, triesUsed, triesLeft, settled, next, gate? }`. The server applies the tries rule, the skip rule (`optionalAfter`) and the gates (03). |
| `PUT /visits/:id/chart/:key` | Save a chart field (debounced as the learner types). |
| `POST /visits/:id/history/turn` | AI history: the learner's question in, the patient's answer out, with the matched case question ids stored. |
| `POST /visits/:id/pause` | Pause visit, finish later. |
| `POST /visits/:id/finish` | End the visit; triggers scoring and the debrief in the OnCall app. |
| `POST /reports` | Report a problem (08). Server uploads the screenshot and posts to Slack. |

## Events back to the OnCall app

The OnCall app opens the simulation for a patient and needs to hear back: visit started, paused (where), resumed,
finished (so the debrief can open), and time spent. Time is only shown as "Time spent" on the debrief; never as a timer
in the visit.

In this prototype the two are one React app, so these are plain callbacks (`onStop`, `onExit`, `onFinish` on
`src/simulation/App.tsx`, wired in `src/screens/Visit.tsx`). Production can keep them as callbacks (same app) or turn
them into the events in `docs/current/15_Backend_Integration.md` §4 (separate app or domain). Which one is a developer
decision: `docs/DEVELOPER_DECISIONS.md`. The mapping is in `docs/SIMULATION_IN_ONCALL.md`.

## Feature by feature

| Feature | Now (prototype) | Should be | Suggested |
|---|---|---|---|
| **Saving the visit** | `sessionStorage` (`sim-answers`, `sim-chart`), lost when the tab closes; tries and the professor's state not kept | Server saves every answer, field and try as it happens; resume on any device | Autosave per field to the visit record |
| **Briefings** | `localStorage` `oc-briefings` (`lectureStore.ts`): basics seen, opened-by-itself per section and rotation, saved place; content in `foundations.json` built from docs 32 and 33 | On the learner's record, so the first-rotation vs later-rotation rule and the saved place follow them across devices; basics and rotation parts served from authoring with a doctor's or professor's sign-off and a version | `BriefingRecord` + `BriefingInRot` above; all rules in [12-briefings.md](12-briefings.md) |
| **Answer keys and scoring** | Keys in the bundle; `score()` = share of key lines found | Server-side keys and the platform's real scoring | Submit endpoint returns only right/wrong and tries |
| **Tries rule** | In the browser (`useTries`), phase from the prototype bar | Phase and first-attempt flag from the learner's rotation; every try stored | Log each try with step id and the kind of mistake |
| **Phase** | `sim-phase` in localStorage | Which of the rotation's six patients this is (Baseline, Guided, Supervised 1–2, Independent 1–2) and replay or not | On the visit record |
| **AI patient** | Key-word match to the case's question list (`aiPatient.ts`) | A language model playing the patient from the case file, answering only what the case supports | Keep the classifier (question → case question ids) separate from the reply; store the transcript |
| **History scoring** | Required questions asked | Required / Relevant / Irrelevant from matched ids, plus the communication checks, scored by AI from the transcript (`docs/simulation/reference/scoring-references.md`, 21 §5) | — |
| **Speech to text** | Web Speech API (or the artifact's dictation) | Stays in the browser: `react-speech-recognition`. Port `turnWait`, the draft, `GRACE_MS`; tap-to-talk on Chrome Android | 05 |
| **Patient's voice** | Browser speech synthesis; mouth frames from letter timings | The answer's audio, mouth driven from the audio's `currentTime` | Recorded or TTS voice per patient |
| **Exam results** | Only vital signs show a value; others show nothing | Each exam plays its own media (sounds, images, video) to interpret; text findings for scoring only | Media per place in the case export |
| **Exam findings scoring** | Findings box not checked | Score what the learner wrote against the case's findings (missed, wrong, made up) | Debrief Documentation and Physical exam checks |
| **Chart field list** | Fixed list per tab (`fieldsFor`) | From the Documentation criteria for the patient | One list for counts, gates and scoring |
| **Chart autosave** | "Saving… Saved" over sessionStorage | Saved to the visit, restored on return | Per field, with step id |
| **Progress note auto-fill** | Rebuilt in the browser from the day's answers (`autoNote.ts`), not saved | Server writes the system lines into the day's note, apart from the learner's text | `{ system: lines[], learner: text }` per S/O/A/P |
| **Hospital days** | Daniel's Days 2–5 are copies of one set (`laterDay`) | Each day's pages and keys from the case export, up to 10 days | One section per day in the export |
| **Repeat previous orders** | Copies yesterday's answer for the same page in the browser; `rpoSample` invents a yesterday when you jump | Server carries each day's orders, labs, medicines and room into the next day; scores whether repeating was right | Each day's orders as their own record linked to yesterday's |
| **Monitoring readings** | Made up from the exam vitals plus a fixed variation (`monReading`) | Real values per case and day, with the trend the case shows; continuous monitoring may alarm | Monitoring table per day in the export |
| **Lab High / Low** | Parsed from the Standard text (`outOfRange`) | A flag (high, low, critical) on each result row, using sex and age | From the lab data |
| **Medicines search** | Client-side list; rate mL/h and duration hours assumed | Server-side formulary search, home medicines first; units from the order catalogue | — |
| **Case content** | Bundled TypeScript (`daniel.ts`); much written by hand (09) | Served by the platform with question wording, findings, vitals and names next to the ids | — |
| **Professor notes and hints** | Fixed text per step (`profBrief.ts`, `profHelp.ts`) | Authored per case (or generated from the case and checked by a clinician) | Authoring fields per step |
| **Professor intro choice** | In memory (`st.walk`) | Saved on the visit; offered again on a replay | — |
| **Professor's voice** | 130 clips matched by exact words (`profClips.ts`), browser voice fallback | Lines keyed by id; clips generated per patient at authoring time | TTS step in the authoring pipeline; a line id in every message |
| **Professor's picture** | A still with a ring while he talks (`data-talking`) | His talking sprite, lip-synced to his voice | Swap the `<img>`, keep `data-talking` as the switch |
| **History nudges** | Word patterns, switched off (`LIVE_TIPS = false`) | From the same AI that scores the history, tagging each question as asked, so nudges and debrief agree | Small fast model per turn |
| **Report a problem** | localStorage (`sim-reports`) and a list in the prototype bar | `POST /reports`; Slack (`#oncall-medical` for medical reasons, `#oncall-bugs` for the rest); screenshot to storage; auto reports grouped by file | Slack incoming webhook, Block Kit |
| **Pause visit, finish later** | Calls OnCall's `pause(id, where)`: the patient shows as the one paused patient on Home; the page and answers are kept in this browser tab only (`sim-step`, `sim-answers`, `sim-chart`) | Pauses the visit on the server; the OnCall app shows it as the one paused patient; resume on any device | `POST /visits/:id/pause` |
| **End of the visit** | Calls OnCall's `finish(id, band)`: the visit's average score (`visitScore.ts`) becomes the nearest score band, and the debrief opens with that band's illustrative feedback, not this visit's answers. The old feedback page stays in the prototype bar | The server scores the visit per competency from the answers, chart and transcript; the debrief shows this visit's own Breakdown and feedback | `POST /visits/:id/finish` |
| **The learner's settings** | Voice, history mode, Your English, professor voice in localStorage | On the learner's profile ("You can change these any time in Settings") | — |

## Security and privacy notes

- Reports carry a screenshot of the page and the browser's user agent: store them with the learner's id, access
  limited to the content and support team.
- Speech to text sends only text; no audio is recorded or stored.
- Don't trust the client for scores, tries or time: compute them on the server.
