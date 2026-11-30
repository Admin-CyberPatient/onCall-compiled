# Codex prompts: professor character design

How to use: open Codex on the `OnCall_Design` folder. Paste **Prompt 1** to start. When you've picked a direction, use **Prompt 2** for the full asset set. Use **Prompt 3** any time to check the pair at small sizes. Style reference: Charge Nurse D, "01 Minimal flat":
`_archive_explorations/Dashboard_Explorations/nurse-reference/charge-nurse-D-style-exploration/01-minimal-flat.png`
(or `Dashboard_Explorations/nurse-reference/...` if it hasn't been moved yet).

Decisions this follows (`docs/current/01_Current_Rules.md` §2): both characters 2D illustrated, both women. The nurse runs the hospital outside the simulation; the professor teaches inside it and gives the debrief.

---

## Prompt 1: explore the professor (5 directions)

```
We're designing the second OnCall character: the professor. She appears inside the simulation (a small corner avatar that comments on mistakes and lets the learner stop for today) and in the debrief. She must look like she belongs in the same world as our charge nurse, but be instantly different from her, even as a 32 px circle.

Read first: docs/current/01_Current_Rules.md (§2) and the style reference image:
_archive_explorations/Dashboard_Explorations/nurse-reference/charge-nurse-D-style-exploration/01-minimal-flat.png
Match that image's style exactly: minimal flat vector illustration, no outlines, flat colour with one or two tonal steps per shape, warm natural skin tones, clean simple shapes, head-and-upper-torso crop, slight three-quarter turn, calm half-smile, plain white background.

Who she is: an attending physician and medical professor, around 40. Sharp, focused, warm but direct. A colleague who teaches, not a mascot.

How she differs from the nurse (keep all of these):
- White doctor's coat with clear lapels, over a dark top (charcoal or deep plum; not green, not lime, not navy).
- Short dark hair (a short crop or a neat bob). No grey streak, no bun.
- No glasses (the nurse has glasses on her head).
- A stethoscope around her neck, grey tubing, simple shapes.
- No lanyard (the lime lanyard is the nurse's signature). Optional: a small plain coat badge with no text.

Make five identity variations, one image each, same pose, crop and style:
A. a woman of South Asian descent
B. a woman of East African descent
C. a woman of East Asian descent
D. a woman of Middle Eastern or North African descent
E. a woman of Latin American descent
Avoid stereotypes in any direction. Grounded adult proportions, normal-sized eyes with visible lids, slight asymmetry, simple solid hair shapes.

Avoid: 3D or glossy render, airbrushed skin, big shiny eyes, chibi or big-head proportions, exaggerated grin, waving, sparkles, glow, bokeh, dramatic lighting, floating medical icons, red crosses, any text, individual hair strands, neon or gradients, stock-photo look, anything that looks like the nurse's colours.

Save to character-design/professor/round-1/ as A.png … E.png at 1024×1024, plus the nurse reference copied in as nurse.png. Then make character-design/professor/round-1/compare.html showing all six side by side at full size, at 96 px and at 32 px circle crops (crop low enough to show the collar; professor circles on a soft dark background, nurse circles on white).

Report: for each variation, one line on what works and one on what doesn't, and which you'd pick. Don't generate more until I choose.
```

## Prompt 2: full asset set for the chosen direction

```
I've picked professor variation [LETTER] from character-design/professor/round-1/. Use that image as the reference for every asset below so she stays identical: same face, hair, coat, top, stethoscope and colours. Same minimal flat style as the nurse reference.

Make, saving to character-design/professor/final-drafts/:
1. Character sheet: front, three-quarter, side and back views on one sheet, relaxed neutral pose, arms at sides.
2. Expression sheet, head and shoulders, seven expressions, all subtle and professional: calm attentive · listening · thinking · explaining with one hand raised · approving small nod · neutral "that wasn't right" (no frown, no disappointment) · warm welcome-back.
3. Poses: looking at a tablet · pointing to a patient chart · arms loosely folded, listening · seated at a desk for the debrief.
4. Avatars: head-and-shoulders inside a circle at 32, 48 and 96 px, cropped low enough to show the white lapels, on a soft dark circle background so the white coat doesn't vanish. Also one version on white for comparison.
5. Mouth chart for animation: the same face nine times with only the mouth changing: closed, A, E, O, U, M/B/P, F/V, L, smile.

Built to animate later: separate simple shapes (head, hair, eyes, eyelids, brows, mouth, neck, torso, coat, arms, hands, stethoscope), no fine detail.

Then update compare.html with the new assets next to the nurse. Report anything that drifted from the reference.
```

## Prompt 3: the pair check

```
Put the charge nurse (nurse.png) and the chosen professor side by side in character-design/pair-check.html:
- at full size,
- as 96, 48 and 32 px circle avatars (nurse on white, professor on a soft dark background, both cropped to show the collar),
- each on a light and a dark page background,
- in greyscale too.
Under each pair, answer honestly: at 32 px, can you tell which one is the nurse and which one is the doctor without labels? If not, say what to change (collar colour, hair shape, background) and make one corrected version.
```

## Picking the winner (check each candidate)
1. Does she look like a doctor and a teacher, not a nurse or a mascot?
2. Is she clearly different from the nurse at 32 px?
3. Does she look hand-made in the same style as the nurse, not generated?
4. Would a clinician find her credible next to a realistic patient?
5. Can an animator split her into simple layers without redrawing?

AI images are for direction only. Once chosen, an illustrator redraws the final character in vector with named layers.
