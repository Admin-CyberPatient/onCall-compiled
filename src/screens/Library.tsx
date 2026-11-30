// Library (20 Nov, from the staging library export): three pages on one route.
//   #library                 Library home: search, the rotation's shelf, collections.
//   #library-c.<slug>        A collection: the collections inside it, then its articles.
//   #library-a.<slug>        An article: sections, videos, a contents list, previous and next.
// Rules (01 §13): supplementary; collections are the source's own; no reading time anywhere; the rotation shelf is by
// skill, never by diagnosis.
import { useApp, useView } from '../state/app'
import { Button, Segmented, Tag } from '../components/basics'
import { Icon } from '../components/basics'
import { ROTATIONS } from '../data/catalog'
import { MATERIAL_ICONS, materialsFor, splitMaterials } from '../data/content'
import {
  articlesIn, childrenOf, countLabel, homeOf, kindOf, libraryId, neighbours, parseLibraryId, picksFor, searchLibrary, sizeOf, topCollections, trail,
  type LibArticle, type LibCollection, type LibKind,
} from '../data/library'
import { ArticleBody, ArticleContents, ArticlePager, ArticleRow, CollectionCard, CollectionCover, LibrarySearch } from '../components/LibraryParts'
import { Frame } from './Frame'
import u from '../components/ui.module.css'
import sc from './screens.module.css'
import s from '../components/library.module.css'

type KindFilter = 'all' | LibKind
const KINDS: { id: KindFilter; label: string }[] = [{ id: 'all', label: 'All' }, { id: 'Video', label: 'Video' }, { id: 'Reading', label: 'Reading' }]
const ofKind = (list: LibArticle[], k: KindFilter) => (k === 'all' ? list : list.filter((a) => kindOf(a) === k))
/** The filter only shows when a list has both videos and readings. */
const mixed = (list: LibArticle[]) => list.some((a) => kindOf(a) === 'Video') && list.some((a) => kindOf(a) === 'Reading')

export function Library({ id }: { id?: string }) {
  const where = parseLibraryId(id)
  if (where.article) return <ArticlePage key={where.article.slug} a={where.article} />
  if (where.collection) return <CollectionPage key={where.collection.slug} c={where.collection} />
  if (where.missing) return <Missing />
  return <LibraryHome />
}

function useOpen() {
  const { go, setView } = useApp()
  return {
    collection: (c: LibCollection) => go('library', libraryId.collection(c.slug)),
    /** `from`: the collection the article was opened in, so its crumbs and Previous / Next follow that list. */
    article: (a: LibArticle, from?: string) => { setView({ libFrom: from ?? null }); go('library', libraryId.article(a.slug)) },
    home: () => go('library'),
  }
}

function Cards({ list, look }: { list: LibCollection[]; look: 'cover' | 'side' | 'plain' }) {
  const open = useOpen()
  return (
    <ul className={s.cards}>
      {list.map((c) => <li key={c.slug}><CollectionCard c={c} look={look} inside={childrenOf(c.slug).map((x) => x.name)} onOpen={() => open.collection(c)} /></li>)}
    </ul>
  )
}

function LibraryHome() {
  const { learner: l, view, setView } = useApp()
  const open = useOpen()
  const [q, setQ] = useView('libQ', '')
  const [kind, setKind] = useView<KindFilter>('libKind', 'all')
  const [rot, setRot] = useView('libRot', l.current)
  const r = ROTATIONS.find((x) => x.id === rot) ?? ROTATIONS[0]
  const found = q.trim() ? searchLibrary(q) : []
  const results = ofKind(found, kind)
  const study = splitMaterials(materialsFor(r)).study
  const picks = picksFor(r.id)
  return (
    <Frame page="library" eyebrow="Library" title="Library">
      {!view.librarySeen && (
        <p className={u.soft}>Extra reading and videos from CyberPatient’s teaching library. Nothing here is required. <Button variant="link" onClick={() => setView({ librarySeen: true })}>Got it</Button></p>
      )}
      <LibrarySearch value={q} onChange={setQ} />

      {q.trim() ? (
        <section className={[u.card, u.cardTight].join(' ')} aria-labelledby="lib-res">
          <div className={s.secHead}>
            <h2 id="lib-res" className={u.h3} role="status">{found.length ? `${countLabel(found.length)} for “${q.trim()}”` : `Nothing for “${q.trim()}”`}</h2>
            {mixed(found) && <Segmented label="Show" value={kind} onChange={setKind} options={KINDS} small />}
          </div>
          {results.length > 0 ? (
            <ul className={s.rows}>
              {results.slice(0, 40).map((a) => <li key={a.slug}><ArticleRow a={a} note={trail(a.cats[0]).map((c) => c.name).join(' › ')} onOpen={() => open.article(a)} /></li>)}
            </ul>
          ) : found.length > 0 ? (
            <p className={u.empty}>No {kind === 'Video' ? 'videos' : 'readings'} match. <Button variant="link" onClick={() => setKind('all')}>Show all</Button></p>
          ) : (
            <p className={u.empty}>Try a shorter word, like “airway” or “abdomen”, or browse the collections. <Button variant="link" onClick={() => setQ('')}>Clear search</Button></p>
          )}
          {results.length > 40 && <p className={u.cap}>Showing the first 40. Add a word to narrow it.</p>}
        </section>
      ) : (
        <>
          <section className={[u.card, u.cardTight].join(' ')} aria-labelledby="lib-rot" data-tour="libshelf">
            <div className={s.secHead}>
              <div><h2 id="lib-rot" className={u.h3}>For {r.name}</h2><p className={u.sub}>What your rotation gives you, and library articles for the skills you practise there.</p></div>
              <label className={s.rotPick}><span className={u.cap}>Rotation</span>
                <select className={sc.filterSelect} style={{ width: 'auto' }} value={r.id} onChange={(e) => setRot(e.target.value)}>{ROTATIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
              </label>
            </div>
            <div className={s.shelf}>
              <div className={s.shelfCol}>
                <h3 className={s.shelfH}>Rotation materials</h3>
                <ul className={s.shelfMats} aria-label={`${r.name} materials`}>
                  {study.slice(0, 4).map((m) => (
                    <li key={m.title}><div className={sc.matItem} style={{ cursor: 'default' }}>
                      <span className={sc.matKind}><Icon name={MATERIAL_ICONS[m.kind]} size={16} stroke={2} />{m.kind}</span>
                      <span className={sc.matTitle}>{m.title}</span><span className={sc.matNote}>{m.note}</span>
                    </div></li>
                  ))}
                </ul>
              </div>
              <div className={s.shelfCol}>
                <h3 className={s.shelfH}>From the library</h3>
                <ul className={s.rows}>
                  {picks.map((p) => <li key={p.article.slug}><ArticleRow a={p.article} note={'Helps with ' + p.skill.toLowerCase()} onOpen={() => open.article(p.article)} /></li>)}
                </ul>
              </div>
            </div>
          </section>

          <section className={s.section} aria-labelledby="lib-cols" data-tour="libcollections">
            <h2 id="lib-cols" className={u.h2}>Collections</h2>
            <Cards list={topCollections('main')} look="cover" />
          </section>

          <section className={s.section} aria-labelledby="lib-other">
            <div><h2 id="lib-other" className={u.h2}>Other professions</h2><p className={u.sub}>Written for nurses, midwives, physiotherapists and mixed teams.</p></div>
            <Cards list={topCollections('other')} look="cover" />
          </section>
        </>
      )}
    </Frame>
  )
}

function CollectionPage({ c }: { c: LibCollection }) {
  const open = useOpen()
  const [kind, setKind] = useView<KindFilter>('libKind', 'all')
  const path = trail(c.slug)
  const kids = childrenOf(c.slug)
  const all = articlesIn(c.slug)
  const list = ofKind(all, kind)
  return (
    <Frame page="library" eyebrow="Library" title={c.name} subtitle={countLabel(c.count)} face={c.cover ? <CollectionCover src={c.cover} /> : undefined}
      crumbs={[{ label: 'Library', onClick: open.home }, ...path.slice(0, -1).map((p) => ({ label: p.name, onClick: () => open.collection(p) })), { label: c.name }]}>
      {kids.length > 0 && (
        <section className={s.section} aria-labelledby="lib-in">
          <h2 id="lib-in" className={u.h2}>In this collection</h2>
          <Cards list={kids} look={kids.some((k) => k.cover) ? 'side' : 'plain'} />
        </section>
      )}
      {all.length > 0 && (
        <section className={[u.card, u.cardTight].join(' ')} aria-labelledby="lib-arts">
          <div className={s.secHead}>
            <h2 id="lib-arts" className={u.h3}>{kids.length > 0 ? 'Also here' : 'Articles'}</h2>
            {mixed(all) && <Segmented label="Show" value={kind} onChange={setKind} options={KINDS} small />}
          </div>
          {list.length > 0
            ? <ul className={s.rows}>{list.map((a) => <li key={a.slug}><ArticleRow a={a} onOpen={() => open.article(a, c.slug)} /></li>)}</ul>
            : <p className={u.empty}>No {kind === 'Video' ? 'videos' : 'readings'} here. <Button variant="link" onClick={() => setKind('all')}>Show all</Button></p>}
        </section>
      )}
    </Frame>
  )
}

function ArticlePage({ a }: { a: LibArticle }) {
  const { view } = useApp()
  const open = useOpen()
  const home = homeOf(a, view.libFrom as string | undefined)
  const path = home ? trail(home.slug) : []
  const { prev, next } = home ? neighbours(a, home.slug) : {}
  const titled = a.sections.filter((x) => !x.cut && x.title).length
  const size = sizeOf(a)
  return (
    <Frame page="library" eyebrow={home?.name ?? 'Library'} title={a.title}
      crumbs={[{ label: 'Library', onClick: open.home }, ...path.map((p) => ({ label: p.name, onClick: () => open.collection(p) })), { label: a.title }]}>
      <div className={[s.reader, titled < 3 ? s.readerOne : ''].join(' ')}>
        <article className={s.article}>
          <p className={s.metaRow}><Tag>{kindOf(a)}</Tag>{size && <span>{size}</span>}</p>
          <ArticleBody sections={a.sections} />
          <ArticlePager prev={prev} next={next} onOpen={(x) => open.article(x, home?.slug)} />
        </article>
        {titled >= 3 && <ArticleContents sections={a.sections} />}
      </div>
    </Frame>
  )
}

function Missing() {
  const open = useOpen()
  return (
    <Frame page="library" eyebrow="Library" title="We can’t find that page" crumbs={[{ label: 'Library', onClick: open.home }, { label: 'Not found' }]}>
      <p className={u.empty}>It may have moved or been taken down. <Button variant="link" onClick={open.home}>Back to the Library</Button></p>
    </Frame>
  )
}
