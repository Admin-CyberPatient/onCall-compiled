# OnCall UI review checklist

Run this on every screen before calling it done.

## Look
- [ ] Only tokens from `tokens.css`; no raw hex, px font sizes or durations in components.
- [ ] One app colour: navy outside a rotation, the rotation's colour inside it. No second accent.
- [ ] Amber only for missed, red only for wrong or safety, and each has a word beside it.
- [ ] No gradients, glows, confetti, emoji, sparkle AI icons, icon-in-tinted-square, rainbow charts, stock "atmosphere" images.
- [ ] Figtree everywhere; headings 600 with -0.2px tracking; body 16px at 1.6 line height.
- [ ] Cards: white, 16px radius, hairline border, soft shadow, 24px padding.
- [ ] One primary (filled) button per view; others secondary or link.
- [ ] Spacing via `gap` (24px between sections and cards), not sibling margins.

## Layout
- [ ] Inside the shell: 220px sidebar, band header (title, subtitle, one action), stack of cards capped at `--content-max`.
- [ ] Checked at 1280, 1024, 768, 390 and 320: no horizontal scroll, nothing truncated or overlapping.
- [ ] At 860px and below: top bar + 5-tab bottom bar, content padded so the bottom bar hides nothing.
- [ ] Modals become bottom sheets below 560px; side panels go full width on phones.
- [ ] Grids drop to one column by 760px (or the matching container query).

## Access
- [ ] Text contrast at least 4.5:1 in light and dark; dark mode body text 7:1.
- [ ] Every touch target at least 44x44px.
- [ ] Visible focus ring on every control; logical tab order; modals trap focus and close on Esc.
- [ ] Semantic HTML: headings in order, buttons are `<button>`, links are `<a>`, `aria-current` on the current nav item, `aria-pressed` on segmented buttons.
- [ ] Decorative icons `aria-hidden`; portraits have alt text or initials.
- [ ] `prefers-reduced-motion` turns motion off.

## Words
- [ ] "OnCall" spelled as one word.
- [ ] "rotation" and "patient", never "case", "module" or "department".
- [ ] No time anywhere (no durations, timers, "takes about").
- [ ] Competencies by name, never "EPA".
- [ ] No diagnosis outside the debrief.
- [ ] Short, sentence case; buttons say what they do.
