// Checkout, proposed 11 Nov (Samyak: "look for inspiration for how checkout works on Mobbin ... we are using Stripe").
// One page, two columns (Descript, Meetup, Calm, NYT): what you're buying on the left, how you pay on the right.
// Built for Stripe Checkout Sessions with Elements: the Express Checkout Element (Apple Pay, Google Pay, Link) above the
// Payment Element (card, local methods), both styled to OnCall with Stripe's Appearance API. The card fields here are
// stand-ins drawn in OnCall's style; in production Stripe renders them (OnCall never sees the card number).
// Steps (view.coStep): pay · trial · confirm (bank check, 3D Secure) · failed · welcome · trialok.
import { useApp, useView } from '../state/app'
import { Button, Icon, Portrait, Tag } from '../components/basics'
import { Bare } from '../components/Shell'
import { PATIENTS, ROTATIONS, nextPatient } from '../data/catalog'
import { usePrice } from '../data/pricing'
import u from '../components/ui.module.css'
import co from './checkout.module.css'

// The prototype's trial ends on 15 Nov (demo bar, Settings). Stripe sends `customer.subscription.trial_will_end`
// three days before the end, which is when OnCall emails the reminder.
const TRIAL_END = '15 Nov'
const REMIND = '12 Nov'
const PHASES = ['Guided', 'Guided', 'Supervised', 'Supervised', 'Independent', 'Independent']

/** Tax by region, for the prototype only. Production: Stripe Tax works it out from the card's country and postal code. */
function taxOf(regionId: string) {
  if (regionId === 'ca') return { label: 'HST (Ontario, 13%)', rate: 0.13 }
  if (regionId === 'us') return { label: 'Sales tax', rate: 0 }
  return { label: 'VAT or GST', rate: 0, included: true }
}

function AppleMark() {
  return <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 4.9c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z" /></svg>
}

export function Checkout() {
  const { learner: l, go, setLearner, view, setView } = useApp()
  const PRICE = usePrice()
  const [step, setStep] = useView<string>('coStep', 'pay')
  const period = ((view.period as string) ?? 'year') as 'year' | 'month'
  const trial = step === 'trial' || ((step === 'confirm' || step === 'failed') && view.coTrial === true)
  const base = period === 'year' ? PRICE.region.year : PRICE.region.month
  const tax = taxOf(PRICE.regionId)
  const taxAmt = Math.round(base * tax.rate * 100) / 100
  const total = Math.round((base + taxAmt) * 100) / 100
  const fmt = (n: number) => PRICE.region.fmt(n)
  const every = period === 'year' ? 'every year' : 'every month'
  const nx = nextPatient({ ...l, plan: 'premium' })
  const np = nx ? PATIENTS[nx] : null
  const nr = nx ? ROTATIONS.find((r) => r.patients.includes(nx)) : undefined
  const phase = nx && nr ? PHASES[nr.patients.indexOf(nx)] : ''
  const back = (view.coBack as string) ?? (trial ? 'home' : 'plans')

  const submit = () => setView({ coStep: 'confirm', coTrial: trial })
  const finish = () => {
    if (view.coTrial) { setLearner((x) => ({ ...x, plan: 'trial', trialEnds: TRIAL_END })); setStep('trialok') }
    else { setLearner((x) => ({ ...x, plan: 'premium', trialEnds: undefined })); setStep('welcome') }
  }

  if (step === 'welcome' || step === 'trialok') {
    const ok = step === 'welcome'
    return (
      <Bare>
        <div className={co.done}>
          <section className={[u.card, co.doneCard].join(' ')} aria-labelledby="co-ok">
            <span className={co.doneTick} aria-hidden="true"><Icon name="check" size={26} stroke={2.5} /></span>
            <div className={co.doneHead}>
              <h1 id="co-ok" className={u.h2Big}>{ok ? 'You’re on Premium' : 'Your free trial has started'}</h1>
              <p className={u.small}>{ok
                ? <>Every patient, certificates and shifts are open. We’ve emailed your receipt: {fmt(total)}, renews {every}.</>
                : <>Everything is open until {TRIAL_END}. Nothing was charged today. We’ll email you on {REMIND}, three days before it ends.</>}</p>
            </div>
            {np && (
              <div className={co.next}>
                <span className={co.nextImg}><Portrait src={np.portrait} name={np.name} /></span>
                <span className={co.nextBody}>
                  <span className={u.eyebrowLearn}>{ok ? 'Next up' : 'Your next patient'}</span>
                  <strong className={u.h3}>{np.name}, {np.age}</strong>
                  <span className={u.sub}>{nr?.name} · {phase}</span>
                </span>
              </div>
            )}
            <div className={co.doneActions}>
              {np ? <Button variant="learn" size="lg" onClick={() => go('patient', nx ?? undefined)}>Meet {np.name}</Button> : <Button variant="learn" size="lg" onClick={() => go('home')}>Go to Home</Button>}
              {np && <Button variant="link" onClick={() => go('home')}>Go to Home</Button>}
            </div>
            <p className={u.cap}>{ok ? 'Change your plan, card or receipts any time in Settings → Plan and billing.' : 'Cancel any time before ' + TRIAL_END + ' in Settings → Plan and billing, and you won’t pay.'}</p>
          </section>
        </div>
      </Bare>
    )
  }

  const confirming = step === 'confirm'
  const failed = step === 'failed'
  return (
    <Bare top={<Button variant="link" onClick={() => go(back)}><Icon name="back" size={16} />Back</Button>}>
      <div className={co.split}>
        <section className={co.sum} aria-labelledby="co-sum">
          <p className={u.eyebrowLearn} id="co-sum">OnCall Premium</p>
          {trial
            ? <div className={co.big}><strong>7 days free</strong><span>Then {fmt(base)} {period === 'year' ? 'a year' : 'a month'} from {TRIAL_END}</span></div>
            : <div className={co.big}><strong>{fmt(base)}</strong><span>{period === 'year' ? 'a year' : 'a month'}, {tax.included ? 'tax included' : 'plus tax'}</span></div>}
          <div role="radiogroup" aria-label="Billing period" className={co.periods}>
            {(['year', 'month'] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={period === p} className={co.period} onClick={() => setView({ period: p })} disabled={confirming}>
                <span className={co.radio} aria-hidden="true" />
                <span className={co.periodName}>{p === 'year' ? 'Yearly' : 'Monthly'}</span>
                {p === 'year' && <Tag tone="learn">{PRICE.saving}</Tag>}
                <span className={co.periodPrice}>{p === 'year' ? `${PRICE.year} a year` : `${PRICE.month} a month`}</span>
              </button>
            ))}
          </div>
          <ul className={co.gets}>
            {['Every patient in every rotation', 'A certificate for each rotation you finish', 'Shifts, once you have a certificate'].map((g) => <li key={g}><Icon name="check" size={16} stroke={2.25} />{g}</li>)}
          </ul>
          {np && (
            <div className={co.sumNext}>
              <span className={co.sumNextImg}><Portrait src={np.portrait} name={np.name} /></span>
              <span><span className={u.cap}>Next up</span><strong className={u.strong}>{np.name}</strong><span className={u.cap}>{nr?.name} · {phase}</span></span>
            </div>
          )}
          <dl className={co.lines}>
            <div><dt>Premium, {period === 'year' ? 'yearly' : 'monthly'}{trial ? `, from ${TRIAL_END}` : ''}</dt><dd>{fmt(base)}</dd></div>
            <div><dt>{tax.label}</dt><dd>{tax.included ? 'Included' : fmt(taxAmt)}</dd></div>
            <div className={co.promo}><dt><button type="button" className={co.linkBtn}>Add a promotion code</button></dt><dd /></div>
            <div className={co.total}><dt>Due today</dt><dd>{trial ? fmt(0) : fmt(total)}</dd></div>
            <div className={co.after}><dt>{trial ? `From ${TRIAL_END}` : 'Then'}</dt><dd>{fmt(total)} {every}</dd></div>
          </dl>
          {trial && (
            <ol className={co.timeline} aria-label="How the trial works">
              <li><span className={co.dot}><Icon name="star" size={14} /></span><span><strong>Today</strong><span>Premium opens. Nothing is charged.</span></span></li>
              <li><span className={co.dot}><Icon name="send" size={14} /></span><span><strong>{REMIND}</strong><span>We email you a reminder.</span></span></li>
              <li><span className={co.dot}><Icon name="calendar" size={14} /></span><span><strong>{TRIAL_END}</strong><span>Your first payment, unless you cancel before.</span></span></li>
            </ol>
          )}
        </section>

        <section className={co.pay} aria-labelledby="co-pay">
          <div className={co.payHead}>
            <h1 id="co-pay" className={u.h2Big}>{trial ? 'Start your free trial' : 'Pay for Premium'}</h1>
            <p className={u.sub}>{trial ? 'Add a card for after the trial. You won’t be charged today.' : 'Cancel any time in Settings.'}</p>
          </div>
          <div className={co.express} aria-label="Pay with a wallet">
            <button type="button" className={[co.wallet, co.apple].join(' ')} disabled={confirming}><AppleMark /> Pay</button>
            <button type="button" className={[co.wallet, co.gpay].join(' ')} disabled={confirming}><span className={co.gpayG} aria-hidden="true">G</span> Pay</button>
            <button type="button" className={[co.wallet, co.link].join(' ')} disabled={confirming}><span className={co.linkMark}>link</span></button>
          </div>
          <p className={co.or}>or pay with card</p>
          <form className={co.form} onSubmit={(e) => { e.preventDefault(); submit() }} noValidate>
            <fieldset className={co.stripe} disabled={confirming}>
              <legend className="sr-only">Card details</legend>
              <label className={co.f}>Card number
                <span className={[co.box, failed ? co.boxBad : ''].join(' ')} aria-invalid={failed || undefined}>
                  <span className={co.val}>4242 4242 4242 4242</span>
                  <span className={co.brands} aria-hidden="true"><i>VISA</i><i>MC</i><i>AMEX</i></span>
                </span>
              </label>
              {failed && <p className={u.error} role="alert"><Icon name="info" size={16} />Your card was declined. Nothing was charged. Try another card, or pay with Apple Pay or Google Pay.</p>}
              <div className={co.two}>
                <label className={co.f}>Expiry<span className={co.box}><span className={co.val}>09 / 29</span></span></label>
                <label className={co.f}>Security code<span className={co.box}><span className={co.val}>•••</span></span></label>
              </div>
              <div className={co.two}>
                <label className={co.f}>Country<span className={co.box}><span className={co.val}>{PRICE.region.label === 'Other countries' ? 'Choose a country' : PRICE.region.label === 'European Union' ? 'Ireland' : PRICE.region.label}</span><Icon name="down" size={16} /></span></label>
                <label className={co.f}>Postal code<span className={co.box}><span className={co.val}>M5V 2T6</span></span></label>
              </div>
            </fieldset>
            <Button type="submit" variant="learn" full size="lg" disabled={confirming}>
              {confirming ? <><span className={co.spin} aria-hidden="true" />Confirming with your bank…</> : trial ? 'Start my free trial' : `Pay ${fmt(total)}`}
            </Button>
            <p className={co.terms}>{trial
              ? <>Nothing today. From {TRIAL_END}, {fmt(total)} {every} until you cancel. By starting, you allow CyberPatient to charge this card then.</>
              : <>{fmt(total)} today, then {every} until you cancel. By paying, you allow CyberPatient to charge this card for it.</>}</p>
          </form>
          <p className={co.secure}><Icon name="lock" size={14} /><span>Payments by <strong>stripe</strong>.</span><span>OnCall never sees your card number.</span><span aria-hidden="true">·</span><button type="button" className={co.linkBtn}>Terms</button><button type="button" className={co.linkBtn}>Privacy</button></p>
          {/* Prototype only: what the payment provider would decide. */}
          {!confirming && <div className={co.demo}><button type="button" className={co.linkBtn} onClick={() => setView({ coStep: 'failed', coTrial: trial })}>Show a declined card</button></div>}
        </section>
      </div>

      {confirming && (
        <div className={co.bank} role="dialog" aria-modal="true" aria-labelledby="co-bank">
          <div className={co.bankCard}>
            <p className={co.bankTop}><Icon name="lock" size={14} />Your bank</p>
            <h2 id="co-bank" className={u.h3}>Confirm it’s you</h2>
            <p className={u.small}>Your bank may ask you to approve this in its app, or send a code. Stripe shows its window here; OnCall waits until it’s done.</p>
            <div className={co.bankActions}>
              <Button variant="learn" onClick={finish}>Approve</Button>
              <Button variant="link" onClick={() => setView({ coStep: 'failed' })}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </Bare>
  )
}
