// Library parts (20 Nov): the search box, a collection card, an article row and the article reader's body.
// Presentational only: content comes in as props (data/library.ts), clicks go out.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './basics'
import { countLabel, kindOf, sizeOf, type LibArticle, type LibBlock, type LibCollection, type LibSection } from '../data/library'
import s from './library.module.css'

export function LibrarySearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className={s.search} role="search" data-tour="libsearch">
      <Icon name="search" size={18} stroke={2} />
      <input ref={ref} type="search" className={s.searchInput} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder="Search the library" aria-label="Search the library" autoComplete="off" />
      {value && <button type="button" className={s.searchClear} aria-label="Clear search" onClick={() => { onChange(''); ref.current?.focus() }}><Icon name="close" size={16} stroke={2} /></button>}
    </div>
  )
}

/** A picture that leaves no broken-image mark: if it can't load, `fallback` shows in its place. Decorative (alt ""):
 *  the name is always written beside it. */
function Pic({ src, fallback }: { src: string; fallback?: ReactNode }) {
  const [lost, setLost] = useState(false)
  return lost ? <>{fallback}</> : <img src={src} alt="" onError={() => setLost(true)} />
}

/** One collection: its name, how many articles, and the first few collections inside it.
 *  `look`: 'cover' puts its picture across the top (Library home); 'side' puts a small one beside the text
 *  (collections inside a collection, when any of them has one); 'plain' is text only. With no picture, a quiet
 *  tile with the Library mark stands in. */
export function CollectionCard({ c, inside, look, onOpen }: { c: LibCollection; inside: string[]; look: 'cover' | 'side' | 'plain'; onOpen: () => void }) {
  const shown = inside.slice(0, 3)
  const mark = <Icon name="Library" size={look === 'cover' ? 30 : 22} stroke={1.75} />
  const pics = c.cover ? [c.cover] : c.covers ?? []
  return (
    <button type="button" className={[s.cCard, look === 'cover' ? s.cCover : look === 'side' ? s.cSide : s.cPlain].join(' ')} onClick={onOpen}>
      {look === 'cover'
        ? <span className={s.cMedia} aria-hidden="true">{pics.length ? pics.map((p) => <Pic key={p} src={p} />) : mark}</span>
        : look === 'side' && <span className={s.cThumb} aria-hidden="true">{c.cover ? <Pic src={c.cover} fallback={mark} /> : mark}</span>}
      <span className={s.cBody}>
        <span className={s.cName}>{c.name}</span>
        <span className={s.cCount}>{countLabel(c.count)}</span>
        {shown.length > 0 && <span className={s.cInside}>{shown.join(' · ')}{inside.length > shown.length ? ` · ${inside.length - shown.length} more` : ''}</span>}
        {look === 'cover' && <span className={s.cGo}>Open<Icon name="arrow" size={14} stroke={2} /></span>}
      </span>
    </button>
  )
}

/** A collection's cover for the page header, beside its title. */
export function CollectionCover({ src }: { src: string }) {
  return <span className={s.headCover} aria-hidden="true"><Pic src={src} /></span>
}

/** One article in a list. `note` replaces the opening line (the skill it helps with, or the collection it's in). */
export function ArticleRow({ a, note, onOpen }: { a: LibArticle; note?: string; onOpen: () => void }) {
  const kind = kindOf(a)
  const size = sizeOf(a)
  return (
    <button type="button" className={s.aRow} onClick={onOpen}>
      <span className={[s.aIcon, kind === 'Video' && !a.thumb ? s.aIconVideo : ''].join(' ')} aria-hidden="true">
        <Icon name={kind === 'Video' ? 'play' : 'doc'} size={18} stroke={2} />
        {a.thumb && <Pic src={a.thumb} />}
        {a.thumb && kind === 'Video' && <span className={s.aPlay}><Icon name="play" size={10} stroke={2.5} /></span>}
      </span>
      <span className={s.aText}>
        <span className={s.aTitle}>{a.title}</span>
        {(note || a.about) && <span className={s.aAbout}>{note || a.about}</span>}
      </span>
      <span className={s.aMeta}><strong>{kind}</strong>{size ? ' · ' + size : ''}</span>
      <Icon name="chevron" size={16} stroke={2} />
    </button>
  )
}

/** A video: a poster with its name; pressing it puts the player in its place. */
function Video({ src, label }: { src: string; label?: string }) {
  const [state, setState] = useState<'poster' | 'playing' | 'failed'>('poster')
  return (
    <figure className={s.video}>
      {state === 'playing'
        ? <video className={s.player} src={src} controls autoPlay playsInline onError={() => setState('failed')} aria-label={label ?? 'Video'} />
        : (
          <button type="button" className={s.poster} onClick={() => setState('playing')} aria-label={'Play' + (label ? ': ' + label : ' video')}>
            <span className={s.posterPlay}><Icon name="play" size={26} stroke={2} /></span>
            {label && <span className={s.posterLabel}>{label}</span>}
          </button>
        )}
      {state === 'failed' && <figcaption className={s.videoCap} role="status">This video can’t play here. Try again in a moment.</figcaption>}
    </figure>
  )
}

function Figure({ src, alt, cap }: { src: string; alt?: string; cap?: string }) {
  const [lost, setLost] = useState(!src)
  if (lost) return <p className={s.lost}><Icon name="info" size={14} stroke={2} />Image unavailable</p>
  return (
    <figure className={s.figure}>
      <img src={src} alt={alt ?? ''} loading="lazy" referrerPolicy="no-referrer" onError={() => setLost(true)} />
      {cap && <figcaption className={s.figCap}>{cap}</figcaption>}
    </figure>
  )
}

function Block({ b }: { b: LibBlock }) {
  if (b.t === 'video') return <Video src={b.src} label={b.label} />
  if (b.t === 'img') return <Figure src={b.src} alt={b.alt} cap={b.cap} />
  // The markup is cleaned to a short list of plain tags when library.json is built (scripts/build-library.mjs).
  return <div className={s.body} dangerouslySetInnerHTML={{ __html: b.html }} />
}

const anchor = (id: string) => 'lib-' + id

/** The article's sections. Sections the prototype didn't load are listed by title at the end. */
export function ArticleBody({ sections }: { sections: LibSection[] }) {
  const loaded = sections.filter((x) => !x.cut)
  const rest = sections.filter((x) => x.cut && x.title)
  return (
    <>
      {loaded.map((sec) => (
        <section key={sec.id} id={anchor(sec.id)} className={s.sec} aria-label={sec.title || undefined}>
          {sec.title && <h2 className={s.secTitle}>{sec.title}</h2>}
          {sec.blocks?.map((b, i) => <Block key={i} b={b} />)}
        </section>
      ))}
      {sections.some((x) => x.cut) && (
        <aside className={s.rest} aria-label="Not in this prototype">
          <p className={s.videoCap}>The prototype stops here.{rest.length > 0 ? ' The full article goes on with:' : ' The full article has more.'}</p>
          {rest.length > 0 && <ul className={s.restList}>{rest.slice(0, 12).map((x) => <li key={x.id}>{x.title}</li>)}{rest.length > 12 && <li>and {rest.length - 12} more</li>}</ul>}
        </aside>
      )}
    </>
  )
}

/** The sections as a jump list: beside the article on wide screens, a fold above it on narrow ones. */
export function ArticleContents({ sections }: { sections: LibSection[] }) {
  const items = sections.filter((x) => !x.cut && x.title)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(items[0]?.id)
  useEffect(() => {
    const els = items.map((x) => document.getElementById(anchor(x.id))).filter((e): e is HTMLElement => !!e)
    if (!els.length || !('IntersectionObserver' in window)) return
    const seen = new Set<string>()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)))
      const first = els.find((e) => seen.has(e.id))
      if (first) setCurrent(first.id.replace('lib-', ''))
    }, { rootMargin: '-10% 0px -55% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
    // The list is fixed for an article; the reader is keyed by article.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const jump = (id: string) => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(anchor(id))?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
    setCurrent(id)
    setOpen(false)
  }
  return (
    <nav className={[s.toc, open ? s.tocOpen : ''].join(' ')} aria-label="In this article" data-tour="libcontents">
      <p className={s.tocH}>In this article</p>
      <button type="button" className={s.tocToggle} aria-expanded={open} onClick={() => setOpen(!open)}>In this article · {items.length} sections<Icon name="down" size={16} stroke={2} /></button>
      <ul className={s.tocList}>
        {items.map((x) => <li key={x.id}><button type="button" className={s.tocItem} aria-current={current === x.id ? 'true' : undefined} onClick={() => jump(x.id)}>{x.title}</button></li>)}
      </ul>
    </nav>
  )
}

export function ArticlePager({ prev, next, onOpen }: { prev?: LibArticle; next?: LibArticle; onOpen: (a: LibArticle) => void }) {
  if (!prev && !next) return null
  return (
    <nav className={s.pager} aria-label="More in this collection">
      {prev && <button type="button" className={s.pagerBtn} onClick={() => onOpen(prev)}><span className={s.pagerK}><Icon name="back" size={14} stroke={2} />Previous</span><span className={s.pagerT}>{prev.title}</span></button>}
      {next && <button type="button" className={[s.pagerBtn, s.pagerNext].join(' ')} onClick={() => onOpen(next)}><span className={s.pagerK}>Next<Icon name="chevron" size={14} stroke={2} /></span><span className={s.pagerT}>{next.title}</span></button>}
    </nav>
  )
}
