// Briefings (Samyak, 3 Dec): the professor's briefings in the Guided patient.
// 3 Dec, later (Samyak: "I'll never use the tools inside the authoring tool to make this work because that is just so
// much more work than asking you to do it… If there is a way that I can just upload the code and it does it
// automatically, that would be perfect"): no slide editing here. Slides, script, highlights, motion and CSS change only
// by uploading a **briefing pack** made in Claude Code (docs/current/41_Briefing_Packs.md): one JSON file, plus any
// CSS, pictures or clips it names, chosen or dropped together. The pack says which briefing, which part and which
// patients it's for, so there's nothing to fill in: it's checked, and if it's fine it's live at once. The page then
// shows what learners see, slide by slide, and what still needs recording (Remake audio).
//
// Packs are stored with the rest of the Admin's content and laid over the doctor's words when the simulation loads
// (simulation/briefingEdits.ts, foundations.ts applyBriefingEdits). Prototype only: Remake audio marks the sentences as
// recorded but makes no sound file, so new sentences play in the browser's voice (11_Backend_Handoff.md, "Briefing
// audio": production records them with ElevenLabs on the server).
import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties, type DragEvent } from 'react'
import { Icon, Segmented } from '../components/basics'
import { ORIGINAL, applyBriefingEdits, pointsOf, withDoc, type FBlock, type Slide } from '../simulation/foundations'
import { EXAMPLE_CSS, EXAMPLE_PACK, DEVICES, readPack, scopeCss, slideCss, slideKey, type BriefingPack, type Device, type Motion, type PackFiles, type SlideEdit, type SlideMedia } from '../simulation/briefingEdits'
import { LECTURE_CLIPS } from '../simulation/lectureClips'
import { inline } from '../simulation/foundationsView'
import { useAdmin } from './store'
import { saveFile } from './saveFile'
import { allPacks } from './draftPacks'
import a from './admin.module.css'

/** The learner's player, over the Admin (loaded when opened: it brings the simulation with it). */
const BriefingWatch = lazy(() => import('./BriefingWatch'))

const today = () => new Date().toISOString().slice(0, 10)
const fmt = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
/** Biggest picture or clip a pack can carry in the prototype (it lives in browser storage). */
const MAX_MEDIA = 1.5 * 1024 * 1024
/** Browser storage holds about 5 MB for the whole Admin: refuse a pack that would fill it. */
const MAX_PACK = 3 * 1024 * 1024
const BASICS = '__basics'
const EVERY = ''

type AudioState = 'recorded' | 'remade' | 'needed'
const AUDIO_LABEL: Record<AudioState, string> = { recorded: 'Recorded', remade: 'New recording', needed: 'Needs a recording' }
const UP = 'M12 19V5M5 12l7-7 7 7'

export default function BriefingsPage({ start }: { start?: string }) {
  const { content, setBriefings, user } = useAdmin()
  const rotNames = useMemo(() => [...new Set([...content.rotations.map((r) => r.name), ...ORIGINAL.rotations.map((r) => r.name)])], [content.rotations])
  const packs = allPacks(content.briefings, rotNames)
  /** Preview (3 Dec): an Off pack switched on in the Admin only, to see and watch it before learners get it. */
  const [trial, setTrial] = useState<string | null>(null)
  const trialPack = packs.find((p) => p.id === trial && !p.on) ?? null
  const edits = useMemo(() => ({ ...content.briefings, uploads: undefined, packs: packs.map((p) => (p.id === trialPack?.id ? { ...p, on: true } : p)) }), [content.briefings, packs, trialPack])
  const [watch, setWatch] = useState(false)
  const [n, setN] = useState(() => (Number(start) >= 1 && Number(start) <= 9 ? Number(start) : 1))
  const [partSel, setPartSel] = useState<string>(BASICS)
  const [who, setWho] = useState<string>(EVERY)
  const [si, setSi] = useState(0)
  const part = partSel === BASICS ? null : partSel

  // The briefings as learners get them: the doctor's words with every pack laid over (for one patient, if chosen).
  const live = useMemo(() => applyBriefingEdits(ORIGINAL, edits, who || null), [edits, who])
  const f = live.sections.find((x) => x.n === n)!
  const rp = part ? live.rotations.find((r) => r.name === part)?.parts.find((p) => p.n === n) : null
  // The part's documentation slide (3 Dec) comes last, numbered as the next slide.
  const slides: (Slide & { doc?: boolean })[] = part ? (rp ? withDoc(rp.slides, rp.documentation) : []) : withDoc(f.lecture, f.documentation)
  const at = Math.max(0, Math.min(si, slides.length - 1))
  const slide = slides[at]
  const patientsWithPacks = [...new Set(packs.flatMap((p) => p.parts.map((x) => x.patient)).filter((x): x is string => !!x))]
  // Which pack this part's slides and CSS come from now (the last one that's on wins).
  const from = [...packs].reverse().filter((p) => p.on && p.parts.some((x) => x.n === n && x.rotation === part && (!x.patient || x.patient === who)))

  const audioOf = (text: string, e: SlideEdit | undefined): AudioState => (LECTURE_CLIPS[text] ? 'recorded' : e?.audio?.lines.includes(text) ? 'remade' : 'needed')
  const needIn = (i: number) => slides[i].lines.filter((l) => audioOf(l.text, edits.slides?.[slideKey(n, part, i)]) === 'needed').length
  const partNeeds = slides.reduce((c, _s, i) => c + needIn(i), 0)

  // Remake audio (simulated): a short wait, then the sentences are marked recorded.
  const [making, setMaking] = useState<string | null>(null)
  function remake(which: 'slide' | 'part') {
    const targets = which === 'slide' ? [at] : slides.map((_s, i) => i).filter((i) => needIn(i) > 0)
    const count = targets.reduce((c, i) => c + needIn(i), 0)
    if (!count) return
    setMaking(`Recording ${count} ${count === 1 ? 'sentence' : 'sentences'} in Professor Bailey’s voice…`)
    window.setTimeout(() => {
      const next = { ...edits.slides }
      for (const i of targets) {
        const k = slideKey(n, part, i)
        next[k] = { ...next[k], audio: { at: today(), by: user, lines: slides[i].lines.map((l) => l.text) } }
      }
      setBriefings({ ...content.briefings, slides: next }, `Briefing ${n}: audio remade`)
      setMaking(null)
    }, 1400)
  }

  useEffect(() => { setSi(0) }, [n, partSel, who])
  const show = (p: { n: number; rotation: string | null; patient: string | null }) => { setN(p.n); setPartSel(p.rotation ?? BASICS); setWho(p.patient ?? EVERY) }

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Briefings</h1>
          <p className={a.sub}>The professor’s briefings in the Guided patient. To change slides, what he says or how they move, upload a briefing pack: it says where it goes and is live at once.</p>
        </div>
      </div>

      <Upload rotNames={rotNames} onShow={show} />

      <Packs packs={packs} rotNames={rotNames} trial={trialPack?.id ?? null} onTrial={(p) => { setTrial(p?.id ?? null); if (p) show(p.parts[0]) }} onShow={show} />

      <section className={a.section} aria-labelledby="ls-h">
        <div className={a.sectionHead}>
          <h2 id="ls-h" className={a.h2}>What learners see</h2>
          <p className={a.hint}>Slide by slide, with every pack that’s on. Remake audio records what he says in his voice.</p>
        </div>
        <div className={a.briefPick}>
          <label className={a.field}><span className={a.label}>Briefing</span>
            <select className={a.input} value={n} onChange={(e) => setN(Number(e.target.value))}>
              {live.sections.map((x) => <option key={x.n} value={x.n}>{x.n}. {x.title}</option>)}
            </select>
          </label>
          <label className={a.field}><span className={a.label}>Part</span>
            <select className={a.input} value={partSel} onChange={(e) => setPartSel(e.target.value)}>
              <option value={BASICS}>The basics · every rotation</option>
              {rotNames.map((r) => {
                const has = live.rotations.find((x) => x.name === r)?.parts.some((p) => p.n === n)
                return <option key={r} value={r}>{r}{has ? '' : ' · none yet'}</option>
              })}
            </select>
          </label>
          {patientsWithPacks.length > 0 && (
            <label className={a.field}><span className={a.label}>As seen by</span>
              <select className={a.input} value={who} onChange={(e) => setWho(e.target.value)}>
                <option value={EVERY}>Every patient</option>
                {patientsWithPacks.map((id) => <option key={id} value={id}>{content.patients[id]?.name ?? id}</option>)}
              </select>
            </label>
          )}
        </div>
        {trialPack && (
          <div className={a.packTrial} role="status">
            <p><span className={a.strong}>Previewing {trialPack.name}.</span> It’s Off: learners don’t get it until you switch it On.</p>
            <button type="button" className={a.linkBtn} onClick={() => setTrial(null)}>Stop previewing</button>
          </div>
        )}
        <p className={a.hint}>{from.length ? `From ${from.map((p) => p.name).join(', then ')}${trialPack && from.some((p) => p.id === trialPack.id) ? ' (previewing)' : ''}.` : 'As the doctor wrote it (docs/current/30–33).'} Packs replace the doctor’s words for learners, so have the doctor check new wording.</p>

        {slides.length === 0 ? (
          <div className={a.empty}>
            <p className={a.emptyTitle}>{part} has no part for this briefing yet.</p>
            <p className={a.muted}>Learners get the basics only. A pack with "part": "{part}" gives it one.</p>
          </div>
        ) : (
          <div className={a.briefLayout}>
            {/* Narrow screens: a dropdown in place of the slide list. */}
            <div className={[a.row, a.narrowPick].join(' ')}>
              <label className={a.field}><span className={a.label}>Slide</span>
                <select className={a.input} value={at} onChange={(e) => setSi(Number(e.target.value))}>
                  {slides.map((s, i) => <option key={i} value={i}>{i + 1}. {s.title}</option>)}
                </select>
              </label>
              <button type="button" className={a.secondary} disabled={!partNeeds || !!making} onClick={() => remake('part')}>Remake audio for this part{partNeeds ? ` (${partNeeds})` : ''}</button>
            </div>
            <nav className={a.slideList} aria-label="Slides">
              <ol>
                {slides.map((s, i) => (
                  <li key={i}>
                    <button type="button" className={a.slideItem} aria-current={i === at ? 'true' : undefined} onClick={() => setSi(i)}>
                      <span className={a.slideNum}>{i + 1}</span>
                      <span className={a.slideItemText}>
                        <span className={a.strong}>{s.title}</span>
                        {s.doc && <span className={a.hint}>Documentation slide</span>}
                        {s.scene && <span className={a.hint}>Opens on a scene</span>}
                        <span className={a.hint}>{needIn(i) ? 'Needs a recording' : 'Recorded'}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className={a.slideListFoot}>
                <button type="button" className={[a.secondary, a.slideListBtn].join(' ')} disabled={!partNeeds || !!making} onClick={() => remake('part')}>
                  <Icon name="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3" size={16} />
                  Remake audio
                </button>
                <span className={a.hint}>{partNeeds ? `${partNeeds} ${partNeeds === 1 ? 'sentence' : 'sentences'} in this part ${partNeeds === 1 ? 'needs' : 'need'} a recording.` : 'Every sentence in this part is recorded.'}</span>
              </div>
            </nav>
            {slide && <SlideView key={`${n}|${partSel}|${who}|${at}`} slide={slide} ed={edits.slides?.[slideKey(n, part, at)]} audioOf={audioOf} making={making} onRemake={() => remake('slide')} onWatch={() => setWatch(true)} />}
          </div>
        )}
      </section>
      {watch && slide && (
        <Suspense fallback={null}>
          <BriefingWatch f={f} rotation={part} part={rp ?? null} startKey={slide.key} onClose={() => setWatch(false)} />
        </Suspense>
      )}
    </div>
  )
}

/* ---------- Upload ---------- */

function Upload({ rotNames, onShow }: { rotNames: string[]; onShow: (p: { n: number; rotation: string | null; patient: string | null }) => void }) {
  const { content, setBriefings, user } = useAdmin()
  const edits = content.briefings
  const [msg, setMsg] = useState<{ ok: boolean; title: string; lines: string[] } | null>(null)
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)

  async function take(list: File[]) {
    if (!list.length) return
    setBusy(true); setMsg(null)
    try {
      const json = list.filter((f) => /\.json$/i.test(f.name))
      if (!json.length) { setMsg({ ok: false, title: 'No pack in what you chose.', lines: ['Choose the pack’s .json file, with any CSS, pictures or clips it names.'] }); return }
      const files: PackFiles = { css: {}, media: {} }
      for (const f of list) {
        if (/\.css$/i.test(f.name)) files.css[f.name] = await f.text()
        else if (/^(image|video)\//.test(f.type)) {
          if (f.size > MAX_MEDIA) { setMsg({ ok: false, title: `${f.name} is over 1.5 MB.`, lines: ['Use a smaller picture or a shorter clip. Nothing was uploaded.'] }); return }
          files.media[f.name] = { src: await dataUrl(f), kind: f.type.startsWith('video/') ? 'video' : 'image' }
        } else if (!/\.json$/i.test(f.name)) { setMsg({ ok: false, title: `${f.name} isn’t a file a pack uses.`, lines: ['A pack is a .json file, with .css files and pictures or clips. Nothing was uploaded.'] }); return }
      }
      const ctx = { rotations: rotNames, patients: Object.values(content.patients).map((p) => ({ id: p.id, name: p.name })) }
      const added: BriefingPack[] = []
      const notes: string[] = []
      for (const j of json) {
        const res = readPack(await j.text(), j.name, files, ctx)
        if ('error' in res) { setMsg({ ok: false, title: `${j.name} wasn’t uploaded.`, lines: [res.error] }); return }
        const pack: BriefingPack = { id: 'pk-' + Date.now().toString(36) + added.length, name: res.name, files: [j.name, ...Object.keys(files.css), ...Object.keys(files.media)], parts: res.parts, at: today(), by: user, on: true }
        if (JSON.stringify(pack).length > MAX_PACK) { setMsg({ ok: false, title: `${j.name} is too big for the prototype.`, lines: ['Browser storage holds about 5 MB for the whole Admin. Use smaller pictures or clips, or link them with https://.'] }); return }
        added.push(pack); notes.push(...res.notes)
      }
      setBriefings({ ...edits, packs: [...(edits.packs ?? []), ...added] }, `Briefing pack uploaded: ${added.map((p) => p.name).join(', ')}`)
      setMsg({ ok: true, title: `${added.map((p) => p.name).join(', ')}: live now.`, lines: [...added.flatMap((p) => p.parts.map(describe(content.patients))), ...notes] })
      const first = added[0].parts[0]
      onShow(first)
    } finally { setBusy(false) }
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); void take([...e.dataTransfer.files]) }
  async function example() {
    const a1 = await saveFile('briefing-pack-example.json', JSON.stringify(EXAMPLE_PACK, null, 2) + '\n')
    if (a1 === 'saved') await saveFile('example-motion.css', EXAMPLE_CSS)
  }

  return (
    <section className={a.section} aria-labelledby="bu-h">
      <div className={[a.packDrop, over ? a.packDropOver : ''].join(' ')} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <div className={a.sectionHead}>
          <h2 id="bu-h" className={a.h2}>Upload a briefing pack</h2>
          <p className={a.hint}>Made in Claude Code: the pack’s .json file, with any CSS, pictures or clips it names. Drop them here together, or choose them.</p>
        </div>
        <label className={a.primaryBtn} aria-disabled={busy || undefined}>
          <Icon name={UP} size={16} />{busy ? 'Checking…' : 'Choose files'}
          <input type="file" multiple accept=".json,application/json,.css,text/css,image/*,video/mp4,video/webm" className="sr-only" disabled={busy}
            onChange={(e) => { const fl = [...(e.target.files ?? [])]; e.target.value = ''; void take(fl) }} />
        </label>
        <p className={a.hint}>The format: docs/current/41_Briefing_Packs.md. <button type="button" className={a.linkBtn} onClick={() => void example()}>Download an example pack</button></p>
      </div>
      {msg && (
        <div className={msg.ok ? a.packOk : a.packErr} role={msg.ok ? 'status' : 'alert'}>
          <p className={a.strong}>{msg.title}</p>
          {msg.lines.length > 0 && <ul>{msg.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>}
        </div>
      )}
    </section>
  )
}

const dataUrl = (f: File) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error); r.readAsDataURL(f) })

const andList = (xs: (string | null)[]) => { const l = xs.filter((x): x is string => !!x); return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` }
/** "Briefing 1, Endocrinology part: 3 slides and CSS, only Jane Doe" */
const describe = (patients: Record<string, { name: string }>) => (x: BriefingPack['parts'][number]) =>
  `Briefing ${x.n}, ${x.rotation ? `${x.rotation} part` : 'the basics'}: ${andList([x.slides ? `${x.slides.length} ${x.slides.length === 1 ? 'slide' : 'slides'}` : null, x.documentation ? 'a documentation slide' : null, x.scenes ? `${Object.keys(x.scenes).length} ${Object.keys(x.scenes).length === 1 ? 'scene' : 'scenes'}` : null, x.css ? 'CSS' : null])}${x.patient ? `, only ${patients[x.patient]?.name ?? x.patient}` : ''}`

/* ---------- The packs ---------- */

function Packs({ packs, rotNames, trial, onTrial, onShow }: {
  packs: BriefingPack[]; rotNames: string[]; trial: string | null; onTrial: (p: BriefingPack | null) => void
  onShow: (p: { n: number; rotation: string | null; patient: string | null }) => void
}) {
  const { content, setBriefings } = useAdmin()
  const edits = content.briefings
  const [err, setErr] = useState<string | null>(null)
  const put = (id: string, fn: (p: BriefingPack) => BriefingPack | null, summary: string) => {
    // Old uploads (before packs) and Claude Code's drafts become saved packs the first time one is changed; a removed
    // draft is remembered so it doesn't come back.
    const all = allPacks(edits, rotNames).map((p) => (p.id === id ? fn(p) : p)).filter((p): p is BriefingPack => !!p)
    const gone = id.startsWith('draft-') && !all.some((p) => p.id === id) ? [...(edits.removedDrafts ?? []), id] : edits.removedDrafts
    setBriefings({ ...edits, uploads: undefined, packs: all, removedDrafts: gone }, summary)
    if (id === trial) onTrial(null)
  }
  async function download(p: BriefingPack) {
    // The pack as it was uploaded, with its CSS written in (pictures stay as data URLs).
    const sl = ({ title, blocks, lines, motion, css, phone, tablet, image, scene }: Slide) => ({ title, blocks, lines, ...(motion ? { motion } : {}), ...(css ? { css } : {}), ...(phone ? { phone } : {}), ...(tablet ? { tablet } : {}), ...(image ? { media: image } : {}), ...(scene ? { scene } : {}) })
    const out = { name: p.name, parts: p.parts.map((x) => ({ briefing: x.n, part: x.rotation ?? 'basics', ...(x.patient ? { patient: x.patient } : {}), ...(x.css ? { css: x.css } : {}), ...(x.phone ? { phone: x.phone } : {}), ...(x.tablet ? { tablet: x.tablet } : {}), ...(x.slides ? { slides: x.slides.map(sl) } : {}), ...(x.documentation ? { documentation: sl(x.documentation) } : {}), ...(x.after ? { after: x.after.map((l) => l.text) } : {}), ...(x.alone ? { alone: x.alone.map((l) => l.text) } : {}), ...(x.scenes ? { scenes: x.scenes } : {}) })) }
    const r = await saveFile(`${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'briefing-pack'}.json`, JSON.stringify(out, null, 2) + '\n')
    setErr(r === 'saved' || r === 'declined' ? null : r)
  }
  if (!packs.length) return <div className={a.emptySmall}>No packs yet: every briefing is as the doctor wrote it.</div>
  const drafts = packs.filter((p) => p.id.startsWith('draft-') && !p.on).length
  return (
    <section className={a.section} aria-labelledby="pk-h">
      <h2 id="pk-h" className={a.h2}>Packs</h2>
      <p className={a.hint}>Newest last. Where two packs change the same part, the later one wins. Off keeps a pack without using it; Preview shows an Off pack here only.{drafts ? ` ${drafts} ${drafts === 1 ? 'draft' : 'drafts'} from the briefings review page ${drafts === 1 ? 'is' : 'are'} here, Off, until the doctor has checked ${drafts === 1 ? 'it' : 'them'}.` : ''}</p>
      {err && <p className={a.blockText} role="alert">{err}</p>}
      <ul className={a.uploadRows}>
        {packs.map((p) => (
          <li key={p.id} className={a.uploadRow}>
            <span className={a.whoText}>
              <span className={a.strong}>{p.name}</span>
              {p.parts.length > 3 ? (
                <details className={a.packParts}>
                  <summary>{p.parts.length} parts: {[...new Set(p.parts.map((x) => x.rotation ?? 'the basics'))].join(', ')}</summary>
                  {p.parts.map((x, i) => <button key={i} type="button" className={[a.linkBtn, a.packPart].join(' ')} onClick={() => onShow(x)}>{describe(content.patients)(x)}</button>)}
                </details>
              ) : p.parts.map((x, i) => <button key={i} type="button" className={[a.linkBtn, a.packPart].join(' ')} onClick={() => onShow(x)}>{describe(content.patients)(x)}</button>)}
              <span className={a.hint}>{p.files.join(', ')} · {fmt(p.at)}, {p.by}</span>
            </span>
            {!p.on && <button type="button" className={a.linkBtn} aria-pressed={trial === p.id} onClick={() => onTrial(trial === p.id ? null : p)}>{trial === p.id ? 'Previewing' : 'Preview'}</button>}
            <label className={a.switchRow}><input type="checkbox" role="switch" checked={p.on} onChange={(e) => put(p.id, (q) => ({ ...q, on: e.target.checked }), `Briefing pack ${e.target.checked ? 'on' : 'off'}: ${p.name}`)} /><span>{p.on ? 'On' : 'Off'}</span></label>
            <button type="button" className={a.linkBtn} onClick={() => void download(p)}>Download</button>
            <button type="button" className={a.linkBtn} onClick={() => put(p.id, () => null, `Briefing pack removed: ${p.name}`)}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- One slide, as learners see it ---------- */

function SlideView({ slide, ed, audioOf, making, onRemake, onWatch }: {
  slide: Slide; ed: SlideEdit | undefined; audioOf: (text: string, e: SlideEdit | undefined) => AudioState; making: string | null; onRemake: () => void; onWatch: () => void
}) {
  const points = pointsOf(slide.blocks)
  const need = slide.lines.filter((l) => audioOf(l.text, ed) === 'needed').length
  const [replay, setReplay] = useState(0)
  const [device, setDevice] = useState<Device>('desktop')
  const own = !!(slide.phone || slide.tablet)
  return (
    <div className={a.slideEdit}>
      <section className={a.formCard} aria-labelledby="pv-h">
        <div className={a.sectionHeadRow}>
          <h3 id="pv-h" className={a.h3}>The slide</h3>
          <div className={a.row}>
            <button type="button" className={a.secondary} onClick={() => setReplay((x) => x + 1)}>Replay the motion</button>
            <button type="button" className={a.primaryBtn} onClick={onWatch}><Icon name="play" size={14} />Watch it as learners do</button>
          </div>
        </div>
        <p className={a.hint}>Watch opens the learner’s player on this slide: the professor talks (his recording, or the browser’s voice for new sentences), points light as he mentions them, and any scene plays first. It goes on through the rest of the briefing.</p>
        <Segmented<Device> small label="Screen" value={device} onChange={setDevice} options={(['desktop', 'tablet', 'phone'] as const).map((d) => ({ id: d, label: DEVICES[d].label }))} />
        <SlidePreview key={`${replay}|${device}`} slide={slide} device={device} motion={slide.motion ?? 'slide'} css={slideCss(slide, device)} image={slide.image ?? null} />
        {slide.scene && <p className={a.hint}>Opens on a {slide.scene.kind === 'builtin' ? `History taking scene (${slide.scene.name})` : `${slide.scene.kind} scene`}, then these points. Watch it to see the scene.</p>}
        <p className={a.hint}>The slide only, at about the width it gets on a {DEVICES[device].label.toLowerCase()}, without the professor beside it. {own ? `It has its own ${[slide.tablet && 'tablet', slide.phone && 'phone'].filter(Boolean).join(' and ')} CSS.` : ''} Open the Guided patient on the learner site to see it played.</p>
      </section>

      <section className={a.formCard} aria-labelledby="sc-h">
        <div className={a.sectionHeadRow}>
          <h3 id="sc-h" className={a.h3}>What the professor says</h3>
          <button type="button" className={a.primaryBtn} disabled={!need || !!making} onClick={onRemake}>Remake audio{need ? ` (${need})` : ''}</button>
        </div>
        {making && <p className={a.hint} role="status">{making}</p>}
        <ol className={a.lineList}>
          {slide.lines.map((l, i) => {
            const st = audioOf(l.text, ed)
            const lit = l.hl === 'all' ? 'All points, in turn' : l.hl.length ? `Lights ${l.hl.map((x) => `point ${x + 1}${points[x] ? ` (“${plain(points[x])}”)` : ''}`).join(', ')}` : null
            return (
              <li key={i} className={a.lineCard}>
                <div className={a.lineTop}>
                  <span className={a.slideNum}>{i + 1}</span>
                  <span className={[a.audioTag, a['audio_' + st]].join(' ')}>{AUDIO_LABEL[st]}</span>
                </div>
                <p>{inline(l.text)}</p>
                {lit && <p className={a.hint}>{lit}</p>}
              </li>
            )
          })}
        </ol>
        <p className={a.hint}>Recorded: his ElevenLabs recording plays. A new sentence needs a recording: until it’s remade, it plays in the browser’s voice. In this prototype Remake audio only marks sentences as recorded.</p>
        {ed?.audio && <p className={a.hint}>Last remade {fmt(ed.audio.at)} by {ed.audio.by}.</p>}
      </section>
    </div>
  )
}

/* ---------- Preview ---------- */

/** A point's words without its **bold** and *italic* marks, for quoting it in a sentence. */
const plain = (t: string) => t.replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g, '$1$2').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

const BLOCK_NAME: Record<FBlock['t'], string> = { h: 'Heading', p: 'Paragraph', ul: 'List', ol: 'Numbered list', flow: 'Steps in order', quote: 'Quote', formula: 'Formula', table: 'Table', img: 'Picture', example: 'Worked example', avoid: 'Avoid', remember: 'Remember' }

/** How wide the slide is on each screen (about: the professor takes part of a desktop's width). The preview draws it
 *  at that width and scales it down to fit the page, so the phone's slide shows how it really wraps. */
const SLIDE_WIDTH: Record<Device, number> = { desktop: 880, tablet: 680, phone: 350 }

function SlidePreview({ slide, device, motion, css, image }: { slide: Slide; device: Device; motion: Motion; css?: string; image: SlideMedia | null }) {
  const id = useMemo(() => 'bp-' + Math.random().toString(36).slice(2, 8), [])
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, h: 0 })
  useEffect(() => {
    const measure = () => { if (box.current && inner.current) setFit({ scale: Math.min(1, box.current.clientWidth / SLIDE_WIDTH[device]), h: inner.current.offsetHeight }) }
    measure()
    const ro = new ResizeObserver(measure)
    if (box.current) ro.observe(box.current)
    if (inner.current) ro.observe(inner.current)
    return () => ro.disconnect()
  }, [device])
  let k = 0
  const pt = (text: string, key: string | number) => <li key={key} className={a.prevPoint} style={{ '--i': k++ } as CSSProperties}>{inline(text)}</li>
  return (
    <div ref={box} className={a.prevBox} style={{ height: fit.h * fit.scale || undefined }}>
    <div ref={inner} className={a.prevStage} data-device={device} style={{ width: SLIDE_WIDTH[device], transform: fit.scale < 1 ? `scale(${fit.scale})` : undefined }}>
      {css && <style>{scopeCss(css, id).replace(/\.oc-lec-slide-in\[data-key="[^"]*"\]/g, `[data-prev="${id}"]`)}</style>}
      <div className={a.prevSlide} data-prev={id} data-motion={motion}>
        <h3>{slide.title || 'Untitled slide'}</h3>
        {slide.blocks.map((b, j) => {
          if (b.t === 'ul' || b.t === 'ol' || b.t === 'flow') {
            const L = b.t === 'ul' ? 'ul' : 'ol'
            return <L key={j}>{(b.t === 'flow' ? b.steps : b.items).map((x, q) => pt(x, q))}</L>
          }
          if (b.t === 'p' || b.t === 'quote' || b.t === 'formula') return <p key={j} className={b.t === 'quote' ? a.prevQuote : undefined}>{inline(b.text)}</p>
          if (b.t === 'h') return <h4 key={j}>{b.text}</h4>
          if (b.t === 'table') return <p key={j} className={a.muted}>Table: {b.head.join(', ')}</p>
          return <p key={j} className={a.muted}>{BLOCK_NAME[b.t]}</p>
        })}
        {image && (image.kind === 'video' ? <video src={image.src} aria-label={image.alt} autoPlay loop muted playsInline className={a.prevMedia} /> : <img src={image.src} alt={image.alt} className={a.prevMedia} />)}
      </div>
    </div>
    </div>
  )
}
