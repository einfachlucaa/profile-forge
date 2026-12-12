/**
 * Brand icon lookup (simple-icons, CC0) with aliases, monogram fallbacks and a
 * curated list of homepages so every tech-stack logo can link somewhere useful.
 */
import * as simpleIcons from 'simple-icons';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface BrandIcon {
  slug: string;
  title: string;
  /** Hex color with leading `#`. */
  color: string;
  /** SVG path for a 24x24 viewBox, or undefined when a monogram is used. */
  path?: string;
  /** Short text rendered when no path is available (e.g. "C#"). */
  monogram?: string;
  /** Full-color official logo as an SVG data URI (devicon). Preferred when present. */
  image?: string;
  url?: string;
}

interface SimpleIcon {
  title: string;
  slug: string;
  hex: string;
  path: string;
}

const BY_SLUG = new Map<string, SimpleIcon>();
for (const value of Object.values(simpleIcons) as unknown[]) {
  if (value && typeof value === 'object' && 'slug' in value && 'path' in value) {
    const icon = value as SimpleIcon;
    BY_SLUG.set(icon.slug, icon);
  }
}

/** Friendly names → simple-icons slugs. */
const ALIASES: Record<string, string> = {
  java: 'openjdk',
  node: 'nodedotjs',
  nodejs: 'nodedotjs',
  'node.js': 'nodedotjs',
  next: 'nextdotjs',
  nextjs: 'nextdotjs',
  'next.js': 'nextdotjs',
  vue: 'vuedotjs',
  vuejs: 'vuedotjs',
  maven: 'apachemaven',
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  html5: 'html5',
  html: 'html5',
  css3: 'css',
  bash: 'gnubash',
  shell: 'gnubash',
  'c++': 'cplusplus',
  cpp: 'cplusplus',
  golang: 'go',
  postgres: 'postgresql',
  k8s: 'kubernetes',
  'discord.js': 'discorddotjs',
  discordjs: 'discorddotjs',
  threejs: 'threedotjs',
  'three.js': 'threedotjs',
  gsap: 'greensock',
  intellij: 'intellijidea',
  socketio: 'socketdotio',
  twitter: 'x',
  arch: 'archlinux',
  mail: 'gmail',
  paper: 'papermc',
};

/** Brands that are not (or no longer) part of simple-icons. Rendered as monograms. */
const MONOGRAMS: Record<string, { title: string; color: string; monogram: string }> = {
  csharp: { title: 'C#', color: '#9b4f96', monogram: 'C#' },
  'c#': { title: 'C#', color: '#9b4f96', monogram: 'C#' },
  vscode: { title: 'VS Code', color: '#2f80ed', monogram: 'VS' },
  visualstudiocode: { title: 'VS Code', color: '#2f80ed', monogram: 'VS' },
  visualstudio: { title: 'Visual Studio', color: '#8661c5', monogram: 'VS' },
  powershell: { title: 'PowerShell', color: '#2c7cd3', monogram: 'PS' },
  linkedin: { title: 'LinkedIn', color: '#2d74d6', monogram: 'in' },
  aws: { title: 'AWS', color: '#ff9900', monogram: 'AWS' },
  amazonwebservices: { title: 'AWS', color: '#ff9900', monogram: 'AWS' },
  azure: { title: 'Azure', color: '#0a84d6', monogram: 'Az' },
  windows: { title: 'Windows', color: '#2f80ed', monogram: 'Win' },
  minecraft: { title: 'Minecraft', color: '#62b47a', monogram: 'MC' },
  papermc: { title: 'PaperMC', color: '#f5f5f5', monogram: 'P' },
  bungeecord: { title: 'BungeeCord', color: '#f0b43c', monogram: 'BC' },
  esx: { title: 'ESX', color: '#f39c12', monogram: 'ESX' },
  qbcore: { title: 'QBCore', color: '#d63031', monogram: 'QB' },
};

/** Official homepages for common technologies (used as default link targets). */
const HOMEPAGES: Record<string, string> = {
  openjdk: 'https://openjdk.org',
  kotlin: 'https://kotlinlang.org',
  typescript: 'https://www.typescriptlang.org',
  javascript: 'https://developer.mozilla.org/docs/Web/JavaScript',
  python: 'https://www.python.org',
  rust: 'https://www.rust-lang.org',
  go: 'https://go.dev',
  cplusplus: 'https://isocpp.org',
  c: 'https://en.cppreference.com/w/c',
  csharp: 'https://learn.microsoft.com/dotnet/csharp/',
  'c#': 'https://learn.microsoft.com/dotnet/csharp/',
  dotnet: 'https://dotnet.microsoft.com',
  php: 'https://www.php.net',
  lua: 'https://www.lua.org',
  luau: 'https://luau.org',
  gnubash: 'https://www.gnu.org/software/bash/',
  powershell: 'https://learn.microsoft.com/powershell/',
  html5: 'https://developer.mozilla.org/docs/Web/HTML',
  css: 'https://developer.mozilla.org/docs/Web/CSS',
  nodedotjs: 'https://nodejs.org',
  bun: 'https://bun.sh',
  deno: 'https://deno.com',
  express: 'https://expressjs.com',
  nextdotjs: 'https://nextjs.org',
  react: 'https://react.dev',
  vuedotjs: 'https://vuejs.org',
  svelte: 'https://svelte.dev',
  astro: 'https://astro.build',
  tailwindcss: 'https://tailwindcss.com',
  vite: 'https://vite.dev',
  threedotjs: 'https://threejs.org',
  greensock: 'https://gsap.com',
  electron: 'https://www.electronjs.org',
  discorddotjs: 'https://discord.js.org',
  socketdotio: 'https://socket.io',
  graphql: 'https://graphql.org',
  gradle: 'https://gradle.org',
  apachemaven: 'https://maven.apache.org',
  npm: 'https://www.npmjs.com',
  pnpm: 'https://pnpm.io',
  mongodb: 'https://www.mongodb.com',
  mariadb: 'https://mariadb.org',
  mysql: 'https://www.mysql.com',
  postgresql: 'https://www.postgresql.org',
  sqlite: 'https://www.sqlite.org',
  redis: 'https://redis.io',
  prisma: 'https://www.prisma.io',
  supabase: 'https://supabase.com',
  firebase: 'https://firebase.google.com',
  docker: 'https://www.docker.com',
  kubernetes: 'https://kubernetes.io',
  linux: 'https://www.kernel.org',
  ubuntu: 'https://ubuntu.com',
  debian: 'https://www.debian.org',
  archlinux: 'https://archlinux.org',
  nginx: 'https://nginx.org',
  cloudflare: 'https://www.cloudflare.com',
  vercel: 'https://vercel.com',
  terraform: 'https://www.terraform.io',
  ansible: 'https://www.ansible.com',
  grafana: 'https://grafana.com',
  prometheus: 'https://prometheus.io',
  proxmox: 'https://www.proxmox.com',
  pterodactyl: 'https://pterodactyl.io',
  git: 'https://git-scm.com',
  github: 'https://github.com',
  gitlab: 'https://gitlab.com',
  githubactions: 'https://github.com/features/actions',
  vscode: 'https://code.visualstudio.com',
  visualstudiocode: 'https://code.visualstudio.com',
  intellijidea: 'https://www.jetbrains.com/idea/',
  rider: 'https://www.jetbrains.com/rider/',
  webstorm: 'https://www.jetbrains.com/webstorm/',
  pycharm: 'https://www.jetbrains.com/pycharm/',
  jetbrains: 'https://www.jetbrains.com',
  neovim: 'https://neovim.io',
  figma: 'https://www.figma.com',
  blender: 'https://www.blender.org',
  postman: 'https://www.postman.com',
  unity: 'https://unity.com',
  unrealengine: 'https://www.unrealengine.com',
  godotengine: 'https://godotengine.org',
  roblox: 'https://create.roblox.com',
  robloxstudio: 'https://create.roblox.com',
  fivem: 'https://fivem.net',
  spigotmc: 'https://www.spigotmc.org',
  papermc: 'https://papermc.io',
  velocity: 'https://papermc.io/software/velocity',
  minecraft: 'https://www.minecraft.net',
  bungeecord: 'https://www.spigotmc.org/wiki/bungeecord/',
  esx: 'https://esx-framework.org',
  qbcore: 'https://github.com/qbcore-framework',
  vitest: 'https://vitest.dev',
  jest: 'https://jestjs.io',
  eslint: 'https://eslint.org',
  prettier: 'https://prettier.io',
  discord: 'https://discord.com',
};

export function normalizeIconKey(key: string): string {
  const k = key.trim().toLowerCase();
  return ALIASES[k] ?? k.replace(/\s+/g, '');
}

/** Resolves an icon by slug / alias. Returns a monogram icon for unknown keys. */
export function resolveBrandIcon(key: string): BrandIcon {
  const slug = normalizeIconKey(key);
  const mono = MONOGRAMS[slug];
  if (mono) return { slug, ...mono, url: HOMEPAGES[slug] };
  const icon = BY_SLUG.get(slug);
  if (icon) {
    return {
      slug,
      title: icon.title,
      color: `#${icon.hex}`,
      path: icon.path,
      url: HOMEPAGES[slug],
    };
  }
  const title = key.trim();
  return {
    slug,
    title,
    color: '#8b949e',
    monogram: title.replace(/[^A-Za-z0-9#+]/g, '').slice(0, 3) || '?',
  };
}

export function isKnownIcon(key: string): boolean {
  const slug = normalizeIconKey(key);
  return BY_SLUG.has(slug) || slug in MONOGRAMS;
}

/**
 * Minimal UI glyphs (16x16, stroke based) drawn for this project. Used inside
 * stat cards. Rendered with `stroke="currentColor"`.
 */
export const UI_ICONS = {
  star: 'M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6 4.2 13.6l.7-4.3-3.1-3 4.3-.6z',
  commit: 'M1 8h4M11 8h4M8 5.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z',
  pr: 'M4 2.5v11M4 2.5a1.6 1.6 0 1 0 0 .01M4 13.5a1.6 1.6 0 1 0 0 .01M12 13.5a1.6 1.6 0 1 0 0 .01M12 11.9V6a2 2 0 0 0-2-2H7.5M9 2.5L7.5 4 9 5.5',
  issue: 'M8 1.8a6.2 6.2 0 1 1 0 12.4A6.2 6.2 0 0 1 8 1.8zM8 7.2a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z',
  repo: 'M3 2.5h8.5a1 1 0 0 1 1 1v10H4.5A1.5 1.5 0 0 1 3 12zM3 12a1.5 1.5 0 0 1 1.5-1.5h8',
  users:
    'M5.8 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM1.5 13.5c.3-2.4 2-3.8 4.3-3.8s4 1.4 4.3 3.8M10.6 3a2.3 2.3 0 0 1 0 4.3M12.3 9.9c1.3.5 2 1.7 2.2 3.6',
  flame:
    'M8 14.5c-2.8 0-4.5-1.9-4.5-4.3 0-3 2.6-4.4 3-7.7 1.8 1 3 2.9 2.9 4.7.7-.4 1.2-1.2 1.3-2.1 1.2 1.2 1.8 3 1.8 4.9 0 2.6-1.7 4.5-4.5 4.5z',
  calendar: 'M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3',
  code: 'M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5',
  fork: 'M4 2.5a1.5 1.5 0 1 0 0 .01M12 2.5a1.5 1.5 0 1 0 0 .01M8 13.5a1.5 1.5 0 1 0 0 .01M4 4v1.5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V4M8 7.5v4.5',
  pin: 'M8 14.5s4.5-4.1 4.5-7.7a4.5 4.5 0 0 0-9 0c0 3.6 4.5 7.7 4.5 7.7zM8 5a1.8 1.8 0 1 1 0 3.6A1.8 1.8 0 0 1 8 5z',
  trophy:
    'M5 2.5h6v4a3 3 0 0 1-6 0zM5 4H2.5c0 2 1 3 2.6 3.2M11 4h2.5c0 2-1 3-2.6 3.2M8 9.5v3M5.5 13.5h5',
  review: 'M2.5 3h11v7.5H8L5 13.5v-3H2.5zM5.5 6.8l1.6 1.5 3.4-3.1',
  bolt: 'M9 1.5L3.5 9H8l-1 5.5L12.5 7H8z',
} as const;

export type UiIconName = keyof typeof UI_ICONS;

/* ------------------------------------------------------------------------ */
/* Full-color logos (devicon, MIT) — vendored by scripts/vendor-devicon.mjs */
/* ------------------------------------------------------------------------ */

interface DeviconIndex {
  source: string;
  icons: Record<string, { altnames: string[]; dark: boolean }>;
}

const DEVICON_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'icons', 'devicon');

/** simple-icons slug / alias → devicon name, where they differ. */
const DEVICON_ALIASES: Record<string, string> = {
  openjdk: 'java',
  nodedotjs: 'nodejs',
  nextdotjs: 'nextjs',
  apachemaven: 'maven',
  css: 'css3',
  intellijidea: 'intellij',
  visualstudiocode: 'vscode',
  'c#': 'csharp',
  gnubash: 'bash',
  vuedotjs: 'vuejs',
  threedotjs: 'threejs',
  discorddotjs: 'discordjs',
  socketdotio: 'socketio',
  dotnet: 'dot-net',
  githubactions: 'githubactions',
  amazonwebservices: 'amazonwebservices',
  aws: 'amazonwebservices',
  azure: 'azure',
  microsoftazure: 'azure',
  golang: 'go',
  godotengine: 'godot',
  unrealengine: 'unrealengine',
  archlinux: 'archlinux',
  tailwindcss: 'tailwindcss',
  powershell: 'powershell',
};

let deviconIndex: DeviconIndex | null | undefined;
let deviconLookup: Map<string, string> | undefined;
const logoCache = new Map<string, string | null>();

function loadDevicon(): { index: DeviconIndex; lookup: Map<string, string> } | null {
  if (deviconIndex === undefined) {
    try {
      deviconIndex = JSON.parse(
        readFileSync(join(DEVICON_DIR, 'index.json'), 'utf8'),
      ) as DeviconIndex;
      deviconLookup = new Map();
      for (const [name, meta] of Object.entries(deviconIndex.icons)) {
        deviconLookup.set(name, name);
        for (const alt of meta.altnames) if (!deviconLookup.has(alt)) deviconLookup.set(alt, name);
      }
    } catch {
      deviconIndex = null;
    }
  }
  return deviconIndex && deviconLookup ? { index: deviconIndex, lookup: deviconLookup } : null;
}

/**
 * Returns the full-color official logo for a key as a data URI, or undefined
 * when none exists or it would be invisible on a dark background.
 */
export function colorLogo(key: string, darkBackground: boolean): string | undefined {
  const db = loadDevicon();
  if (!db) return undefined;
  const raw = key.trim().toLowerCase();
  const slug = normalizeIconKey(key);
  const name =
    db.lookup.get(raw) ??
    db.lookup.get(DEVICON_ALIASES[raw] ?? '') ??
    db.lookup.get(DEVICON_ALIASES[slug] ?? '') ??
    db.lookup.get(slug);
  if (!name) return undefined;
  if (darkBackground && db.index.icons[name]?.dark) return undefined;
  if (!logoCache.has(name)) {
    try {
      const svg = readFileSync(join(DEVICON_DIR, `${name}.svg`), 'utf8').trim();
      logoCache.set(name, `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
    } catch {
      logoCache.set(name, null);
    }
  }
  return logoCache.get(name) ?? undefined;
}
