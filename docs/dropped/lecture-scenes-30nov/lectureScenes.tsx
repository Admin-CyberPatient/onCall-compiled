// Lecture scenes (Samyak, 30 Nov: "use Stage Show to add some visuals to these slides… do a better introduction to
// each slide"). Each slide can open on a short animated scene: the idea on the slide, shown happening in the visit the
// learner is in (the history chat, the patient chart), before the slide's points come in. The professor says the
// slide's first sentences over it (`lines`); the points take over when those sentences and the scene have both ended.
// Built with the Stage Show kit (./stageshow), in the simulation's own look.
//
// Every word on screen comes from the slide or doc 30's worked example (the 55-year-old man with chest pain), so the
// scenes need no sign-off of their own. History taking only for now; the other lectures have no scenes yet.
import { useMemo, useRef, type ReactNode } from 'react'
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
            <div className="oc-scn-head"><span>A 55-year-old man</span></div>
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

/** Scenes by lecture, then by slide title. `lines`: how many of the slide's first sentences he says over it. */
const SCENES: Record<number, Record<string, SceneDef>> = {
  1: {
    'Why the history comes first': { lines: 2, label: 'Asking first', Scene: WhyHistory },
    'From symptom to diagnosis': { lines: 1, label: 'An answer narrows the causes', Scene: SymptomToDiagnosis },
    'The chief complaint': { lines: 1, label: 'In the patient’s words', Scene: ChiefComplaint },
    'The history of present illness: OLD CARTS': { lines: 2, label: 'Piece by piece', Scene: OldCarts },
    'Questions that tell causes apart': { lines: 2, label: 'One question, one cause', Scene: CausesApart },
    'The background': { lines: 1, label: 'The background adds up', Scene: Background },
    'Review of systems': { lines: 1, label: 'The safety net', Scene: ReviewOfSystems },
    'Putting it together': { lines: 1, label: 'The whole picture', Scene: PuttingTogether },
  },
}
export const sceneFor = (lecture: number, title: string): SceneDef | undefined => SCENES[lecture]?.[title]
/** Every scene with its slide title, in order (the dev gallery, scenes.html). */
export const allScenes = () => Object.values(SCENES).flatMap((byTitle) => Object.entries(byTitle).map(([title, d]) => ({ title, ...d })))
