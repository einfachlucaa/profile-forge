# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-12

### Added

- Official full-color tech logos (650+, devicon) with automatic fallback for dark logos (`stack.logos: color | mono`).
- Custom display fonts (`font: orbitron | space-grotesk | chakra-petch | unbounded | sora | system`), rendered as vector outlines.
- Styled group labels above tech-stack groups.

## [1.1.0] - 2026-12-12

### Added

- `profile.stats` accepts a list of up to 4 stat names to customise the banner panel.

## [1.0.0] - 2026-12-12

### Added

- Animated hero banner with typing roles, avatar ring, chips and stats panel.
- Cards: section headings, stats with streak ring, top languages, contribution activity chart, featured projects, focus board, terminal window, tech-stack tiles/icons/pills, social pills, divider.
- 10 themes (`midnight`, `frost`, `aurora`, `synthwave`, `ocean`, `ember`, `matrix`, `nebula`, `mono`, `paper`) and 11 animated scenes.
- 4 templates (`aurora`, `terminal`, `minimal`, `showcase`) with configurable section order.
- 3,400+ linked brand logos via simple-icons, aliases and monogram fallbacks.
- GitHub GraphQL data fetching with retries, deterministic sample data and streak calculation.
- Composite GitHub Action with theme-colored contribution snake (Platane/snk) and auto-commit.
- CLI (`generate`, `init`, `--sample`, `--dry-run`), JSON schema and HTML preview script.
