// Rotation editor: Look, Materials and Preview tabs (build step 5).
// Look: icon and colour with the contrast checks (rule 17). Materials: the reading list (rule 21).
// Preview: the rotation as a new learner sees it, from the working copy, at desktop or phone width.
import { useEffect, useState } from 'react'
import { Button, Icon, Segmented, Tag } from '../components/basics'
import { PatientTile, PhasePath, type TileState } from '../components/Patient'
import { RotationIcon } from '../components/RotationIcon'
import { MATERIAL_ICONS, genericMaterials } from '../data/content'
import { NEW_ROTATION_COLOUR, ROTATION_LOOK, lookVars, type RotationLook } from '../data/rotationLook'
import type { Material, MaterialKind, Rotation } from '../types'
import { PHASE_SLOTS } from '../types'
import { contrast, type Problem } from './rules'
import { PHASE_NAMES, useAdmin } from './store'
import { Field, LearnerSees, ProblemList, SkillTags } from './parts'
import u from '../components/ui.module.css'
import sc from '../screens/screens.module.css'
import a from './admin.module.css'

/* ---------- colour helpers ---------- */

const HEX = /^#[0-9a-f]{6}$/i
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const mix = (x: string, y: string, t: number) => { const p = rgb(x), q = rgb(y); return hex(p.map((v, i) => v + (q[i] - v) * t)) }

/** The three shades worked out from one colour: a button colour white text passes on, a light tint, and text that passes on the tint. */
export function shadesFrom(accent: string): Required<Omit<RotationLook, 'image'>> {
  const base = accent.toLowerCase()
  let learn = base
  for (let i = 0; i < 40 && contrast(learn, '#ffffff') < 4.6; i++) learn = mix(learn, '#000000', 0.05)
  const soft = mix(base, '#ffffff', 0.9)
  let ink = learn
  for (let i = 0; i < 40 && contrast(ink, soft) < 5.5; i++) ink = mix(ink, '#000000', 0.05)
  return { accent: base, learn, ink, soft }
}

/** Icon files in app/public/rotations/. New icons are added there by the team (upload is for the developers). */
const ICONS = ['gastro', 'resp', 'cardio', 'surgery', 'peds', 'msk', 'neuro', 'eyes', 'uro', 'obgyn'].map((n) => `rotations/${n}.png`)
const NEW_COLOUR = NEW_ROTATION_COLOUR

/* ---------- Look ---------- */

/** The colours a rotation had before it was switched to the app navy, so switching back restores them (Samyak, 9 Nov). */
const beforeNavy = new Map<string, RotationLook>()

export function LookTab({ r, ps }: { r: Rotation; ps: Problem[] }) {
  const { content, updateLook } = useAdmin()
  const look = content.looks[r.id] ?? { image: null }
  const own = !!look.learn
  // Back to its own colour: the colours from before the switch (this session), else the published ones, else the
  // rotation's original colours, else a new colour worked out from the main colour.
  const restore = (): RotationLook => {
    const had = [beforeNavy.get(r.id), content.published.looks[r.id], ROTATION_LOOK[r.id]].find((x) => x?.learn)
    if (had) return { image: look.image, accent: had.accent, learn: had.learn, ink: had.ink, soft: had.soft }
    return { image: look.image, ...shadesFrom(look.accent && HEX.test(look.accent) ? look.accent : NEW_COLOUR) }
  }
  const toNavy = () => { if (own) beforeNavy.set(r.id, look); updateLook(r.id, { image: look.image }) }
  const usedBy = (src: string) => content.rotations.find((x) => x.id !== r.id && content.looks[x.id]?.image === src)
  const set = (patch: Partial<RotationLook>) => updateLook(r.id, { ...look, ...patch })

  return (
    <div className={a.split}>
      <div className={a.formCard}>
        <fieldset className={a.fieldset}>
          <div className={a.fieldHead}><legend className={a.label}>Icon</legend><LearnerSees /></div>
          <p className={a.hint}>Shown beside the rotation’s name everywhere. Without an icon, learners see its initials.</p>
          <ul className={a.iconGrid}>
            {[null, ...ICONS].map((src) => {
              const other = src ? usedBy(src) : undefined
              const name = src ? src.replace(/^rotations\/|\.png$/g, '') : 'Initials'
              return (
                <li key={src ?? 'none'}>
                  <button type="button" className={a.iconChoice} aria-pressed={look.image === src} onClick={() => set({ image: src })}>
                    <RotationIcon src={src} name={r.name || 'New'} size={40} />
                    <span className={a.iconName}>{name}</span>
                    {other && <span className={a.iconUsed}>{other.name}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          <p className={a.hint}>Need a new icon? Add the PNG to <code className={a.code}>app/public/rotations/</code>. Uploading here is for the developers.</p>
        </fieldset>

        <fieldset className={a.fieldset}>
          <div className={a.fieldHead}><legend className={a.label}>Colour</legend><LearnerSees /></div>
          <p className={a.hint}>Inside this rotation, its colour replaces the app navy on buttons, the path, the radar and tags.</p>
          <div className={a.row}><Segmented<'own' | 'navy'> small label="Colour" value={own ? 'own' : 'navy'} onChange={(v) => (v === 'navy' ? toNavy() : updateLook(r.id, restore()))} options={[{ id: 'own', label: 'Its own colour' }, { id: 'navy', label: 'App navy' }]} /></div>
          {own && (
            <>
              <ColourInput id="look-accent" label="Main colour" hint="Sampled from the icon. Used for the icon tint, bars and the radar shape." value={look.accent ?? look.learn!} onChange={(v) => set(shadesFrom(v))} />
              <div className={a.shades}>
                <p className={a.labelSm}>Shades, worked out from the main colour</p>
                <ColourInput id="look-learn" label="Buttons and filled bars" value={look.learn!} onChange={(v) => set({ learn: v })} result={look.learn && HEX.test(look.learn) ? { ratio: contrast(look.learn, '#ffffff'), on: 'White text' } : undefined} />
                <ColourInput id="look-soft" label="Light tint for cards and tags" value={look.soft ?? '#ffffff'} onChange={(v) => set({ soft: v })} />
                <ColourInput id="look-ink" label="Text on the light tint" value={look.ink ?? '#000000'} onChange={(v) => set({ ink: v })} result={look.ink && look.soft && HEX.test(look.ink) && HEX.test(look.soft) ? { ratio: contrast(look.ink, look.soft), on: 'On the tint' } : undefined} />
                <button type="button" className={a.linkBtn} onClick={() => look.accent && HEX.test(look.accent) && set(shadesFrom(look.accent))}>Work the shades out again</button>
              </div>
            </>
          )}
          {!own && <p className={a.muted}>This rotation uses the app navy, like the rest of OnCall.</p>}
        </fieldset>
      </div>

      <aside className={a.sideCard} aria-labelledby="look-h">
        <h2 id="look-h" className={a.h2}>How it looks</h2>
        <div className={a.lookSample} style={lookVars(look)}>
          <div className={sc.rotHead}>
            {look.image ? <span className={sc.rotImg}><RotationIcon src={look.image} name={r.name || 'New'} size={44} /></span> : <RotationIcon src={null} name={r.name || 'New'} size={64} />}
            <div className={sc.rotStatus}><Tag tone="learn">In progress · 2 of 6</Tag></div>
          </div>
          <h3 className={[u.h2, sc.rotName].join(' ')}>{r.name || 'Untitled rotation'}</h3>
          <div className={a.sampleBar} aria-hidden="true"><span style={{ width: '60%' }} /></div>
          <div className={u.actions}><Button variant="learn">Start</Button><Button variant="secondary">Preview</Button></div>
        </div>
        <h2 className={a.h3}>Checks</h2>
        {ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />Colours pass.</p>}
      </aside>
    </div>
  )
}

function ColourInput({ id, label, hint, value, onChange, result }: { id: string; label: string; hint?: string; value: string; onChange: (v: string) => void; result?: { ratio: number; on: string } }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = (v: string) => { const x = v.trim().toLowerCase(); const full = x.startsWith('#') ? x : '#' + x; if (HEX.test(full)) onChange(full) }
  return (
    <div className={a.colourRow}>
      <input type="color" className={a.swatch} value={HEX.test(value) ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={`${label}: pick a colour`} />
      <div className={a.colourText}>
        <label htmlFor={id} className={a.labelSm}>{label}</label>
        {hint && <span className={a.hint}>{hint}</span>}
      </div>
      <input id={id} className={[a.input, a.hexInput, HEX.test(draft) || draft === value ? '' : a.inputWarn].join(' ')} value={draft} spellCheck={false} onChange={(e) => { setDraft(e.target.value); commit(e.target.value) }} onBlur={() => setDraft(value)} />
      {result && <span className={result.ratio >= 4.5 ? a.passText : a.blockText}>{result.on} {result.ratio.toFixed(1)}:1 {result.ratio >= 4.5 ? '✓' : '(needs 4.5)'}</span>}
    </div>
  )
}

/* ---------- Materials ---------- */

const KINDS: MaterialKind[] = ['Guide', 'Reading', 'Video', 'Grading', 'Reference']

export function MaterialsTab({ r, ps }: { r: Rotation; ps: Problem[] }) {
  const { content, setMaterials } = useAdmin()
  const own = content.materials[r.id]
  const list = own ?? genericMaterials(r)
  const save = (next: Material[]) => setMaterials(r.id, next.length ? next : null)
  const edit = (i: number, patch: Partial<Material>) => save(list.map((m, k) => (k === i ? { ...m, ...patch } : m)))
  const move = (i: number, by: -1 | 1) => { const n = [...list]; [n[i], n[i + by]] = [n[i + by], n[i]]; save(n) }

  return (
    <div className={a.split}>
      <div className={a.formCard}>
        <div className={a.fieldHead}><h2 className={a.h2}>Reading for this rotation</h2><LearnerSees /></div>
        <p className={a.hint}>Shown on Home and the rotation page, before learners meet the patients. Name topics and skills, not a patient’s diagnosis.</p>
        {!own && <p className={a.banner}>These are the generic titles every rotation starts with. Edit any item to make the list this rotation’s own.</p>}
        <ol className={a.materialList}>
          {list.map((m, i) => (
            <li key={i} className={a.materialItem}>
              <div className={a.materialTop}>
                <span className={a.materialKind}><Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} />
                  <select className={a.selectSm} value={m.kind} aria-label={`Item ${i + 1} kind`} onChange={(e) => edit(i, { kind: e.target.value as MaterialKind })}>
                    {KINDS.map((k) => <option key={k}>{k}</option>)}
                  </select>
                </span>
                <span className={a.objActions}>
                  <button type="button" className={a.move} aria-label={`Move item ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}><Icon name="M6 15l6-6 6 6" size={16} /></button>
                  <button type="button" className={a.move} aria-label={`Move item ${i + 1} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}><Icon name="down" size={16} /></button>
                  <button type="button" className={a.move} aria-label={`Remove item ${i + 1}`} onClick={() => save(list.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
                </span>
              </div>
              <Field label="Title" id={`mat-t-${i}`}>
                <input id={`mat-t-${i}`} className={[a.input, m.title.trim() ? '' : a.inputWarn].join(' ')} value={m.title} onChange={(e) => edit(i, { title: e.target.value })} />
              </Field>
              {m.kind === 'Reference' && (
                <div className={a.refRow}>
                  <Field label="Source" id={`mat-s-${i}`} hint="Journal, publisher or guideline body.">
                    <input id={`mat-s-${i}`} className={[a.input, m.source?.trim() ? '' : a.inputWarn].join(' ')} value={m.source ?? ''} onChange={(e) => edit(i, { source: e.target.value })} />
                  </Field>
                  <Field label="Year" id={`mat-y-${i}`}>
                    <input id={`mat-y-${i}`} className={a.input} value={m.year ?? ''} inputMode="numeric" maxLength={4} onChange={(e) => edit(i, { year: e.target.value })} />
                  </Field>
                </div>
              )}
              <Field label="Note" id={`mat-n-${i}`} hint={m.kind === 'Reference' ? 'Optional. Why it’s worth reading.' : 'One line on what it covers.'}>
                <input id={`mat-n-${i}`} className={a.input} value={m.note} onChange={(e) => edit(i, { note: e.target.value })} />
              </Field>
              {m.kind !== 'Grading' && <SkillTags label={m.title || `item ${i + 1}`} value={m.skills} onChange={(skills) => edit(i, { skills })} />}
              <Field label="Link" id={`mat-u-${i}`} hint="Optional. Files are uploaded by the developers for now.">
                <input id={`mat-u-${i}`} className={[a.input, !m.url || /^https?:\/\/\S+\.\S+$/i.test(m.url) ? '' : a.inputWarn].join(' ')} value={m.url ?? ''} placeholder="https://" inputMode="url" onChange={(e) => edit(i, { url: e.target.value || undefined })} />
              </Field>
            </li>
          ))}
        </ol>
        <div className={a.row}>
          <button type="button" className={a.secondary} onClick={() => save([...list, { kind: 'Reading', title: '', note: '' }])}><Icon name="M12 5v14M5 12h14" size={16} />Add an item</button>
          {own && <button type="button" className={a.linkBtn} onClick={() => setMaterials(r.id, null)}>Go back to the generic titles</button>}
        </div>
      </div>

      <aside className={a.sideCard} aria-labelledby="mat-h">
        <h2 id="mat-h" className={a.h2}>Checks</h2>
        {ps.length ? <ProblemList ps={ps} compact /> : <p className={a.ok}><Icon name="check" size={14} />{own ? 'The reading list is all clear.' : 'Generic titles. Nothing to check.'}</p>}
        <p className={a.hint}>Learners see 4 items on Home. The Library shows them all.</p>
      </aside>
    </div>
  )
}

/* ---------- Preview ---------- */

export function PreviewTab({ r }: { r: Rotation }) {
  const { content } = useAdmin()
  const [width, setWidth] = useState<'desktop' | 'phone'>('desktop')
  const look = content.looks[r.id] ?? { image: null }
  const materials = content.materials[r.id] ?? genericMaterials(r)
  const name = r.name || 'Untitled rotation'
  // A new learner: the Baseline patient is open; each later phase opens after the one before (3 Dec: four phases).
  const phaseAt = (i: number) => PHASE_NAMES.findIndex((ph) => i >= PHASE_SLOTS[ph][0] && i < PHASE_SLOTS[ph][1])
  const state = (i: number): TileState => (i === 0 ? 'new' : 'locked')
  const status = (i: number) => (i === 0 ? 'Not met yet' : `Opens after ${PHASE_NAMES[phaseAt(i) - 1]}`)

  return (
    <div className={a.stackLg}>
      <div className={a.previewBar}>
        <p className={a.muted}>A new learner on their first day, with this rotation’s latest edits. Buttons do nothing here.</p>
        <Segmented<'desktop' | 'phone'> small label="Width" value={width} onChange={setWidth} options={[{ id: 'desktop', label: 'Desktop' }, { id: 'phone', label: 'Phone' }]} />
      </div>
      <div className={[a.previewFrame, width === 'phone' ? [a.previewPhone, sc.asPhone].join(' ') : ''].join(' ')} style={lookVars(look)} {...{ inert: '' }}>
        <p className={u.eyebrowLearn}>Rotations · your current rotation</p>
        <div className={u.between}>
          <h3 className={[u.h1, sc.titleIcon].join(' ')}><RotationIcon src={look.image} name={name} size={36} />{name}</h3>
          <Button variant="secondary">What this rotation covers</Button>
        </div>

        <section className={[u.card, u.cardLearn].join(' ')}>
          <h4 className={u.h2}>Your path</h4>
          <p className={u.sub}>0 of 6 patients done. Each patient counts by your best attempt.</p>
          <PhasePath summary="0 of 6 patients done" steps={PHASE_NAMES.map((ph, i) => ({ label: i === 0 ? `${ph} · now` : ph, state: i === 0 ? 'now' : 'next', filled: 0, locked: false, total: PHASE_SLOTS[ph][1] - PHASE_SLOTS[ph][0], base: ph === 'Baseline' }))} />
          <div className={sc.phaseRow}>
            {PHASE_NAMES.map((ph) => (
              <div key={ph} className={u.stackSm}>
                <h5 className={u.eyebrow}>{ph} · 0 of {PHASE_SLOTS[ph][1] - PHASE_SLOTS[ph][0]}</h5>
                <ul className={sc.pair}>
                  {Array.from({ length: PHASE_SLOTS[ph][1] - PHASE_SLOTS[ph][0] }, (_x, j) => PHASE_SLOTS[ph][0] + j).map((i) => {
                    const p = content.patients[r.patients[i]]
                    return p
                      ? <PatientTile key={i} pt={p} state={state(i)} statusText={status(i)} onOpen={() => {}} compact />
                      : <li key={i} className={a.previewEmpty}>Empty slot</li>
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className={sc.grid}>
          <section className={u.card}>
            <h4 className={u.h3}>Rotation card on All rotations</h4>
            <div className={[u.card, sc.rotCard].join(' ')}>
              <div className={sc.rotHead}>
                {look.image ? <span className={sc.rotImg}><RotationIcon src={look.image} name={name} size={44} /></span> : <RotationIcon src={null} name={name} size={64} />}
                <div className={sc.rotStatus}><Tag tone="neutral">Not started</Tag></div>
              </div>
              <h5 className={[u.h2, sc.rotName].join(' ')}>{name}</h5>
              <p className={u.sub}>{r.blurb || <span className={a.missing}>No blurb yet</span>}</p>
              <div className={u.actions}><Button variant="secondary">Preview</Button><Button variant="link">Switch</Button></div>
            </div>
          </section>
          <section className={u.card}>
            <h4 className={u.h3}>What you’ll practise</h4>
            {r.objectives.length
              ? <ol className={u.bullets}>{r.objectives.slice(0, 4).map((o, i) => <li key={i} className={u.small}>{o}</li>)}</ol>
              : <p className={a.missing}>No objectives yet</p>}
            {r.objectives.length > 4 && <Button variant="link">All {r.objectives.length} objectives</Button>}
          </section>
        </div>

        <section className={[u.card, u.cardTight].join(' ')}>
          <h4 className={u.h3}>Reading for this rotation</h4>
          <ul className={sc.grid4}>
            {materials.map((m, i) => (
              <li key={i}><span className={sc.matItem}>
                <span className={sc.matKind}><Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} />{m.kind}</span>
                <span className={sc.matTitle}>{m.title || <span className={a.missing}>No title</span>}</span><span className={sc.matNote}>{m.note}</span>
              </span></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
