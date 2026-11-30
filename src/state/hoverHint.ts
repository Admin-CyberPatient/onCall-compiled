// The debrief's hover hint (16 Nov): shown on the first two debriefs a learner opens, then never again.
// Faked in this browser's storage; production keeps a per-learner "seen" count (11_Backend_Handoff.md).
const KEY = 'oncall-hover-hint'
const TIMES = 2
let shownThisLoad = false

/** True when the hint may play now: not yet this page load, and fewer than two times ever. */
export function canHint(): boolean {
  if (shownThisLoad) return false
  try { return Number(localStorage.getItem(KEY) ?? 0) < TIMES } catch { return true }
}
export function markHint() {
  shownThisLoad = true
  try { localStorage.setItem(KEY, String(Number(localStorage.getItem(KEY) ?? 0) + 1)) } catch { /* private mode: once per load */ }
}
/** Demo bar: play it again. */
export function resetHint() {
  shownThisLoad = false
  try { localStorage.removeItem(KEY) } catch { /* nothing kept */ }
}
