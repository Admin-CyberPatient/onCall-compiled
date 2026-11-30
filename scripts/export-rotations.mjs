// Writes one JSON file per rotation to content/rotations/ from today's content in code.
// Run from app/: npm run rotations:export. Format: docs/current/09_Content_Model_and_Authoring.md §2a.
// The Admin's own edits live in the browser: download those from the rotation's page instead.
import { build } from 'esbuild'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const tmp = join(here, '.export-rotations.tmp.mjs')
await build({ entryPoints: [join(here, '../src/admin/rotationFilesFromCode.ts')], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'error' })
try {
  const { rotationFilesFromCode } = await import(pathToFileURL(tmp).href)
  const out = join(here, '../content/rotations')
  mkdirSync(out, { recursive: true })
  const files = rotationFilesFromCode()
  for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text)
  console.log(`Wrote ${Object.keys(files).length} rotation files to content/rotations/`)
} finally {
  rmSync(tmp, { force: true })
}
