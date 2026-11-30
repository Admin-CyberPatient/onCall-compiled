// A rotation's icon, or its first two letters when there is no icon yet.
import x from './rotationIcon.module.css'

export function RotationIcon({ src, name, size = 40 }: { src: string | null; name: string; size?: number }) {
  return src
    ? <img src={src} alt="" className={x.img} style={{ width: size, height: size }} />
    : <span className={x.empty} style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden="true">{name.slice(0, 2)}</span>
}
