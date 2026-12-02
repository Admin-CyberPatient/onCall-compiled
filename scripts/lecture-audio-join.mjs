// Joins the lecture clips into one file per slide (30 Nov): the published prototype may hold at most 512 files, so the
// 263 one-sentence clips become 56 slide files, and each sentence plays as a stretch of its slide's file.
// Input: the levelled sentence cuts from scripts/split-walkthrough-audio/align-cut.mjs (design repo), one folder per
// batch (b1/line-01.f32 …, mono 44.1 kHz float), in the order of docs/simulation/professor-voice/lectures/take-1/clips.json.
// node scripts/lecture-audio-join.mjs <ffmpeg> <cutsDir>
//   → public/audio/prof/lectures/lec<L>-<SS>.mp3 (128 kbps mono) and src/simulation/lectureClips.ts
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const [ffmpeg, cuts] = process.argv.slice(2)
const RATE = 44100, GAP = 0.6 // silence between sentences in a slide file, so a stop that runs late hears nothing
const c = JSON.parse(fs.readFileSync(path.join(root, 'docs/simulation/professor-voice/lectures/take-1/clips.json'), 'utf8'))
const outDir = path.join(root, 'public/audio/prof/lectures')
fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

const slides = new Map() // 'lec1-01' → [{ id, f32 }]
c.batches.forEach((ids, b) => ids.forEach((id, i) => {
  const key = id.replace(/-\d+$/, '')
  if (!slides.has(key)) slides.set(key, [])
  slides.get(key).push({ id, f32: path.join(cuts, `b${b + 1}`, `line-${String(i + 1).padStart(2, '0')}.f32`) })
}))
const gap = Buffer.alloc(Math.round(GAP * RATE) * 4)
const map = {}
let total = 0
for (const [key, lines] of slides) {
  const parts = []
  let t = 0
  for (const l of lines) {
    const buf = fs.readFileSync(l.f32)
    const d = buf.length / 4 / RATE
    if (parts.length) { parts.push(gap); t += GAP }
    map[c.clips[l.id]] = `lectures/${key}|${t.toFixed(3)}|${(t + d).toFixed(3)}`
    parts.push(buf); t += d
  }
  const tmp = path.join(outDir, key + '.f32')
  fs.writeFileSync(tmp, Buffer.concat(parts))
  execFileSync(ffmpeg, ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '128k', '-ar', String(RATE), '-ac', '1', path.join(outDir, key + '.mp3')])
  fs.unlinkSync(tmp)
  total += t
}
fs.writeFileSync(path.join(root, 'src/simulation/lectureClips.ts'),
`// The Foundations lectures in Professor Bailey's recorded voice (ElevenLabs Multilingual v2, 30 Nov), keyed by the exact
// sentence. Made from docs/simulation/professor-voice/lecture-voice-elevenlabs.md: audio-raw/lectures/lectures-batch-1..6,
// cut into sentences (align-cut.mjs), levelled to -20 dB, then joined into one 128 kbps file per slide
// (scripts/lecture-audio-join.mjs; the published prototype may hold at most 512 files). Each value is
// "<file>|<start s>|<end s>": the sentence is that stretch of public/audio/prof/<file>.mp3. If a sentence in doc 32
// changes, it no longer matches and goes back to the browser voice until it is re-recorded.
export const LECTURE_CLIPS: Record<string, string> = ${JSON.stringify(map, null, 1)}
`)
console.log(slides.size, 'slide files,', Object.keys(map).length, 'sentences,', (total / 60).toFixed(1), 'min')
