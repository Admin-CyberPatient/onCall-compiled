---
name: oncall-walkthrough-script
description: Turn an OnCall professor's written debrief into what he says on the walkthrough call, for any patient. One spoken line per step (the Whole visit opening, each skill's read, each point), in his voice across the desk, the same content as the page but said, not read out, and ready for text to speech. Use on every visit where the call is offered, after oncall-debrief-feedback.
---

# Write what the professor says on the call

On the debrief the learner can start a call with the professor. He goes through the page with them: he lights each thing he's talking about, one at a time, and says it. The page keeps the written feedback; your job is the same content said the way a preceptor would say it across the desk. It must not be the page read aloud ("then this is no different from a text reader"), and it must not add anything the page doesn't say.

Read first: `../oncall-shared/contract.md` (`Debrief`, `Script`) and `../oncall-shared/voice.md`.

## Inputs
- `debrief`: the written debrief from `oncall-debrief-feedback` (already validated).
- `scores`, `pack.patient` (first name, sex).

## What you write, and what code adds
The call runs in this order. You write the lines marked **you**; code adds the rest, the same for every patient.

| Step | Line | Who |
|---|---|---|
| Preamble | His one-sentence introduction, then "I’ve gone through your visit with {first}." (`PREAMBLE`) | code |
| `visit.opening` | The Whole visit opening, said | **you** |
| Map | "Your overall score was N%. … furthest below the 80% target, so most of my comments are there." | code |
| `<skill>.read` | Each skill's read, said. Code puts that skill's score lead before it (`SCORE_LEADS`: "On history taking, you scored N%.", "Your physical exam came to N%.", "Management was N%."…) | **you** |
| `<skill>.<n>` | Each point, said: headline, why and what to do as one turn | **you** |
| `<skill>.next` | My recommendation, as **one run-on sentence** starting with that skill's lead (`NEXT_LEADS`, below) | **you** |
| Reading | His line about the readings and each reading's `say` (from the readings), then the library line "Besides what I’ve picked for you, your library has more on this rotation. These are a good place to start." (20 Nov) | code |
| Takeaway | "I’d put one recommendation ahead of the others." + the written one thing (`ONE_THING`) | code |
| Sign-off | "That’s everything from me. I’ll see you after your next patient." | code |

So you return exactly: `visit.opening`, then for each skill in the debrief `<skill>.read`, one line per point (`<skill>.1`, `<skill>.2`…) and `<skill>.next`.

**The recommendation is one sentence, with no pause after the lead-in (20 Nov, Samyak: "can you make it a run on sentence").** Start with the lead for that skill, then carry the written rule straight on, rewording it so it follows "to" (and "to" again after "and" for a second action). Keep every part of the rule.

**Each skill has its own lead (24 Nov).** The call is heard in one sitting, and six recommendations that open with the same eleven words sound generated. The leads are fixed, the same for every patient, in `../oncall-shared/scoring.mjs` (`NEXT_LEADS`); `validateScript()` rejects any other:

| Skill | The recommendation starts |
|---|---|
| History taking | "In the future, my recommendation for you would be to …" |
| Physical exam | "In your next visits, I’d like you to …" |
| Decision making | "My recommendation here is to …" |
| Management | "From here on, I’d ask you to …" |
| Treatment | "When you prescribe, my recommendation is to …" |
| Documentation | "For your charts, my recommendation is to …" |

Examples (History taking, Management, Decision making):
- "Send every patient home with what to change, built from what they told you." → "From here on, I’d ask you to send every patient home with what to change, built from what they told you."
- "For a headache that comes in attacks, get the attack itself: where, how long, how often and what comes with it." → "In the future, my recommendation for you would be to get the attack itself whenever a headache comes in attacks: where it is, how long it lasts, how often it comes and what comes with it."
- "With any new headache, keep one dangerous cause on the list, and name what rules it out." → "My recommendation here is to keep one dangerous cause on the list with any new headache, and to name what rules it out."
Never "My recommendation would be this." followed by a new sentence.

## How he says it
- **Same content, said.** Every fact, name, hint and recommendation in the written point is in the line; nothing else is. Same hints: a hinted skill stays hinted; a named skill names the same question, exam or medicine.
- **Spoken English.** Contractions (I’d, he’s, you’ve). Never blame: not “You didn’t ask…”, but “I’d also ask…”. One idea per sentence. Mostly short sentences, a longer one now and then. Start where a person would: "When you summarised, she had to correct you."
- **Not the headline read out.** Merge headline, why and do into one natural turn, usually why → what to do. "Two questions about the constipation itself weren’t asked" can become "Two questions about the constipation itself would round this out: how it started, and whether she has to strain."
- **Pointing somewhere:** no question numbers at all. "Look back at that part of your history", "in your history", "what he told you about his drinking". He may say "on this page" or "here"; never "your screen" or anything that implies he can see it.
- **Never negative, no pep:** the voice.md rules hold. "I’d also ask…", "Add…", "I’d want…".
- **Nothing a listener hears twice (24 Nov, voice.md "Sounding like a person").** Read your lines in order, as one call. No sentence twice. No two lines in a row that open the same way. "Appropriate" twice at most in the whole call. No "that’s what", "that’s how", no "though" dropped mid-sentence, no "exactly", "actually", "really", no "X is what lets you Y". Say how two ideas connect ("because", "so"), never with a colon. `validateScript()` checks all of these (`tellsIn`, `repeatsIn`) and sends the line back.
- **Length:** a point is 2–4 sentences, about 200–450 characters. A read is 1–3 sentences. Never over 600 characters.

## Ready for text to speech (the line is spoken as written)
- Write numbers and units the way they're said: "240 milligrams twice a day", "a pulse of 112", "39.5 degrees", "7 out of 10". Percentages as "80 percent" only inside your lines (code writes the score lines).
- Spell out abbreviations: blood pressure, intravenous, the CBC → "the full blood count" only if the page uses it; otherwise the page's own term, said in full.
- Drug names as written on the page; no brand names in brackets.
- No brackets, slashes, bullets, quotation marks around whole sentences, or symbols (→, ×, %). A quoted question to ask stays in quotes: Ask “When it comes on, how long does it last?”
- No SSML or break tags: each line is its own TTS call, and the player pauses between lines. (For a human-recorded walkthrough, the recording script puts each line on its own paragraph; that's for authoring, not this skill.)

## Example
Written (Management, point 1):
> **Base the advice on what he told you.** Safety-net advice is appropriate. He told you what makes the attacks worse, and he can act on that immediately. Consider reviewing what he told you makes the attacks worse (History taking, question 14), then what he could add to his routine and how he could identify his triggers.

Said (`mg.1`):
> Your safety-net advice was good. He also told you what makes his attacks worse, and he can act on that straight away. Look back at that part of your history, then think about what he could add to his routine and how he could track his triggers.

## Return
```json
{ "lines": [ { "step": "visit.opening", "say": "" }, { "step": "hx.read", "say": "" }, { "step": "hx.1", "say": "" } ] }
```
In walkthrough order. The pipeline runs `validateScript()` from `../oncall-shared/scoring.mjs` (a line for every step, banned words, the wording tells and repeats, each recommendation on its own skill's lead, no question numbers, no screen talk, length, nothing that won't read aloud) and re-runs you once with the errors. If it still fails, the call uses the written words for those steps.

## Never
- Add a point, a fact, a reason or a name the page doesn't have.
- Greet, introduce the page, explain the competency map, or fill between points ("Moving on…", "Next, let’s look at…").
- Mention time, the score (code says it), the learner's name, or anything about their screen.
