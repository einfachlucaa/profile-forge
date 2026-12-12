import type { ProfileData } from '../../github/types.js';
import type { ProfileConfig, StatName } from '../../config/schema.js';
import { STAT_META } from './stats.js';
import { renderScene } from '../scenes/index.js';
import { svgDocument, uiIcon, entranceCss, delay, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { compactNumber, estimateTextWidth, fitText, wrapText } from '../../util/format.js';
import { mix, withAlpha } from '../../util/color.js';
import type { UiIconName } from '../icons.js';
import { typingText } from './typing.js';
import { outlineText } from '../fonts.js';

export const HERO_WIDTH = 1200;
export const HERO_HEIGHT = 380;

interface HeroStat {
  icon: UiIconName;
  value: string;
  label: string;
}

const DEFAULT_HERO_STATS: StatName[] = ['stars', 'commits', 'prs', 'contributions'];

function heroStats(data: ProfileData, names: StatName[]): HeroStat[] {
  return names.map((name) => {
    const meta = STAT_META[name];
    return { icon: meta.icon, value: compactNumber(meta.value(data)), label: meta.label };
  });
}

/** The animated banner at the top of the profile. */
export function renderHero(ctx: RenderContext, config: ProfileConfig, data: ProfileData): string {
  const W = HERO_WIDTH;
  const H = HERO_HEIGHT;
  const id = 'hero';
  const { theme, animate, radius } = ctx;
  const p = config.profile;
  const scene = renderScene(theme.scene, {
    width: W,
    height: H,
    theme,
    seed: ctx.seed,
    animate,
    id: 'sc',
  });

  const hasAvatar = p.avatar && Boolean(data.avatarDataUri);
  const textX = hasAvatar ? 290 : 72;
  const showStats = p.stats !== false;
  const statNames = Array.isArray(p.stats) ? p.stats : DEFAULT_HERO_STATS;
  const textMaxW = (showStats ? 800 : W - 80) - textX;
  const name = p.name || data.name || data.login;

  let nameSize = 64;
  const nameWidth = (size: number) =>
    outlineText(name, ctx.font, size, -0.5)?.width ?? estimateTextWidth(name, size) * 1.04;
  while (nameSize > 30 && nameWidth(nameSize) > textMaxW) nameSize -= 2;
  const nameOutline = outlineText(name, ctx.font, nameSize, -0.5);
  const nameBaseline = 112 + nameSize * 0.95;

  const tagline = p.tagline || data.bio;
  const taglineLines = tagline ? wrapText(tagline, 17, textMaxW, 2) : [];
  const roles = p.roles.length ? p.roles : p.title ? [] : ['Developer'];

  const typing = typingText({
    id: 'ty',
    lines: roles,
    x: textX,
    y: 258,
    fontSize: 20,
    color: theme.accent3,
    caretColor: theme.accent,
    animate,
  });

  // Name gradient with a slow shimmer (SMIL so it survives GitHub's proxy).
  const shimmer = animate
    ? `<animateTransform attributeName="gradientTransform" type="translate" values="-500 0;500 0;-500 0" dur="9s" repeatCount="indefinite"/>`
    : '';
  const defs = [
    scene.defs,
    `<clipPath id="${id}-clip"><rect width="${W}" height="${H}" rx="${radius}"/></clipPath>`,
    `<linearGradient id="${id}-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.bg}" stop-opacity=".88"/><stop offset=".55" stop-color="${theme.bg}" stop-opacity=".5"/><stop offset="1" stop-color="${theme.bg}" stop-opacity=".12"/></linearGradient>`,
    `<linearGradient id="${id}-name" gradientUnits="userSpaceOnUse" x1="${nameOutline ? 0 : textX}" y1="0" x2="${(nameOutline ? 0 : textX) + Math.max(240, nameWidth(nameSize) * 1.25)}" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="${mix(theme.text, '#ffffff', 0.3)}"/><stop offset=".45" stop-color="${theme.accent}"/><stop offset="1" stop-color="${theme.accent2}"/>${shimmer}</linearGradient>`,
    `<linearGradient id="${id}-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.accent}"/><stop offset=".5" stop-color="${theme.accent2}"/><stop offset="1" stop-color="${theme.accent3}"/></linearGradient>`,
    `<linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.accent}" stop-opacity=".7"/><stop offset=".5" stop-color="${theme.border}" stop-opacity=".6"/><stop offset="1" stop-color="${theme.accent2}" stop-opacity=".6"/></linearGradient>`,
    hasAvatar ? `<clipPath id="${id}-av"><circle cx="160" cy="190" r="86"/></clipPath>` : '',
    typing.defs,
  ].join('');

  const avatar = hasAvatar
    ? `<g class="${id}-in"${delay(animate, 0.05)}><circle cx="160" cy="190" r="100" fill="${withAlpha(theme.accent, 0.12)}"/><circle class="${animate ? `${id}-spin` : ''}" cx="160" cy="190" r="96" stroke="url(#${id}-ring)" stroke-width="3" stroke-dasharray="120 22 40 22" stroke-linecap="round"/><image href="${data.avatarDataUri}" x="74" y="104" width="172" height="172" clip-path="url(#${id}-av)" preserveAspectRatio="xMidYMid slice"/><circle cx="160" cy="190" r="86" stroke="${withAlpha(theme.text, 0.25)}" stroke-width="1.5"/></g>`
    : '';

  const greeting = `<text class="mono ${id}-in"${delay(animate, 0.1)} x="${textX}" y="112" font-size="17" fill="${theme.accent}" letter-spacing=".5">${escapeXml(p.greeting)}</text>`;
  const nameEl = nameOutline
    ? `<g class="${id}-in"${delay(animate, 0.2)}><g transform="translate(${textX - 2} ${nameBaseline.toFixed(1)})"><path d="${nameOutline.d}" fill="url(#${id}-name)"/></g></g>`
    : `<text class="sans ${id}-in"${delay(animate, 0.2)} x="${textX - 2}" y="${nameBaseline.toFixed(1)}" font-size="${nameSize}" font-weight="800" fill="url(#${id}-name)" letter-spacing="-1">${escapeXml(name)}</text>`;
  const titleEl = p.title
    ? `<text class="sans ${id}-in"${delay(animate, 0.3)} x="${textX}" y="222" font-size="23" font-weight="600" fill="${theme.text}">${escapeXml(fitText(p.title, 23, textMaxW))}</text>`
    : '';
  const typingEl = roles.length
    ? `<g class="${id}-in"${delay(animate, 0.4)}><text class="mono" x="${textX}" y="258" font-size="20" fill="${theme.muted}">&gt;</text><g transform="translate(18 0)">${typing.body}</g></g>`
    : '';
  const taglineEl = taglineLines
    .map(
      (line, i) =>
        `<text class="sans ${id}-in"${delay(animate, 0.5 + i * 0.05)} x="${textX}" y="${296 + i * 24}" font-size="17" fill="${theme.muted}">${escapeXml(line)}</text>`,
    )
    .join('');

  // Chips: @login and location.
  const chips: string[] = [];
  let chipX = textX;
  const chipY = taglineLines.length > 1 ? 336 : 322;
  const chip = (icon: UiIconName, label: string, i: number) => {
    const w = estimateTextWidth(label, 13) + 40;
    chips.push(
      `<g transform="translate(${chipX} ${chipY})"><g class="${id}-in"${delay(animate, 0.65 + i * 0.07)}><rect width="${w}" height="28" rx="14" fill="${withAlpha(theme.surface, 0.75)}" stroke="${withAlpha(theme.accent, 0.4)}"/>${uiIcon(icon, 11, 7, 14, theme.accent)}<text class="sans" x="31" y="18.5" font-size="13" fill="${theme.text}">${escapeXml(label)}</text></g></g>`,
    );
    chipX += w + 10;
  };
  chip('code', `@${data.login}`, 0);
  const location = p.location || data.location;
  if (location) chip('pin', location, 1);

  // Stats panel on the right.
  const stats = heroStats(data, statNames);
  const panelX = 850;
  const panelY = 52;
  const panelW = 300;
  const rowH = 66;
  const panelH = stats.length * rowH + 16;
  const rows = stats
    .map((s, i) => {
      const y = panelY + 12 + i * rowH;
      return `<g class="${id}-in"${delay(animate, 0.35 + i * 0.1)}><circle cx="${panelX + 40}" cy="${y + 31}" r="21" fill="${withAlpha(theme.accent, 0.14)}" stroke="${withAlpha(theme.accent, 0.35)}"/>${uiIcon(s.icon, panelX + 30, y + 21, 20, theme.accent)}<text class="sans" x="${panelX + 76}" y="${y + 30}" font-size="26" font-weight="700" fill="${theme.text}">${escapeXml(s.value)}</text><text class="sans" x="${panelX + 76}" y="${y + 50}" font-size="13" fill="${theme.muted}">${escapeXml(s.label)}</text></g>`;
    })
    .join('');
  const panel = !showStats
    ? ''
    : `<g><rect class="${id}-in"${delay(animate, 0.3)} x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="${Math.min(radius, 20)}" fill="${withAlpha(theme.bg, 0.55)}" stroke="${withAlpha(theme.text, 0.12)}"/>${rows}</g>`;

  const css = [
    scene.css,
    typing.css,
    entranceCss(id, animate),
    animate
      ? `.${id}-spin{transform-origin:160px 190px;animation:${id}-spin 14s linear infinite}@keyframes ${id}-spin{to{transform:rotate(360deg)}}`
      : '',
  ].join('');

  const body = [
    `<g clip-path="url(#${id}-clip)">`,
    scene.body,
    `<rect width="${W}" height="${H}" fill="url(#${id}-shade)"/>`,
    avatar,
    greeting,
    nameEl,
    titleEl,
    typingEl,
    taglineEl,
    chips.join(''),
    panel,
    `</g>`,
    `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${radius}" stroke="url(#${id}-edge)" stroke-width="1.5"/>`,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: `${name} - GitHub profile banner`,
    desc: [p.title, tagline].filter(Boolean).join(' - ') || `${name} on GitHub`,
    css,
    defs,
    body,
  });
}
