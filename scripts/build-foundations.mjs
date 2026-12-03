// Foundations content → src/simulation/foundations.json. Two sources, both Markdown, so the doctor can review them:
//   docs/current/30_Foundations_Content_Student.md  the full text of the 8 sections (doctor-approved wording)
//   docs/current/32_Foundations_Lecture_Scripts.md  each section's briefing, the basics: slides, and what the professor says on each
//   docs/current/33_Rotation_Briefings.md            each briefing's part for a rotation (Endocrinology so far)
// The script only changes their shape, never their words. Doc 30's notes for Claude Code (the italic "moved here" lines)
// are left out; its third-party photos become placeholders that keep their description and source.
// Run: npm run foundations:build   (after either doc changes)
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const TEXT = 'docs/current/30_Foundations_Content_Student.md'
const DECK = 'docs/current/32_Foundations_Lecture_Scripts.md' // + 32_Foundations_Lecture_Highlights.json: what he points at
const read = (p) => readFileSync(join(root, p), 'utf8').replace(/\r\n/g, '\n').split('\n')

/** The lines both docs share: tables, lists, steps in order, a formula, a take-home line, a sentence. */
function blockLine(out, line) {
  let m
  const last = out[out.length - 1]
  if ((m = /^\$\$(.+)\$\$$/.exec(line))) {
    out.push({ t: 'formula', text: m[1].replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\times/g, '×').replace(/\s+/g, ' ').trim() }); return
  }
  if (line.startsWith('|')) {
    const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
    if (cells.every((c) => /^-+$/.test(c))) return
    if (last?.t === 'table') last.rows.push(cells); else out.push({ t: 'table', head: cells, rows: [] })
    return
  }
  if ((m = /^- (.+)$/.exec(line))) { if (last?.t === 'ul') last.items.push(m[1]); else out.push({ t: 'ul', items: [m[1]] }); return }
  if ((m = /^\d+\. (.+)$/.exec(line))) { if (last?.t === 'ol') last.items.push(m[1]); else out.push({ t: 'ol', items: [m[1]] }); return }
  if ((m = /^> (.+)$/.exec(line))) { out.push({ t: 'quote', text: m[1] }); return }
  // A chain of short steps with no full stop ("Observations → Pattern recognition → Diagnostic hypothesis").
  if (line.includes(' → ') && !/[.:]$/.test(line)) { out.push({ t: 'flow', steps: line.split(' → ') }); return }
  out.push({ t: 'p', text: line })
}

/* ---------- Doc 30: the full text ---------- */
const sections = []
{
  let sec = null
  let box = null // an Example, Avoid or Remember box the following blocks go into
  let skipImgs = false
  const out = () => (box ? box.blocks : sec.blocks)
  for (const raw of read(TEXT)) {
    const line = raw.trim()
    const head2 = /^## (\d)\. (.+)$/.exec(line)
    if (head2) { sec = { n: Number(head2[1]), title: head2[2], supports: '', core: '', blocks: [], lecture: [] }; sections.push(sec); box = null; continue }
    if (/^## /.test(line)) { sec = null; continue } // "What was removed", "Still missing": not for learners
    if (!sec || !line || line === '---') { if (!line) skipImgs = false; continue }
    let m
    if ((m = /^\*\*Supports:\*\* (.+)$/.exec(line))) { sec.supports = m[1]; continue }
    if ((m = /^\*\*Core idea:\*\* (.+)$/.exec(line))) { sec.core = m[1]; continue }
    if ((m = /^### (.+)$/.exec(line))) {
      const t = m[1]
      if (t === 'Avoid' || t === 'Remember') { box = { t: t.toLowerCase(), blocks: [] }; sec.blocks.push(box) }
      else if (/^Example/.test(t)) { box = { t: 'example', title: t.replace(/^Example:\s*/, ''), blocks: [] }; sec.blocks.push(box) }
      else { box = null; sec.blocks.push({ t: 'h', text: t }) }
      continue
    }
    if ((m = /^_Placeholder\. Source: (.+)_$/.exec(line))) { const b = out()[out().length - 1]; if (b?.t === 'img') b.source = m[1]; continue }
    if (/^_.+_$/.test(line)) continue // an editor's note ("Moved here from…")
    if ((m = /^Placeholder image group \((\d+) photos\): (.+?)\. Sources: (.+)\.$/.exec(line))) {
      out().push({ t: 'img', alt: m[2], source: m[3], count: Number(m[1]) }); skipImgs = true; continue
    }
    if ((m = /^!\[(?:Placeholder image: )?(.*?)\]\(.*\)$/.exec(line))) { if (!skipImgs) out().push({ t: 'img', alt: m[1] }); continue }
    blockLine(out(), line)
  }
}

/* ---------- Doc 32: each section's lecture ---------- */
{
  let sec = null
  let slide = null
  let saying = false
  for (const raw of read(DECK)) {
    const line = raw.trim()
    const head2 = /^## (\d)\. (.+)$/.exec(line)
    if (head2) {
      sec = sections.find((s) => s.n === Number(head2[1])) ?? null
      if (!sec) throw new Error(`Doc 32 has a lecture ${head2[1]} that doc 30 doesn't`)
      slide = null; continue
    }
    if (/^## /.test(line)) { sec = null; slide = null; continue }
    if (!sec) continue
    const head3 = /^### (.+)$/.exec(line)
    if (head3) { slide = { title: head3[1], blocks: [], say: '' }; sec.lecture.push(slide); saying = false; continue }
    if (!slide || !line) continue
    const say = /^Say: (.+)$/.exec(line)
    if (say) { slide.say = say[1]; saying = true; continue }
    if (saying) { slide.say += ' ' + line; continue }
    blockLine(slide.blocks, line)
  }
}

/* ---------- What he's pointing at ----------
   Each slide's points, in order: a list item, a table row, a step in a flow, a sentence block, a formula, a take-home
   line. For each sentence he says, the point it talks about is lit on the slide (lecture.tsx). Found by the words they
   share (rare words count more); a sentence that shares nothing keeps the point before it lit. A doc 32 author can set
   it by hand: end a sentence with {3} for the slide's third point, or {0} for none. */
const STOP = new Set('a an the and or but if of to in on at by for with from as is are was were be been it its this that these those you your we our they their he his she her i me my so not no do does did can will would should could have has had what when where which who how why than then there here about into out up over just also only very more most much many some any each every all one two three first next before after because while still own same other like get got make makes made see look let lets go going way thing things say said tell'.split(' '))
const stem = (w) => w.replace(/(ings|ing|ies|ied|es|ed|s|ly)$/, '').slice(0, 7)
const wordsOf = (t) => (t.toLowerCase().replace(/\*|\[|\]/g, '').match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w)).map(stem)
const pointsOf = (blocks) => blocks.flatMap((b) =>
  b.t === 'ul' || b.t === 'ol' ? b.items : b.t === 'table' ? b.rows.map((r) => r.join(' ')) : b.t === 'flow' ? b.steps
    : b.t === 'p' || b.t === 'quote' || b.t === 'formula' ? [b.text] : [])
const HL_FILE = 'docs/current/32_Foundations_Lecture_Highlights.json'
const HL = JSON.parse(readFileSync(join(root, HL_FILE), 'utf8'))
for (const sec of sections) {
  const df = new Map()
  for (const sl of sec.lecture) for (const pt of pointsOf(sl.blocks)) for (const w of new Set(wordsOf(pt))) df.set(w, (df.get(w) ?? 0) + 1)
  for (const sl of sec.lecture) {
    const pts = pointsOf(sl.blocks).map((t) => new Set(wordsOf(t)))
    const said = sl.say.split(/(?<=[.?!])\s+/).filter(Boolean)
    let last = -1
    sl.lines = said.map((raw) => {
      const tag = /\s*\{(\d+)\}\s*$/.exec(raw)
      const text = raw.replace(/\s*\{\d+\}\s*$/, '')
      if (tag) { last = Number(tag[1]) - 1; return { text, hl: last } }
      const ws = new Set(wordsOf(text))
      let best = -1, score = 0
      pts.forEach((pw, i) => {
        let sc = 0
        for (const w of ws) if (pw.has(w)) sc += 1 / (df.get(w) ?? 1)
        if (sc > score + 0.01 || (Math.abs(sc - score) <= 0.01 && sc > 0 && i === last)) { score = sc; best = i }
      })
      if (score >= 0.5) last = best
      return { text, hl: last }
    })
    sl.say = said.map((x) => x.replace(/\s*\{\d+\}\s*$/, '')).join(' ')
    // The hand-set list wins (0-based indices in the JSON out; 'all' walks through every point).
    const set = HL[sec.n]?.[sl.title]
    const n = pts.length
    if (set && set.length === sl.lines.length) {
      sl.lines.forEach((l, i) => {
        const v = set[i]
        l.hl = v === '*' ? 'all' : (Array.isArray(v) ? v : v ? [v] : []).map((x) => x - 1)
        if (l.hl !== 'all' && l.hl.some((x) => x < 0 || x >= n)) throw new Error(`${HL_FILE}: lecture ${sec.n}, "${sl.title}" points at a point it doesn't have`)
      })
    } else {
      console.warn(`  ! ${HL_FILE}: lecture ${sec.n}, "${sl.title}" ${set ? `has ${set.length} entries for ${sl.lines.length} sentences` : 'is missing'}; guessing`)
      sl.lines.forEach((l) => { l.hl = l.hl >= 0 ? [l.hl] : [] })
    }
  }
}

/* ---------- Doc 33: each briefing's rotation part ----------
   ## Rotation name, ### N. Section, then "After the basics:" and "On its own:" (what he says first, by which way the
   part is reached), then #### slides as in doc 32. Every sentence ends with its point: {n}, {0} for none, {2,3} for
   several, {*} for a run-through. The opening lines go on the first slide, in front of its own script. */
const ROT = 'docs/current/33_Rotation_Briefings.md'
const rotations = []
{
  let rot = null, part = null, slide = null, saying = null
  for (const raw of read(ROT)) {
    const line = raw.trim()
    let m
    if ((m = /^## (.+)$/.exec(line))) {
      rot = /^How this file/.test(m[1]) ? null : { name: m[1], parts: [] }
      if (rot) rotations.push(rot); part = null; slide = null; continue
    }
    if (!rot || !line || line === '---') continue
    if ((m = /^### (\d)\. (.+)$/.exec(line))) {
      if (!sections.some((x) => x.n === Number(m[1]))) throw new Error(`${ROT}: ${rot.name} has a part for briefing ${m[1]}, which doesn't exist`)
      part = { n: Number(m[1]), after: '', alone: '', slides: [] }; rot.parts.push(part); slide = null; saying = null; continue
    }
    if (!part) continue
    if ((m = /^After the basics: (.+)$/.exec(line))) { part.after = m[1]; saying = null; continue }
    if ((m = /^On its own: (.+)$/.exec(line))) { part.alone = m[1]; saying = null; continue }
    if ((m = /^#### (.+)$/.exec(line))) { slide = { title: m[1], blocks: [], say: '' }; part.slides.push(slide); saying = null; continue }
    if (!slide) continue
    if ((m = /^Say: (.+)$/.exec(line))) { slide.say = m[1]; saying = true; continue }
    if (saying) { slide.say += ' ' + line; continue }
    blockLine(slide.blocks, line)
  }
  const tagged = (text, where, n) => text.split(/(?<=\})\s+/).filter(Boolean).map((raw) => {
    const t = /\s*\{([\d,*]+)\}\s*$/.exec(raw)
    if (!t) throw new Error(`${ROT}: ${where}: "${raw.slice(0, 60)}…" has no {n} at its end`)
    const said = raw.replace(/\s*\{[\d,*]+\}\s*$/, '')
    const hl = t[1] === '*' ? 'all' : t[1].split(',').map(Number).filter((x) => x > 0).map((x) => x - 1)
    if (hl !== 'all' && hl.some((x) => x >= n)) throw new Error(`${ROT}: ${where} points at a point it doesn't have`)
    return { text: said, hl }
  })
  for (const r of rotations) for (const p of r.parts) {
    if (!p.after || !p.alone || !p.slides.length) throw new Error(`${ROT}: ${r.name}, part ${p.n} needs "After the basics:", "On its own:" and at least one slide`)
    for (const sl of p.slides) {
      const n = pointsOf(sl.blocks).length
      if (!sl.say || !n) throw new Error(`${ROT}: ${r.name}, "${sl.title}" has no Say: or nothing to show`)
      sl.lines = tagged(sl.say, `${r.name}, "${sl.title}"`, n)
      sl.say = sl.lines.map((l) => l.text).join(' ')
    }
    p.after = tagged(p.after, `${r.name} part ${p.n}, After the basics`, 1)
    p.alone = tagged(p.alone, `${r.name} part ${p.n}, On its own`, 1)
  }
}

/* ---------- Doc 34: briefings 9 and 10 (1 Dec, placeholder content) ----------
   Orders, fluids and medicines; The daily ward round. Same shape as doc 32 with a **Core idea:** line, and sentences
   tagged {n} as in doc 33. No doc 30 text yet, so the Notes tab shows the slides as text.
   Dropped the same day (Samyak: keep the eight; every other page points to one of them, foundations.ts). The parser
   stays, off: set WITH_DRAFTS to build them again. */
const NEW = 'docs/current/34_New_Briefings_Draft.md'
const WITH_DRAFTS = false
if (WITH_DRAFTS) {
  let sec = null, slide = null, saying = false
  for (const raw of read(NEW)) {
    const line = raw.trim()
    let m
    if ((m = /^## (\d+)\. (.+)$/.exec(line))) { sec = { n: Number(m[1]), title: m[2], supports: '', core: '', blocks: [], lecture: [], draft: true }; sections.push(sec); slide = null; continue }
    if (/^## /.test(line)) { sec = null; continue }
    if (!sec || !line || line === '---') continue
    if ((m = /^\*\*Core idea:\*\* (.+)$/.exec(line))) { sec.core = m[1]; continue }
    if ((m = /^### (.+)$/.exec(line))) { slide = { title: m[1], blocks: [], say: '' }; sec.lecture.push(slide); saying = false; continue }
    if (!slide) continue
    if ((m = /^Say: (.+)$/.exec(line))) { slide.say = m[1]; saying = true; continue }
    if (saying) { slide.say += ' ' + line; continue }
    blockLine(slide.blocks, line)
  }
  for (const s of sections.filter((x) => x.draft)) {
    for (const sl of s.lecture) {
      const n = pointsOf(sl.blocks).length
      sl.lines = sl.say.split(/(?<=\})\s+/).filter(Boolean).map((raw) => {
        const t = /\s*\{([\d,*]+)\}\s*$/.exec(raw)
        if (!t) throw new Error(`${NEW}: "${sl.title}": "${raw.slice(0, 60)}…" has no {n} at its end`)
        const hl = t[1] === '*' ? 'all' : t[1].split(',').map(Number).filter((x) => x > 0).map((x) => x - 1)
        if (hl !== 'all' && hl.some((x) => x >= n)) throw new Error(`${NEW}: "${sl.title}" points at a point it doesn't have`)
        return { text: raw.replace(/\s*\{[\d,*]+\}\s*$/, ''), hl }
      })
      sl.say = sl.lines.map((l) => l.text).join(' ')
    }
    // The Notes tab: each slide after the objective, as a heading and its points.
    s.blocks = s.lecture.slice(1).flatMap((sl) => [{ t: 'h', text: sl.title }, ...sl.blocks])
  }
}

for (const s of sections) {
  if (!s.core || !s.blocks.length) throw new Error(`Section ${s.n} has no core idea or no content; check doc 30.`)
  if (!s.lecture.length || s.lecture.some((l) => !l.say || !l.blocks.length)) throw new Error(`Lecture ${s.n} is missing, or a slide has no Say: or nothing to show; check doc 32.`)
}
if (sections.filter((s) => !s.draft).length !== 9) throw new Error('Doc 30 no longer has 9 sections; check the parser.')
writeFileSync(join(root, 'src/simulation/foundations.json'), JSON.stringify({ source: [TEXT, DECK, ROT, ...(WITH_DRAFTS ? [NEW] : [])], sections, rotations }, null, 1) + '\n')
const words = (s) => s.lecture.reduce((n, l) => n + l.say.split(/\s+/).length, 0)
console.log(`foundations.json: ${sections.length} sections, ${sections.reduce((n, s) => n + s.blocks.length, 0)} text blocks`)
for (const s of sections) console.log(`  ${s.n}. ${s.title}: ${s.lecture.length} slides, ${words(s)} words spoken (~${(words(s) / 150).toFixed(1)} min)`)
for (const r of rotations) console.log(`  ${r.name}: ${r.parts.length} parts, ${r.parts.reduce((n, p) => n + p.slides.length, 0)} slides`)
