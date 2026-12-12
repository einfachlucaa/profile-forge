import type { RepoData } from '../../github/types.js';
import { svgDocument, cardFrame, uiIcon, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { compactNumber, estimateTextWidth, fitText, wrapText } from '../../util/format.js';
import { ensureContrast, withAlpha } from '../../util/color.js';

export const PROJECT_WIDTH = 590;
export const PROJECT_HEIGHT = 170;

/** Repository card with description, language, stars and forks. */
export function renderProject(ctx: RenderContext, repo: RepoData, showOwner: boolean): string {
  const W = PROJECT_WIDTH;
  const H = PROJECT_HEIGHT;
  const id = 'pj';
  const { theme, animate } = ctx;
  const frame = cardFrame(ctx, W, H, id);
  const title = fitText(showOwner ? repo.nameWithOwner : repo.name, 20, W - 120);
  const desc = wrapText(repo.description || 'No description provided.', 14, W - 56, 2);

  const meta: string[] = [];
  let x = 28;
  if (repo.language) {
    const color = ensureContrast(repo.language.color, theme.surface, 2.2);
    meta.push(
      `<circle cx="${x + 6}" cy="${H - 31}" r="6" fill="${color}"/><text class="sans" x="${x + 18}" y="${H - 26}" font-size="13" fill="${theme.muted}">${escapeXml(repo.language.name)}</text>`,
    );
    x += 18 + estimateTextWidth(repo.language.name, 13) + 22;
  }
  meta.push(
    `${uiIcon('star', x, H - 39, 15, theme.muted)}<text class="sans" x="${x + 21}" y="${H - 26}" font-size="13" fill="${theme.muted}">${compactNumber(repo.stars)}</text>`,
  );
  x += 21 + estimateTextWidth(compactNumber(repo.stars), 13) + 22;
  meta.push(
    `${uiIcon('fork', x, H - 39, 15, theme.muted)}<text class="sans" x="${x + 21}" y="${H - 26}" font-size="13" fill="${theme.muted}">${compactNumber(repo.forks)}</text>`,
  );
  if (repo.isArchived) {
    meta.push(
      `<rect x="${W - 104}" y="${H - 44}" width="76" height="22" rx="11" stroke="${theme.accent2}" stroke-opacity=".6"/><text class="sans" x="${W - 66}" y="${H - 29}" font-size="11" fill="${theme.accent2}" text-anchor="middle">archived</text>`,
    );
  }

  const css = animate
    ? `.${id}-glow{animation:${id}-glow 5s ease-in-out infinite}@keyframes ${id}-glow{0%,100%{opacity:.25}50%{opacity:.6}}`
    : '';

  return svgDocument({
    width: W,
    height: H,
    title: repo.nameWithOwner,
    desc: repo.description || repo.nameWithOwner,
    css,
    defs: `${frame.defs}<radialGradient id="${id}-g" cx="1" cy="0" r="1"><stop offset="0" stop-color="${theme.accent}" stop-opacity=".35"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></radialGradient>`,
    body: [
      `<g clip-path="url(#${frame.clip})">`,
      frame.background,
      `<rect class="${id}-glow" x="${W - 260}" y="-120" width="380" height="280" fill="url(#${id}-g)"/>`,
      `</g>`,
      `<rect x="28" y="26" width="34" height="34" rx="10" fill="${withAlpha(theme.accent, 0.14)}"/>`,
      uiIcon('repo', 36, 34, 18, theme.accent),
      `<text class="sans" x="76" y="50" font-size="20" font-weight="700" fill="${theme.accent}">${escapeXml(title)}</text>`,
      uiIcon('code', W - 46, 34, 18, theme.muted),
      desc
        .map(
          (line, i) =>
            `<text class="sans" x="28" y="${90 + i * 21}" font-size="14" fill="${theme.text}" fill-opacity=".86">${escapeXml(line)}</text>`,
        )
        .join(''),
      meta.join(''),
      frame.border,
    ].join(''),
  });
}
