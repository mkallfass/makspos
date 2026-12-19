# Icons

Four hand-drawn SVGs replacing the four `primeicons` glyphs the project actually used.
The `primeicons` font files weighed 633 kB for those four characters; as an inline SVG
each costs a few hundred bytes in the JS bundle, and an icon nobody imports never ends up
in it at all.

Shared conventions, so they fit together:

- `viewBox="0 0 24 24"`, no fill, stroke in `currentColor` at width 2 — the colour
  therefore comes from the button the icon sits in.
- Default size `size-5` through `class`; callers can override it.
- `aria-hidden="true"`: every icon sits next to a label and would have nothing to add for
  a screen reader.
