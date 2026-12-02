# 05 · History taking

Two ways to take the history, chosen on the "Before you meet…" overlay (01). **AI conversation is the default** and
CyberPatient's main selling point. Hospital days' history (Inquiry) is always Choose questions (`modeFor`).

Code: `src/simulation/steps.tsx` (`HistorySwitch`, `AiHistoryStep`, `HistoryStep`), `src/simulation/aiPatient.ts`, `src/simulation/voiceTalk.ts`,
`src/simulation/stage.tsx` (`TalkingPatient`), styles in `src/simulation/aihistory.css`.

## Ask in your own words (AI conversation)

The learner talks or types to the patient, who answers like a person. It reads as a conversation, not a form.

- **No starter questions.** The introduction and the open start are scored, so suggesting openers would give the
  points away. The box only says how it works, never what to ask.
- **Up to 30 questions** ("You can ask up to 30 questions"). A question the patient didn't understand ("Sorry, I
  didn't catch that…") doesn't count.
- **One ask box** (1 Dec; was a Talk | Type switch plus a call panel that took half the panel). Idle it's one row:
  **Talk to Daniel** (the main, filled button; talking comes first) and a keyboard square, **Type instead**, that
  swaps in a text box (with a mic square to go back). The mic is off until you press Talk.
  - **On a call** the same box holds your words on top (bars show the mic level; an × clears them so you can say it
    again), and **Ask** on the same line, and one row under them: **Auto-send** and **Mute** together on the left, **End** on
    the right. Never a button per turn. What you
    say fills an editable draft; you press **Ask** (or Enter). Nothing is sent on silence unless **Auto-send** is on
    (off by default, remembered in `sim-ai-auto`; it was called "Ask when I pause").
  - **Auto-send:** the turn ends after a pause whose length depends on the words (`turnWait`): a finished
    question (starts with what / when / how / do / is / can… or ends in "?") goes after 1–2 s; a sentence ending on
    a dangling word waits 4 s; anything else 1.8–3.5 s, learned from the speaker. After it ends there's a 900 ms grace
    (`GRACE_MS`) with the patient's typing dots; if you keep talking, the send is cancelled and your words join the
    question. No countdown, nothing to click in time.
  - While the patient answers, the mic stops listening (so it doesn't hear him) and reopens by itself.
  - **Your English** (Canada, India, Nigeria…, or Automatic from the browser's languages) sets the recognition
    locale; chosen once on the overlay, never asked on this screen.
  - **Typing:** the same box; Enter asks. No review step.
- **The patient answers** in a chat bubble and, on the stage, with his talking frames (below). His voice: the
  browser's speech synthesis in the prototype.
- **Finish patient history** at the foot of the panel ends the page (asks to confirm).
- Each answer bubble has a Report a problem flag (08).

### How the prototype fakes the AI (`aiPatient.ts`)

No model, no network. The question is reduced to key words (stop words dropped, synonyms collapsed: "hurt", "ache",
"sore" → "pain"…) and matched to the closest question in the case's click-through list; the patient gives that
question's scripted answer. If nothing matches, he asks you to say it another way. With speech, up to five
recognition guesses are tried and the best match wins (`replyToSpeech`).

What gets saved:
- `answers[stepId]`: the **case question ids** (their text) the learner's questions were matched to. This is what
  scoring uses (Required / Relevant / Irrelevant).
- `answers[stepId + ':chat']`: the transcript (`{ who: 'you' | 'patient', text, miss? }[]`).

**Production** (see 10): a language model plays the patient from the case file and only answers what the case
supports; a classifier maps each free-text question to the case's question ids so scoring still works; the transcript
is stored with the visit for the debrief's history scoring. CyberPatient keeps speech to text in the browser
(`react-speech-recognition` on the Web Speech API, no paid service): port `turnWait`, the draft model and the grace
period on top of it. Chrome on Android restarts the mic constantly: fall back to tap-to-talk there.

## Choose questions (click-through)

Topics (Patient information, Chief complaint, History of present illness, Past medical history, Family history,
Social history, Review of systems…) as tiles, then the questions in a topic, plus search. Picking a question shows
the patient's answer under it and on the stage. Asked questions are ticked. **Finish patient history** ends the page.
Saves `answers[stepId]`: the questions asked, in order.

## Inquiry (hospital days)

Same click-through, with the day's questions ("How are you feeling?", "Do you have any pain?"…). Never the AI
conversation.

## The talking patient (`stage.tsx`, `TalkingPatient`)

Daniel has 12 mouth frames and a blink overlay. For each answer the case export gives the start time of every letter
(`lip: { say, t[], end }`); the frame per letter is picked from the letter's shape, so the mouth follows the words. A
blink every 3–6 s. Still frames when the learner asks for reduced motion. The export's audio was unusable, so there's
no recorded patient voice yet: production should play the answer's audio and drive the frames from the audio
element's `currentTime` so they never drift.

## Phone

History taking fits one screen on a phone (390 × 844): the conversation fills the space, the patient sits small at
the top, the professor's guide is a bottom sheet, and the Guide / Patient chart buttons fit on the stage.
