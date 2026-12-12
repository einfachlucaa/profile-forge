import { escapeXml } from '../../util/xml.js';
import { r } from '../../util/random.js';

export interface TypingOptions {
  id: string;
  lines: string[];
  x: number;
  y: number;
  fontSize: number;
  color: string;
  caretColor: string;
  animate: boolean;
  /** Seconds per typed character. */
  typeSpeed?: number;
  /** Seconds a fully typed line stays visible. */
  hold?: number;
}

/**
 * Typewriter effect for monospace text using SMIL (works inside GitHub's
 * image proxy). Each line is revealed by a discrete clip-path animation and a
 * single caret follows the active line.
 */
export function typingText(o: TypingOptions): { defs: string; body: string; css: string } {
  const lines = o.lines.filter(Boolean);
  if (!lines.length) return { defs: '', body: '', css: '' };
  const cw = o.fontSize * 0.6;
  const height = o.fontSize * 1.4;
  const top = o.y - o.fontSize * 1.05;
  const caretH = o.fontSize * 1.15;

  if (!o.animate || lines.length === 0) {
    const first = lines[0] ?? '';
    return {
      defs: '',
      body: `<text class="mono" x="${o.x}" y="${o.y}" font-size="${o.fontSize}" fill="${o.color}">${escapeXml(first)}</text>`,
      css: '',
    };
  }

  const typeSpeed = o.typeSpeed ?? 0.065;
  const eraseSpeed = typeSpeed / 2;
  const hold = o.hold ?? 1.8;
  const gap = 0.35;

  type Frame = { t: number; line: number; chars: number };
  const frames: Frame[] = [];
  let t = 0;
  lines.forEach((line, i) => {
    const n = [...line].length;
    for (let k = 0; k <= n; k++) frames.push({ t: t + k * typeSpeed, line: i, chars: k });
    t += n * typeSpeed + hold;
    for (let k = n - 1; k >= 0; k--)
      frames.push({ t: t + (n - 1 - k) * eraseSpeed, line: i, chars: k });
    t += n * eraseSpeed + gap;
  });
  const total = t;
  frames.push({ t: total, line: 0, chars: 0 });
  // keyTimes must be strictly increasing.
  const keyTimes = frames.map((f, i) => Math.min(1, f.t / total + i * 1e-7));
  const kt = keyTimes.map((k) => k.toFixed(5)).join(';');
  const dur = `${r(total, 2)}s`;

  const defs: string[] = [];
  const texts: string[] = [];
  lines.forEach((line, i) => {
    const values = frames.map((f) => (f.line === i ? r(f.chars * cw, 1) : '0')).join(';');
    defs.push(
      `<clipPath id="${o.id}-c${i}"><rect x="${o.x}" y="${r(top)}" width="0" height="${r(height)}"><animate attributeName="width" calcMode="discrete" dur="${dur}" repeatCount="indefinite" keyTimes="${kt}" values="${values}"/></rect></clipPath>`,
    );
    texts.push(
      `<text class="mono" clip-path="url(#${o.id}-c${i})" x="${o.x}" y="${o.y}" font-size="${o.fontSize}" fill="${o.color}">${escapeXml(line)}</text>`,
    );
  });
  const caretValues = frames.map((f) => r(o.x + f.chars * cw + 2, 1)).join(';');
  const caret = `<rect class="${o.id}-caret" x="${o.x}" y="${r(o.y - o.fontSize * 0.92)}" width="${r(Math.max(2, o.fontSize * 0.12), 1)}" height="${r(caretH)}" rx="1" fill="${o.caretColor}"><animate attributeName="x" calcMode="discrete" dur="${dur}" repeatCount="indefinite" keyTimes="${kt}" values="${caretValues}"/></rect>`;
  return {
    defs: defs.join(''),
    body: texts.join('') + caret,
    css: `.${o.id}-caret{animation:${o.id}-blink 1s steps(1) infinite}@keyframes ${o.id}-blink{50%{opacity:0}}`,
  };
}
