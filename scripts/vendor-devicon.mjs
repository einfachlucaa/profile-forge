#!/usr/bin/env node
/**
 * Vendors the full-color "original" logos from devicon (MIT) into icons/devicon.
 *
 *   npm pack devicon@<version> && tar xzf devicon-<version>.tgz
 *   node scripts/vendor-devicon.mjs ./package
 *
 * Every SVG is checked for scripts, event handlers and external references and
 * classified as "dark" when it would be invisible on dark backgrounds.
 */
import { readFile, writeFile, mkdir, rm, copyFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const src = resolve(process.argv[2] ?? 'package');
const out = new URL('../icons/devicon/', import.meta.url);
const MAX_BYTES = 60_000;

const meta = JSON.parse(await readFile(join(src, 'devicon.json'), 'utf8'));
const pkg = JSON.parse(await readFile(join(src, 'package.json'), 'utf8'));
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const luminance = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  const ch = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
};

const UNSAFE =
  /<script|<foreignObject|\son[a-z]+\s*=|(?:xlink:)?href\s*=\s*["'](?!#)|url\(\s*["']?(?!#)|@import/i;
const index = {};
let skipped = 0;
for (const icon of meta) {
  const variant = ['original', 'plain'].find((v) => icon.versions.svg.includes(v));
  if (!variant) continue;
  const file = join(src, 'icons', icon.name, `${icon.name}-${variant}.svg`);
  if (!existsSync(file)) continue;
  let svg = (await readFile(file, 'utf8')).trim();
  if (svg.length > MAX_BYTES || UNSAFE.test(svg)) {
    skipped++;
    continue;
  }
  svg = svg
    .replace(/<\?xml[^>]*>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/>\s+</g, '><');
  const colors = [
    ...svg.matchAll(/(?:fill|stop-color|stroke)\s*[:=]\s*["']?(#[0-9a-f]{3,8})/gi),
  ].map((m) => m[1]);
  const visible = colors.filter((c) => luminance(c) > 0.09);
  // Dark when nothing is bright, or the main (first) shape is near-black/navy.
  const dark = colors.length === 0 || visible.length === 0 || luminance(colors[0]) < 0.05;
  await writeFile(new URL(`${icon.name}.svg`, out), svg + '\n');
  index[icon.name] = {
    title: icon.name,
    altnames: icon.altnames ?? [],
    color: icon.color ?? null,
    dark,
  };
}
await writeFile(
  new URL('index.json', out),
  JSON.stringify({ source: `devicon@${pkg.version}`, license: 'MIT', icons: index }, null, 0) +
    '\n',
);
await copyFile(join(src, 'LICENSE'), new URL('LICENSE', out));
console.log(
  `✔ Vendored ${Object.keys(index).length} icons (${skipped} skipped) from devicon@${pkg.version}`,
);
