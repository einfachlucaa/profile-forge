# Templates

A template decides the **default section order**, the **heading style** and the **default tech-stack style**. Everything can still be overridden in your config.

| Template   | Sections (default order)                                                                | Headings                 | Stack style |
| :--------- | :-------------------------------------------------------------------------------------- | :----------------------- | :---------- |
| `aurora`   | hero, about, stack, stats, activity, projects, focus, snake, socials, custom, footer    | animated SVG bars        | `tiles`     |
| `terminal` | hero, about _(terminal window)_, stack, stats, projects, snake, socials, custom, footer | animated SVG bars        | `icons`     |
| `minimal`  | hero, about, stack, stats, projects, socials, custom, footer                            | Markdown `##` + dividers | `pills`     |
| `showcase` | hero, socials, projects, stack, stats, activity, about, focus, snake, custom, footer    | animated SVG bars        | `tiles`     |

## Custom order

```yaml
template: aurora
sections: [hero, projects, stack, stats, footer]
```

## Tech-stack styles

| Style   | Look                                                        |
| :------ | :---------------------------------------------------------- |
| `tiles` | Rounded squares with logo and label                         |
| `icons` | Compact squares, logo only (the label is the image tooltip) |
| `pills` | Horizontal badges with logo and label                       |

```yaml
stack:
  style: pills
```

## Generated files

```
README.md                       # never edit by hand, edit profile.config.yml
README.backup.md                # your previous README (first run only)
profile-forge/
├── hero.svg
├── heading-*.svg
├── stats.svg, languages.svg, activity.svg, focus.svg, about.svg
├── projects/*.svg
├── stack/*.svg
├── socials/*.svg
└── snake.svg                   # rendered by Platane/snk in the workflow
```
