#!/usr/bin/env node
/**
 * Renders a generated README into a standalone HTML page that mimics GitHub's
 * profile layout (light or dark), so you can review the result locally.
 *
 *   node scripts/preview.mjs <dir-with-README.md> [--light]
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { marked } from 'marked';

const dir = resolve(process.argv[2] ?? '.');
const light = process.argv.includes('--light');
const md = await readFile(join(dir, 'README.md'), 'utf8');
const html = await marked.parse(md, { gfm: true });
const colors = light
  ? { bg: '#ffffff', text: '#1f2328', border: '#d1d9e0', muted: '#59636e', link: '#0969da' }
  : { bg: '#0d1117', text: '#f0f6fc', border: '#3d444d', muted: '#9198a1', link: '#4493f8' };

const page = `<!doctype html><html><head><meta charset="utf-8"><title>profile-forge preview</title><style>
body{margin:0;background:${colors.bg};color:${colors.text};font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}
.box{max-width:880px;margin:24px auto;border:1px solid ${colors.border};border-radius:6px;padding:24px 32px}
.box>.head{font-size:12px;color:${colors.muted};margin:-8px 0 16px}
a{color:${colors.link};text-decoration:none} img{max-width:100%;vertical-align:middle}
h2{border-bottom:1px solid ${colors.border};padding-bottom:.3em;font-size:1.5em}
table{border-collapse:collapse} td,th{border:1px solid ${colors.border};padding:6px 13px}
code{background:rgba(110,118,129,.4);padding:.2em .4em;border-radius:6px;font-size:85%}
</style></head><body><div class="box"><div class="head">README.md</div>${html}</div></body></html>`;
const out = join(dir, light ? 'preview-light.html' : 'preview.html');
await writeFile(out, page);
console.log(`✔ Wrote ${out}`);
