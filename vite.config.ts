import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { adminSync } from './scripts/admin-sync-plugin.mjs'

// `npm run dev` for local work. `npm run build:single` inlines JS and CSS into one HTML file
// (images stay as relative files in public/) so the prototype can be published as a private link.
// adminSync (dev only, 11 Nov): Admin saves on any port of app-v2 reach the learner site on any other port.
export default defineConfig(({ mode }) => ({
  base: './',
  // The combined prototype (30 Nov: app-v2 + the simulation) runs on 5200, beside app-v2 (5180) and the simulation (5190).
  server: { port: 5200, strictPort: true, watch: { ignored: ['**/.admin-sync.json'] } },
  // 'debrief' (17 Nov): the debrief-only build, one file in dist-debrief/ (see src/dev/DebriefOnlyBar.tsx).
  plugins: mode === 'single' || mode === 'debrief' ? [react(), viteSingleFile()] : [react(), adminSync()],
  ...(mode === 'debrief' ? { build: { outDir: 'dist-debrief' } } : {}),
}))
