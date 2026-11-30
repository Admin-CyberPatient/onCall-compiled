// Runs scripts/gold-standard-check.ts: bundles it with esbuild (already installed with Vite) and runs it in Node.
import { build } from 'esbuild'
import { writeFileSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'

const out = await build({ entryPoints: ['scripts/gold-standard-check.ts'], bundle: true, platform: 'node', format: 'esm', write: false, logLevel: 'error' })
const file = join(mkdtempSync(join(tmpdir(), 'gold-')), 'check.mjs')
writeFileSync(file, out.outputFiles[0].text)
await import(pathToFileURL(file).href)
