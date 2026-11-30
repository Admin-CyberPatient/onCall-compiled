// OnCall debrief: the fixed formulas and the checks every skill's output must pass.
// The AI never picks a number. It makes narrow judgements (contract.md); these functions add them up, the same way
// the prototype does (src/data/historyReview.ts scoreHistory, documentation.ts chartReview/judgeItem).
//
// CLI:  node scoring.mjs history  <historyReview.json>
//       node scoring.mjs doc      <docJudgement.json> <casePack.json>
//       node scoring.mjs check    <debrief.json> <attempt.json> <casePack.json> [historyReview.json]
//       node scoring.mjs script   <script.json> <debrief.json>

export const AREAS = ['Presenting complaint', 'The current illness', 'Past history', 'Medicines', 'Social history', 'Warning signs']
export const CHECK_IDS = ['introduce', 'consent', 'open', 'cone', 'one', 'plain', 'neutral', 'empathy', 'ice', 'signpost', 'summary', 'closing', 'followup', 'order', 'redflag']
export const QUALITY = ['Up to date', 'Accurate', 'Thorough', 'Useful to the next doctor', 'Organised', 'Easy to understand', 'Succinct', 'Pulls the findings together', 'Consistent with itself']
export const ITEM_IDS = ['cc', 'bg', 'hyp', 'exam', 'ddx', 'lab', 'fdx', 'mgmt', 'tx', 'dis']
const POINTS = { met: 6, partly: 3, missing: 0 }
export const TARGET = 80

/* ---------- History taking: found out 60 · how you asked 30 · staying focused 10 ---------- */
export function scoreHistory(r) {
  const got = r.key.filter((k) => k.got === 'got').length
  const areas = AREAS.filter((a) => r.key.some((k) => k.area === a))
  const full = areas.filter((a) => r.key.filter((k) => k.area === a).every((k) => k.got === 'got')).length
  const found = Math.round((50 * got) / r.key.length + (10 * full) / areas.length)
  const applicable = r.checks.filter((c) => !c.na)
  const met = applicable.filter((c) => c.met).length
  const asked = applicable.length ? Math.round((30 * met) / applicable.length) : 30
  const unhelpful = r.turns.filter((t) => t.tags.includes('notNeeded') || t.tags.includes('repeat'))
  const focus = Math.max(0, 10 - unhelpful.length)
  return {
    total: found + asked + focus,
    parts: [
      { id: 'found', label: 'What you found out', got: found, of: 60, detail: `${got} of ${r.key.length} required items` },
      { id: 'asked', label: 'How you asked', got: asked, of: 30, detail: `${met} of ${applicable.length} checklist items` },
      { id: 'focus', label: 'Staying focused', got: focus, of: 10, detail: unhelpful.length ? `${unhelpful.length} questions didn’t help` : 'Every question helped' },
    ],
  }
}

/* ---------- Documentation: what it covers 60 · how it reads 30 · accuracy 10 ---------- */
/** An item's status from its key elements (21 §6). The AI says which elements it found; this decides the verdict, so
 *  two runs that find the same elements always give the same status. */
export function itemStatus(kind, elements) {
  const n = elements.length, found = elements.filter((e) => e.found).length
  if (found === n) return 'met'
  if (kind === 'coverage') return found * 2 >= n ? 'partly' : 'missing'
  return found > 0 ? 'partly' : 'missing'
}
export function scoreDocumentation(j, pack) {
  const kinds = Object.fromEntries(pack.documentation.items.map((d) => [d.id, d.kind]))
  const items = j.items.map((it) => ({ ...it, status: j.empty ? 'missing' : itemStatus(kinds[it.id], it.elements) }))
  const met = j.empty ? 0 : j.quality.filter((q) => q.met).length
  const covers = items.reduce((n, it) => n + POINTS[it.status], 0)
  const reads = Math.round((30 * met) / QUALITY.length)
  const accuracy = j.empty ? 0 : Math.max(0, 10 - 2 * j.flags.length)
  return {
    total: covers + reads + accuracy,
    items,
    parts: [
      { label: 'What it covers', got: covers, of: 60 },
      { label: 'How it reads', got: reads, of: 30 },
      { label: 'Accuracy', got: accuracy, of: 10 },
    ],
  }
}

/** The overall: the mean of the skills that were scored (Documentation only when there was a chart to score). */
export const overall = (scores) => { const v = Object.values(scores).filter((s) => s != null); return Math.round(v.reduce((a, b) => a + b, 0) / v.length) }

/* ---------- Checks: run on every skill's output before a learner sees it ---------- */
const BANNED = [
  [/\bEPAs?\b|entrustab/i, 'names the EPA framework'],
  [/!/, 'exclamation mark'],
  [/\b(great|excellent|nicely done|nice work|well done|awesome|amazing|perfect)\b/i, 'superlative or pep'],
  [/\blet[’']s\b/i, '"Let’s"'],
  [/\bnext time\b/i, '"Next time" (use My recommendation, or say it directly)'],
  [/\b(minutes?|seconds?|hours?) (it took|you took|spent)|\bquickly\b|\bfaster\b/i, 'time talk'],
  [/\bcase\b(?! asks)/i, '"case" (say "patient")'],
  [/\bon call\b|\boncall\b(?<!OnCall)/, 'OnCall spelling'],
  [/answer key/i, '"answer key" as the professor’s reason'],
  [/[\u{1F300}-\u{1FAFF}✨]/u, 'emoji or sparkle'],
]
/** A question number on its own (19 Nov): "question 14" must come with "History taking," before it. */
const BARE_Q = /(?<!History taking, )\bquestions? \d+/i
/** Blame, not description: "A summary shows you what is missing" is fine; "You didn't ask" is not. */
const NEGATIVE = /\b(not right|wasn[’']t asked|weren[’']t asked|you didn[’']t|you did not|you failed|you forgot|you missed|(is|was) wrong)\b/i

/* ---------- Sounding like a person (24 Nov, voice.md) ----------
   Samyak: "they understand that it's written by AI, but to actively think that it's written by AI, that would be
   problematic." These are the habits that gave the first six debriefs away. They run on every line, written or spoken,
   for every patient. Add to the list when a new habit shows up; never loosen it for one patient. */
const TELLS = [
  [/[—–]| -- /, 'dash (use a comma, a full stop or "because")'],
  [/\b(is|are) (how|what) (you|you[’']d|lets|allows|tells|turns|prevents|supports|stops|makes|decides)\b/i, 'formula "X is how you Y" / "X is what lets you Y" (say it straight)'],
  [/\bthat[’']s (what|how|where|why)\b/i, '"that’s what / that’s how" (name the thing)'],
  [/(^|[.?] )(Recorded|Unwritten|Repeated|Untreated|Written|Asked early),/, 'clipped opener ("Recorded, …"): write "Once it is recorded, …"'],
  [/\bnot (just|only|merely)\b/i, '"not just / not only" (say "as well as", or say the point)'],
  [/\b(exactly|actually|really|truly|simply|honestly|crucial|pivotal)\b/i, 'filler word'],
  [/\b(key (finding|features?|points?|takeaway)|the moment|big picture|sound reasoning|which is good|good (question|call|move))\b/i, 'stock phrase'],
  [/\bhere[’']s\b|\bif you take one thing\b|\bthe (hard|important|key|main|real) (part|question|thing) is\b/i, 'staged run-up (make the point)'],
  [/[a-z]: (it|she|he|you|they|this|that|there|we|in|with|without|every|each|both|nothing)\b/, 'colon standing in for "because" or "so"'],
  [/, though,| though\.$/i, '"though" dropped into the sentence'],
  [/\bwould be better used\b/i, 'stiff stock sentence'],
]
/** One line's tells. Quoted words (a question to ask, a "Write:" example) are the learner's or the patient's, so skipped. */
export function tellsIn(where, s) {
  const bare = String(s ?? '').replace(/[“"][^”"]*[”"]/g, '“…”')
  return TELLS.filter(([re]) => re.test(bare)).map(([, why]) => `${where}: ${why}`)
}
const sentences = (s) => String(s ?? '').split(/(?<=[.?])\s+/).map((x) => x.trim()).filter(Boolean)
const opener = (s, n = 3) => String(s ?? '').trim().toLowerCase().replace(/[“”"’',.:]/g, '').split(/\s+/).slice(0, n).join(' ')
/** What only shows across a whole debrief or a whole script: the same sentence twice, the same way in twice running,
 *  a word that keeps coming back. `parts` is [{ where, text }] in the order the learner reads or hears them. */
export function repeatsIn(parts) {
  const out = []
  const seen = new Map()
  for (const { where, text } of parts) for (const st of sentences(text)) {
    const k = st.toLowerCase()
    if (k.split(/\s+/).length < 5) continue
    if (seen.has(k) && seen.get(k) !== where) out.push(`${where}: same sentence as ${seen.get(k)} (“${st.slice(0, 60)}”)`)
    else seen.set(k, where)
  }
  for (let i = 1; i < parts.length; i++) if (opener(parts[i].text) && opener(parts[i].text) === opener(parts[i - 1].text)) out.push(`${parts[i].where}: opens like ${parts[i - 1].where} (“${opener(parts[i].text)}…”)`)
  const all = parts.map((x) => x.text).join(' ')
  const count = (re) => (all.match(re) ?? []).length
  if (count(/\bappropriate\b/gi) > 2) out.push(`“appropriate” ${count(/\bappropriate\b/gi)} times; twice at most in one debrief`)
  if (count(/\bdid well to\b/gi) > 1) out.push('“You did well to” more than once')
  if (count(/\bI appreciated\b/gi) > 1) out.push('“I appreciated” more than once')
  return out
}

function textIssues(where, s, { spoken = false } = {}) {
  const out = []
  for (const [re, why] of BANNED) if (re.test(s)) out.push(`${where}: ${why}`)
  out.push(...tellsIn(where, s))
  if (NEGATIVE.test(s)) out.push(`${where}: negative framing`)
  if (spoken ? /\bquestions? \d+/i.test(s) : BARE_Q.test(s)) out.push(`${where}: bare question number`)
  if (spoken && /\b(your|my|the) screen\b|\bscreen ?shar/i.test(s)) out.push(`${where}: implies he can see their screen`)
  return out
}

export function validateHistoryReview(r, pack, attempt) {
  const out = []
  const turns = new Set(attempt.conversation.map((t) => t.n))
  if (r.turns.length !== attempt.conversation.length) out.push('turns: every question in the conversation needs a row')
  for (const t of r.turns) if (!t.tags.some((g) => ['required', 'relevant', 'notNeeded', 'repeat'].includes(g))) out.push(`Q${t.n}: needs required, relevant, notNeeded or repeat`)
  const ids = new Set(r.key.map((k) => k.id))
  for (const it of pack.history.items) if (!ids.has(it.id)) out.push(`key: ${it.id} not judged`)
  for (const k of r.key) {
    if (k.got === 'missed' && k.turns.length) out.push(`key ${k.id}: missed but cites turns`)
    if (k.got !== 'missed' && !k.turns.length) out.push(`key ${k.id}: ${k.got} needs the turns it rests on`)
    for (const n of k.turns) if (!turns.has(n)) out.push(`key ${k.id}: Q${n} doesn’t exist`)
  }
  const cids = r.checks.map((c) => c.id)
  for (const id of CHECK_IDS) if (!cids.includes(id)) out.push(`check ${id}: not judged`)
  for (const c of r.checks) if (c.met && !c.turns.length) out.push(`check ${c.id}: met needs the turns it rests on`)
  return out
}

export function validateDocJudgement(j, pack) {
  const out = []
  for (const d of pack.documentation.items) {
    const it = j.items.find((x) => x.id === d.id)
    if (!it) { out.push(`item ${d.id}: not judged`); continue }
    if (it.elements.length !== d.elements.length) out.push(`item ${d.id}: judge every key element`)
    for (const e of it.elements) if (e.found && !e.quote.trim()) out.push(`item ${d.id}: a found element needs the learner’s words`)
  }
  if (j.quality.length !== 9 || QUALITY.some((q) => !j.quality.find((x) => x.text === q))) out.push('quality: the 9 PDQI-9 checks, by name')
  for (const f of j.flags) if (!f.quote.trim()) out.push(`flag ${f.field}: quote what was written`)
  return out
}

/** The debrief: counts, refs, banned words, and the hint test for the skills that only hint. */
export function validateDebrief(d, attempt, pack, history) {
  const out = []
  const rowTexts = new Set([...attempt.selections.map((s) => s.text), ...attempt.missed.map((m) => m.text)])
  const refOk = (k, a) => {
    if (k === 'hx') return typeof a === 'number' && attempt.conversation.some((t) => t.n === a)
    if (k === 'doc') return /^(item|note):/.test(a)
    return rowTexts.has(String(a).split(' › ').pop())
  }
  // Hint test (Decision making, Management, Documentation): no missed answer-key row named in his words.
  const missedNames = attempt.missed.filter((m) => m.skill === 'dm' || m.skill === 'mg').map((m) => m.text.toLowerCase())
  for (const [k, f] of Object.entries(d.skills)) {
    if (f.well.length > 2) out.push(`${k}: at most 2 did-well points`)
    if (f.change.length > 3) out.push(`${k}: at most 3 points to change or add`)
    if ((f.read.match(/[.?]\s/g) ?? []).length > 1) out.push(`${k}: his read is one or two sentences`)
    for (const s of [f.read, f.next, ...f.well.map((w) => w.text)]) out.push(...textIssues(k, s))
    for (const [i, p] of f.change.entries()) {
      const where = `${k} point ${i + 1}`
      for (const s of [p.text, p.why, p.do]) out.push(...textIssues(where, s))
      if (!p.at.length && !(k === 'hx' && p.areas?.length)) out.push(`${where}: needs at (or areas, for a History point never asked)`)
      for (const a of p.at) if (!refOk(k, a)) out.push(`${where}: ref ${JSON.stringify(a)} isn’t on the page`)
      if (!p.src) out.push(`${where}: src (team only) names the check, row or item it comes from`)
      if (['dm', 'mg', 'doc'].includes(k)) {
        const words = `${p.text} ${p.why} ${p.do}`.toLowerCase()
        for (const m of missedNames) if (m.length > 3 && words.includes(m)) out.push(`${where}: names a missed answer (“${m}”); hint instead`)
      }
    }
  }
  if (history) {
    const areas = new Set(history.key.filter((x) => x.got !== 'got').map((x) => x.area))
    for (const p of d.skills.hx?.change ?? []) for (const a of p.areas ?? []) if (!areas.has(a)) out.push(`hx: area "${a}" has nothing not asked`)
  }
  for (const s of [d.visit.opening, d.visit.oneThing, ...d.visit.chain.map((c) => c.text)]) out.push(...textIssues('visit', s))
  // 24 Nov: "Consider" opened nearly every do-line. One per skill at most, and only where he hints.
  for (const [k, f] of Object.entries(d.skills)) {
    const hinted = ['dm', 'mg', 'doc'].includes(k)
    const n = f.change.filter((p) => /\bconsider\b/i.test(p.do)).length
    if (n > (hinted ? 1 : 0)) out.push(`${k}: “Consider” ${n} times; ${hinted ? 'once at most, vary the way in ("Look back at…", "Think about…", "Ask yourself…")' : 'this skill names the answer, so say it straight'}`)
  }
  out.push(...repeatsIn([{ where: 'visit', text: d.visit.opening }, ...Object.entries(d.skills).flatMap(([k, f]) => [{ where: `${k} read`, text: f.read }, ...f.change.map((p, i) => ({ where: `${k} point ${i + 1}`, text: `${p.text} ${p.why} ${p.do}` })), { where: `${k} recommendation`, text: f.next }])]))
  return out
}

/* ---------- The walkthrough's fixed leads (24 Nov) ----------
   Heard in one sitting, six skills that all open "On X, you scored N%" and six recommendations that all open with the
   same eleven words sound generated. So each skill has its own. Code says the score lead; the script skill starts each
   `.next` with that skill's recommendation lead. The same lists as src/data/profSpoken.ts; change both. */
export const SCORE_LEADS = {
  hx: (n) => `On history taking, you scored ${n}%.`,
  ex: (n) => `Your physical exam came to ${n}%.`,
  dm: (n) => `For decision making, you scored ${n}%.`,
  mg: (n) => `Management was ${n}%.`,
  tx: (n) => `On treatment, you scored ${n}%.`,
  doc: (n) => `Your documentation came to ${n}%.`,
}
export const NEXT_LEADS = {
  hx: 'In the future, my recommendation for you would be to ',
  ex: 'In your next visits, I’d like you to ',
  dm: 'My recommendation here is to ',
  mg: 'From here on, I’d ask you to ',
  tx: 'When you prescribe, my recommendation is to ',
  doc: 'For your charts, my recommendation is to ',
}
/** Code's own lines, the same for every patient. */
export const PREAMBLE = (intro, first) => `${intro} I’ve gone through your visit with ${first}.`
export const ONE_THING = (rule) => `I’d put one recommendation ahead of the others. ${rule}`

export function validateScript(sc, d) {
  const out = []
  const need = ['visit.opening', ...Object.entries(d.skills).flatMap(([k, f]) => [`${k}.read`, ...f.change.map((_, i) => `${k}.${i + 1}`), `${k}.next`])]
  const have = sc.lines.map((l) => l.step)
  for (const s of need) if (!have.includes(s)) out.push(`${s}: no line`)
  for (const l of sc.lines) {
    out.push(...textIssues(l.step, l.say, { spoken: true }))
    if (l.say.length > 600) out.push(`${l.step}: over 600 characters; say less`)
    // 20 Nov: My recommendation is one run-on sentence. 24 Nov: with its own skill's lead (NEXT_LEADS), never the same six times.
    if (l.step.endsWith('.next')) {
      const lead = NEXT_LEADS[l.step.split('.')[0]]
      const say = l.say.trim().replace(/\b(e\.g|i\.e)\./g, '')
      if (!say.startsWith(lead) || !/^[^.?]*[.?]$/.test(say)) out.push(`${l.step}: one sentence starting "${lead.trim()}"`)
    }
    if (/\(|\)|\/|•|→|×/.test(l.say)) out.push(`${l.step}: brackets, slashes, bullets or symbols don’t read aloud`)
  }
  out.push(...repeatsIn(sc.lines.map((l) => ({ where: l.step, text: l.step.endsWith('.next') ? l.say.slice((NEXT_LEADS[l.step.split('.')[0]] ?? '').length) : l.say }))))
  return out
}

/* ---------- Readings (20 Nov) ---------- */
/** The only sites the professor may recommend from. Same list as src/data/reading.ts TRUSTED; change both. */
export const TRUSTED = ['nih.gov', 'medlineplus.gov', 'cdc.gov', 'who.int', 'mayoclinic.org', 'nice.org.uk', 'cochranelibrary.com',
  'merckmanuals.com', 'aafp.org', 'nejm.org', 'thelancet.com', 'bmj.com', 'jamanetwork.com', 'cmaj.ca', 'nature.com', 'doi.org', 'ichd-3.org']
export const isTrusted = (url) => {
  try { const u = new URL(url); const h = u.hostname.replace(/^www\./, ''); return u.protocol === 'https:' && TRUSTED.some((d) => h === d || h.endsWith('.' + d)) } catch { return false }
}
/** Checks the per-visit readings. Whether each link opens is the pipeline's fetch, not this. */
export function validateReadings(r) {
  const out = []
  if (!r?.lead?.trim()) out.push('lead: missing')
  if (!Array.isArray(r?.picks) || r.picks.length < 1 || r.picks.length > 3) out.push('picks: one to three')
  for (const [i, p] of (r?.picks ?? []).entries()) {
    for (const f of ['kind', 'title', 'source', 'url', 'why', 'say']) if (!p[f]?.trim?.()) out.push(`pick ${i + 1}: ${f} missing`)
    if (p.url && !isTrusted(p.url)) out.push(`pick ${i + 1}: ${p.url} is not https on a trusted site`)
    out.push(...textIssues(`pick ${i + 1}.why`, p.why ?? ''), ...textIssues(`pick ${i + 1}.say`, p.say ?? '', { spoken: true }))
    if (/picked by/i.test(`${p.why} ${p.say}`)) out.push(`pick ${i + 1}: first person, never "picked by"`)
  }
  return out
}

/* ---------- CLI ---------- */
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('scoring.mjs')) {
  const fs = await import('node:fs')
  const read = (p) => p && JSON.parse(fs.readFileSync(p, 'utf8'))
  const [cmd, a, b, c, e] = process.argv.slice(2)
  const show = (x) => console.log(JSON.stringify(x, null, 2))
  if (cmd === 'history') show(scoreHistory(read(a)))
  else if (cmd === 'doc') { const r = scoreDocumentation(read(a), read(b)); show({ total: r.total, parts: r.parts, items: r.items.map((i) => `${i.id}: ${i.status}`) }); show(validateDocJudgement(read(a), read(b))) }
  else if (cmd === 'check') show(validateDebrief(read(a), read(b), read(c), read(e)))
  else if (cmd === 'script') show(validateScript(read(a), read(b)))
  // node scoring.mjs style lines.json: the tells and repeats in any [{ where, text }] list (a debrief, a script, anything he says)
  else if (cmd === 'style') { const parts = read(a); show([...parts.flatMap((x) => tellsIn(x.where, x.text)), ...repeatsIn(parts)]) }
  else if (cmd) console.log('Unknown command. See the top of this file.')
}
