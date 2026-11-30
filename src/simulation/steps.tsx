// One component per kind of step. Each renders the left task panel and the middle column (scene or results);
// the patient chart on the right is rendered by the shell.
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './icons'
import { reply, replyToSpeech } from './aiPatient'
import { LANG_KEY, hush, resolveLang, speak, useTalk } from './voiceTalk'
import {
  CASE, EXAM, FREQ_OPTIONS, FREQ_ROWS, INPUTS, LABS, FREQ_LABEL, MEDS, MED_FREQ, PATIENT, STEPS, podOf,
  type ExamTool, type Lip, type OrderCategory, type Scene as SceneId, type Step,
} from './data'
import { modeFor, useCopy, useSim, yours, type InputOrder, type MedOrder } from './state'
import { DcStage, TalkingPatient } from './stage'
import { ToolExamDc } from './toolExamDc'
import { useToolTip } from './toolTip'
import { VitalCard, type Reading } from './vitalCard'
import { toolName } from './toolNames'
import { TriesNote, prof, setProfCall, useTries } from './professor'
import { ReportFlag, noteAction, type ReportTarget } from './report'
import { CONT_TIMES, MON_NAME, MON_TIMES, MON_UNIT, monReading, outOfRange } from './autoNote'

type Done = (value: unknown) => void
type Kind<K extends Step['kind']> = Extract<Step, { kind: K }>

/* ---------- Shared pieces ---------- */
/** The Repeat strip (RPO) a hospital-day page shows at the top of its own panel. */
const RpoSlot = createContext<{ title: string; node: ReactNode } | null>(null)
export function Panel({ title, children, footer, wide, className = '' }: { title: string; children: ReactNode; footer?: ReactNode; wide?: boolean; className?: string }) {
  const c = useCopy()
  const slot = useContext(RpoSlot)
  return (
    <section className={`cp-panel ${wide ? 'cp-wide' : ''} ${className}`}>
      <h2 className="cp-panel-h">{c(title) || ' '}</h2>
      <div className="cp-panel-b">{slot && slot.title === title && slot.node}{children}</div>
      {footer && <div className="cp-panel-f">{footer}</div>}
    </section>
  )
}

type Caption = { q: string; a: string; lip?: Lip; n?: number }
/* The patient from History taking stands in for the doctor pictures and the exam's sitting view on every other
   step (Samyak, 25 Nov), so the checks and orders keep him in the middle column. */
const TALK_SCENE: SceneId = CASE.steps.find((s) => s.kind === 'history')?.scene ?? 'doctor'
const shownScene = (scene: SceneId): SceneId => scene === 'doctor' || scene === 'doctor-talking' || scene === 'dc-sit' ? TALK_SCENE : scene
export function Scene({ scene: asked, caption, children, report }: { scene: SceneId; caption?: Caption | null; children?: ReactNode; report?: ReportTarget }) {
  const scene = shownScene(asked)
  return (
    <div className={`cp-scene ${scene.startsWith('dc-') ? 'dc-scene' : ''}`}>
      {scene === 'dc-talk' ? <TalkingPatient lip={caption?.lip} nonce={caption?.n ?? 0} />
        : scene === 'dc-sit' ? <DcStage view="situp" />
        : <img src={`sim/${scene}.jpg`} alt="" />}
      {children}
      {caption && (
        // key: each new answer replays the bubble's arrival, even when the same question is asked again.
        <div className="cp-caption" aria-live="polite" key={caption.n ?? caption.q}>
          <p className="cp-caption-q"><span className="oc-only">You: </span>{caption.q}</p>
          <p className="cp-caption-a">{caption.a}</p>
          {report && <ReportFlag className="oc-flag-cap" target={report} />}
        </div>
      )}
    </div>
  )
}

function Big({ children, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const c = useCopy()
  return <button type="button" className="cp-big" {...p}>{typeof children === 'string' ? c(children) : children}</button>
}

function Confirm({ what: w, onBack, onSubmit }: { what: string; onBack: () => void; onSubmit: () => void }) {
  const what = useCopy()(w)
  return (
    <div className="cp-confirm" role="alertdialog" aria-label={`Submit ${what}?`}>
      <span className="cp-confirm-i"><Icon name="warn" size={18} /></span>
      <div>
        <strong>Submit {what}?</strong>
        <p>You won't be able to return to this section after submitting.</p>
      </div>
      <button type="button" className="cp-btn cp-btn-ghost" onClick={onBack}>Go back</button>
      {/* v63: Finish can be held (the chart gate), so the question closes either way. */}
      <button type="button" className="cp-btn cp-btn-lime" onClick={() => { onSubmit(); onBack() }}>Submit</button>
    </div>
  )
}

export function Modal({ title, children, footer, onClose, bar }: { title: string; children: ReactNode; footer: ReactNode; onClose: () => void; bar?: boolean }) {
  const c = useCopy()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  // 26 Nov: drawn on the page itself, so a pop-up opened from the patient chart sits over the middle of the screen,
  // not inside the chart's column.
  return createPortal(
    <div className="cp-dim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`cp-modal ${bar ? 'cp-modal-bar' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="cp-modal-h">{c(title)}</h3>
        <button type="button" className="oc-only oc-x" aria-label="Close" onClick={onClose}><Icon name="x" size={20} /></button>
        <div className="cp-modal-b">{children}</div>
        <div className="cp-modal-f">{footer}</div>
      </div>
    </div>,
    document.body,
  )
}

function Radio({ name, label, checked, onChange, disabled }: { name: string; label: string; checked: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <label className="cp-radio">
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} />
      <span>{label}</span>
    </label>
  )
}

/* ---------- History taking ---------- */
const lower = (n: string) => n.charAt(0) + n.slice(1).toLowerCase()

export function HistoryStep({ step, done }: { step: Kind<'history'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const asked = (answers[step.id] as string[] | undefined) ?? []
  // 26 Nov (Samyak): Inquiry (a hospital day) is search only; there is no By topic.
  const inquiry = podOf(step.section) > 0
  const [view, setView] = useState<'cat' | 'search'>(inquiry ? 'search' : 'cat')
  const [cat, setCat] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [caption, setCaption] = useState<Caption | null>(null)
  const [confirm, setConfirm] = useState(false)
  const all = useMemo(() => step.categories.flatMap((c) => c.questions), [step])
  const oc = useSim().look === 'oncall'
  const ask = (q: { q: string; a: string; lip?: Lip }) => {
    setCaption({ ...q, n: Date.now() }) // n: asking again replays the answer
    noteAction(`Asked: ${q.q}`)
    if (!asked.includes(q.q)) setAnswer(step.id, [...asked, q.q])
  }
  const list = (qs: { q: string; a: string }[]) => (
    <ul className="cp-list">
      {qs.map((q) => (
        <li key={q.q}><button type="button" className={`cp-row ${asked.includes(q.q) ? 'cp-row-done' : ''}`} onClick={() => ask(q)}>
          {oc ? <span className="oc-row-t">{q.q}{asked.includes(q.q) && <small className="oc-ans">“{q.a}”</small>}</span> : q.q}
        </button></li>
      ))}
    </ul>
  )
  return (
    <>
      <Panel title={step.title} footer={
        <>
          {confirm && <Confirm what={podOf(step.section) ? 'Inquiry' : 'Patient History'} onBack={() => setConfirm(false)} onSubmit={() => done(asked)} />}
          <Big onClick={() => setConfirm(true)}>{podOf(step.section) ? 'Finish Inquiry' : 'Finish Patient History'}</Big>
        </>
      }>
        <p className="cp-help">{inquiry ? (oc ? 'Search for the questions that matter today.' : 'Search for the most relevant questions to ask your patient:') : oc ? 'Choose a topic, then the questions that matter for this patient.' : "Explore the question's categories below and determine the most relevant questions to ask your patient:"}</p>
        {!inquiry && <div className="cp-tabs2" role="tablist">
          <button type="button" role="tab" aria-selected={view === 'cat'} onClick={() => setView('cat')}>{oc ? 'By topic' : 'Category View'}</button>
          <button type="button" role="tab" aria-selected={view === 'search'} onClick={() => setView('search')}>{oc ? 'Search' : 'Search Question'}</button>
        </div>}
        <div className="cp-scroll">
          {view === 'search' ? (
            <>
              <label className="cp-search"><Icon name="search" size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to search" aria-label="Search question" /></label>
              {list(all.filter((q) => q.q.toLowerCase().includes(query.toLowerCase())))}
            </>
          ) : cat === null ? (
            <ul className="cp-cats">
              {step.categories.map((c, i) => (
                <li key={c.name}>
                  <button type="button" className="cp-cat" onClick={() => setCat(i)}>
                    <span className="cp-cat-i"><Icon name={c.icon} size={30} stroke={1.3} /></span>
                    <span>{oc ? lower(c.name) : c.name}{oc && <small>{c.questions.filter((q) => asked.includes(q.q)).length} of {c.questions.length} asked</small>}</span><Icon name="chevR" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <button type="button" className="cp-goback" onClick={() => setCat(null)}><Icon name="chevL" size={18} stroke={2.2} /> {oc ? 'All topics' : 'Go back'}</button>
              {oc && <h3 className="oc-cat-h">{lower(step.categories[cat].name)}</h3>}
              {list(step.categories[cat].questions)}
            </>
          )}
        </div>
      </Panel>
      <Scene scene={step.scene} caption={caption} report={caption ? { kind: 'answer', what: `his answer to “${caption.q}”`, shown: caption.a } : undefined} />
    </>
  )
}

/* ---------- AI history taking (24 Nov) ----------
   The second version of History Taking: the learner types (or, later, speaks) questions and the patient answers.
   Answers are still saved as the case questions they matched, so the chart and the feedback page work unchanged. */
const AI_LIMIT = 30
/** miss: he couldn't understand it and asked you to say it again; it doesn't count toward the limit (25 Nov). */
type Line = { who: 'you' | 'patient'; text: string; miss?: boolean }
const MISSED = /didn’t catch|not sure what you mean|ask that differently|ask me another way|say it again/i

function HistorySwitch({ step, done }: { step: Kind<'history'>; done: Done }) {
  return modeFor(step, useSim().historyMode) === 'ai' ? <AiHistoryStep step={step} done={done} /> : <HistoryStep step={step} done={done} />
}

export function AiHistoryStep({ step, done }: { step: Kind<'history'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const asked = (answers[step.id] as string[] | undefined) ?? []
  const chat = (answers[`${step.id}:chat`] as Line[] | undefined) ?? []
  const [text, setText] = useState('')
  const [review, setReview] = useState(false)
  const [pending, setPending] = useState<string | null>(null) // question waiting for review
  const [typing, setTyping] = useState(false)
  const [note, setNote] = useState<'info' | 'mic' | null>(null)
  const [confirm, setConfirm] = useState(false)
  const all = useMemo(() => step.categories.flatMap((c) => c.questions), [step])
  const left = AI_LIMIT - chat.filter((l) => l.who === 'you' && !l.miss).length
  const last = useMemo(() => {
    for (let i = chat.length - 1; i > 0; i--) if (chat[i].who === 'patient' && chat[i - 1].who === 'you') return { q: chat[i - 1].text, a: chat[i].text }
    return null
  }, [chat])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [chat.length, typing, pending])
  // The professor reads each question and its answer (Guided patient 2, OnCall look): histCoach.ts.
  const catOf = (q: string) => step.categories.find((c) => c.questions.some((x) => x.q === q))?.name ?? null
  const coach = (q: string, r: { text: string; matched: { q: string } | null }, before: string[]) => {
    if (!oc) return
    prof.historyTurn(step, { q, category: r.matched ? catOf(r.matched.q) : null, repeat: !!r.matched && before.includes(r.matched.q), answer: r.text })
  }

  const send = (q: string) => {
    noteAction(`Asked: ${q}`)
    const withQ: Line[] = [...chat, { who: 'you', text: q }]
    setAnswer(`${step.id}:chat`, withQ)
    setPending(null)
    setText('')
    setTyping(true)
    // A short pause so it reads as the patient answering, not a lookup.
    window.setTimeout(() => {
      const r = reply(q, all, asked)
      const miss = !r.matched && MISSED.test(r.text)
      setAnswer(`${step.id}:chat`, [...(miss ? [...chat, { who: 'you' as const, text: q, miss }] : withQ), { who: 'patient', text: r.text }])
      if (r.matched && !asked.includes(r.matched.q)) setAnswer(step.id, [...asked, r.matched.q])
      setTyping(false)
      coach(q, r, asked) // a question he didn't follow (often a medical word) still gets a word
    }, 650)
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = text.trim()
    if (!q || typing || left <= 0) return
    if (review) { setPending(q); setText('') } else send(q)
  }
  const oc = useSim().look === 'oncall'
  const box = useRef<HTMLTextAreaElement>(null)
  const first = PATIENT.name.split(' ')[0]

  // OnCall look. 24 Nov: a conversation, not a form. 25 Nov (Samyak): no starter questions (the introduction and the
  // open start are scored, so the old openers gave the points away; only how the box works is said, never what to
  // ask), and you can talk to him hands-free, like a call (voiceTalk.ts).
  // Always starts in Talk with the mic off; it opens only when you press Talk to {first} (25 Nov, Samyak).
  const [mode, setMode] = useState<'talk' | 'type'>('talk')
  // Your English is chosen once, on the setup screen (Automatic by default), and never asked on this screen (25 Nov:
  // "didn't catch that" also means no answer for that question, so a nudge here misfired). Ask when I pause is off by
  // default: a spoken question is a draft until you press Ask.
  const lang = resolveLang(localStorage.getItem(LANG_KEY))
  const [autoAsk, setAutoAsk] = useState(() => localStorage.getItem('sim-ai-auto') === '1')
  const [speaking, setSpeaking] = useState(false)
  // One spoken turn: show what was heard, let him answer (aloud), then hand the mic back.
  const chatRef = useRef(chat); chatRef.current = chat
  const askedRef = useRef(asked); askedRef.current = asked
  const leftRef = useRef(left); leftRef.current = left
  const onTurn = async (guesses: string[]) => {
    if (leftRef.current <= 0) return
    const r = replyToSpeech(guesses, all, askedRef.current)
    const miss = !r.matched && MISSED.test(r.text)
    const withQ: Line[] = [...chatRef.current, { who: 'you', text: r.heard, miss }]
    setAnswer(`${step.id}:chat`, withQ)
    setTyping(true)
    await new Promise((res) => window.setTimeout(res, 450))
    setAnswer(`${step.id}:chat`, [...withQ, { who: 'patient', text: r.text }])
    const before = askedRef.current
    if (r.matched && !before.includes(r.matched.q)) setAnswer(step.id, [...before, r.matched.q])
    setTyping(false)
    setSpeaking(true)
    await speak(r.text)
    setSpeaking(false)
    // On a call he speaks after the patient, never over them.
    coach(r.heard, r, before)
    // The 30th question ends the conversation: the mic closes and the box says so.
    if (!miss && leftRef.current - 1 <= 0) talkEnd.current()
  }
  const talk = useTalk(lang, onTurn, autoAsk)
  const talkEnd = useRef(talk.end); talkEnd.current = talk.end
  // While the call is on he stays quiet (the mic would hear him); his line still shows.
  useEffect(() => { setProfCall(talk.on); return () => setProfCall(false) }, [talk.on])
  // Follow your words as you speak (25 Nov): the conversation scrolls to the live bubble (Ask when I pause), and a
  // long draft keeps its newest words in view, unless you're in it editing.
  const logRef = useRef<HTMLDivElement>(null)
  const draftRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (!talk.live) return
    const log = logRef.current
    if (autoAsk && log) log.scrollTop = log.scrollHeight
    const d = draftRef.current
    if (d && document.activeElement !== d) d.scrollTop = d.scrollHeight
  }, [talk.live, autoAsk])
  // Talk | Type (25 Nov): one switch. It never opens the mic: picking Talk shows Talk to {first}, and only that
  // button starts listening. Picking Type ends any call and puts the caret in the box.
  const pickMode = (m: 'talk' | 'type') => {
    if (m === mode) return
    hush(); talk.end() // no Skip button (25 Nov): ending the call or switching mode is what stops his voice
    setMode(m)
    if (m === 'type') window.setTimeout(() => box.current?.focus(), 0)
  }
  // Typed questions go straight to him: the box is already editable, so there's no review step (25 Nov, Samyak).
  const ask = (e: React.FormEvent) => { e.preventDefault(); const q = text.trim(); if (q && !typing && left > 0) send(q) }
  const talkWord: Record<string, string> = {
    listening: 'Listening',
    sending: !autoAsk ? 'Listening. Press Ask when you’re done.' : talk.sent ? 'Keep talking to add more' : 'Listening. Sends when you stop.', answering: speaking ? `${first} is answering` : `${first} is thinking`,
    muted: 'Muted', blocked: 'Your browser is blocking the microphone. Allow it, or type instead.',
  }

  if (oc) return (
    <>
      <section className="cp-panel oc-ai" aria-labelledby={`oc-ai-h-${step.id}`}>
        <header className="oc-ai-top">
          <h2 id={`oc-ai-h-${step.id}`}>Take the history</h2>
          <span className={`oc-ai-left ${left <= 5 ? 'oc-ai-low' : ''}`} aria-label={`${left} questions left`}><strong>{left}</strong> left</span>
        </header>
        <div ref={logRef} className="oc-ai-log cp-scroll" aria-live="polite">
          {!chat.length && !pending && !(autoAsk && talk.live) ? (
            <div className="oc-ai-start">
              <img src={CASE.portrait} alt="" />
              <p className="oc-ai-start-h">{PATIENT.name}</p>
              <p className="oc-ai-start-s">You can ask up to {AI_LIMIT} questions. Start when you’re ready.</p>
            </div>
          ) : (
            <>
              {chat.map((l, i) => {
                const head = i === 0 || chat[i - 1].who !== l.who
                return (
                  <div key={i} className={`oc-msg oc-msg-${l.who} ${head ? '' : 'oc-msg-more'}`}>
                    {l.who === 'patient' && (head ? <img src={CASE.portrait} alt="" /> : <span className="oc-msg-pad" />)}
                    <div>
                      {head && <span className="oc-msg-who">{l.who === 'you' ? 'You' : first}</span>}
                      <p>{l.text}</p>
                  {l.who === 'patient' && !l.miss && <ReportFlag className="oc-flag-msg" target={{ kind: 'answer', what: chat[i - 1]?.who === 'you' ? `his answer to “${chat[i - 1].text}”` : 'his answer', shown: l.text }} />}
                    </div>
                  </div>
                )
              })}
              {typing && <div className="oc-msg oc-msg-patient"><img src={CASE.portrait} alt="" /><div><p className="oc-typing" aria-label={`${first} is answering`}><i /><i /><i /></p></div></div>}
              {autoAsk && talk.live && (
                // Ask when I pause: what you're saying, as it's heard (outlined). No countdown (25 Nov, Samyak: a bar you
                // must beat with a Wait button makes people panic). When it goes it fills in and he starts to answer;
                // talking again in that moment takes it back, so nothing has to be clicked in time.
                <div className={`oc-msg oc-msg-you oc-live ${talk.sent ? 'oc-live-sent' : ''}`}>
                  <div>
                    <span className="oc-msg-who">You</span>
                    <p>{talk.live}</p>
                    {!talk.sent && (
                      <span className="oc-live-acts">
                        <button type="button" onClick={talk.discard}>Clear</button>
                        <button type="button" onClick={talk.sendNow}>Send now</button>
                      </span>
                    )}
                  </div>
                </div>
              )}
              {autoAsk && talk.sent && <div className="oc-msg oc-msg-patient"><img src={CASE.portrait} alt="" /><div><p className="oc-typing" aria-label={`${first} is about to answer`}><i /><i /><i /></p></div></div>}
            </>
          )}
          <div ref={end} />
        </div>
        <div className="oc-ai-foot">
          {talk.state !== 'unsupported' && (
            // Talk | Type: the thumb slides to the mode, and what's below slides in from the same side.
            <div className="oc-mode" role="group" aria-label="How you ask" data-mode={mode}>
              <span className="oc-mode-thumb" aria-hidden="true" />
              <button type="button" aria-pressed={mode === 'talk'} onClick={() => pickMode('talk')}><Icon name="mic" size={16} />Talk</button>
              <button type="button" aria-pressed={mode === 'type'} onClick={() => pickMode('type')}><Icon name="keyboard" size={16} />Type</button>
            </div>
          )}
          <div className={`oc-mode-body oc-mode-in-${mode}`} key={mode}>
          {mode === 'talk' && talk.state !== 'unsupported' ? (
            talk.on ? (
              // On a call: one status line, the draft, then Mute and End. Never a button per turn.
              <div className={`oc-call oc-call-${talk.state}`}>
                <div className="oc-call-status" role="status">
                  <span className="oc-bars" aria-hidden="true" style={{ '--lv': talk.state === 'muted' || talk.state === 'answering' ? 0 : talk.level } as React.CSSProperties}><i /><i /><i /><i /><i /></span>
                  <span>{talkWord[talk.state]}</span>
                </div>
                {!autoAsk && talk.state !== 'answering' && (
                  // Your question, as a draft you own: speak, pause as long as you like, fix any word by typing, then
                  // Ask. Say it again clears it. Nothing reaches Daniel (or uses a question) until you press Ask.
                  <div className="oc-draft">
                    <textarea ref={draftRef} value={talk.live} rows={2} aria-label={`Your question to ${first}. Speak, or type to change it.`}
                      placeholder="Your words show up here as you speak."
                      onChange={(e) => talk.edit(e.target.value)} onBlur={talk.unfreeze}
                      onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); talk.ask() } }} />
                    <div className="oc-draft-acts">
                      <button type="button" className="oc-draft-again" disabled={!talk.live} onClick={talk.discard}><Icon name="restart" size={16} />Say it again</button>
                      <button type="button" className="oc-send oc-draft-ask" disabled={!talk.live.trim() || left <= 0} onClick={talk.ask}><Icon name="send" size={16} />Ask</button>
                    </div>
                  </div>
                )}
                <div className="oc-call-foot">
                  <label className="oc-toggle oc-auto">
                    <input type="checkbox" role="switch" checked={autoAsk} onChange={(e) => { setAutoAsk(e.target.checked); localStorage.setItem('sim-ai-auto', e.target.checked ? '1' : '0') }} />
                    <span aria-hidden="true" />Ask when I pause
                  </label>
                  <span className="oc-call-acts">
                    <button type="button" className="oc-call-btn" aria-pressed={talk.state === 'muted'} aria-label={talk.state === 'muted' ? 'Unmute' : 'Mute'} title={talk.state === 'muted' ? 'Unmute' : 'Mute'} onClick={talk.mute}><Icon name={talk.state === 'muted' ? 'micOff' : 'mic'} size={18} /></button>
                    <button type="button" className="oc-call-btn oc-call-end" onClick={() => { hush(); talk.end() }}>End</button>
                  </span>
                </div>
              </div>
            ) : (
              <div className="oc-talk">
                {talk.state === 'blocked' && <p className="oc-ai-note" role="status">{talkWord.blocked}</p>}
                {left <= 0 && <p className="oc-ai-note" role="status">That was your last question. Finish the history when you’re ready.</p>}
                <button type="button" className="oc-talk-go" disabled={left <= 0} onClick={talk.start}><span className="oc-talk-mic"><Icon name="mic" size={20} /></span>Talk to {first}</button>
                {/* No line under the button (Samyak, 25 Nov: "remove this wording… We don't need it"). */}
              </div>
            )
          ) : (
            <form className="oc-composer" onSubmit={ask}>
              <textarea ref={box} rows={1} value={text} onChange={(e) => setText(e.target.value)} aria-label={`Your question to ${first}`} disabled={left <= 0}
                placeholder={left > 0 ? 'Type your question…' : 'No questions left'}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(e) } }} />
              <button type="submit" className="oc-composer-send" aria-label={`Ask ${first}`} title="Ask" disabled={!text.trim() || typing || left <= 0}><Icon name="send" size={18} /></button>
            </form>
          )}
          </div>
          {mode === 'talk' && talk.state === 'unsupported' && <p className="oc-ai-note" role="status">Talking only works in Chrome and Edge. You can type here instead.</p>}
          {confirm && <Confirm what="Patient History" onBack={() => setConfirm(false)} onSubmit={() => { talk.end(); done(asked) }} />}
          <Big disabled={!asked.length && !chat.length} onClick={() => setConfirm(true)}>Finish patient history</Big>
        </div>
      </section>
      <Scene scene={step.scene} caption={last} />
    </>
  )

  return (
    <>
      <Panel title="AI History Taking" className="cp-ai" footer={
        <>
          {confirm && <Confirm what="Patient History" onBack={() => setConfirm(false)} onSubmit={() => done(asked)} />}
          <div className="cp-ai-meta">
            <span>{left} question{left === 1 ? '' : 's'} left</span>
            <label className="cp-switch">
              <input type="checkbox" checked={review} onChange={(e) => { setReview(e.target.checked); setPending(null) }} />
              <span aria-hidden="true" />Review before asking
            </label>
            <button type="button" className="cp-ai-info" aria-label="About this step" aria-expanded={note === 'info'} onClick={() => setNote(note === 'info' ? null : 'info')}><Icon name="infoC" size={17} /></button>
            {note && (
              <p className="cp-ai-note" role="status">
                {note === 'info'
                  ? 'Ask the patient anything, in your own words. Turn on Review before asking to check each question before it is sent.'
                  : 'Speaking isn’t in this prototype yet. Type your question instead.'}
              </p>
            )}
          </div>
          <form className="cp-ai-input" onSubmit={submit}>
            <input id={`ai-q-${step.id}`} value={text} onChange={(e) => setText(e.target.value)} placeholder={left > 0 ? 'Type a question or start speaking' : 'No questions left'}
              aria-label="Your question" disabled={left <= 0} autoComplete="off" />
            {text.trim()
              ? <button type="submit" aria-label="Ask"><Icon name="send" size={17} /></button>
              : <button type="button" aria-label="Speak" onClick={() => setNote(note === 'mic' ? null : 'mic')}><Icon name="mic" size={18} /></button>}
          </form>
          <Big disabled={!asked.length && !chat.length} onClick={() => setConfirm(true)}>Finish Patient History</Big>
        </>
      }>
        <p className="cp-ai-intro"><strong>Practise your communication skills with this patient</strong><span>Ask questions naturally by speaking or typing.</span></p>
        <div className="cp-scroll cp-ai-log" aria-live="polite">
          {!chat.length && !pending ? (
            <div className="cp-ai-empty">
              <Icon name="bubble" size={26} stroke={1.4} />
              <strong>Your conversation will appear here</strong>
              <span>Ask your first question by speaking or typing.</span>
            </div>
          ) : (
            <>
              {chat.map((l, i) => (
                <div key={i} className={`cp-msg cp-msg-${l.who}`}>
                  {(i === 0 || chat[i - 1].who !== l.who) && <span className="cp-msg-who">{l.who === 'you' ? 'You' : PATIENT.name}</span>}
                  <p>{l.text}</p>
                </div>
              ))}
              {typing && <div className="cp-msg cp-msg-patient"><p className="cp-msg-typing" aria-label={`${PATIENT.name} is answering`}><i /><i /><i /></p></div>}
              {pending && (
                <div className="cp-msg cp-msg-you cp-msg-review">
                  <span className="cp-msg-who">Review your question</span>
                  <p>{pending}</p>
                  <span className="cp-msg-acts">
                    <button type="button" className="cp-btn cp-btn-ghost" onClick={() => { setText(pending); setPending(null) }}>Edit</button>
                    <button type="button" className="cp-btn cp-btn-lime" onClick={() => send(pending)}>Ask</button>
                  </span>
                </div>
              )}
            </>
          )}
          <div ref={end} />
        </div>
      </Panel>
      <Scene scene={step.scene} caption={last} />
    </>
  )
}

/* ---------- Physical exam ---------- */
export function ExamStep({ step, done }: { step: Kind<'exam'>; done: Done }) {
  if (CASE.body) return <ToolExamDc step={step} done={done}
    confirmEl={(onBack, onSubmit) => <Confirm what="Physical Examination" onBack={onBack} onSubmit={onSubmit} />}
    finishEl={(onClick) => <Big onClick={onClick}>Finish Physical Examination</Big>} />
  return <ToolExam step={step} done={done} />
}

/* Eric: the original tool grid. */
function ToolExam({ step, done }: { step: Kind<'exam'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const val = (answers[step.id] as { general: string[]; additional: string[] } | undefined) ?? { general: [], additional: [] }
  const [tab, setTab] = useState<'general' | 'additional'>('general')
  const [view, setView] = useState<SceneId>(step.scene)
  const [zoom, setZoom] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [caption, setCaption] = useState<{ q: string; a: string } | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [tip, setTip] = useState<string | null>(null)
  const oc = useSim().look === 'oncall'
  const ocTip = useToolTip()
  const note = (kind: 'general' | 'additional', label: string) => {
    if (!val[kind].includes(label)) setAnswer(step.id, { ...val, [kind]: [...val[kind], label] })
  }
  const use = (t: ExamTool) => {
    setActive(t.id); setZoom(false); setReading(null)
    if (t.scene) setView(t.scene)
    // OnCall look (25 Nov, Samyak): only vital signs give a result, as a reading card that writes itself into the
    // chart (vitalCard.tsx); the learner works out and writes down the rest.
    if (t.finding) {
      if (!oc) setCaption({ q: t.label, a: t.finding })
      else if (EXAM.vitals.includes(t)) setReading({ n: Date.now(), label: t.label, icon: t.icon, finding: t.finding })
      note('general', t.label)
    }
  }
  const control = (id: string) => {
    setCaption(null); setReading(null); setActive(id)
    if (id === 'rotate') { setZoom(false); setView(view === 'back' || view === 'back-steth' ? step.scene : 'back') }
    if (id === 'lie') { setZoom(false); setView(view === 'abdomen' ? step.scene : 'abdomen') }
    if (id === 'zoom') { if (view === 'face') { setView(step.scene); setZoom(false) } else { setView(step.scene); setZoom(!zoom) } }
  }
  // OnCall (25 Nov): the original icon grid, names on hover; greyed tools stay focusable so they can say why.
  const why = 'zoom in on his face first'
  const btn = (t: ExamTool, onClick: () => void, disabled = false) => {
    if (!oc) return null
    const zoomed = t.id === 'zoom' && (zoom || view === 'face')
    const lying = t.id === 'lie' && view === 'abdomen'
    const name = zoomed ? 'Zoom out' : lying ? 'Sit up' : toolName(t.id, t.label)
    const hint = disabled ? `${t.label}: ${why}` : name.replace(/­/g, '') !== t.label && !zoomed && !lying ? t.label : null
    return (
      <button key={t.id} type="button" className={`cp-tool ${active === t.id ? 'cp-tool-on' : ''} ${disabled ? 'cp-tool-off' : ''}`} aria-disabled={disabled || undefined}
        aria-label={disabled ? `${t.label}. ${why}` : t.label} onClick={() => { if (!disabled) onClick() }} {...(hint ? ocTip.on(hint) : { onMouseEnter: ocTip.hide })}>
        <span className="cp-tool-face"><Icon name={zoomed ? 'zoomOut' : t.icon} size={30} stroke={1.3} /></span>
        <span className="cp-tool-name" aria-hidden="true">{name}</span>
      </button>
    )
  }
  const btnCp = (t: ExamTool, onClick: () => void, disabled = false) => oc ? btn(t, onClick, disabled) : (
    <button key={t.id} type="button" className={`cp-tool ${active === t.id ? 'cp-tool-on' : ''}`} disabled={disabled} aria-label={t.label}
      onClick={onClick} onMouseEnter={() => setTip(t.id)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(t.id)} onBlur={() => setTip(null)}>
      <Icon name={t.id === 'zoom' && (zoom || view === 'face') ? 'zoomOut' : t.icon} size={30} stroke={1.3} />
      {tip === t.id && <span className="cp-tip" role="tooltip">{t.label}</span>}
    </button>
  )
  return (
    <>
      <Panel title={step.title} footer={
        <>
          {confirm && <Confirm what="Physical Examination" onBack={() => setConfirm(false)} onSubmit={() => done(val)} />}
          <Big onClick={() => setConfirm(true)}>Finish Physical Examination</Big>
        </>
      }>
        {oc ? <p className="cp-help">Choose a method or tool to examine the patient.</p> : <p className="cp-q cp-q-line">Please perform a physical exam on your patient</p>}
        <div className="cp-tabs2" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'general'} onClick={() => setTab('general')}>{oc ? 'General exam' : 'General Exam'}</button>
          <button type="button" role="tab" aria-selected={tab === 'additional'} onClick={() => setTab('additional')}>{oc ? 'Additional exams' : 'Additional Exams'}</button>
        </div>
        {tab === 'general' ? (
          <div className="cp-scroll cp-exam-wrap" onScroll={ocTip.hide}><div className="cp-exam">
            <div className="cp-exam-col"><h3>Methods for examination</h3><div className="cp-exam-1">{EXAM.methods.map((t) => btnCp(t, () => use(t)))}</div></div>
            <div className="cp-exam-col cp-exam-mid">
              <h3>Vital signs</h3><div className="cp-exam-3">{EXAM.vitals.map((t) => btnCp(t, () => use(t)))}</div>
              <h3 className="cp-exam-pc">{oc ? 'Patient control' : 'Patient Control'}</h3><div className="cp-exam-3">{EXAM.control.map((t) => btnCp(t, () => control(t.id)))}</div>
            </div>
            <div className="cp-exam-col"><h3>Tools for examination</h3>
              <div className="cp-exam-1">{EXAM.tools.map((t) => btnCp(t, () => use(t), view !== 'face'))}</div></div>
          </div></div>
        ) : (
          <div className="cp-scroll">
            <ul className="cp-list">
              {EXAM.additional.map((x) => (
                <li key={x.id}><button type="button" className={`cp-row ${val.additional.includes(x.label) ? 'cp-row-done' : ''}`}
                  onClick={() => { setCaption(oc ? null : { q: x.label, a: x.finding }); note('additional', x.label) }}>{x.label}</button></li>
              ))}
            </ul>
          </div>
        )}
        {ocTip.el}
      </Panel>
      <Scene scene={view} caption={caption}>
        {reading && <VitalCard key={reading.n} reading={reading} />}
        {zoom && view === step.scene && EXAM.targets.map(([x, y], i) => (
          <button key={i} type="button" className="cp-target" style={{ left: `${x}%`, top: `${y}%` }} aria-label={`Zoom in, area ${i + 1}`}
            onClick={() => { if (i === 0) { setView('face'); setZoom(false); setCaption(null); setReading(null) } else setCaption(oc ? null : { q: 'Inspection', a: 'Nothing abnormal seen here.' }) }}>
            <Icon name="plus" size={14} stroke={2.4} />
          </button>
        ))}
      </Scene>
    </>
  )
}

/* ---------- One answer (radio) ---------- */
export function RadioStep({ step, done }: { step: Kind<'radio'>; done: Done }) {
  const { setAnswer, answers } = useSim()
  const t = useTries(step, done)
  const [tried, setTried] = useState<string | null>(null)
  const [pick, setPick] = useState<string | null>(() => (typeof answers[step.id] === 'string' ? (answers[step.id] as string) : null))
  const [when, setWhen] = useState(step.timing?.options[0] ?? '')
  // 26 Nov (Samyak): OnCall drops the "don't forget the discharge summary" reminder; the chart rule already holds you
  // on the page until that part of the chart is filled in.
  const [reminder, setReminder] = useState(!!step.reminder && useSim().look !== 'oncall')
  const timed = step.timing && pick && step.timing.when.includes(pick)
  return (
    <>
      <Panel title={step.title} footer={<><TriesNote t={t} /><Big disabled={!t.locked && (!pick || (pick === tried && !t.held))} onClick={() => { if (timed && !t.locked) setAnswer(`${step.id}:timing`, when); setTried(pick); t.submit(pick) }}>{t.locked ? 'Continue' : 'Submit'}</Big></>}>
        <p className="cp-q cp-q-rule">{step.question}</p>
        <p className="cp-select">Please select your answer</p>
        <div className={`cp-options ${t.locked ? 'oc-locked' : ''}`} role="radiogroup" aria-label={step.question} aria-disabled={t.locked || undefined}>
          {step.options.map((o) => <Radio key={o} name={step.id} label={o} checked={pick === o} onChange={() => setPick(o)} disabled={t.locked} />)}
        </div>
        {timed && step.timing && (
          <label className="cp-field">
            <span>{step.timing.label}</span>
            <select value={when} onChange={(e) => setWhen(e.target.value)} disabled={t.locked}>{step.timing.options.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
        )}
      </Panel>
      <Scene scene={step.scene} />
      {reminder && (
        <div className="cp-dim">
          <div className="cp-remind" role="alertdialog" aria-label="Reminder">
            <p>{step.reminder}</p>
            <button type="button" className="cp-btn cp-btn-soft" onClick={() => setReminder(false)}>Continue</button>
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- Several answers (checkboxes) ---------- */
export function CheckStep({ step, done }: { step: Kind<'check'>; done: Done }) {
  const [picks, setPicks] = useState<string[]>([])
  const t = useTries(step, done)
  const [tried, setTried] = useState('')
  const key = [...picks].sort().join('|')
  const need = step.correct.length
  const toggle = (o: string) => setPicks(picks.includes(o) ? picks.filter((x) => x !== o) : picks.length < need ? [...picks, o] : picks)
  return (
    <>
      <Panel title={step.title} footer={<><TriesNote t={t} /><Big disabled={!t.locked && (picks.length !== need || (key === tried && !t.held))} onClick={() => { setTried(key); t.submit(picks) }}>{t.locked ? 'Continue' : 'Submit'}</Big></>}>
        <p className="cp-q cp-q-rule">{step.question}</p>
        <p className="oc-only oc-count" aria-live="polite">Choose {need} · <strong>{picks.length} of {need} chosen</strong></p>
        <div className={`cp-options ${t.locked ? 'oc-locked' : ''}`} aria-disabled={t.locked || undefined}>
          {step.options.map((o) => (
            <label key={o} className="cp-check"><input type="checkbox" checked={picks.includes(o)} onChange={() => toggle(o)} disabled={t.locked} /><span>{o}</span></label>
          ))}
        </div>
      </Panel>
      <Scene scene={step.scene} />
    </>
  )
}

/* ---------- Orders (a modal per category) ---------- */
function OrderModal({ cat, onClose, onSubmit, saved, savedFreq }: { cat: OrderCategory; onClose: () => void; onSubmit: (v: string, freq: Record<string, string>) => void; saved?: string; savedFreq?: Record<string, string> }) {
  // Reopening an order starts from what you saved, so the how-often choices aren't lost.
  const start = Math.max(0, cat.groups.findIndex((x) => saved === x.label || saved?.startsWith(`${x.label} | `)))
  const [g, setG] = useState(start)
  const [opt, setOpt] = useState<string | null>(saved?.includes(' | ') ? saved.split(' | ')[1] : cat.groups[start].options?.[0] ?? null)
  const [freq, setFreq] = useState<Record<string, string>>(savedFreq ?? Object.fromEntries(FREQ_ROWS.map((r) => [r, 'BID'])))
  const group = cat.groups[g]
  const oc = useSim().look === 'oncall'
  const value = group.type === 'radios' ? `${group.label} | ${opt}` : group.label
  return (
    <Modal title={cat.name} onClose={onClose} footer={
      <>
        <button type="button" className="cp-btn cp-btn-red" onClick={onClose}>Cancel</button>
        <button type="button" className="cp-btn cp-btn-lime" disabled={group.type === 'radios' && !opt} onClick={() => onSubmit(value, group.type === 'freq' ? freq : {})}>{oc ? 'Save order' : 'Submit'}</button>
      </>
    }>
      <div className="cp-order">
        <div className="cp-order-l" role="radiogroup" aria-label={cat.name}>
          {cat.groups.map((x, i) => <Radio key={x.label} name={`g-${cat.name}`} label={x.label} checked={g === i} onChange={() => { setG(i); setOpt(x.options?.[0] ?? null) }} />)}
        </div>
        {group.type !== 'none' && (
          <div className="cp-order-r">
            {group.type === 'radios' && group.options!.map((o) => <Radio key={o} name={`o-${cat.name}`} label={o} checked={opt === o} onChange={() => setOpt(o)} />)}
            {group.type === 'freq' && FREQ_ROWS.map((r) => (
              <div key={r} className="cp-freq">
                <span>{r}</span>
                <div className="cp-seg" role="radiogroup" aria-label={r}>
                  {FREQ_OPTIONS.map((f) => <button key={f} type="button" role="radio" aria-checked={freq[r] === f} onClick={() => setFreq((x) => ({ ...x, [r]: f }))}>{f}</button>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}

/* ---------- Monitoring readings ----------
   26 Nov (Samyak): "if I select these monitorings… when I click on save order, then the monitoring values should show up
   because I asked for those… otherwise, what's the point?" Once Monitoring is ordered, the middle column shows the
   readings it would have produced that day: Manual monitoring at the times its how-often asks for (QD once, BID twice,
   TID three times), Continuous every 4 hours. Prototype values: the patient's own vital signs from the exam, varied a
   little per reading. */
export function MonitorReadings({ order, freq, day }: { order: string; freq: Record<string, string>; day: number }) {
  const continuous = order.startsWith('Continuous')
  const rows = continuous ? FREQ_ROWS.filter((r) => r !== 'GCS') : FREQ_ROWS.filter((r) => (freq[r] ?? 'None') !== 'None')
  const times = continuous ? CONT_TIMES : ['08:00', '14:00', '20:00'].filter((t) => rows.some((r) => MON_TIMES[freq[r]]?.includes(t)))
  const when = day ? `Day ${day}` : 'Today'
  return (
    <div className="oc-mon">
        <p className="oc-mon-sub">{continuous ? `Continuous monitoring · ${when}, every 4 hours` : `Manual monitoring · ${when}`}</p>
        {rows.length === 0 ? <p className="cp-results-none">Every measure is set to None, so nothing was recorded.</p> : (
          <div className="oc-mon-wrap">
            <table className="cp-lab oc-mon-t">
              <thead><tr><th scope="col">Measure</th>{times.map((t) => <th key={t} scope="col">{t}</th>)}</tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r}>
                  <th scope="row">{MON_NAME[r]} <span>{MON_UNIT[r]}</span></th>
                  {times.map((t) => <td key={t}>{continuous || MON_TIMES[freq[r]]?.includes(t) ? <span className="cp-lab-v">{monReading(r, day, t)}</span> : <span className="oc-mon-none" aria-label="Not measured">·</span>}</td>)}
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
    </div>
  )
}

export function OrdersStep({ step, done }: { step: Kind<'orders'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const val = (answers[step.id] as Record<string, string> | undefined) ?? {}
  const [open, setOpen] = useState<OrderCategory | null>(null)
  const set = (name: string, v: string) => setAnswer(step.id, { ...val, [name]: v })
  const all = step.categories.every((c) => val[c.name])
  const oc = useSim().look === 'oncall'
  // 26 Nov (Samyak): "things like general order also need a three mistake rule." Same tries as a question.
  const t = useTries(step, done)
  const freqs = (answers[`${step.id}:freq`] as Record<string, Record<string, string>> | undefined) ?? {}
  const mon = val.Monitoring && val.Monitoring !== 'Not Required' ? val.Monitoring : null
  // 26 Nov (Samyak): the readings open over the page, not in place of the patient. They open once on Save order, and
  // "See readings" on the Monitoring row brings them back.
  const [readings, setReadings] = useState(false)
  return (
    <>
      <Panel title={step.title} footer={<>{t.active && <TriesNote t={t} />}<Big disabled={!all && !t.locked} onClick={() => t.submit(val)}>{t.active && !t.locked ? 'Submit' : 'Continue'}</Big></>}>
        <p className="cp-q cp-q-rule cp-q-light">Please select the Orders that are required for this patient.</p>
        <div className={`cp-scroll ${t.locked ? 'oc-locked' : ''}`} aria-disabled={t.locked || undefined}>
          {step.repeat ? step.categories.map((c) => (
            <div key={c.name} className="cp-repeat">
              <h3>{oc ? lower(c.name) : c.name}</h3>
              <div className="cp-repeat-row">
                <span>{val[c.name] && val[c.name] !== step.repeat![c.name] ? val[c.name] : step.repeat![c.name]}</span>
                <button type="button" className={`cp-mini ${val[c.name] === step.repeat![c.name] ? 'cp-mini-on' : 'cp-mini-soft'}`} title="Repeat previous order" onClick={() => set(c.name, step.repeat![c.name])}>{oc ? 'Repeat' : 'RPO'}</button>
                <button type="button" className={`cp-mini ${val[c.name] && val[c.name] !== step.repeat![c.name] ? 'cp-mini-on' : ''}`} onClick={() => setOpen(c)}>{oc ? 'Change' : 'New'}</button>
              </div>
            </div>
          )) : (
            <ul className="cp-list">
              {step.categories.map((c) => (
                <li key={c.name} className={oc && mon && c.name === 'Monitoring' ? 'oc-mon-li' : undefined}><button type="button" className={`cp-row ${val[c.name] ? 'cp-row-done' : ''}`} onClick={() => setOpen(c)}>{oc ? lower(c.name) : c.name}{oc && val[c.name] && <small className="oc-row-v">{val[c.name].replace(' | ', ' · ')}</small>}</button>
                  {oc && mon && c.name === 'Monitoring' && <button type="button" className="oc-btn-2 oc-mon-btn" aria-label="See monitoring readings" onClick={() => setReadings(true)}>Readings</button>}</li>
              ))}
            </ul>
          )}
        </div>
      </Panel>
      <Scene scene={step.scene} />
      {open && <OrderModal cat={open} saved={val[open.name]} savedFreq={freqs[open.name]} onClose={() => setOpen(null)} onSubmit={(v, f) => { set(open.name, v); if (Object.keys(f).length) setAnswer(`${step.id}:freq`, { ...freqs, [open.name]: f }); if (oc && open.name === 'Monitoring' && v !== 'Not Required') setReadings(true); setOpen(null) }} />}
      {readings && mon && <Modal title="Monitoring" bar onClose={() => setReadings(false)} footer={<Big onClick={() => setReadings(false)}>Done</Big>}><MonitorReadings order={mon} freq={freqs.Monitoring ?? {}} day={podOf(step.section)} /></Modal>}
    </>
  )
}

/* ---------- Inputs (fluids and blood products) ---------- */
const INPUT_NAME: Record<string, string> = { 'Oral Inputs': 'Oral fluids', 'IV Fluids Inputs': 'IV fluids', 'Blood Inputs': 'Blood products' }
const inputLine = (o: InputOrder) => [o.item, o.rate && `${o.rate} mL/h`, o.duration && `for ${o.duration} h`].filter(Boolean).join(' · ')

export function InputsStep({ step, done }: { step: Kind<'inputs'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const oc = useSim().look === 'oncall'
  const val = (answers[step.id] as Record<string, InputOrder[]> | undefined) ?? {}
  const [open, setOpen] = useState<number | null>(null)
  const [draft, setDraft] = useState<Record<string, InputOrder>>({})
  const start = (i: number) => { setDraft(Object.fromEntries((val[INPUTS[i].count] ?? []).map((x) => [x.item, x]))); setOpen(i) }
  const g = open === null ? null : INPUTS[open]
  return (
    <>
      <Panel title={step.title} footer={<Big onClick={() => done(val)}>Finish Inputs</Big>}>
        <p className="cp-help cp-q-rule">Please select the types of fluid or blood products that are required for your patient.</p>
        <ul className="cp-list cp-list-rule">
          {INPUTS.map((x, i) => <li key={x.name}><button type="button" className="cp-row" onClick={() => start(i)}>{x.name}</button></li>)}
        </ul>
        {oc && (
          <dl className="oc-inputs">
            {INPUTS.map((x) => {
              const l = val[x.count] ?? []
              return <div key={x.count}><dt>{INPUT_NAME[x.count]}</dt><dd>{l.length ? l.map((o) => <span key={o.item}>{inputLine(o)}</span>) : <span className="oc-none">None</span>}</dd></div>
            })}
          </dl>
        )}
        {!oc && INPUTS.map((x) => {
          const l = val[x.count] ?? []
          return (
            <div key={x.count} className="cp-inputs">
              <p>{x.count} ({l.length}):</p>
              {l.length ? l.map((o) => <span key={o.item} className="cp-pill cp-pill-dark">{o.item}</span>) : <span className="cp-pill cp-pill-dark">{x.none}</span>}
            </div>
          )
        })}
      </Panel>
      <Scene scene={step.scene} />
      {g && (
        <Modal bar title={g.modal} onClose={() => setOpen(null)} footer={
          <>
            <span className="cp-selected">Selected: {Object.keys(draft).join(', ')}</span>
            <button type="button" className="cp-btn cp-btn-coral" onClick={() => setOpen(null)}>Close</button>
            <button type="button" className="cp-btn cp-btn-lime" onClick={() => { setAnswer(step.id, { ...val, [g.count]: Object.values(draft) }); setOpen(null) }}>Save</button>
          </>
        }>
          <p className="cp-help cp-q-rule">{g.text}</p>
          <p className="cp-fluids-h">{g.modal}</p>
          <ul className="cp-fluids">
            {g.items.map((item) => {
              const d = draft[item]
              const patch = (p: Partial<InputOrder>) => setDraft({ ...draft, [item]: { ...(d ?? { item, rate: '', duration: '' }), ...p } })
              return (
                <li key={item}>
                  <label className="cp-check"><input type="checkbox" checked={!!d} onChange={() => { if (d) { const n = { ...draft }; delete n[item]; setDraft(n) } else patch({}) }} /><span>{item}</span></label>
                  <input type="number" placeholder={oc ? 'Rate, mL/h' : 'Rate'} aria-label={`${item} rate${oc ? ', mL per hour' : ''}`} disabled={!d} value={d?.rate ?? ''} onChange={(e) => patch({ rate: e.target.value })} />
                  <input type="number" placeholder={oc ? 'Hours' : 'Duration'} aria-label={`${item} duration${oc ? ', hours' : ''}`} disabled={!d} value={d?.duration ?? ''} onChange={(e) => patch({ duration: e.target.value })} />
                </li>
              )
            })}
          </ul>
        </Modal>
      )}
    </>
  )
}

/* ---------- Medications ---------- */
const TODAY = new Date().toLocaleDateString('en-CA', { day: 'numeric', month: 'short', year: 'numeric' })
export function MedsStep({ step, done }: { step: Kind<'meds'>; done: Done }) {
  const { answers, setAnswer, chart, setChart } = useSim()
  const val = (answers[step.id] as MedOrder[] | undefined) ?? []
  const [name, setName] = useState('')
  const [strength, setStrength] = useState('')
  const [page, setPage] = useState(0)
  const per = 10
  const rows = MEDS.filter((m) => m.name.toLowerCase().includes(name.toLowerCase()) && m.strength.toLowerCase().includes(strength.toLowerCase()))
  const pages = Math.max(1, Math.ceil(rows.length / per))
  const p = Math.min(page, pages - 1)
  const oc = useSim().look === 'oncall'
  // OnCall: search first. The list stays closed until you type (or ask to browse), so you look for what you mean to give.
  const [browse, setBrowse] = useState(false)
  const searching = !oc || browse || name.trim() !== '' || strength.trim() !== ''
  const patch = (id: number, x: Partial<MedOrder>) => setAnswer(step.id, val.map((m) => (m.id === id ? { ...m, ...x } : m)))
  const remove = (id: number) => setAnswer(step.id, val.filter((x) => x.id !== id))
  /* 26 Nov (Samyak): Add opens a short menu of how often, as in the live simulation; choosing one puts the medicine on
     the prescription. Fixed to the screen so the table's scroll never clips it; it opens upward near the bottom. */
  const [menu, setMenu] = useState<null | { id: number; x: number; y: number; up: boolean }>(null)
  const openMenu = (id: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    const up = window.innerHeight - r.bottom < 330
    setMenu(menu?.id === id ? null : { id, x: r.left, y: up ? window.innerHeight - r.top + 6 : r.bottom + 6, up })
  }
  const choose = (freq: string) => {
    const m = MEDS.find((x) => x.id === menu?.id)
    if (m) setAnswer(step.id, [...val, { ...m, freq, iv: false, ivDur: '', note: '' }])
    setMenu(null)
  }
  useEffect(() => {
    if (!menu) return
    const close = (e: Event) => { if (!(e.target instanceof Element && e.target.closest('.cp-freq-menu'))) setMenu(null) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null) }
    const t = window.setTimeout(() => window.addEventListener('pointerdown', close), 0)
    window.addEventListener('keydown', key); window.addEventListener('resize', close); window.addEventListener('scroll', close, true)
    return () => { clearTimeout(t); window.removeEventListener('pointerdown', close); window.removeEventListener('keydown', key); window.removeEventListener('resize', close); window.removeEventListener('scroll', close, true) }
  }, [menu])
  const freqLabel = (f: string) => (oc ? FREQ_LABEL[f] ?? f : f)
  return (
    <Panel wide title={step.title} footer={<Big onClick={() => done(val)}>Submit</Big>}>
      {menu && createPortal(
        <div className="cp-freq-menu" role="menu" aria-label="How often" style={{ left: menu.x, ...(menu.up ? { bottom: menu.y } : { top: menu.y }) }}>
          <p>How often?</p>
          {MED_FREQ.map((f) => <button key={f} type="button" role="menuitem" onClick={() => choose(f)} autoFocus={f === MED_FREQ[0]}>{freqLabel(f)}</button>)}
        </div>, document.body
      )}
      <div className="cp-meds">
        <div className="cp-meds-l">
          <div className="cp-meds-find">
            <input placeholder="Search by Medication" aria-label="Search by medication" value={name} onChange={(e) => { setName(e.target.value); setPage(0) }} />
            <input placeholder="Filter by Strength" aria-label="Filter by strength" value={strength} onChange={(e) => { setStrength(e.target.value); setPage(0) }} />
          </div>
          {!searching && (
            <div className="oc-med-start">
              <Icon name="search" size={22} />
              <p><strong>Search for a medicine by name</strong><span>Type a name or a strength above to see matches.</span></p>
              <button type="button" className="oc-link" onClick={() => setBrowse(true)}>Browse the list instead</button>
            </div>
          )}
          {searching && <div className="cp-table-wrap">
            <table className="cp-table">
              <thead><tr><th>{oc ? <span className="oc-sr">Add</span> : 'Order'}</th><th>Medication</th><th>Strength</th></tr></thead>
              <tbody>
                {rows.slice(p * per, p * per + per).map((m) => {
                  const on = val.some((x) => x.id === m.id)
                  return (
                    <tr key={m.id}>
                      <td><button type="button" className="cp-add" disabled={on} aria-label={`Add ${m.name} ${m.strength}`} aria-haspopup="menu" aria-expanded={menu?.id === m.id}
                        onClick={(e) => openMenu(m.id, e.currentTarget)}>{oc ? (on ? <><Icon name="check" size={14} stroke={2.4} /> Added</> : <><Icon name="plus" size={14} stroke={2.2} /> Add</>) : <Icon name="plus" size={14} stroke={2.2} />}</button></td>
                      <td>{m.name}</td><td>{m.strength}</td>
                    </tr>
                  )
                })}
                {!rows.length && <tr><td colSpan={3} className="cp-empty">No medications found</td></tr>}
              </tbody>
            </table>
            <div className="cp-pager">
              <span>{rows.length ? p * per + 1 : 0} - {Math.min(rows.length, p * per + per)} / {rows.length}</span>
              <span className="cp-pager-r">Records per page <span className="cp-fake-select">10</span>
                <button type="button" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)}><Icon name="chevL" size={12} /></button>
                {Array.from({ length: pages }, (_, i) => <button key={i} type="button" className={i === p ? 'cp-page-on' : ''} onClick={() => setPage(i)}>{i + 1}</button>)}
                <button type="button" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}><Icon name="chevR" size={12} /></button>
              </span>
            </div>
          </div>}
        </div>
        {oc ? (
          <section className="oc-rx" aria-label={`Prescription for ${PATIENT.name}`}>
            <header className="oc-rx-head">
              <span className="oc-rx-mark" aria-hidden="true">℞</span>
              <span className="oc-rx-who"><strong>{PATIENT.name}</strong><span>{PATIENT.age} · {PATIENT.sex}</span></span>
              <span className="oc-rx-date">{TODAY}</span>
            </header>
            {val.length ? (
              <ol className="oc-rx-list">
                {val.map((m, i) => (
                  <li key={m.id} className="oc-rx-item">
                    <div className="oc-rx-line">
                      <span className="oc-rx-n" aria-hidden="true">{i + 1}</span>
                      <p className="oc-rx-name"><strong>{m.name}</strong><span>{m.strength}</span></p>
                      <button type="button" className="oc-rx-del" onClick={() => remove(m.id)} aria-label={`Delete ${m.name}`}><Icon name="trash" size={15} stroke={2} /><span>Delete</span></button>
                    </div>
                    <div className="oc-rx-meta">
                      <select className="oc-rx-freq" aria-label={`How often, ${m.name}`} value={m.freq} onChange={(e) => patch(m.id, { freq: e.target.value })}>
                        {MED_FREQ.map((f) => <option key={f} value={f}>{freqLabel(f)}</option>)}
                      </select>
                      {m.iv ? (
                        <span className="oc-rx-iv">
                          <span>IV for</span>
                          <input type="number" min={0} aria-label={`IV duration in hours, ${m.name}`} value={m.ivDur} onChange={(e) => patch(m.id, { ivDur: e.target.value })} autoFocus={!m.ivDur} />
                          <span>hours</span>
                          <button type="button" aria-label={`Not IV, ${m.name}`} onClick={() => patch(m.id, { iv: false, ivDur: '' })}><Icon name="x" size={12} stroke={2.4} /></button>
                        </span>
                      ) : (
                        <button type="button" className="oc-rx-ivadd" aria-label={`Give ${m.name} by IV`} title="Give by IV" onClick={() => patch(m.id, { iv: true })}><Icon name="plus" size={12} stroke={2.4} />IV</button>
                      )}
                    </div>
                    <input className="oc-rx-instr" placeholder="Instructions, e.g. take with food" aria-label={`Instructions for ${m.name}`} value={m.note ?? ''} onChange={(e) => patch(m.id, { note: e.target.value })} />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="oc-rx-empty">Nothing prescribed yet. Press Add beside a medicine and choose how often.</p>
            )}
            <footer className="oc-rx-foot"><span>{val.length} {val.length === 1 ? 'medicine' : 'medicines'}</span><span className="oc-rx-sign">Prescribed by you</span></footer>
          </section>
        ) : (
          <div className="cp-rx">
            <div className="cp-rx-top"><span className="cp-rx-logo" aria-hidden="true">R<sub>x</sub></span><span>{oc ? <strong>Prescription for {PATIENT.name}</strong> : <><strong>Name:</strong> {PATIENT.name}</>}</span></div>
            <p className="cp-rx-count">{oc ? (val.length ? `${val.length} medicine${val.length === 1 ? '' : 's'}` : 'Nothing prescribed yet. Add medicines from the list.') : <>You have prescribed <u>{val.length}</u> medications.</>}</p>
            <div className="cp-rx-list">
              {val.map((m) => (
                <div key={m.id} className="cp-rx-card">
                  <button type="button" className="cp-rx-x" aria-label={`Remove ${m.name}`} onClick={() => setAnswer(step.id, val.filter((x) => x.id !== m.id))}><Icon name="x" size={12} stroke={2.6} /></button>
                  <p><strong>Name:</strong> {m.name}</p>
                  <p><strong>Dose:</strong> {m.strength}</p>
                  <p className="cp-rx-row">
                    <label><strong>Frequency:</strong> <select value={m.freq} onChange={(e) => patch(m.id, { freq: e.target.value })}>{MED_FREQ.map((f) => <option key={f}>{f}</option>)}</select></label>
                    <label><strong>IV?</strong> <input type="checkbox" checked={m.iv} onChange={(e) => patch(m.id, { iv: e.target.checked })} /></label>
                    <input type="number" placeholder="IV Dur." aria-label="IV duration" disabled={!m.iv} value={m.ivDur} onChange={(e) => patch(m.id, { ivDur: e.target.value })} />
                  </p>
                </div>
              ))}
            </div>
            <label className="cp-rx-note"><strong>{oc ? 'Instructions for the patient' : 'Prescription recommendations:'}</strong>
              <textarea rows={2} placeholder="eg. 'Take with Food.'" value={chart[`${step.id}:rx`] ?? ''} onChange={(e) => setChart(`${step.id}:rx`, e.target.value)} />
            </label>
          </div>
        )}
      </div>
    </Panel>
  )
}

/* ---------- Lab tests ---------- */
/** High / Low against the standard range ("a - b", "< x", "> x", or one range per sex). Null when it can't tell. */
/* An imaging result. 26 Nov (Samyak): "See full report" opened under the picture, out of sight. Now Image and Report
   are two views of the same place, switched at the top, so the report shows where you're already looking. */
function Imaging({ name, src, report }: { name: string; src: string; report?: string }) {
  const [view, setView] = useState<'image' | 'report'>('image')
  return (
    <div className="cp-xray">
      <div className="oc-img-h">
        <h3>{name}</h3>
        {report && (
          <div className="oc-mode oc-img-tabs" role="group" aria-label="Show" data-mode={view === 'report' ? 'type' : 'talk'}>
            <span className="oc-mode-thumb" aria-hidden="true" />
            <button type="button" aria-pressed={view === 'image'} onClick={() => setView('image')}>Image</button>
            <button type="button" aria-pressed={view === 'report'} onClick={() => setView('report')}>Report</button>
          </div>
        )}
      </div>
      {view === 'image'
        ? <img src={src} alt={`${name} image`} />
        : <div className="oc-img-report"><p className="oc-img-report-l">Radiologist’s report</p><p>{report}</p></div>}
    </div>
  )
}
export function LabsStep({ step, done }: { step: Kind<'labs'>; done: Done }) {
  const { answers, setAnswer, labFocus, setLabFocus } = useSim()
  const val = (answers[step.id] as string[] | undefined) ?? []
  const [query, setQuery] = useState('')
  const pick = (t: string) => {
    if (!val.includes(t)) { if (val.length >= step.applicable) return; setAnswer(step.id, [...val, t]) }
    setLabFocus(t); noteAction(`Opened test: ${t}`)
  }
  const oc = useSim().look === 'oncall'
  const shown = labFocus && val.includes(labFocus) ? labFocus : null
  const res = shown ? LABS[shown] : null
  return (
    <>
      <Panel title={step.title} footer={<Big onClick={() => { setLabFocus(null); done(val) }}>Finish tests</Big>}>
        <p className="cp-help">There are <strong>{step.applicable}</strong> applicable lab tests for this patient, please order the relevant lab tests.</p>
        <p className="cp-q-rule"><span className="cp-pill">{oc ? `${val.length} of ${step.applicable} ordered` : `CHOICES MADE: ${val.length}/${step.applicable}`}</span></p>
        <label className="cp-search"><Icon name="search" size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to search" aria-label="Search lab tests" /></label>
        <div className="cp-scroll">
          <ul className="cp-list">
            {step.tests.filter((t) => t.toLowerCase().includes(query.toLowerCase())).map((t) => (
              <li key={t}><button type="button" className={`cp-row ${val.includes(t) ? 'cp-row-done' : ''}`} onClick={() => pick(t)}>{t}</button></li>
            ))}
          </ul>
        </div>
      </Panel>
      <section className="cp-panel cp-results">
        <h2 className="cp-panel-h">Results{res && oc && <ReportFlag className="oc-flag-h" target={{ kind: res.kind === 'image' ? 'image' : 'lab', what: shown!, asset: res.kind === 'image' ? res.src : undefined }} />}</h2>
        <div className="cp-panel-b cp-scroll">
          {!res && <p className="cp-results-none">{oc ? 'Order a test to see its results here.' : 'Please select a test to see the results'}</p>}
          {res?.kind === 'image' && <Imaging key={shown} name={shown!} src={res.src} report={res.report} />}
          {res?.kind === 'table' && (
            <table className="cp-lab">
              <thead><tr><th>Field</th><th>Patient's Value</th><th>Standard</th><th>Unit</th></tr></thead>
              <tbody>{res.rows.map(([f, v, s, u]) => {
                const flag = oc ? outOfRange(v, s) : null
                return <tr key={f} className={flag ? 'oc-lab-out' : undefined}><td>{f}</td><td><span className="cp-lab-v">{v}</span>{flag && <span className="oc-hl">{flag}</span>}</td><td>{s}</td><td>{u}</td></tr>
              })}</tbody>
            </table>
          )}
        </div>
      </section>
    </>
  )
}

/* ---------- Tags (consultations, recommendations) ---------- */
export function TagsStep({ step, done }: { step: Kind<'tags'>; done: Done }) {
  const { answers, setAnswer } = useSim()
  const val = (answers[step.id] as string[] | undefined) ?? []
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const left = step.options.filter((o) => !val.includes(o) && o.toLowerCase().includes(text.toLowerCase()))
  const add = (o: string) => { setAnswer(step.id, [...val, o]); setText(''); setOpen(false) }
  // 26 Nov: consultations get the tries rule too; Recommendations (your own words allowed) just save.
  const t = useTries(step, done)
  const tried = t.active && !step.custom
  return (
    <>
      <Panel title={step.title} className={tried && t.locked ? 'oc-locked' : ''} footer={<>{tried && <TriesNote t={t} />}<Big onClick={() => (tried ? t.submit(val) : done(val))}>{tried && t.locked ? 'Continue' : 'Submit'}</Big></>}>
        <p className="cp-q">{step.prompt}</p>
        <div className="cp-combo cp-q-rule">
          <label htmlFor={`combo-${step.id}`}>{step.label}</label>
          <div className="cp-combo-in">
            <input id={`combo-${step.id}`} value={text} placeholder={step.placeholder} autoComplete="off" role="combobox" aria-expanded={open} aria-controls={`list-${step.id}`}
              onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onChange={(e) => { setText(e.target.value); setOpen(true) }}
              onKeyDown={(e) => { if (e.key === 'Enter' && text.trim()) { const m = left[0]; if (m && m.toLowerCase() === text.trim().toLowerCase()) add(m); else if (step.custom) add(`${text.trim()} (Custom)`); else if (m) add(m) } }} />
            <Icon name="chevD" size={14} />
            {open && (
              <ul id={`list-${step.id}`} className="cp-combo-list" role="listbox">
                {left.map((o) => <li key={o} role="option" aria-selected="false" onMouseDown={(e) => { e.preventDefault(); add(o) }}>{o}</li>)}
                {!left.length && <li className="cp-empty">{step.custom && text.trim() ? 'Press Enter to add your own' : 'No options'}</li>}
              </ul>
            )}
          </div>
        </div>
        <div className="cp-chips">
          {val.map((o) => (
            <span key={o} className="cp-chip">{o}<button type="button" aria-label={`Remove ${o}`} onClick={() => setAnswer(step.id, val.filter((x) => x !== o))}><Icon name="x" size={9} stroke={3} /></button></span>
          ))}
        </div>
      </Panel>
      <Scene scene={step.scene} />
    </>
  )
}

/* ---------- Either / or ---------- */
export function EitherStep({ step, done }: { step: Kind<'either'>; done: Done }) {
  const { answers } = useSim()
  const c = useCopy()
  if (step.wide) {
    const prev = (answers[`pod${Math.max(1, podOf(step.section) - 1)}-meds`] as MedOrder[] | undefined) ?? []
    return (
      <section className="cp-panel cp-wide cp-either cp-either-wide" style={{ backgroundImage: `url(sim/${step.scene}.jpg)` }}>
        <h2 className="cp-panel-h">&nbsp;</h2>
        <div className="cp-either-b">
          <p className="cp-either-q">{step.question}</p>
          <div className="cp-either-row">
            <div>
              <button type="button" className="cp-either-btn" onClick={() => done(step.a)}>{c(step.a)}</button>
              <div className="cp-prev">
                {prev.length ? prev.map((m, i) => <p key={m.id}><strong>{i + 1}. Name:</strong> {m.name}<br /><strong>Dose:</strong> {m.strength}<br /><strong>Frequency:</strong> {m.freq}</p>) : <p>No medications from the previous day.</p>}
                <p className="cp-prev-i"><strong>Instructions:</strong><br />No given instructions</p>
              </div>
            </div>
            <span className="cp-or">- Or -</span>
            <div><button type="button" className="cp-either-btn" onClick={() => done(step.b)}>{c(step.b)}</button></div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <>
      <section className="cp-panel cp-either">
        <h2 className="cp-panel-h">{c(step.title)}</h2>
        <div className="cp-either-b">
          <p className="cp-either-q">{step.question}</p>
          <div className="cp-either-col">
            <button type="button" className="cp-either-btn" onClick={() => done(step.a)}>{c(step.a)}</button>
            <span className="cp-or">- Or -</span>
            <button type="button" className="cp-either-btn" onClick={() => done(step.b)}>{c(step.b)}</button>
          </div>
        </div>
      </section>
      <Scene scene={step.scene} />
    </>
  )
}

/* ---------- Repeat previous orders (RPO) ----------
   26 Nov (Samyak), second pass: no separate screen before the page. "Can we not just include the RPO button… inside the
   lab test or the tab itself? Like when you click on it, it just orders the same test." From Day 2, the room, exam, labs,
   orders and medicines pages show one strip at the top of their own panel: what you chose yesterday, and Repeat. Repeat
   fills today's page with yesterday's choices; you can still change them, then submit as usual. Yesterday's note is one
   tap away on the same strip, read only. */
type RpoKind = 'room' | 'labs' | 'orders' | 'meds'
const rpoKind = (step: Step): RpoKind | null => {
  if (podOf(step.section) < 2) return null
  if (step.kind === 'radio' && step.id.endsWith('-room')) return 'room'
  return step.kind === 'labs' || step.kind === 'orders' || step.kind === 'meds' ? step.kind : null
}
const RPO_WHAT: Record<RpoKind, string> = { room: 'room', labs: 'tests', orders: 'orders', meds: 'medicines' }
/** Yesterday's page of the same kind: Day n−1's, or for Day 2's exam and labs, the ones from when he was admitted. */
function rpoPrev(step: Step): { id: string; day: string } | null {
  const n = podOf(step.section)
  const suffix = step.id.replace(/^pod\d+-/, '')
  const same = STEPS.find((s) => s.id === `pod${n - 1}-${suffix}`)
  if (same) return { id: same.id, day: `Day ${n - 1}` }
  const base = STEPS.find((s) => s.id === suffix && s.kind === step.kind)
  return base ? { id: base.id, day: 'Admission' } : null
}
/** Prototype only: when you jump to a later day without doing the one before, yesterday is filled with a believable
    sample so Repeat can be tried. A day you did do (even with nothing ordered) is always shown as you left it. */
function rpoSample(step: Step): unknown {
  switch (step.kind) {
    case 'labs': return (step.correct ?? step.tests).slice(0, 3)
    case 'meds': return [
      { id: 1, name: 'Acetylsalicylic acid (Aspirin)', strength: '81mg tab', freq: '24H', iv: false, ivDur: '' },
      { id: 2, name: 'Metoprolol', strength: '25mg tab', freq: '12H', iv: false, ivDur: '', note: 'Hold if heart rate under 55' },
    ]
    case 'orders': return step.repeat ?? Object.fromEntries(step.categories.map((c) => [c.name, c.correct ?? c.groups[0]?.options?.[0] ?? '']).filter(([, v]) => v))
    case 'radio': return step.correct
    case 'exam': return { general: CASE.examRequired.slice(0, 6), additional: [] }
    default: return undefined
  }
}
const SOAP_ROWS: [string, string][] = [['s', 'Subjective'], ['o', 'Objective'], ['a', 'Assessment'], ['p', 'Plan']]
const same = (x: unknown, y: unknown) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null)

function RpoStep({ step, done, kind }: { step: Step; done: Done; kind: RpoKind }) {
  const { answers, setAnswer, chart } = useSim()
  const [k, setK] = useState(0)
  const [noteOpen, setNoteOpen] = useState(false)
  const prev = rpoPrev(step)
  const prevStep = prev && STEPS.find((s) => s.id === prev.id)
  const prevVal = prev ? (answers[prev.id] !== undefined ? answers[prev.id] : rpoSample(step)) : undefined
  const lines = prevStep && prevVal !== undefined ? yours(prevStep, prevVal).map((l) => l.replace(/ \| /g, ' · ')) : []
  const n = podOf(step.section)
  const note = SOAP_ROWS.map(([key, label]) => [label, (chart[`pod${n - 1}:${key}`] ?? '').trim()] as const)
  const hasNote = note.some(([, v]) => v)
  const day = prev?.day ?? `Day ${n - 1}`
  const repeated = lines.length > 0 && same(answers[step.id], prevVal)
  // Repeat only fills the page in. Submit is checked like any other answer, with the same tries (26 Nov, Samyak: "even
  // if I'm repeating previous orders and they were incorrect, you give me 3 mistakes again"). Only the room's page is
  // redrawn to show the copied pick; the others read the answer as it changes, so their tries carry on.
  const repeat = () => { setAnswer(step.id, JSON.parse(JSON.stringify(prevVal))); if (kind === 'room') setK((x) => x + 1) }
  // The strip does the repeating, so the old per-row Repeat buttons on General order go.
  const plain = (step.kind === 'orders' ? { ...step, repeat: undefined } : step) as Step
  const node = (
    <div className="oc-rpo" role="region" aria-label={`${day}: your ${RPO_WHAT[kind]}`}>
      <div className="oc-rpo-row">
        <div className="oc-rpo-txt">
          <span className="oc-rpo-k">{day}</span>
          <span className="oc-rpo-sum" title={lines.join('\n')}>{lines.length ? lines.join(' · ') : `No ${RPO_WHAT[kind]} on ${day}`}</span>
        </div>
        {lines.length > 0 && (repeated
          ? <span className="oc-rpo-done">Same as {day}</span>
          : <button type="button" className="oc-btn-2 oc-rpo-btn" onClick={repeat}><Icon name="restart" size={16} />Repeat {RPO_WHAT[kind]}</button>)}
      </div>
      {n > 1 && <button type="button" className="oc-rpo-link" aria-expanded={noteOpen} onClick={() => setNoteOpen((o) => !o)}>{noteOpen ? 'Hide' : 'See'} your Day {n - 1} note</button>}
      {noteOpen && (hasNote
        ? <dl className="oc-rpo-note">{note.map(([label, v]) => <div key={label}><dt>{label[0]}</dt><dd>{v || <span className="oc-rpo-dash">Not written</span>}</dd></div>)}</dl>
        : <p className="oc-rpo-dash">You didn’t write a note for Day {n - 1}.</p>)}
    </div>
  )
  return (
    <RpoSlot.Provider value={{ title: step.title, node }}>
      <StepView key={k} step={plain} done={done} raw />
    </RpoSlot.Provider>
  )
}

export function StepView({ step, done, raw }: { step: Step; done: Done; raw?: boolean }) {
  const look = useSim().look
  const rk = !raw && look === 'oncall' ? rpoKind(step) : null
  if (rk) return <RpoStep key={step.id} step={step} done={done} kind={rk} />
  switch (step.kind) {
    case 'history': return <HistorySwitch step={step} done={done} />
    case 'exam': return <ExamStep step={step} done={done} />
    case 'radio': return <RadioStep step={step} done={done} />
    case 'check': return <CheckStep step={step} done={done} />
    case 'orders': return <OrdersStep step={step} done={done} />
    case 'inputs': return <InputsStep step={step} done={done} />
    case 'meds': return <MedsStep step={step} done={done} />
    case 'labs': return <LabsStep step={step} done={done} />
    case 'tags': return <TagsStep step={step} done={done} />
    case 'either': return <EitherStep step={step} done={done} />
  }
}
