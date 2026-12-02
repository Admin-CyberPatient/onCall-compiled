// Dev only (scenes.html on the dev server): every lecture scene on one page, for filming with the Stage Show tools.
// ?only=<n> shows one scene; ?still shows each scene's last frame instead of playing it.
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { allScenes } from '../simulation/lectureScenes'

const q = new URLSearchParams(location.search)
const only = q.get('only')
const still = q.has('still')

function One({ i }: { i: number }) {
  const [run, setRun] = useState(0)
  const d = allScenes()[i]
  return (
    <section id={`scene-${i}`} style={{ width: 'min(100%, 760px)', margin: '0 auto 40px', padding: '0 16px' }}>
      <p style={{ font: '600 13px/1.4 Figtree, sans-serif', color: '#4a5568' }}>{i}. {d.title} <button onClick={() => setRun(run + 1)}>Replay</button></p>
      <d.Scene key={run} play={!still} onDone={() => {}} />
    </section>
  )
}
createRoot(document.getElementById('root')!).render(
  <>{allScenes().map((_, i) => (only === null || Number(only) === i) && <One key={i} i={i} />)}</>,
)
