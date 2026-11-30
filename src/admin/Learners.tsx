// Learners (build step 8): find a learner, see their progress (read-only), change plan or cohort, reset a rotation.
// Illustrative records (admin/people.ts). Only the Admin role changes anything.
import { useState } from 'react'
import { Icon, Segmented, SidePanel } from '../components/basics'
import type { PlanTier, RotationId } from '../types'
import { useAdmin } from './store'
import { cohortById, PLAN_LABEL, usePeople, type LearnerRec, type PeopleApi } from './people'
import a from './admin.module.css'

type Show = 'all' | PlanTier
const PLANS: PlanTier[] = ['free', 'trial', 'premium', 'institution']
const fmt = (d: string | null) => (d ? new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Never')

/** Shown on account pages when the viewer isn't an Admin. */
export function AdminOnly({ what }: { what: string }) {
  return <div className={a.banner} role="note"><div><strong>Read only.</strong> <span className={a.muted}>Only an Admin can change {what}. Switch “Viewing as” to Admin to try it.</span></div></div>
}

export function LearnersPage() {
  const { content, role, user } = useAdmin()
  const api = usePeople(user)
  const { people } = api
  const [show, setShow] = useState<Show>('all')
  const [cohort, setCohort] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const rotName = (id: RotationId | null) => (id ? content.published.rotations.find((r) => r.id === id)?.name ?? id : '')

  const needle = q.trim().toLowerCase()
  const shown = people.learners.filter((l) => (show === 'all' || l.plan === show) && (cohort === 'all' || (cohort === 'none' ? !l.cohort : l.cohort === cohort)) && (!needle || (l.name + ' ' + l.email).toLowerCase().includes(needle)))
  const count = (p: PlanTier) => people.learners.filter((l) => l.plan === p).length
  const openRec = people.learners.find((l) => l.id === open)

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Learners</h1>
          <p className={a.sub}>{people.learners.length} learners (illustrative). Account changes apply at once; they don’t go through review.</p>
        </div>
      </div>
      {role !== 'admin' && <AdminOnly what="a learner’s plan or cohort" />}

      <Segmented<Show> label="Plan" value={show} onChange={setShow} small options={[
        { id: 'all', label: `All ${people.learners.length}` },
        ...PLANS.map((p) => ({ id: p, label: `${PLAN_LABEL[p]} ${count(p)}` })),
      ]} />

      <div className={a.pickerFilters}>
        <label className={a.searchBox}>
          <Icon name="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" size={16} />
          <span className="sr-only">Search by name or email</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or email" />
        </label>
        <label className={a.selectLabel}>
          <span>Cohort</span>
          <select value={cohort} onChange={(e) => setCohort(e.target.value)}>
            <option value="all">All learners</option>
            <option value="none">No cohort (direct)</option>
            {people.cohorts.map((c) => <option key={c.id} value={c.id}>{c.institution} · {c.name}</option>)}
          </select>
        </label>
        <span className={a.muted} aria-live="polite">{shown.length} {shown.length === 1 ? 'learner' : 'learners'}</span>
      </div>

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>No learners match.</p>
          <button type="button" className={a.linkBtn} onClick={() => { setQ(''); setCohort('all'); setShow('all') }}>Clear filters</button>
        </div>
      ) : (
        <table className={[a.table, a.casesTable].join(' ')}>
          <caption className="sr-only">Learners</caption>
          <thead>
            <tr>
              <th scope="col">Learner</th>
              <th scope="col">Plan</th>
              <th scope="col">Cohort</th>
              <th scope="col">Working on</th>
              <th scope="col">Certificates</th>
              <th scope="col">Last visit</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((l) => {
              const c = cohortById(people, l.cohort)
              return (
                <tr key={l.id}>
                  <td data-label="Learner">
                    <button type="button" className={a.rowBtn} onClick={() => setOpen(l.id)} aria-haspopup="dialog">
                      <span className={a.initials} aria-hidden="true">{l.name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>
                      <span className={a.whoText}>
                        <span className={a.rotName}>{l.name}{l.demo && <span className={a.demoTag}>Demo learner</span>}</span>
                        <span className={a.muted}>{l.email}</span>
                      </span>
                    </button>
                  </td>
                  <td data-label="Plan"><PlanTag plan={l.plan} /></td>
                  <td data-label="Cohort" className={a.muted}>{c ? <>{c.institution}<br />{c.name}</> : 'Direct'}</td>
                  <td data-label="Working on">{l.current ? <>{rotName(l.current)} <span className={a.muted}>· {l.progress[l.current] ?? 0} of 6</span></> : <span className={a.muted}>Not started</span>}</td>
                  <td data-label="Certificates">{l.certificates.length || <span className={a.muted}>0</span>}</td>
                  <td data-label="Last visit" className={a.muted}>{fmt(l.lastVisit)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {openRec && <LearnerPanel l={openRec} api={api} canEdit={role === 'admin'} rotName={rotName} onClose={() => setOpen(null)} />}
    </div>
  )
}

export function PlanTag({ plan }: { plan: PlanTier }) {
  return <span className={plan === 'free' ? a.tagOff : a.tagOn}>{PLAN_LABEL[plan]}</span>
}

function LearnerPanel({ l, api, canEdit, rotName, onClose }: { l: LearnerRec; api: PeopleApi; canEdit: boolean; rotName: (id: RotationId | null) => string; onClose: () => void }) {
  const { content } = useAdmin()
  const { people, setPlan, setCohort, resetRotation } = api
  const [resetting, setResetting] = useState<RotationId | null>(null)
  const cohort = cohortById(people, l.cohort)
  // A cohort learner sees the cohort's rotations, in its order (A11); everyone else sees all published rotations.
  const rotations = cohort ? cohort.rotations : content.published.rotations.map((r) => r.id)
  const started = rotations.filter((id) => l.progress[id] != null || l.certificates.includes(id))

  return (
    <SidePanel label={`Learner: ${l.name}`} onClose={onClose}>
      <div className={a.panelHead}>
        <span className={[a.initials, a.initialsLg].join(' ')} aria-hidden="true">{l.name.split(' ').map((x) => x[0]).join('').slice(0, 2)}</span>
        <div className={a.whoText}>
          <h2 className={a.h2}>{l.name}</h2>
          <span className={a.muted}>{l.email} · {l.career}</span>
        </div>
      </div>
      <p className={a.panelWhere}>Joined {fmt(l.joined)} · last visit {fmt(l.lastVisit)}</p>
      {l.demo && <p className={a.note}>This is the learner the prototype’s learner site shows. A plan change here shows there when you go back to it.</p>}

      <div className={a.panelFields}>
        <div className={a.field}>
          <label htmlFor="l-plan" className={a.label}>Plan</label>
          <select id="l-plan" className={a.input} value={l.plan} disabled={!canEdit} onChange={(e) => setPlan(l.id, e.target.value as PlanTier)}>
            {(['free', 'trial', 'premium'] as PlanTier[]).map((p) => <option key={p} value={p}>{PLAN_LABEL[p]}</option>)}
            <option value="institution" disabled={!l.cohort}>Institution (through a cohort)</option>
          </select>
          <p className={a.hint}>Leaving Premium keeps progress and certificates; Premium patients lock again.</p>
        </div>
        <div className={a.field}>
          <label htmlFor="l-cohort" className={a.label}>Cohort</label>
          <select id="l-cohort" className={a.input} value={l.cohort ?? ''} disabled={!canEdit} onChange={(e) => setCohort(l.id, e.target.value || null)}>
            <option value="">None (direct learner)</option>
            {people.cohorts.map((c) => <option key={c.id} value={c.id}>{c.institution} · {c.name}</option>)}
          </select>
          <p className={a.hint}>A cohort gives Institution access. Leaving one moves the learner to Free.</p>
        </div>
      </div>

      <section className={a.section} aria-labelledby="lp-h">
        <h3 id="lp-h" className={a.h3}>Progress <span className={a.thNote}>(read only)</span></h3>
        {started.length === 0 ? <p className={a.muted}>No patients seen yet.</p> : (
          <ul className={a.progressList}>
            {started.map((id) => {
              const n = l.progress[id] ?? 0
              return (
                <li key={id} className={a.progressRow}>
                  <div className={a.progressTop}>
                    <span className={a.strong}>{rotName(id)}{id === l.current && <span className={a.thNote}> · working on</span>}</span>
                    <span className={a.muted}>{n} of 6 patients{l.certificates.includes(id) ? ' · certificate, on call' : ''}</span>
                  </div>
                  <span className={a.statBar} role="img" aria-label={`${n} of 6 patients`}><span style={{ width: `${(n / 6) * 100}%` }} /></span>
                  {canEdit && n > 0 && (resetting === id ? (
                    <div className={a.confirmRow} role="group" aria-label={`Reset ${rotName(id)}`}>
                      <span>Clear {l.name.split(' ')[0]}’s {n} {n === 1 ? 'visit' : 'visits'} in {rotName(id)}? Certificates stay.</span>
                      <button type="button" className={a.dangerBtn} onClick={() => { resetRotation(l.id, id, rotName(id)); setResetting(null) }}>Reset</button>
                      <button type="button" className={a.linkBtn} onClick={() => setResetting(null)}>Cancel</button>
                    </div>
                  ) : (
                    <button type="button" className={a.linkBtn} onClick={() => setResetting(id)}>Reset {rotName(id)}</button>
                  ))}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </SidePanel>
  )
}
