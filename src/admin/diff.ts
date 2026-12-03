// What changed between two versions of the content, in plain before/after lines. Since 3 Dec (no Review or Publish)
// only the rotation file upload uses it, to show what a file will change before it's applied.
import type { Patient, PatientId, RotationId } from '../types'
import { PHASES, phaseSetup } from '../types'
import { TOUR_PAGES, TOUR_PLACES } from '../data/content'
const placeName = (id: string) => TOUR_PLACES.find((x) => x.id === id)?.label ?? id
import { slotLabel, type Snapshot } from './store'

export type Scope = 'order' | 'rotation' | 'look' | 'reading' | 'patient' | 'debrief' | 'setting' | 'firstShift' | 'onboarding' | 'certificate' | 'tour'
export interface Diff { scope: Scope; rotation?: RotationId; patient?: PatientId; label: string; before: string; after: string }

const NONE = '—'
const show = (v: unknown) => (v == null || v === '' ? NONE : Array.isArray(v) ? (v.length ? v.join(' · ') : NONE) : String(v))

export function diff(pub: Snapshot, cur: Snapshot): Diff[] {
  const out: Diff[] = []
  const nameOf = (s: Snapshot, id: PatientId) => (id ? s.patients[id]?.name ?? id : '')

  // Order
  const po = pub.rotations.map((r) => r.id).filter((id) => cur.rotations.some((r) => r.id === id))
  const co = cur.rotations.map((r) => r.id).filter((id) => pub.rotations.some((r) => r.id === id))
  if (po.join() !== co.join()) {
    const nm = (s: Snapshot) => (id: string) => s.rotations.find((r) => r.id === id)!.name
    out.push({ scope: 'order', label: 'Rotation order', before: po.map(nm(pub)).join(', '), after: co.map(nm(cur)).join(', ') })
  }

  // Rotations
  for (const r of cur.rotations) {
    const was = pub.rotations.find((x) => x.id === r.id)
    const at = { scope: 'rotation' as const, rotation: r.id }
    if (!was) { out.push({ ...at, label: `New rotation`, before: NONE, after: r.name }); continue }
    const field = (label: string, b: unknown, a: unknown) => { if (show(b) !== show(a)) out.push({ ...at, label: `${r.name} · ${label}`, before: show(b), after: show(a) }) }
    field('name', was.name, r.name)
    field('blurb', was.blurb, r.blurb)
    field('on the learner site', was.live === false ? 'Unpublished' : 'On the site', r.live === false ? 'Unpublished' : 'On the site')
    field('target', `${was.target ?? 80}%`, `${r.target ?? 80}%`)
    for (const ph of PHASES) {
      const b = phaseSetup(was, ph), a = phaseSetup(r, ph)
      field(`${ph} tries`, b.tries, a.tries)
      field(`${ph} debrief`, b.debrief ? 'On' : 'Off', a.debrief ? 'On' : 'Off')
    }
    if (was.objectives.join('\n') !== r.objectives.join('\n')) out.push({ ...at, label: `${r.name} · objectives`, before: `${was.objectives.length} objectives`, after: `${r.objectives.length} objectives: ${r.objectives.filter((o) => !was.objectives.includes(o)).map((o) => `“${o}”`).join(', ') || 'reordered'}` })
    for (let i = 0; i < Math.max(was.patients.length, r.patients.length); i++) field(slotLabel(i), nameOf(pub, was.patients[i]), nameOf(cur, r.patients[i]))
    const added = r.pool.filter((x) => !was.pool.includes(x)).map((x) => nameOf(cur, x))
    const gone = was.pool.filter((x) => !r.pool.includes(x)).map((x) => nameOf(pub, x))
    if (added.length || gone.length) out.push({ ...at, label: `${r.name} · pool`, before: gone.length ? `Removed: ${gone.join(', ')}` : NONE, after: added.length ? `Added: ${added.join(', ')}` : NONE })
  }
  // Looks and reading
  for (const r of cur.rotations) {
    const was = pub.looks[r.id] ?? { image: null }
    const now = cur.looks[r.id] ?? { image: null }
    const lookLine = (l: typeof now) => [l.image ? l.image.replace(/^rotations\/|\.png$/g, '') + ' icon' : 'initials', l.learn ? `colour ${l.accent ?? l.learn}` : 'app navy'].join(' · ')
    if (JSON.stringify(was) !== JSON.stringify(now)) out.push({ scope: 'look', rotation: r.id, label: `${r.name} · icon and colour`, before: lookLine(was), after: lookLine(now) })
    const rb = (pub.materials ?? {})[r.id], ra = (cur.materials ?? {})[r.id]
    if (JSON.stringify(rb ?? null) !== JSON.stringify(ra ?? null)) {
      const line = (l?: { kind: string; title: string }[]) => (l?.length ? l.map((m) => `${m.kind}: ${m.title}`).join(' · ') : 'Generic titles')
      out.push({ scope: 'reading', rotation: r.id, label: `${r.name} · reading`, before: line(rb), after: line(ra) })
    }
  }

  for (const r of pub.rotations) if (!cur.rotations.some((x) => x.id === r.id)) out.push({ scope: 'rotation', rotation: r.id, label: 'Rotation removed', before: r.name, after: NONE })

  // Patients
  const fields: [keyof Patient, string][] = [['name', 'name'], ['age', 'age'], ['presentation', 'presentation'], ['complaint', 'complaint'], ['sex', 'sex'], ['portrait', 'portrait']]
  for (const [id, p] of Object.entries(cur.patients)) {
    const was = pub.patients[id]
    if (!was) continue // a new patient shows in its rotation's slot or pool line
    for (const [k, label] of fields) if (show(was[k]) !== show(p[k])) out.push({ scope: 'patient', patient: id, rotation: p.rotation, label: `${p.name} · ${label}`, before: show(was[k]), after: show(p[k]) })
    if (show(was.setting) !== show(p.setting)) out.push({ scope: 'setting', patient: id, rotation: p.rotation, label: `${p.name} · setting`, before: show(was.setting), after: show(p.setting) })
  }

  // Debriefs
  const pd = pub.debriefs ?? {}, cd = cur.debriefs ?? {}
  for (const id of new Set([...Object.keys(pd), ...Object.keys(cd)])) {
    const b = pd[id], a = cd[id]
    if (JSON.stringify(b ?? null) === JSON.stringify(a ?? null)) continue
    const p = cur.patients[id] ?? pub.patients[id]
    const at = { scope: 'debrief' as const, patient: id, rotation: p?.rotation }
    const nm = p?.name ?? id
    if (!b || !a) { out.push({ ...at, label: `${nm} · debrief`, before: b ? 'Written debrief' : 'Generic template', after: a ? 'Written debrief' : 'Generic template' }); continue }
    const line = (label: string, x: unknown, y: unknown, fmt: (v: never) => string) => { if (JSON.stringify(x) !== JSON.stringify(y)) out.push({ ...at, label: `${nm} · ${label}`, before: fmt(x as never), after: fmt(y as never) }) }
    const items = (l: string[]) => (l.length ? l.join(' · ') : NONE)
    line('what happened', b.happened, a.happened, (v: string) => v || NONE)
    line('what worked', b.worked, a.worked, items)
    line('what didn’t work', b.didnt, a.didnt, (l: { chose: string }[]) => (l.length ? l.map((m) => m.chose).join(' · ') : NONE))
    line('do better', b.better, a.better, items)
    line('reading', b.reading, a.reading, (l: { title: string; skills?: string[] }[]) => (l.length ? l.map((r) => r.title + (r.skills?.length ? ` (${r.skills.join(', ')})` : '')).join(' · ') : NONE))
    line('coaching', b.coaching ?? [], a.coaching ?? [], (l: string[]) => { const n = l.filter((x) => x.trim()).length; return n ? `${n} of 6 skills have a coaching note` : NONE })
    line('how much the plan reveals', b.reveal ?? 'full', a.reveal ?? 'full', (v: string) => (v === 'hints' ? 'Hints only' : 'Full explanation'))
    line('answer key notes and points', b.key ?? {}, a.key ?? {}, (k: Record<string, { note?: string; points?: number }>) => { const n = Object.keys(k).length; return n ? `${n} ${n === 1 ? 'item' : 'items'} edited` : 'As in the case' })
  }

  // First shift
  if (pub.firstShift.join() !== cur.firstShift.join()) out.push({ scope: 'firstShift', label: 'First shift', before: pub.firstShift.map((x) => nameOf(pub, x)).join(', '), after: cur.firstShift.map((x) => nameOf(cur, x)).join(', ') })

  // Show me around
  const pt = pub.tour, ct = cur.tour
  if (pt && ct) {
    for (const pg of TOUR_PAGES) {
      const b = pt[pg.id] ?? { tip: '', stops: [] }, a = ct[pg.id] ?? { tip: '', stops: [] }
      if (b.tip !== a.tip) out.push({ scope: 'tour', label: `${pg.label} · first-visit tip`, before: b.tip || NONE, after: a.tip || NONE })
      const show = (s: typeof a.stops) => s.length ? s.map((x, i) => `${i + 1}. ${placeName(x.target)}: ${x.text}`).join(' / ') : NONE
      if (show(b.stops) !== show(a.stops)) out.push({ scope: 'tour', label: `${pg.label} · Show me around`, before: show(b.stops), after: show(a.stops) })
    }
  }

  // Certificates
  const pc = pub.certificate, cc = cur.certificate
  if (pc && cc) {
    const at = { scope: 'certificate' as const }
    const f = (label: string, b: string, a: string) => { if (b !== a) out.push({ ...at, label: `Certificate · ${label}`, before: b || NONE, after: a || NONE }) }
    f('heading', pc.kind, cc.kind); f('award line', pc.rule, cc.rule); f('stamp', `${pc.stampTop} / ${pc.stampMain}`, `${cc.stampTop} / ${cc.stampMain}`)
    for (const r of cur.rotations) {
      const b = pc.titles[r.id]?.trim() || '', a = cc.titles[r.id]?.trim() || ''
      if (b !== a) out.push({ ...at, rotation: r.id, label: `Certificate · ${r.name} title`, before: b || r.name, after: a || r.name })
    }
  }

  // Onboarding
  const pob = pub.onboarding, cob = cur.onboarding
  if (pob && cob) {
    const at = { scope: 'onboarding' as const }
    const line = (label: string, b: string[], a: string[]) => { if (b.join('\n') !== a.join('\n')) out.push({ ...at, label: `Onboarding · ${label}`, before: b.join(' · ') || NONE, after: a.join(' · ') || NONE }) }
    line('careers', pob.careers.map((x) => x.label), cob.careers.map((x) => x.label))
    const changed = cob.careers.filter((x) => { const was = pob.careers.find((y) => y.label === x.label); return was && was.reply !== x.reply })
    for (const x of changed) out.push({ ...at, label: `Onboarding · reply to “${x.label}”`, before: pob.careers.find((y) => y.label === x.label)!.reply, after: x.reply })
    line('reasons', pob.reasons.map((x) => x.label + (x.placement ? ' (placement)' : '')), cob.reasons.map((x) => x.label + (x.placement ? ' (placement)' : '')))
    line('weekly time', pob.times.map((x) => `${x.label} = ${x.visits}`), cob.times.map((x) => `${x.label} = ${x.visits}`))
  }

  return out
}
