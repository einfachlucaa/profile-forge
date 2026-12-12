import type { Theme } from './themes.js';
import { escapeXml } from '../util/xml.js';
import { UI_ICONS, type UiIconName } from './icons.js';
import type { FontName } from './fonts.js';

export const FONT_SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Ubuntu,'Helvetica Neue',Helvetica,Arial,sans-serif";
export const FONT_MONO =
  "ui-monospace,SFMono-Regular,'JetBrains Mono','Cascadia Code',Menlo,Consolas,monospace";

export interface RenderContext {
  theme: Theme;
  /** Display font for headlines (outlined to paths). */
  font: FontName;
  animate: boolean;
  radius: number;
  seed: string;
}

export interface SvgDocument {
  width: number;
  height: number;
  title: string;
  desc?: string;
  css?: string;
  defs?: string;
  body: string;
}

/**
 * Wraps content into a standalone, accessible SVG document.
 * Includes base typography classes and honours `prefers-reduced-motion`.
 */
export function svgDocument(doc: SvgDocument): string {
  const css = [
    `.sans{font-family:${FONT_SANS}}`,
    `.mono{font-family:${FONT_MONO}}`,
    doc.css ?? '',
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}',
  ].join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${doc.width}" height="${doc.height}" viewBox="0 0 ${doc.width} ${doc.height}" fill="none" role="img" aria-labelledby="t d">`,
    `<title id="t">${escapeXml(doc.title)}</title>`,
    `<desc id="d">${escapeXml(doc.desc ?? doc.title)}</desc>`,
    `<style>${css}</style>`,
    doc.defs ? `<defs>${doc.defs}</defs>` : '',
    doc.body,
    '</svg>',
    '',
  ].join('');
}

/** Rounded card background + border with an optional subtle top highlight. */
export function cardFrame(
  ctx: RenderContext,
  width: number,
  height: number,
  id: string,
): { defs: string; background: string; border: string; clip: string } {
  const { theme, radius } = ctx;
  return {
    clip: `${id}-clip`,
    defs: `<clipPath id="${id}-clip"><rect width="${width}" height="${height}" rx="${radius}"/></clipPath><linearGradient id="${id}-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.surface}"/><stop offset="1" stop-color="${theme.bg}"/></linearGradient><linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.accent}" stop-opacity=".55"/><stop offset=".5" stop-color="${theme.border}"/><stop offset="1" stop-color="${theme.accent2}" stop-opacity=".45"/></linearGradient>`,
    background: `<rect width="${width}" height="${height}" rx="${radius}" fill="url(#${id}-card)"/>`,
    border: `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="${Math.max(0, radius - 0.5)}" stroke="url(#${id}-edge)" stroke-opacity=".9"/>`,
  };
}

/** A UI glyph scaled to `size`, drawn with the given stroke color. */
export function uiIcon(
  name: UiIconName,
  x: number,
  y: number,
  size: number,
  color: string,
): string {
  const s = size / 16;
  return `<path transform="translate(${x} ${y}) scale(${s})" d="${UI_ICONS[name]}" stroke="${color}" stroke-width="${(1.4 / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" fill="none" vector-effect="non-scaling-stroke"/>`;
}

/** Shared CSS for staggered fade/slide-in entrance animations. */
export function entranceCss(id: string, animate: boolean): string {
  if (!animate) return '';
  return `.${id}-in{animation:${id}-in .8s cubic-bezier(.22,1,.36,1) both}@keyframes ${id}-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`;
}

/** Inline style for an entrance animation delay. Empty when animations are off. */
export function delay(animate: boolean, seconds: number): string {
  return animate ? ` style="animation-delay:${seconds.toFixed(2)}s"` : '';
}
