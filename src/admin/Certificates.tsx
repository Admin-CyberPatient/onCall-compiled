// Certificates (T1 from the showcase backlog): what every rotation certificate says, each rotation's own title,
// and a preview. Learner-facing content, so edits go through review. Rule 24.
import { useState } from 'react'
import { Icon, Toggle } from '../components/basics'
import { Certificate, certId } from '../components/Certificate'
import { certificateFor } from '../data/content'
import { TARGET } from '../data/catalog'
import { lookVars } from '../data/rotationLook'
import { useAdmin } from './store'
import { Field, LearnerSees, ProblemList } from './parts'
import a from './admin.module.css'

export function CertificatesPage() {
  const { content, problems, setCertificate, sendForReview } = useAdmin()
  const k = content.certificate
  const [rot, setRot] = useState(content.rotations[0]?.id ?? '')
  const [signed, setSigned] = useState(true)
  const ps = problems.filter((p) => p.field === 'certificate')
  const ch = content.changes.find((c) => c.area === 'Certificates')
  const put = (patch: Partial<typeof k>) => setCertificate({ ...structuredClone(k), ...patch })
  const r = content.rotations.find((x) => x.id === rot) ?? content.rotations[0]
  const look = r ? content.looks[r.id] ?? { image: null } : { image: null }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Certificates</h1>
          <p className={a.sub}>Learners earn a rotation’s certificate when all six patients are done with every competency at {TARGET}% or more. The certificate puts them on call for that rotation, and carries the on-call stamp.</p>
        </div>
        {ch && (ch.status === 'draft' || ch.status === 'returned') && <button type="button" className={a.secondary} onClick={() => sendForReview(ch.id)}>Send for review</button>}
        {ch && ch.status !== 'draft' && ch.status !== 'returned' && <span className={a.edited}>{ch.status === 'review' ? 'In review' : 'Approved, not published'}</span>}
      </div>

      <div className={a.split}>
        <div className={a.stackLg}>
          <div className={a.formCard}>
            <div className={a.fieldHead}><h2 className={a.h2}>Wording on every certificate</h2><LearnerSees /></div>
            <Field label="Heading" id="ct-kind">
              <input id="ct-kind" className={a.input} value={k.kind} onChange={(e) => put({ kind: e.target.value })} />
            </Field>
            <Field label="What it was awarded for" id="ct-rule" hint="Comes after the learner’s name. {target} becomes the target score.">
              <textarea id="ct-rule" className={a.textarea} rows={2} value={k.rule} onChange={(e) => put({ rule: e.target.value })} />
            </Field>
            <div className={a.twoCol}>
              <Field label="Stamp, small line" id="ct-st1"><input id="ct-st1" className={a.input} value={k.stampTop} onChange={(e) => put({ stampTop: e.target.value })} /></Field>
              <Field label="Stamp, main line" id="ct-st2"><input id="ct-st2" className={a.input} value={k.stampMain} onChange={(e) => put({ stampMain: e.target.value })} /></Field>
            </div>
          </div>

          <div className={a.formCard}>
            <div className={a.fieldHead}><h2 className={a.h2}>Title per rotation</h2><LearnerSees /></div>
            <p className={a.hint}>Leave empty to use the rotation’s name. Up to 40 characters fits on one line.</p>
            <ul className={a.certTitles}>
              {content.rotations.map((x) => (
                <li key={x.id} className={a.certTitle}>
                  <label htmlFor={'ct-t-' + x.id} className={a.labelSm}>{x.name}</label>
                  <input id={'ct-t-' + x.id} className={[a.input, (k.titles[x.id]?.trim().length ?? 0) > 40 ? a.inputWarn : ''].join(' ')} value={k.titles[x.id] ?? ''} placeholder={x.name}
                    onFocus={() => setRot(x.id)}
                    onChange={(e) => { const titles = { ...k.titles }; if (e.target.value) titles[x.id] = e.target.value; else delete titles[x.id]; put({ titles }) }} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className={a.sideCard} aria-labelledby="ct-prev">
          <h2 id="ct-prev" className={a.h2}>Preview</h2>
          <div className={a.previewBar}>
            <label className={a.selectLabel}><span>Rotation</span>
              <select value={r?.id} onChange={(e) => setRot(e.target.value)}>{content.rotations.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
            </label>
            <span className={a.toggleRow}><Toggle checked={signed} onChange={setSigned} label="Show the on-call stamp" /><span aria-hidden="true">Stamp</span></span>
          </div>
          {r && (
            <div style={lookVars(look)}>
              <Certificate rotationName={r.name} wording={certificateFor(r, k)} icon={look.image} name="Priya Raman" date="9 Nov 2026" verifyId={certId(r.id)} target={TARGET} onCall={signed} />
            </div>
          )}
          <p className={a.hint}>Sample learner and date. The PDF and LinkedIn versions use the same wording. The stamp keeps “On call”: it’s a status, while the section is now called Shifts.</p>
          <h3 className={a.h3}>Checks</h3>
          {ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />All clear.</p>}
        </aside>
      </div>
    </div>
  )
}
