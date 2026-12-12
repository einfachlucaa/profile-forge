import { describe, expect, it } from 'vitest';
import { outlineText, FONT_NAMES } from '../src/render/fonts.js';

describe('outlineText', () => {
  it('outlines text with every bundled font', () => {
    for (const font of FONT_NAMES.filter((f) => f !== 'system')) {
      const out = outlineText('Tech Stack', font, 24, 1);
      expect(out, font).toBeDefined();
      expect(out!.d.length).toBeGreaterThan(50);
      expect(out!.width).toBeGreaterThan(60);
    }
  });
  it('falls back for the system font and unsupported glyphs', () => {
    expect(outlineText('Hello', 'system', 24)).toBeUndefined();
    expect(outlineText('日本語', 'orbitron', 24)).toBeUndefined();
  });
});
