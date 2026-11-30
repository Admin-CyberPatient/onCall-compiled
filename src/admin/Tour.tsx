// Show me around (Samyak, 10 Nov): the charge nurse's first-visit tip on each learner page, and the stops of her
// "Show me around" tour (where she points, in order, and what she says there). Add, edit, reorder or remove them.
// Learner-facing content, so edits go through review. Rule 28 (and 19 for time words).
import { useState } from 'react'
import { Icon, Segmented } from '../components/basics'
import { DEFAULT_TOUR, TOUR_PAGES, TOUR_PLACES, tourPlacesFor, type TourPage as TourPageContent, type TourStop } from '../data/content'
import { useAdmin } from './store'
import { Field, LearnerSees, ProblemList } from './parts'
import a from './admin.module.css'

const placeLabel = (id: string) => TOUR_PLACES.find((x) => x.id === id)?.label ?? id

export function TourPage() {
  const { content, problems, setTour, sendForReview } = useAdmin()
  const [page, setPage] = useState(TOUR_PAGES[0].id)
  const [shown, setShown] = useState(0)
  const all = content.tour
  const t: TourPageContent = all[page] ?? { tip: '', stops: [] }
  const places = tourPlacesFor(page)
  const unused = places.filter((x) => !t.stops.some((s) => s.target === x.id))
  const ps = problems.filter((p) => p.field === 'tour')
  const here = ps.filter((p) => p.page === page)
  const ch = content.changes.find((c) => c.area === 'Show me around')
  const pageLabel = TOUR_PAGES.find((x) => x.id === page)?.label ?? page

  const put = (next: TourPageContent) => setTour({ ...structuredClone(all), [page]: next })
  const setStops = (stops: TourStop[]) => { put({ ...t, stops }); setShown((i) => Math.min(i, Math.max(0, stops.length - 1))) }
  const move = (i: number, by: -1 | 1) => { const n = [...t.stops]; [n[i], n[i + by]] = [n[i + by], n[i]]; setStops(n); setShown(i + by) }
  const changedFromToday = JSON.stringify(t) !== JSON.stringify(DEFAULT_TOUR[page] ?? { tip: '', stops: [] })
  const stop = t.stops[Math.min(shown, t.stops.length - 1)]

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Show me around</h1>
          <p className={a.sub}>What the charge nurse says the first time a learner opens each page, and the stops of her “Show me around” tour.</p>
        </div>
        {ch && (ch.status === 'draft' || ch.status === 'returned') && <button type="button" className={a.secondary} onClick={() => sendForReview(ch.id)}>Send for review</button>}
        {ch && ch.status !== 'draft' && ch.status !== 'returned' && <span className={a.edited}>{ch.status === 'review' ? 'In review' : 'Approved, not published'}</span>}
      </div>

      <div className={a.tabScroll}>
        <Segmented<string> small label="Learner page" value={page} onChange={(v) => { setPage(v); setShown(0) }}
          options={TOUR_PAGES.map((x) => {
            const n = all[x.id]?.stops.length ?? 0
            const bad = ps.some((p) => p.page === x.id && p.level === 'block')
            return { id: x.id, label: <>{x.label} <span className={a.tabCount}>{bad ? '!' : n}</span></> }
          })} />
      </div>

      <div className={a.split}>
        <div className={a.stackLg}>
          <div className={a.formCard}>
            <div className={a.fieldHead}><h2 className={a.h2}>First-visit tip</h2><LearnerSees /></div>
            <Field label={`What she says the first time a learner opens ${pageLabel}`} id="tr-tip" hint="Shows once, in a bubble beside her. Leave empty for no tip. Up to 120 characters.">
              <textarea id="tr-tip" className={[a.textarea, t.tip.trim().length > 120 ? a.inputWarn : ''].join(' ')} rows={2} value={t.tip} onChange={(e) => put({ ...t, tip: e.target.value })} />
            </Field>
          </div>

          <div className={a.formCard}>
            <div className={a.fieldHead}><h2 className={a.h2}>Tour stops</h2><LearnerSees /></div>
            <p className={a.hint}>In order. She highlights each place and says the line. Places marked “desktop only” are hidden on phones, so the tour skips them there.</p>
            {t.stops.length === 0 && <p className={a.missing}>No tour on {pageLabel}. Learners don’t see “Show me around” here.</p>}
            <ol className={a.tourStops}>
              {t.stops.map((s, i) => {
                const options = places.filter((x) => x.id === s.target || !t.stops.some((y) => y.target === x.id))
                const known = places.some((x) => x.id === s.target)
                return (
                  <li key={i} className={[a.tourStop, i === shown ? a.tourStopOn : ''].join(' ')} onFocus={() => setShown(i)}>
                    <span className={a.objNum} aria-hidden="true">{i + 1}</span>
                    <div className={a.tourStopFields}>
                      <label className={a.selectLabel}><span>Points at</span>
                        <select className={a.selectSm} value={s.target} onChange={(e) => setStops(t.stops.map((x, k) => (k === i ? { ...x, target: e.target.value } : x)))}>
                          {!known && <option value={s.target}>{placeLabel(s.target)} (not on this page)</option>}
                          {options.map((x) => <option key={x.id} value={x.id}>{x.label}{x.desktop ? ' (desktop only)' : ''}</option>)}
                        </select>
                      </label>
                      <textarea className={[a.textarea, s.text.trim().length > 140 ? a.inputWarn : ''].join(' ')} rows={2} value={s.text} aria-label={`Stop ${i + 1}: what she says`} placeholder="What she says here"
                        onChange={(e) => setStops(t.stops.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)))} />
                    </div>
                    <span className={a.objActions}>
                      <button type="button" className={a.move} aria-label={`Move stop ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}><Icon name="M6 15l6-6 6 6" size={16} /></button>
                      <button type="button" className={a.move} aria-label={`Move stop ${i + 1} down`} disabled={i === t.stops.length - 1} onClick={() => move(i, 1)}><Icon name="down" size={16} /></button>
                      <button type="button" className={a.move} aria-label={`Remove stop ${i + 1}`} onClick={() => setStops(t.stops.filter((_, k) => k !== i))}><Icon name="close" size={16} /></button>
                    </span>
                  </li>
                )
              })}
            </ol>
            <div className={a.row}>
              <button type="button" className={a.secondary} disabled={!unused.length} onClick={() => { setStops([...t.stops, { target: unused[0].id, text: '' }]); setShown(t.stops.length) }}>
                <Icon name="M12 5v14M5 12h14" size={16} />Add a stop
              </button>
              {!unused.length && <span className={a.hint}>Every place on this page has a stop.</span>}
              {changedFromToday && <button type="button" className={a.linkBtn} onClick={() => { put(structuredClone(DEFAULT_TOUR[page] ?? { tip: '', stops: [] })); setShown(0) }}>Go back to today’s {pageLabel} tour</button>}
            </div>
            <p className={a.hint}>Need a place that isn’t listed? The developers add it to the page first (a <code>data-tour</code> anchor), then it appears here.</p>
          </div>
        </div>

        <aside className={a.sideCard} aria-labelledby="tr-prev">
          <h2 id="tr-prev" className={a.h2}>Preview</h2>
          {t.tip.trim() && (
            <>
              <h3 className={a.h3}>First visit</h3>
              <div className={a.tourPreview}>
                <img src="nurse-avatar.png" alt="" className={a.tourAvatar} />
                <p className={a.tourBubble}>{t.tip}</p>
              </div>
            </>
          )}
          {stop && (
            <>
              <h3 className={a.h3}>Show me around</h3>
              <div className={a.tourPreview}>
                <img src="nurse-avatar.png" alt="" className={a.tourAvatar} />
                <div>
                  <p className={a.tourCount}>{t.stops.indexOf(stop) + 1} of {t.stops.length} · {placeLabel(stop.target)}</p>
                  <p className={a.tourText}>{stop.text || <span className={a.muted}>No line yet</span>}</p>
                </div>
              </div>
              <div className={a.row}>
                <button type="button" className={a.move} aria-label="Previous stop" disabled={shown === 0} onClick={() => setShown(shown - 1)}><Icon name="back" size={16} /></button>
                <button type="button" className={a.move} aria-label="Next stop" disabled={shown >= t.stops.length - 1} onClick={() => setShown(shown + 1)}><Icon name="arrow" size={16} /></button>
              </div>
            </>
          )}
          {!t.tip.trim() && !stop && <p className={a.hint}>Nothing on {pageLabel} yet.</p>}
          <p className={a.hint}>The learner site shows these on load. Turn tips on again under the learner’s Settings to see them.</p>
          <h3 className={a.h3}>Checks</h3>
          {here.length ? <ProblemList ps={here} compact /> : <p className={a.ok}><Icon name="check" size={14} />{pageLabel} is all clear.</p>}
          {ps.length > here.length && <p className={a.hint}>Other pages have {ps.length - here.length} more.</p>}
        </aside>
      </div>
    </div>
  )
}
