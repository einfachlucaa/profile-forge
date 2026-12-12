import { svgDocument, type RenderContext } from '../svg.js';

/** Thin animated gradient divider. */
export function renderDivider(ctx: RenderContext): string {
  const W = 1200;
  const H = 12;
  const { theme, animate } = ctx;
  return svgDocument({
    width: W,
    height: H,
    title: 'divider',
    css: animate
      ? `.dv{animation:dv 6s ease-in-out infinite alternate}@keyframes dv{from{transform:translateX(-300px)}to{transform:translateX(300px)}}`
      : '',
    defs: `<linearGradient id="dvg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${theme.accent}" stop-opacity="0"/><stop offset=".3" stop-color="${theme.accent}"/><stop offset=".7" stop-color="${theme.accent2}"/><stop offset="1" stop-color="${theme.accent2}" stop-opacity="0"/></linearGradient>`,
    body: `<rect class="dv" x="150" y="5" width="900" height="2" rx="1" fill="url(#dvg)"/>`,
  });
}
