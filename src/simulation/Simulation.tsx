// The simulation inside OnCall (30 Nov, merge). OnCall's Visit page shows this for a patient that has a simulation
// (./index.ts). It keeps the simulation's styles to the visit: they are added to the page when the visit opens and
// taken away when it closes, so the simulation's base styles (sim.css resets body, buttons and headings) never reach
// OnCall's other pages, and OnCall's pages look exactly as they did before the merge.
import { useLayoutEffect } from 'react'
import { App } from './App'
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
const CSS = [sim, oncall, patient, chart, aihistory, stepsOc, dc, hierarchy, prof, colour, RESET].join('\n')

type Props = Parameters<typeof App>[0]

export default function Simulation(props: Props) {
  useLayoutEffect(() => {
    const style = document.createElement('style')
    style.dataset.simulation = ''
    style.textContent = CSS
    document.head.appendChild(style)
    const root = document.documentElement
    root.dataset.sim = ''
    // The look before the first paint (App sets it again after), so the visit never flashes CyberPatient's lime.
    try { root.dataset.look = localStorage.getItem('sim-look-4') === 'cp' ? 'cp' : 'oncall' } catch { root.dataset.look = 'oncall' }
    return () => {
      style.remove()
      delete root.dataset.sim
      delete root.dataset.look
      delete root.dataset.rotation
    }
  }, [])
  return <App {...props} />
}
