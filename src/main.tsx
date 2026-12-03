// Must stay first: brings the Admin's latest saves into this address before the catalog reads them (dev only).
import './dev/adminSync'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import { playInView } from './components/motion'
import { AppProvider, useApp } from './state/app'
import { DemoBar, useDemoActions, useDemoSettings } from './dev/DemoBar'
import { DeviceFrame, FrameBridge, frameInitial, inDeviceFrame } from './dev/DeviceFrame'
import { SCENARIOS } from './dev/scenarios'
import { startPlace } from './dev/justFixed'
import { toHash } from './state/app'
import { DEBRIEF_ONLY, DEBRIEF_PATIENTS } from './state/prototypeFlags'
import { DebriefOnlyBar } from './dev/DebriefOnlyBar'
import { Home } from './screens/Home'
import { Rotations } from './screens/Rotations'
import { OnCall, ShiftReport } from './screens/OnCall'
import { Progress } from './screens/Progress'
import { Portfolio } from './screens/Portfolio'
import { MyPortfolio } from './screens/MyPortfolio'
import { Settings } from './screens/Account'
import { Library } from './screens/Library'
import { PatientPage } from './screens/PatientPage'
import { Visit } from './screens/Visit'
import { Debrief } from './screens/Debrief'
import { Checkout, Landing, Onboarding, Plans, SignUp, YourPlan } from './screens/Public'
import { BrandSheet } from './dev/BrandSheet'
import { CompetencyMap } from './dev/CompetencyMap'
import { Admin } from './admin/Admin'
import { demoLearnerFromAdmin } from './admin/people'
import { FRAME_HASH } from './admin/briefingFrameProtocol'
import { lazy, Suspense } from 'react'

/** Admin → Briefings opens the learner's briefing player in a frame at this address (3 Dec): only the player. */
const BRIEFING_FRAME = location.hash === FRAME_HASH
const BriefingFrame = lazy(() => import('./admin/BriefingFrame'))

function Router() {
  const { route } = useApp()
  if (route.page === 'admin' || route.page.startsWith('admin-')) return <Admin page={route.page} />
  switch (route.page) {
    case 'rotations': return <Rotations />
    case 'oncall': return <OnCall />
    case 'report': return <ShiftReport id={route.id ?? 'this-week'} />
    case 'progress': return <Progress />
    case 'portfolio': return <MyPortfolio />
    case 'eportfolio': return <Portfolio />
    case 'library': return <Library id={route.id} />
    case 'account': case 'billing': return <Settings />
    case 'patient': return <PatientPage id={route.id ?? ''} />
    case 'visit': return <Visit id={route.id ?? ''} />
    case 'debrief': return <Debrief id={route.id ?? ''} />
    case 'landing': return <Landing />
    case 'onboarding': return <Onboarding />
    case 'plan': return <YourPlan />
    case 'signup': return <SignUp mode="signup" />
    case 'signin': return <SignUp mode="signin" />
    case 'plans': return <Plans />
    case 'checkout': return <Checkout />
    case 'brand': return <BrandSheet />
    case 'competency-map': return <CompetencyMap />
    default: return <Home />
  }
}

// Prototype only: a plan the Admin set for the demo learner (Admin → Learners) applies on load.
const fromAdmin = demoLearnerFromAdmin()
const startLearner = () => {
  const l = SCENARIOS.find((s) => s.id === 'paused')!.build()
  return fromAdmin ? { ...l, plan: fromAdmin.plan, trialEnds: fromAdmin.plan === 'trial' ? '15 Nov' : l.trialEnds } : l
}

const quietTips = { tipsSeen: Object.fromEntries(['home', 'rotations', 'oncall', 'progress', 'portfolio', 'library', 'account', 'patient', 'debrief'].map((p) => [p, true])) }

// Prototype only (12 Nov): start where you were in this tab, or on the newest fix in dev/justFixed.ts.
// An #admin address opens the Admin as before.
// The debrief-only build starts on a debrief (the one in the address, if it's one it shows), as a Premium learner so
// every note is there.
const debriefStart = () => {
  const m = location.hash.match(/^#debrief-(.+)$/)
  const id = m && DEBRIEF_PATIENTS.includes(m[1]) ? m[1] : DEBRIEF_PATIENTS[0]
  return { learner: { ...SCENARIOS.find((s) => s.id === 'paused')!.build(), plan: 'premium' as const }, route: { page: 'debrief', id }, view: quietTips }
}
const start = DEBRIEF_ONLY ? debriefStart() : BRIEFING_FRAME || inDeviceFrame || location.hash.startsWith('#admin') ? null : startPlace()
// A simulation visit keeps its page in the address (#visit-daniel-carter/history), so a reload lands on the same page.
if (start && !location.hash.startsWith(toHash(start.route) + '/')) history.replaceState(null, '', toHash(start.route))

/** Inside the phone or tablet frame (prototype only): no controls of its own; the outer page's controls drive it. */
function InFrame() {
  const api = useDemoActions()
  const { route } = useApp()
  return <FrameBridge api={api} page={route.page} />
}

function App() {
  const demo = useDemoSettings()
  const given = frameInitial()
  const framed = !DEBRIEF_ONLY && !inDeviceFrame && demo.device !== 'desktop'
  return (
    <AppProvider initial={given ? { learner: given.learner, route: given.route, view: given.view ?? quietTips } : start ?? { learner: startLearner(), route: { page: 'home' }, view: quietTips }}>
      {DEBRIEF_ONLY ? <DebriefOnlyBar /> : inDeviceFrame ? <InFrame /> : <DemoBar {...demo} />}
      {framed ? <DeviceFrame device={demo.device} reloadKey={demo.reloadKey} /> : <Router />}
    </AppProvider>
  )
}

playInView()
createRoot(document.getElementById('root')!).render(<StrictMode>{BRIEFING_FRAME ? <Suspense fallback={null}><BriefingFrame /></Suspense> : <App />}</StrictMode>)
