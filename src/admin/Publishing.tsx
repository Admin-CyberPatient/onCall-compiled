// Review and Publish (build step 6).
// Draft → In review → Approved (or Sent back) → Published. One reviewer, never the change's author.
// Publishing puts the whole working copy live, so every change must be approved and nothing may need fixing.
import { saveFile } from './saveFile'
import { useMemo, useState } from 'react'
import { Icon, Modal, Segmented } from '../components/basics'
import { countLevels, type Problem } from './rules'
import { useAdmin, type Change, type ChangeStatus } from './store'
import { SHOW_DEBRIEFS } from './features'
import { diff, diffFor, type Diff } from './diff'
import { ProblemList } from './parts'
import a from './admin.module.css'

const STATUS: Record<ChangeStatus, string> = { draft: 'Draft', review: 'In review', returned: 'Sent back', approved: 'Approved' }

function DiffList({ ds, limit }: { ds: Diff[]; limit?: number }) {
  const [all, setAll] = useState(false)
  if (!ds.length) return <p className={a.hint}>No difference from the published version (the edit was undone).</p>
  const shown = all || !limit ? ds : ds.slice(0, limit)
  return (
    <>
      <ul className={a.diffList}>
        {shown.map((d, i) => (
          <li key={i} className={a.diffRow}>
            <span className={a.diffLabel}>{d.label}</span>
            <span className={a.diffBefore}><span className="sr-only">Before: </span>{d.before}</span>
            <Icon name="arrow" size={14} className={a.diffArrow} />
            <span className={a.diffAfter}><span className="sr-only">After: </span>{d.after}</span>
          </li>
        ))}
      </ul>
      {limit && ds.length > limit && <button type="button" className={a.linkBtn} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${ds.length}`}</button>}
    </>
  )
}

/* ---------- Review ---------- */

type Tab = 'review' | 'draft' | 'returned' | 'approved'

export function ReviewPage() {
  const { content, role, user, sendAllForReview } = useAdmin()
  const all = useMemo(() => diff(content.published, content), [content])
  const count = (s: ChangeStatus) => content.changes.filter((c) => c.status === s).length
  const [tab, setTab] = useState<Tab>(count('review') ? 'review' : count('draft') ? 'draft' : count('returned') ? 'returned' : 'review')
  const shown = content.changes.filter((c) => c.status === tab)
  const canReview = role !== 'author'

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Review</h1>
          <p className={a.sub}>Every change is approved by someone other than its author before it can be published.</p>
        </div>
        {(count('draft') + count('returned')) > 0 && (
          <button type="button" className={a.secondary} onClick={sendAllForReview}>{count('draft') + count('returned') === 1 ? 'Send for review' : `Send all ${count('draft') + count('returned')} for review`}</button>
        )}
      </div>

      <div className={a.tabScroll}>
        <Segmented<Tab> label="Show" value={tab} onChange={setTab} small options={[
          { id: 'review', label: `Waiting ${count('review')}` },
          { id: 'draft', label: `Drafts ${count('draft')}` },
          { id: 'returned', label: `Sent back ${count('returned')}` },
          { id: 'approved', label: `Approved ${count('approved')}` },
        ]} />
      </div>

      {!canReview && tab === 'review' && count('review') > 0 && (
        <p className={a.banner}>You’re viewing as an Author. A Reviewer or Admin approves these. Switch “Viewing as” to try it.</p>
      )}

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>{{ review: 'Nothing waiting for review.', draft: 'No drafts.', returned: 'Nothing sent back.', approved: 'Nothing approved yet.' }[tab]}</p>
          <p className={a.muted}>{content.changes.length === 0 ? 'Everything matches the published version.' : ''}</p>
        </div>
      ) : (
        <ul className={a.changeList}>
          {shown.map((c) => <ChangeCard key={c.id} c={c} ds={diffFor(all, c)} canReview={canReview} isOwn={c.by === user} />)}
        </ul>
      )}
    </div>
  )
}

function ChangeCard({ c, ds, canReview, isOwn }: { c: Change; ds: Diff[]; canReview: boolean; isOwn: boolean }) {
  const { problems, sendForReview, approve, sendBack } = useAdmin()
  const [returning, setReturning] = useState(false)
  const [note, setNote] = useState('')
  // A rotation's look and reading changes only carry their own checks; its details change carries the rest.
  const fieldFor = c.area.endsWith(' · look') ? 'look' : c.area.endsWith(' · reading') ? 'material' : null
  const onRotation = (p: Problem) => p.rotation === c.rotation && !p.patient && (fieldFor ? p.field === fieldFor : p.field !== 'look' && p.field !== 'material')
  const isDebrief = c.area.endsWith(' · debrief')
  const ps = problems.filter((p) => (c.patient ? p.patient === c.patient && (p.field === 'debrief') === isDebrief : c.rotation ? onRotation(p) : c.area === 'First shift' ? p.field === 'firstShift' : c.area === 'Shift settings' ? p.field === 'setting' && p.rule === 20 : c.area === 'Onboarding' ? p.field === 'onboarding' : c.area === 'Certificates' ? p.field === 'certificate' : c.area === 'Show me around' ? p.field === 'tour' : c.area === 'AI prompt' ? p.field === 'aiPrompt' : false))
  const blocks = ps.filter((p) => p.level === 'block')
  const link = SHOW_DEBRIEFS && c.area.endsWith(' · debrief') && c.patient ? '#admin-debrief-' + c.patient : c.rotation ? '#admin-rotation-' + c.rotation : c.area === 'Rotation order' ? '#admin-rotations' : c.area.startsWith('First shift') || c.area === 'Shift settings' ? '#admin-rotations' : c.area === 'Onboarding' ? '#admin-settings' : c.area === 'Certificates' ? '#admin-certificates' : c.area === 'Show me around' ? '#admin-tour' : c.area === 'AI prompt' ? '#admin-ai' : null

  return (
    <li className={a.changeCard}>
      <div className={a.changeHead}>
        <div>
          <h2 className={a.h3}>{c.area}</h2>
          <p className={a.muted}>{c.summary} · {c.by}, {c.at}</p>
        </div>
        <span className={[a.status, a['cs_' + c.status]].join(' ')}>{c.status === 'approved' && <Icon name="check" size={14} />}{STATUS[c.status]}</span>
      </div>

      <DiffList ds={ds} limit={6} />
      {ps.length > 0 && <ProblemList ps={ps} compact />}
      {c.status === 'returned' && c.note && <p className={a.note}><strong>{c.reviewer}:</strong> {c.note}</p>}
      {c.status === 'approved' && <p className={a.muted}>Approved by {c.reviewer}.</p>}

      <div className={a.cardActions}>
        {(c.status === 'draft' || c.status === 'returned') && <button type="button" className={a.secondary} onClick={() => sendForReview(c.id)}>{c.status === 'returned' ? 'Send for review again' : 'Send for review'}</button>}
        {c.status === 'review' && canReview && !isOwn && !returning && (
          <>
            <button type="button" className={a.primaryBtn} onClick={() => approve(c.id)} disabled={blocks.length > 0} aria-describedby={blocks.length ? c.id + '-why' : undefined}>Approve</button>
            <button type="button" className={a.secondary} onClick={() => setReturning(true)}>Send back</button>
            {blocks.length > 0 && <span id={c.id + '-why'} className={a.blockText}>Fix the problems before approving.</span>}
          </>
        )}
        {c.status === 'review' && canReview && isOwn && <span className={a.muted}>Your own change. Someone else reviews it.</span>}
        {link && <a href={link} className={a.linkBtn}>Open</a>}
      </div>

      {returning && (
        <form className={a.returnForm} onSubmit={(e) => { e.preventDefault(); if (note.trim()) { sendBack(c.id, note.trim()); setReturning(false) } }}>
          <label htmlFor={c.id + '-note'} className={a.labelSm}>What needs changing?</label>
          <textarea id={c.id + '-note'} className={a.textarea} rows={2} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
          <div className={a.row}>
            <button type="submit" className={a.primaryBtn} disabled={!note.trim()}>Send back</button>
            <button type="button" className={a.linkBtn} onClick={() => setReturning(false)}>Cancel</button>
          </div>
        </form>
      )}
    </li>
  )
}

/* ---------- Publish ---------- */

export function PublishPage() {
  const { content, problems, role, publish, discardAll, reset, exportCases } = useAdmin()
  const all = useMemo(() => diff(content.published, content), [content])
  const c = countLevels(problems)
  const pending = content.changes.filter((x) => x.status !== 'approved')
  const byStatus = (s: ChangeStatus) => content.changes.filter((x) => x.status === s).length
  const nothing = content.changes.length === 0
  const ready = !nothing && c.block === 0 && pending.length === 0
  const canPublish = role !== 'author'
  const [confirm, setConfirm] = useState<'publish' | 'discard' | null>(null)
  const [done, setDone] = useState<number | null>(null)

  const [saveNote, setSaveNote] = useState<string | null>(null)
  async function download(which: 'published' | 'working') {
    setSaveNote(null)
    const out = await saveFile(which === 'published' ? `cases-v${content.version}.json` : 'cases-working-copy.json', exportCases(which))
    if (out !== 'saved' && out !== 'declined') setSaveNote(out)
  }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Publish</h1>
          <p className={a.sub}>Version {content.version} is live, published {content.publishedAt ?? 'never'}.</p>
        </div>
      </div>

      {done && <p className={a.success} role="status"><Icon name="check" size={16} />Version {done} published. In the prototype the learner site still reads its own copy; it reads published versions from build step 9.</p>}

      <section className={a.formCard} aria-labelledby="ready-h">
        <h2 id="ready-h" className={a.h2}>{nothing ? 'Nothing to publish' : ready ? 'Ready to publish' : 'Not ready yet'}</h2>
        {nothing ? (
          <p className={a.muted}>The working copy matches version {content.version}.</p>
        ) : (
          <ul className={a.checklist}>
            <li className={c.block ? a.clNo : a.clYes}>
              <Icon name={c.block ? 'close' : 'check'} size={16} />
              <span>{c.block ? `${c.block} ${c.block === 1 ? 'problem' : 'problems'} to fix` : 'Nothing to fix'}{c.warn ? ` · ${c.warn} warnings (don’t block)` : ''}</span>
            </li>
            <li className={pending.length ? a.clNo : a.clYes}>
              <Icon name={pending.length ? 'close' : 'check'} size={16} />
              <span>
                {pending.length
                  ? <>{content.changes.length - pending.length} of {content.changes.length} changes approved. {[byStatus('draft') && `${byStatus('draft')} draft`, byStatus('review') && `${byStatus('review')} waiting`, byStatus('returned') && `${byStatus('returned')} sent back`].filter(Boolean).join(', ')}. <a href="#admin-review" className={a.usedLink}>Go to Review</a></>
                  : content.changes.length === 1 ? 'The change is approved' : `All ${content.changes.length} changes approved`}
              </span>
            </li>
          </ul>
        )}
        {c.block > 0 && <ProblemList ps={problems.filter((p) => p.level === 'block').slice(0, 8)} compact />}
        <div className={a.row}>
          <button type="button" className={a.primaryBtn} disabled={!ready || !canPublish} onClick={() => setConfirm('publish')}>Publish version {content.version + 1}</button>
          {!canPublish && <span className={a.muted}>Only a Reviewer or Admin can publish.</span>}
          {!nothing && <button type="button" className={a.linkBtn} onClick={() => setConfirm('discard')}>Discard all changes</button>}
        </div>
      </section>

      {!nothing && (
        <section className={a.section} aria-labelledby="what-h">
          <h2 id="what-h" className={a.h2}>What changes for learners <span className={a.tabCount}>{all.length}</span></h2>
          <div className={a.formCardWide}><DiffList ds={all} limit={12} /></div>
        </section>
      )}

      <section className={a.section} aria-labelledby="hist-h">
        <h2 id="hist-h" className={a.h2}>Versions</h2>
        <ol className={a.versionList}>
          {content.versions.map((v) => (
            <li key={v.version} className={a.versionRow}>
              <span className={a.versionNum}>v{v.version}</span>
              <span className={a.whoText}>
                <span className={a.rotName}>{v.at} · {v.by}{v.version === content.version ? ' · live' : ''}</span>
                <span className={a.muted}>{v.summary.slice(0, 3).join('; ')}{v.summary.length > 3 ? `; and ${v.summary.length - 3} more` : ''}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className={a.section} aria-labelledby="exp-h">
        <h2 id="exp-h" className={a.h2}>Export</h2>
        <p className={a.hint}><code className={a.code}>cases.json</code> in the exact shape the learner site loads. Faculty-only data (diagnoses, case ids) is never included.</p>
        <div className={a.row}>
          <button type="button" className={a.secondary} onClick={() => download('published')}><Icon name="download" size={16} />Published (v{content.version})</button>
          <button type="button" className={a.secondary} onClick={() => download('working')}><Icon name="download" size={16} />Working copy</button>
          {saveNote && <span className={a.muted} role="status">{saveNote.replace(' Use Copy JSON instead.', '')}</span>}
          <button type="button" className={a.linkBtn} onClick={reset}>Prototype: start again from the original content</button>
        </div>
      </section>

      {confirm === 'publish' && (
        <Modal title={`Publish version ${content.version + 1}?`} onClose={() => setConfirm(null)}>
          <h2 className={a.h2}>Publish version {content.version + 1}?</h2>
          <p>{all.length} {all.length === 1 ? 'change goes' : 'changes go'} live for learners. Learners already in a rotation keep the version they started; new learners get this one.</p>
          <div className={a.row}>
            <button type="button" className={a.primaryBtn} onClick={() => { const v = content.version + 1; if (!publish()) setDone(v); setConfirm(null) }}>Publish</button>
            <button type="button" className={a.secondary} onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </Modal>
      )}
      {confirm === 'discard' && (
        <Modal title="Discard all changes?" onClose={() => setConfirm(null)}>
          <h2 className={a.h2}>{content.changes.length === 1 ? 'Discard the change?' : `Discard all ${content.changes.length} changes?`}</h2>
          <p>The working copy goes back to version {content.version}, exactly as learners see it. This can’t be undone.</p>
          <div className={a.row}>
            <button type="button" className={a.dangerBtn} onClick={() => { discardAll(); setConfirm(null) }}>Discard</button>
            <button type="button" className={a.secondary} onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
