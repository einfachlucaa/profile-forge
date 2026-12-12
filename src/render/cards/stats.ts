import type { ProfileData } from '../../github/types.js';
import type { StatName } from '../../config/schema.js';
import { svgDocument, cardFrame, uiIcon, entranceCss, delay, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { compactNumber } from '../../util/format.js';
import { withAlpha } from '../../util/color.js';
import type { UiIconName } from '../icons.js';

export const STATS_WIDTH = 590;
export const STATS_HEIGHT = 270;

export const STAT_META: Record<
  StatName,
  { icon: UiIconName; label: string; value: (d: ProfileData) => number }
> = {
  stars: { icon: 'star', label: 'Total stars', value: (d) => d.totalStars },
  commits: { icon: 'commit', label: 'Commits (this year)', value: (d) => d.commits },
  prs: { icon: 'pr', label: 'Pull requests', value: (d) => d.prs },
  issues: { icon: 'issue', label: 'Issues', value: (d) => d.issues },
  reviews: { icon: 'review', label: 'Reviews (this year)', value: (d) => d.reviews },
  repos: { icon: 'repo', label: 'Public repositories', value: (d) => d.publicRepos },
  followers: { icon: 'users', label: 'Followers', value: (d) => d.followers },
  contributions: { icon: 'calendar', label: 'Contributions (year)', value: (d) => d.contributions },
  contributedTo: { icon: 'fork', label: 'Contributed to', value: (d) => d.contributedTo },
  streak: { icon: 'flame', label: 'Longest streak (days)', value: (d) => d.streak.longest },
};

/** Stats card: metrics grid on the left, current-streak ring on the right. */
export function renderStats(
  ctx: RenderContext,
  data: ProfileData,
  show: StatName[],
  title: string,
): string {
  const W = STATS_WIDTH;
  const H = STATS_HEIGHT;
  const id = 'st';
  const { theme, animate } = ctx;
  const frame = cardFrame(ctx, W, H, id);
  const items = show.slice(0, 6);

  const rows = items
    .map((name, i) => {
      const meta = STAT_META[name];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 28 + col * 190;
      const y = 78 + row * 60;
      return `<g transform="translate(${x} ${y})"><g class="${id}-in"${delay(animate, 0.15 + i * 0.08)}><rect width="34" height="34" rx="10" fill="${withAlpha(theme.accent, 0.12)}"/>${uiIcon(meta.icon, 8, 8, 18, theme.accent)}<text class="sans" x="46" y="16" font-size="20" font-weight="700" fill="${theme.text}">${escapeXml(compactNumber(meta.value(data)))}</text><text class="sans" x="46" y="33" font-size="12" fill="${theme.muted}">${escapeXml(meta.label)}</text></g></g>`;
    })
    .join('');

  // Current streak ring.
  const cx = 488;
  const cy = 150;
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const goal = Math.max(7, Math.ceil(Math.max(data.streak.longest, 1) / 7) * 7);
  const progress = Math.min(1, data.streak.current / goal);
  const dash = (circumference * progress).toFixed(1);
  const ring = `<g><circle cx="${cx}" cy="${cy}" r="${radius}" stroke="${withAlpha(theme.text, 0.08)}" stroke-width="10"/><circle class="${id}-ring" cx="${cx}" cy="${cy}" r="${radius}" stroke="url(#${id}-ring)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${dash} ${circumference.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>${uiIcon('flame', cx - 10, cy - 44, 20, theme.accent2)}<text class="sans" x="${cx}" y="${cy + 12}" font-size="34" font-weight="800" fill="${theme.text}" text-anchor="middle">${data.streak.current}</text><text class="sans" x="${cx}" y="${cy + 32}" font-size="12" fill="${theme.muted}" text-anchor="middle">day streak</text></g><text class="sans" x="${cx}" y="${H - 22}" font-size="12" fill="${theme.muted}" text-anchor="middle">Best: ${data.streak.longest} days</text>`;

  const css = [
    entranceCss(id, animate),
    animate
      ? `.${id}-ring{animation:${id}-ring 1.6s .4s cubic-bezier(.22,1,.36,1) both}@keyframes ${id}-ring{from{stroke-dashoffset:${dash}}to{stroke-dashoffset:0}}`
      : '',
  ].join('');

  const body = [
    frame.background,
    `<text class="sans" x="28" y="44" font-size="19" font-weight="700" fill="${theme.text}">${escapeXml(title)}</text>`,
    `<text class="sans" x="${W - 28}" y="44" font-size="12" fill="${theme.muted}" text-anchor="end">since ${data.createdYear}</text>`,
    `<line x1="410" y1="64" x2="410" y2="${H - 28}" stroke="${withAlpha(theme.text, 0.08)}"/>`,
    rows,
    ring,
    frame.border,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: `${data.login}'s GitHub stats`,
    desc: items.map((n) => `${STAT_META[n].label}: ${STAT_META[n].value(data)}`).join(', '),
    css,
    defs: `${frame.defs}<linearGradient id="${id}-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.accent}"/><stop offset="1" stop-color="${theme.accent2}"/></linearGradient>`,
    body,
  });
}
