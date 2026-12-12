import { describe, expect, it } from 'vitest';
import { escapeXml, safeUrl, isHexColor, slugify } from '../src/util/xml.js';

describe('escapeXml', () => {
  it('escapes markup characters', () => {
    expect(escapeXml(`<script>alert("x")</script> & 'y'`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;y&#39;',
    );
  });
  it('strips characters that are invalid in XML', () => {
    expect(escapeXml('a\u0000b\u0008c')).toBe('abc');
  });
  it('handles nullish values', () => {
    expect(escapeXml(undefined)).toBe('');
  });
});

describe('safeUrl', () => {
  it('accepts http(s) and mailto', () => {
    expect(safeUrl('https://example.com')).toBe('https://example.com/');
    expect(safeUrl('mailto:me@example.com')).toBe('mailto:me@example.com');
  });
  it('rejects dangerous protocols', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('data:text/html,hi')).toBeUndefined();
    expect(safeUrl('  JaVaScRiPt:alert(1)')).toBeUndefined();
  });
  it('allows relative urls', () => {
    expect(safeUrl('./docs')).toBe('./docs');
    expect(safeUrl('#top')).toBe('#top');
  });
});

describe('isHexColor / slugify', () => {
  it('validates colors', () => {
    expect(isHexColor('#fff')).toBe(true);
    expect(isHexColor('#4c8dffaa')).toBe(true);
    expect(isHexColor('red')).toBe(false);
    expect(isHexColor('#12345')).toBe(false);
  });
  it('creates safe slugs', () => {
    expect(slugify('C#')).toBe('csharp');
    expect(slugify('../../etc/passwd')).toBe('etc-passwd');
    expect(slugify('Ünïcödé Name')).toBe('unicode-name');
  });
});
