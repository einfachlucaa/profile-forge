/** Formats numbers compactly: 950 -> "950", 1234 -> "1.2k", 2500000 -> "2.5M". */
export function compactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const abs = Math.abs(value);
  const fmt = (n: number, suffix: string) =>
    `${(Math.round(n * 10) / 10).toString().replace(/\.0$/, '')}${suffix}`;
  if (abs >= 1_000_000) return fmt(value / 1_000_000, 'M');
  if (abs >= 10_000) return fmt(value / 1_000, 'k');
  if (abs >= 1_000) return fmt(value / 1_000, 'k');
  return String(Math.round(value));
}

/**
 * Rough text width estimation for layout purposes (no font metrics available
 * when rendering SVGs headlessly). Values are tuned for common sans-serif UI
 * fonts and are intentionally slightly generous.
 */
const NARROW = new Set('iljtfrI.,:;!|\'"` '.split(''));
const WIDE = new Set('mwMWQGOD@%&'.split(''));

export function estimateTextWidth(text: string, fontSize: number, mono = false): number {
  if (mono) return [...text].length * fontSize * 0.6;
  let units = 0;
  for (const ch of text) {
    if (NARROW.has(ch)) units += 0.32;
    else if (WIDE.has(ch)) units += 0.82;
    else if (/[A-Z0-9]/.test(ch)) units += 0.64;
    else if (/[←-⯿\u{1F000}-\u{1FAFF}]/u.test(ch)) units += 1.1;
    else units += 0.54;
  }
  return units * fontSize;
}

/** Truncates text with an ellipsis so that it fits into `maxWidth`. */
export function fitText(text: string, fontSize: number, maxWidth: number, mono = false): string {
  if (estimateTextWidth(text, fontSize, mono) <= maxWidth) return text;
  const chars = [...text];
  while (chars.length > 1 && estimateTextWidth(chars.join('') + '…', fontSize, mono) > maxWidth) {
    chars.pop();
  }
  return chars.join('').trimEnd() + '…';
}

/** Greedy word wrap based on estimated widths. */
export function wrapText(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines = Infinity,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const last = kept[maxLines - 1] ?? '';
    kept[maxLines - 1] = fitText(`${last} …`, fontSize, maxWidth);
    return kept;
  }
  return lines;
}
