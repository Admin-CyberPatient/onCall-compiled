// Prototype only (11 Nov, Samyak: "whatever changes I make in the admin are also reflected inside the app").
// The Admin's saved content, shared by every dev server of app-v2 through one file (.admin-sync.json), so an Admin
// edit on one port shows on the learner site on another. Read and written by src/dev/adminSync.ts. Dev server only.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SYNC_FILE = fileURLToPath(new URL('../.admin-sync.json', import.meta.url))
const read = () => { try { return JSON.parse(readFileSync(SYNC_FILE, 'utf8')) } catch { return {} } }

export function adminSync() {
  return {
    name: 'oncall-admin-sync',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__admin-sync', (req, res) => {
        if (req.method === 'POST') {
          let body = ''
          req.on('data', (c) => { body += c })
          req.on('end', () => {
            try {
              const { k, v, t } = JSON.parse(body)
              const all = read()
              if (!all[k] || all[k].t < t) { all[k] = { v, t }; writeFileSync(SYNC_FILE, JSON.stringify(all)) }
              res.statusCode = 204; res.end()
            } catch { res.statusCode = 400; res.end() }
          })
          return
        }
        res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify(read()))
      })
    },
  }
}
