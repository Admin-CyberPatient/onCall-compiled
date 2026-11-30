// The Documentation gold standard's two tests (docs/current/21 §7), plus a check that each of Donna's band charts
// gets the verdicts it was written to show. Run: npm run gold:check
// 1. Full marks: the gold standard, written word for word after the answer key's decisions, scores 100.
// 2. Control: remove any one key element from the gold standard and that item falls to Partly.
import { DONNA_CHART, DONNA_GOLD, DONNA_ITEMS, chartReview, judgeItem, scoreDocumentation } from '../src/data/documentation'
import { donnaNote, donnaNoteSpec } from '../src/data/bandNotes'
import { BAND_IDS } from '../src/data/bands'

let failed = 0
const fail = (m: string) => { failed++; console.log('  FAIL ' + m) }

console.log('1. Full marks')
const gold = chartReview(DONNA_CHART, DONNA_ITEMS, DONNA_GOLD)
const total = scoreDocumentation(gold).total
console.log(`  gold standard scores ${total} (${gold.parts.map((p) => `${p.label} ${p.got}/${p.of}`).join(', ')})`)
if (total !== 100) fail(`expected 100: ${gold.items.filter((i) => i.status !== 'met').map((i) => i.id).join(', ')} not Met`)

console.log('2. Control: remove one key element')
let runs = 0
for (const item of DONNA_ITEMS) {
  for (const e of item.elements) {
    runs++
    const yours = { ...DONNA_GOLD.yours }
    const g = new RegExp(e.find.source, e.find.flags.includes('g') ? e.find.flags : e.find.flags + 'g')
    yours[e.field] = (yours[e.field] ?? '').replace(g, '')
    const s = judgeItem(item, yours)
    if (s !== 'partly') fail(`${item.id} without "${e.text}" is ${s}, expected partly`)
  }
}
console.log(`  ${runs} removals checked`)

console.log('3. Band charts')
for (const b of BAND_IDS) {
  const spec = donnaNoteSpec(b)
  const r = donnaNote(b)
  const off = r.items.filter((i) => spec.expect && spec.expect[i.id] !== i.status)
  console.log(`  ${b}: ${scoreDocumentation(r).total} (${r.parts.map((p) => p.got).join(' + ')})${off.length ? '' : ', every item as written'}`)
  off.forEach((i) => fail(`${b} ${i.id} is ${i.status}, written as ${spec.expect![i.id]}`))
}

console.log(failed ? `\n${failed} failed` : '\nAll passed')
process.exit(failed ? 1 : 0)
