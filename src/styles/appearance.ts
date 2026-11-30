// Appearance: design system, theme (brand colour or Slack theme) and colour mode, shared by Settings and the demo bar.
// Prototype only: saved in this browser (localStorage). In production it is a per-learner setting (11_Backend_Handoff).
import { useSyncExternalStore } from 'react'
import { applyTheme } from './themes'

export type Mode = 'light' | 'dark' | 'system'
interface State { ds: string; palette: string; mode: Mode }
const KEYS: Record<keyof State, string> = { ds: 'oncall-demo-theme3', palette: 'oncall-demo-palette', mode: 'oncall-mode' }
const get = (k: string, f: string) => { try { return localStorage.getItem(k) ?? f } catch { return f } }
const put = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* private mode */ } }

// Design system fixed to F2 Calm, tinted (Samyak, 12 Nov: "hide the design system type, we don't need that anymore").
let state: State = { ds: 'calmTint', palette: get(KEYS.palette, 'navy'), mode: get(KEYS.mode, 'light') as Mode }
const subs = new Set<() => void>()
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null
export const resolvedDark = (s: State = state) => s.mode === 'dark' || (s.mode === 'system' && !!mq?.matches)
const apply = () => applyTheme(state.ds, state.palette, resolvedDark())
const notify = () => subs.forEach((f) => f())

export function setAppearance(p: Partial<State>) {
  state = { ...state, ...p }
  ;(Object.keys(KEYS) as (keyof State)[]).forEach((k) => put(KEYS[k], state[k]))
  apply()
  notify()
}
mq?.addEventListener?.('change', () => { if (state.mode === 'system') { state = { ...state }; apply(); notify() } })
apply()

export function useAppearance() {
  const s = useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb) } }, () => state)
  return { ...s, dark: resolvedDark(s), set: setAppearance }
}
