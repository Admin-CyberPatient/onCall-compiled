// Settings (build step 8): the onboarding answers, the 6 competencies and the target (fixed or locked), and the team and
// their roles (Admin only). Everything applies at once. 3 Dec: the read-only Plans page was removed (Samyak).
import { useState } from 'react'
import { Icon } from '../components/basics'
import { COMPETENCIES, TARGET } from '../data/catalog'
import { DEFAULT_ONBOARDING, type Onboarding } from '../data/content'
import { ROLES, useAdmin, type Role } from './store'
import { usePeople } from './people'
import { AdminOnly, LearnerSees, ProblemList } from './parts'
import a from './admin.module.css'

/* ---------- Settings ---------- */

export function SettingsPage() {
  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Settings</h1>
          <p className={a.sub}>The onboarding answers, the competencies and pass marks, and who’s on the team.</p>
        </div>
      </div>
      <OnboardingSection />
      <Competencies />
      <TeamSection />
    </div>
  )
}

function OnboardingSection() {
  const { content, problems, setOnboarding } = useAdmin()
  const o = content.onboarding
  const ps = problems.filter((p) => p.field === 'onboarding')
  const put = (next: Partial<Onboarding>) => setOnboarding({ ...structuredClone(o), ...next })
  const src = o.sources ?? DEFAULT_ONBOARDING.sources ?? []
  const swap = <T,>(l: T[], i: number, by: -1 | 1) => { const n = [...l]; [n[i], n[i + by]] = [n[i + by], n[i]]; return n }

  return (
    <section className={a.section} aria-labelledby="ob-h">
      <div className={a.sectionHeadRow}>
        <div className={a.sectionHead}>
          <h2 id="ob-h" className={a.h2}>Onboarding answers <LearnerSees /></h2>
          <p className={a.hint}>The answers learners choose from when they join. Edits go live at once.</p>
        </div>
      </div>
      <ProblemList ps={ps} />

      <div className={a.formCardWide}>
        <h3 className={a.h3}>What best describes you?</h3>
        <p className={a.hint}>Each career has the charge nurse’s one-line reply.</p>
        <ol className={a.obList}>
          {o.careers.map((c, i) => (
            <li key={i} className={a.obRow}>
              <span className={a.pos}>{i + 1}</span>
              <div className={a.obFields}>
                <input className={a.input} aria-label={`Career ${i + 1}`} value={c.label} onChange={(e) => put({ careers: o.careers.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                <input className={a.input} aria-label={`Reply to career ${i + 1}`} value={c.reply} placeholder="The nurse’s reply" onChange={(e) => put({ careers: o.careers.map((x, k) => (k === i ? { ...x, reply: e.target.value } : x)) })} />
              </div>
              <RowMoves label={c.label} i={i} n={o.careers.length} onMove={(by) => put({ careers: swap(o.careers, i, by) })} onRemove={() => put({ careers: o.careers.filter((_, k) => k !== i) })} />
            </li>
          ))}
        </ol>
        <button type="button" className={a.linkBtn} onClick={() => put({ careers: [...o.careers, { label: '', reply: '' }] })}>Add a career</button>
      </div>

      <div className={a.formCardWide}>
        <h3 className={a.h3}>What brings you to OnCall?</h3>
        <p className={a.hint}>The reason marked “asks about the placement” is followed by a question about where and when.</p>
        <ol className={a.obList}>
          {o.reasons.map((r, i) => (
            <li key={i} className={a.obRow}>
              <span className={a.pos}>{i + 1}</span>
              <div className={a.obFields}>
                <input className={a.input} aria-label={`Reason ${i + 1}`} value={r.label} onChange={(e) => put({ reasons: o.reasons.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                <label className={a.obRadio}><input type="radio" name="placement" checked={!!r.placement} onChange={() => put({ reasons: o.reasons.map((x, k) => ({ label: x.label, ...(k === i ? { placement: true } : {}) })) })} />Asks about the placement</label>
              </div>
              <RowMoves label={r.label} i={i} n={o.reasons.length} onMove={(by) => put({ reasons: swap(o.reasons, i, by) })} onRemove={() => put({ reasons: o.reasons.filter((_, k) => k !== i) })} />
            </li>
          ))}
        </ol>
        <button type="button" className={a.linkBtn} onClick={() => put({ reasons: [...o.reasons, { label: '' }] })}>Add a reason</button>
      </div>

      <div className={a.formCardWide}>
        <h3 className={a.h3}>How much time can you give each week?</h3>
        <p className={a.hint}>The one place learners see time. Each answer becomes a weekly goal in patients, and the same number in hours is the learner’s Clinical habits goal (1 visit is about 1 hour).</p>
        <ol className={a.obList}>
          {o.times.map((t, i) => (
            <li key={i} className={a.obRow}>
              <span className={a.pos}>{i + 1}</span>
              <div className={a.obFields}>
                <input className={a.input} aria-label={`Time answer ${i + 1}`} value={t.label} onChange={(e) => put({ times: o.times.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)) })} />
                <label className={a.obGoal}><span>Goal</span><input className={a.input} type="number" min={1} max={20} value={t.visits} onChange={(e) => put({ times: o.times.map((x, k) => (k === i ? { ...x, visits: Number(e.target.value) } : x)) })} /><span>patients a week</span></label>
              </div>
              <RowMoves label={t.label} i={i} n={o.times.length} onMove={(by) => put({ times: swap(o.times, i, by) })} onRemove={() => put({ times: o.times.filter((_, k) => k !== i) })} />
            </li>
          ))}
        </ol>
        <button type="button" className={a.linkBtn} onClick={() => put({ times: [...o.times, { label: '', visits: (o.times[o.times.length - 1]?.visits ?? 0) + 1 }] })}>Add an answer</button>
      </div>

      <div className={a.formCardWide}>
        <h3 className={a.h3}>How did you find us?</h3>
        <p className={a.hint}>The last question. It doesn’t change the plan; it tells us which marketing works. Keep “Something else” last: it asks for a few words.</p>
        <ol className={a.obList}>
          {src.map((x, i) => (
            <li key={i} className={a.obRow}>
              <span className={a.pos}>{i + 1}</span>
              <div className={a.obFields}>
                <input className={a.input} aria-label={`Source ${i + 1}`} value={x} onChange={(e) => put({ sources: src.map((y, k) => (k === i ? e.target.value : y)) })} />
              </div>
              <RowMoves label={x} i={i} n={src.length} onMove={(by) => put({ sources: swap(src, i, by) })} onRemove={() => put({ sources: src.filter((_, k) => k !== i) })} />
            </li>
          ))}
        </ol>
        <button type="button" className={a.linkBtn} onClick={() => put({ sources: [...src, ''] })}>Add an answer</button>
      </div>
    </section>
  )
}

function RowMoves({ label, i, n, onMove, onRemove }: { label: string; i: number; n: number; onMove: (by: -1 | 1) => void; onRemove: () => void }) {
  const nm = label || `item ${i + 1}`
  return (
    <span className={a.moves}>
      <button type="button" className={a.move} aria-label={`Move ${nm} up`} disabled={i === 0} onClick={() => onMove(-1)}><Icon name="M6 15l6-6 6 6" size={16} /></button>
      <button type="button" className={a.move} aria-label={`Move ${nm} down`} disabled={i === n - 1} onClick={() => onMove(1)}><Icon name="down" size={16} /></button>
      <button type="button" className={a.move} aria-label={`Remove ${nm}`} onClick={onRemove}><Icon name="close" size={16} /></button>
    </span>
  )
}

function Competencies() {
  return (
    <section className={a.section} aria-labelledby="cmp-h">
      <div className={a.sectionHead}>
        <h2 id="cmp-h" className={a.h2}>Competencies and target</h2>
        <p className={a.hint}>Fixed in the first version. The target unlocks when faculty confirm it.</p>
      </div>
      <div className={a.stats}>
        <div className={a.stat}><span className={a.statNum}>{TARGET}%</span><span className={a.muted}>Certificate target per competency</span><span className={a.lockLine}><Icon name="lock" size={12} />Waiting on faculty (F1)</span></div>
      </div>
      <ol className={a.cmpList}>
        {COMPETENCIES.map((c) => <li key={c.name}><span className={a.strong}>{c.name}</span><br /><span className={a.muted}>{c.meaning}</span></li>)}
      </ol>
    </section>
  )
}

function TeamSection() {
  const { role, user } = useAdmin()
  const { people, addMember, setMemberRole, removeMember } = usePeople(user)
  const canEdit = role === 'admin'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [newRole, setNewRole] = useState<Role>('author')
  const [error, setError] = useState<string | null>(null)
  const admins = people.team.filter((m) => m.role === 'admin').length

  function add() {
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Add a name and a valid email.')
    if (people.team.some((m) => m.email.toLowerCase() === email.trim().toLowerCase())) return setError('Someone on the team already has that email.')
    addMember({ name: name.trim(), email: email.trim(), role: newRole })
    setName(''); setEmail(''); setError(null)
  }

  return (
    <section className={a.section} aria-labelledby="team-h">
      <div className={a.sectionHead}>
        <h2 id="team-h" className={a.h2}>Team and roles</h2>
        <p className={a.hint}>Who can use the Admin. Authors and Reviewers edit content; Admins also manage the team. Changes apply at once.</p>
      </div>
      {!canEdit && <AdminOnly what="the team" />}
      <table className={a.table}>
        <caption className="sr-only">Team</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Role</th><th scope="col"><span className="sr-only">Remove</span></th></tr></thead>
        <tbody>
          {people.team.map((m) => {
            const lastAdmin = m.role === 'admin' && admins === 1
            return (
              <tr key={m.id}>
                <td data-label="Name"><span className={a.whoText}><span className={a.rotName}>{m.name}</span><span className={a.muted}>{m.email}</span></span></td>
                <td data-label="Role">
                  <select className={a.selectSm} aria-label={`${m.name}’s role`} value={m.role} disabled={!canEdit || lastAdmin} onChange={(e) => setMemberRole(m.id, e.target.value as Role)}>
                    {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                  </select>
                  {lastAdmin && canEdit && <span className={a.hint}>The only Admin</span>}
                </td>
                <td data-label="">{canEdit && !lastAdmin && <button type="button" className={a.linkBtn} onClick={() => removeMember(m.id)}>Remove</button>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {canEdit && (
        <form className={a.teamAdd} onSubmit={(e) => { e.preventDefault(); add() }}>
          <label className={a.field}><span className={a.label}>Name</span><input className={a.input} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className={a.field}><span className={a.label}>Email</span><input className={a.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className={a.field}><span className={a.label}>Role</span>
            <select className={a.input} value={newRole} onChange={(e) => setNewRole(e.target.value as Role)}>{ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
          </label>
          <button type="submit" className={a.secondary}>Add to team</button>
          {error && <p className={a.blockText} role="alert">{error}</p>}
        </form>
      )}
    </section>
  )
}
