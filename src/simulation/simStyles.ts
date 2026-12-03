// The simulation's styles, added to the page only while they're needed (30 Nov, merge): a visit (Simulation.tsx), or
// Admin → Briefings' preview of a briefing as learners see it (3 Dec). The simulation's base styles (sim.css resets
// body, buttons and headings) must never stay on OnCall's other pages, so whoever mounts them takes them away again.
import sim from './sim.css?inline'
import oncall from './oncall.css?inline'
import patient from './patient.css?inline'
import chart from './chart.css?inline'
import aihistory from './aihistory.css?inline'
import stepsOc from './steps-oc.css?inline'
import dc from './dc.css?inline'
import hierarchy from './hierarchy.css?inline'
import prof from './prof.css?inline'
import colour from './colour.css?inline'

// Same order as the simulation's own main.tsx had them: later files override earlier ones.
// OnCall's motion tokens that the simulation never defined go back to what they were when it ran alone (--lift: the
// professor's tile in prof.css falls back to 0, but OnCall sets -4px on the page).
const RESET = ':root[data-sim] { --lift: 0px; }'
export const SIM_CSS = [sim, oncall, patient, chart, aihistory, stepsOc, dc, hierarchy, prof, colour, RESET].join('\n')

/** The rotations with a colour of their own in oncall.css ([data-rotation]); the rest are the app navy. */
export const ROTATION_KEYS: Record<string, string> = { Cardiology: 'cardio' }

/** Add the simulation's styles to the page; returns what takes them away. `look`: 'oncall' or 'cp'. */
export function mountSimStyles(look: 'oncall' | 'cp', rotation?: string | null): () => void {
  const style = document.createElement('style')
  style.dataset.simulation = ''
  style.textContent = SIM_CSS
  document.head.appendChild(style)
  const root = document.documentElement
  root.dataset.sim = ''
  root.dataset.look = look
  const key = rotation ? ROTATION_KEYS[rotation] : undefined
  if (key) root.dataset.rotation = key
  return () => {
    style.remove()
    delete root.dataset.sim
    delete root.dataset.look
    delete root.dataset.rotation
  }
}
