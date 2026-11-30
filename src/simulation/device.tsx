// 30 Nov (merge): the simulation runs inside OnCall now, so it uses OnCall's own screen size (dev/DeviceFrame.tsx): one
// setting for the whole prototype, remembered in this browser. On Tablet and Phone, OnCall runs a copy of the whole app
// in a frame, and the visit inside it shows this bar; the switch itself only shows outside the frame. Picking a size
// here asks OnCall's prototype controls to change it (they carry the learner and page into the frame).
import { useEffect, useState } from 'react'
import { inDeviceFrame as inFrame, readDevice as read, type Device } from '../dev/DeviceFrame'

export type { Device }
const DEVICES: { id: Device; name: string; w: number; h: number }[] = [
  { id: 'desktop', name: 'Desktop', w: 0, h: 0 },
  { id: 'tablet', name: 'Tablet', w: 768, h: 1024 },
  { id: 'phone', name: 'Phone', w: 390, h: 844 },
]

/** True inside the tablet or phone frame. */
export const inDeviceFrame: boolean = inFrame
/** Event OnCall's prototype controls listen for (dev/DemoBar.tsx). */
export const SET_DEVICE = 'oncall-set-device'

export const readDevice = (): Device => (inDeviceFrame ? 'desktop' : read())
const listeners = new Set<() => void>()
const ping = () => listeners.forEach((f) => f())
export function setDevice(d: Device) {
  window.dispatchEvent(new CustomEvent(SET_DEVICE, { detail: d }))
  ping()
}
export function useDevice() {
  const [, tick] = useState(0)
  useEffect(() => { const f = () => tick((n) => n + 1); listeners.add(f); return () => { listeners.delete(f) } }, [])
  return readDevice()
}

/** Desktop · Tablet · Phone, as three joined buttons. Not shown inside the frame. */
export function ScreenSwitch() {
  const device = useDevice()
  if (inDeviceFrame) return null
  return (
    <span className="cp-screen" role="group" aria-label="Screen size">
      {DEVICES.map((x) => (
        <button key={x.id} type="button" aria-pressed={device === x.id} onClick={() => setDevice(x.id)} aria-label={x.name} title={x.w ? `${x.name} · ${x.w} px` : x.name}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {x.id === 'desktop' ? <><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>
              : x.id === 'tablet' ? <><rect x="4" y="2" width="16" height="20" rx="2" /><path d="M11 18h2" /></>
              : <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>}
          </svg>
        </button>
      ))}
    </span>
  )
}

