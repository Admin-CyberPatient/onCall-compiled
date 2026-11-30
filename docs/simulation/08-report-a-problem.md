# 08 · Report a problem

How learners (and the professors testing content) tell CyberPatient about a medical inaccuracy, a missing or odd
asset (a picture, a heart or lung sound), or a bug, with as little effort as possible. Code: `src/simulation/report.tsx`, styles
at the end of `src/simulation/oncall.css`.

## Two ways in

- **A flag on the thing itself**, with reasons written for that kind of thing:
  - the exam picture (bottom left of the stage), a vital sign's reading card, the patient's answer (on hover under
    each answer bubble), a lab or imaging result (results header), the professor's "Not quite" line.
- **Report a problem** in the visit's top bar (an icon only on a phone), for anything else.

## The sheet

1. **Which one?** (exam flag and top bar): the last few things the learner did, as chips (exam tool and place,
   question asked, test opened), newest first. On the exam flag the newest exam action is already picked. A sound
   tool (auscultation, percussion) shows a sound icon and puts the sound reasons first. The top bar adds "Something
   else on the page".
2. **What's wrong?** Plain reasons for that kind of thing (e.g. exam: "A sound is missing or won't play", "The sound
   is wrong for this place", "The picture is missing or won't load", "The picture looks wrong", "A place to examine is
   in the wrong spot", "The finding is medically incorrect", "Something else").
3. **More exactly (pick any):** chips that finish the sentence ("The sound is wrong": Too quiet, Crackles or static,
   Wrong sound for this place…; medical reasons: Wrong value, Wrong normal range, Out of date guidance…). Most
   reports need no typing.
4. **Note**, optional except for "Something else" (needs text or a chip). Medical reasons ask "What should it be?".
   The note box has **Speak** (speech to text: the artifact's dictation, or the browser's own speech recognition).
   While listening: "Only the words are sent, never the recording." Hidden where speech to text isn't available.
5. **Screenshot**, taken automatically when the sheet opens (html-to-image, the page as the learner sees it, without
   the sheet), included by default; untick it or use a different one (file or paste).
6. **Sent with your report** (collapsed): what's attached without asking.
7. **Send report** → "Thanks, it's sent. The CyberPatient team will look into it." The visit isn't touched and no
   tries are used.

## Sent automatically (`context()`)

Patient and case id, page (section · page · step id), phase, what the learner last did, what the learner saw (the
finding or value on that thing), browser and system (from the user agent), screen size, time, the last 5 page errors,
app version.

## Found automatically

A picture, sound or video that fails to load (any `<img>`, `<audio>`, `<video>`, `<source>` on the page, and the
professor's clips) is reported once per file, with its path, marked "found automatically". The learner sees nothing.

## Report shape (`Report` in report.tsx)

```ts
{ n, target: { kind, what?, shown?, sound?, asset? }, reason, details?: string[], medical: boolean,
  note, shot?: dataURL, ctx: Context, auto?: boolean }
```
`kind`: `general` | `exam` | `vital` | `answer` | `lab` | `image` | `feedback`. `asset`: the view or file (e.g.
`daniel/torso`, or a file path).

## In the prototype

Reports are kept in localStorage (`sim-reports`, newest 30, screenshots on the newest 3) and listed under the
prototype bar's **Reports sent** as the Slack messages they would become: medical reasons to `#oncall-medical`, the
rest to `#oncall-bugs`.

## For production

`POST /reports` with the signed-in learner's id; the server stores it with case id, step id and asset id, uploads
the screenshot to storage (don't put it in the message), and posts to Slack (incoming webhook, Block Kit). Group
automatic reports by file path so one broken file is one ticket. Optionally tell the learner when it's fixed. Not
built yet: "+1" on a report someone already sent. See 10.

A "Mark it, tell us later" option (save the moment, finish at the end of the visit) was tried and removed on 26 Nov:
an extra step learners would forget.
