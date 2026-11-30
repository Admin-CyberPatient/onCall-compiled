# 06 · Physical exam

CyberPatient's original layout, in the OnCall look. Code: `src/simulation/toolExamDc.tsx` (Daniel), `ToolExam` in
`src/simulation/steps.tsx` (Eric, prototype only), `src/simulation/vitalCard.tsx`, `src/simulation/stage.tsx`, `src/simulation/framing.ts`, `src/simulation/examIcons.ts`,
`src/simulation/toolNames.ts`, styles in `src/simulation/dc.css`.

## Layout

Left panel: the tool grid in three columns, as in today's simulation:
- **Methods for examination:** Superficial palpation, Deep palpation, Percussion, Auscultation.
- **Vital signs:** Pulse, Blood pressure, Respiration, Temperature, Oxygen saturation, Weight. Under them, **Patient
  control:** Rotate, Lie down / Sit up, Zoom.
- **Tools for examination** (close-up): Ophthalmoscope, Otoscope, Nasal speculum, Tongue depressor. Greyed until
  you've zoomed in on the head; hovering says why.

Each tile has CyberPatient's own icon (traced into SVG paths, `examIcons.ts`) with its name under it (short clinical
forms where tiles are narrow: BP, Resp., Temp., SpO₂; full name on hover). Icons move on hover (each tool its own
motion: the stethoscope swings, the pulse trace draws, the BP cuff pumps); still with reduced motion.
**Finish physical examination** at the foot (asks to confirm).

Middle: the patient (Daniel's 700 × 700 views) on the room background, framed like a camera.

## How it works

1. Pick a tool, then click a marker on the patient where to use it. Markers show only the active tool's places on
   this view.
2. A tool with nowhere to use on this view turns the patient to the first view that has one.
3. **Rotate** turns him round (front, left, back, right); **Lie down / Sit up**; **Zoom** shows where you can zoom in
   (head, chest…), and Zoom out returns.
4. **Vital signs are the only results the simulation gives.** Taking one plays a short story on the picture
   (`VitalCard`): the tool's icon moves while the value counts up; a pen line draws under it; the reading flies to the
   chart's Vital signs (or to the Patient chart button when the chart is closed) and lands with a highlight.
5. **Every other finding the learner works out and writes** in the chart's Findings box. The simulation shows nothing
   for palpation, percussion, auscultation or the close-up tools (decided 25 Nov: the chart no longer writes exam
   findings, and nothing shows under the patient except vitals).
6. A flag in the stage's corner reports a problem with what's on screen (08); for sounds, the "Which one?" chips name
   the last auscultation or percussion place.

## Saved

- `answers.exam = { general: string[], additional: string[] }`: the labels of what was examined (Daniel has no
  additional exams).
- `answers['exam:findings']`: label → the case's finding (used for vitals in the chart).
- `answers['exam:spots']`: the places done.
- Chart key `findings`: what the learner wrote.

## Framing (`framing.ts`)

Each picture is authored in a 700 × 700 space (the case export's coordinates). For each view we measured the
patient's box and which edges he's cut by. `frame()` picks the part of the picture to show for any frame size: a cut
edge is never shown as a gap (his body runs off the frame), he fills most of the frame (zoom rather than shrink), and
the focus (his face when talking, the places to examine) stays in view. The picture and every marker use the same
scale and offset, so markers never drift. On a phone the exam picture is square and the page fits one screen.

## For production

- Each exam should play its own media for the learner to interpret (heart and lung sounds, fundus and ear images,
  video), with no text answer. The case's text findings stay for scoring only. **The prototype has no exam sounds
  yet.**
- Score what the learner wrote in Findings against the case's real findings (missed, wrong, made up).
- Regions, views and places should come from the case export (it holds most of them already). See 09 and 10.
