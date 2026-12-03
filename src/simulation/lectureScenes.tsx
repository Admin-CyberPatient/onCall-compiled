// 3 Dec (Samyak: "We made stage show design for the basics of history taking… its not overboard and not too subtle. use
// that as the template for how the other animations should look like"): back from docs/dropped, now as scenes a briefing
// pack gives a slide (briefingEdits.ts SceneSpec). The eight below are `builtin`; the generic kinds further down (steps,
// chart, columns, alert, focus) draw the same panels from words the pack gives, so every rotation's slides can have one.
//
// Lecture scenes (Samyak, 30 Nov: "use Stage Show to add some visuals to these slides… do a better introduction to
// each slide"). Each slide can open on a short animated scene: the idea on the slide, shown happening in the visit the
// learner is in (the history chat, the patient chart), before the slide's points come in. The professor says the
// slide's first sentences over it (`lines`); the points take over when those sentences and the scene have both ended.
// Built with the Stage Show kit (./stageshow), in the simulation's own look.
//
// Every word on screen comes from the slide or doc 30's worked example (the 55-year-old man with chest pain), so the
// scenes need no sign-off of their own. History taking only for now; the other lectures have no scenes yet.
import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { Check as Tick, UserRound } from 'lucide-react'
import { Stage } from './stageshow/kit/stage'
import type { Act } from './stageshow/kit/act'
import { Collapse } from './stageshow/kit/motion/Collapse'
import { Count } from './stageshow/kit/motion/Count'
import { Check } from './stageshow/kit/parts/Check'
import { Field } from './stageshow/kit/controls/Field'
import { Button } from './stageshow/kit/controls/Button'
import { Badge } from './stageshow/kit/controls/Badge'
import { Bar } from './stageshow/kit/window'
import type { SceneItem, SceneSpec } from './briefingEdits'
import { Meter } from './stageshow/kit/parts/Meter'
import './lectureScenes.css'

export type SceneProps = { play: boolean; onDone: () => void }
export type SceneDef = { lines: number; label: string; Scene: (p: SceneProps) => JSX.Element }

/* ---------- The frame every scene shares ---------- */
function Scene<S extends object>({ play, onDone, initial, poster, script, h = 340, compactH = 420, children }: SceneProps & {
  initial: S; poster: S; script: (a: Act<S>) => Promise<void>; h?: number; compactH?: number
  children: (s: S, layout: 'wide' | 'compact') => ReactNode
}) {
  const done = useRef(onDone)
  done.current = onDone
  // The script runs once while he's talking; paused, the scene shows its last frame (the poster).
  const run = useMemo(() => async (a: Act<S>) => { await script(a); done.current() }, [script])
  return (
    <Stage
      width={720}
      height={h}
      compact={{ below: 560, width: 340, height: compactH }}
      initial={initial}
      poster={poster}
      script={play ? run : undefined}
      play="once"
      accent="var(--learn, #113358)"
      tokens={{ '--ss-font': 'var(--font, inherit)', '--ss-text-strong': '#1c2b3e', '--ss-text': '#4a5568', '--ss-text-faint': '#6b7280', '--ss-canvas': '#f3f3f3', '--ss-well': '#f3f3f3' } as Record<string, string>}
      className="oc-scn"
    >
      {(s, _rect, layout) => children(s, layout)}
    </Stage>
  )
}

/* ---------- The history chat, as the visit draws it ---------- */
type Msg = { me?: boolean; text: string }
function Chat({ msgs, shown, draft, typing, from = 0, className = '' }: { msgs: Msg[]; shown: number; draft: string; typing: boolean; from?: number; className?: string }) {
  return (
    <div className={`oc-scn-panel oc-scn-chat ${className}`}>
      <div className="oc-scn-head"><span>Take the history</span></div>
      <div className="oc-scn-thread">
        <div className="oc-scn-who"><span className="oc-scn-face oc-scn-face-l" aria-hidden="true"><UserRound size={18} strokeWidth={2.2} /></span><span>A 55-year-old man</span></div>
        <div className="oc-scn-msgs">
        {msgs.map((m, i) => (
          <Collapse key={i} open={i >= from && i < shown} reveal="drop" from="below">
            <div className={`oc-scn-msg${m.me ? ' oc-scn-me' : ''}`}>
              {!m.me && <span className="oc-scn-face" aria-hidden="true"><UserRound size={14} strokeWidth={2.2} /></span>}
              <span className="oc-scn-bub">{m.text}</span>
            </div>
          </Collapse>
        ))}
        </div>
      </div>
      <div className="oc-scn-compose">
        <Field value={draft} placeholder="Type a question" focused={typing} />
        <Button variant="primary" size="large">Ask</Button>
      </div>
    </div>
  )
}
type ChatS = { shown: number; draft: string; typing: boolean }
/** Types a question, sends it, and the patient answers (the question is message i, the answer i + 1). */
async function ask<S extends ChatS>(a: Act<S>, q: string, i: number) {
  a.put({ typing: true } as Partial<S>)
  await a.type('draft' as keyof S & string, q, { interval: 38 })
  await a.wait(220)
  a.put({ draft: '', typing: false, shown: i + 1 } as Partial<S>)
  await a.wait(700)
  a.put({ shown: i + 2 } as Partial<S>)
  await a.wait(450)
}

/* ---------- 1. Why the history comes first ---------- */
const S1_MSGS: Msg[] = [{ me: true, text: 'What brought you here today?' }, { text: 'Chest pain, for two hours.' }]
type S1 = ChatS & { fill: boolean }
const s1 = async (a: Act<S1>) => {
  await a.wait(500)
  await ask(a, S1_MSGS[0].text, 0)
  await a.wait(300)
  a.put({ fill: true })
  await a.wait(2600)
}
function WhyHistory(p: SceneProps) {
  return (
    <Scene<S1> {...p} h={290} compactH={450} initial={{ shown: 0, draft: '', typing: false, fill: false }} poster={{ shown: 2, draft: '', typing: false, fill: true }} script={s1}>
      {(s) => (
        <div className="oc-scn-two">
          <Chat msgs={S1_MSGS} shown={s.shown} draft={s.draft} typing={s.typing} />
          <div className="oc-scn-panel oc-scn-share" data-on={s.fill || undefined}>
            <div className="oc-scn-head"><span>What a diagnosis rests on</span></div>
            <div className="oc-scn-share-body">
              <span className="oc-scn-big">Up to 70–80%</span>
              <span className="oc-scn-sub">can come from the history</span>
              <Meter value={s.fill ? 76 : 0} className="oc-scn-split" />
              <span className="oc-scn-key"><b>The history</b><Bar w={70} h={6} r={3} tone={3} /></span>
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 2. From symptom to diagnosis ---------- */
const S2_MSGS: Msg[] = [{ me: true, text: 'What brought you here today?' }, { text: 'Chest pain.' }, { me: true, text: 'Does it spread to the arm, jaw or back?' }, { text: 'Yes, down my left arm.' }]
const CAUSES = ['Heart', 'Lungs', 'Gut', 'Muscles and bones', 'Psychological']
type S2 = ChatS & { causes: number; ranked: boolean }
const s2 = async (a: Act<S2>) => {
  await a.wait(400)
  await a.stagger(CAUSES, (_c, i) => a.put({ causes: i + 1 }), 120)
  await a.wait(700)
  await ask(a, S2_MSGS[2].text, 2)
  await a.wait(250)
  a.put({ ranked: true })
  await a.wait(2600)
}
function SymptomToDiagnosis(p: SceneProps) {
  return (
    <Scene<S2> {...p} h={390} compactH={560} initial={{ shown: 2, draft: '', typing: false, causes: 0, ranked: false }} poster={{ shown: 4, draft: '', typing: false, causes: 5, ranked: true }} script={s2}>
      {(s) => (
        <div className="oc-scn-two">
          <Chat msgs={S2_MSGS} shown={s.shown} draft={s.draft} typing={s.typing} />
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>Possible causes</span></div>
            <div className="oc-scn-causes" data-ranked={s.ranked || undefined}>
              {CAUSES.map((c, i) => (
                <Collapse key={c} open={i < s.causes} reveal="drop">
                  {i === 1 && <Collapse open={s.ranked}><span className="oc-scn-rule">Keep in mind</span></Collapse>}
                  <div className={`oc-scn-cause${i === 0 ? ' oc-scn-top' : ''}`}>
                    <span>{c}</span>
                    {i === 0 && <span className="oc-scn-badge" data-on={s.ranked || undefined}><Badge tone="accent">Most likely</Badge></span>}
                  </div>
                </Collapse>
              ))}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 3. The chief complaint ---------- */
const S3_MSGS: Msg[] = [{ me: true, text: 'What brought you here today?' }, { text: 'Chest pain, for two hours.' }]
type S3 = ChatS & { cc: string; writing: boolean }
const s3 = async (a: Act<S3>) => {
  await a.wait(500)
  await ask(a, S3_MSGS[0].text, 0)
  await a.wait(250)
  a.put({ writing: true })
  await a.type('cc', '“Chest pain, for two hours”', { interval: 34 })
  a.put({ writing: false })
  await a.wait(2400)
}
function ChiefComplaint(p: SceneProps) {
  return (
    <Scene<S3> {...p} h={290} compactH={450} initial={{ shown: 0, draft: '', typing: false, cc: '', writing: false }} poster={{ shown: 2, draft: '', typing: false, cc: '“Chest pain, for two hours”', writing: false }} script={s3}>
      {(s) => (
        <div className="oc-scn-two">
          <Chat msgs={S3_MSGS} shown={s.shown} draft={s.draft} typing={s.typing} />
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>Patient chart</span></div>
            <div className="oc-scn-form">
              <Field label="Chief complaint, in their words" value={s.cc} placeholder="" focused={s.writing} />
              <div className="oc-scn-ghost"><Bar w={130} h={6} r={3} tone={3} /><span className="oc-scn-ghost-box" /></div>
              <div className="oc-scn-ghost"><Bar w={90} h={6} r={3} tone={3} /><span className="oc-scn-ghost-box" /></div>
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 4. OLD CARTS ---------- */
const S4_MSGS: Msg[] = [
  { me: true, text: 'When did it start? Sudden or gradual?' }, { text: 'Suddenly, while I was walking.' },
  { me: true, text: 'Where is it?' }, { text: 'Behind my breastbone.' },
  { me: true, text: 'Does it spread anywhere?' }, { text: 'Down my left arm.' },
]
const PARTS = ['Onset', 'Location', 'Duration', 'Character', 'Radiation', 'Associated', 'Timing', 'Aggravating', 'Relieving', 'Severity']
type S4 = ChatS & { ticks: number[]; from: number }
const s4 = async (a: Act<S4>) => {
  await a.wait(400)
  const order = [0, 1, 4]
  for (let q = 0; q < 3; q++) {
    // The oldest exchange scrolls away as the third question goes in, so nothing is cut at the top.
    if (q === 2) a.put({ from: 2 })
    await ask(a, S4_MSGS[q * 2].text, q * 2)
    a.put({ ticks: order.slice(0, q + 1) })
    await a.wait(350)
  }
  await a.wait(2400)
}
function OldCarts(p: SceneProps) {
  return (
    <Scene<S4> {...p} h={360} compactH={580} initial={{ shown: 0, draft: '', typing: false, ticks: [], from: 0 }} poster={{ shown: 6, draft: '', typing: false, ticks: [0, 1, 4], from: 2 }} script={s4}>
      {(s) => (
        <div className="oc-scn-two">
          <Chat msgs={S4_MSGS} shown={s.shown} draft={s.draft} typing={s.typing} from={s.from} />
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>History of present illness</span><span className="oc-scn-count"><Count value={s.ticks.length} duration={400} /> of 10</span></div>
            <div className="oc-scn-parts">
              {PARTS.map((t, i) => {
                const on = s.ticks.includes(i)
                return (
                  <span key={t} className="oc-scn-part" data-on={on || undefined}>
                    <span className="oc-scn-tick" aria-hidden="true"><Tick size={12} strokeWidth={3} /></span>
                    <span><b>{t[0]}</b>{t.slice(1)}</span>
                  </span>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 5. Questions that tell causes apart ---------- */
const SORT = [
  { cause: 'Heart', q: 'Does exertion bring it on?' },
  { cause: 'Lungs', q: 'Do breathing or coughing make it worse?' },
  { cause: 'Gut', q: 'Is it related to meals?' },
  { cause: 'Muscles and bones', q: 'Can pressing on the chest reproduce it?' },
]
type S5 = { n: number }
const s5 = async (a: Act<S5>) => {
  await a.wait(500)
  for (let i = 1; i <= SORT.length; i++) { a.put({ n: i }); await a.wait(1300) }
  await a.wait(1800)
}
function CausesApart(p: SceneProps) {
  return (
    <Scene<S5> {...p} h={190} compactH={440} initial={{ n: 0 }} poster={{ n: 4 }} script={s5}>
      {(s) => (
        <div className="oc-scn-cols">
          {SORT.map((c, i) => (
            <div key={c.cause} className="oc-scn-panel oc-scn-col" data-on={i === s.n - 1 || undefined}>
              <div className="oc-scn-head"><span>{c.cause}</span></div>
              <div className="oc-scn-col-body">
                <Collapse open={i < s.n} reveal="drop"><span className="oc-scn-q">{c.q}</span></Collapse>
              </div>
            </div>
          ))}
        </div>
      )}
    </Scene>
  )
}

/* ---------- 6. The background ---------- */
const BG: { label: string; chips: string[] }[] = [
  { label: 'Past history', chips: ['High blood pressure', 'Diabetes'] },
  { label: 'Medicines', chips: [] },
  { label: 'Family', chips: ['Coronary disease'] },
  { label: 'Social', chips: ['Smoker'] },
]
const BG_ORDER: [number, number][] = [[0, 0], [0, 1], [2, 0], [3, 0]]
type S6 = { n: number }
const s6 = async (a: Act<S6>) => {
  await a.wait(600)
  for (let i = 1; i <= BG_ORDER.length; i++) { a.put({ n: i }); await a.wait(900) }
  await a.wait(2400)
}
function Background(p: SceneProps) {
  return (
    <Scene<S6> {...p} h={290} compactH={470} initial={{ n: 0 }} poster={{ n: 4 }} script={s6}>
      {(s) => (
        <div className="oc-scn-two oc-scn-wide-left">
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>Background</span></div>
            <div className="oc-scn-bg">
              {BG.map((r, ri) => (
                <div key={r.label} className="oc-scn-bg-row">
                  <span className="oc-scn-bg-l">{r.label}</span>
                  <span className="oc-scn-bg-v">
                    {r.chips.length === 0 && <><Bar w={84} h={6} r={3} tone={2} /><Bar w={56} h={6} r={3} tone={2} /></>}
                    {r.chips.map((c, ci) => {
                      const at = BG_ORDER.findIndex(([x, y]) => x === ri && y === ci)
                      return <span key={c} className="oc-scn-chip" data-on={at < s.n || undefined}>{c}</span>
                    })}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="oc-scn-panel oc-scn-stat">
            <div className="oc-scn-head"><span>Risk in the background</span></div>
            <span className="oc-scn-stat-n"><Count value={s.n} duration={450} /></span>
            <span className="oc-scn-sub">risk factors so far</span>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 7. Review of systems ---------- */
const SYSTEMS = ['General', 'Cardiovascular', 'Respiratory', 'Gastrointestinal', 'Genitourinary', 'Neurological', 'Musculoskeletal', 'Endocrine']
type S7 = { n: number; found: boolean }
const s7 = async (a: Act<S7>) => {
  await a.wait(500)
  for (let i = 1; i <= SYSTEMS.length; i++) {
    a.put({ n: i })
    await a.wait(i === 4 ? 300 : 260)
    if (i === 4) { a.put({ found: true }); await a.wait(1100) }
  }
  await a.wait(2200)
}
function ReviewOfSystems(p: SceneProps) {
  return (
    <Scene<S7> {...p} h={300} compactH={470} initial={{ n: 0, found: false }} poster={{ n: 8, found: true }} script={s7}>
      {(s) => (
        <div className="oc-scn-one">
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>Review of systems</span></div>
            <div className="oc-scn-ros">
              {SYSTEMS.map((t, i) => (
                <div key={t} className="oc-scn-ros-row" data-on={i < s.n || undefined}>
                  <Check on={i < s.n} size={14} />
                  <span>{t}</span>
                  {i === 3
                    ? <span className="oc-scn-found" data-on={s.found || undefined}><span className="oc-scn-chip" data-on>Nausea</span><span className="oc-scn-new">He hadn’t mentioned it</span></span>
                    : <Bar w={[60, 74, 50, 0, 66, 58, 70, 48][i]} h={6} r={3} tone={2} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- 8. Putting it together ---------- */
const SUMMARY = [
  { l: 'Chief complaint', v: 'Chest pain for two hours' },
  { l: 'The pain', v: 'Pressure behind the breastbone, spreading to the left arm, came on while walking' },
  { l: 'With it', v: 'Sweating and nausea' },
  { l: 'Background', v: 'High blood pressure, diabetes, a smoker, coronary disease in the family' },
]
const NEXT = ['Immediate assessment', 'ECG', 'Emergency management']
type S8 = { n: number; alarm: boolean; next: number }
const s8 = async (a: Act<S8>) => {
  await a.wait(400)
  for (let i = 1; i <= SUMMARY.length; i++) { a.put({ n: i }); await a.wait(750) }
  await a.wait(300)
  a.put({ alarm: true })
  await a.wait(900)
  for (let i = 1; i <= NEXT.length; i++) { a.put({ next: i }); await a.wait(260) }
  await a.wait(2600)
}
function PuttingTogether(p: SceneProps) {
  return (
    <Scene<S8> {...p} h={330} compactH={470} initial={{ n: 0, alarm: false, next: 0 }} poster={{ n: 4, alarm: true, next: 3 }} script={s8}>
      {(s) => (
        <div className="oc-scn-one">
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>For example: a 55-year-old man</span></div>
            <div className="oc-scn-sum">
              {SUMMARY.map((r, i) => (
                <div key={r.l} className="oc-scn-sum-row" data-on={i < s.n || undefined}>
                  <span className="oc-scn-bg-l">{r.l}</span><span>{r.v}</span>
                </div>
              ))}
              <Collapse open={s.alarm} reveal="drop">
                <div className="oc-scn-alarm" role="presentation">
                  <strong>Acute coronary syndrome must be considered urgently.</strong>
                  <span className="oc-scn-next">
                    {NEXT.map((t, i) => <span key={t} className="oc-scn-chip" data-on={i < s.next || undefined}>{t}</span>)}
                  </span>
                </div>
              </Collapse>
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- Generic scenes (3 Dec): the same panels, from the slide's own words ---------- */
type G = { n: number; typed: string[]; on: boolean }
const gInit = (items: SceneItem[]): G => ({ n: 0, typed: items.map(() => ''), on: false })
const gPoster = (items: SceneItem[]): G => ({ n: items.length, typed: items.map((x) => x.text ?? ''), on: true })
/** Long enough to read, short enough to sit under one sentence: about a second per item, typing at a steady pace. */
const typeInterval = (s: string) => Math.max(10, Math.min(32, 1500 / Math.max(1, s.length)))

/** Items tick off one by one, with a count in the head (like OLD CARTS). */
function Steps({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  const items = spec.items ?? []
  const script = useMemo(() => async (a: Act<G>) => {
    await a.wait(450)
    for (let i = 1; i <= items.length; i++) { a.put({ n: i }); await a.wait(items.length > 4 ? 700 : 950) }
    await a.wait(1800)
  }, [items.length])
  const two = items.length > 3
  const rows = two ? Math.ceil(items.length / 2) : items.length
  return (
    <Scene<G> {...p} h={74 + rows * 74} compactH={84 + items.length * 84} initial={gInit(items)} poster={gPoster(items)} script={script}>
      {(s) => (
        <div className="oc-scn-one oc-scn-fit">
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>{spec.head}</span><span className="oc-scn-count"><Count value={s.n} duration={400} /> of {items.length}</span></div>
            <div className={`oc-scn-steps${two ? ' oc-scn-steps2' : ''}`}>
              {items.map((x, i) => (
                <div key={i} className="oc-scn-step" data-on={i < s.n || undefined} data-now={i === s.n - 1 || undefined}>
                  <span className="oc-scn-tick" aria-hidden="true"><Tick size={12} strokeWidth={3} /></span>
                  <span className="oc-scn-step-t"><b>{x.label}</b>{x.text && <span>{x.text}</span>}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/** The patient chart, each field written in, in turn (like the chief complaint). */
function ChartScene({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  const items = spec.items ?? []
  const script = useMemo(() => async (a: Act<G>) => {
    await a.wait(400)
    for (let i = 0; i < items.length; i++) {
      a.put({ n: i + 1 })
      const full = items[i].text ?? ''
      const step = Math.max(1, Math.round(full.length / 40))
      for (let c = step; c < full.length + step; c += step) {
        const upTo = full.slice(0, c); a.put((st) => { const typed = [...st.typed]; typed[i] = upTo; return { typed } })
        await a.wait(typeInterval(full) * step)
      }
      await a.wait(350)
    }
    a.put({ on: true })
    await a.wait(1800)
  }, [items])
  return (
    <Scene<G> {...p} h={70 + items.length * 92} compactH={80 + items.length * 120} initial={gInit(items)} poster={gPoster(items)} script={script}>
      {(s) => (
        <div className="oc-scn-one oc-scn-fit">
          <div className="oc-scn-panel">
            <div className="oc-scn-head"><span>{spec.head ?? 'Patient chart'}</span>{s.on && <span className="oc-scn-saved"><Tick size={12} strokeWidth={3} />Saved</span>}</div>
            <div className="oc-scn-form oc-scn-chart">
              {items.map((x, i) => (
                <div key={i} className="oc-scn-fld" data-on={i < s.n || undefined} data-now={i === s.n - 1 && !s.on || undefined}>
                  <span className="oc-scn-fld-l">{x.label}</span>
                  <span className="oc-scn-fld-v">{s.typed[i]}{i === s.n - 1 && !s.on && <i className="oc-scn-caret" aria-hidden="true" />}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/** Two to four cards side by side, each lighting in turn as its line drops in (like the causes apart). */
function Columns({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  const items = spec.items ?? []
  const script = useMemo(() => async (a: Act<G>) => {
    await a.wait(450)
    for (let i = 1; i <= items.length; i++) { a.put({ n: i }); await a.wait(1150) }
    a.put({ on: true })
    await a.wait(1600)
  }, [items.length])
  return (
    <Scene<G> {...p} h={210} compactH={items.length > 2 ? 430 : 340} initial={gInit(items)} poster={gPoster(items)} script={script}>
      {(s) => (
        <div className="oc-scn-cols" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` } as CSSProperties}>
          {items.map((x, i) => (
            <div key={i} className="oc-scn-panel oc-scn-col" data-on={(!s.on && i === s.n - 1) || undefined}>
              <div className="oc-scn-head"><span>{x.label}</span></div>
              <div className="oc-scn-col-body">
                <Collapse open={i < s.n} reveal="drop">{x.text ? <span className="oc-scn-q">{x.text}</span> : <span />}</Collapse>
              </div>
            </div>
          ))}
        </div>
      )}
    </Scene>
  )
}

/** Urgent: a red banner, then what to act on dropping in as chips, with their lines (like the urgent warning). */
function Alert({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  // No head: the first item is the warning itself (its label in the banner, its line under it).
  const all = spec.items ?? []
  const lead = spec.head ? null : all[0]
  const items = lead ? all.slice(1) : all
  const script = useMemo(() => async (a: Act<G>) => {
    await a.wait(400)
    a.put({ on: true })
    await a.wait(800)
    for (let i = 1; i <= items.length; i++) { a.put({ n: i }); await a.wait(800) }
    await a.wait(1800)
  }, [items.length])
  const withText = items.some((x) => x.text)
  return (
    <Scene<G> {...p} h={(withText ? 110 + items.length * 52 : 150) + (lead?.text ? 30 : 0)} compactH={(withText ? 150 + items.length * 84 : 230) + (lead?.text ? 60 : 0)} initial={gInit(items)} poster={gPoster(items)} script={script}>
      {(s) => (
        <div className="oc-scn-one oc-scn-fit">
          <div className="oc-scn-panel">
            <div className="oc-scn-sum">
              <Collapse open={s.on} reveal="drop">
                <div className="oc-scn-alarm" role="presentation">
                  <strong>{spec.head ?? lead?.label}</strong>
                  {lead?.text && <span className="oc-scn-alarm-t">{lead.text}</span>}
                  {!withText && <span className="oc-scn-next">{items.map((x, i) => <span key={i} className="oc-scn-chip" data-on={i < s.n || undefined}>{x.label}</span>)}</span>}
                </div>
              </Collapse>
              {withText && items.map((x, i) => (
                <div key={i} className="oc-scn-sum-row oc-scn-alert-row" data-on={i < s.n || undefined}>
                  <span className="oc-scn-chip" data-on={i < s.n || undefined}>{x.label}</span><span>{x.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/** One idea: its label lands, then its line comes in word by word, and the key word stays lit. */
function Focus({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  const it = (spec.items ?? [])[0] ?? { label: '' }
  const words = (it.text ?? '').split(/\s+/).filter(Boolean)
  const script = useMemo(() => async (a: Act<G>) => {
    await a.wait(400)
    a.put({ on: true })
    await a.wait(500)
    const step = Math.max(1, Math.round(words.length / 18))
    for (let i = step; i < words.length + step; i += step) { a.put({ n: Math.min(i, words.length) }); await a.wait(110 * step) }
    await a.wait(1800)
  }, [words.length])
  return (
    <Scene<G> {...p} h={210} compactH={330} initial={{ n: 0, typed: [], on: false }} poster={{ n: words.length, typed: [], on: true }} script={script}>
      {(s) => (
        <div className="oc-scn-one oc-scn-fit">
          <div className="oc-scn-panel oc-scn-focus">
            {spec.head && <div className="oc-scn-head"><span>{spec.head}</span></div>}
            <div className="oc-scn-focus-b">
              <span className="oc-scn-big" data-on={s.on || undefined}>{it.label}</span>
              <p className="oc-scn-words">{words.map((w, i) => <span key={i} data-on={i < s.n || undefined}>{w} </span>)}</p>
            </div>
          </div>
        </div>
      )}
    </Scene>
  )
}

/* ---------- Which scene a slide gets ---------- */
const BUILTIN: Record<string, (p: SceneProps) => JSX.Element> = {
  'why-history': WhyHistory, 'symptom-to-diagnosis': SymptomToDiagnosis, 'chief-complaint': ChiefComplaint, 'old-carts': OldCarts,
  'causes-apart': CausesApart, background: Background, 'review-of-systems': ReviewOfSystems, 'putting-together': PuttingTogether,
}
/** The History taking scenes' own lead-in, in sentences (30 Nov), when the pack doesn't say. */
const BUILTIN_LINES: Record<string, number> = { 'why-history': 2, 'old-carts': 2, 'causes-apart': 2 }
/** How many of the slide's first sentences he says over its scene. */
export const sceneLines = (spec: SceneSpec) => spec.lines ?? (spec.kind === 'builtin' ? BUILTIN_LINES[spec.name ?? ''] ?? 1 : 1)
/** A slide's scene. `play` false shows its last frame. */
export function SlideScene({ spec, ...p }: SceneProps & { spec: SceneSpec }) {
  if (spec.kind === 'builtin') { const B = BUILTIN[spec.name ?? '']; return B ? <B {...p} /> : null }
  if (spec.kind === 'chart') return <ChartScene spec={spec} {...p} />
  if (spec.kind === 'columns') return <Columns spec={spec} {...p} />
  if (spec.kind === 'alert') return <Alert spec={spec} {...p} />
  if (spec.kind === 'focus') return <Focus spec={spec} {...p} />
  return <Steps spec={spec} {...p} />
}
