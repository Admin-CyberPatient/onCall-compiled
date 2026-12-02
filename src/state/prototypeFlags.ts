// Prototype-only switches the demo bar sets and screens read (never shipped). Kept in this browser.
import { useEffect, useState } from 'react'

// 1 Dec (Samyak: "we're 100% focused"): the debrief version switch (Current · Coached · Focused) is gone; Focused is
// the only debrief (screens/Debrief.tsx).

/** The debrief-only build (17 Nov): `vite build --mode debrief`, or `?debrief-only` in dev. Only debriefs open, as
 *  Focused (the only debrief); the one control picks the patient (dev/DebriefOnlyBar.tsx). */
export const DEBRIEF_ONLY = import.meta.env.MODE === 'debrief' || new URLSearchParams(location.search).has('debrief-only')
/** The patients it can show: the six written attempts, then Donna (the sample). */
export const DEBRIEF_PATIENTS = ['adha-hunt', 'peter-white', 'melissa-moore', 'muhanad-kattan', 'emiliano-paris', 'shadi-maha', 'donna-williams']
/** How the competency map is drawn (17 Nov, Samyak: "when someone gets a score of 0, the radar looks super weird"):
 *  'wedges' (the default: each skill its own wedge, filled out from a small hub, so a 0 is an empty wedge and an untested
 *  skill a dashed one) or 'shape' (the joined-up radar it replaced, kept to compare). */
export type RadarStyle = 'wedges' | 'shape'
// 17 Nov, later (Samyak: "i personally dont like this way… i liked the single line one"): the line radar is the
// default again, with a floor for 0 and a gap for a skill not tested. New key so the earlier choice doesn't stick.
const RKEY2 = 'oncall-radar-style-2'
const REVENT = 'oncall-radar-style'
export function getRadarStyle(): RadarStyle {
  try { return localStorage.getItem(RKEY2) === 'wedges' ? 'wedges' : 'shape' } catch { return 'shape' }
}
export function setRadarStyle(v: RadarStyle) {
  try { localStorage.setItem(RKEY2, v) } catch { /* private mode */ }
  window.dispatchEvent(new CustomEvent(REVENT, { detail: v }))
}
export function useRadarStyle(): RadarStyle {
  const [v, setV] = useState(getRadarStyle)
  useEffect(() => {
    const on = (e: Event) => setV((e as CustomEvent<RadarStyle>).detail)
    const onStore = (e: StorageEvent) => { if (e.key === RKEY2) setV(getRadarStyle()) }
    window.addEventListener(REVENT, on)
    window.addEventListener('storage', onStore)
    return () => { window.removeEventListener(REVENT, on); window.removeEventListener('storage', onStore) }
  }, [])
  return v
}
