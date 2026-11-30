// Screen size in the prototype controls (12 Nov, Samyak: "a section that changes the size of the screen… desktop,
// tablet, and phone… it persists until I change it back"). Prototype only.
//
// Phone and Tablet run a second copy of the app in an iframe at that width, so the real phone and tablet layouts
// (media queries) apply. The controls stay in the outer page and drive the copy inside through window.__oncallDemo.
// The copy is made from this page's own HTML as it was before React ran, so it works in dev and in the one-file build.
import { useEffect, useRef } from 'react'
import type { Learner, Route } from '../types'
import type { View } from '../state/app'
import { setAppearance } from '../styles/appearance'
import d from './demo.module.css'

export type Device = 'desktop' | 'tablet' | 'phone'
export const DEVICES: { id: Device; label: string; w: number; h: number }[] = [
  { id: 'desktop', label: 'Desktop', w: 0, h: 0 },
  { id: 'tablet', label: 'Tablet · 768', w: 768, h: 1024 },
  { id: 'phone', label: 'Phone · 390', w: 390, h: 844 },
]
const KEY = 'oncall-demo-device'
export const readDevice = (): Device => { try { const v = localStorage.getItem(KEY); return v === 'tablet' || v === 'phone' ? v : 'desktop' } catch { return 'desktop' } }
export const writeDevice = (v: Device) => { try { localStorage.setItem(KEY, v) } catch { /* private mode */ } }

/** What the outer page hands the copy inside the frame, and what the copy can do when asked. */
export interface FrameState { learner: Learner; route: Route; view?: View }
export interface FrameApi {
  preset: (id: string) => void
  scenario: (id: string) => void
  plan: (plan: Learner['plan']) => void
  admin: () => void
  /** Open exactly this learner, page and view (the Just fixed list, 12 Nov). */
  place: (s: FrameState) => void
  snapshot: () => FrameState
}
type HostWindow = Window & { __oncallHost?: boolean; __oncallInitial?: FrameState | null; __oncallDemo?: FrameApi }

// This page's HTML before React rendered into it (module code runs before main.tsx renders).
const PRISTINE = '<!doctype html>\n' + document.documentElement.outerHTML
;(window as HostWindow).__oncallHost = true

/** True inside the phone or tablet frame. */
export const inDeviceFrame: boolean = (() => {
  try { return window.parent !== window && !!(window.parent as HostWindow).__oncallHost } catch { return false }
})()

/** The learner, page and view the outer page passed in, if any. */
export const frameInitial = (): FrameState | null => {
  if (!inDeviceFrame) return null
  try { return (window.parent as HostWindow).__oncallInitial ?? null } catch { return null }
}
export const setFrameInitial = (s: FrameState | null) => { (window as HostWindow).__oncallInitial = s }

/** The copy inside the frame, if it's there and ready. */
export const frameApi = (): FrameApi | null => {
  const f = document.querySelector<HTMLIFrameElement>('iframe[data-device]')
  try { return (f?.contentWindow as HostWindow | null)?.__oncallDemo ?? null } catch { return null }
}
/** Brand colour and mode changes reach the copy inside too. */
export const frameAppearance = (patch: Parameters<typeof setAppearance>[0]) => {
  const f = document.querySelector<HTMLIFrameElement>('iframe[data-device]')
  try { (f?.contentWindow as (Window & { __oncallAppearance?: typeof setAppearance }) | null)?.__oncallAppearance?.(patch) } catch { /* not ready */ }
}

/** Inside the frame: expose the actions to the outer page and tell it which page is open. */
export function FrameBridge({ api, page }: { api: FrameApi; page: string }) {
  useEffect(() => {
    ;(window as HostWindow).__oncallDemo = api
    ;(window as Window & { __oncallAppearance?: typeof setAppearance }).__oncallAppearance = setAppearance
  }, [api])
  useEffect(() => {
    try { window.parent.dispatchEvent(new CustomEvent('oncall-frame-page', { detail: page })) } catch { /* outer page gone */ }
  }, [page])
  // The learner, page and view, so the controls outside can show where the copy inside is (12 Nov).
  useEffect(() => {
    try { window.parent.dispatchEvent(new CustomEvent('oncall-frame-state', { detail: api.snapshot() })) } catch { /* outer page gone */ }
  }, [api])
  return null
}

/** Outside the frame: the device, centred on a grey canvas, as tall as fits. */
export function DeviceFrame({ device, reloadKey }: { device: Device; reloadKey: number }) {
  const spec = DEVICES.find((x) => x.id === device)!
  const ref = useRef<HTMLIFrameElement>(null)
  return (
    <div className={d.canvas}>
      <iframe
        key={device + reloadKey}
        ref={ref}
        data-device={device}
        title={`OnCall at ${spec.label}`}
        className={d.device}
        style={{ width: spec.w, height: `min(${spec.h}px, calc(100vh - var(--demo-h, 0px) - 48px))` }}
        srcDoc={PRISTINE}
      />
      <p className={d.deviceCap}>{spec.label} px wide · prototype preview</p>
    </div>
  )
}
