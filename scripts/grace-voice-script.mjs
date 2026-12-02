// Grace's voice script for ElevenLabs (1 Dec, Samyak: "give me the script of everything the nurse would say on this
// platform and divide it into batches of like 5,000 characters… the same thing as we've done before, add the breaks").
// Same method as the professor's (docs/simulation/professor-voice): every line she says aloud, read from the source, in
// batches that fit ElevenLabs' 5,000-character box, with a 1.5 s break between lines (where the recording is cut).
// Writes docs/grace-voice/grace-voice-elevenlabs.md (paste this) and docs/grace-voice/clips.json (id → exact words).
//   node scripts/grace-voice-script.mjs
// Not in it: her chat replies (spoken only with Settings → Read messages aloud, and built from the learner's data) and
// tour lines an author changes in the Admin. Both keep the browser voice.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'

const src = (p) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf8')
const lines = []
const seen = new Map()
const add = (id, text, where) => {
  text = text.trim()
  if (seen.has(text)) return
  seen.set(text, id)
  lines.push({ id, text, where })
}
const all = (s, re) => [...s.matchAll(re)].map((m) => m[1])

// 1. The onboarding intro, then each onboarding page's heading (she says only the heading).
const pub = src('screens/Public.tsx')
add('intro-01', pub.match(/const INTRO_TALK = '([^']+)'/)[1], 'Onboarding intro (OB0)')
all(pub, /ask: '([^']+)'/g).forEach((t, i) => add(`ob-0${i + 1}`, t, 'Onboarding question'))
all(pub, /talk="([^"]+)"/g).forEach((t, i) => add(`plan-0${i + 1}`, t, 'Your plan'))
// 1 Dec: About you and Save your plan (the third argument of heading(), what she says).
all(pub, /heading\('[^']+', (?:'[^']*'|<>.*?<\/>), '([^']+)'\)/g).forEach((t, i) => add(`account-0${i + 1}`, t, 'Account'))

// 2. The welcome, one line per stop.
const target = src('data/catalog.ts').match(/export const TARGET = (\d+)/)[1]
const ws = src('components/WelcomeStage.tsx')
const feat = ws.slice(ws.indexOf('export const FEATURES'), ws.indexOf('] as const'))
for (const m of feat.matchAll(/\{ id: '(\w+)'[^\n]*?talk: '([^']+)'/g)) add(`welcome-${m[1]}`, m[2].replace('{target}', target), 'Welcome')

// 3. Show me where to start: Home, then the first patient's page (what she says, not the on-screen names).
const ov = src('screens/Overlays.tsx')
const start = ov.slice(ov.indexOf('const patientStops'), ov.indexOf('content = ('))
const startLines = []
for (const m of start.matchAll(/\{ target: '(\w+)', text: (?:'([^']+)'|`[^`]+`)(?:, say: '([^']+)')?/g)) startLines.push({ target: m[1], text: m[3] ?? m[2] })
// In the order she says them: Home's two stops, then the patient page's three.
const order = ['patient', 'meet', 'ppheader', 'ppstart', 'ppgo']
order.forEach((t, i) => { const x = startLines.find((s) => s.target === t); if (x) add(`start-0${i + 1}`, x.text, 'Show me where to start') })

// 4. Show me around on every page (the default tours), and the one stop a page with nothing on screen gets.
const ct = src('data/content.ts')
const tour = ct.slice(ct.indexOf('export const DEFAULT_TOUR'))
let page = '', n = 0
for (const row of tour.split('\n')) {
  const p = row.match(/^ {2}(\w+): \{ tip:/)
  if (p) { page = p[1]; n = 0 }
  if (/^\}/.test(row)) break
  const t = row.match(/\{ target: '[^']+', text: '([^']+)'/)
  if (t && page) add(`tour-${page}-${String(++n).padStart(2, '0')}`, t[1], `Show me around: ${page}`)
}
add('tour-fallback', src('screens/Nurse.tsx').match(/\[\{ target: 'nurse', text: '([^']+)' \}\]/)[1], 'Show me around: any page')

// Batches of at most 5,000 characters, breaks included.
// 1 Dec, later: batches already recorded (their grace-batch-<n>.mp3 is in audio-raw/grace/) are kept exactly as they
// were, so their cuts stay right; only lines not in them go into new batches (pick-ups) for the next recording.
const BREAK = ' <break time="1.5s" /> '
const dir = new URL('../docs/grace-voice/', import.meta.url)
const raw = (n) => existsSync(new URL(`../audio-raw/grace/grace-batch-${n}.mp3`, import.meta.url))
const before = existsSync(new URL('clips.json', dir)) ? JSON.parse(readFileSync(new URL('clips.json', dir), 'utf8')) : []
const kept = before.filter((c) => raw(c.batch))
const done = new Set(kept.map((c) => c.text))
const recorded = []
for (const c of kept) { (recorded[c.batch - 1] ??= []).push(c) }
const fresh = lines.filter((x) => !done.has(x.text)).map((x) => {
  // An id already used by a recorded line whose words have changed gets -2, -3…
  let id = x.id, k = 1
  while (kept.some((c) => c.id === id)) id = `${x.id}-${++k}`
  return { ...x, id }
})
const batches = recorded.length ? [...recorded] : []
const size = (b) => b.map((x) => x.text).join(BREAK).length
const first = batches.length
if (fresh.length) batches.push([])
for (const x of fresh) {
  const cur = batches[batches.length - 1]
  if (cur.length && size([...cur, x]) > 4900) batches.push([x]); else cur.push(x)
}
const unused = kept.filter((c) => !lines.some((x) => x.text === c.text))

let md = `# Grace: paste into ElevenLabs

Generated by \`node scripts/grace-voice-script.mjs\` from the source (1 Dec): every line Grace says aloud, ${lines.length} in all.

**How to record:** Eleven **Multilingual v2** only (v3 and v4 ignore the breaks), in Grace's voice. Paste one batch at a time,
everything inside its box, and export each as \`grace-batch-1.mp3\`, \`grace-batch-2.mp3\` and so on, into
\`oncall/audio-raw/grace/\`. The 1.5 s breaks are where I cut it into one clip per line; don't edit the text, or a clip won't
match its line.

`
if (first) md += `**Batches 1 to ${first} are recorded** (in \`audio-raw/grace/\`). ${fresh.length ? `Record only the batch${batches.length - first > 1 ? 'es' : ''} below: the lines that are new or changed since.` : 'Nothing new to record.'}\n\n`
batches.forEach((b, i) => {
  if (i < first) return
  const text = b.map((x) => x.text).join(BREAK)
  md += `## Batch ${i + 1} (${text.length} characters, ${b.length} lines)\n\n${b[0].where} to ${b[b.length - 1].where}.\n\n\`\`\`text\n${text}\n\`\`\`\n\n`
})
if (unused.length) md += `Recorded but no longer said (kept, harmless): ${unused.map((c) => c.id).join(', ')}.\n\n`
md += `---\n\n## Cut list (for me): clip order in each batch\n\n`
batches.forEach((b, i) => { md += `**Batch ${i + 1}:** ${b.map((x) => x.id).join(', ')}\n\n` })
md += `## Every line\n\n| ID | Where | Line |\n|---|---|---|\n${lines.map((x) => `| ${x.id} | ${x.where} | ${x.text} |`).join('\n')}\n`

mkdirSync(dir, { recursive: true })
writeFileSync(new URL('grace-voice-elevenlabs.md', dir), md)
writeFileSync(new URL('clips.json', dir), JSON.stringify(batches.flatMap((b, i) => b.map((x, k) => ({ ...x, batch: i + 1, n: k + 1 }))), null, 2))
console.log(`${fresh.length} new line(s) to record:`, fresh.map((x) => x.id).join(', '))
console.log(`${lines.length} lines in ${batches.length} batches:`, batches.map((b) => size(b)).join(', '))
