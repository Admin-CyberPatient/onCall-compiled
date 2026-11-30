// Builds src/data/library.json from the staging library export (20 Nov).
//   node scripts/build-library.mjs <folder with educationalresources.jsonl and educationalresourcecategories.jsonl> [cap]
// Prototype only. It keeps every collection and article the learner site shows, with each article's real section
// titles, and the real body up to `cap` characters of HTML per article (the single-file build has a size limit).
// Sections past the cap keep their title and are marked `cut`. The articles in KEEP_WHOLE are never cut.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const dir = process.argv[2]
const CAP = Number(process.argv[3] ?? 5000)
if (!dir) { console.error('Give the export folder.'); process.exit(1) }
const load = (f) => readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const cats = load('educationalresourcecategories.jsonl')
const res = load('educationalresources.jsonl')

/** Left out of the learner site: written for simulation-centre staff (Samyak's call, 20 Nov). */
const LEFT_OUT = ['introduction-to-simulation']
/** Shown after the rest, under "Other professions". */
const OTHER = ['nursing-competencies', 'midwifery-competencies', 'physiotherapy-competencies', 'interprofessional-skills']
/** Learner-first order of the main collections. */
const MAIN_ORDER = ['clinical-competencies', 'procedural-competencies', 'cyberpatient-experts-series', 'surgical-competencies', 'casting-and-splinting', 'pediatrics', 'brief-lectures-on-systems']
/** Always whole: the jump states show these. */
const KEEP_WHOLE = [
  'history-taking-competencies-for-medical-students-dfcc0846', 'assessing-chest-pain-a-structured-clinical-approach-8409d144', 'hypertension-clinical-review-illustrated-3da2eb68',
]

const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c]))
const topOf = (s) => { let c = bySlug[s]; while (c && c.parentSlug) c = bySlug[c.parentSlug]; return c?.slug }
const shown = (s) => bySlug[s] && !LEFT_OUT.includes(topOf(s))

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8211;|&ndash;/g, '–').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
const textOf = (html) => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
const LOST = /requires recovery/i

/** Only what the reader styles. Everything else is dropped with its attributes. */
const ALLOWED = new Set(['p', 'ul', 'ol', 'li', 'strong', 'em', 'u', 'sub', 'sup', 'h3', 'h4', 'h5', 'h6', 'a', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'blockquote', 'br', 'hr'])
function clean(html) {
  return html
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '')
    .replace(/<h1(\s[^>]*)?>/gi, '<h3>').replace(/<\/h1>/gi, '</h3>')
    .replace(/<h2(\s[^>]*)?>/gi, '<h3>').replace(/<\/h2>/gi, '</h3>')
    .replace(/<(\/?)([a-zA-Z0-9]+)([^>]*)>/g, (_, close, tag, attrs) => {
      const t = tag.toLowerCase()
      if (!ALLOWED.has(t)) return ''
      if (close) return `</${t}>`
      if (t === 'a') {
        const href = /href="(https?:\/\/[^"]+)"/i.exec(attrs)?.[1]
        return href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">` : '<a>'
      }
      if (t === 'td' || t === 'th') {
        const span = [/colspan="(\d+)"/i.exec(attrs)?.[0], /rowspan="(\d+)"/i.exec(attrs)?.[0]].filter(Boolean).join(' ')
        return span ? `<${t} ${span}>` : `<${t}>`
      }
      return `<${t}>`
    })
    .replace(/<(p|h3|h4|h5|h6|li|strong|em)>\s*<\/\1>/g, '')
    .replace(/\n{2,}/g, '\n').trim()
}

/** A section's HTML as blocks: text, a video, or an image. */
function blocksOf(html, title) {
  // The section's own title is repeated as its first heading: drop it.
  let h = html.replace(/^\s*<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/i, (m, inner) => (textOf(inner).toLowerCase() === title.toLowerCase() ? '' : m))
  // Media sits inside its own paragraph on the old site: lift it out so no empty paragraph is left around it.
  h = h.replace(/<p[^>]*>\s*((?:<video[^>]*>(?:\s*<\/video>)?|<img[^>]*>)\s*)+<\/p>/gi, (m) => m.replace(/^<p[^>]*>|<\/p>$/gi, ''))
  const out = []
  const media = /<figure[^>]*>[\s\S]*?<\/figure>|<video[^>]*>(?:[\s\S]*?<\/video>)?|<img[^>]*>/gi
  let last = 0
  const pushText = (s) => { const c = clean(s); if (textOf(c)) out.push({ t: 'html', html: c }) }
  for (const m of h.matchAll(media)) {
    pushText(h.slice(last, m.index))
    last = m.index + m[0].length
    const src = /src="([^"]+)"/i.exec(m[0])?.[1]
    if (/<video/i.test(m[0])) { if (src) out.push({ t: 'video', src }) }
    else {
      const alt = decode(/alt="([^"]*)"/i.exec(m[0])?.[1] ?? '')
      const cap = /<figcaption[^>]*>([\s\S]*?)<\/figcaption>/i.exec(m[0])
      // Images saved inside the old site (relative /api/… paths) aren't reachable from the prototype.
      out.push({ t: 'img', src: src && /^https?:\/\//.test(src) ? src : '', ...(alt ? { alt } : {}), ...(cap ? { cap: textOf(cap[1]) } : {}) })
    }
  }
  pushText(h.slice(last))
  // A video's label is the short bold line just above it.
  for (let i = 1; i < out.length; i++) {
    if (out[i].t !== 'video' || out[i - 1].t !== 'html') continue
    const m = /(?:^|\n)\s*<p>\s*<strong>([^<]{2,120})<\/strong>\s*<\/p>\s*$/.exec(out[i - 1].html)
    if (!m) continue
    out[i].label = decode(m[1]).replace(/:\s*$/, '').trim()
    out[i - 1].html = out[i - 1].html.slice(0, m.index).trim()
  }
  return out.filter((b) => b.t !== 'html' || textOf(b.html))
}

const articles = []
const seen = new Set()
for (const r of res) {
  const catsOf = r.categorySlugs.filter(shown)
  if (!catsOf.length || r.status !== 'published' || seen.has(r.slug)) continue
  seen.add(r.slug)
  const whole = KEEP_WHOLE.includes(r.slug)
  let used = 0, videos = 0, images = 0
  const sections = []
  r.sections.forEach((s, i) => {
    const title = decode(s.title).trim()
    const lost = LOST.test(title) || LOST.test(s.html)
    const blocks = lost ? [{ t: 'img', src: '' }] : blocksOf(s.html, title)
    videos += blocks.filter((b) => b.t === 'video').length
    images += blocks.filter((b) => b.t === 'img').length
    const size = blocks.reduce((n, b) => n + (b.t === 'html' ? b.html.length : 160), 0)
    // "Section" is the old site's name for an untitled part; a lost image has no title of its own.
    const sec = { id: 's' + i, title: lost || /^section$/i.test(title) ? '' : title }
    if (!whole && used > 0 && used + size > CAP) sec.cut = true
    else { sec.blocks = blocks; used += size }
    if (sec.cut || blocks.length) sections.push(sec)
  })
  const first = sections.flatMap((s) => s.blocks ?? []).find((b) => b.t === 'html')
  const about = first ? textOf(first.html).slice(0, 150).replace(/\s+\S*$/, '') : ''
  articles.push({ slug: r.slug, title: decode(r.title).trim(), cats: catsOf, videos, images, about, sections })
}

const count = (slug) => articles.filter((a) => a.cats.some((c) => { let x = bySlug[c]; while (x) { if (x.slug === slug) return true; x = bySlug[x.parentSlug] } return false })).length
const collections = cats
  .filter((c) => shown(c.slug) && count(c.slug) > 0)
  .map((c) => {
    const top = !c.parentSlug
    const group = OTHER.includes(topOf(c.slug)) ? 'other' : 'main'
    const order = top ? (group === 'main' ? MAIN_ORDER.indexOf(c.slug) + (MAIN_ORDER.includes(c.slug) ? 0 : 100) : OTHER.indexOf(c.slug)) : c.order
    return { slug: c.slug, name: decode(c.name).trim(), parent: c.parentSlug ?? null, order, group, count: count(c.slug) }
  })
  .sort((a, b) => a.order - b.order)

// Pictures (scripts/library-images.py puts them in public/library/). An article's thumbnail is its own first clean
// picture. A collection's cover is its own from the export (never borrowed from an article: those read as random);
// a top collection with no cover shows up to three covers from the collections inside it.
const here = dirname(fileURLToPath(import.meta.url))
const pic = (kind, slug) => (existsSync(join(here, '..', 'public', 'library', kind, slug + '.jpg')) ? `library/${kind}/${slug}.jpg` : undefined)
for (const a of articles) { const t = pic('thumbs', a.slug); if (t) a.thumb = t }
for (const c of collections) {
  const own = pic('covers', c.slug)
  if (own) c.cover = own
}
for (const c of collections) {
  if (c.parent || c.cover) continue
  const inside = collections.filter((k) => k.parent === c.slug && pic('covers', k.slug)).slice(0, 3).map((k) => k.cover)
  if (inside.length) c.covers = inside
}

const out = join(here, '..', 'src', 'data', 'library.json')
const json = JSON.stringify({ collections, articles })
writeFileSync(out, json)
const cut = articles.filter((a) => a.sections.some((s) => s.cut)).length
console.log(`covers ${collections.filter((c) => c.cover || c.covers).length} · thumbs ${articles.filter((a) => a.thumb).length}`)
console.log(`collections ${collections.length} · articles ${articles.length} · cut ${cut} · ${(json.length / 1024).toFixed(0)} KB (cap ${CAP})`)
