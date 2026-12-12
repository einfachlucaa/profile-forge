#!/usr/bin/env node
/**
 * profile-forge CLI
 *
 *   profile-forge [generate] [--config profile.config.yml] [--root .] [--sample] [--dry-run]
 *   profile-forge init [--root .] [--username <login>]
 */
import { mkdir, readFile, readdir, rm, writeFile, access, copyFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { appendFileSync } from 'node:fs';
import { loadConfig, ConfigError } from './config/load.js';
import { GitHubClient } from './github/client.js';
import { fetchProfile } from './github/fetch.js';
import { sampleProfile } from './github/sample.js';
import { generate, README_MARKER } from './generate.js';
import type { ProfileData } from './github/types.js';

const PLACEHOLDER_USERNAME = 'your-github-username';

const HELP = `profile-forge - forge a stunning GitHub profile README

Usage:
  profile-forge [generate] [options]   Generate README + SVG assets
  profile-forge init [options]         Create a starter profile.config.yml

Options:
  -c, --config <file>    Config file (default: profile.config.yml)
  -r, --root <dir>       Repository root to write into (default: current directory)
      --sample           Use built-in sample data instead of the GitHub API
      --dry-run          Validate and render, but do not write any files
  -u, --username <name>  Username for "init"
  -h, --help             Show this help

Environment:
  PROFILE_FORGE_TOKEN / GITHUB_TOKEN   Token used for the GitHub GraphQL API
`;

const exists = (p: string) =>
  access(p)
    .then(() => true)
    .catch(() => false);

/** Ensures `target` is located inside `root` (defence in depth for config paths). */
function insideRoot(root: string, target: string): string {
  const abs = resolve(root, target);
  const rel = relative(root, abs);
  if (rel.startsWith('..') || rel.includes(`..${sep}`) || resolve(rel) === rel) {
    throw new Error(`Refusing to write outside of the repository: ${target}`);
  }
  return abs;
}

async function listFiles(dir: string): Promise<string[]> {
  if (!(await exists(dir))) return [];
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await listFiles(full)));
    else out.push(full);
  }
  return out;
}

async function runInit(root: string, username?: string): Promise<void> {
  const target = join(root, 'profile.config.yml');
  if (await exists(target)) {
    console.log(`✔ ${target} already exists, leaving it untouched.`);
    return;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const starter = await readFile(join(here, '..', 'examples', 'starter.config.yml'), 'utf8');
  await writeFile(
    target,
    starter.replace(/^username: .*$/m, `username: ${username ?? 'your-github-username'}`),
  );
  console.log(`✔ Created ${target}`);
}

async function runGenerate(options: {
  config: string;
  root: string;
  sample: boolean;
  dryRun: boolean;
}) {
  const root = resolve(options.root);
  const config = await loadConfig(resolve(root, options.config));
  // Template repositories ship with a placeholder: fall back to the repository owner.
  const owner = process.env.GITHUB_REPOSITORY_OWNER;
  if (config.username === PLACEHOLDER_USERNAME && owner) {
    console.log(`ℹ Using repository owner "${owner}" as username (placeholder found in config).`);
    config.username = owner;
  }
  const token =
    process.env.PROFILE_FORGE_TOKEN || process.env.GITHUB_TOKEN || process.env.INPUT_TOKEN;

  let data: ProfileData;
  if (options.sample || !token) {
    if (!options.sample)
      console.warn('⚠ No token found (PROFILE_FORGE_TOKEN / GITHUB_TOKEN). Using sample data.');
    data = sampleProfile(config.username, config.profile.name);
  } else {
    const client = new GitHubClient({ token });
    data = await fetchProfile(client, {
      login: config.username,
      featured: config.projects.repos,
      autoProjects: config.projects.auto,
      languages: config.stats.languages,
      includeForks: config.stats.includeForks,
      avatar: config.profile.avatar,
    });
  }

  const output = generate(config, data);
  console.log(
    `✔ Rendered ${output.files.size} files with template "${config.template}" and theme "${config.theme}"` +
      (data.sample ? ' (sample data)' : ''),
  );

  if (!options.dryRun) {
    const assetsDir = insideRoot(root, config.output.assets);
    const keep = new Set([...output.files.keys()].map((p) => insideRoot(root, p)));
    keep.add(insideRoot(root, output.snake.path));
    // Remove stale generated SVGs (e.g. a removed tech-stack item). Only *.svg inside the assets dir.
    for (const file of await listFiles(assetsDir)) {
      if (file.endsWith('.svg') && !keep.has(file)) await rm(file);
    }

    const readmeAbs = insideRoot(root, output.readmePath);
    if (await exists(readmeAbs)) {
      const current = await readFile(readmeAbs, 'utf8');
      if (!current.includes(README_MARKER)) {
        const backup = readmeAbs.replace(/\.md$/i, '') + '.backup.md';
        if (!(await exists(backup))) {
          await copyFile(readmeAbs, backup);
          console.log(`✔ Backed up your previous README to ${relative(root, backup)}`);
        }
      }
    }

    for (const [path, content] of output.files) {
      const abs = insideRoot(root, path);
      await mkdir(dirname(abs), { recursive: true });
      await writeFile(abs, content);
    }
    console.log(`✔ Wrote README to ${output.readmePath} and assets to ${config.output.assets}/`);
  }

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `username=${config.username}\nsnake=${output.snake.enabled}\nsnake_outputs=${output.snake.outputs}\nassets=${config.output.assets}\nreadme=${output.readmePath}\n`,
    );
  }
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      config: { type: 'string', short: 'c', default: 'profile.config.yml' },
      root: { type: 'string', short: 'r', default: '.' },
      sample: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      username: { type: 'string', short: 'u' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    console.log(HELP);
    return 0;
  }
  const command = positionals[0] ?? 'generate';
  if (command === 'init') {
    await runInit(resolve(values.root), values.username);
    return 0;
  }
  if (command !== 'generate') {
    console.error(`Unknown command "${command}".\n\n${HELP}`);
    return 2;
  }
  await runGenerate({
    config: values.config,
    root: values.root,
    sample: values.sample,
    dryRun: values['dry-run'],
  });
  return 0;
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (err: unknown) => {
    if (err instanceof ConfigError) console.error(`✖ ${err.message}`);
    else console.error(`✖ ${(err as Error)?.stack ?? String(err)}`);
    process.exit(1);
  },
);
