// Materials (build step 5, all rotations): every rotation's reading list at a glance, with references (S5).
// Lists are edited in each rotation's Materials tab; this page finds what needs doing.
import { useState } from 'react'
import { Icon, Segmented } from '../components/basics'
import { RotationIcon } from '../components/RotationIcon'
import { MATERIAL_ICONS, genericMaterials } from '../data/content'
import type { Material, MaterialKind } from '../types'
import { useAdmin } from './store'
import { Checks } from './parts'
import a from './admin.module.css'

type Show = 'all' | 'generic' | 'own' | 'refs' | 'problems'
const KINDS: MaterialKind[] = ['Guide', 'Reading', 'Video', 'Grading', 'Reference']

export function MaterialsPage() {
  const { content, problems } = useAdmin()
  const [show, setShow] = useState<Show>('all')
  const rows = content.rotations.map((r) => {
    const own = content.materials[r.id]
    const list: Material[] = own ?? genericMaterials(r)
    return { r, own: !!own, list, refs: list.filter((m) => m.kind === 'Reference').length, links: list.filter((m) => m.url).length, ps: problems.filter((p) => p.rotation === r.id && p.field === 'material') }
  })
  const is = (x: (typeof rows)[number], s: Show) => s === 'all' || (s === 'generic' && !x.own) || (s === 'own' && x.own) || (s === 'refs' && x.refs > 0) || (s === 'problems' && x.ps.length > 0)
  const count = (s: Show) => rows.filter((x) => is(x, s)).length
  const shown = rows.filter((x) => is(x, show))

  return (
    <div className={a.page}>
      <div className={a.head}>
        <div>
          <h1 className={a.h1}>Materials</h1>
          <p className={a.sub}>The reading list each rotation shows learners on Home, the rotation page and the Library. Edit a list in its rotation.</p>
        </div>
      </div>

      <div className={a.stats}>
        <div className={a.stat}><span className={a.statNum}>{count('own')}</span><span className={a.muted}>Rotations with their own list</span></div>
        <div className={a.stat}><span className={[a.statNum, count('generic') ? a.warnText : ''].join(' ')}>{count('generic')}</span><span className={a.muted}>Still on the generic titles</span></div>
        <div className={a.stat}><span className={a.statNum}>{rows.reduce((n, x) => n + x.refs, 0)}</span><span className={a.muted}>References (papers, guidelines)</span></div>
      </div>

      <div className={a.banner} role="note">
        <div><strong>References from faculty.</strong> <span className={a.muted}>The team asked for papers and guidelines on every rotation, starting with Gastroenterology (S5). Gastroenterology starts with 6 published guidelines and papers, for faculty to confirm. Add others as “Reference” items with their source, year and link.</span></div>
      </div>

      <Segmented<Show> label="Show" value={show} onChange={setShow} small options={[
        { id: 'all', label: `All ${rows.length}` },
        { id: 'generic', label: `Generic ${count('generic')}` },
        { id: 'own', label: `Own list ${count('own')}` },
        { id: 'refs', label: `With references ${count('refs')}` },
        { id: 'problems', label: `With problems ${count('problems')}` },
      ]} />

      {shown.length === 0 ? (
        <div className={a.empty}>
          <p className={a.emptyTitle}>{show === 'refs' ? 'No rotation has a reference yet.' : show === 'own' ? 'Every rotation still uses the generic titles.' : show === 'problems' ? 'No problems in any reading list.' : 'Nothing here.'}</p>
          {show === 'refs' && <a className={a.linkBtn} href="#admin-rotation-gastro.materials">Add one to Gastroenterology</a>}
          {show !== 'refs' && <button type="button" className={a.linkBtn} onClick={() => setShow('all')}>Show all rotations</button>}
        </div>
      ) : (
        <table className={[a.table, a.casesTable].join(' ')}>
          <caption className="sr-only">Reading lists by rotation</caption>
          <thead>
            <tr><th scope="col">Rotation</th><th scope="col">List</th><th scope="col">Items</th><th scope="col">Links</th><th scope="col">Checks</th></tr>
          </thead>
          <tbody>
            {shown.map((x) => (
              <tr key={x.r.id}>
                <td data-label="Rotation">
                  <a href={`#admin-rotation-${x.r.id}.materials`} className={a.rowBtn}>
                    <RotationIcon src={content.looks[x.r.id]?.image ?? null} name={x.r.name} size={32} />
                    <span className={a.rotName}>{x.r.name}</span>
                  </a>
                </td>
                <td data-label="List">{x.own ? <span className={a.tagOn}>Own list</span> : <span className={a.tagOff}>Generic</span>}</td>
                <td data-label="Items">
                  <span className={a.kindCounts}>
                    {KINDS.map((k) => { const n = x.list.filter((m) => m.kind === k).length; return n ? <span key={k} className={a.kindCount} title={k}><Icon name={MATERIAL_ICONS[k]} size={14} stroke={2} />{n} {k}</span> : null })}
                  </span>
                </td>
                <td data-label="Links" className={a.muted}>{x.links} of {x.list.length}</td>
                <td data-label="Checks">{x.own ? <Checks ps={x.ps} /> : <span className={a.muted}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
