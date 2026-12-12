# Contributing to profile-forge

Thanks for helping! Themes, scenes, cards, bug fixes and docs are all welcome.

## Setup

```bash
npm ci
npm run build
npm run check        # typecheck + prettier + tests
```

Render a profile with sample data and look at it in a browser:

```bash
mkdir -p /tmp/demo && cp examples/starter.config.yml /tmp/demo/profile.config.yml
node dist/cli.js --root /tmp/demo --sample
node scripts/preview.mjs /tmp/demo        # open /tmp/demo/preview.html
```

## Adding a theme

1. Add a palette to `THEMES` in `src/render/themes.ts` (choose a default scene and five snake colors).
2. Run `npm run build && npm run schema && npm run previews`.
3. Add it to `docs/themes.md` and the gallery in `README.md`.

## Adding a scene

1. Add a renderer to `scenes` in `src/render/scenes/index.ts` and its name to `SCENE_NAMES`.
2. Use the provided seeded `rand()`; never `Math.random()` (output must be deterministic).
3. Only animate `transform` and `opacity` with CSS, or use SMIL. Keep particle counts reasonable.
4. Base styles must never hide content; hiding belongs inside keyframes (tests enforce this).

## Rules of thumb

- Every user-provided string that ends up in an SVG or the README goes through `escapeXml` / `safeUrl`.
- No external resources inside SVGs (GitHub's image proxy blocks them).
- Keep runtime dependencies minimal.
- Tests for new behaviour, docs for new options.

## Commit style

[Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
