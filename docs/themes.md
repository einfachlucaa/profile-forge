# Themes & scenes

A **theme** is a palette plus a default animated **scene** used as the banner background. Both can be combined freely.

| Theme       | Scene       | Accent colors              | Vibe                                       |
| :---------- | :---------- | :------------------------- | :----------------------------------------- |
| `midnight`  | `starfield` | blue · violet · cyan       | calm night sky with shooting stars         |
| `frost`     | `mountains` | ice blue                   | moonlit mountains, pine trees and snowfall |
| `aurora`    | `aurora`    | mint · violet · cyan       | northern lights over a dark sky            |
| `synthwave` | `synthwave` | pink · amber · cyan        | retro sun and endless neon grid            |
| `ocean`     | `ocean`     | cyan · teal                | layered waves and rising bubbles           |
| `ember`     | `embers`    | orange · gold · red        | glowing embers drifting upwards            |
| `matrix`    | `matrix`    | neon green                 | falling glyph rain                         |
| `nebula`    | `nebula`    | purple · pink · blue       | drifting cosmic clouds and stars           |
| `mono`      | `grid`      | white · grey               | dotted grid with a scanning light          |
| `paper`     | `mesh`      | blue · red · green (light) | soft gradient mesh for light layouts       |

Additional scene: `none` (plain gradient).

## Mixing

```yaml
theme: ocean
scene: synthwave # ocean colors with the synthwave grid
```

## Overriding colors

```yaml
theme: midnight
colors:
  accent: '#ff8a00'
  accent2: '#ff3d71'
```

| Color                | Used for                                    |
| :------------------- | :------------------------------------------ |
| `bg`, `bgAlt`        | Background gradient of the banner and cards |
| `surface`            | Card fill, tiles, chips                     |
| `border`             | Subtle borders and separators               |
| `text`, `muted`      | Primary and secondary text                  |
| `accent`             | Highlights, icons, chart line               |
| `accent2`, `accent3` | Gradients, secondary highlights             |

## Animations & accessibility

- Animations are pure CSS keyframes and SMIL. No JavaScript, no external fonts or images.
- Everything stays fully visible when the viewer prefers reduced motion.
- `animations: false` renders static images (smaller files, nothing moves).
- Scenes use a seeded random generator, so the output only changes when your data changes.
