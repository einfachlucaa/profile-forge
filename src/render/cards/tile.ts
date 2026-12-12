import type { BrandIcon } from '../icons.js';
import { svgDocument, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { ensureContrast, withAlpha } from '../../util/color.js';
import { estimateTextWidth, fitText } from '../../util/format.js';

export function tileSize(size: number, labels: boolean): { width: number; height: number } {
  return labels ? { width: size + 44, height: size + 26 } : { width: size, height: size };
}

function brandGlyph(icon: BrandIcon, x: number, y: number, size: number, color: string): string {
  if (icon.image) {
    // Nested image keeps the logo's own ids/styles isolated from the card.
    // Full-color logos have no padding of their own, so draw them slightly larger.
    const s = size * 1.1;
    const o = (s - size) / 2;
    return `<image href="${icon.image}" x="${(x - o).toFixed(1)}" y="${(y - o).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  if (icon.path) {
    return `<path transform="translate(${x} ${y}) scale(${(size / 24).toFixed(4)})" d="${icon.path}" fill="${color}"/>`;
  }
  const text = icon.monogram ?? '?';
  const fs = text.length >= 3 ? size * 0.42 : size * 0.56;
  return `<text class="sans" x="${x + size / 2}" y="${y + size / 2 + fs * 0.36}" font-size="${fs.toFixed(1)}" font-weight="800" fill="${color}" text-anchor="middle">${escapeXml(text)}</text>`;
}

/** Square logo tile (optionally labelled) used for the tech stack. */
export function renderTile(
  ctx: RenderContext,
  icon: BrandIcon,
  label: string,
  options: { size: number; labels: boolean; index: number },
): string {
  const { theme, animate } = ctx;
  const { width: W, height: H } = tileSize(options.size, options.labels);
  const id = 'tl';
  const iconSize = Math.round(options.size * 0.5);
  const color = ensureContrast(icon.color, theme.surface, 3.2);
  const radius = Math.min(ctx.radius, Math.round(options.size * 0.28));
  const iconY = options.labels ? (options.size - iconSize) / 2 + 4 : (H - iconSize) / 2;
  const css = animate
    ? `.${id}-in{animation:${id}-in .7s ${(options.index * 0.06).toFixed(2)}s cubic-bezier(.22,1,.36,1) both}@keyframes ${id}-in{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}.${id}-in{transform-origin:${W / 2}px ${H / 2}px}`
    : '';
  return svgDocument({
    width: W,
    height: H,
    title: label,
    css,
    defs: `<linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.surface}"/><stop offset="1" stop-color="${theme.bg}"/></linearGradient><radialGradient id="${id}-glow" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`,
    body: [
      `<g class="${id}-in">`,
      `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="url(#${id}-bg)" stroke="${withAlpha(color, 0.45)}"/>`,
      `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="url(#${id}-glow)"/>`,
      brandGlyph(icon, (W - iconSize) / 2, iconY, iconSize, color),
      options.labels
        ? `<text class="sans" x="${W / 2}" y="${H - 11}" font-size="11" font-weight="600" fill="${theme.text}" fill-opacity=".85" text-anchor="middle">${escapeXml(fitText(label, 11, W - 10))}</text>`
        : '',
      `</g>`,
    ].join(''),
  });
}

/** Horizontal pill (logo + label) used for compact stacks and social links. */
export function renderPill(
  ctx: RenderContext,
  icon: BrandIcon,
  label: string,
  options: { height?: number; filled?: boolean } = {},
): string {
  const { theme } = ctx;
  const H = options.height ?? 36;
  const fs = Math.round(H * 0.38);
  const iconSize = Math.round(H * 0.5);
  const W = Math.round(estimateTextWidth(label, fs) + iconSize + H * 0.95);
  const color = ensureContrast(icon.color, theme.surface, 3.2);
  const fill = options.filled ? withAlpha(color, 0.16) : theme.surface;
  return svgDocument({
    width: W,
    height: H,
    title: label,
    body: [
      `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${(H - 1) / 2}" fill="${theme.surface}"/>`,
      `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${(H - 1) / 2}" fill="${fill}" stroke="${withAlpha(color, 0.5)}"/>`,
      brandGlyph(icon, Math.round(H * 0.36), (H - iconSize) / 2, iconSize, color),
      `<text class="sans" x="${Math.round(H * 0.36 + iconSize + H * 0.24)}" y="${(H / 2 + fs * 0.36).toFixed(1)}" font-size="${fs}" font-weight="600" fill="${theme.text}">${escapeXml(label)}</text>`,
    ].join(''),
  });
}
