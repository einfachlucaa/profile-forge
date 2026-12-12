import { svgDocument, type RenderContext } from '../svg.js';
import { outlineText } from '../fonts.js';
import { escapeXml } from '../../util/xml.js';
import { estimateTextWidth } from '../../util/format.js';

/**
 * Small centered group label ("◆── LANGUAGES ──◆") rendered with the display
 * font, used above tech-stack groups.
 */
export function renderGroupLabel(ctx: RenderContext, label: string): string {
  const { theme, animate } = ctx;
  const id = 'gl';
  const text = label.toUpperCase();
  const fontSize = 14;
  const spacing = 3;
  const outlined = outlineText(text, ctx.font, fontSize, spacing);
  const textW = outlined?.width ?? estimateTextWidth(text, fontSize) + spacing * (text.length - 1);
  const line = 64;
  const gap = 14;
  const pad = 8;
  const W = Math.ceil(textW + 2 * (line + gap + pad));
  const H = 30;
  const tx = (W - textW) / 2;
  const baseline = H / 2 + fontSize * 0.36;
  const leftEnd = tx - gap;
  const rightStart = tx + textW + gap;

  const textEl = outlined
    ? `<path transform="translate(${tx.toFixed(2)} ${baseline.toFixed(2)})" d="${outlined.d}" fill="url(#${id}-txt)"/>`
    : `<text class="sans" x="${(W / 2).toFixed(1)}" y="${baseline.toFixed(1)}" font-size="${fontSize}" font-weight="700" letter-spacing="${spacing}" fill="url(#${id}-txt)" text-anchor="middle">${escapeXml(text)}</text>`;

  const diamond = (cx: number) =>
    `<path d="M${cx.toFixed(1)} ${H / 2 - 3.5}l3.5 3.5-3.5 3.5-3.5-3.5z" fill="${theme.accent}"/>`;

  return svgDocument({
    width: W,
    height: H,
    title: label,
    css: animate
      ? `.${id}-l{animation:${id}-grow 1s .1s cubic-bezier(.22,1,.36,1) both}.${id}-l.r{transform-origin:${rightStart}px 0}.${id}-l.l{transform-origin:${leftEnd}px 0}@keyframes ${id}-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}`
      : '',
    defs: `<linearGradient id="${id}-txt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent3}"/><stop offset=".5" stop-color="${theme.text}"/><stop offset="1" stop-color="${theme.accent2}"/></linearGradient><linearGradient id="${id}-lf" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${theme.accent}"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></linearGradient><linearGradient id="${id}-rf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent2}"/><stop offset="1" stop-color="${theme.accent2}" stop-opacity="0"/></linearGradient>`,
    body: [
      `<rect class="${id}-l l" x="${(leftEnd - line).toFixed(1)}" y="${H / 2 - 0.75}" width="${line}" height="1.5" rx=".75" fill="url(#${id}-lf)"/>`,
      `<rect class="${id}-l r" x="${rightStart.toFixed(1)}" y="${H / 2 - 0.75}" width="${line}" height="1.5" rx=".75" fill="url(#${id}-rf)"/>`,
      diamond(leftEnd - 2),
      diamond(rightStart + 2),
      textEl,
    ].join(''),
  });
}
