import { describe, expect, it } from 'vitest';
import { parseConfig } from '../src/config/load.js';
import { generate, README_MARKER, terminalEntries } from '../src/generate.js';
import { sampleProfile } from '../src/github/sample.js';
import { TEMPLATES } from '../src/templates/index.js';
import { THEME_NAMES } from '../src/render/themes.js';
import { SCENE_NAMES } from '../src/render/scenes/index.js';

const base = {
  username: 'octocat',
  profile: { name: 'Octo', title: 'Engineer', roles: ['Builder'] },
  about: { text: 'Hello **world**', highlights: ['One'] },
  stack: {
    groups: [
      { name: 'Lang', items: ['typescript', { icon: 'java', label: 'Java' }, 'unknown-tech'] },
    ],
  },
  focus: { items: [{ label: 'Now', value: 'Testing' }] },
  socials: [{ icon: 'github', label: 'GitHub', url: 'https://github.com/octocat' }],
};

/** Very small well-formedness check: every opened tag is closed in order. */
function assertWellFormed(svg: string) {
  expect(svg.startsWith('<svg')).toBe(true);
  const stack: string[] = [];
  const body = svg.replace(/<style>[\s\S]*?<\/style>/g, '');
  for (const match of body.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, closing, name, , selfClosing] = match;
    if (selfClosing) continue;
    if (closing) expect(stack.pop()).toBe(name);
    else stack.push(name!);
  }
  expect(stack).toEqual([]);
}

describe('generate', () => {
  it('renders every template', () => {
    for (const template of Object.keys(TEMPLATES)) {
      const config = parseConfig({ ...base, template });
      const out = generate(config, sampleProfile('octocat', 'Octo'));
      const readme = out.files.get('README.md')!;
      expect(readme.startsWith(README_MARKER)).toBe(true);
      expect(readme).toContain('./profile-forge/hero.svg');
      for (const [path, content] of out.files) if (path.endsWith('.svg')) assertWellFormed(content);
    }
  });

  it('renders every theme and scene (animated and static)', () => {
    for (const theme of THEME_NAMES) {
      for (const scene of SCENE_NAMES) {
        for (const animations of [true, false]) {
          const config = parseConfig({ ...base, theme, scene, animations, sections: ['hero'] });
          const hero = generate(config, sampleProfile('octocat')).files.get(
            'profile-forge/hero.svg',
          )!;
          assertWellFormed(hero);
          expect(hero.includes('@keyframes') || hero.includes('<animate')).toBe(animations);
        }
      }
    }
  });

  it('keeps content visible when animations are disabled (prefers-reduced-motion)', () => {
    const out = generate(parseConfig({ ...base, template: 'aurora' }), sampleProfile('octocat'));
    for (const [path, content] of out.files) {
      if (!path.endsWith('.svg')) continue;
      // Base styles must never hide content; hiding only happens inside keyframes.
      const offending =
        content.match(/\.[\w-]+\{(?:opacity:0|stroke-dashoffset:[\d.]+)[;}]/g) ?? [];
      expect(
        offending.filter((rule) => !rule.includes('-shoot')),
        path,
      ).toEqual([]);
    }
  });

  it('lets the banner show custom stats or none', () => {
    const custom = generate(
      parseConfig({ ...base, sections: ['hero'], profile: { stats: ['followers', 'repos'] } }),
      sampleProfile('octocat'),
    ).files.get('profile-forge/hero.svg')!;
    expect(custom).toContain('Followers');
    expect(custom).toContain('Public repositories');
    expect(custom).not.toContain('Total stars');
    const none = generate(
      parseConfig({ ...base, sections: ['hero'], profile: { stats: false } }),
      sampleProfile('octocat'),
    ).files.get('profile-forge/hero.svg')!;
    expect(none).not.toContain('Followers');
  });

  it('uses full-color logos and outlined display fonts', () => {
    const config = parseConfig({
      ...base,
      font: 'orbitron',
      stack: {
        groups: [
          { name: 'Lang', items: ['typescript', 'rust'] },
          { name: 'Tools', items: ['docker'] },
        ],
      },
    });
    const out = generate(config, sampleProfile('octocat'));
    expect(out.files.get('profile-forge/stack/typescript.svg')).toContain(
      'data:image/svg+xml;base64,',
    );
    // rust's official logo is black: falls back to a brightened mono icon on dark themes
    expect(out.files.get('profile-forge/stack/rust.svg')).not.toContain('data:image/svg+xml');
    const label = out.files.get('profile-forge/stack/group-lang.svg')!;
    expect(label).toContain('<path transform=');
    expect(label).not.toContain('<text');
    const mono = generate(
      parseConfig({ ...config, stack: { ...config.stack, logos: 'mono' } }),
      sampleProfile('octocat'),
    );
    expect(mono.files.get('profile-forge/stack/typescript.svg')).not.toContain(
      'data:image/svg+xml',
    );
    const system = generate(
      parseConfig({ ...base, font: 'system', stack: config.stack }),
      sampleProfile('octocat'),
    );
    expect(system.files.get('profile-forge/stack/group-lang.svg')).toContain('<text');
  });

  it('is deterministic', () => {
    const config = parseConfig(base);
    const a = generate(config, sampleProfile('octocat'));
    const b = generate(config, sampleProfile('octocat'));
    expect([...a.files.entries()]).toEqual([...b.files.entries()]);
  });

  it('escapes user content in SVGs and HTML', () => {
    const evil = '<img src=x onerror=alert(1)>';
    const config = parseConfig({
      ...base,
      profile: { name: evil, title: evil, tagline: evil, roles: [evil], location: evil },
      stack: { groups: [{ name: evil, items: [{ icon: 'typescript', label: evil }] }] },
      focus: { items: [{ label: evil, value: evil }] },
      socials: [{ icon: 'github', label: evil, url: 'https://github.com' }],
    });
    const data = sampleProfile('octocat');
    data.repos[0]!.description = evil;
    const out = generate(config, data);
    for (const [path, content] of out.files) {
      if (path.endsWith('.svg')) expect(content, path).not.toContain('<img src=x');
    }
    const readme = out.files.get('README.md')!;
    expect(readme).not.toContain('<img src=x');
  });

  it('links tech logos to their homepages and supports monograms', () => {
    const out = generate(parseConfig(base), sampleProfile('octocat'));
    const readme = out.files.get('README.md')!;
    expect(readme).toContain('<a href="https://www.typescriptlang.org/">');
    expect(readme).toContain('<a href="https://openjdk.org/">');
    expect(out.files.has('profile-forge/stack/unknown-tech.svg')).toBe(true);
  });

  it('respects custom section order and the snake toggle', () => {
    const config = parseConfig({
      ...base,
      sections: ['hero', 'socials'],
      snake: { enabled: true },
    });
    const out = generate(config, sampleProfile('octocat'));
    expect(out.snake.enabled).toBe(false);
    const readme = out.files.get('README.md')!;
    expect(readme).not.toContain('heading-');
    expect(readme.indexOf('hero.svg')).toBeLessThan(readme.indexOf('socials/'));
  });

  it('passes theme colors to the snake', () => {
    const out = generate(parseConfig({ ...base, theme: 'frost' }), sampleProfile('octocat'));
    expect(out.snake.outputs).toMatch(
      /^profile-forge\/snake\.svg\?color_snake=#[0-9a-f]{6}&color_dots=(#[0-9a-f]{6},){4}#[0-9a-f]{6}$/,
    );
  });

  it('builds terminal entries from the config', () => {
    const config = parseConfig(base);
    const entries = terminalEntries(config, sampleProfile('octocat'));
    expect(entries[0]).toEqual({ command: 'whoami', output: ['Octo · Engineer'] });
    expect(entries.some((e) => e.command === 'cat about.txt')).toBe(true);
  });
});
