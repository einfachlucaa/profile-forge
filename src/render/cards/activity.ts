import type { ProfileData } from '../../github/types.js';
import { svgDocument, cardFrame, uiIcon, entranceCss, delay, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { compactNumber } from '../../util/format.js';
import { withAlpha } from '../../util/color.js';
import { r } from '../../util/random.js';

export const ACTIVITY_WIDTH = 1200;
export const ACTIVITY_HEIGHT = 260;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Weekly contribution totals for the last 52 weeks (oldest first). */
export function weeklyTotals(data: ProfileData): { start: string; total: number }[] {
  const days = [...data.calendar].sort((a, b) => a.date.localeCompare(b.date)).slice(-364);
  const weeks: { start: string; total: number }[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const chunk = days.slice(i, i + 7);
    weeks.push({ start: chunk[0]?.date ?? '', total: chunk.reduce((s, d) => s + d.count, 0) });
  }
  return weeks;
}

/** Smooth area chart of weekly contributions with a line-draw animation. */
export function renderActivity(ctx: RenderContext, data: ProfileData, title: string): string {
  const W = ACTIVITY_WIDTH;
  const H = ACTIVITY_HEIGHT;
  const id = 'ac';
  const { theme, animate } = ctx;
  const frame = cardFrame(ctx, W, H, id);
  const weeks = weeklyTotals(data);
  const chartX = 300;
  const chartW = W - chartX - 32;
  const chartTop = 56;
  const chartBottom = H - 46;
  const chartH = chartBottom - chartTop;
  const max = Math.max(1, ...weeks.map((w) => w.total));
  const step = weeks.length > 1 ? chartW / (weeks.length - 1) : chartW;
  const pts = weeks.map((w, i) => ({
    x: chartX + i * step,
    y: chartBottom - (w.total / max) * chartH,
  }));

  // Catmull-Rom → cubic Bézier for a smooth line.
  let line = '';
  pts.forEach((p, i) => {
    if (i === 0) {
      line = `M${r(p.x)} ${r(p.y)}`;
      return;
    }
    const p0 = pts[i - 2] ?? pts[i - 1] ?? p;
    const p1 = pts[i - 1] ?? p;
    const p3 = pts[i + 1] ?? p;
    const c1x = p1.x + (p.x - p0.x) / 6;
    const c1y = Math.min(chartBottom, p1.y + (p.y - p0.y) / 6);
    const c2x = p.x - (p3.x - p1.x) / 6;
    const c2y = Math.min(chartBottom, p.y - (p3.y - p1.y) / 6);
    line += ` C${r(c1x)} ${r(c1y)} ${r(c2x)} ${r(c2y)} ${r(p.x)} ${r(p.y)}`;
  });
  const area = pts.length
    ? `${line} L${r(pts[pts.length - 1]!.x)} ${chartBottom} L${chartX} ${chartBottom} Z`
    : '';

  const grid = [0.25, 0.5, 0.75, 1]
    .map((f) => {
      const y = chartBottom - f * chartH;
      return `<line x1="${chartX}" y1="${r(y)}" x2="${chartX + chartW}" y2="${r(y)}" stroke="${withAlpha(theme.text, 0.06)}" stroke-dasharray="3 5"/>`;
    })
    .join('');

  const monthLabels: string[] = [];
  let lastMonth = -1;
  weeks.forEach((w, i) => {
    const month = new Date(`${w.start}T00:00:00Z`).getUTCMonth();
    if (month !== lastMonth && i > 0 && i < weeks.length - 1) {
      monthLabels.push(
        `<text class="sans" x="${r(chartX + i * step)}" y="${H - 22}" font-size="11" fill="${theme.muted}" text-anchor="middle">${MONTHS[month]}</text>`,
      );
    }
    lastMonth = month;
  });

  const best = data.calendar.reduce((b, d) => (d.count > b.count ? d : b), { date: '', count: 0 });
  const summary = [
    {
      icon: 'calendar' as const,
      value: compactNumber(data.contributions),
      label: 'contributions in the last year',
    },
    { icon: 'flame' as const, value: `${data.streak.longest}`, label: 'longest streak (days)' },
    { icon: 'trophy' as const, value: `${best.count}`, label: 'best single day' },
  ]
    .map(
      (s, i) =>
        `<g transform="translate(28 ${74 + i * 56})"><g class="${id}-in"${delay(animate, 0.2 + i * 0.1)}>${uiIcon(s.icon, 0, 4, 20, theme.accent)}<text class="sans" x="32" y="20" font-size="24" font-weight="800" fill="${theme.text}">${escapeXml(s.value)}</text><text class="sans" x="32" y="38" font-size="12" fill="${theme.muted}">${escapeXml(s.label)}</text></g></g>`,
    )
    .join('');

  const css = [
    entranceCss(id, animate),
    animate
      ? `.${id}-line{stroke-dasharray:4000;animation:${id}-draw 2.6s .3s cubic-bezier(.45,0,.2,1) both}@keyframes ${id}-draw{from{stroke-dashoffset:4000}to{stroke-dashoffset:0}}.${id}-area{animation:${id}-fade 1.2s 1.6s ease both}@keyframes ${id}-fade{from{opacity:0}to{opacity:1}}`
      : '',
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: `${data.login}'s contribution activity`,
    desc: `${data.contributions} contributions in the last year, longest streak ${data.streak.longest} days`,
    css,
    defs: `${frame.defs}<linearGradient id="${id}-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${theme.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/></linearGradient><linearGradient id="${id}-stroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent3}"/><stop offset=".5" stop-color="${theme.accent}"/><stop offset="1" stop-color="${theme.accent2}"/></linearGradient>`,
    body: [
      frame.background,
      `<text class="sans" x="28" y="44" font-size="19" font-weight="700" fill="${theme.text}">${escapeXml(title)}</text>`,
      `<line x1="${chartX - 24}" y1="64" x2="${chartX - 24}" y2="${H - 28}" stroke="${withAlpha(theme.text, 0.08)}"/>`,
      summary,
      grid,
      `<path class="${id}-area" d="${area}" fill="url(#${id}-area)"/>`,
      `<path class="${id}-line" d="${line}" stroke="url(#${id}-stroke)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      monthLabels.join(''),
      frame.border,
    ].join(''),
  });
}
