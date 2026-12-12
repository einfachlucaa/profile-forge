/**
 * XML / HTML escaping helpers.
 *
 * Every user-controlled string that ends up inside an SVG or the generated
 * README must pass through one of these functions. They are the single line of
 * defence against markup injection, so keep them small and well tested.
 */

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

// Characters that are not allowed in XML 1.0 documents at all.
// eslint-disable-next-line no-control-regex
const INVALID_XML_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;

/** Escapes text for use in XML/HTML text nodes and attribute values. */
export function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(INVALID_XML_CHARS, '')
    .replace(/[&<>"']/g, (ch) => XML_ENTITIES[ch] ?? ch);
}

/** Alias that reads better in Markdown/HTML builders. */
export const escapeHtml = escapeXml;

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * Returns the URL if it uses a safe protocol, otherwise `undefined`.
 * Relative URLs (starting with `./`, `/` or `#`) are allowed as well.
 */
export function safeUrl(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (/^(\.{0,2}\/|#)/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    return SAFE_URL_PROTOCOLS.has(url.protocol) ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

/** Accepts `#rgb`, `#rrggbb` and `#rrggbbaa`. Anything else is rejected. */
export function isHexColor(value: string): boolean {
  return /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);
}

/** Creates a filesystem- and id-safe slug. */
export function slugify(value: string): string {
  return (
    value
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[#+]/g, (c) => (c === '#' ? 'sharp' : 'plus'))
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'item'
  );
}
