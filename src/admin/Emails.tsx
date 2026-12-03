// Emails (Samyak, 3 Dec): write and format the emails OnCall sends, see them as learners will, then send.
// Four groups (emailTemplates.ts): Account, Plan and billing, Progress nudges, Announcements. Templates are edited in a
// small markup with a toolbar; the preview fills the placeholders with sample values, at desktop or phone width.
// Prototype only: nothing is sent. Send test and Send add a line to the template's history (11_Backend_Handoff.md).
import { useMemo, useRef, useState } from 'react'
import { Icon, Modal, Segmented } from '../components/basics'
import { Logo } from '../components/Logo'
import { useAdmin } from './store'
import { AUDIENCES, AUDIENCE_SIZE, DEFAULT_EMAILS, EMAIL_GROUPS, MARKUP_HELP, PLACEHOLDERS, bodyHtml, fillSample, unknownPlaceholders, type Audience, type EmailTemplate } from './emailTemplates'
import a from './admin.module.css'

const today = () => new Date().toISOString().slice(0, 10)
const fmt = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function EmailsPage({ start }: { start?: string }) {
  const { content, setEmails, user } = useAdmin()
  const list = content.emails
  const [id, setId] = useState(start && list.some((e) => e.id === start) ? start : list[0]?.id)
  const e = list.find((x) => x.id === id) ?? list[0]
  const put = (next: EmailTemplate) => setEmails(list.map((x) => (x.id === next.id ? next : x)))

  function newAnnouncement() {
    const blank = DEFAULT_EMAILS.find((x) => x.id === 'announce-blank')!
    const nid = 'announce-' + Date.now().toString(36)
    setEmails([...list, { ...structuredClone(blank), id: nid, name: 'Untitled announcement', sent: [] }])
    setId(nid)
  }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Emails</h1>
          <p className={a.sub}>Every email OnCall sends. Edit the words and formatting, check the preview, then send a test. Announcements you write and send yourself.</p>
        </div>
        <button type="button" className={a.primary} onClick={newAnnouncement}><Icon name="M12 5v14M5 12h14" size={18} />New announcement</button>
      </div>

      {/* Narrow screens: a dropdown in place of the list, so the editor isn't pushed far down. */}
      <label className={[a.field, a.narrowPick].join(' ')}>
        <span className={a.label}>Email</span>
        <select className={a.input} value={e?.id ?? ''} onChange={(x) => setId(x.target.value)}>
          {EMAIL_GROUPS.map((g) => {
            const items = list.filter((x) => x.group === g.id && !(g.id === 'announce' && x.id === 'announce-blank'))
            return items.length ? <optgroup key={g.id} label={g.label}>{items.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup> : null
          })}
        </select>
      </label>
      <div className={a.mailLayout}>
        <nav className={a.mailList} aria-label="Email templates">
          {EMAIL_GROUPS.map((g) => {
            const items = list.filter((x) => x.group === g.id && !(g.id === 'announce' && x.id === 'announce-blank'))
            return (
              <div key={g.id} className={a.mailGroup}>
                <h2 className={a.labelSm}>{g.label}</h2>
                {items.length === 0
                  ? <p className={a.hint}>None yet. Use New announcement.</p>
                  : (
                    <ul>
                      {items.map((x) => (
                        <li key={x.id}>
                          <button type="button" className={a.mailItem} aria-current={x.id === e?.id ? 'true' : undefined} onClick={() => setId(x.id)}>
                            <span className={a.strong}>{x.name}</span>
                            <span className={a.hint}>{x.group === 'announce' ? (x.done ? `Sent ${fmt(x.sent?.find((s) => !s.test)?.at ?? today())}` : 'Draft') : x.when}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            )
          })}
        </nav>
        {e ? <Editor key={e.id} e={e} put={put} user={user} onDelete={e.group === 'announce' ? () => { setEmails(list.filter((x) => x.id !== e.id)); setId(list[0]?.id) } : undefined} />
          : <div className={a.empty}><p className={a.emptyTitle}>No email chosen.</p></div>}
      </div>
    </div>
  )
}

function Editor({ e, put, user, onDelete }: { e: EmailTemplate; put: (e: EmailTemplate) => void; user: string; onDelete?: () => void }) {
  const body = useRef<HTMLTextAreaElement>(null)
  const [width, setWidth] = useState<'desktop' | 'phone'>('desktop')
  const [testTo, setTestTo] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const group = EMAIL_GROUPS.find((g) => g.id === e.group)!
  const locked = !!e.done
  const dflt = DEFAULT_EMAILS.find((x) => x.id === e.id)
  const changed = !!dflt && e.group !== 'announce' && JSON.stringify({ ...dflt, sent: undefined }) !== JSON.stringify({ ...e, sent: undefined })
  const set = (patch: Partial<EmailTemplate>) => put({ ...e, ...patch })
  const unknown = useMemo(() => [...new Set(unknownPlaceholders([e.subject, e.preheader, e.body, e.button?.label ?? '', e.button?.link ?? ''].join(' ')))], [e])
  const problems = [
    !e.subject.trim() && 'Add a subject.',
    !e.body.replace(/Hi \{\{first_name\}\},?/, '').trim() && 'Write the email.',
    ...unknown.map((k) => `{{${k}}} isn’t a placeholder the email service knows, so learners would see it as written.`),
    e.button && (!e.button.label.trim() || !e.button.link.trim()) && 'The button needs words and a link.',
  ].filter((x): x is string => !!x)

  /** Wrap the selection in the body (or insert at the cursor). */
  function wrap(before: string, after = '', placeholder = '') {
    const t = body.current
    if (!t) return
    const s = t.selectionStart, en = t.selectionEnd
    const picked = e.body.slice(s, en) || placeholder
    const next = e.body.slice(0, s) + before + picked + after + e.body.slice(en)
    set({ body: next })
    requestAnimationFrame(() => { t.focus(); t.setSelectionRange(s + before.length, s + before.length + picked.length) })
  }
  /** Start each selected line with a prefix ("# ", "- "). */
  function lines(prefix: string) {
    const t = body.current
    if (!t) return
    const s = e.body.lastIndexOf('\n', t.selectionStart - 1) + 1
    const en = t.selectionEnd
    const part = e.body.slice(s, en) || ''
    const done = part.split('\n').map((l) => (l.startsWith(prefix) ? l : prefix + l)).join('\n')
    set({ body: e.body.slice(0, s) + done + e.body.slice(en) })
    requestAnimationFrame(() => t.focus())
  }

  function sendTest() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testTo.trim())) { setNote('Add a valid email address for the test.'); return }
    set({ sent: [...(e.sent ?? []), { at: today(), to: testTo.trim(), count: 1, test: true }] })
    setNote(`Test recorded for ${testTo.trim()}. In this prototype nothing is actually sent.`)
  }
  function send() {
    const aud = e.audience ?? 'everyone'
    set({ done: true, sent: [...(e.sent ?? []), { at: today(), to: AUDIENCES.find((x) => x.id === aud)!.label, count: AUDIENCE_SIZE[aud], test: false }] })
    setConfirm(false)
    setNote(`Sent to ${AUDIENCE_SIZE[aud].toLocaleString('en-GB')} learners (in this prototype nothing is actually sent).`)
  }

  const html = bodyHtml(fillSample(e.body))
  const tid = (k: string) => `mail-${k}`

  return (
    <div className={a.mailMain}>
      <section className={a.formCard} aria-labelledby="mail-h">
        <div className={a.sectionHeadRow}>
          <div className={a.sectionHead}>
            <h2 id="mail-h" className={a.h2}>{e.name}</h2>
            <p className={a.hint}>{group.label} · {e.group === 'announce' ? group.note : `${e.when}. ${group.note}`}</p>
          </div>
          <span className={a.row}>
            {changed && <button type="button" className={a.linkBtn} onClick={() => put({ ...structuredClone(dflt!), sent: e.sent })}>Back to the original</button>}
            {onDelete && !locked && <button type="button" className={a.linkBtn} onClick={onDelete}>Delete draft</button>}
          </span>
        </div>
        {locked && <div className={a.banner} role="status"><div><strong>Sent.</strong> <span className={a.muted}>It stays as it went out. Start a new announcement to send another.</span></div></div>}

        <fieldset className={a.mailFields} disabled={locked}>
          {e.group === 'announce' && (
            <div className={a.split2}>
              <label className={a.field}><span className={a.label}>Name in the Admin</span><input id={tid('name')} className={a.input} value={e.name} onChange={(x) => set({ name: x.target.value })} /></label>
              <label className={a.field}><span className={a.label}>Send to</span>
                <select className={a.input} value={e.audience ?? 'everyone'} onChange={(x) => set({ audience: x.target.value as Audience })}>
                  {AUDIENCES.map((x) => <option key={x.id} value={x.id}>{x.label} · {AUDIENCE_SIZE[x.id].toLocaleString('en-GB')}</option>)}
                </select>
              </label>
            </div>
          )}
          <label className={a.field}><span className={a.label}>From</span><input className={a.input} value={e.from} onChange={(x) => set({ from: x.target.value })} /></label>
          <label className={a.field}><span className={a.label}>Subject</span><input className={a.input} value={e.subject} onChange={(x) => set({ subject: x.target.value })} /></label>
          <label className={a.field}><span className={a.label}>Preview line</span><input className={a.input} value={e.preheader} onChange={(x) => set({ preheader: x.target.value })} /><span className={a.hint}>The grey line inboxes show after the subject.</span></label>

          <div className={a.field}>
            <label htmlFor={tid('body')} className={a.label}>Email</label>
            <div className={a.mailTools} role="toolbar" aria-label="Formatting">
              <button type="button" className={a.toolBtn} onClick={() => wrap('**', '**', 'bold text')} aria-label="Bold" title="Bold"><strong>B</strong></button>
              <button type="button" className={a.toolBtn} onClick={() => wrap('[', '](https://)', 'link text')} title="Link">Link</button>
              <button type="button" className={a.toolBtn} onClick={() => lines('# ')} title="Heading">Heading</button>
              <button type="button" className={a.toolBtn} onClick={() => lines('- ')} title="List">List</button>
              <select className={a.toolSelect} aria-label="Insert a placeholder" value="" onChange={(x) => { if (x.target.value) wrap(`{{${x.target.value}}}`) }}>
                <option value="">Insert a placeholder…</option>
                {PLACEHOLDERS.map((p) => <option key={p.key} value={p.key}>{p.means} · {`{{${p.key}}}`}</option>)}
              </select>
            </div>
            <textarea id={tid('body')} ref={body} className={[a.textarea, a.mailBody].join(' ')} value={e.body} onChange={(x) => set({ body: x.target.value })} rows={10} />
            <span className={a.hint}>{MARKUP_HELP}</span>
          </div>

          <label className={a.switchRow}>
            <input type="checkbox" role="switch" checked={!!e.button} onChange={(x) => set({ button: x.target.checked ? { label: 'Open OnCall', link: 'https://oncall.cyberpatient.ca/#home' } : null })} />
            <span>A button at the end</span>
          </label>
          {e.button && (
            <div className={a.split2}>
              <label className={a.field}><span className={a.label}>Button words</span><input className={a.input} value={e.button.label} onChange={(x) => set({ button: { ...e.button!, label: x.target.value } })} /></label>
              <label className={a.field}><span className={a.label}>Button link</span><input className={a.input} value={e.button.link} onChange={(x) => set({ button: { ...e.button!, link: x.target.value } })} /></label>
            </div>
          )}
        </fieldset>

        {problems.length > 0 && <ul className={a.uploadList} aria-label="Before sending">{problems.map((p) => <li key={p} className={a.warnText}>{p}</li>)}</ul>}
      </section>

      <section className={a.formCard} aria-labelledby="mail-prev">
        <div className={a.sectionHeadRow}>
          <div className={a.sectionHead}>
            <h2 id="mail-prev" className={a.h2}>Preview</h2>
            <p className={a.hint}>As a learner sees it, with sample values in the placeholders.</p>
          </div>
          <Segmented<'desktop' | 'phone'> small label="Width" value={width} onChange={setWidth} options={[{ id: 'desktop', label: 'Desktop' }, { id: 'phone', label: 'Phone' }]} />
        </div>
        <div className={a.inboxRow} aria-label="In the inbox">
          <span className={a.strong}>{e.from}</span>
          <span className={a.inboxText}><strong>{fillSample(e.subject) || 'No subject'}</strong> <span className={a.muted}>{fillSample(e.preheader)}</span></span>
        </div>
        <div className={[a.mailFrame, width === 'phone' ? a.mailPhone : ''].join(' ')}>
          <div className={a.mailHead}><Logo variant="wordmark" width={96} tone="white" /></div>
          <div className={a.mailCopy} dangerouslySetInnerHTML={{ __html: html }} />
          {e.button && <p className={a.mailBtnRow}><span className={a.mailBtn}>{fillSample(e.button.label) || 'Button'}</span></p>}
          <p className={a.mailFoot}>OnCall by CyberPatient{e.group === 'progress' || e.group === 'announce' ? ' · You can turn these emails off in your account.' : ''}</p>
        </div>
      </section>

      <section className={a.formCard} aria-labelledby="mail-send">
        <h2 id="mail-send" className={a.h2}>{e.group === 'announce' ? 'Send' : 'Test'}</h2>
        <div className={a.row}>
          <label className={a.field}><span className={a.label}>Send a test to</span><input className={a.input} type="email" value={testTo} placeholder="name@example.com" onChange={(x) => setTestTo(x.target.value)} /></label>
          <button type="button" className={a.secondary} onClick={sendTest} disabled={problems.length > 0}>Send test</button>
          {e.group === 'announce' && !locked && <button type="button" className={a.primaryBtn} disabled={problems.length > 0} onClick={() => setConfirm(true)}>Send to {AUDIENCES.find((x) => x.id === (e.audience ?? 'everyone'))!.label.toLowerCase()}</button>}
        </div>
        {e.group !== 'announce' && <p className={a.hint}>The system sends this one by itself: {e.when.charAt(0).toLowerCase() + e.when.slice(1)}. Edits apply to the next one it sends.</p>}
        {note && <p className={a.hint} role="status">{note}</p>}
        {(e.sent?.length ?? 0) > 0 && (
          <ul className={a.uploadList} aria-label="Sent">
            {[...e.sent!].reverse().map((s, i) => <li key={i}>{fmt(s.at)} · {s.test ? `Test to ${s.to}` : `${s.to}, ${s.count.toLocaleString('en-GB')} learners`} · {user}</li>)}
          </ul>
        )}
      </section>

      {confirm && (
        <Modal title="Send this announcement?" onClose={() => setConfirm(false)}>
          <h2 className={a.h2}>Send “{e.subject}”?</h2>
          <p>It goes to {AUDIENCE_SIZE[e.audience ?? 'everyone'].toLocaleString('en-GB')} learners ({AUDIENCES.find((x) => x.id === (e.audience ?? 'everyone'))!.label.toLowerCase()}) and can’t be taken back.</p>
          <p className={a.muted}>In this prototype nothing is actually sent.</p>
          <div className={a.row}>
            <button type="button" className={a.primaryBtn} onClick={send}>Send</button>
            <button type="button" className={a.secondary} onClick={() => setConfirm(false)}>Cancel</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

