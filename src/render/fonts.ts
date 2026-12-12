/**
 * Display fonts rendered as vector outlines.
 *
 * GitHub strips custom CSS from READMEs and its image proxy blocks web fonts,
 * so display text is converted to SVG paths at generation time (opentype.js).
 * The result looks identical everywhere and needs no font on the viewer side.
 * Bundled fonts are licensed under the SIL Open Font License (see /fonts).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

export const FONT_NAMES = [
  'system',
  'orbitron',
  'space-grotesk',
  'chakra-petch',
  'unbounded',
  'sora',
] as const;
export type FontName = (typeof FONT_NAMES)[number];

type OtFont = ReturnType<typeof opentype.parse>;

const cache = new Map<string, OtFont | null>();
const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'fonts');

function loadFont(name: Exclude<FontName, 'system'>): OtFont | null {
  if (cache.has(name)) return cache.get(name) ?? null;
  let font: OtFont | null = null;
  try {
    const buffer = readFileSync(join(FONT_DIR, `${name}-700.woff`));
    font = opentype.parse(
      buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
    );
  } catch (err) {
    console.warn(
      `⚠ Could not load font "${name}", falling back to the system font: ${(err as Error).message}`,
    );
  }
  cache.set(name, font);
  return font;
}

export interface OutlinedText {
  /** SVG path data, baseline at y = 0, starting at x = 0. */
  d: string;
  width: number;
}

/**
 * Converts text to an outline path. Returns `undefined` for the system font or
 * when the font lacks a glyph, so callers can fall back to a `<text>` element.
 */
export function outlineText(
  text: string,
  fontName: FontName,
  fontSize: number,
  letterSpacing = 0,
): OutlinedText | undefined {
  if (fontName === 'system' || !text) return undefined;
  const font = loadFont(fontName);
  if (!font) return undefined;
  const glyphs = font.stringToGlyphs(text);
  if (glyphs.some((g, i) => g.index === 0 && !/\s/.test([...text][i] ?? ''))) return undefined;
  const scale = fontSize / font.unitsPerEm;
  let x = 0;
  const parts: string[] = [];
  glyphs.forEach((glyph, i) => {
    const path = glyph.getPath(x, 0, fontSize);
    const d = path.toPathData(2);
    if (d) parts.push(d);
    const next = glyphs[i + 1];
    const kerning = next ? font.getKerningValue(glyph, next) * scale : 0;
    x += (glyph.advanceWidth ?? 0) * scale + kerning + (i < glyphs.length - 1 ? letterSpacing : 0);
  });
  return { d: parts.join(''), width: x };
}
