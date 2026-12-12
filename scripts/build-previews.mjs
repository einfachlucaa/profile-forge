#!/usr/bin/env node
/**
 * Renders the preview gallery used in the documentation (sample data only).
 *   npm run build && npm run previews
 */
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { parseConfig } from '../dist/config/load.js';
import { generate } from '../dist/generate.js';
import { sampleProfile } from '../dist/github/sample.js';
import { THEME_NAMES } from '../dist/render/themes.js';

const out = new URL('../docs/previews/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(new URL('themes/', out), { recursive: true });

const base = {
  username: 'your-username',
  font: 'orbitron',
  profile: {
    name: 'Your Name',
    title: 'Full-Stack Engineer · Open Source',
    tagline: 'I build fast, reliable software and turn complex problems into simple tools.',
    location: 'Planet Earth',
    roles: ['Backend Developer', 'Open Source Maintainer', 'Coffee-driven Engineer'],
  },
  stack: {
    groups: [
      { name: 'Stack', items: ['typescript', 'rust', 'go', 'react', 'docker', 'postgresql'] },
    ],
  },
  focus: {
    items: [
      { label: 'Working on', value: 'A blazing fast build tool' },
      { label: 'Learning', value: 'Distributed systems & Rust' },
    ],
  },
  socials: [{ icon: 'github', label: 'GitHub', url: 'https://github.com' }],
};

const data = sampleProfile('your-username', 'Your Name');

// One animated banner per theme.
for (const theme of THEME_NAMES) {
  const files = generate(parseConfig({ ...base, theme, sections: ['hero'] }), data).files;
  await writeFile(new URL(`themes/${theme}.svg`, out), files.get('profile-forge/hero.svg'));
}

// Every card type in the default theme.
const all = generate(parseConfig({ ...base, theme: 'midnight' }), data).files;
for (const [path, content] of all) {
  const name = path.replace('profile-forge/', '');
  if (
    !/^(stats|languages|activity|focus|heading-stack|projects\/your-username-profile-forge)\.svg$/.test(
      name,
    )
  )
    continue;
  await writeFile(new URL(name.replace('projects/your-username-', 'project-'), out), content);
}
const stack = generate(
  parseConfig({ ...base, theme: 'midnight', sections: ['stack'] }),
  data,
).files;
await mkdir(new URL('stack/', out), { recursive: true });
for (const [path, content] of stack) {
  if (path.includes('/stack/'))
    await writeFile(new URL(`stack/${path.split('/').pop()}`, out), content);
}

// Project banner for the profile-forge README itself.
const banner = generate(
  parseConfig({
    username: 'einfachlucaa',
    theme: 'midnight',
    scene: 'nebula',
    font: 'orbitron',
    sections: ['hero'],
    profile: {
      greeting: 'GitHub profile generator',
      name: 'profile-forge',
      title: 'Your GitHub profile, forged from one YAML file.',
      tagline:
        'Animated banners · stat cards · linked tech logos · 10 themes · 4 templates. 100% self-hosted.',
      roles: ['npx profile-forge init', 'git push', 'enjoy your new profile ✨'],
      avatar: false,
      stats: false,
    },
  }),
  sampleProfile('einfachlucaa', 'profile-forge'),
).files.get('profile-forge/hero.svg');
await writeFile(new URL('banner.svg', out), banner);
console.log('✔ Previews written to docs/previews/');
