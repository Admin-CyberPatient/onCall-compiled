// Claude Code's draft briefing packs (Samyak, 3 Dec: the drafts on the briefings review page go into the Admin, "In, but
// Off"). Every pack in oncall/briefing-packs/ is read with the same checker an upload uses and split into one draft per
// part (a briefing for the basics or one rotation), so each part goes live on its own (3 Dec, rebuilt page). A draft is
// not live until it's made live, after the doctor has checked it; Admin → Briefings can play it beside what's live.
// Removing one hides it (BriefingEdits.removedDrafts).
// Prototype only: in production these are content records with a review state (11_Backend_Handoff, "Briefings").
import { ORIGINAL } from '../simulation/foundations'
import { packsOf, readPack, type BriefingEdits, type BriefingPack } from '../simulation/briefingEdits'

const files = import.meta.glob('../../briefing-packs/*/*.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>

/** The drafts, Off, in folder order (the basics first). Rotation names are the doctor's (foundations.json). */
const cache = new Map<string, BriefingPack[]>()
export function draftPacks(rotations: string[]): BriefingPack[] {
  const k = rotations.join('|')
  const hit = cache.get(k)
  if (hit) return hit
  const ctx = { rotations: [...new Set([...rotations, ...ORIGINAL.rotations.map((r) => r.name)])], patients: [] }
  const out: BriefingPack[] = []
  for (const [path, text] of Object.entries(files).sort(([a], [b]) => order(a) - order(b) || a.localeCompare(b))) {
    const file = path.split('/').pop() ?? path
    const res = readPack(text, file, { css: {}, media: {} }, ctx)
    if ('error' in res) { console.warn(`Draft pack ${file}: ${res.error}`); continue }
    for (const x of res.parts) {
      out.push({ id: `draft-${file.replace(/\.json$/, '')}/${x.n}/${x.rotation ?? 'basics'}`, name: res.name, files: [file], parts: [x], at: '2026-12-03', by: 'Claude Code (draft)', on: false })
    }
  }
  cache.set(k, out)
  return out
}
/** The basics' packs first, then the rotations. */
const order = (p: string) => (/scenes-basics|documentation-basics/.test(p) ? 0 : 1)

/** Every pack the Admin lists: what's saved, then any draft not saved or removed yet. */
export const isDraft = (p: BriefingPack) => p.id.startsWith('draft-')
export function allPacks(e: BriefingEdits | null | undefined, rotations: string[]): BriefingPack[] {
  // Drafts saved before they were split by part (id without a "/") are left out: the split ones replace them.
  const saved = packsOf(e).filter((p) => !/^draft-[^/]+$/.test(p.id))
  const have = new Set(saved.map((p) => p.id))
  const gone = new Set(e?.removedDrafts ?? [])
  return [...saved, ...draftPacks(rotations).filter((d) => !have.has(d.id) && !gone.has(d.id))]
}
