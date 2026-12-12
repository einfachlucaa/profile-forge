import { svgDocument, cardFrame, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { estimateTextWidth } from '../../util/format.js';
import { withAlpha } from '../../util/color.js';
import { outlineText } from '../fonts.js';

export const HEADING_WIDTH = 1200;
export const HEADING_HEIGHT = 64;

/**
 * Section heading bar: an index number, the title with a reveal animation and
 * an animated underline. Rendered on its own surface so it stays readable in
 * both GitHub light and dark mode.
 */
export function renderHeading(ctx: RenderContext, title: string, index: number): string {
  const W = HEADING_WIDTH;
  const H = HEADING_HEIGHT;
  const id = 'hd';
  const { theme, animate } = ctx;
  const frame = cardFrame({ ...ctx, radius: Math.min(ctx.radius, 16) }, W, H, id);
  const num = String(index).padStart(2, '0');
  const titleX = 96;
  const outlined = outlineText(title, ctx.font, 25, 0.3);
  const titleW = (outlined?.width ?? estimateTextWidth(title, 26) * 1.05) + 8;
  const lineStart = titleX + titleW + 24;
  const lineEnd = W - 40;

  const reveal = animate
    ? `<clipPath id="${id}-rev"><rect x="${titleX - 4}" y="8" width="0" height="${H - 16}"><animate attributeName="width" from="0" to="${titleW + 12}" dur="0.9s" begin="0.15s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1"/></rect></clipPath>`
    : '';
  const lineLen = Math.max(0, lineEnd - lineStart);

  const defs = `${frame.defs}${reveal}<linearGradient id="${id}-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent}"/><stop offset=".6" stop-color="${theme.accent2}" stop-opacity=".6"/><stop offset="1" stop-color="${theme.accent2}" stop-opacity="0"/></linearGradient><linearGradient id="${id}-txt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.text}"/><stop offset="1" stop-color="${theme.accent}"/></linearGradient>`;

  const css = animate
    ? `.${id}-line{stroke-dasharray:${lineLen.toFixed(0)};animation:${id}-draw 1.4s .5s cubic-bezier(.22,1,.36,1) both}@keyframes ${id}-draw{from{stroke-dashoffset:${lineLen.toFixed(0)}}to{stroke-dashoffset:0}}.${id}-dot{animation:${id}-pulse 2.4s ease-in-out infinite}@keyframes ${id}-pulse{0%,100%{opacity:1}50%{opacity:.35}}`
    : '';

  const body = [
    frame.background,
    `<rect x="18" y="14" width="56" height="36" rx="10" fill="${withAlpha(theme.accent, 0.14)}" stroke="${withAlpha(theme.accent, 0.45)}"/>`,
    `<text class="mono" x="46" y="38" font-size="17" font-weight="700" fill="${theme.accent}" text-anchor="middle">${num}</text>`,
    outlined
      ? `<g${animate ? ` clip-path="url(#${id}-rev)"` : ''}><g transform="translate(${titleX} ${H / 2 + 9})"><path d="${outlined.d}" fill="url(#${id}-txt)"/></g></g>`
      : `<text class="sans" x="${titleX}" y="${H / 2 + 9}" font-size="26" font-weight="800" fill="url(#${id}-txt)"${animate ? ` clip-path="url(#${id}-rev)"` : ''}>${escapeXml(title)}</text>`,
    lineLen > 40
      ? `<line class="${id}-line" x1="${lineStart}" y1="${H / 2}" x2="${lineEnd}" y2="${H / 2}" stroke="url(#${id}-line)" stroke-width="2" stroke-linecap="round"/><circle class="${id}-dot" cx="${lineEnd + 12}" cy="${H / 2}" r="4" fill="${theme.accent2}"/>`
      : '',
    frame.border,
  ].join('');

  return svgDocument({ width: W, height: H, title, css, defs, body });
}
