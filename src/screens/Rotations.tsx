// Rotations: Current rotation (path, all six patients, clickable map, reading) and All rotations (status, preview, switch).
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useApp, useView } from '../state/app'
import { Button, Icon, Segmented, Tabs, Tag } from '../components/basics'
import { PatientTile, PhasePath, type TileState } from '../components/Patient'
import { CompBars, Radar } from '../components/Radar'
import { PATIENTS, ROTATIONS, TARGET, best, doneCount, isOpen, overall, phaseBefore, phaseOf, phaseState, rotation, rotationScores, statusOf, targetFor } from '../data/catalog'
import { MATERIAL_ICONS, PHASE_ABOUT, materialsFor, splitMaterials } from '../data/content'
import { lookOf, rotationVars } from '../data/rotationLook'
import { RotationIcon } from '../components/RotationIcon'
import { Frame } from './Frame'
import { MapInfo } from '../components/MapInfo'
import { InfoTip, WithInfo } from '../components/InfoTip'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import rt from './rotations.module.css'

export function Rotations() {
  const { learner: l, go, setView } = useApp()
  const [tab, setTab] = useView<'current' | 'all'>('rotTab', 'current')
  const mapRef = useRef<HTMLElement>(null)
  const [chart, setChart] = useView<'radar' | 'bars'>('rotChart', 'radar')
  const r = rotation(l.current)
  const done = doneCount(l, r)
  const phases = phaseState(l, r)
  const nowIdx = phases.findIndex((p) => !p.complete)

  const statusText = (id: string, st: TileState) => {
    if (st === 'paused') return `Paused at ${l.paused?.where}`
    if (st === 'seen') { const b = best(l.attempts[id]); return `Best ${b ? overall(b.scores) : 0}% · ${l.attempts[id].length} ${l.attempts[id].length === 1 ? 'visit' : 'visits'}` }
    if (st === 'locked') return `Opens after ${phaseBefore(phaseOf(r.patients.indexOf(id))) ?? 'Baseline'}`
    if (st === 'premium') return 'Part of Premium'
    return 'Not met yet'
  }

  return (
    <Frame page="rotations" rotationId={tab === 'current' ? r.id : null} title={tab === 'current' ? <span className={sc.titleIcon}><RotationIcon src={lookOf(r.id).image} name={r.name} size={36} />{r.name}</span> : 'All rotations'}
      headerRight={tab === 'current' ? <Button variant="secondary" onClick={() => setView({ modal: 'covers', coversSeen: true })}>What this rotation covers</Button> : undefined}>
      <Tabs label="Rotations" value={tab} onChange={setTab} tabs={[{ id: 'current', label: 'Current rotation' }, { id: 'all', label: 'All rotations' }]} />
      {tab === 'current' ? (
        <>
          {l.certificates.includes(r.id) && (
            <section className={[u.card, u.cardLearn].join(' ')} aria-label="Rotation finished">
              <div className={u.row}><Tag tone="learn"><Icon name="check" size={12} stroke={3} />Certificate earned</Tag><Tag tone="perform"><Icon name="check" size={12} stroke={3} />On call</Tag></div>
              <h2 className={u.h2}>{r.name} is done, and you’re on call for it.</h2>
              <div className={u.actions}>
                <Button variant="learn" onClick={() => setTab('all')}>Choose your next rotation</Button>
                <Button variant="secondary" onClick={() => go('oncall')}>Open shifts</Button>
              </div>
            </section>
          )}
          <section className={[u.card, u.cardLearn].join(' ')} aria-labelledby="r-path">
            <div className={u.between}>
              <div>
                <h2 id="r-path" className={u.h2}>Your path</h2>
                <p className={u.sub}>{done} of 6 patients done. Each patient counts by your best attempt.</p>
              </div>
              <button type="button" className={u.link} onClick={() => { go('progress'); setTimeout(() => setView({ pgTab: 'patients', pgFilter: r.id }), 30) }}>All visits in {r.name}</button>
            </div>
            <div className={rt.path}><PhasePath arrive summary={`${done} of 6 patients done`} steps={phases.map((p, i) => ({ label: p.complete ? `${p.phase} · done` : p.total === 1 ? (i === nowIdx ? `${p.phase} · now` : p.phase) : i === nowIdx ? `${p.phase} · now · ${p.done} of ${p.total}` : `${p.phase} · ${p.done} of ${p.total}`, state: p.complete ? 'done' : i === nowIdx ? 'now' : 'next', filled: p.done, total: p.total, base: p.phase === 'Baseline', locked: l.plan === 'free' && i >= 2, info: { name: p.phase, text: PHASE_ABOUT[p.phase] } }))} /></div>
            <div className={[sc.phaseRow, sc.phaseRow4].join(' ')} data-tour="patients">
              {phases.map((ph, pi) => (
                <div key={ph.phase} className={[u.stackSm, ph.total > 1 ? sc.phaseWide : ''].join(' ')} data-tour-group={`phase-${pi}`}>
                  <h3 className={rt.phaseHead}>{ph.phase} · {ph.complete ? 'done' : `${ph.done} of ${ph.total}`}<InfoTip label={ph.phase}>{PHASE_ABOUT[ph.phase]}</InfoTip></h3>
                  <ul className={[sc.pair, ph.total === 1 ? sc.pairOne : ''].join(' ')}>
                    {ph.ids.map((id) => {
                      const st = statusOf(l, id) as TileState
                      return <PatientTile key={id} pt={PATIENTS[id]} state={st} statusText={statusText(id, st)} onOpen={() => go('patient', id)} compact index={r.patients.indexOf(id)} />
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>
          <div className={sc.grid}>
            <section ref={mapRef} className={[u.card, sc.mapCard].join(' ')} aria-labelledby="r-map" data-tour="map">
              <div className={sc.mapHead}>
                <div>
                  <h2 id="r-map" className={u.h2}><WithInfo label={`Your ${r.name} map`} info={<MapInfo score="Your best visit with each patient here, averaged." target={`${TARGET}% in all six earns the certificate.`} />} /></h2>
                  <p className={u.sub}>{done} of 6 patients combined, best visit each.</p>
                </div>
                <Segmented small tone="learn" label="Show competencies as" value={chart} onChange={setChart} options={[{ id: 'radar', label: 'Radar' }, { id: 'bars', label: 'Bars' }]} />
              </div>
              {!done ? <p className={u.empty}>Your scores appear here after you see {PATIENTS[r.patients[0]].name}.</p>
                : <div className={rt.chartStack}>
                    {/* 12 Nov (Samyak: same height for Radar and Bars, as on Home): both views sit in one grid cell and the
                        hidden one keeps its space, so the box is always the taller of the two; Bars spreads its rows to fill. */}
                    <div className={chart === 'radar' ? '' : rt.chartHidden} aria-hidden={chart !== 'radar'}>
                      <Radar target={targetFor(r.id)} scores={rotationScores(l, r)} simple epa maxWidth={400} onPick={(i) => setView({ panel: i, panelScope: r.id })} caption={`${r.name} competency map`} animKey={chart} />
                    </div>
                    <div className={chart === 'bars' ? '' : rt.chartHidden} aria-hidden={chart !== 'bars'}>
                      <CompBars fit scores={rotationScores(l, r)} onPick={(i) => setView({ panel: i, panelScope: r.id })} animKey={chart} />
                    </div>
                  </div>}
              <div className={rt.mapFoot}>
                {done > 0 && <p className={u.sub}>Click a skill to see which patients to see again.</p>}
                <button type="button" className={u.link} onClick={() => go('progress')}>Your map across all rotations</button>
              </div>
            </section>
            <ObjectivesCard objectives={r.objectives} mapRef={mapRef} onAll={() => setView({ modal: 'covers', coversSeen: true })} />
          </div>
          <section className={[u.card, u.cardTight].join(' ')} aria-labelledby="r-read" data-tour="reading">
            <div className={u.between}><h2 id="r-read" className={u.h3}>Reading and references</h2><button type="button" className={u.link} onClick={() => go('library')}>Open Library</button></div>
            <ul className={sc.grid4}>
              {splitMaterials(materialsFor(r)).study.map((m) => (
                <li key={m.title}><button type="button" className={sc.matItem} onClick={() => go('library')}>
                  <span className={sc.matKind}><Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} />{m.kind}</span>
                  <span className={sc.matTitle}>{m.title}</span><span className={sc.matNote}>{m.note}</span>
                </button></li>
              ))}
            </ul>
            {(() => {
              const refs = splitMaterials(materialsFor(r)).refs
              return refs.length > 0 && (
                <div className={sc.refs}>
                  <h3 className={sc.refsH}>References and papers <span className={u.cap}>· {refs.length}</span></h3>
                  <ol className={sc.refList}>
                    {refs.map((m) => (
                      <li key={m.title} className={sc.refItem}>
                        <Icon name={MATERIAL_ICONS.Reference} size={16} stroke={2} />
                        <span className={sc.refText}>
                          {m.url ? <a href={m.url} target="_blank" rel="noreferrer" className={sc.refTitle}>{m.title}</a> : <span className={sc.refTitle}>{m.title}</span>}
                          <span className={sc.refNote}>{m.note}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })()}
          </section>
        </>
      ) : (
        <>
          {l.plan === 'free' && <p className={u.soft}>On the free plan, the Baseline and Guided patients in every rotation are open. Supervised and Independent are part of Premium. <Button variant="link" onClick={() => go('plans')}>See plans</Button></p>}
          <ul className={sc.grid3}>
            {/* Order (11 Nov, Samyak): the current rotation; then ones started and not finished (most recent visit first);
                then completed ones (most recent first); then the rest A to Z. */}
            {ROTATIONS.filter((x) => isOpen(x) || x.id === l.current || doneCount(l, x) > 0 || l.certificates.includes(x.id)).sort((a, b) => {
              const last = (x: typeof a) => x.patients.flatMap((id) => (l.attempts[id] ?? []).map((t) => t.date)).sort().pop() ?? ''
              const finished = (x: typeof a) => l.certificates.includes(x.id)
              const rank = (x: typeof a) => (x.id === l.current ? 0 : finished(x) ? 2 : last(x) ? 1 : 3)
              return rank(a) - rank(b) || (rank(a) === 1 || rank(a) === 2 ? last(b).localeCompare(last(a)) : 0) || a.name.localeCompare(b.name)
            }).map((x) => {
              const d = doneCount(l, x)
              const current = x.id === l.current
              // Completed says so in words (11 Nov, Samyak: "let them know that they have completed this"); a completed
              // rotation is on shifts too, since the certificate puts the learner on call (13 Nov).
              const tag = l.certificates.includes(x.id) ? <><Tag tone="learn"><Icon name="check" size={12} stroke={3} />Completed</Tag><Tag tone="perform">On shifts</Tag></>
                  : current ? <Tag tone="learn">Current · {d} of 6</Tag>
                    : d ? <Tag tone="learn">In progress · {d} of 6</Tag> : <Tag tone="neutral">Not started</Tag>
              const hasPaused = l.paused && PATIENTS[l.paused.id].rotation === x.id && PATIENTS[l.paused.id].role === 'rotation'
              return (
                <li key={x.id} className={[u.card, sc.rotCard, current ? u.cardLearn : ''].join(' ')} style={rotationVars(x.id)}>
                  <div className={sc.rotHead}>
                    {lookOf(x.id).image
                      ? <span className={sc.rotImg}><RotationIcon src={lookOf(x.id).image} name={x.name} size={44} /></span>
                      : <RotationIcon src={null} name={x.name} size={64} />}
                    <div className={sc.rotStatus}>{tag}{current && l.certificates.includes(x.id) && <Tag tone="neutral">Current</Tag>}{hasPaused && <Tag tone="paused">Patient paused</Tag>}</div>
                  </div>
                  <h2 className={[u.h2, sc.rotName].join(' ')}>{x.name}</h2>
                  <p className={u.sub} style={{ flex: 1 }}>{x.blurb}</p>
                  <div className={u.actions} style={{ flexWrap: 'nowrap' }}>
                    {/* Critique 10 Nov: the bordered Preview outweighed the action; the action is the button now, Preview the link. */}
                    {current ? <Button variant="secondary" size="sm" onClick={() => setTab('current')}>Open</Button> : <Button variant="secondary" size="sm" onClick={() => setView({ modal: 'switch:' + x.id })}>Switch<span className="sr-only"> to {x.name}</span></Button>}
                    <Button variant="link" onClick={() => setView({ modal: 'preview:' + x.id })}>Preview<span className="sr-only">: {x.name}</span></Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </Frame>
  )
}

/** "What you'll practise" beside the rotation map (10 Nov, Samyak's comment: no awkward space at the bottom). Beside the
 *  map it shows as many objectives as fit the map's height, never fewer than four; stacked (phone) it shows four. The rest
 *  are behind All N objectives, which only shows when some are hidden. */
function ObjectivesCard({ objectives, mapRef, onAll }: { objectives: string[]; mapRef: RefObject<HTMLElement>; onAll: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const min = Math.min(4, objectives.length)
  const [count, setCount] = useState(min)
  useLayoutEffect(() => {
    const card = ref.current, map = mapRef.current
    if (!card || !map) return
    const fit = () => {
      const lis = [...card.querySelectorAll('ol > li')] as HTMLElement[]
      if (Math.abs(card.getBoundingClientRect().top - map.getBoundingClientRect().top) > 2) { setCount(min); return }
      // The map's own height: shrink this card to its minimum first, so the row isn't held open by it.
      lis.forEach((li, i) => { li.hidden = i >= min })
      const mapH = map.getBoundingClientRect().height
      lis.forEach((li) => { li.hidden = false })
      const top = card.getBoundingClientRect().top
      const olTop = lis[0]?.parentElement?.getBoundingClientRect().top ?? top
      const padB = parseFloat(getComputedStyle(card).paddingBottom) || 0
      let k = min
      for (let i = objectives.length; i >= min; i--) {
        const listH = i ? lis[i - 1].getBoundingClientRect().bottom - olTop : 0
        const link = i < objectives.length ? 44 + 14 : 0
        if ((olTop - top) + listH + link + padB <= mapH + 0.5) { k = i; break }
      }
      lis.forEach((li, i) => { li.hidden = i >= k })
      setCount(k)
    }
    fit()
    const ro = new ResizeObserver(() => fit())
    ro.observe(map)
    window.addEventListener('resize', fit)
    return () => { ro.disconnect(); window.removeEventListener('resize', fit) }
  }, [objectives, mapRef, min])
  return (
    <section ref={ref} className={u.card} aria-labelledby="r-obj">
      <h2 id="r-obj" className={u.h3}>What you’ll practise</h2>
      <ol className={u.bullets}>{objectives.map((o, i) => <li key={o} className={u.small} hidden={i >= count}>{o}</li>)}</ol>
      {count < objectives.length && <button type="button" className={u.link} onClick={onAll}>All {objectives.length} objectives</button>}
    </section>
  )
}
