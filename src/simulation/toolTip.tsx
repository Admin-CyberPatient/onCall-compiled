// The exam tools' names, shown on hover or keyboard focus as in CyberPatient's original tool grid (25 Nov, Samyak:
// same layout as the current simulation, icon tiles in three columns). Rendered into <body> so the tool panel's
// scroll area can't clip it.
import { useState } from 'react'
import { createPortal } from 'react-dom'

type Tip = { text: string; x: number; y: number } | null

export function useToolTip() {
  const [tip, setTip] = useState<Tip>(null)
  const show = (text: string) => (e: React.SyntheticEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTip({ text, x: r.left + r.width / 2, y: r.top })
  }
  const hide = () => setTip(null)
  /** Spread on a tool button. */
  const on = (text: string) => ({ onMouseEnter: show(text), onFocus: show(text), onMouseLeave: hide, onBlur: hide })
  const el = tip ? createPortal(<span className="sim-tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>{tip.text}</span>, document.body) : null
  return { on, el, hide }
}
