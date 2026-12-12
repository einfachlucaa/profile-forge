import { describe, expect, it } from 'vitest';
import { contrast, ensureContrast, mix } from '../src/util/color.js';
import { compactNumber, wrapText, fitText } from '../src/util/format.js';
import { resolveBrandIcon } from '../src/render/icons.js';

describe('color', () => {
  it('raises contrast of dark brand colors on dark surfaces', () => {
    const fixed = ensureContrast('#000000', '#0d1117', 3);
    expect(contrast(fixed, '#0d1117')).toBeGreaterThanOrEqual(3);
  });
  it('mixes colors', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  });
});

describe('format', () => {
  it('formats numbers compactly', () => {
    expect(compactNumber(999)).toBe('999');
    expect(compactNumber(1234)).toBe('1.2k');
    expect(compactNumber(25_000)).toBe('25k');
    expect(compactNumber(2_500_000)).toBe('2.5M');
  });
  it('wraps and truncates text', () => {
    expect(wrapText('one two three four five six', 16, 80).length).toBeGreaterThan(1);
    expect(wrapText('one two three four five six seven eight', 16, 60, 2)).toHaveLength(2);
    expect(fitText('a very long title that does not fit', 16, 80).endsWith('…')).toBe(true);
  });
});

describe('icons', () => {
  it('resolves aliases and monogram fallbacks', () => {
    expect(resolveBrandIcon('node').title).toBe('Node.js');
    expect(resolveBrandIcon('java').slug).toBe('openjdk');
    expect(resolveBrandIcon('csharp').monogram).toBe('C#');
    expect(resolveBrandIcon('My Tool').monogram).toBe('MyT');
  });
});
