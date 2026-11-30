// OnCall Admin: shell and pages. Plan and page list: docs/current/10_Admin_Tool_Brief.md.
// Routes are hashes: #admin (Overview), #admin-rotations, #admin-rotation-<id>[.<tab>], #admin-debrief-<patient id>, #admin-<page>.
import { useState, type ReactNode } from 'react'
import { Logo } from '../components/Logo'
import { Icon, Segmented } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { AdminProvider, ROLES, useAdmin, type Role } from './store'
import { countLevels, problemsFor } from './rules'
import { Checks, StatusTag } from './parts'
import { RotationEditor } from './RotationEditor'
import { useRotationUpload } from './RotationJson'
import { CasesPage } from './Cases'
import { ShiftsPage } from './Shifts'
import { PublishPage, ReviewPage } from './Publishing'
import { DebriefEditor, DebriefsPage } from './Debriefs'
import { LearnersPage } from './Learners'
import { CohortsPage } from './Cohorts'
import { PlansPage, SettingsPage } from './PlansSettings'
import { OverviewPage } from './Overview'
import { MaterialsPage } from './Materials'
import { CertificatesPage } from './Certificates'
import { TourPage } from './Tour'
import { SHOW_CASES_PAGE, SHOW_DEBRIEFS, SHOW_MATERIALS_PAGE, SHOW_SHIFTS_PAGE } from './features'
import { AiPromptPage } from './AiPrompt'
import { FirstShift, HospitalList } from './Shifts'
import { PATIENT_SETTINGS } from './RotationEditor'

/** Pages that are built; the rest show what they will do. */
const BUILT = new Set(['overview', 'rotations', 'cases', 'shifts', ...(SHOW_DEBRIEFS ? ['debriefs'] : []), 'certificates', 'tour', 'ai', 'materials', 'learners', 'cohorts', 'plans', 'settings'])
import a from './admin.module.css'

const PATHS = {
  cases: 'M3 6h6l2 2h10v11H3z',
  cohorts: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  plans: 'M3 6h18v12H3zM3 10h18M7 15h4',
  up: 'M6 15l6-6 6 6',
  review: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9',
}

interface NavItem { id: string; label: string; icon: string; step: number; does: string[] }
const ALL_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'Home', step: 2, does: ['Problems found by the checks, across all content', 'Changes waiting for review', 'Pool patients missing a setting, rotations with an empty pool', 'When content was last published'] },
  { id: 'rotations', label: 'Rotations', icon: 'Rotations', step: 1, does: [] },
  { id: 'cases', label: 'Cases', icon: PATHS.cases, step: 3, does: ['Every CyberPatient case from the roster, with its diagnosis (faculty only) and QA status', 'Where each case is used, or Unassigned', 'Edit the learner-facing fields: presentation, complaint, setting, portrait'] },
  { id: 'shifts', label: 'Shifts', icon: 'OnCall', step: 4, does: ['Every pool patient and its shift setting', 'Fill the 58 missing settings (first content job)', 'Choose the 3 first-shift patients'] },
  { id: 'debriefs', label: 'Debriefs', icon: 'doc', step: 7, does: ['The professor’s debrief per patient: what happened, what worked, what didn’t, do better, reading', 'The Breakdown from the case’s answer key', 'Which patients still use the generic debrief'] },
  { id: 'certificates', label: 'Certificates', icon: 'star', step: 7, does: [] },
  { id: 'tour', label: 'Show me around', icon: 'chat', step: 7, does: [] },
  { id: 'ai', label: 'AI prompt', icon: 'M9 9h10v10H9zM5 15V5h10', step: 7, does: [] },
  { id: 'materials', label: 'Materials', icon: 'book', step: 5, does: ['The reading list per rotation: guide, reading, video, grading', 'Title, note and link for each', 'Which rotations still use generic titles'] },
  { id: 'learners', label: 'Learners', icon: 'user', step: 8, does: ['Find a learner: plan, cohort, current rotation, certificates', 'See their progress (read-only)', 'Change plan or cohort'] },
  { id: 'cohorts', label: 'Cohorts', icon: PATHS.cohorts, step: 8, does: ['Institutions and their cohorts', 'Which published rotations each cohort gets, and in what order (A11)', 'Seats and invite links'] },
  { id: 'plans', label: 'Plans', icon: PATHS.plans, step: 8, does: ['What Free, Trial, Premium and Institution unlock', 'Prices', 'Read-only in the first version (A12)'] },
  { id: 'settings', label: 'Settings', icon: 'Settings', step: 8, does: ['Onboarding lists: careers and replies, reasons', 'The 6 competencies (fixed) and the 80% target (locked until faculty confirm)', 'Team and roles'] },
]
/** Debriefs are hidden while SHOW_DEBRIEFS is false (features.ts). */
const HIDDEN = new Set([...(SHOW_DEBRIEFS ? [] : ['debriefs']), ...(SHOW_CASES_PAGE ? [] : ['cases']), ...(SHOW_SHIFTS_PAGE ? [] : ['shifts']), ...(SHOW_MATERIALS_PAGE ? [] : ['materials'])])
const NAV = ALL_NAV.filter((n) => !HIDDEN.has(n.id))
const EXTRA: Record<string, NavItem> = {
  review: { id: 'review', label: 'Review', icon: PATHS.review, step: 6, does: ['Changes waiting for review, with before and after', 'Approve, or send back with a note', 'A reviewer can’t approve their own change'] },
  publish: { id: 'publish', label: 'Publish', icon: 'send', step: 6, does: ['What will go live since the last publish', 'Anything blocking it', 'Publish, then version history'] },
}

export function Admin({ page }: { page: string }) {
  return <AdminProvider><AdminShell page={page} /></AdminProvider>
}

function AdminShell({ page }: { page: string }) {
  const { content, role, setRole, problems } = useAdmin()
  const rest = page.replace(/^admin-?/, '') || 'overview'
  // #admin-rotation-gastro.materials opens a rotation on one tab.
  const [rotId, rotTab] = rest.startsWith('rotation-') ? rest.slice('rotation-'.length).split('.') : [null, undefined]
  const debriefId = SHOW_DEBRIEFS && rest.startsWith('debrief-') ? rest.slice('debrief-'.length) : null
  // With Debriefs hidden, its links open the Overview.
  // Hidden pages' links go where that work lives now: Debriefs to the Overview; Cases, Shifts and Materials to Rotations.
  const section = rotId ? 'rotations' : debriefId ? 'debriefs' : !SHOW_DEBRIEFS && (rest === 'debriefs' || rest.startsWith('debrief-')) ? 'overview' : HIDDEN.has(rest) ? 'rotations' : rest
  const inReview = content.changes.filter((c) => c.status === 'review').length
  const blocking = problems.filter((p) => p.level === 'block').length

  let body: ReactNode
  if (rotId) body = <RotationEditor key={rotId + (rotTab ?? '')} id={rotId} tab={rotTab} />
  else if (section === 'rotations') body = <RotationsPage />
  else if (section === 'cases') body = <CasesPage />
  else if (debriefId) body = <DebriefEditor key={debriefId} id={debriefId} />
  else if (section === 'debriefs') body = <DebriefsPage />
  else if (section === 'shifts') body = <ShiftsPage />
  else if (section === 'overview') body = <OverviewPage />
  else if (section === 'materials') body = <MaterialsPage />
  else if (section === 'certificates') body = <CertificatesPage />
  else if (section === 'tour') body = <TourPage />
  else if (section === 'ai') body = <AiPromptPage />
  else if (section === 'learners') body = <LearnersPage />
  else if (section === 'cohorts') body = <CohortsPage />
  else if (section === 'plans') body = <PlansPage />
  else if (section === 'settings') body = <SettingsPage />
  else if (section === 'publish') body = <PublishPage />
  else if (section === 'review') body = <ReviewPage />
  else body = <Planned item={NAV.find((n) => n.id === section) ?? EXTRA[section] ?? NAV[1]} />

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
                {!BUILT.has(n.id) && <span className={a.soon}>Soon</span>}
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
          <div className={a.topActions}>
            <a href="#admin-review" className={a.topBtn} aria-current={section === 'review' ? 'page' : undefined}>
              Review{inReview > 0 && <span className={a.count} aria-label={`${inReview} waiting`}>{inReview}</span>}
            </a>
            <a href="#admin-publish" className={[a.topBtn, a.topPrimary].join(' ')} aria-current={section === 'publish' ? 'page' : undefined}>
              Publish{blocking > 0 && <span className={a.countBlock}>{blocking} to fix</span>}
            </a>
          </div>
        </header>
        <main className={a.content}>{body}</main>
      </div>
    </div>
  )
}

/* ---------- Rotations ---------- */

type Filter = 'all' | 'fix' | 'warn' | 'changed'

function RotationsPage() {
  const { content, problems, moveRotation, sendForReview } = useAdmin()
  const [filter, setFilter] = useState<Filter>('all')
  const rows = content.rotations.map((r, i) => ({ r, i, ps: problemsFor(problems, r.id), meta: content.meta.rotations[r.id] }))
  const counts = {
    fix: rows.filter((x) => countLevels(x.ps).block > 0).length,
    warn: rows.filter((x) => countLevels(x.ps).warn > 0).length,
  }
  const shown = rows.filter((x) => filter === 'all' || (filter === 'fix' && countLevels(x.ps).block) || (filter === 'warn' && countLevels(x.ps).warn) || (filter === 'changed' && (x.meta?.status !== 'published' || content.changes.some((c) => c.rotation === x.r.id && c.status === 'draft'))))
  const orderChange = content.changes.find((c) => c.area === 'Rotation order')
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
          <p className={a.sub}>{content.rotations.length} rotations{offSite ? `, ${offSite} unpublished` : ''}. Learners see them in this order. Open one to edit its patients, their chief complaints and settings, scores, look and reading.</p>
        </div>
        <div className={a.row}>
          {upload.button}
          <a href="#admin-rotation-new" className={a.primary}><Icon name="M12 5v14M5 12h14" size={18} />New rotation</a>
        </div>
      </div>
      {upload.panel}

      {orderChange && (
        <div className={a.banner} role="status">
          <div>
            <strong>{{ draft: 'Unpublished change', review: 'Waiting for review', returned: 'Sent back', approved: 'Approved, not yet published' }[orderChange.status]}: rotation order.</strong>{' '}
            <span className={a.muted}>{orderChange.by}, {orderChange.at}. Learners still see the published order.</span>
          </div>
          {(orderChange.status === 'draft' || orderChange.status === 'returned') && (
            <button type="button" className={a.secondary} onClick={() => sendForReview(orderChange.id)}>Send for review</button>
          )}
        </div>
      )}

      <Segmented<Filter> label="Show" value={filter} onChange={setFilter} small options={[
        { id: 'all', label: `All ${rows.length}` },
        { id: 'fix', label: `To fix ${counts.fix}` },
        { id: 'warn', label: `Warnings ${counts.warn}` },
        { id: 'changed', label: 'Unpublished' },
      ]} />

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>{filter === 'fix' ? 'Nothing to fix.' : filter === 'warn' ? 'No warnings.' : 'No unpublished rotations.'}</p>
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
                  <td data-label="Status"><span className={a.statusCell}><StatusTag status={r.live === false ? 'retired' : meta?.status ?? 'draft'} />{meta?.status === 'published' && content.changes.some((c) => c.rotation === r.id && c.status === 'draft') && <span className={a.edited}>Edited</span>}</span></td>
                  <td data-label="Patients"><Slots n={r.patients.filter(Boolean).length} /></td>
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

function Slots({ n }: { n: number }) {
  return (
    <span className={a.slots}>
      <span className={a.slotDots} aria-hidden="true" title="Guided · Supervised · Independent">
        {[0, 2, 4].map((g) => <span key={g} className={a.phaseDots}>{[g, g + 1].map((k) => <span key={k} className={k < n ? a.dotOn : a.dot} />)}</span>)}
      </span>
      <span className={n === 6 ? undefined : a.missing}>{n} of 6</span>
    </span>
  )
}

/* ---------- Not built yet ---------- */

function Planned({ item, bare }: { item: NavItem; bare?: boolean }) {
  return (
    <div className={bare ? undefined : a.page}>
      {!bare && <h1 className={a.h1}>{item.label}</h1>}
      <div className={a.planned}>
        <p className={a.plannedStep}>Not built yet · step {item.step} of the build order</p>
        <ul className={a.plannedList}>{item.does.map((d) => <li key={d}>{d}</li>)}</ul>
      </div>
    </div>
  )
}
