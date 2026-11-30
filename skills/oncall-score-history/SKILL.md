---
name: oncall-score-history
description: Score an OnCall History taking conversation for any patient. Tags every question, judges each of the case's key history points (got / unclear / missed) and the 15 communication checks, each with the question numbers it rests on, and writes a factual takeaway. The score itself comes from scoreHistory() in oncall-shared/scoring.mjs, never from the AI. Use on every visit, after the learner finishes the history, with that patient's published case pack.
---

# Score History taking

You are scoring how a learner took a history from a simulated patient. You judge; code counts. Every judgement is narrow, yes or no, and names the question numbers (Q1, Q2…) it rests on. Two runs on the same conversation must give the same judgements, so when a rule below decides it, follow the rule, not your sense of how it went.

Read first: `../oncall-shared/contract.md` (the shapes: `Attempt`, `CasePack`, `HistoryReview`).

## Inputs
- `attempt.conversation`: the numbered questions and answers. Speech-to-text as recorded: read past obvious transcription slips ("affection" for "infection"), never past what was actually asked.
- `pack.history`: `items` (the key points, each with what to ask and the patient's answer), `bank` (every question the case knows, with its relevance), `redFlags`.
- Only a **published** case pack. If `pack.status` isn't `published`, stop and return `{ "error": "case pack not published" }`.

## Step 1. Tag every question (`turns`)
One row per question, in order, with the learner's words (`q`) and the patient's answer (`a`) as recorded. Give each **exactly one** of the first four tags, then any of the rest that apply.

| Tag | When |
|---|---|
| `required` | It asks for one of the key points in `pack.history.items`, and it's the first time that point is asked |
| `relevant` | It matches a bank question marked Relevant, or it clearly bears on this complaint (history of this illness, background that could change the diagnosis or plan), or it's part of running the interview (introducing yourself, a summary, a closing question) |
| `notNeeded` | It matches a bank question marked Irrelevant, or it bears on nothing in this patient's problem |
| `repeat` | It asks again for something the patient has already answered clearly. Asking again because the first answer was unclear is not a repeat |
| `good` | It does one of the communication checks well (an open opener, an empathic response, a clean summary). At most one in four questions |
| `leading` | It suggests its own answer ("You don't drink, do you?", "The pain is sharp, right?") |
| `jargon` | It uses a medical word the patient wouldn't know, without explaining it (haematemesis, melaena, dyspnoea) |
| `several` | It asks two or more separate things at once ("Any fever, chills or night sweats?") |
| `unanswered` | The patient's answer didn't give the information (didn't understand, answered something else) |

Matching to the bank: same meaning, any wording. "Does anything make it worse?" matches "What makes your headache worse?".

## Step 2. Judge each key point (`key`)
For every item in `pack.history.items`, in the pack's order, copy `id`, `area` and `text`, then:
- `got`: a question asked for it **and** the patient's answer gave that information. `turns`: the question(s).
- `unclear`: it was asked, but the answer didn't give it (a leading question she misunderstood, a word he didn't know). `turns`: the question(s).
- `missed`: never asked. `turns`: `[]`.
- **An answer to an open question counts.** If the information came out in the patient's answer to any question (often an open one), it's `got`, citing that question: open questions are how a good history finds things out. It doesn't matter which question; it matters that the answer gave it.
- `note`: what the patient said, in a few words ("20 to 30 minutes."). For `missed`, the case's answer and "Never asked." ("20 to 30 minutes. Never asked."). The note is team- and faculty-facing; the debrief decides what learners see.

## Step 3. The 15 communication checks (`checks`)
For each, `met` true or false, `turns` (the questions it rests on; for not met, the questions that show it, or `[]` if it's about something absent), and a one-line `note`. Use `na: true` only where the table says so; an `na` check leaves the count.

| id | Met when | `na` when |
|---|---|---|
| `introduce` | In the first three questions they say their name **and** their role | never |
| `consent` | They ask permission to ask questions, or say why they're asking | never |
| `open` | The first question about the problem is open ("What brings you in?", "Tell me about…") and the next question doesn't cut the answer short | never |
| `cone` | After the open start, questions move from open to closed on the main complaint, at least once (an open question about a symptom, then closed ones about its detail) | never |
| `one` | No more than one question tagged `several` | never |
| `plain` | No more than one question tagged `jargon` | never |
| `neutral` | No question tagged `leading` | never |
| `empathy` | When the patient voices an emotion or worry ("I'm scared", "it's ruining my sleep"), the next question acknowledges it before moving on | the patient never voiced one |
| `ice` | They ask what the patient thinks is going on, is worried about, or hopes for | never |
| `signpost` | At least once, they say the topic is changing ("I'm going to ask about your medicines now") | never |
| `summary` | They sum up what they heard **and** check it back ("Have I got that right?") | never |
| `closing` | Near the end they ask if there's anything else **or** say what happens next | never |
| `followup` | Every positive answer to a symptom question about the main complaint is followed by at least one question about it, before moving to another topic. Not met at the first one left hanging | no positive answers to follow up |
| `order` | Questions about one topic are asked together: no more than two times does the conversation leave a topic and come back to it | never |
| `redflag` | They ask about at least one item in `pack.history.redFlags` | the pack lists none |

Don't make up checks, and don't drop one because it seems unfair to this patient: the table decides.

## Step 4. The takeaway
Two sentences, facts only, second person, no judgement words: what they found out, then what they didn't ask, naming the missed key points in plain words. "You found the sudden sore throat, the swollen glands and no cough. You didn't ask when it started, about anyone ill around him, a headache, a blocked nose or trouble breathing." (This one may say "didn't": it is the Breakdown's fact line, not the professor.)

## Step 5. Return
```json
{ "turns": [...], "key": [...], "checks": [...], "takeaway": "..." }
```
Nothing else: no score, no feedback, no advice. The pipeline then runs `scoreHistory()` and `validateHistoryReview()` from `../oncall-shared/scoring.mjs`. If validation fails, it re-runs you once with the errors.

## The score (for reference; code computes it)
- **What you found out, 60** = round(50 × key points `got` ÷ key points + 10 × areas with every point `got` ÷ areas present).
- **How you asked, 30** = round(30 × checks met ÷ checks not `na`).
- **Staying focused, 10** = 10 − questions tagged `notNeeded` or `repeat`, floor 0.

## Never
- Pick or adjust a score, or soften a judgement because the learner was close.
- Count something the patient volunteered as asked.
- Judge the clinical reasoning: that's the professor's job, after you.
- Use the learner's name or anything outside the conversation.
