// v82: the Patient chart button sits on the patient's stage (ProfStage, professor.tsx), not in a corner of the page.
// The chart (ChartOC) still owns the drawer; this tiny store tells the button how many fields are empty and whether the
// drawer is open, and an event asks the chart to open.
import { useSyncExternalStore } from 'react'

export type ChartBtn = { n: number; open: boolean }
let now: ChartBtn | null = null
const subs = new Set<() => void>()
export function setChartBtn(b: ChartBtn | null) {
  if (now && b && now.n === b.n && now.open === b.open) return
  now = b
  subs.forEach((f) => f())
}
export const useChartBtn = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => now)
export const OPEN_CHART = 'oc-chart-open'
export const openChart = () => window.dispatchEvent(new Event(OPEN_CHART))
