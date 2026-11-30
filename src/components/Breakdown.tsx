// Debrief › Breakdown. Rebuilt 12 Nov on CyberPatient's live feedback page (Samyak, /impeccable: "follow that… what
// our current system looks like… a breakdown is about clearly understanding what they did and what they were expected
// to do. I don't want them to infer something which can be easily shown to them").
// Left: the 6 skills, a bar to the target, how many to fix. Right: the chosen skill as two lists side by side, the way
// the live page does it: Your selections, and Correct answers. Every item that doesn't match says so in words that point
// at the other list ("Not in the correct answers", "Not in your selections"), so nothing has to be worked out.
// A filter (All · Correct · To fix) narrows both lists. History taking has its own two lists: the questions you asked
// (All · Required · Relevant · Irrelevant, as on the live page) and the case's required questions.
import { useState, type ReactNode } from 'react'
import type { BComp, BGroup, Mark } from '../data/breakdowns'
import { Icon, Segmented } from './basics'
import { HistoryLists, type HQ, type HReq } from './HistoryReview'
import b from './breakdown.module.css'

/** One item in either list. ok: matches the other list. word: the status, in words, when it doesn't. */
interface Pick { id: string; text: string; ok: boolean; word?: string; tone?: 'wrong' | 'warn'; note?: string; unsafe?: boolean; unscored?: boolean; swap?: boolean; fair?: boolean }

/** Splits a group into the two lists. A wrong choice sits in Your selections; the answer it should have been sits in
 *  Correct answers. An option the learner rightly left out ('right') is in neither, as on the live page. */
export function listsOf(g: BGroup): { yours: Pick[]; key: Pick[] } {
  const yours: Pick[] = []
  const key: Pick[] = []
  // 17 Nov (Samyak: "for differential diagnosis, we have 4 options and they have to select 3, so the feedback about
  // missing one does not work here"): the learner picks exactly three, so a wrong pick took the place of a right one.
  // Each wrong pick is paired with a missed answer (in order) and they read as one swap, not two mistakes.
  const items = pairSwaps(g)
  for (const x of items) {
    const id = x.id ?? x.text
    const m: Mark = x.mark
    if (m === 'done') { yours.push({ id, text: x.text, ok: true }); key.push({ id, text: x.text, ok: true }) }
    else if (m === 'alt') yours.push({ id, text: x.text, ok: true, word: 'Accepted alternative', note: x.note })
    else if (m === 'wrong') {
      yours.push({ id, text: x.text, ok: false, word: 'Incorrect', tone: 'wrong', note: x.note, unsafe: x.unsafe, swap: !!x.should && isPickThree(g) })
      if (x.should) key.push({ id: id + '·key', text: x.should, ok: false, word: isPickThree(g) ? `In place of ${x.text}` : 'Not in your selections', tone: 'warn', swap: isPickThree(g) })
    } else if (m === 'extra' && x.fair) yours.push({ id, text: x.text, ok: true, word: 'Makes sense · not scored', note: x.note, fair: true })
    else if (m === 'extra') yours.push({ id, text: x.text, ok: false, word: x.tag === 'Not needed' ? 'Not needed for this patient' : 'Not in the correct answers', tone: 'warn', note: x.note, unsafe: x.unsafe, unscored: x.unscored })
    else if (m === 'missed') key.push({ id, text: x.text, ok: false, word: 'Not in your selections', tone: x.unsafe ? 'wrong' : 'warn', note: x.note, unsafe: x.unsafe })
  }
  const first = (a: Pick[]) => [...a.filter((p) => !p.ok), ...a.filter((p) => p.ok)]
  return { yours: first(yours), key: first(key) }
}

/** Groups where the learner picks a fixed number of answers (the differential: three). */
export const isPickThree = (g: BGroup) => /^Differential diagnosis/i.test(g.title)
/** In a pick-three group, gives each wrong pick without a `should` the next missed answer as its `should`, and drops
 *  that missed row. Other groups are unchanged. */
export function pairSwaps(g: BGroup): BGroup['items'] {
  if (!isPickThree(g)) return g.items
  const misses = g.items.filter((x) => x.mark === 'missed')
  const used = new Set<string>()
  const out = g.items.map((x) => {
    if (x.mark !== 'wrong' || x.should) return x
    const m = misses.find((y) => !used.has(y.text))
    if (!m) return x
    used.add(m.text)
    return { ...x, should: m.text }
  })
  return out.filter((x) => !(x.mark === 'missed' && used.has(x.text)))
}

/** A skill whose groups are question lists (History taking from the case key): read as questions, not selections. */
export const isQuestions = (c: BComp) => c.groups.some((g) => /^Required questions/i.test(g.title))

/** History taking from the case key (no recorded conversation): the questions asked, and the required ones. */
export function historyOf(c: BComp): { qs: HQ[]; req: HReq[] } {
  const qs: HQ[] = []
  const req: HReq[] = []
  for (const g of c.groups) {
    const kind = /^Required/i.test(g.title) ? 'required' : /^Relevant/i.test(g.title) ? 'relevant' : 'irrelevant'
    for (const x of g.items) {
      if (x.mark === 'done' || x.mark === 'alt') qs.push({ q: x.text, tag: kind, issues: [] })
      else if (x.mark === 'extra' || x.mark === 'wrong') qs.push({ q: x.text, tag: 'irrelevant', issues: [], note: x.note })
      if (kind === 'required' && (x.mark === 'done' || x.mark === 'missed')) req.push({ text: x.text, status: x.mark === 'done' ? 'asked' : 'missed', turns: [], note: x.mark === 'missed' ? x.note : undefined })
    }
  }
  return { qs, req }
}

export function fixCount(c: BComp): number {
  if (isQuestions(c)) { const h = historyOf(c); return h.req.filter((r) => r.status !== 'asked').length + h.qs.filter((q) => q.tag === 'irrelevant').length }
  return c.groups.reduce((n, g) => { const l = listsOf(g); return n + l.yours.filter((p) => !p.ok).length + l.key.filter((p) => !p.ok && !p.swap).length }, 0)
}

// The takeaway without what the heading already says (the score, "one thing to fix", "at target").
const plain = (t: string) => {
  const w = t.replace(/^\d+%: /, '').replace(/^at target\. /i, '').replace(/^(one|two|three|four|five|\d+) things? to fix\. /i, '').replace(/^Missed: /, 'To fix: ')
  return w.charAt(0).toUpperCase() + w.slice(1)
}

type Show = 'all' | 'ok' | 'fix'

interface Props {
  names: string[]
  comps: BComp[]
  scores: (number | null)[]
  target: number
  /** Competencies from this index on are locked (free plan). */
  lockedFrom?: number
  onUnlock?: () => void
  /** 12 Nov: History taking reviewed from a recorded conversation replaces the lists for skill 0, with its own count. */
  history?: ReactNode
  historyFix?: number
  /** The chosen skill, when the page controls it. */
  selected?: number
  onSelect?: (i: number) => void
  /** The patient's first name, for the history feedback. */
  patient?: string
}

function List({ title, items, empty }: { title: string; items: Pick[]; empty: string }) {
  return (
    <section className={b.list} aria-label={title}>
      <h4 className={b.lHead}>{title}</h4>
      {items.length ? (
        <ul className={b.items}>
          {items.map((p) => (
            <li key={p.id} className={[b.item, p.ok ? b.ok : p.tone === 'wrong' ? b.wrong : b.warn].join(' ')}>
              <span className={b.mark} aria-hidden="true"><Icon name={p.ok ? 'check' : p.tone === 'wrong' ? 'close' : 'info'} size={12} stroke={2.75} /></span>
              <div className={b.iBody}>
                <span className={b.iText}>{p.text}</span>
                {p.word && <span className={b.iWord}>{p.word}</span>}
                {p.note && !p.ok && <span className={b.iNote}>{p.note}</span>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p className={b.none}>{empty}</p>}
    </section>
  )
}

export function Breakdown({ names, comps, scores, target, lockedFrom = 99, onUnlock, history: historyView, historyFix, selected, onSelect, patient }: Props) {
  const lowest = scores.map((v, i) => ({ v: v ?? 101, i })).filter((x) => x.i < lockedFrom).sort((x, y) => x.v - y.v)[0]?.i ?? 0
  const [selLocal, setSelLocal] = useState(lowest)
  const sel = selected != null && selected < lockedFrom ? selected : selLocal
  const setSel = (i: number) => { setSelLocal(i); onSelect?.(i) }
  const [show, setShow] = useState<Show>('all')
  const c = comps[sel]
  const score = scores[sel]
  const next = sel + 1 < comps.length ? sel + 1 : null
  const go = (i: number) => (i >= lockedFrom ? onUnlock?.() : (setSel(i), setShow('all')))

  const lists = c.groups.map((g) => ({ title: g.title, ...listsOf(g) }))
  const okN = lists.reduce((n, l) => n + l.yours.filter((p) => p.ok).length, 0)
  const fixN = lists.reduce((n, l) => n + l.yours.filter((p) => !p.ok).length + l.key.filter((p) => !p.ok && !p.swap).length, 0)
  const keep = (a: Pick[]) => a.filter((p) => show === 'all' || (show === 'ok') === p.ok)
  const many = lists.length > 1

  let body: ReactNode
  if (sel === 0 && historyView) body = historyView
  else if (isQuestions(c)) { const h = historyOf(c); body = <HistoryLists qs={h.qs} req={h.req} opening={plain(c.takeaway)} patient={patient ?? 'the patient'} /> }
  else body = (
    <>
      <div className={b.filter}><Segmented small label="Show" value={show} onChange={(v) => setShow(v)} options={[
        { id: 'all', label: 'All' },
        { id: 'ok', label: `Correct (${okN})` },
        { id: 'fix', label: `To fix (${fixN})` },
      ]} /></div>
      <div className={b.groups} aria-live="polite">
        {lists.map((l) => (
          <section key={l.title} className={b.group} aria-label={many ? l.title : names[sel]}>
            {many && <h4 className={b.gTitle}>{l.title.replace(/ · .*$/, '')}</h4>}
            <div className={b.pair}>
              <List title={`Your selections (${l.yours.length})`} items={keep(l.yours)} empty={l.yours.length ? 'None here' : 'Nothing selected'} />
              <List title={`Correct answers (${l.key.length})`} items={keep(l.key)} empty={l.key.length ? 'None here' : 'None for this patient'} />
            </div>
          </section>
        ))}
      </div>
    </>
  )

  return (
    <div className={b.wrap}>
      <nav className={b.rail} aria-label="Skills">
        <ul>
          {comps.map((cc, i) => {
            const s = scores[i]
            const f = i === 0 && historyView && historyFix != null ? historyFix : fixCount(cc)
            const locked = i >= lockedFrom
            const meta = locked ? 'Premium' : f ? `${f} to fix` : s != null && s < target ? 'Under target' : 'Nothing to fix'
            return (
              <li key={names[i]}>
                <button type="button" className={[b.railBtn, i === sel ? b.railOn : ''].join(' ')} aria-current={i === sel ? 'true' : undefined} onClick={() => go(i)}>
                  <span className={b.railName}>{names[i]}</span>
                  <span className={b.railScore}>{locked ? <Icon name="lock" size={14} /> : s == null ? '–' : s + '%'}</span>
                  {/* 12 Nov (Samyak): the score against the target. */}
                  {!locked && s != null && <span className={b.railBar} aria-hidden="true"><span style={{ width: `${s}%` }} /><i style={{ left: `${target}%` }} /></span>}
                  <span className={b.railMeta}>{meta}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className={b.detail}>
        <header className={b.dHead}>
          <div className={b.dTitleRow}>
            <h3 className={b.dTitle}>{names[sel]}</h3>
            <p className={b.dScore}>{score == null ? 'Not tested' : <><strong>{score}%</strong> · target {target}%</>}</p>
          </div>
          {/* History taking: the professor's feedback opens with it, so it isn't said twice. */}
          {!(sel === 0 && historyView) && !isQuestions(c) && <p className={b.take}>{plain(c.takeaway)}</p>}
        </header>

        {body}

        {/* Free plan: no Next into a locked skill; the Premium button under the breakdown covers it. */}
        {next != null && next < lockedFrom && (
          <button type="button" className={b.next} onClick={() => go(next)}>Next: {names[next]}<Icon name="chevron" size={16} /></button>
        )}
      </div>
    </div>
  )
}
