// Per-rotation icon and colour (Samyak's rotation icons, 9 Nov 2026).
// Each rotation's colour replaces the app navy inside that rotation (buttons, path, radar, tags).
// - accent: the colour sampled from the icon (decorative: icon tint, bars, radar shape)
// - learn:  darker shade, white text on it passes 4.5:1 (buttons, filled bars)
// - ink:    text colour on `soft` (passes 5.5:1)
// - soft:   light tint for cards and tags
// Endocrinology and Dermatology have no icon yet: they use the app navy and show initials. (26 Nov: a plum for
// Endocrinology was tried and dropped, "too harsh on the eyes"; its colour is still open.)
// Urology is nudged from the icon's orange to its red-orange so it isn't confused with Gastroenterology.
// Neurology uses the icon's lighter sky blue so it isn't confused with Respirology.
// Icons with no rotation yet (kept in "Icons for rotations/"): ENT, Neoplasm, Psych.
import { darkRotation, isDarkMode } from '../styles/themes'
import type { CSSProperties } from 'react'
import type { RotationId } from '../types'
import { ADMIN_LOOKS } from './catalog'

export interface RotationLook { image: string | null; accent?: string; learn?: string; ink?: string; soft?: string }

export const ROTATION_LOOK: Record<RotationId, RotationLook> = {
  gastro: { image: 'rotations/gastro.png', accent: '#f08c14', learn: '#ac630b', ink: '#925409', soft: '#fef4e8' },
  resp: { image: 'rotations/resp.png', accent: '#0062c4', learn: '#0062c4', ink: '#005dba', soft: '#e6eff9' },
  cardio: { image: 'rotations/cardio.png', accent: '#c8405e', learn: '#c8405e', ink: '#ab314c', soft: '#faecef' },
  endo: { image: null },
  derm: { image: null },
  surgery: { image: 'rotations/surgery.png', accent: '#3f9696', learn: '#357f7f', ink: '#2d6b6b', soft: '#ecf4f4' },
  peds: { image: 'rotations/peds.png', accent: '#f2b622', learn: '#966d09', ink: '#805d08', soft: '#fef8e9' },
  msk: { image: 'rotations/msk.png', accent: '#4fae30', learn: '#3c8424', ink: '#326e1e', soft: '#edf7ea' },
  neuro: { image: 'rotations/neuro.png', accent: '#1f9bd6', learn: '#197cac', ink: '#15678f', soft: '#e9f5fb' },
  eyes: { image: 'rotations/eyes.png', accent: '#a3122f', learn: '#a3122f', ink: '#a3122f', soft: '#f6e7ea' },
  uro: { image: 'rotations/uro.png', accent: '#e8601a', learn: '#c55014', ink: '#a34210', soft: '#fdefe8' },
  obgyn: { image: 'rotations/obgyn.png', accent: '#8fa4ee', learn: '#4a6ce4', ink: '#2e55df', soft: '#f4f6fd' },
}

/** The Admin's colour for a brand-new rotation. Before 9 Nov, switching a rotation to the app navy and back gave it this
 *  purple instead of its own colours; `mendLook` puts the rotation's own colours back wherever that was saved. */
export const NEW_ROTATION_COLOUR = '#7a5cc8'
export function mendLook(id: RotationId, look: RotationLook): RotationLook {
  const own = ROTATION_LOOK[id]
  if (look.accent?.toLowerCase() !== NEW_ROTATION_COLOUR || !own?.learn) return look
  return { image: look.image, accent: own.accent, learn: own.learn, ink: own.ink, soft: own.soft }
}

/** In the prototype the Admin's saved looks win (data/catalog.ts). */
export const lookOf = (id: RotationId): RotationLook => {
  const saved = ADMIN_LOOKS?.[id]
  return saved ? mendLook(id, saved) : ROTATION_LOOK[id] ?? { image: null }
}

/** The one app colour used outside rotations: the logo navy (Home chrome, side nav, OnCall, Progress, Library, Settings). */
const APP_VARS = { '--learn': 'var(--theme-learn)', '--learn-ink': 'var(--theme-learn-ink)', '--learn-soft': 'var(--theme-learn-soft)', '--rot-accent': 'var(--theme-learn)' }

/** CSS variables for a page or block.
 *  null = outside any rotation: the one app colour.
 *  A rotation id = that rotation's colour; rotations without one yet use the app navy. */
export function rotationVars(id: RotationId | null | undefined): CSSProperties {
  if (!id) return APP_VARS as CSSProperties
  return lookVars(lookOf(id))
}

/** CSS variables for one look (the Admin's Look tab and Preview use this on unsaved looks). */
export function lookVars(k: RotationLook): CSSProperties {
  if (!k.learn) return { '--learn': 'var(--theme-learn)', '--learn-ink': 'var(--theme-learn-ink)', '--learn-soft': 'var(--theme-learn-soft)', '--rot-accent': 'var(--muted)' } as CSSProperties
  // Dark mode: the rotation colour itself is unchanged; only its text shade and tint adapt (styles/themes.ts darkRotation).
  if (isDarkMode() && /^#[0-9a-f]{6}$/i.test(k.learn)) { const d = darkRotation(k.learn); return { '--learn': k.learn, '--learn-ink': d.ink, '--learn-soft': d.soft, '--rot-accent': k.accent } as CSSProperties }
  return { '--learn': k.learn, '--learn-ink': k.ink, '--learn-soft': k.soft, '--rot-accent': k.accent } as CSSProperties
}
