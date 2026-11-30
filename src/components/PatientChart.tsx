// The patient chart as the learner filled it in (11 Nov). Shown in a dialog from the debrief's Breakdown. Read like a
// chart: section headings, then label and value side by side; anything left empty says Not filled in.
import type { PatientChart as Chart } from '../data/patientChart'
import pc from './patientChart.module.css'

export function PatientChart({ chart, name, facts }: { chart: Chart; name: string; facts: string }) {
  return (
    <div className={pc.chart}>
      <header className={pc.head}>
        <h2 id="chart-title" className={pc.title} tabIndex={-1} data-autofocus>Patient chart</h2>
        <p className={pc.who}><strong>{name}</strong>{facts.split(' · ').map((f) => <span key={f}> · <span className={pc.fact}>{f}</span></span>)}</p>
        <p className={pc.sub}>As you filled it in during this visit.</p>
      </header>
      {chart.sections.map((s) => (
        <section key={s.title} className={pc.section} aria-label={s.title}>
          <h3 className={pc.sTitle}>{s.title}</h3>
          <dl className={pc.fields}>
            {s.fields.map((f) => (
              <div key={f.label} className={pc.field}>
                <dt className={pc.label}>{f.label}</dt>
                <dd className={pc.value}>
                  {f.rows ? (
                    <table className={pc.table}><tbody>{f.rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
                  ) : f.value == null ? <span className={pc.empty}>Not filled in</span>
                    : Array.isArray(f.value) ? <ul className={pc.list}>{f.value.map((x) => <li key={x}>{x}</li>)}</ul>
                    : f.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
