> Copied from the OnCall design workspace (`docs/simulation/current/24_Simulation_Design_Critique.md`) on 26 Nov 2026. It is the design history, kept for context: where it disagrees with the code or with the numbered docs in this folder, the code and those docs win. Paths like `simulation/src/…` are this repo's `src/simulation/…`; `app-v2/` is the separate OnCall web app prototype, not in this repo.

# 24 · Simulation: design critique and the OnCall redesign

Samyak, 24 Nov 2026: "go through every single page, critique the design, and then tell me how you would improve it… And also try to redesign this with the design system of OnCall… the colors, the fonts, the spacing, the button size, everything."

This reviews the copy of today's simulation in `simulation/` (Eric Thompson, every screen in the 49 screenshots plus the AI History Taking version). Each page gets **What's wrong** and **How I'd fix it**. The tag after each fix says where it stands:
- **[in the OnCall look]**: built. Switch **Look** in the prototype bar (bottom left) between *OnCall* and *CyberPatient today*.
- **[proposed]**: changes how the simulation behaves or what it asks. Not built; needs your decision.
- **[built, proposed]**: a proposed change, built in the OnCall look on 24 Nov so you can try it. Keep or drop.

**Second pass, 24 Nov.** Samyak: the chart "looks bare bones, like a wireframe", fix the AI history, and build the proposed changes to review. Built: a new patient chart (§14), a new AI history (§4), and the proposed fixes in §3, §6, §9, §10, §11. Still not built: the professor and tries per step (later), dropping the "won't be able to return" check (visits are forward only, so it stays), and replacing the feedback page with the debrief.

---

## 1. Across every page

| What's wrong | How I'd fix it |
|---|---|
| **Three colour systems at once.** Lime for every header, button and selection; a different colour per skill level (green, yellow, orange, red); red, coral and orange buttons in modals; grey for the either/or screens. Lime is also the "done", "selected", "primary" and "decoration" colour, so it means nothing. | One app colour (navy, or the rotation's colour inside a rotation: cardio pink for Eric). Status colours only for status, always with a word. **[in the OnCall look]** |
| **Every panel has a filled lime header bar with a drop shadow.** Three bars side by side shout louder than the content under them. | Cards with a hairline and a soft shadow; the title is plain 17px text. **[in the OnCall look]** |
| **The main button is 56px tall, lime, with a hard drop shadow and grey text** (`#706b87` on lime is 2.1:1, below AA). It looks the same whether it's "Submit", "Continue", "Finish tests" or "Save Chart". | OnCall's button: 46px, radius 10px, white on navy (12.8:1). Only the step's own action is primary; Save chart becomes a secondary button. **[in the OnCall look]** |
| **Text is too light and too small.** Body `#706b87` on white is 5.3:1, but captions are `#9a98a8` (2.8:1), labels go down to 11px, and the asked questions turn `#c5c4cf` (1.8:1). | Figtree, 16px body, ink/body/muted from the OnCall tokens (all AA, muted AAA), 12px minimum. **[in the OnCall look]** |
| **Title Case Everywhere** ("Finish Patient History", "Hospital Office Management", "CHOICES MADE"). | Sentence case, no all-caps. **[in the OnCall look]** |
| **The breadcrumb doesn't say where you are.** "Initial Assessment \| Patient: Eric Thompson" and a long rule. Nothing says how many steps are left, or that the case has six sections and runs over three days. | A section stepper at the top: Initial assessment · Ancillary · Decisions · Day 1 · Day 2 · Send home, with ✓ on finished sections and "Step 2 of 4" for the current one. **[in the OnCall look]** |
| **(24 Nov) The stepper gave the path away.** Samyak: showing Day 1 and Day 2 tells students to send him home on day two. | The stepper shows only the sections done and the one you're in, with no numbers and no "Step n of m". The chart doesn't count the sections to come, and Day 2 only appears in it once reached. **[in the OnCall look]** The original simulation's own counts ("There are 10 applicable lab tests", "Choose 3") stay (Samyak, 24 Nov). |
| **(24 Nov) Show the journey, not the road ahead.** Samyak: keep showing where they've been. | The stepper shows the sections done, the current one, and inside it the pages done and the page you're on ("✓ Hospital setting › History taking"). **[in the OnCall look]** |
| **The frame is CyberPatient's platform**: lime rail (Home, list, brain, gear, books), language, notifications, profile and Report Issue. Inside a patient none of these help, and they invite the learner to leave mid-visit. | OnCall's "bare" visit frame: logo, the patient (portrait, name, age), the stepper, and one quiet **Stop for today**. The professor will sit in the corner later. **[in the OnCall look]** (Stop for today goes back to the start page in the prototype.) |
| **"?" and "Guide me" sit in the header and do nothing.** | Remove them; help is the professor's job inside the simulation (01 §4). **[in the OnCall look]**, the professor is **[proposed]** |
| **"Question submitted!" toast after every step**, bottom right, with an orange edge when you were wrong. It interrupts and doesn't say what to do next. | A calm status note, "Submitted", or "Submitted. That wasn't the expected answer." In OnCall this becomes the professor's line ("Not quite. Have another look.") with tries per step. **[in the OnCall look]**, tries and the professor **[proposed]** |
| **"Submit X? You won't be able to return to this section"** is a small floating box that covers the button you just pressed. | Same question, as an amber note above the button with **Go back** / **Submit**, easier to read. In OnCall, consider dropping it for steps that can't be undone anyway and only keeping it where it matters (History, Physical exam). **[in the OnCall look]**, dropping it **[proposed]** |
| **Phone:** the real simulation is desktop only. | Columns stack (scene, task, chart); the stepper scrolls sideways; buttons stay 44px tall. **[in the OnCall look]** |

## 2. Start page (select a doctor, skill level)
- **What's wrong:** two rounded boxes with a lot of empty space; the four level tiles use four loud colours and huge numbers; "Start case" is 32px bold lime; the patient card has an 11px "Cardiac" tag. In OnCall, the patient page already does this job (Meet {name}, voice chosen once, the phase sets the help level), so this page is mostly redundant.
- **How I'd fix it:** one card per decision: the patient on the left (portrait, name, age, the complaint as a quote), on the right **Doctor's voice** (two choice rows with a speaker button), **Level** as plain choice rows (number + name, no rainbow), **History taking** (choose questions / ask in your own words), and one large **Start the visit** button. **[in the OnCall look]**
- **[proposed]** In OnCall, skip this page entirely: the patient page's Meet button opens the visit, the voice comes from Settings, and the phase (Guided / Supervised / Independent) sets the level.
- **Done (24 Nov):** the start page is now a copy of app-v2's patient page in v2's app frame; **Meet Mr. Thompson** opens a short setup (voice, history mode) and starts the visit.

## 3. History taking, click-through
- **What's wrong:** categories are 18px bold rows with 54px boxed icons, and you only see three of eight; "Go back" is a 50px lime bar with 24px black text; asked questions turn grey and look disabled (they still work); no count of what you've asked; the two tabs (Category view / Search question) look like a table header.
- **How I'd fix it:** a segmented control (By topic / Search); categories as compact rows with a small icon, name and "3 asked"; questions as choice rows; asked ones keep full contrast with a ✓ and the word "Asked"; Back is a small text button. **[in the OnCall look]**
- **[built, proposed]** Show the patient's answer under each asked question in the list, so the learner can re-read it without scrolling the scene caption. Built: his answer sits under the question in muted text, in quotes.

## 4. History taking, AI conversation
- **What's wrong:** good bones. Small issues: the input is outlined in lime twice; the bubbles are bold, which makes a long conversation tiring to read; the switch is tiny (30×16).
- **How I'd fix it (redone 24 Nov):** a chat, not a form. **[in the OnCall look]**
  - Header: "Take the history" / "Ask Eric anything, in your own words." with a "12 left" tag that turns amber at 5.
  - Before the first question: his face, "Eric is waiting for you.", and three openers that fill the box (you still send them).
  - His answers on the left beside his portrait (grey bubble); your questions on the right in the rotation colour; typing dots while he answers.
  - Composer: one box with the question on top and, under it, the mic, the **Review before asking** switch, and **Ask**. Enter sends. With review on, the question waits in a dashed box with Edit / Ask.

## 5. The scene and its caption
- **What's wrong:** the caption is a black bar across the bottom of the patient, with the question and answer separated by a lime rule; long answers cover the patient's face on short screens.
- **How I'd fix it:** a speech bubble over the bottom of the scene: "You asked …" in small text, the patient's answer as a quote. **[in the OnCall look]**
- **(24 Nov) Daniel talks.** His mouth moves in time with each letter of his answer (the case export's letter timings), and he blinks. Still with reduced motion. **[built]**

## 6. Physical exam
- **What's wrong:** 22 icon-only tools under 11–13px headings; the names only appear on hover, so on a touchscreen you can't tell a reflex hammer from an otoscope; tools you can't use yet are pale grey with no reason given; the selected tool is a lime double ring.
- **How I'd fix it:** each tool keeps its icon and gets its name under it (12px); unavailable tools say why on focus ("Zoom in on the face first"); the selected tool has a navy border and tint. **[in the OnCall look]** (names under tools; the "why" text is **[proposed]**)
- **[built, proposed]** Group by what the learner is trying to do instead of by tool type. Built as **Listen and feel** (methods), **Measure** (vital signs), **Move the patient**, **Close up** (tools). While the close-up tools are locked, a line says why: "Zoom in on his face first: Zoom, then the marker on his face." Findings so far show in the chart's Physical exam section, which fills as you examine.
- **Second version (24 Nov), the one to review, with Daniel Carter's own images.** Samyak: "intuitive… on the main page… works on the phone… a reason for everything." What was wrong with the first: 22 tools fighting for 356px at 1280 (they need 763), the patient had to be rotated, laid down and zoomed by hand before most tools would work, and on a phone the result appeared off-screen above the tools. Now: choose a body region, then what to do there; the picture turns to the view that needs; every place is a chip and a marker; the angle buttons count places left per side; on a phone the picture stays at the top. Eric keeps the tool grid for comparison. **[in the OnCall look and today's look]**

## 7. One-answer and several-answer steps (Emergent care, Differential, Working diagnosis, Management plan, Hospital setting, Follow up)
- **What's wrong:** small 18px radio circles with 16px labels and 16px gaps, so the target is the circle plus the word; "Please select your answer" repeats the question; for the differential you must pick exactly three but nothing says so, and the fourth tick silently does nothing.
- **How I'd fix it:** whole-row choice cards (56px, border, selected = 2px navy border on the tint); the differential says "Choose 3" with a live count ("2 of 3 chosen"). **[in the OnCall look]**

## 8. Orders (general orders, home orders) and the order pop-up
- **What's wrong:** categories look like the history rows; done ones go grey; the pop-up has a 26px title, a **red Cancel** and a lime Submit; the frequency rows use a grey segmented control unlike anything else.
- **How I'd fix it:** each category row shows what you ordered under its name and a ✓; pop-up = OnCall modal (20px title, × close, secondary Cancel, primary **Save order**); the frequency control uses OnCall's segmented style. **[in the OnCall look]**
- **Day 2 repeat rows ("RPO" / "New")**: "RPO" is jargon in a lime button. Label them **Repeat** and **Change**. **[in the OnCall look]**

## 9. Inputs (fluids, blood products)
- **What's wrong:** the list of choices and the summary ("Fluids (0): No Fluids selected" in dark pills) compete; the pop-up has a lime bar title, a coral **Close** and lime **Save**; rate and duration have no units.
- **How I'd fix it:** OnCall modal, secondary Close + primary Save; the summary as plain lines under each type. **[in the OnCall look]** Units on rate (mL/h) and duration (h) **[built, proposed]** (the units are assumed; the real data must say them). The summary is a short list: Oral fluids / IV fluids / Blood products, each with "Normal saline · 100 mL/h · for 8 h" or "None".

## 10. Medications
- **What's wrong:** a 10-row table with tiny lime "+" squares, a pager with a fake "Records per page" box, and a beige prescription pad with a large decorative "Rx"; the remove button is a red square.
- **How I'd fix it:** OnCall table (13px headers, 15px rows); an **Add** button per row that becomes "Added"; the prescription as a quiet card ("Prescription for Eric Thompson · 2 medicines") with each medicine as an inner box and a plain × to remove. **[in the OnCall look]**
- **[built, proposed]** Search first: the table stays closed until you type a name or strength, with "Browse the list instead" for anyone who wants it. Not built: the patient's own medicines first (the case data doesn't list them in this copy).

## 11. Lab tests and results
- **What's wrong:** "CHOICES MADE: 0/10" in an 11px all-caps pill; the Results column shouts "Please select a test to see the results" in 21px bold; values are underlined, normal and abnormal look the same; the chart's Lab tests tab has a lime "Results" mini button inside each row.
- **How I'd fix it:** "0 of 10 ordered" as a tag; an empty state that says what will appear ("Order a test to see its results here"); results in the OnCall table. **[in the OnCall look]**
- **[built, proposed]** Flag values outside the standard range with the word "High" / "Low". Built by reading the Standard column ("a - b", "< x", "> x", the male range when there are two). The value goes bold and gets an amber **High** or **Low** tag. Real data should send the flag rather than have the page parse text.

## 12. Consultations and recommendations (tags)
- **What's wrong:** chosen items become 12.5px uppercase lime pills, stacked one per line.
- **How I'd fix it:** OnCall tags in sentence case, wrapping in a row, with a × to remove. **[in the OnCall look]**

## 13. Either / or (Perform or skip the exam; repeat medications)
- **What's wrong:** a grey gradient panel on a photo of a curtain, lime buttons and "- Or -" between them; the repeat-medications screen puts the previous list in a black-outlined box with "No given instructions".
- **How I'd fix it:** two choice cards side by side, each with its action and a one-line consequence; yesterday's medicines as a list inside the "Repeat" card. **[in the OnCall look]**

## 14. Patient chart
- **What's wrong:** ten tabs in a 380px column, so you see two and a half; arrows step one tab at a time; the tab jumps when the step changes; labels 17px but inputs have 2px corners; the Submitted accordions look like form fields; the Discharge notes toolbar is a row of grey boxes.
- **First pass:** a Section menu with previous / next. Samyak, 24 Nov: it looked "weird… bare bones, like a wireframe". Replaced.
- **How I'd fix it (redone 24 Nov):** the chart reads like a document. **[in the OnCall look]**
  - Header: "Patient chart", "Eric Thompson · 60 · Male", and a save tag ("Saves as you type" → "Saving…" → "Saved").
  - Only the sections reached so far, as a list with an icon each; the current one says **Now** and opens by itself; "5 more sections open as you go" at the end.
  - Each section has filled note fields that grow with the text, then what you've submitted so far (four lines, then Show all).
  - Section by section: hypotheses as a numbered list; exam findings as they're found; lab tests each with **Supports** / **Rejects** and a link to its results; the working diagnosis in a quiet box; progress notes with a Day 1 / Day 2 switch and S, O, A, P labels; discharge notes as a document with its toolbar. "Rationale" is now **Your reasoning**.
- **[built, proposed]** Autosave the chart and drop the Save button; show only the sections reached so far. Both built (autosave is faked: nothing is stored).
- **Third pass (24 Nov, Samyak: deep into the visit the chart got so long you had to scroll to reach the current step; the open section wouldn't close).** The current step's section is always first and open; earlier sections are closed rows under "Earlier", newest first; one section open at a time, and clicking it again closes it. **[in the OnCall look]**
- **Fourth pass (24 Nov), the one to review.** Samyak preferred CyberPatient's horizontal tabs; nothing serious was wrong with them. The chart is the tabs again, with: only the sections reached (no hint of what's ahead); the current step's tab selected and scrolled into view; empty-field counts on each tab and an "Empty" label on each blank; "Next empty field"; a drawer from the right under 1200px wide (zoomed in), opened from a "Patient chart · N empty" button; a check before the visit ends listing the empty fields; "Start from Day 1's notes" on Day 2. It points out blanks only, never what to write. **[in the OnCall look]**

## 15. Feedback page (end of the simulation)
- **What's wrong:** a lime pill-shaped header with a 36px name and four stats; a 4-column body (sections, steps with score and time, two answer boxes) that is cramped at 1280; the filter pills are four different colours; ✓ and ✗ are colour-only circles; times per step; "Comment as Samyak Teacher" is an instructor tool on a learner page.
- **How I'd fix it:** OnCall header (portrait, name, level tag, score, date, time spent), sections as a nav list, a segmented filter, and status words ("Asked", "Missed", "Correct", "Incorrect") instead of colour-only marks; no time per step (OnCall rule: no time except Time spent on the debrief). **[in the OnCall look]**
- **[proposed]** In OnCall this page goes: finishing the simulation opens the OnCall **Debrief** (professor's feedback + Breakdown), which already covers everything here.

---

## What's still to decide (Samyak)
1. Keep the CyberPatient look in the prototype for comparison, or drop it once the OnCall look is agreed?
2. Rotation colour inside the visit: navy, or the rotation's own colour (Eric → cardio)? The rules say the rotation's colour; both are in the Look menu.
3. The [built, proposed] items: keep or drop each (history answers, exam groups, input units, search-first medicines, High / Low, autosave and reached sections only).
4. Still [proposed]: replace the feedback page with the debrief; the professor and tries per step (later).
