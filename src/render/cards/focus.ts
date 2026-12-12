import { svgDocument, cardFrame, entranceCss, delay, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { wrapText } from '../../util/format.js';
import { withAlpha } from '../../util/color.js';

export const FOCUS_WIDTH = 1200;

export interface FocusItem {
  label: string;
  value: string;
}

/** "Status board" card listing what you are working on / learning. */
export function renderFocus(ctx: RenderContext, items: FocusItem[]): string {
  const W = FOCUS_WIDTH;
  const id = 'fc';
  const { theme, animate } = ctx;
  const colW = (W - 56 - 24) / 2;
  const prepared = items.map((item) => ({
    ...item,
    lines: wrapText(item.value, 17, colW - 70, 2),
  }));
  const rows = Math.ceil(prepared.length / 2);
  const rowH = 92;
  const H = 28 + rows * rowH + 12;
  const frame = cardFrame(ctx, W, H, id);
  const accents = [theme.accent, theme.accent2, theme.accent3];

  const cells = prepared
    .map((item, i) => {
      const x = 28 + (i % 2) * (colW + 24);
      const y = 28 + Math.floor(i / 2) * rowH;
      const color = accents[i % accents.length] ?? theme.accent;
      return `<g transform="translate(${x} ${y})"><g class="${id}-in"${delay(animate, 0.1 + i * 0.08)}><rect width="${colW}" height="${rowH - 14}" rx="14" fill="${withAlpha(theme.bg, 0.45)}" stroke="${withAlpha(color, 0.3)}"/><rect x="0" y="14" width="4" height="${rowH - 42}" rx="2" fill="${color}"/><circle class="${animate ? `${id}-dot` : ''}" style="animation-delay:${(i * 0.4).toFixed(1)}s" cx="${colW - 22}" cy="22" r="5" fill="${color}"/><text class="mono" x="24" y="28" font-size="12" font-weight="700" letter-spacing="1.5" fill="${color}">${escapeXml(item.label.toUpperCase())}</text>${item.lines
        .map(
          (line, l) =>
            `<text class="sans" x="24" y="${52 + l * 21}" font-size="17" font-weight="600" fill="${theme.text}">${escapeXml(line)}</text>`,
        )
        .join('')}</g></g>`;
    })
    .join('');

  return svgDocument({
    width: W,
    height: H,
    title: 'Current focus',
    desc: items.map((i) => `${i.label}: ${i.value}`).join(', '),
    css: [
      entranceCss(id, animate),
      animate
        ? `.${id}-dot{animation:${id}-pulse 2.2s ease-in-out infinite}@keyframes ${id}-pulse{0%,100%{opacity:1}50%{opacity:.25}}`
        : '',
    ].join(''),
    defs: frame.defs,
    body: frame.background + cells + frame.border,
  });
}
