// A Foundations section inside the professor's guide (foundations.ts). Laid out for reading in a 420 px panel and on a
// phone sheet: the core idea first (the part he reads aloud, lit while he does), then the section's own headings,
// lists, tables (scroll sideways when they're wider than the panel), worked examples, Avoid and Remember. The words are
// the doctor's, shown as written; only **bold** and *italic* from doc 30 are turned into emphasis.
import { Fragment, type ReactNode } from 'react'
import { Icon } from './icons'
import type { FBlock, Foundation } from './foundations'

/** **bold**, *italic* and [a link](url) (the professor's references, doc 33; opens in a new tab), nothing else. */
export function inline(text: string): ReactNode {
  return text.split(/(\[[^\]]+\]\(https?:[^)\s]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) => {
    const a = /^\[([^\]]+)\]\((https?:[^)\s]+)\)$/.exec(part)
    return a ? <a key={i} href={a[2]} target="_blank" rel="noopener noreferrer">{a[1]}<span className="oc-sr"> (opens in a new tab)</span></a>
    : part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part.startsWith('*') && part.length > 2 ? <em key={i}>{part.slice(1, -1)}</em>
      : <Fragment key={i}>{part}</Fragment>
  })
}

export function Block({ b }: { b: FBlock }) {
  switch (b.t) {
    case 'h': return <h4 className="oc-fd-h">{b.text}</h4>
    case 'p': return <p className="oc-fd-p">{inline(b.text)}</p>
    case 'ul': return <ul className="oc-fd-ul">{b.items.map((x, i) => <li key={i}>{inline(x)}</li>)}</ul>
    case 'ol': return <ol className="oc-fd-ol">{b.items.map((x, i) => <li key={i}>{inline(x)}</li>)}</ol>
    case 'table':
      return (
        <div className="oc-fd-table" tabIndex={0} role="region" aria-label={b.head.join(', ')}>
          <table>
            <thead><tr>{b.head.map((h, i) => <th key={i} scope="col">{inline(h)}</th>)}</tr></thead>
            <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{inline(c)}</th> : <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )
    case 'flow':
      return (
        <ol className="oc-fd-flow" aria-label="In order">
          {b.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      )
    case 'formula': return <p className="oc-fd-formula">{b.text}</p>
    case 'quote': return <p className="oc-fd-quote">{inline(b.text)}</p>
    // Doc 30's photos are third-party: never shown, only a placeholder where one will go.
    case 'img': return <div className="oc-fd-img" role="img" aria-label="Picture to come"><Icon name="file" size={15} />Picture to come{b.count ? ` (${b.count})` : ''}</div>
    case 'example':
      return (
        <section className="oc-fd-box oc-fd-example">
          <h4><span>Example</span>{b.title}</h4>
          {b.blocks.map((x, i) => <Block key={i} b={x} />)}
        </section>
      )
    case 'avoid':
    case 'remember':
      return (
        <section className={`oc-fd-box oc-fd-${b.t}`}>
          <h4>{b.t === 'avoid' ? 'Avoid' : 'Remember'}</h4>
          {b.blocks.map((x, i) => <Block key={i} b={x} />)}
        </section>
      )
  }
}

export function FoundationBody({ f, lit, onHear }: { f: Foundation; lit: boolean; onHear: () => void }) {
  return (
    <div className="oc-fd">
      <p className="oc-fd-eyebrow">Foundations · {f.n} of 8</p>
      <button type="button" className={`oc-fd-core oc-pside-part ${lit ? 'oc-notes-on' : ''}`} onClick={onHear} title="Hear this part">{f.core}</button>
      {f.blocks.map((b, i) => <Block key={i} b={b} />)}
    </div>
  )
}
