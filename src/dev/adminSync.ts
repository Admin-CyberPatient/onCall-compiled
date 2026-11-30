// Prototype only, local dev only (11 Nov, Samyak: "whatever changes I make in the admin are also reflected inside the app").
// The Admin keeps its content in browser storage, which each address (localhost:5180, :5181…) has its own copy of.
// Here every dev server of app-v2 shares one file on disk (vite.config.ts, /__admin-sync), so an Admin save on any
// port reaches the learner site on any port, and an open learner tab reloads itself to show it.
// Must be imported first in main.tsx: it fills browser storage before data/catalog.ts reads it.
// Not in the published build (import.meta.env.DEV is false there). In production the learner site reads the API.

const KEYS = ['oncall-admin-v3', 'oncall-admin-people-v1']
const URL_ = '/__admin-sync'
const stampKey = (k: string) => 'oncall-sync-t-' + k
type Remote = Record<string, { v: string | null; t: number }>

const isAdminPage = () => /^#admin/.test(location.hash)
const stamp = (k: string) => { try { return Number(localStorage.getItem(stampKey(k)) ?? 0) } catch { return 0 } }

function get(): Remote | null {
  try {
    const x = new XMLHttpRequest()
    x.open('GET', URL_, false) // synchronous on purpose: the content has to be in place before the catalog loads
    x.send()
    return x.status === 200 ? (JSON.parse(x.responseText || '{}') as Remote) : null
  } catch { return null }
}
function push(k: string, v: string | null, t: number) {
  try { void fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k, v, t }) }) } catch { /* sync is best effort */ }
}

/** Takes newer content from the shared file. Returns true when something changed here. */
function apply(remote: Remote): boolean {
  let changed = false
  for (const k of KEYS) {
    const r = remote[k]
    if (r && r.t > stamp(k)) {
      try {
        if (r.v == null) localStorage.removeItem(k); else localStorage.setItem(k, r.v)
        localStorage.setItem(stampKey(k), String(r.t))
        changed = true
      } catch { /* storage blocked */ }
    } else if (!r) {
      // Content saved on this address before the sync existed: share it.
      try { const v = localStorage.getItem(k); if (v != null) { const t = stamp(k) || Date.now(); localStorage.setItem(stampKey(k), String(t)); push(k, v, t) } } catch { /* storage blocked */ }
    }
  }
  return changed
}

if (import.meta.env.DEV) {
  const remote = get()
  if (remote) {
    apply(remote)

    // Every Admin save (and reset) goes to the shared file too.
    const set = Storage.prototype.setItem, remove = Storage.prototype.removeItem
    let applying = false
    Storage.prototype.setItem = function (k: string, v: string) {
      set.call(this, k, v)
      if (!applying && this === localStorage && KEYS.includes(k)) { const t = Date.now(); set.call(this, stampKey(k), String(t)); push(k, v, t) }
    }
    Storage.prototype.removeItem = function (k: string) {
      remove.call(this, k)
      if (!applying && this === localStorage && KEYS.includes(k)) { const t = Date.now(); set.call(this, stampKey(k), String(t)); push(k, null, t) }
    }

    // The learner site picks up Admin saves without a manual reload: from another port (polled), or another tab (storage event).
    const refresh = () => { if (!isAdminPage()) location.reload() }
    setInterval(() => {
      if (isAdminPage() || document.hidden) return
      const r = get()
      if (r) { applying = true; const changed = apply(r); applying = false; if (changed) refresh() }
    }, 2000)
    window.addEventListener('storage', (e) => { if (e.key && KEYS.includes(e.key)) refresh() })
  }
}

export {}
