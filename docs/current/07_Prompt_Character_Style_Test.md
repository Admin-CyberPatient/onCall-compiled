---
title: Codex prompts: professor images (illustrated vs realistic) and the style test
date: 2026-11-13
status: Active. Supersedes 06_Prompt_Professor_Character.md (no expression sheet, mouth chart or rig for the MVP). Simulation behaviour: 16_Professor_In_Simulation_Plan.md.
---

# Professor images: illustrated vs realistic

## What we decided (13 Nov)
- **Static only for the MVP.** No animation, mouth sets or rig. Swapping images is the only "motion".
- **Make both styles and test them with people** before locking.
- **The nurse gets one image** (she stays 2D for now). **The professor gets 5 state images**, because her face helps tell the learner how they're doing.
- **She is never upset**: no sad, disappointed or annoyed face, no escalation across retries.
- **Text always carries the message.** The face supports it.

## The patients we're matching (13 Nov)
The simulation's patients are moving from 3D renders (Adha Hunt today) to **photoreal images** (Adeline Yen Mah's new set: straight-on, seated, even soft light, neutral face, plain clothes or a blue gown, cut out on transparency). So "realistic" means **photographic**, matched to that set, not a 3D render. Copies are in `character-design/professor/references/`.

**She must never be mistaken for a patient.** Patients face the camera straight on with a neutral face, in plain clothes or a gown, cut out. The professor gets a slight three-quarter turn, a slight smile, a white coat and stethoscope, and a plain soft background of her own. Avoid a shoulder-length dark bob (Adeline has one): short crop or hair neatly tied back.

## The professor's 5 states (rules §4)

| # | State | When it shows | Face |
|---|---|---|---|
| 1 | Attentive | Default; also when the learner gets a step right first time | Calm, focused, slight half-smile |
| 2 | Nudge | Wrong answer with tries left; out of tries; a build step not right | Focused and encouraging: brows slightly raised, small closed-mouth smile, leaning in a touch. Reads as "you can do this", never a frown |
| 3 | Pleased | Right after a retry; a clean section | Clear approving smile, slight nod tilt |
| 4 | Warm | First patient, the break nudge, welcome back, case finished | Relaxed, kind, softer eyes |
| 5 | Curious | On stop ("What's your leading thought so far?") | Head slightly tilted, one brow raised, listening |

---

## Prompt 1: professor round 1 (paste into Codex, opened on `OnCall_Design`)

```
We're designing the professor for OnCall, a virtual hospital for medical learners. She sits as a small corner avatar on top of the patient simulation and reacts to the learner's answers. All images are STATIC. We want to compare an illustrated and a realistic version before choosing.

Read first: docs/current/07_Prompt_Character_Style_Test.md (states table and "The patients we're matching").
Reference images, all in character-design/professor/references/:
- nurse-2d.png: our charge nurse. The illustrated style must match her exactly.
- patient-new-adeline-seated.png, patient-new-adeline-head.png, patient-new-adeline-exam-sheet.jpg: how patients will look soon. The realistic style must match their photographic realism, skin, light and colour.
- patient-current-adha-hunt.png: how patients look today (3D render), for context only.

Who she is: an attending physician and medical professor, a woman around 40. Sharp, warm, direct. A colleague who teaches, not a mascot.
Look (keep in every image): white doctor's coat with clear lapels over a charcoal or deep-plum top (not green, not lime, not navy, not blue); short dark hair, either a short crop or neatly tied back (no shoulder-length bob, no grey streak); no glasses; a stethoscope around her neck with grey tubing; no lanyard; optional small plain coat badge with no text. Grounded adult proportions, normal-sized eyes with visible lids, slight natural asymmetry.
Framing (both styles): head and upper torso, slight three-quarter turn, crop low enough to show the coat lapels, square 1024×1024.

Identities (same look, three people): 
A. a woman of South Asian descent
B. a woman of East African descent
C. a woman of East Asian descent
Avoid stereotypes in any direction.

Style "illustrated": match nurse-2d.png exactly: flat vector shapes with soft tonal steps, no outlines, the same skin rendering, plain white background.
Style "realistic": a photograph of a real clinician, matched to the new patient images: same realism, natural skin texture, real fabric, soft even front light. NOT a 3D render, game character, or airbrushed AI portrait. Plain soft grey background (not transparent, not white, not black) so she never reads as a cut-out patient. She does not face the camera straight on, and she is not seated.

For each identity and style, make two states from the table: 1 Attentive, then 2 Nudge. Make Attentive first and use it as the edit base for Nudge, changing only the face and a slight lean, so it is unmistakably the same person, clothes, light and crop. Nudge must read as encouraging, never annoyed or disappointed.

Avoid: glossy or plastic skin, big shiny eyes, chibi proportions, exaggerated grin or frown, waving, sparkles, glow, bokeh, dramatic or rim light, floating medical icons, red crosses, any text, stock-photo pose, anything in the nurse's green or lime.

Save ONLY inside character-design/professor/round-1/ (create it; if it already exists, use round-2 instead and never overwrite):
  illustrated/A-1-attentive.png, illustrated/A-2-nudge.png, … C-2-nudge.png
  realistic/A-1-attentive.png, realistic/A-2-nudge.png, … C-2-nudge.png
Do not change anything outside character-design/professor/.

Then make character-design/professor/round-1/compare.html (one self-contained page, relative image paths):
1. A grid: rows A, B, C; columns illustrated attentive, illustrated nudge, realistic attentive, realistic nudge.
2. "In the simulation": for each image, a mock screen with references/patient-new-adeline-seated.png large in the centre on a light grey page, and the professor as an 88 px circle avatar (dark circle background) in the bottom-right corner with a speech bubble: "Not quite. Have another look." for nudge, nothing for attentive.
3. Avatars: every image as 88, 56 and 32 px circles, cropped low enough to show the lapels, on light and on dark page backgrounds, next to the nurse at the same sizes.

Finally write character-design/professor/round-1/README.md: a table of every file (style, identity, state), one line on what works and one on what doesn't for each identity and style, any drift between a person's attentive and nudge images, and which you'd pick. Don't generate more until I choose.
```

## Prompt 2: the chosen professor's full set

```
I've picked professor [identity letter], [illustrated / realistic / both] from character-design/professor/round-1/. Use [that identity's attentive image] as the edit base for every image so she stays identical: same face, hair, coat, top, stethoscope, light, crop and background.

Make the five states from the table in docs/current/07_Prompt_Character_Style_Test.md: 1-attentive, 2-nudge, 3-pleased, 4-warm, 5-curious. Change only the face and a small head tilt or lean. She is never upset: if any face could read as annoyed, sad or disappointed, redo it.

Save to character-design/professor/final/[illustrated|realistic]/1-attentive.png … 5-curious.png (1024×1024), plus avatar-88.png, avatar-56.png, avatar-32.png made from 1-attentive (dark circle background, lapels visible).
Update compare.html in that folder in the same way as round 1, with all five states, and write README.md listing any drift.
```

## Prompt 3: the test board

```
Build character-design/style-test/test.html, a page I can show people on a laptop. Label the styles only "Style 1" and "Style 2" (randomise which is illustrated), never "illustrated" or "realistic".

Sections, each showing Style 1 and Style 2 side by side:
1. In the simulation: a mock sim screen with character-design/professor/references/patient-new-adeline-seated.png as the patient and the professor as a corner avatar (88 px) with one speech bubble. A toggle cycles her through states 1–5 with their lines from docs/current/16_Professor_In_Simulation_Plan.md §3.
2. Avatars: the professor at 88, 56 and 32 px circles on light and dark backgrounds, plus greyscale, next to the nurse.
3. Faces only: the 5 states with NO text, in shuffled order, numbered, so a tester can guess what each one means.

One self-contained HTML file with relative image paths.
```

---

## Test plan (5–6 people, ~15 min each)

**Who:** medical or nursing students, ideally 1–2 who have used CyberPatient before.
**Order:** alternate which style each person sees first.

Ask:
1. (Section 1, before explaining anything) "Who's on this screen?" Do they tell the patient and the professor apart without help?
2. (Section 3, faces only) "What do you think she's telling you in each of these?" Count how many of the 5 they get. Then, of Nudge: "Is she annoyed with you?" Any yes means redo it.
3. "Which one feels more like a real hospital?"
4. "Which professor would you trust to tell you that you got something wrong?"
5. "Does anything feel off, fake or AI-made?" Write down their exact words.
6. (Section 2) At 32 px, without labels: "Which is the nurse and which is the doctor?"

**How to decide:**
- Go realistic only if it wins on Q3 **and** nobody mixes up the professor and the patient (Q1) **and** at most one person calls it fake or AI-made (Q5).
- If realistic wins on feel but fails Q1, change the framing (background colour, crop, coat) before giving up on it.
- If fewer than 3 of the 5 states read correctly in either style, the expressions are the problem, not the style.

**After the test:** AI images are for direction. Final art is either an illustrator's redraw or a cleaned-up realistic set made with the same pipeline as the new patients (that pipeline already makes consistent edits of one person, e.g. Adeline's blink and mouth frames).
