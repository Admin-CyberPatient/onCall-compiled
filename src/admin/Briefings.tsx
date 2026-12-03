// Briefings (Samyak, 3 Dec): the professor's briefings in the Guided patient.
// Rebuilt 3 Dec, later (Samyak: "very confusing… I don't know what off means… What does what learners [see] mean… the
// animation… doesn't look like the ones we made for inside our simulation. The old cards table is not there"). The
// page is now built around the learner's own player, so what plays here is exactly what learners get:
// 1. Pick a briefing and a rotation (or the basics only).
// 2. The player, in a frame of its own (BriefingFrame.tsx): the simulation's slides, tables, scenes, highlights,
//    captions and voice, at Desktop, Tablet or Phone width. It starts paused.
// 3. Under it, the slides of that briefing (click one to go there) and what he says on the slide that's showing, the
//    sentence he's on marked, with its recording state and Remake audio. The basics play alone, and a rotation's part
//    plays alone (Samyak, 3 Dec: "When I'm looking at the basics, I only see the basics"); learners still get both.
// 4. Drafts: not live yet. Claude Code's drafts go live by group, the basics or one rotation (Samyak, 3 Dec: "make basics
//    live, make all of gastroenterology live"). "Live for learners | With the drafts" plays them first, here only.
// 5. Upload a briefing pack sits at the top, under the title; the uploaded packs are listed at the bottom.
// Nothing is edited here (Samyak, 3 Dec: "I don't want to be able to edit it by hand… that would be done through the
// import export system"): slides, script, highlights, scenes and CSS change only by briefing packs (doc 41).
//
// Packs are stored with the rest of the Admin's content and laid over the doctor's words when the simulation loads
// (simulation/briefingEdits.ts, foundations.ts applyBriefingEdits). Prototype only: Remake audio marks the sentences as
// recorded but makes no sound file (11_Backend_Handoff.md, "Briefing audio").
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import { Icon, Segmented } from '../components/basics'
import { ORIGINAL, applyBriefingEdits, pointsOf, type DeckSlide, type Line, type Slide } from '../simulation/foundations'
import { EXAMPLE_CSS, EXAMPLE_PACK, readPack, type BriefingPack, type PackFiles, type SlideEdit } from '../simulation/briefingEdits'
import { LECTURE_CLIPS } from '../simulation/lectureClips'
import { inline } from '../simulation/foundationsView'
import { useAdmin } from './store'
import { saveFile } from './saveFile'
import { allPacks, isDraft } from './draftPacks'
import { FRAME_HASH, adminDeck, type FromFrame, type ToFrame } from './briefingFrameProtocol'
import a from './admin.module.css'

const today = () => new Date().toISOString().slice(0, 10)
const fmt = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
/** Biggest picture or clip a pack can carry in the prototype (it lives in browser storage). */
const MAX_MEDIA = 1.5 * 1024 * 1024
/** Browser storage holds about 5 MB for the whole Admin: refuse a pack that would fill it. */
const MAX_PACK = 3 * 1024 * 1024
const BASICS = ''
const EVERY = ''

type AudioState = 'recorded' | 'remade' | 'needed'
const AUDIO_LABEL: Record<AudioState, string> = { recorded: 'Recorded', remade: 'New recording', needed: 'Needs a recording' }
const UP = 'M12 19V5M5 12l7-7 7 7'
type Device = 'desktop' | 'tablet' | 'phone'
/** The frame is a real screen of this size, scaled down to fit the page. */
const SCREEN: Record<Device, { w: number; h: number; label: string }> = {
  desktop: { w: 1280, h: 760, label: 'Desktop' }, tablet: { w: 820, h: 1060, label: 'Tablet' }, phone: { w: 390, h: 800, label: 'Phone' },
}
type Where = { n: number; rotation: string | null; patient: string | null }

export default function BriefingsPage({ start }: { start?: string }) {
  const { content, setBriefings, user } = useAdmin()
  const rotNames = useMemo(() => [...new Set([...content.rotations.map((r) => r.name), ...ORIGINAL.rotations.map((r) => r.name)])], [content.rotations])
  const packs = allPacks(content.briefings, rotNames)
  const [n, setN] = useState(() => (Number(start) >= 1 && Number(start) <= 9 ? Number(start) : 1))
  const [rot, setRot] = useState<string>(BASICS)
  const [who, setWho] = useState<string>(EVERY)
  const [show, setShow] = useState<'live' | 'draft'>('live')
  const rotation = rot || null

  // Drafts go live by group: the basics, or one rotation (Samyak, 3 Dec: "make basics live, make all of
  // gastroenterology live"). The player's "With the drafts" plays the picked group's drafts for this briefing.
  const group = rotation ?? BASICS_GROUP
  const waiting = packs.filter((p) => isDraft(p) && !p.on && groupOf(p) === group && p.parts[0].n === n)
  const view = show === 'draft' && waiting.length ? 'draft' : 'live'
  const edits = useMemo(() => ({
    ...content.briefings, uploads: undefined,
    packs: packs.map((p) => (view === 'draft' && waiting.includes(p) ? { ...p, on: true } : p)),
  }), [content.briefings, packs, view, waiting])
  const played = useMemo(() => applyBriefingEdits(ORIGINAL, edits, who || null), [edits, who])
  const f = played.sections.find((x) => x.n === n)!
  const part = rotation ? played.rotations.find((r) => r.name === rotation)?.parts.find((p) => p.n === n) ?? null : null
  const deck = useMemo(() => adminDeck(f, rotation, part), [f, rotation, part])
  const patientsWithPacks = [...new Set(packs.flatMap((p) => p.parts.map((x) => x.patient)).filter((x): x is string => !!x))]

  // Where the player is (it tells us), and going to a slide from the list.
  const [place, setPlace] = useState({ s: 0, k: 0, playing: false, ended: false })
  const [jump, setJump] = useState<{ i: number; n: number } | null>(null)
  const go = (i: number) => setJump({ i, n: (jump?.n ?? 0) + 1 })
  const at = Math.min(place.s, deck.length - 1)
  const slide = deck[at]

  // Recordings.
  const audioOf = (text: string, e: SlideEdit | undefined): AudioState => (LECTURE_CLIPS[text] ? 'recorded' : e?.audio?.lines.includes(text) ? 'remade' : 'needed')
  const editOf = (d: DeckSlide | undefined) => (d?.key ? content.briefings.slides?.[d.key] : undefined)
  const needIn = (d: DeckSlide) => (d.chapter ? 0 : d.lines.filter((l) => audioOf(l.text, editOf(d)) === 'needed').length)
  const deckNeeds = deck.reduce((c, d) => c + needIn(d), 0)
  const [making, setMaking] = useState<string | null>(null)
  function remake(which: 'slide' | 'all') {
    const targets = (which === 'slide' ? [slide] : deck).filter((d): d is DeckSlide => !!d && !!d.key && needIn(d) > 0)
    const count = targets.reduce((c, d) => c + needIn(d), 0)
    if (!count) return
    setMaking(`Recording ${count} ${count === 1 ? 'sentence' : 'sentences'} in Professor Bailey’s voice…`)
    window.setTimeout(() => {
      const next = { ...content.briefings.slides }
      for (const d of targets) next[d.key!] = { ...next[d.key!], audio: { at: today(), by: user, lines: d.lines.map((l) => l.text) } }
      setBriefings({ ...content.briefings, slides: next }, `${f.title} briefing: audio remade`)
      setMaking(null)
    }, 1400)
  }

  // Making a whole group of drafts live, or taking it off.
  const setGroup = (g: string, on: boolean) => {
    const all = packs.map((p) => (isDraft(p) && groupOf(p) === g ? { ...p, on } : p))
    setBriefings({ ...content.briefings, uploads: undefined, packs: all }, `Briefing drafts ${on ? 'made live' : 'taken off'}: ${g === BASICS_GROUP ? 'the basics' : g}`)
  }
  const groups = [...new Set(packs.filter(isDraft).map(groupOf))]
  const goTo = (w: Where) => { setN(w.n); setRot(w.rotation ?? BASICS); setWho(w.patient ?? EVERY) }
  useEffect(() => { setShow('live') }, [n, rot])

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Briefings</h1>
          <p className={a.sub}>The professor’s briefings, played exactly as learners get them in the Guided patient. Pick a briefing, then the basics or one rotation, and press play. Nothing is edited here: slides, script and animation change only by briefing packs made in Claude Code.</p>
        </div>
      </div>

      <Upload rotNames={rotNames} onShow={goTo} />

      <section className={a.section} aria-labelledby="bw-h">
        <h2 id="bw-h" className="sr-only">Which briefing</h2>
        <div className={a.briefPick3}>
          <label className={a.field}><span className={a.label}>Briefing</span>
            <select className={a.input} value={n} onChange={(e) => setN(Number(e.target.value))}>
              {played.sections.map((x) => <option key={x.n} value={x.n}>{x.title}</option>)}
            </select>
          </label>
          <label className={a.field}><span className={a.label}>Which part</span>
            <select className={a.input} value={rot} onChange={(e) => setRot(e.target.value)}>
              <option value={BASICS}>The basics (every rotation)</option>
              {rotNames.map((r) => {
                const has = played.rotations.find((x) => x.name === r)?.parts.some((p) => p.n === n)
                return <option key={r} value={r}>{r} only{has ? '' : ' (nothing yet)'}</option>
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

        <div className={a.briefShow}>
          <Segmented<'live' | 'draft'> label="Showing" value={view} onChange={setShow}
            options={[{ id: 'live', label: 'Live for learners' }, { id: 'draft', label: waiting.length ? 'With the drafts' : 'No drafts here' }]} />
          <p className={a.hint}>{view === 'draft'
            ? 'Playing the drafts too, here only. Learners don’t get them until they’re made live (below).'
            : waiting.length ? 'What learners get today. There are drafts for this one: choose With the drafts to hear them.' : 'What learners get today.'}</p>
        </div>

        {deck.length
          ? <BriefingFrameView f={f} rotation={rotation} part={part} deckLen={deck.length} jump={jump} onPlace={setPlace} />
          : <p className={a.emptySmall}>{rotation} has nothing of its own for {f.title} yet{waiting.length ? ': a draft is waiting, choose With the drafts to hear it' : ''}. Learners in {rotation} get the basics only here.</p>}
      </section>

      {deck.length > 0 && <section className={a.briefBelow} aria-label="Slides and script">
        <nav className={a.slideList} aria-label="Slides in this briefing">
          <h2 className={a.h3}>Slides</h2>
          <ol>
            {deck.map((d, i) => (
              <li key={i}>
                <button type="button" className={a.slideItem} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>
                  <span className={a.slideNum}>{i + 1}</span>
                  <span className={a.slideItemText}>
                    <span className={a.strong}>{d.chapter ? 'Title slide' : d.title}</span>
                    <span className={a.hint}>{[d.doc ? 'Documentation' : null, d.scene ? 'Opens on a scene' : null, needIn(d) ? 'Needs a recording' : null].filter(Boolean).join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className={a.briefScript}>
          <div className={a.sectionHeadRow}>
            <div>
              <h2 className={a.h3}>What he says on slide {at + 1}{slide && !slide.chapter ? `: ${slide.title}` : ''}</h2>
              <p className={a.hint}>Follows the player. The sentence he’s on is marked; the points it lights are named under it.</p>
            </div>
            <div className={a.row}>
              <button type="button" className={a.secondary} disabled={!slide || !needIn(slide) || !!making} onClick={() => remake('slide')}>Remake audio for this slide</button>
              <button type="button" className={a.secondary} disabled={!deckNeeds || !!making} onClick={() => remake('all')}>For the whole briefing{deckNeeds ? ` (${deckNeeds})` : ''}</button>
            </div>
          </div>
          {making && <p className={a.hint} role="status">{making}</p>}
          {slide && <Script slide={slide} k={place.s === at ? place.k : -1} audioOf={(t) => audioOf(t, editOf(slide))} />}
          <p className={a.hint}>Recorded: his ElevenLabs recording plays. Needs a recording: until it’s remade, the browser’s voice reads it. In this prototype Remake audio only marks sentences as recorded.</p>
        </div>
      </section>}

      <section className={a.section} aria-labelledby="bd-h">
        <div className={a.sectionHead}>
          <h2 id="bd-h" className={a.h2}>Drafts: not live yet</h2>
          <p className={a.hint}>Live is what the doctor and professor have approved: learners get it today. Drafts are new slides Claude Code wrote from their notes (documentation slides, the animations, and rotation parts for the later briefings). They wait here until the doctor has checked the wording, then go live as a whole: the basics, or one rotation. Learners get them on their next visit.</p>
        </div>
        <ul className={a.uploadRows}>
          {groups.map((g) => {
            const mine = packs.filter((p) => isDraft(p) && groupOf(p) === g)
            const live = mine.filter((p) => p.on).length
            const names = [...new Set(mine.map((p) => p.parts[0].n))].sort((x, y) => x - y).map((k) => played.sections.find((s) => s.n === k)?.title ?? '')
            const st = live === 0 ? 'Not live' : live === mine.length ? 'Live' : 'Partly live'
            return (
              <li key={g} className={a.uploadRow}>
                <span className={a.whoText}>
                  <span className={a.strong}>{g === BASICS_GROUP ? 'The basics' : g}</span>
                  <span>{draftWhat(mine)}</span>
                  <span className={a.hint}>In {andList(names)}.</span>
                </span>
                <span className={[a.audioTag, live === mine.length ? a.audio_recorded : a.audio_needed].join(' ')}>{st}</span>
                {live < mine.length
                  ? <button type="button" className={a.primaryBtn} onClick={() => setGroup(g, true)}>{g === BASICS_GROUP ? 'Make the basics live' : `Make all of ${g} live`}</button>
                  : <button type="button" className={a.secondary} onClick={() => setGroup(g, false)}>Take it off</button>}
              </li>
            )
          })}
        </ul>
      </section>

      <section className={a.section}>
        <Packs packs={packs.filter((p) => !isDraft(p))} rotNames={rotNames} onShow={goTo} />
      </section>
    </div>
  )
}

const BASICS_GROUP = 'basics'
/** A draft's group: the basics, or its rotation. */
const groupOf = (p: BriefingPack) => p.parts[0]?.rotation ?? BASICS_GROUP
/** What a group of drafts brings, in words: "Documentation slides, animations and new slides". */
function draftWhat(ps: BriefingPack[]) {
  const xs = ps.flatMap((p) => p.parts)
  const sc = xs.some((x) => Object.keys(x.scenes ?? {}).length || x.documentation?.scene || (x.slides ?? []).some((s) => s.scene))
  const l = andList([
    xs.some((x) => x.slides?.length) ? 'new slides' : null,
    xs.some((x) => x.documentation) ? 'documentation slides' : null,
    sc ? 'animations' : null,
  ])
  return l.charAt(0).toUpperCase() + l.slice(1) + '.'
}

/* ---------- What he says ---------- */

function Script({ slide, k, audioOf }: { slide: DeckSlide; k: number; audioOf: (text: string) => AudioState }) {
  const points = pointsOf(slide.blocks)
  if (slide.chapter) return <ol className={a.lineList}>{slide.lines.map((l, i) => <ScriptLine key={i} i={i} l={l} on={i === k} st={audioOf(l.text)} lit={null} />)}</ol>
  return (
    <ol className={a.lineList}>
      {slide.lines.map((l, i) => {
        const lit = l.hl === 'all' ? 'Runs through every point' : l.hl.length ? `Lights ${l.hl.map((x) => `“${plain(points[x] ?? `point ${x + 1}`)}”`).join(', ')}` : null
        return <ScriptLine key={i} i={i} l={l} on={i === k} st={audioOf(l.text)} lit={lit} />
      })}
    </ol>
  )
}
function ScriptLine({ i, l, on, st, lit }: { i: number; l: Line; on: boolean; st: AudioState; lit: string | null }) {
  return (
    <li className={a.lineCard} aria-current={on ? 'true' : undefined}>
      <div className={a.lineTop}>
        <span className={a.slideNum}>{i + 1}</span>
        <span className={[a.audioTag, a['audio_' + st]].join(' ')}>{AUDIO_LABEL[st]}</span>
        {on && <span className={a.lineNow}>Now</span>}
      </div>
      <p>{inline(l.text)}</p>
      {lit && <p className={a.hint}>{lit}</p>}
    </li>
  )
}
/** A point's words without its **bold** and *italic* marks, for quoting it. */
const plain = (t: string) => t.replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g, '$1$2').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')

/* ---------- The player, in its frame ---------- */

function BriefingFrameView({ f, rotation, part, deckLen, jump, onPlace }: {
  f: ReturnType<typeof applyBriefingEdits>['sections'][number]; rotation: string | null; part: ReturnType<typeof applyBriefingEdits>['rotations'][number]['parts'][number] | null
  deckLen: number; jump: { i: number; n: number } | null; onPlace: (p: { s: number; k: number; playing: boolean; ended: boolean }) => void
}) {
  const [device, setDevice] = useState<Device>('desktop')
  const frame = useRef<HTMLIFrameElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [scale, setScale] = useState(1)
  const sent = useRef(0)
  const last = useRef<{ key: string; s: number }>({ key: '', s: 0 })
  const send = (m: ToFrame) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
  // Size: the frame is a real screen, scaled to the page's width.
  useEffect(() => {
    const fit = () => { if (box.current) setScale(Math.min(1, box.current.clientWidth / SCREEN[device].w)) }
    fit()
    const ro = new ResizeObserver(fit)
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [device])
  // Messages from the player.
  useEffect(() => {
    const on = (e: MessageEvent<FromFrame>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || !e.data || typeof e.data !== 'object') return
      if (e.data.type === 'oc-brief-ready') setReady(true)
      if (e.data.type === 'oc-brief-place') { last.current.s = e.data.s; onPlace({ s: e.data.s, k: e.data.k, playing: e.data.playing, ended: e.data.ended }) }
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [onPlace])
  // Send the briefing whenever it changes (it starts paused). Same briefing and rotation: stay on the same slide.
  const content = JSON.stringify({ f, rotation, part })
  useEffect(() => {
    if (!ready) return
    const key = `${f.n}|${rotation ?? ''}`
    const startAt = key === last.current.key ? Math.min(last.current.s, deckLen - 1) : 0
    last.current = { key, s: startAt }
    send({ type: 'oc-brief-load', load: { f, rotation, part, start: startAt }, n: ++sent.current })
  }, [ready, content]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready && jump) send({ type: 'oc-brief-goto', i: jump.i, n: jump.n }) }, [jump?.n]) // eslint-disable-line react-hooks/exhaustive-deps
  // A new device, or anything new to play, reloads the frame (Samyak, 3 Dec: changing the dropdown didn't change the
  // viewer until he switched to Tablet and back; a fresh frame always shows what's picked). Slide jumps stay messages.
  const loadKey = `${device}|${hashOf(content)}`
  useEffect(() => { setReady(false) }, [loadKey])
  const scr = SCREEN[device]
  return (
    <div className={a.briefPlayer}>
      <div className={a.briefPlayerBar}>
        <Segmented<Device> small label="Screen" value={device} onChange={setDevice} options={(['desktop', 'tablet', 'phone'] as const).map((d) => ({ id: d, label: SCREEN[d].label }))} />
        <span className={a.hint}>{scr.label}: {scr.w} × {scr.h}{scale < 1 ? `, shown at ${Math.round(scale * 100)}%` : ''}. Press play in the player to hear him.</span>
      </div>
      <div ref={box} className={a.briefFrameBox} style={{ height: scr.h * scale }}>
        <iframe key={loadKey} ref={frame} title="The briefing, as learners see it" src={`${window.location.pathname}${window.location.search}${FRAME_HASH}`}
          className={a.briefFrame} style={{ width: scr.w, height: scr.h, transform: scale < 1 ? `scale(${scale})` : undefined }} allow="autoplay" />
      </div>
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
      setMsg({ ok: true, title: `${added.map((p) => p.name).join(', ')}: live for learners now.`, lines: [...added.flatMap((p) => p.parts.map(describe(content.patients))), ...notes] })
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
    <section className={a.briefUpload} aria-labelledby="bu-h">
      <div className={[a.packDrop, over ? a.packDropOver : ''].join(' ')} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <div className={a.sectionHead}>
          <h2 id="bu-h" className={a.h3}>Change a briefing: upload a pack</h2>
          <p className={a.hint}>Make the change in Claude Code, then upload the pack here: its .json file, with any CSS, pictures or clips it names. Drop them on this box together, or choose them. It’s checked first, then live for learners at once, and the player below shows it.</p>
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

/** A short fingerprint of what the frame plays, for its key. */
const hashOf = (t: string) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36) }
const andList = (xs: (string | null)[]) => { const l = xs.filter((x): x is string => !!x); return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` }
/** "Briefing 1, Endocrinology part: 3 slides and CSS, only Jane Doe" */
const describe = (patients: Record<string, { name: string }>) => (x: BriefingPack['parts'][number]) =>
  `Briefing ${x.n}, ${x.rotation ? `${x.rotation} part` : 'the basics'}: ${andList([x.slides ? `${x.slides.length} ${x.slides.length === 1 ? 'slide' : 'slides'}` : null, x.documentation ? 'a documentation slide' : null, x.scenes ? `${Object.keys(x.scenes).length} ${Object.keys(x.scenes).length === 1 ? 'scene' : 'scenes'}` : null, x.css ? 'CSS' : null])}${x.patient ? `, only ${patients[x.patient]?.name ?? x.patient}` : ''}`

/* ---------- The packs ---------- */

function Packs({ packs, rotNames, onShow }: {
  packs: BriefingPack[]; rotNames: string[]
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
  }
  async function download(p: BriefingPack) {
    // The pack as it was uploaded, with its CSS written in (pictures stay as data URLs).
    const sl = ({ title, blocks, lines, motion, css, phone, tablet, image, scene }: Slide) => ({ title, blocks, lines, ...(motion ? { motion } : {}), ...(css ? { css } : {}), ...(phone ? { phone } : {}), ...(tablet ? { tablet } : {}), ...(image ? { media: image } : {}), ...(scene ? { scene } : {}) })
    const out = { name: p.name, parts: p.parts.map((x) => ({ briefing: x.n, part: x.rotation ?? 'basics', ...(x.patient ? { patient: x.patient } : {}), ...(x.css ? { css: x.css } : {}), ...(x.phone ? { phone: x.phone } : {}), ...(x.tablet ? { tablet: x.tablet } : {}), ...(x.slides ? { slides: x.slides.map(sl) } : {}), ...(x.documentation ? { documentation: sl(x.documentation) } : {}), ...(x.after ? { after: x.after.map((l) => l.text) } : {}), ...(x.alone ? { alone: x.alone.map((l) => l.text) } : {}), ...(x.scenes ? { scenes: x.scenes } : {}) })) }
    const r = await saveFile(`${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'briefing-pack'}.json`, JSON.stringify(out, null, 2) + '\n')
    setErr(r === 'saved' || r === 'declined' ? null : r)
  }
  if (!packs.length) return <p className={a.hint}>No uploaded packs yet.</p>
  return (
    <section className={a.packList} aria-labelledby="pk-h">
      <h3 id="pk-h" className={a.h3}>Uploaded packs</h3>
      <p className={a.hint}>Newest last. Where two packs change the same part, the later one wins.</p>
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
            <label className={a.switchRow}><input type="checkbox" role="switch" checked={p.on} onChange={(e) => put(p.id, (q) => ({ ...q, on: e.target.checked }), `Briefing pack ${e.target.checked ? 'live' : 'not live'}: ${p.name}`)} /><span>{p.on ? 'Live' : 'Not live'}</span></label>
            <button type="button" className={a.linkBtn} onClick={() => void download(p)}>Download</button>
            <button type="button" className={a.linkBtn} onClick={() => put(p.id, () => null, `Briefing pack removed: ${p.name}`)}>Remove</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

