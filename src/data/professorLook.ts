// The professor's portrait (18 Nov, Samyak: "I have this image, tentative image of a professor… crop and set up the shot
// so that it's not… the face is the main focus here. Maybe have the clipboard in the focus as well"). Two crops of one
// photo, bundled from src/assets/professor/ (so they're inlined into the published page):
// - `full`: head to hands, 4:5, for the big slots (the Whole visit panel, the walkthrough player's left side).
// - `head`: head only, square, for the small round ones (the skill pages' "Talk this through with me").
// Second photo (18 Nov, "Can you try this image instead?"): seated at a desk, hands clasped, on a transparent background
// (webp with alpha), so he sits on the panel's tint. The first, with a clipboard, is kept as professor-clipboard.jpg /
// professor-head.jpg. Tentative: to replace it, swap the files here. Set to null for the placeholder.
import full from '../assets/professor/professor-desk.webp'
// 19 Nov (Samyak: 'the face is too zoomed in… for the smaller ones… reduce the zoom'): the small round ones use a wider
// crop, head and shoulders (professor-desk-avatar.webp); the tight face crop is kept as professor-desk-head.webp.
import head from '../assets/professor/professor-desk-avatar.webp'

export const PROFESSOR_PORTRAIT: { full: string; head: string } | null = { full, head }

/** Who the learner's professor is (19 Nov, Samyak: "in the future, the professor will be randomized… multiple different
 *  professors from different ethnicity with different names… this professor will introduce themselves… no more than one
 *  sentence… let's go with… Professor Bailey"). One for now; later one is picked per learner (or per debrief) from a
 *  set, each with their own name, portrait and voice. `intro` is the one sentence he says before his feedback. */
export interface Professor { name: string; intro: string }
export const PROFESSOR: Professor = { name: 'Professor Bailey', intro: 'Hi, I’m Professor Bailey.' }
