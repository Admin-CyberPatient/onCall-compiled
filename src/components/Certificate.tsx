// A rotation certificate, drawn as a document. One component for every size: everything is sized in
// container units, so the same certificate works as a 240px preview card and a 640px full view.
// Wear the rotation's colour by wrapping it in rotationVars(id).
import type { CertificateWording } from '../types'
import { Logo } from './Logo'
import { RotationIcon } from './RotationIcon'
import c from './certificate.module.css'

export interface CertificateProps {
  rotationName: string
  /** What it says (data/content.ts → certificateFor). */
  wording: CertificateWording
  icon: string | null
  name: string
  date: string
  verifyId: string
  target: number
  /** On call for this rotation (every certificate since 13 Nov): adds the stamp. */
  onCall?: boolean
  /** Preview card: decorative only (the card around it carries the text). */
  preview?: boolean
  /** Clinical habits (activity index), only when the learner opts in. */
  habits?: string
}

export function Certificate({ rotationName, wording: w, icon, name, date, verifyId, onCall, preview, habits }: CertificateProps) {
  return (
    <div className={[c.doc, preview ? c.preview : ''].join(' ')} aria-hidden={preview || undefined} role={preview ? undefined : 'img'}
      aria-label={preview ? undefined : `${w.title} certificate for ${name}, ${date}. Verification ID ${verifyId}.${habits ? ` Clinical habits ${habits}.` : ''}${onCall ? ` ${w.stampTop}, ${w.stampMain}.` : ''}`}>
      <div className={c.paper}>
        <div className={c.logo}><Logo variant="wordmark" width={400} label="" /></div>
        <div className={c.body}>
          <span className={c.icon}><RotationIcon src={icon} name={rotationName} size={120} /></span>
          <p className={c.kind}>{w.kind}</p>
          <p className={c.rot}>{w.title}</p>
          <p className={c.small}>awarded to</p>
          <p className={c.name}>{name}</p>
          <p className={c.small}>{w.rule}</p>
        </div>
        <div className={c.foot}>
          <span><span className={c.footLabel}>Issued</span>{date}</span>
          {habits && <span><span className={c.footLabel}>Clinical habits</span>{habits}</span>}
          <span className={c.footRight}><span className={c.footLabel}>Verification ID</span>{verifyId}</span>
        </div>
        {onCall && <span className={c.stamp}><span>{w.stampTop}</span><strong>{w.stampMain}</strong></span>}
      </div>
    </div>
  )
}

/** Illustrative issue dates and IDs until certificates come from the API. */
const DATES = ['12 Oct 2026', '28 Oct 2026', '4 Nov 2026', '8 Nov 2026']
/** Issued on the learner's last visit in that rotation when there is one (critique 10 Nov: the certificate said 28 Oct
 *  while the last visit was 8 Nov), else the illustrative date. `lastVisit` is an ISO date. */
export const certDate = (order: number, lastVisit?: string | null) => lastVisit
  ? new Date(lastVisit + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  : DATES[order] ?? DATES[DATES.length - 1]
export const certId = (rotationId: string) => `OC-${rotationId.toUpperCase()}-7F3K-2291`
