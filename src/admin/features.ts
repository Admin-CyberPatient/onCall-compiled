// Admin sections that are built but switched off.

/** Debriefs are written in the separate case authoring tool, not here (Samyak, 9 Nov). The Debriefs page, the debrief
 *  editor and their checks are kept; set this to true to show them again. While false: no Debriefs in the menu, its
 *  links open the Overview, its checks aren't listed, and the Overview doesn't count written debriefs. The learner
 *  site's debrief and the rotation JSON files are unchanged. */
export const SHOW_DEBRIEFS = false

/** Cases, Shifts and Materials folded into each rotation (Samyak, 12 Nov: "combine cases into rotations… I don't think we
 *  need a shifts tab… if material is part of the rotations, I don't think we need a separate section"). Their pages are
 *  kept; set these to true to show them in the menu again. While false their links open Rotations. */
export const SHOW_CASES_PAGE = false
export const SHOW_SHIFTS_PAGE = false
export const SHOW_MATERIALS_PAGE = false
