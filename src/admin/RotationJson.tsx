// Rotation JSON files (Samyak, 9 Nov): download any rotation as one JSON file, upload one to update or add a rotation.
// The upload is checked first and shows what will change; applying it records one draft change for Review and Publish.
import { useRef, useState } from 'react'
import { Icon } from '../components/basics'
import { BREAKDOWNS } from '../data/breakdowns'
import type { Rotation } from '../types'
import { diff, type Diff } from './diff'
import { applyRotationFile, checkRotationFile, fileName, stringify, toRotationFile, type Checked } from './rotationFile'
import { useAdmin } from './store'
import { saveFile } from './saveFile'
import a from './admin.module.css'

/** Download or copy one rotation's file. */
export function RotationDownload({ r }: { r: Rotation }) {
  const { content, diagnosisOf } = useAdmin()
  const [copied, setCopied] = useState(false)
  const text = () => stringify(toRotationFile(content, r.id, { diagnosisOf, hasKey: (pid) => BREAKDOWNS[pid]?.source === 'case' }))
  const [note, setNote] = useState<string | null>(null)
  const download = async () => {
    setNote(null)
    const out = await saveFile(fileName(r.id), text())
    if (out !== 'saved' && out !== 'declined') setNote(out)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(text()); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked: Download still works */ }
  }
  return (
    <div className={a.row}>
      <button type="button" className={a.secondary} onClick={() => void download()}><Icon name="download" size={16} />Download JSON</button>
      <button type="button" className={a.linkBtn} onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy JSON'}</button>
      {note && <span className={a.muted} role="status">{note}</span>}
    </div>
  )
}

/** Upload a rotation file on the Rotations page: check it, show what changes, then add it as a draft.
 *  Returns the button (for the page header) and the panel (below it). */
export function useRotationUpload() {
  const { content, importRotation } = useAdmin()
  const input = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [checked, setChecked] = useState<Checked | null>(null)
  const [lines, setLines] = useState<Diff[]>([])
  const [done, setDone] = useState<{ id: string; name: string } | null>(null)

  const read = async (file: File) => {
    setDone(null)
    setName(file.name)
    const res = checkRotationFile(await file.text(), content)
    setChecked(res)
    if (res.file) {
      const next = structuredClone(content)
      applyRotationFile(next, res.file)
      setLines(diff(content, next).filter((d) => d.rotation === res.file!.rotation.id || d.scope === 'order'))
    } else setLines([])
  }
  const close = () => { setChecked(null); setLines([]); setName(''); if (input.current) input.current.value = '' }
  const apply = () => {
    if (!checked?.file) return
    importRotation(checked.file)
    setDone({ id: checked.file.rotation.id, name: checked.file.rotation.name })
    close()
  }

  const button = (
      <label className={a.secondary}>
        <Icon name="M12 19V5M5 12l7-7 7 7" size={16} />Upload rotation JSON
        <input ref={input} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void read(f) }} />
      </label>
  )
  const panel = (
    <>
      {done && (
        <div className={[a.banner, a.uploadCard].join(' ')} role="status">
          <div><strong>{done.name} updated from the file.</strong> <span className={a.muted}>It’s a draft change: send it for review, then publish.</span></div>
          <a className={a.secondary} href={`#admin-rotation-${done.id}`}>Open {done.name}</a>
        </div>
      )}
      {checked && (
        <section className={[a.formCard, a.uploadCard].join(' ')} aria-labelledby="up-h">
          <h2 id="up-h" className={a.h2}>{name}</h2>
          {checked.errors.length > 0 ? (
            <>
              <p className={a.problemText}>This file can’t be used yet. Fix these and upload it again:</p>
              <ul className={a.uploadList}>{checked.errors.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          ) : (
            <>
              <p className={a.muted}>{checked.file!.rotation.name}: {lines.length ? `${lines.length} ${lines.length === 1 ? 'change' : 'changes'}` : 'nothing changes'} against the working copy.</p>
              {checked.warnings.length > 0 && <ul className={a.uploadList}>{checked.warnings.map((x) => <li key={x}>{x}</li>)}</ul>}
              {lines.length > 0 && (
                <ul className={a.diffList}>
                  {lines.slice(0, 40).map((d, i) => <li key={i} className={a.diffRow}><span className={a.diffLabel}>{d.label}</span><span className={a.diffBefore}>{d.before}</span><span aria-hidden="true">→</span><span className={a.diffAfter}>{d.after}</span></li>)}
                  {lines.length > 40 && <li className={[a.diffRow, a.muted].join(' ')}>and {lines.length - 40} more</li>}
                </ul>
              )}
            </>
          )}
          <div className={a.row}>
            {checked.file && lines.length > 0 && <button type="button" className={a.primaryBtn} onClick={apply}>Add as a draft change</button>}
            <button type="button" className={a.linkBtn} onClick={close}>{checked.file && lines.length ? 'Cancel' : 'Close'}</button>
          </div>
        </section>
      )}
    </>
  )
  return { button, panel }
}
