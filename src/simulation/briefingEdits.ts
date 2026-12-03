// Briefing changes from the Admin. 3 Dec (Samyak): "if we want to make any changes to what the script for the professor
// would say… a button that says remake the audio… update the css or update the slide animations… upload a series of
// animations or slide decks… for that case, for that rotation".
// 3 Dec, later (Samyak): "if I want to make a change to the slides, the CSS slides, I would not use this. If there is a
// way that I can just upload the code and it does it automatically, that would be perfect. I will work with you in
// Claude Code, make the animation I want, and then upload whatever is needed". So slides change only by upload: a
// **briefing pack** (one JSON file, plus any CSS and media files it names, chosen together) says which briefing, which
// part and which patients it's for, and goes live as soon as it's uploaded. No slide editing in the Admin. The format is
// in docs/current/41_Briefing_Packs.md; `readPack` below is its checker.
//
// Admin → Briefings stores the packs in the Admin's saved content; foundations.ts lays them over the doctor's words
// from foundations.json when the simulation loads, so learners see them on their next visit.
// Prototype only: browser storage, no server, and Remake audio only marks the lines (11_Backend_Handoff.md, "Briefing
// audio"). In production packs go to the content API and media to a file store; Remake audio asks the server to record
// the new lines with ElevenLabs. The API key never reaches the browser.
import type { FBlock, Line, Slide } from './foundations'

/** How a slide comes in. 'slide' is today's. A pack slide may name one; its own CSS can do anything else. */
export type Motion = 'slide' | 'fade' | 'rise' | 'zoom' | 'none'
export const MOTIONS: Motion[] = ['slide', 'fade', 'rise', 'zoom', 'none']

/** A picture or clip on a slide (a data URL in the prototype; a file in the media store in production). */
export type SlideMedia = { src: string; alt: string; kind: 'image' | 'video' }

/* Scenes (Samyak, 3 Dec: "We made stage show design for the basics of history taking… its not overboard and not too
   subtle. use that as the template"). A slide can open on a short Stage Show scene (lectureScenes.tsx) that plays while
   the professor says its first sentences; the slide's points take over when both have ended. `builtin` names one of the
   eight History taking scenes (30 Nov); the others are drawn from the slide's own words, which the pack gives:
   - steps: a checklist that ticks off, item by item (a label, and a short line under it);
   - chart: the patient chart, each field written in (label: the field, text: what goes in it);
   - columns: two to four cards side by side, each lighting in turn;
   - alert: an urgent banner (head) with what to act on dropping in as chips;
   - focus: one idea, its label and then its line, word by word.
   `lines`: how many of the slide's first sentences he says over it (default 1). */
export type SceneKind = 'builtin' | 'steps' | 'chart' | 'columns' | 'alert' | 'focus'
export const SCENE_KINDS: SceneKind[] = ['builtin', 'steps', 'chart', 'columns', 'alert', 'focus']
export const BUILTIN_SCENES = ['why-history', 'symptom-to-diagnosis', 'chief-complaint', 'old-carts', 'causes-apart', 'background', 'review-of-systems', 'putting-together'] as const
export type SceneItem = { label: string; text?: string }
export type SceneSpec = { kind: SceneKind; name?: string; head?: string; items?: SceneItem[]; lines?: number }
const SCENE_MAX: Record<Exclude<SceneKind, 'builtin'>, [number, number]> = { steps: [1, 6], chart: [1, 4], columns: [2, 4], alert: [1, 5], focus: [1, 1] }
/** A scene from a pack, checked: the scene, or what's wrong with it. */
export function readScene(v: unknown, at: string): SceneSpec | { error: string } {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { error: `${at}: "scene" should be an object: { "kind": …, "items": […] }.` }
  const s = v as Record<string, unknown>
  const kind = String(s.kind) as SceneKind
  if (!SCENE_KINDS.includes(kind)) return { error: `${at}: the scene's "kind" should be one of ${SCENE_KINDS.join(', ')}.` }
  const lines = s.lines == null ? undefined : Number(s.lines)
  if (lines !== undefined && (!Number.isInteger(lines) || lines < 1 || lines > 4)) return { error: `${at}: the scene's "lines" should be 1 to 4.` }
  if (kind === 'builtin') {
    if (!(BUILTIN_SCENES as readonly string[]).includes(String(s.name))) return { error: `${at}: a builtin scene's "name" should be one of ${BUILTIN_SCENES.join(', ')}.` }
    return { kind, name: String(s.name), ...(lines ? { lines } : {}) }
  }
  const items = Array.isArray(s.items) ? (s.items as unknown[]).flatMap((x): SceneItem[] => {
    if (typeof x === 'string' && x.trim()) return [{ label: x.trim() }]
    if (x && typeof x === 'object' && typeof (x as SceneItem).label === 'string' && (x as SceneItem).label.trim()) {
      const it = x as SceneItem
      return [{ label: it.label.trim(), ...(typeof it.text === 'string' && it.text.trim() ? { text: it.text.trim() } : {}) }]
    }
    return []
  }) : []
  const [lo, hi] = SCENE_MAX[kind]
  if (items.length < lo || items.length > hi) return { error: `${at}: a ${kind} scene takes ${lo === hi ? lo : `${lo} to ${hi}`} ${hi === 1 ? 'item' : 'items'} (it has ${items.length}).` }
  if ((kind === 'chart' || kind === 'focus') && items.some((x) => !x.text)) return { error: `${at}: every item of a ${kind} scene needs "text" (what's written in).` }
  const head = typeof s.head === 'string' && s.head.trim() ? s.head.trim() : undefined
  return { kind, items, ...(head ? { head } : {}), ...(lines ? { lines } : {}) }
}

/** Per-slide changes kept from before packs (3 Dec), plus Remake audio's record. Anything left out keeps the slide's. */
export interface SlideEdit {
  title?: string
  blocks?: FBlock[]
  lines?: Line[]
  motion?: Motion
  css?: string
  image?: SlideMedia | null
  /** Remake audio: the script lines that have new recordings, exactly as they were when it ran. */
  audio?: { at: string; by: string; lines: string[] }
}

/** One part a pack changes: a briefing (1–9; 9 is Treatment, 3 Dec), whose part (null: the basics; else the rotation's name), which patients. */
export interface PackPart {
  n: number
  rotation: string | null
  /** A patient id: only that patient's visits get it. */
  patient: string | null
  /** Replace the part's slides with these. Left out: keep the slides, change only the CSS. */
  slides?: Slide[]
  /** CSS for every slide of the part (`:scope` is each slide; keyframes work). */
  css?: string
  /** CSS for every slide of the part on phones and on tablets only (DEVICES). */
  phone?: string
  tablet?: string
  /** 3 Dec: the part's documentation slide (what to write for this step), shown after its other slides. */
  documentation?: Slide
  /** A rotation's part: how he opens it after the basics, and on its own in a later rotation. */
  after?: Line[]
  alone?: Line[]
  /** 3 Dec: scenes for slides already there, by slide title (a pack can add scenes without restating the slides). */
  scenes?: Record<string, SceneSpec>
}

/** An uploaded briefing pack. */
export interface BriefingPack {
  id: string
  name: string
  /** The files uploaded for it. */
  files: string[]
  parts: PackPart[]
  at: string
  by: string
  /** Off: kept, but what was there before shows. */
  on: boolean
}

/** Before packs (3 Dec): a deck or a motion file for one part. Read as a one-part pack. */
interface OldUpload { id: string; name: string; kind: 'deck' | 'motion'; n: number; scope: { rotation: string | null; patient?: string | null }; slides?: Slide[]; css?: string; at: string; by: string; on: boolean }

export interface BriefingEdits {
  /** By slideKey. Today only Remake audio writes here. */
  slides?: Record<string, SlideEdit>
  packs?: BriefingPack[]
  /** Saved before packs; read as packs (`packsOf`). */
  uploads?: OldUpload[]
  /** Claude Code's draft packs (Admin → Briefings lists them, Off, until they're removed; 3 Dec): the ones removed. */
  removedDrafts?: string[]
}

/** Every pack, the old uploads included, in upload order (a later pack wins). */
export const packsOf = (e: BriefingEdits | null | undefined): BriefingPack[] => [
  ...(e?.uploads ?? []).map((u) => ({ id: u.id, name: u.name, files: [u.name], at: u.at, by: u.by, on: u.on, parts: [{ n: u.n, rotation: u.scope.rotation, patient: u.scope.patient ?? null, slides: u.kind === 'deck' ? u.slides : undefined, css: u.kind === 'motion' ? u.css : undefined }] })),
  ...(e?.packs ?? []),
]

/** A slide of a briefing: its number, whose part (null: the basics; else the rotation's name), and its place. */
export const slideKey = (n: number, rotation: string | null, i: number) => `${n}|${rotation ?? 'basics'}|${i}`

/** The patient this visit is for (`#visit-<id>/…`), for packs made for one patient. */
export function visitPatient(): string | null {
  try {
    const m = /^#visit-([^/]+)/.exec(window.location.hash) ?? /^#visit-([^/]+)/.exec(sessionStorage.getItem('sim-of') ?? '')
    return m ? m[1] : null
  } catch { return null }
}

/** `:scope` becomes this slide's selector. */
export const scopeCss = (css: string, key: string) => css.replace(/:scope/g, `.oc-lec-slide-in[data-key="${key.replace(/"/g, '')}"]`)

/* Phones and tablets (Samyak, 3 Dec: "whenever we make a slide or update a slide, that the data also includes
   information for the phone and tablet… whatever we make or upload has responsiveness for phone as well, phone and
   tablet"). A pack's slide or part can carry `phone` and `tablet` CSS next to `css`; they apply by screen width, the
   same widths as the rest of OnCall (640: the simulation's phone layout; 1024: an iPad held either way). The checker
   refuses CSS that can't fit a phone or tablet without them (`readPack`, `tooWide`). */
export type Device = 'desktop' | 'tablet' | 'phone'
export const DEVICES = {
  phone: { media: '(max-width: 640px)', width: 390, label: 'Phone' },
  tablet: { media: '(min-width: 641px) and (max-width: 1024px)', width: 820, label: 'Tablet' },
  desktop: { media: '', width: 1280, label: 'Desktop' },
} as const
/** A slide's CSS for the learner: its own, then its phone and tablet CSS inside their media queries. With a device
 *  (the Admin's preview, which can't change the screen's width), that device's CSS is added as it is. */
export function slideCss(s: { css?: string; phone?: string; tablet?: string }, device?: Device): string {
  if (device) return [s.css, device === 'desktop' ? '' : s[device]].filter(Boolean).join('\n')
  return [s.css, s.tablet && `@media ${DEVICES.tablet.media} {\n${s.tablet}\n}`, s.phone && `@media ${DEVICES.phone.media} {\n${s.phone}\n}`].filter(Boolean).join('\n')
}
/** The widest fixed size a slide's CSS can set and still fit, by device (the slide's inside at 390 and 820 wide). */
const FIT = { phone: 320, tablet: 640 }
/** The first fixed size in CSS that's wider than `max` px ("width: 720px"), or null. */
export function tooWide(css: string | undefined, max: number): string | null {
  if (!css) return null
  const re = /(?:^|[;{\s])((?:min-)?width|flex-basis|left|right|margin(?:-left|-right)?|grid-template-columns|translate(?:X)?)\s*[:(]\s*([^;}]*)/gi
  for (let m; (m = re.exec(css));) {
    const big = (m[2].match(/-?\d+(?:\.\d+)?px/g) ?? []).map((v) => Math.abs(parseFloat(v))).find((v) => v > max)
    if (big) return `${m[1]}: ${big}px`
  }
  return null
}

/* ---------- Reading a pack ---------- */

/** The files chosen with the pack: CSS as text, pictures and clips as data URLs, by file name. */
export type PackFiles = { css: Record<string, string>; media: Record<string, { src: string; kind: 'image' | 'video' }> }
/** What the Admin knows, to check names against. */
export type PackContext = { rotations: string[]; patients: { id: string; name: string }[] }
export type PackResult = { name: string; parts: PackPart[]; notes: string[] } | { error: string }

const BLOCK_TYPES = new Set(['h', 'p', 'ul', 'ol', 'table', 'flow', 'formula', 'quote', 'img', 'example', 'avoid', 'remember'])
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

/** A pack file, checked. Returns its parts, or one sentence saying what's wrong (the whole pack is refused). */
export function readPack(text: string, fileName: string, files: PackFiles, ctx: PackContext): PackResult {
  let raw: unknown
  try { raw = JSON.parse(text) } catch { return { error: `${fileName} isn’t valid JSON.` } }
  if (!isObj(raw)) return { error: `${fileName} should be one JSON object: { "briefing": …, "slides": […] } or { "parts": […] }.` }
  const notes: string[] = []
  const list = Array.isArray(raw.parts) ? raw.parts : [raw]
  if (!list.length) return { error: `${fileName} has an empty "parts" list.` }
  const parts: PackPart[] = []
  /** Refuse CSS a phone or tablet can't fit unless that device has CSS of its own; note CSS with neither. */
  const fits = (where: string, css?: string, phone?: string, tablet?: string): { error: string } | null => {
    if (!css) return null
    const p = !phone && tooWide(css, FIT.phone)
    if (p) return { error: `${where}: the CSS sets ${p}, wider than a phone’s slide (about ${FIT.phone}px). Add "phone" CSS that fits it.` }
    const t = !tablet && tooWide(css, FIT.tablet)
    if (t) return { error: `${where}: the CSS sets ${t}, wider than a tablet’s slide (about ${FIT.tablet}px). Add "tablet" CSS that fits it.` }
    const bad = tooWide(phone, FIT.phone)
    if (bad) return { error: `${where}: the "phone" CSS still sets ${bad}, wider than a phone’s slide (about ${FIT.phone}px).` }
    if (!phone && !tablet) notes.push(`${where}: CSS with no "phone" or "tablet" CSS. Fine if it needs none: look at it as Phone and Tablet below.`)
    return null
  }
  const cssOf = (v: unknown, where: string): string | { error: string } | undefined => {
    if (v == null) return undefined
    if (typeof v !== 'string') return { error: `${where}: "css" should be CSS text or a .css file’s name.` }
    if (/\.css$/i.test(v.trim())) {
      const css = files.css[v.trim()]
      return css ?? { error: `${where} names ${v.trim()}: choose that file together with the pack.` }
    }
    return v
  }
  for (const [pi, x] of list.entries()) {
    const where = list.length > 1 ? `Part ${pi + 1}` : fileName
    if (!isObj(x)) return { error: `${where} isn’t an object.` }
    const n = /^treatment$/i.test(String(x.briefing ?? '').trim()) ? 9 : Number(x.briefing)
    if (!Number.isInteger(n) || n < 1 || n > 9) return { error: `${where}: "briefing" should be a number from 1 to 9 (9 is Treatment), or "treatment".` }
    const partName = typeof x.part === 'string' ? x.part.trim() : 'basics'
    let rotation: string | null = null
    if (!/^(the )?basics$/i.test(partName)) {
      rotation = ctx.rotations.find((r) => r.toLowerCase() === partName.toLowerCase()) ?? null
      if (!rotation) return { error: `${where}: "part" is “${partName}”. Use "basics" or a rotation’s name: ${ctx.rotations.join(', ')}.` }
    }
    let patient: string | null = null
    if (x.patient != null && x.patient !== '') {
      const want = String(x.patient).trim().toLowerCase()
      const p = ctx.patients.find((q) => q.id.toLowerCase() === want || q.name.toLowerCase() === want)
      if (!p) return { error: `${where}: no patient “${String(x.patient)}”. Use the patient’s id or full name, or leave "patient" out for every patient.` }
      patient = p.id
    }
    const css = cssOf(x.css, where)
    if (isObj(css)) return css
    const phone = cssOf(x.phone, `${where} ("phone")`)
    if (isObj(phone)) return phone
    const tablet = cssOf(x.tablet, `${where} ("tablet")`)
    if (isObj(tablet)) return tablet
    const fit = fits(where, css, phone, tablet)
    if (fit) return fit
    const readSlide = (s0: unknown, at: string): Slide | { error: string } => {
      if (!isObj(s0)) return { error: `${at} isn’t an object.` }
      const s = s0 as Record<string, unknown>
      if (typeof s.title !== 'string' || !s.title.trim()) return { error: `${at} has no "title".` }
      const lines: Line[] = Array.isArray(s.lines)
        ? (s.lines as unknown[]).filter((l): l is { text: string; hl?: unknown } => isObj(l) && typeof l.text === 'string').map((l) => ({ text: l.text, hl: l.hl === 'all' ? 'all' : Array.isArray(l.hl) ? (l.hl as unknown[]).filter((h): h is number => typeof h === 'number') : [] }))
        : Array.isArray(s.script) ? (s.script as unknown[]).filter((t): t is string => typeof t === 'string').map((text) => ({ text, hl: [] as number[] })) : []
      if (!lines.length) return { error: `${at} (“${s.title}”) has nothing for the professor to say: add "lines" or "script".` }
      const blocks = Array.isArray(s.blocks) ? s.blocks as FBlock[] : []
      const bad = blocks.findIndex((b) => !isObj(b) || !BLOCK_TYPES.has(String((b as { t?: unknown }).t)))
      if (bad >= 0) return { error: `${at}: block ${bad + 1} has an unknown "t". Use one of ${[...BLOCK_TYPES].join(', ')}.` }
      const slideCss = cssOf(s.css, at)
      if (isObj(slideCss)) return slideCss
      const sPhone = cssOf(s.phone, `${at} ("phone")`)
      if (isObj(sPhone)) return sPhone
      const sTablet = cssOf(s.tablet, `${at} ("tablet")`)
      if (isObj(sTablet)) return sTablet
      const fit = fits(at, slideCss, sPhone, sTablet)
      if (fit) return fit
      const motion = typeof s.motion === 'string' ? s.motion as Motion : undefined
      if (motion && !MOTIONS.includes(motion)) return { error: `${at}: "motion" should be one of ${MOTIONS.join(', ')}.` }
      let image: SlideMedia | undefined
      const m = s.media ?? s.image
      if (m != null) {
        if (!isObj(m) || typeof m.src !== 'string') return { error: `${at}: "media" should be { "src": "file name", "alt": "what it shows" }.` }
        const src = m.src.trim()
        const file = files.media[src]
        if (file) image = { src: file.src, kind: file.kind, alt: String(m.alt ?? '') }
        else if (/^(https:|data:)/.test(src)) image = { src, kind: /\.(mp4|webm)(\?|$)|^data:video/i.test(src) ? 'video' : 'image', alt: String(m.alt ?? '') }
        else return { error: `${at} shows ${src}: choose that file together with the pack.` }
        if (!image.alt) notes.push(`${at}: the picture has no "alt" (what it shows, for screen readers).`)
      }
      let scene: SceneSpec | undefined
      if (s.scene != null) {
        const sc = readScene(s.scene, at)
        if ('error' in sc) return sc
        scene = sc
      }
      lines.forEach((l) => { if (l.hl !== 'all' && l.hl.some((h) => h >= pointsCount(blocks))) notes.push(`${at}: a sentence lights a point the slide doesn’t have.`) })
      return { title: s.title.trim(), blocks, lines, say: lines.map((l) => l.text).join(' '), ...(motion ? { motion } : {}), ...(slideCss ? { css: slideCss } : {}), ...(sPhone ? { phone: sPhone } : {}), ...(sTablet ? { tablet: sTablet } : {}), ...(image ? { image } : {}), ...(scene ? { scene } : {}) }
    }
    let slides: Slide[] | undefined
    if (x.slides != null) {
      if (!Array.isArray(x.slides) || !x.slides.length) return { error: `${where}: "slides" should be a list with at least one slide.` }
      slides = []
      for (const [i, s0] of x.slides.entries()) {
        const r = readSlide(s0, `${where}, slide ${i + 1}`)
        if ('error' in r) return r
        slides.push(r)
      }
    }
    let documentation: Slide | undefined
    if (x.documentation != null) {
      const r = readSlide(x.documentation, `${where}, documentation slide`)
      if ('error' in r) return r
      documentation = r
    }
    const linesOf = (v: unknown): Line[] | undefined => Array.isArray(v)
      ? (v as unknown[]).flatMap((l): Line[] => typeof l === 'string' ? [{ text: l, hl: [] }] : isObj(l) && typeof l.text === 'string' ? [{ text: l.text, hl: [] }] : [])
      : undefined
    const after = rotation ? linesOf(x.after) : undefined
    const alone = rotation ? linesOf(x.alone) : undefined
    let scenes: Record<string, SceneSpec> | undefined
    if (x.scenes != null) {
      if (!isObj(x.scenes)) return { error: `${where}: "scenes" should be an object, by slide title: { "Slide title": { "kind": … } }.` }
      scenes = {}
      for (const [title, v] of Object.entries(x.scenes)) {
        const sc = readScene(v, `${where}, the scene for “${title}”`)
        if ('error' in sc) return sc
        scenes[title.trim()] = sc
      }
    }
    if (!slides && !css && !phone && !tablet && !documentation && !after?.length && !alone?.length && !scenes) return { error: `${where} changes nothing: give it "slides", "documentation", "scenes", "css" or more.` }
    parts.push({ n, rotation, patient, ...(slides ? { slides } : {}), ...(css ? { css } : {}), ...(phone ? { phone } : {}), ...(tablet ? { tablet } : {}), ...(documentation ? { documentation } : {}), ...(after?.length ? { after } : {}), ...(alone?.length ? { alone } : {}), ...(scenes ? { scenes } : {}) })
  }
  for (const f of Object.keys(files.css)) if (!text.includes(f)) notes.push(`${f} was chosen but the pack doesn’t name it, so it isn’t used.`)
  for (const f of Object.keys(files.media)) if (!text.includes(f)) notes.push(`${f} was chosen but the pack doesn’t name it, so it isn’t used.`)
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : fileName.replace(/\.json$/i, '')
  return { name, parts, notes }
}
/** How many points a slide has (the same count pointsOf gives; kept here so this file needs no value import). */
function pointsCount(blocks: FBlock[]): number {
  return blocks.reduce((c, b) => c + (b.t === 'ul' || b.t === 'ol' ? b.items.length : b.t === 'table' ? b.rows.length : b.t === 'flow' ? b.steps.length : b.t === 'p' || b.t === 'quote' || b.t === 'formula' ? 1 : 0), 0)
}

/** The example pack Admin → Briefings offers to download (the same as in doc 41). */
export const EXAMPLE_PACK = {
  name: 'Example: briefing 1, Endocrinology part',
  parts: [
    {
      briefing: 1,
      part: 'Endocrinology',
      css: 'example-motion.css',
      slides: [
        {
          title: 'Slide title',
          blocks: [{ t: 'ul', items: ['First point', 'Second point', 'Third point'] }],
          lines: [
            { text: 'What the professor says while the first point lights.', hl: [0] },
            { text: 'Then the second.', hl: [1] },
            { text: 'And the third.', hl: [2] },
          ],
          motion: 'rise',
        },
      ],
      tablet: ':scope li { animation-duration: 360ms; }',
      phone: ':scope li { animation-delay: 0ms; }',
    },
  ],
}
export const EXAMPLE_CSS = `/* :scope is each slide of the part. Keyframes you name here work in it. */
:scope li { animation: pack-pop 420ms cubic-bezier(0.16, 1, 0.3, 1) both; }
:scope li:nth-child(2) { animation-delay: 120ms; }
:scope li:nth-child(3) { animation-delay: 240ms; }
@keyframes pack-pop { from { opacity: 0; transform: translateY(8px); } }
@media (prefers-reduced-motion: reduce) { :scope li { animation: none; } }
`
