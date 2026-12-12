import type { LanguageShare } from '../../github/types.js';
import { svgDocument, cardFrame, entranceCss, delay, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { ensureContrast, withAlpha } from '../../util/color.js';
import { fitText } from '../../util/format.js';

export const LANGUAGES_WIDTH = 590;
export const LANGUAGES_HEIGHT = 270;

/** Top languages card: animated segmented bar plus a two-column legend. */
export function renderLanguages(
  ctx: RenderContext,
  languages: LanguageShare[],
  title: string,
): string {
  const W = LANGUAGES_WIDTH;
  const H = LANGUAGES_HEIGHT;
  const id = 'lg';
  const { theme, animate } = ctx;
  const frame = cardFrame(ctx, W, H, id);
  const barX = 28;
  const barW = W - 56;
  const barY = 74;

  let offset = 0;
  const segments = languages
    .map((l) => {
      const w = (l.percent / 100) * barW;
      const seg = `<rect x="${(barX + offset).toFixed(1)}" y="${barY}" width="${Math.max(0, w - 2).toFixed(1)}" height="14" fill="${ensureContrast(l.color, theme.surface, 2.2)}"/>`;
      offset += w;
      return seg;
    })
    .join('');

  const legend = languages
    .map((l, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 28 + col * 272;
      const y = 126 + row * 42;
      const color = ensureContrast(l.color, theme.surface, 2.2);
      return `<g transform="translate(${x} ${y})"><g class="${id}-in"${delay(animate, 0.5 + i * 0.07)}><circle cx="7" cy="-5" r="6" fill="${color}"/><text class="sans" x="22" y="0" font-size="15" font-weight="600" fill="${theme.text}">${escapeXml(fitText(l.name, 15, 150))}</text><text class="mono" x="240" y="0" font-size="13" fill="${theme.muted}" text-anchor="end">${l.percent.toFixed(1)}%</text><rect x="22" y="9" width="218" height="3" rx="1.5" fill="${withAlpha(theme.text, 0.07)}"/><rect x="22" y="9" width="${((218 * l.percent) / 100).toFixed(1)}" height="3" rx="1.5" fill="${color}" opacity=".85"/></g></g>`;
    })
    .join('');

  const empty = languages.length
    ? ''
    : `<text class="sans" x="${W / 2}" y="${H / 2 + 20}" font-size="14" fill="${theme.muted}" text-anchor="middle">No language data yet</text>`;

  const css = entranceCss(id, animate);
  const grow = animate
    ? `<animate attributeName="width" from="0" to="${barW}" dur="1.3s" begin="0.2s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".22 1 .36 1"/>`
    : '';

  return svgDocument({
    width: W,
    height: H,
    title: 'Most used languages',
    desc: languages.map((l) => `${l.name} ${l.percent}%`).join(', '),
    css,
    defs: `${frame.defs}<clipPath id="${id}-bar"><rect x="${barX}" y="${barY}" width="${animate ? 0 : barW}" height="14" rx="7">${grow}</rect></clipPath>`,
    body: [
      frame.background,
      `<text class="sans" x="28" y="44" font-size="19" font-weight="700" fill="${theme.text}">${escapeXml(title)}</text>`,
      `<rect x="${barX}" y="${barY}" width="${barW}" height="14" rx="7" fill="${withAlpha(theme.text, 0.06)}"/>`,
      `<g clip-path="url(#${id}-bar)">${segments}</g>`,
      legend,
      empty,
      frame.border,
    ].join(''),
  });
}
