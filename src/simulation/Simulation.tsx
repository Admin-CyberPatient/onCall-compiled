// The simulation inside OnCall (30 Nov, merge). OnCall's Visit page shows this for a patient that has a simulation
// (./index.ts). It keeps the simulation's styles to the visit: they are added to the page when the visit opens and
// taken away when it closes, so the simulation's base styles (sim.css resets body, buttons and headings) never reach
// OnCall's other pages, and OnCall's pages look exactly as they did before the merge.
import { useLayoutEffect } from 'react'
import { App } from './App'
import { mountSimStyles } from './simStyles'

type Props = Parameters<typeof App>[0]

export default function Simulation(props: Props) {
  useLayoutEffect(() => {
    // The look before the first paint (App sets it again after), so the visit never flashes CyberPatient's lime.
    let look: 'oncall' | 'cp' = 'oncall'
    try { look = localStorage.getItem('sim-look-4') === 'cp' ? 'cp' : 'oncall' } catch { /* private window */ }
    return mountSimStyles(look)
  }, [])
  return <App {...props} />
}
