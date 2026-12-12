# Configuration reference

profile-forge is configured through a single YAML file, `profile.config.yml`, in the root of your profile repository. Unknown keys are rejected, so typos are caught immediately with a readable error message.

> 💡 Add this line at the top of the file to get autocompletion in VS Code / JetBrains:
>
> ```yaml
> # yaml-language-server: $schema=https://raw.githubusercontent.com/einfachlucaa/profile-forge/main/schema/profile.config.schema.json
> ```

## Top level

| Key             | Type                                                                                 | Default          | Description                                                                                                                                             |
| :-------------- | :----------------------------------------------------------------------------------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `username`      | string                                                                               | **required**     | Your GitHub login.                                                                                                                                      |
| `template`      | `aurora` \| `terminal` \| `minimal` \| `showcase`                                    | `aurora`         | Layout. See [templates](templates.md).                                                                                                                  |
| `theme`         | theme name                                                                           | `midnight`       | Palette + default scene. See [themes](themes.md).                                                                                                       |
| `scene`         | scene name                                                                           | theme default    | Override the animated background of the banner.                                                                                                         |
| `colors`        | object                                                                               | `{}`             | Override single theme colors (`bg`, `bgAlt`, `surface`, `border`, `text`, `muted`, `accent`, `accent2`, `accent3`). Hex values only.                    |
| `font`          | `system` \| `orbitron` \| `space-grotesk` \| `chakra-petch` \| `unbounded` \| `sora` | `space-grotesk`  | Display font for the banner name, section headings and stack group labels. Text is converted to vector outlines, so it looks identical on every device. |
| `animations`    | boolean                                                                              | `true`           | Disable to render static images. Animations always respect `prefers-reduced-motion`.                                                                    |
| `radius`        | 0-32                                                                                 | `18`             | Corner radius of all cards.                                                                                                                             |
| `output.readme` | path                                                                                 | `README.md`      | Where the README is written. Must stay inside the repository.                                                                                           |
| `output.assets` | path                                                                                 | `profile-forge`  | Folder for generated SVGs. Stale SVGs in this folder are removed automatically.                                                                         |
| `sections`      | list                                                                                 | template default | Order and selection of sections (see below).                                                                                                            |

## `profile` (banner)

| Key        | Default              | Description                                                                                                                                                                   |
| :--------- | :------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`     | your GitHub name     | Big headline in the banner.                                                                                                                                                   |
| `greeting` | `Hi, I'm`            | Small line above the name.                                                                                                                                                    |
| `title`    | –                    | Subtitle, e.g. `Backend Engineer`.                                                                                                                                            |
| `tagline`  | your GitHub bio      | One or two sentences (wrapped to two lines).                                                                                                                                  |
| `location` | your GitHub location | Shown as a chip.                                                                                                                                                              |
| `roles`    | `[]`                 | Up to 8 short phrases that are typed out one after another.                                                                                                                   |
| `avatar`   | `true`               | Embed your avatar (downloaded once per run and inlined).                                                                                                                      |
| `stats`    | `true`               | Stats panel on the right side of the banner: `true`, `false` or a list of up to 4 stat names (see [`stats.show`](#stats)), e.g. `[contributions, commits, repos, followers]`. |

## `about`

| Key          | Default    | Description                                                                                                                                                    |
| :----------- | :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`      | `About me` | Section heading.                                                                                                                                               |
| `text`       | `''`       | Markdown paragraph(s).                                                                                                                                         |
| `highlights` | `[]`       | Bullet list (Markdown allowed).                                                                                                                                |
| `terminal`   | auto       | Only for the `terminal` template: list of `{ command, output: [] }`. If omitted, entries are generated from your name, about text, highlights and focus items. |

## `stack`

```yaml
stack:
  title: Tech Stack
  style: tiles # tiles | icons | pills (default depends on the template)
  size: 56 # tile size in px (32-96)
  labels: true # labels under tiles
  groups:
    - name: Languages
      items:
        - typescript # simple-icons slug or alias
        - { icon: openjdk, label: Java } # custom label
        - { icon: lua, url: https://www.lua.org/manual/5.4/ } # custom link
        - { icon: My Engine, color: '#ff8800' } # unknown → monogram tile
```

- With `logos: color` (default) the official full-color logos from [devicon](https://devicon.dev) are used where available (650+). Logos that would be invisible on dark themes (e.g. black ones) automatically fall back to a brightened single-color icon.
- Single-color icons come from [simple-icons](https://simpleicons.org). Use the slug shown on the website (e.g. `nodedotjs`, `nextdotjs`, `apachemaven`).
- Friendly aliases work too: `java`, `node`, `next`, `vue`, `maven`, `bash`, `c++`, `postgres`, `k8s`, `discord.js`, `gsap`, ...
- Brands that are not part of simple-icons (C#, VS Code, AWS, Azure, Minecraft, ...) are rendered as clean monogram tiles.
- Every logo links to the official homepage when known. Override with `url`.
- Dark brand colors are automatically brightened so they stay visible on dark themes.

## `stats`

| Key                 | Default                                                | Description                                                                                                                   |
| :------------------ | :----------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `title`             | `GitHub Stats`                                         | Section heading.                                                                                                              |
| `show`              | `[stars, commits, prs, issues, contributedTo, streak]` | Up to 6 of: `stars`, `commits`, `prs`, `issues`, `reviews`, `repos`, `followers`, `contributions`, `contributedTo`, `streak`. |
| `languages.enabled` | `true`                                                 | Show the languages card.                                                                                                      |
| `languages.count`   | `6`                                                    | Number of languages (1-10).                                                                                                   |
| `languages.exclude` | `[]`                                                   | Languages to ignore, e.g. `[HTML, CSS, Jupyter Notebook]`.                                                                    |
| `includeForks`      | `false`                                                | Count forked repositories for stars and languages.                                                                            |

The `activity` section (contribution chart) uses the same data and has no extra options.

## `projects`

| Key     | Default             | Description                                                                                                        |
| :------ | :------------------ | :----------------------------------------------------------------------------------------------------------------- |
| `title` | `Featured Projects` | Section heading.                                                                                                   |
| `repos` | `[]`                | Repositories to feature, either `name` (your own) or `owner/name` (any public repo, e.g. an organization project). |
| `auto`  | `4`                 | Fill up with your most starred non-archived repositories. Set to `0` to show only `repos`.                         |

## `focus`

```yaml
focus:
  title: Current Focus
  items:
    - { label: Working on, value: A blazing fast build tool }
    - { label: Learning, value: Rust }
  note: Markdown text shown below the card.
```

## `socials`

```yaml
socials:
  - { icon: github, label: GitHub, url: https://github.com/you }
  - { icon: discord, label: Discord, url: https://discord.gg/invite }
  - { icon: gmail, label: Mail, url: 'mailto:you@example.com' }
```

Only `http(s)://` and `mailto:` links are accepted.

## `snake`

| Key       | Default              | Description                                                                                                              |
| :-------- | :------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| `enabled` | `true`               | Generates `snake.svg` via [Platane/snk](https://github.com/Platane/snk) in the workflow, colored with the theme palette. |
| `title`   | `Contribution Snake` | Section heading.                                                                                                         |

## `custom`

Up to 6 free Markdown sections:

```yaml
custom:
  - title: Fun facts
    markdown: |
      - 🎮 I write game servers for fun
      - ☕ 4 coffees a day
sections: [hero, about, custom, footer]
```

## `footer`

| Key      | Default | Description                                                               |
| :------- | :------ | :------------------------------------------------------------------------ |
| `text`   | `''`    | Small centered text.                                                      |
| `credit` | `true`  | "Forged with profile-forge" link. Keeping it is a nice way to say thanks. |

## Sections

Available names: `hero`, `about`, `stack`, `stats`, `activity`, `projects`, `focus`, `snake`, `socials`, `custom`, `footer`. Sections without content (e.g. `focus` without items) are skipped automatically.
