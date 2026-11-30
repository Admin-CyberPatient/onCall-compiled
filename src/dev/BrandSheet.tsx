// Logo sheet (prototype only, #brand): every logo variant at the sizes we use, the small-size fixes, and iterations.
// Not a learner page. Lives in dev/ so production never imports it.
import type { ReactNode } from 'react'
import { AppIcon, Logo } from '../components/Logo'
import b from './brand.module.css'

function Tile({ label, note, dark, children }: { label: string; note?: string; dark?: boolean; children: ReactNode }) {
  return (
    <figure className={b.tile}>
      <div className={[b.stage, dark ? b.stageDark : ''].join(' ')}>{children}</div>
      <figcaption className={b.cap}><strong>{label}</strong>{note && <span>{note}</span>}</figcaption>
    </figure>
  )
}

export function BrandSheet() {
  return (
    <div className={b.page}>
      <header className={b.head}>
        <p className={b.eyebrow}>OnCall logo · prototype sheet</p>
        <h1 className={b.h1}>One logo, four sizes</h1>
        <p className={b.lede}>Built from the vector master. Pick the variant by the space it gets. Below 240px the drawn byline stops being readable, so it switches to real text. Below about 120px the heartbeat is thickened so it doesn’t break up.</p>
      </header>

      <section className={b.section} aria-labelledby="b-variants">
        <h2 id="b-variants" className={b.h2}>Variants</h2>
        <div className={b.grid}>
          <Tile label="Lockup" note="240px and wider. Landing page, certificate, emails."><Logo variant="lockup" width={320} /></Tile>
          <Tile label="Stacked" note="100–240px. Sidebar (150px), sign-up (140px). Byline is live text."><Logo variant="stacked" width={150} /></Tile>
          <Tile label="Wordmark" note="Tight spaces. Phone header (96px)."><Logo variant="wordmark" width={96} /></Tile>
          <Tile label="Mark" note="Square. Favicon, app icon, avatar-sized spots."><Logo variant="mark" width={64} /></Tile>
        </div>
      </section>

      <section className={b.section} aria-labelledby="b-small">
        <h2 id="b-small" className={b.h2}>Small sizes</h2>
        <div className={b.grid}>
          <Tile label="Drawn byline at 150px" note="Before: “by CyberPatient™” is about 8px tall."><Logo variant="lockup" width={150} /></Tile>
          <Tile label="Live byline at 150px" note="After: 13px text, same width."><Logo variant="stacked" width={150} /></Tile>
          <Tile label="Heartbeat as drawn, 96px" note="Before: the line is about 1px and fades."><Logo variant="wordmark" width={96} beat="master" /></Tile>
          <Tile label="Heartbeat thickened, 96px" note="After: kept at about 2px. Automatic below ~200px."><Logo variant="wordmark" width={96} /></Tile>
        </div>
      </section>

      <section className={b.section} aria-labelledby="b-dark">
        <h2 id="b-dark" className={b.h2}>On dark and as an icon</h2>
        <div className={b.grid}>
          <Tile label="White lockup" note="On OnCall navy, photos or the certificate band." dark><Logo variant="lockup" width={280} tone="white" /></Tile>
          <Tile label="White stacked" dark><Logo variant="stacked" width={150} tone="white" /></Tile>
          <Tile label="App icon" note="Home screen and store listings. Mark at 68% of the square.">
            <div className={b.row}><AppIcon size={96} /><AppIcon size={64} /><AppIcon size={40} /></div>
          </Tile>
          <Tile label="Favicon" note="Browser tab, at real size.">
            <div className={b.row}><img src="favicon.svg" width={32} height={32} alt="Favicon at 32px" /><img src="favicon.svg" width={16} height={16} alt="Favicon at 16px" /></div>
          </Tile>
        </div>
      </section>

      <section className={b.section} aria-labelledby="b-iter">
        <h2 id="b-iter" className={b.h2}>Iterations to consider</h2>
        <div className={b.grid}>
          <Tile label="Heartbeat draws in" note="Adopted. Draws once when the app or a public page first opens; sweeps on a loop while a visit loads. Off with reduced motion or Motion: None."><Logo variant="lockup" width={280} animate="once" key="anim" /></Tile>
          <Tile label="Mark beside the name" note="A horizontal lockup for tight headers: icon plus wordmark.">
            <div className={b.row}><AppIcon size={40} /><Logo variant="wordmark" width={120} /></div>
          </Tile>
        </div>
      </section>
    </div>
  )
}
