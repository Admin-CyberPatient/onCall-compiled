// OnCall Admin: shell and pages. Plan and page list: docs/current/10_Admin_Tool_Brief.md.
// Routes are hashes: #admin and #admin-rotations (Rotations, the first page), #admin-rotation-<id>[.<tab>], #admin-<page>.
// 3 Dec (Samyak): Overview, Cohorts, Learners, AI prompt, Plans, Review and Publish were removed, with the hidden Cases,
// Shifts, Materials and Debriefs pages. Every edit goes live at once. Briefings and Emails are new.
import { Suspense, lazy, useState, type ReactNode } from 'react'
import { Logo } from '../components/Logo'
import { Icon, Segmented } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { PHASES, PHASE_SLOTS, phaseSetup, type Rotation } from '../types'
import { AdminProvider, ROLES, useAdmin, type Role } from './store'
import { countLevels, problemsFor } from './rules'
import { Checks, StatusTag } from './parts'
import { RotationEditor } from './RotationEditor'
import { useRotationUpload } from './RotationJson'
import { SettingsPage } from './PlansSettings'
import { CertificatesPage } from './Certificates'
import { TourPage } from './Tour'
import { EmailsPage } from './Emails'
import { FirstShift, HospitalList } from './Shifts'
import { PATIENT_SETTINGS } from './RotationEditor'
import a from './admin.module.css'

// Briefings loads the briefing slides (simulation/foundations.json), so it loads only when opened.
const BriefingsPage = lazy(() => import('./Briefings'))

const PATHS = {
  up: 'M6 15l6-6 6 6',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  slides: 'M3 4h18v12H3zM8 20h8M12 16v4',
}

interface NavItem { id: string; label: string; icon: string }
const NAV: NavItem[] = [
  { id: 'rotations', label: 'Rotations', icon: 'Rotations' },
  { id: 'briefings', label: 'Briefings', icon: PATHS.slides },
  { id: 'emails', label: 'Emails', icon: PATHS.mail },
  { id: 'certificates', label: 'Certificates', icon: 'star' },
  { id: 'tour', label: 'Show me around', icon: 'chat' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
]
/** Pages that were removed (3 Dec), and old links to the hidden pages: they open Rotations. */
const PAGES = new Set(NAV.map((n) => n.id))

export function Admin({ page }: { page: string }) {
  return <AdminProvider><AdminShell page={page} /></AdminProvider>
}

function AdminShell({ page }: { page: string }) {
  const { role, setRole } = useAdmin()
  const rest = page.replace(/^admin-?/, '') || 'rotations'
  // #admin-rotation-gastro.patients opens a rotation on one tab.
  const [rotId, rotTab] = rest.startsWith('rotation-') ? rest.slice('rotation-'.length).split('.') : [null, undefined]
  // #admin-briefings.3 opens one briefing.
  const [pageId, sub] = rest.split('.')
  const section = rotId ? 'rotations' : PAGES.has(pageId) ? pageId : 'rotations'

  let body: ReactNode
  if (rotId) body = <RotationEditor key={rotId + (rotTab ?? '')} id={rotId} tab={rotTab} />
  else if (section === 'briefings') body = <Suspense fallback={<p className={a.muted}>Loading the briefings…</p>}><BriefingsPage start={sub} /></Suspense>
  else if (section === 'emails') body = <EmailsPage start={sub} />
  else if (section === 'certificates') body = <CertificatesPage />
  else if (section === 'tour') body = <TourPage />
  else if (section === 'settings') body = <SettingsPage />
  else body = <RotationsPage />

  return (
    <div className={a.shell}>
      <nav className={a.rail} aria-label="Admin">
        <div className={a.brand}>
          <Logo variant="wordmark" width={92} />
          <span className={a.brandTag}>Admin</span>
        </div>
        <ul className={a.navList}>
          {NAV.map((n) => (
            <li key={n.id}>
              <a href={'#admin-' + n.id} className={a.navItem} aria-current={section === n.id ? 'page' : undefined}>
                <Icon name={n.icon} size={18} />
                <span>{n.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className={a.toSite} onClick={() => { location.hash = '#home'; location.reload() /* the learner site reads Admin edits on load */ }}>
          <Icon name="back" size={16} />Back to the learner site
        </button>
      </nav>

      <div className={a.main}>
        <header className={a.top}>
          <label className={a.role}>
            <span>Viewing as</span>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
            <span className={a.demoTag}>Demo</span>
          </label>
          <p className={a.liveNote}><Icon name="check" size={14} />Edits go live at once</p>
        </header>
        <main className={a.content}>{body}</main>
      </div>
    </div>
  )
}

/* ---------- Rotations ---------- */

type Filter = 'all' | 'fix' | 'warn'

function RotationsPage() {
  const { content, problems, moveRotation } = useAdmin()
  const [filter, setFilter] = useState<Filter>('all')
  const rows = content.rotations.map((r, i) => ({ r, i, ps: problemsFor(problems, r.id), meta: content.meta.rotations[r.id] }))
  const counts = {
    fix: rows.filter((x) => countLevels(x.ps).block > 0).length,
    warn: rows.filter((x) => countLevels(x.ps).warn > 0).length,
  }
  const shown = rows.filter((x) => filter === 'all' || (filter === 'fix' && countLevels(x.ps).block) || (filter === 'warn' && countLevels(x.ps).warn))
  const canReorder = filter === 'all'
  const upload = useRotationUpload()
  const offSite = content.rotations.filter((r) => r.live === false).length
  const pool = content.rotations.flatMap((r) => r.pool.map((id) => content.patients[id]).filter((p) => !!p))
  const rotName = (id: string) => content.rotations.find((r) => r.id === id)?.name ?? id

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Rotations</h1>
          <p className={a.sub}>{content.rotations.length} rotations{offSite ? `, ${offSite} unpublished` : ''}. Learners see them in this order. Open one to put patients in its four phases, set each phase’s tries and debrief, and edit its look and reading.</p>
        </div>
        <div className={a.row}>
          {upload.button}
          <a href="#admin-rotation-new" className={a.primary}><Icon name="M12 5v14M5 12h14" size={18} />New rotation</a>
        </div>
      </div>
      {upload.panel}

      <Segmented<Filter> label="Show" value={filter} onChange={setFilter} small options={[
        { id: 'all', label: `All ${rows.length}` },
        { id: 'fix', label: `To fix ${counts.fix}` },
        { id: 'warn', label: `Warnings ${counts.warn}` },
      ]} />

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>{filter === 'fix' ? 'Nothing to fix.' : 'No warnings.'}</p>
          <button type="button" className={a.linkBtn} onClick={() => setFilter('all')}>Show all rotations</button>
        </div>
      ) : (
        <table className={a.table}>
          <caption className="sr-only">Rotations in site order</caption>
          <thead>
            <tr>
              <th scope="col" className={a.colOrder}>Order</th>
              <th scope="col">Rotation</th>
              <th scope="col">Status</th>
              <th scope="col">Patients</th>
              <th scope="col">Tries</th>
              <th scope="col" title="Patients who join OnCall shifts once a learner earns this rotation’s certificate">Shift pool</th>
              <th scope="col">Checks</th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ r, i, ps, meta }) => {
              const look = content.looks[r.id]
              return (
                <tr key={r.id}>
                  <td className={a.colOrder} data-label="Order">
                    <span className={a.pos}>{i + 1}</span>
                    {canReorder && (
                      <span className={a.moves}>
                        <button type="button" className={a.move} aria-label={`Move ${r.name} up`} disabled={i === 0} onClick={() => moveRotation(r.id, -1)}><Icon name={PATHS.up} size={16} /></button>
                        <button type="button" className={a.move} aria-label={`Move ${r.name} down`} disabled={i === rows.length - 1} onClick={() => moveRotation(r.id, 1)}><Icon name="down" size={16} /></button>
                      </span>
                    )}
                  </td>
                  <td data-label="Rotation">
                    <a href={'#admin-rotation-' + r.id} className={a.rotLink}>
                      <RotationIcon src={look?.image ?? null} name={r.name} size={36} />
                      <span>
                        <span className={a.rotName}>{r.name}</span>
                        <span className={a.mono}>{r.id}</span>
                      </span>
                    </a>
                  </td>
                  <td data-label="Status"><span className={a.statusCell}><StatusTag status={r.live === false ? 'retired' : meta?.status ?? 'draft'} /></span></td>
                  <td data-label="Patients"><Slots ids={r.patients} /></td>
                  <td data-label="Tries"><TriesCell r={r} /></td>
                  <td data-label="Shift pool">{r.pool.length === 0 ? <span className={a.warnText}>Empty</span> : r.pool.length}</td>
                  <td data-label="Checks"><Checks ps={ps} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {/* From the old Shifts page (12 Nov): shift patients come from the rotations' pools, so this lives here. */}
      <FirstShift pool={pool} rotName={rotName} />
      <section className={a.section} aria-labelledby="hosp-h">
        <HospitalList />
        <p className={a.hint}>{PATIENT_SETTINGS}</p>
      </section>
    </div>
  )
}

/** Six dots in the four phases (1 · 1 · 2 · 2), filled where a patient is in. */
function Slots({ ids }: { ids: string[] }) {
  const n = ids.filter(Boolean).length
  return (
    <span className={a.slots}>
      <span className={a.slotDots} aria-hidden="true" title={PHASES.join(' · ')}>
        {PHASES.map((ph) => {
          const [from, to] = PHASE_SLOTS[ph]
          return <span key={ph} className={a.phaseDots}>{Array.from({ length: to - from }, (_x, k) => <span key={k} className={ids[from + k] ? a.dotOn : a.dot} />)}</span>
        })}
      </span>
      <span className={n === 6 ? undefined : a.missing}>{n} of 6</span>
    </span>
  )
}

/** Tries per phase, e.g. "1 · 3 · 2 · 1", with a mark where the debrief is off. */
function TriesCell({ r }: { r: Rotation }) {
  const all = PHASES.map((ph) => ({ ph, s: phaseSetup(r, ph) }))
  const off = all.filter((x) => !x.s.debrief).map((x) => x.ph)
  return (
    <span className={a.triesCell} title={all.map((x) => `${x.ph}: ${x.s.tries} ${x.s.tries === 1 ? 'try' : 'tries'}${x.s.debrief ? '' : ', no debrief'}`).join('\n')}>
      <span className={a.mono}>{all.map((x) => x.s.tries).join(' · ')}</span>
      {off.length > 0 && <span className={a.muted}>No debrief: {off.join(', ')}</span>}
    </span>
  )
}
