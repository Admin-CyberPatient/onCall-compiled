// Cohorts (build step 8): institutions and their cohorts, which published rotations each gets and in what order,
// seats and an invite code. Working assumption A11: a cohort sees only its rotations, in its order.
import { useState } from 'react'
import { Icon, SidePanel } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import type { RotationId } from '../types'
import { useAdmin } from './store'
import { usePeople, type Cohort, type PeopleApi } from './people'
import { AdminOnly } from './Learners'
import a from './admin.module.css'

const UP = 'M6 15l6-6 6 6'
const newCode = () => 'CP-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase()

export function CohortsPage() {
  const { content, role, user } = useAdmin()
  const api = usePeople(user)
  const { people } = api
  const [open, setOpen] = useState<Cohort | null>(null)
  const canEdit = role === 'admin'
  const institutions = [...new Set(people.cohorts.map((c) => c.institution))]
  const used = (id: string) => people.learners.filter((l) => l.cohort === id).length
  const rotName = (id: RotationId) => content.published.rotations.find((r) => r.id === id)?.name ?? id

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Cohorts</h1>
          <p className={a.sub}>Institutions give their learners access through a cohort. A cohort sees only its rotations, in its order. Direct learners see every published rotation. <span className={a.assumption}>Assumption A11</span></p>
        </div>
        {canEdit && <button type="button" className={a.primary} onClick={() => setOpen({ id: '', institution: '', name: '', rotations: [], seats: 20, invite: newCode() })}><Icon name="M12 5v14M5 12h14" size={18} />New cohort</button>}
      </div>
      {!canEdit && <AdminOnly what="cohorts" />}

      {institutions.length === 0 && <div className={a.empty}><p className={a.emptyTitle}>No cohorts yet.</p></div>}
      {institutions.map((inst) => (
        <section key={inst} className={a.section} aria-labelledby={'inst-' + inst}>
          <h2 id={'inst-' + inst} className={a.h2}>{inst}</h2>
          <table className={[a.table, a.cohortTable].join(' ')}>
            <caption className="sr-only">{inst} cohorts</caption>
            <thead><tr><th scope="col">Cohort</th><th scope="col">Rotations</th><th scope="col">Seats</th><th scope="col">Invite code</th></tr></thead>
            <tbody>
              {people.cohorts.filter((c) => c.institution === inst).map((c) => (
                <tr key={c.id}>
                  <td data-label="Cohort"><button type="button" className={a.rowBtn} onClick={() => setOpen(c)} aria-haspopup="dialog"><span className={a.rotName}>{c.name}</span></button></td>
                  <td data-label="Rotations">{c.rotations.length ? <>{c.rotations.length} <span className={a.muted}>· {c.rotations.slice(0, 3).map(rotName).join(', ')}{c.rotations.length > 3 ? '…' : ''}</span></> : <span className={a.warnText}>None assigned</span>}</td>
                  <td data-label="Seats"><span className={used(c.id) >= c.seats ? a.warnText : undefined}>{used(c.id)} of {c.seats}</span></td>
                  <td data-label="Invite code"><span className={a.mono}>{c.invite}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {people.activity.length > 0 && (
        <section className={a.section} aria-labelledby="act-h">
          <h2 id="act-h" className={a.h2}>Recent account changes</h2>
          <ul className={a.activityList}>{people.activity.slice(0, 8).map((x, i) => <li key={i}><span>{x.text}</span><span className={a.muted}>{x.by}, {x.at}</span></li>)}</ul>
        </section>
      )}

      {open && <CohortPanel key={open.id || 'new'} start={open} api={api} canEdit={canEdit} used={open.id ? used(open.id) : 0} onClose={() => setOpen(null)} />}
    </div>
  )
}

function CohortPanel({ start, api, canEdit, used, onClose }: { start: Cohort; api: PeopleApi; canEdit: boolean; used: number; onClose: () => void }) {
  const { content } = useAdmin()
  const [c, setC] = useState<Cohort>(start)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isNew = !start.id
  const pub = content.published.rotations
  const rest = pub.filter((r) => !c.rotations.includes(r.id))
  const set = (patch: Partial<Cohort>) => setC((x) => ({ ...x, ...patch }))
  const move = (i: number, by: -1 | 1) => { const l = [...c.rotations]; [l[i], l[i + by]] = [l[i + by], l[i]]; set({ rotations: l }) }
  const link = `https://oncall.cyberpatient.ca/join/${c.invite}`

  function save() {
    if (!c.institution.trim() || !c.name.trim()) return setError('Give the cohort an institution and a name.')
    if (c.seats < used) return setError(`${used} learners are already in this cohort. Seats can’t go below that.`)
    const id = c.id || (c.institution + '-' + c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    api.saveCohort({ ...c, id, institution: c.institution.trim(), name: c.name.trim() })
    onClose()
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true) } catch { setCopied(false) }
  }

  return (
    <SidePanel label={isNew ? 'New cohort' : `Cohort: ${start.name}`} onClose={onClose}>
      <h2 className={a.h2}>{isNew ? 'New cohort' : start.name}</h2>
      <p className={a.panelWhere}>{isNew ? 'Institution access for a group of learners.' : `${start.institution} · ${used} of ${start.seats} seats used`}</p>

      <form className={a.panelFields} onSubmit={(e) => { e.preventDefault(); save() }}>
        <fieldset className={a.fieldsetPlain} disabled={!canEdit}>
          <div className={a.field}>
            <label htmlFor="c-inst" className={a.label}>Institution</label>
            <input id="c-inst" className={a.input} value={c.institution} onChange={(e) => set({ institution: e.target.value })} />
          </div>
          <div className={a.field}>
            <label htmlFor="c-name" className={a.label}>Cohort name</label>
            <input id="c-name" className={a.input} value={c.name} onChange={(e) => set({ name: e.target.value })} placeholder="Medicine, year 3 (2026–27)" />
          </div>
          <div className={a.field}>
            <label htmlFor="c-seats" className={a.label}>Seats</label>
            <input id="c-seats" className={a.input} type="number" min={1} value={c.seats} onChange={(e) => set({ seats: Math.max(1, Number(e.target.value) || 1) })} />
          </div>

          <div className={a.field}>
            <span className={a.label} id="c-rot">Rotations, in the order learners see them</span>
            {c.rotations.length === 0 ? (
              <p className={a.warnText}>No rotations yet. Learners in this cohort would see nothing to start.</p>
            ) : (
              <ol className={a.cohortRots} aria-labelledby="c-rot">
                {c.rotations.map((id, i) => {
                  const r = pub.find((x) => x.id === id)
                  return (
                    <li key={id} className={a.cohortRot}>
                      <span className={a.pos}>{i + 1}</span>
                      <RotationIcon src={content.published.looks[id]?.image ?? null} name={r?.name ?? id} size={28} />
                      <span className={a.cohortRotName}>{r?.name ?? `${id} (no longer published)`}</span>
                      <span className={a.moves}>
                        <button type="button" className={a.move} aria-label={`Move ${r?.name} up`} disabled={i === 0} onClick={() => move(i, -1)}><Icon name={UP} size={16} /></button>
                        <button type="button" className={a.move} aria-label={`Move ${r?.name} down`} disabled={i === c.rotations.length - 1} onClick={() => move(i, 1)}><Icon name="down" size={16} /></button>
                        <button type="button" className={a.move} aria-label={`Remove ${r?.name}`} onClick={() => set({ rotations: c.rotations.filter((x) => x !== id) })}><Icon name="close" size={16} /></button>
                      </span>
                    </li>
                  )
                })}
              </ol>
            )}
            {rest.length > 0 && (
              <label className={a.selectLabel}>
                <span>Add</span>
                <select value="" onChange={(e) => e.target.value && set({ rotations: [...c.rotations, e.target.value] })}>
                  <option value="">Choose a published rotation</option>
                  {rest.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
            )}
          </div>
        </fieldset>

        <div className={a.field}>
          <span className={a.label}>Invite link</span>
          <div className={a.inviteRow}>
            <span className={a.mono}>{link}</span>
            <button type="button" className={a.secondary} onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <p className={a.hint}>Learners who join with it get Institution access and this cohort’s rotations, until the seats run out.</p>
        </div>

        {error && <p className={a.blockText} role="alert">{error}</p>}
        {canEdit && (
          <div className={a.panelActions}>
            <button type="submit" className={a.primaryBtn}>{isNew ? 'Create cohort' : 'Save'}</button>
            <button type="button" className={a.secondary} onClick={onClose}>Cancel</button>
            {!isNew && (used ? <span className={a.muted}>Move its {used} learners out to remove it.</span> : <button type="button" className={a.dangerBtn} onClick={() => { api.removeCohort(start.id); onClose() }}>Remove cohort</button>)}
          </div>
        )}
      </form>
    </SidePanel>
  )
}
