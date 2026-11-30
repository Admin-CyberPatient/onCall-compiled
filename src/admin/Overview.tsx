// Overview (build step 2): what needs attention across all content. The Admin's home page.
import { useState } from 'react'
import { Icon } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { countLevels, problemsFor } from './rules'
import type { Problem } from './rules'
import { useAdmin } from './store'
import { SHOW_DEBRIEFS } from './features'
import { ProblemList } from './parts'
import a from './admin.module.css'

/** Where to fix a problem, and what to call that place. */
function placeOf(p: Problem, names: { rot: (id: string) => string; pat: (id: string) => string; rotOf: (id: string) => string | undefined }): { href: string; label: string } {
  if (p.field === 'debrief' && p.patient) return { href: '#admin-debrief-' + p.patient, label: `${names.pat(p.patient)} · debrief` }
  if (p.field === 'onboarding') return { href: '#admin-settings', label: 'Onboarding answers' }
  if (p.field === 'certificate') return { href: '#admin-certificates', label: 'Certificates' }
  if (p.field === 'tour') return { href: '#admin-tour', label: 'Show me around' }
  if (p.field === 'aiPrompt') return { href: '#admin-ai', label: 'AI prompt' }
  if (p.field === 'firstShift' || p.field === 'live') return { href: '#admin-rotations', label: p.field === 'live' ? 'Rotations' : 'First shift' }
  if (p.field === 'material' && p.rotation) return { href: `#admin-rotation-${p.rotation}.materials`, label: `${names.rot(p.rotation)} · reading` }
  if (p.field === 'look' && p.rotation) return { href: `#admin-rotation-${p.rotation}.look`, label: `${names.rot(p.rotation)} · look` }
  // Patients are edited inside their rotation now (12 Nov).
  const rid = p.rotation ?? (p.patient ? names.rotOf(p.patient) : undefined)
  if (p.patient && rid) return { href: `#admin-rotation-${rid}.patients`, label: `${names.rot(rid)} · patients` }
  if (p.patient) return { href: '#admin-rotations', label: `${names.pat(p.patient)} · patient` }
  if (p.rotation) return { href: '#admin-rotation-' + p.rotation, label: names.rot(p.rotation) }
  return { href: '#admin-publish', label: 'Other' }
}

export function OverviewPage() {
  const { content, problems, user } = useAdmin()
  const [allGroups, setAllGroups] = useState(false)
  const names = {
    rot: (id: string) => content.rotations.find((r) => r.id === id)?.name ?? id,
    pat: (id: string) => content.patients[id]?.name ?? id,
    rotOf: (id: string) => content.patients[id]?.rotation,
  }
  const blocks = problems.filter((p) => p.level === 'block').length
  const warns = problems.length - blocks

  // Problems grouped by where they're fixed, worst first.
  const groups = new Map<string, { href: string; label: string; ps: Problem[] }>()
  for (const p of problems) {
    const at = placeOf(p, names)
    const g = groups.get(at.href + at.label) ?? { ...at, ps: [] }
    g.ps.push(p)
    groups.set(at.href + at.label, g)
  }
  const sorted = [...groups.values()].sort((x, y) => y.ps.filter((p) => p.level === 'block').length - x.ps.filter((p) => p.level === 'block').length || y.ps.length - x.ps.length)
  const shownGroups = allGroups ? sorted : sorted.slice(0, 6)

  const by = (s: string) => content.changes.filter((c) => c.status === s).length
  const mine = content.changes.filter((c) => c.by === user && (c.status === 'draft' || c.status === 'returned'))
  const pool = content.rotations.flatMap((r) => r.pool)
  const noSetting = pool.filter((id) => !content.patients[id]?.setting).length
  const emptyPools = content.rotations.filter((r) => r.pool.length === 0)
  const patients = content.rotations.flatMap((r) => [...r.patients, ...r.pool]).filter(Boolean)
  const written = patients.filter((id) => content.debriefs[id]).length
  const ownLists = content.rotations.filter((r) => content.materials[r.id]).length
  const last = content.versions[0]

  const jobs = [
    noSetting > 0 && { href: '#admin-rotations', text: `${noSetting} of ${pool.length} pool patients have no shift setting`, note: 'Shift cards show an empty place line until they do.' },
    emptyPools.length > 0 && { href: '#admin-rotations', text: `${emptyPools.length} ${emptyPools.length === 1 ? 'rotation has' : 'rotations have'} an empty pool`, note: emptyPools.map((r) => r.name).join(', ') },
    SHOW_DEBRIEFS && { href: '#admin-debriefs', text: `${written} of ${patients.length} patients have a written debrief`, note: 'The rest use the generic one.' },
    { href: '#admin-rotations', text: `${ownLists} of ${content.rotations.length} rotations have their own reading list`, note: 'Gastroenterology has 6 starter references for faculty to confirm; other rotations have none yet (S5).' },
  ].filter(Boolean) as { href: string; text: string; note: string }[]

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Overview</h1>
          <p className={a.sub}>{last ? <>Learners see version {last.version}, published {last.at} by {last.by}.</> : 'Nothing has been published yet.'}</p>
        </div>
      </div>

      <section className={a.section} aria-labelledby="ov-rot">
        <div className={a.sectionHeadRow}>
          <h2 id="ov-rot" className={a.h2}>Rotations</h2>
          <a href="#admin-rotations" className={a.linkBtn}>All rotations and the first shift</a>
        </div>
        <ul className={a.ovRotations}>
          {content.rotations.map((r) => {
            const c = countLevels(problemsFor(problems, r.id))
            return (
              <li key={r.id}>
                <a href={'#admin-rotation-' + r.id} className={a.ovRotation}>
                  <RotationIcon src={content.looks[r.id]?.image ?? null} name={r.name || 'New'} size={32} />
                  <span className={a.ovRotText}>
                    <span>{r.name || 'Untitled rotation'}</span>
                    <span className={r.live === false ? a.muted : c.block ? a.blockText : c.warn ? a.warnText : a.muted}>{r.live === false ? 'Unpublished' : c.block ? `${c.block} to fix` : c.warn ? `${c.warn} ${c.warn === 1 ? 'warning' : 'warnings'}` : 'All clear'}</span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </section>

      <div className={[a.stats, a.planStats].join(' ')}>
        <a href="#admin-publish" className={[a.stat, a.statLink].join(' ')}><span className={[a.statNum, blocks ? a.blockText : ''].join(' ')}>{blocks}</span><span className={a.muted}>To fix before publishing</span></a>
        <a href="#admin-publish" className={[a.stat, a.statLink].join(' ')}><span className={[a.statNum, warns ? a.warnText : ''].join(' ')}>{warns}</span><span className={a.muted}>Warnings</span></a>
        <a href="#admin-review" className={[a.stat, a.statLink].join(' ')}><span className={a.statNum}>{by('review')}</span><span className={a.muted}>Waiting for review</span></a>
        <a href="#admin-review" className={[a.stat, a.statLink].join(' ')}><span className={a.statNum}>{by('draft') + by('returned')}</span><span className={a.muted}>Drafts{by('returned') ? `, ${by('returned')} sent back` : ''}</span></a>
      </div>

      {mine.length > 0 && (
        <section className={a.section} aria-labelledby="ov-mine">
          <h2 id="ov-mine" className={a.h2}>Your unsent changes</h2>
          <ul className={a.activityList}>
            {mine.map((c) => <li key={c.id}><span><strong>{c.area}</strong> <span className={a.muted}>{c.summary}</span></span><span className={c.status === 'returned' ? a.warnText : a.muted}>{c.status === 'returned' ? `Sent back by ${c.reviewer}` : c.at}</span></li>)}
          </ul>
          <a href="#admin-review" className={a.linkBtn}>Send them for review</a>
        </section>
      )}

      <section className={a.section} aria-labelledby="ov-checks">
        <h2 id="ov-checks" className={a.h2}>Checks</h2>
        {sorted.length === 0 ? (
          <p className={a.ok}><Icon name="check" size={14} />All clear. Every check passes.</p>
        ) : (
          <>
            <ul className={a.overviewGroups}>
              {shownGroups.map((g) => (
                <li key={g.href + g.label} className={a.formCardWide}>
                  <div className={a.overviewGroupHead}><a href={g.href} className={a.usedLink}>{g.label}</a><span className={a.muted}>{g.ps.length} {g.ps.length === 1 ? 'problem' : 'problems'}</span></div>
                  <ProblemList ps={g.ps.slice(0, 3)} compact />
                  {g.ps.length > 3 && <a href={g.href} className={a.linkBtn}>{g.ps.length - 3} more</a>}
                </li>
              ))}
            </ul>
            {sorted.length > 6 && <button type="button" className={a.linkBtn} onClick={() => setAllGroups((x) => !x)}>{allGroups ? 'Show fewer' : `Show all ${sorted.length} places`}</button>}
          </>
        )}
      </section>

      <section className={a.section} aria-labelledby="ov-jobs">
        <h2 id="ov-jobs" className={a.h2}>Content jobs</h2>
        <ul className={a.activityList}>
          {jobs.map((j) => <li key={j.text}><span><a href={j.href} className={a.usedLink}>{j.text}</a><br /><span className={a.muted}>{j.note}</span></span></li>)}
        </ul>
      </section>

      <section className={a.section} aria-labelledby="ov-ver">
        <h2 id="ov-ver" className={a.h2}>Recent versions</h2>
        <ul className={a.activityList}>
          {content.versions.slice(0, 3).map((v) => <li key={v.version}><span><strong>Version {v.version}</strong> <span className={a.muted}>{v.summary.slice(0, 2).join('; ')}{v.summary.length > 2 ? ` and ${v.summary.length - 2} more` : ''}</span></span><span className={a.muted}>{v.by}, {v.at}</span></li>)}
        </ul>
      </section>
    </div>
  )
}
