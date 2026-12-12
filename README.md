<p align="center">
  <img src="docs/previews/banner.svg" alt="profile-forge - your GitHub profile, forged from one YAML file" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/einfachlucaa/profile-forge/actions/workflows/ci.yml"><img src="https://github.com/einfachlucaa/profile-forge/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-4c8dff" alt="MIT license" /></a>
  <a href="https://github.com/einfachlucaa/profile-forge-template/generate"><img src="https://img.shields.io/badge/use%20this-template-bb9af7" alt="Use the template" /></a>
</p>

<p align="center">
  <b>Animated banners · stat cards · clickable tech-stack logos · 10 themes · 4 templates</b><br/>
  Everything is rendered by a GitHub Action inside <i>your own</i> repository. No external image services, no rate limits, no tracking.
</p>

---

## ✨ Why profile-forge?

Most profile READMEs are stitched together from half a dozen hosted image services. They break when a free Vercel instance hits its rate limit, they all look the same, and you cannot customise them beyond a few query parameters.

**profile-forge** takes a different approach:

|                             |                                                                                                             |
| :-------------------------- | :---------------------------------------------------------------------------------------------------------- |
| 🧩 **One config file**      | Describe yourself in `profile.config.yml`. The README is generated, never hand-edited.                      |
| 🎨 **Real design system**   | 10 hand-tuned themes, 11 procedural animated scenes, 4 layouts and per-color overrides.                     |
| 🔗 **Clickable tech stack** | 3,400+ brand logos (via [simple-icons](https://simpleicons.org)), each linked to the official homepage.     |
| 📊 **Live GitHub data**     | Stars, commits, PRs, streaks, top languages, contribution chart and featured repositories, refreshed daily. |
| 🐍 **Contribution snake**   | Integrated [Platane/snk](https://github.com/Platane/snk), automatically colored to match your theme.        |
| 🏠 **Self-hosted**          | All SVGs are committed to your repo. Nothing to deploy, nothing that can go down.                           |
| ♿ **Accessible**           | Every image has a title/description and animations respect `prefers-reduced-motion`.                        |
| 🔒 **Safe by default**      | Strict config validation, escaped output, only `http(s)`/`mailto` links.                                    |

## 🚀 Quick start (2 minutes)

1. Click **[Use this template](https://github.com/einfachlucaa/profile-forge-template/generate)** and name the new repository **exactly like your GitHub username** (that is what turns it into your profile README).
2. Open `profile.config.yml` and set `username` plus your details.
3. Commit. The **Forge profile** workflow renders your README within a minute and refreshes it every night.

That's it. Want to try themes? Change `theme:` and commit again.

<details>
<summary><b>Add it to an existing profile repository instead</b></summary>

Create `profile.config.yml` (see [`examples/starter.config.yml`](examples/starter.config.yml)) and `.github/workflows/forge-profile.yml`:

```yaml
name: Forge profile

on:
  push:
    branches: [main]
    paths: [profile.config.yml, .github/workflows/forge-profile.yml]
  schedule:
    - cron: '17 3 * * *' # daily refresh
  workflow_dispatch:

permissions:
  contents: write

concurrency:
  group: forge-profile
  cancel-in-progress: false

jobs:
  forge:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: einfachlucaa/profile-forge@v1
```

Your previous `README.md` is backed up to `README.backup.md` on the first run.

</details>

## 🎨 Themes

Every theme ships its own palette **and** an animated background scene. All previews below are live SVGs rendered by profile-forge (sample data).

<table>
  <tr>
    <td align="center"><img src="docs/previews/themes/midnight.svg" alt="midnight" /><br/><code>midnight</code> · starfield</td>
    <td align="center"><img src="docs/previews/themes/frost.svg" alt="frost" /><br/><code>frost</code> · mountains &amp; snow</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/themes/aurora.svg" alt="aurora" /><br/><code>aurora</code> · northern lights</td>
    <td align="center"><img src="docs/previews/themes/synthwave.svg" alt="synthwave" /><br/><code>synthwave</code> · retro grid</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/themes/ocean.svg" alt="ocean" /><br/><code>ocean</code> · waves</td>
    <td align="center"><img src="docs/previews/themes/ember.svg" alt="ember" /><br/><code>ember</code> · rising embers</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/themes/matrix.svg" alt="matrix" /><br/><code>matrix</code> · digital rain</td>
    <td align="center"><img src="docs/previews/themes/nebula.svg" alt="nebula" /><br/><code>nebula</code> · cosmic clouds</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/previews/themes/mono.svg" alt="mono" /><br/><code>mono</code> · scanning grid</td>
    <td align="center"><img src="docs/previews/themes/paper.svg" alt="paper" /><br/><code>paper</code> · soft mesh (light)</td>
  </tr>
</table>

Scenes can be mixed with any palette (`scene: synthwave` on `theme: ocean`, ...) and single colors can be overridden. See **[docs/themes.md](docs/themes.md)**.

## 🧱 Templates

|                                    `aurora`                                     |                                     `terminal`                                      |                                     `minimal`                                     |                                     `showcase`                                      |
| :-----------------------------------------------------------------------------: | :---------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------: |
| <img src="docs/assets/template-aurora.png" alt="aurora template" width="200" /> | <img src="docs/assets/template-terminal.png" alt="terminal template" width="200" /> | <img src="docs/assets/template-minimal.png" alt="minimal template" width="200" /> | <img src="docs/assets/template-showcase.png" alt="showcase template" width="200" /> |
|                 Full experience with numbered section headings                  |                      About section typed into a live terminal                       |                        Plain headings, compact logo pills                         |                             Projects and socials first                              |

Section order is fully configurable. See **[docs/templates.md](docs/templates.md)**.

## 🃏 Cards

<p align="center">
  <img src="docs/previews/stats.svg" alt="Stats card" width="49%" />
  <img src="docs/previews/languages.svg" alt="Languages card" width="49%" />
</p>
<p align="center">
  <img src="docs/previews/activity.svg" alt="Activity card" width="100%" />
</p>
<p align="center">
  <img src="docs/previews/project-profile-forge.svg" alt="Project card" width="49%" />
  <img src="docs/previews/focus.svg" alt="Focus card" width="49%" />
</p>
<p align="center">
  <img src="docs/previews/stack/typescript.svg" alt="TypeScript" />
  <img src="docs/previews/stack/python.svg" alt="Python" />
  <img src="docs/previews/stack/go.svg" alt="Go" />
  <img src="docs/previews/stack/react.svg" alt="React" />
  <img src="docs/previews/stack/docker.svg" alt="Docker" />
  <img src="docs/previews/stack/postgresql.svg" alt="PostgreSQL" />
</p>

## ⚙️ Configuration

A complete, commented example lives in [`examples/starter.config.yml`](examples/starter.config.yml). The most important keys:

```yaml
username: your-github-username
template: aurora # aurora | terminal | minimal | showcase
theme: midnight # midnight | frost | aurora | synthwave | ocean | ember | matrix | nebula | mono | paper

profile:
  name: Your Name
  title: Software Engineer
  tagline: I build fast, reliable software.
  roles: [Backend Developer, Open Source Maintainer] # typed out in the banner

stack:
  groups:
    - name: Languages
      items: [typescript, rust, { icon: openjdk, label: Java }]

projects:
  repos: [my-best-project, some-org/another-project]
  auto: 4 # fill up with your most starred repos

sections: [hero, about, stack, stats, activity, projects, focus, snake, socials, footer]
```

Every option, its default and its limits are documented in **[docs/configuration.md](docs/configuration.md)**. Editors with YAML language-server support (VS Code, JetBrains) get autocompletion and validation through the bundled [JSON schema](schema/profile.config.schema.json).

## 🔐 Token & privacy

The default `GITHUB_TOKEN` of the workflow is enough for public data. To include **private contribution counts**, create a fine-grained or classic token with `read:user`, store it as the repository secret `PROFILE_FORGE_TOKEN` and pass it:

```yaml
- uses: einfachlucaa/profile-forge@v1
  with:
    token: ${{ secrets.PROFILE_FORGE_TOKEN }}
```

The token is only used to call the GitHub API from inside your own workflow. It never leaves GitHub's runners and is never written to any file.

## 🖥️ Local usage

```bash
git clone https://github.com/einfachlucaa/profile-forge && cd profile-forge
npm ci && npm run build

# render with sample data (no token needed)
node dist/cli.js --root ../my-profile --sample

# render with real data
GITHUB_TOKEN=ghp_xxx node dist/cli.js --root ../my-profile

# preview the result as a GitHub-like HTML page
node scripts/preview.mjs ../my-profile
```

| Option                | Description                                      |
| :-------------------- | :----------------------------------------------- |
| `-c, --config <file>` | Config file (default `profile.config.yml`)       |
| `-r, --root <dir>`    | Repository root to write into (default `.`)      |
| `--sample`            | Use deterministic sample data instead of the API |
| `--dry-run`           | Validate and render without writing files        |
| `init [-u <login>]`   | Create a starter `profile.config.yml`            |

## 🏗️ How it works

```
profile.config.yml ──► validate (zod) ──► fetch GitHub GraphQL ──► render SVG cards ──► README.md
                                                                     │
                         Platane/snk (theme-colored snake) ◄─────────┘
                                                                     ▼
                                                       commit to your profile repo
```

- **Pure TypeScript, 4 runtime dependencies** (`zod`, `yaml`, `simple-icons`, `opentype.js`).
- Display text is converted to **vector outlines** at build time, because GitHub's image proxy blocks web fonts.
- Scenes use a **seeded PRNG**, so unchanged data produces byte-identical SVGs and no noisy commits.
- Animations use CSS keyframes and SMIL only, which are the techniques that survive GitHub's image proxy.

Project layout:

```
src/
├── cli.ts                 # command line entry point
├── generate.ts            # config + data → files (pure)
├── config/                # schema + loader
├── github/                # GraphQL client, data mapping, streaks, sample data
├── render/
│   ├── themes.ts          # palettes
│   ├── scenes/            # animated backgrounds
│   └── cards/             # hero, heading, stats, languages, activity, project, focus, tile, terminal
└── templates/             # layouts + markdown helpers
```

## 🤝 Contributing

New themes, scenes and cards are very welcome. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** to get started, and please report security issues as described in **[SECURITY.md](SECURITY.md)**.

## 📄 License

[MIT](LICENSE) © einfachlucaa. Third-party assets: full-color logos from [devicon](https://github.com/devicons/devicon) (MIT, see `icons/devicon/LICENSE`), brand icons from [simple-icons](https://github.com/simple-icons/simple-icons) (CC0), fonts under the SIL Open Font License (see `fonts/`). All trademarks belong to their respective owners.
