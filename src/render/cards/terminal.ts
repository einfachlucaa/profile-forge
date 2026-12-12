import { svgDocument, type RenderContext } from '../svg.js';
import { escapeXml } from '../../util/xml.js';
import { fitText } from '../../util/format.js';
import { withAlpha } from '../../util/color.js';

export const TERMINAL_WIDTH = 1200;

export interface TerminalEntry {
  command: string;
  output: string[];
}

/** A terminal window that "types" commands and reveals their output. */
export function renderTerminal(
  ctx: RenderContext,
  login: string,
  entries: TerminalEntry[],
): string {
  const W = TERMINAL_WIDTH;
  const id = 'tm';
  const { theme, animate, radius } = ctx;
  const lineH = 26;
  const lines = entries.reduce((n, e) => n + 1 + e.output.length, 0) + 1;
  const H = 64 + lines * lineH + 22;
  const prompt = `${login}@github:~$`;
  const promptW = prompt.length * 16 * 0.6 + 12;

  const css: string[] = [];
  const body: string[] = [];
  let y = 84;
  let t = 0.4;
  entries.forEach((entry, i) => {
    const cmd = fitText(entry.command, 16, W - promptW - 80, true);
    const typeDur = Math.max(0.3, cmd.length * 0.045);
    body.push(
      `<text class="mono" x="32" y="${y}" font-size="16" fill="${theme.accent}">${escapeXml(prompt)}</text>`,
    );
    if (animate) {
      body.push(
        `<clipPath id="${id}-c${i}"><rect x="${32 + promptW - 4}" y="${y - 20}" width="0" height="28"><animate attributeName="width" from="0" to="${(cmd.length * 9.6 + 8).toFixed(1)}" dur="${typeDur.toFixed(2)}s" begin="${t.toFixed(2)}s" fill="freeze" calcMode="discrete" values="${Array.from({ length: cmd.length + 1 }, (_, k) => (k * 9.6 + 4).toFixed(1)).join(';')}"/></rect></clipPath>`,
      );
    }
    body.push(
      `<text class="mono" x="${32 + promptW}" y="${y}" font-size="16" fill="${theme.text}"${animate ? ` clip-path="url(#${id}-c${i})"` : ''}>${escapeXml(cmd)}</text>`,
    );
    t += typeDur + 0.25;
    y += lineH;
    entry.output.forEach((out) => {
      body.push(
        `<text class="mono ${animate ? `${id}-out` : ''}"${animate ? ` style="animation-delay:${t.toFixed(2)}s"` : ''} x="32" y="${y}" font-size="15" fill="${theme.muted}">${escapeXml(fitText(out, 15, W - 64, true))}</text>`,
      );
      t += 0.12;
      y += lineH;
    });
    t += 0.35;
  });
  body.push(
    `<text class="mono" x="32" y="${y}" font-size="16" fill="${theme.accent}">${escapeXml(prompt)}</text><rect class="${id}-caret" x="${32 + promptW}" y="${y - 15}" width="10" height="19" fill="${theme.accent}"/>`,
  );
  if (animate) {
    css.push(
      `.${id}-out{animation:${id}-show .01s both}@keyframes ${id}-show{from{opacity:0}to{opacity:1}}`,
      `.${id}-caret{animation:${id}-blink 1.05s steps(1) infinite}@keyframes ${id}-blink{50%{opacity:0}}`,
    );
  }

  const chrome = [
    `<rect width="${W}" height="${H}" rx="${radius}" fill="${theme.bg}"/>`,
    `<path d="M0 ${radius}a${radius} ${radius} 0 0 1 ${radius}-${radius}h${W - radius * 2}a${radius} ${radius} 0 0 1 ${radius} ${radius}v22H0z" fill="${theme.surface}"/>`,
    `<line x1="0" y1="${radius + 22}" x2="${W}" y2="${radius + 22}" stroke="${theme.border}"/>`,
    `<circle cx="28" cy="${(radius + 22) / 2}" r="6.5" fill="#ff5f57"/><circle cx="50" cy="${(radius + 22) / 2}" r="6.5" fill="#febc2e"/><circle cx="72" cy="${(radius + 22) / 2}" r="6.5" fill="#28c840"/>`,
    `<text class="mono" x="${W / 2}" y="${(radius + 22) / 2 + 5}" font-size="13" fill="${theme.muted}" text-anchor="middle">${escapeXml(`${login} — zsh`)}</text>`,
    `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${radius}" stroke="${withAlpha(theme.accent, 0.35)}"/>`,
  ].join('');

  return svgDocument({
    width: W,
    height: H,
    title: `About ${login}`,
    desc: entries.map((e) => `${e.command}: ${e.output.join(' ')}`).join(' | '),
    css: css.join(''),
    body: chrome + body.join(''),
  });
}
