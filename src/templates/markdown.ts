import { escapeHtml, safeUrl } from '../util/xml.js';

/** `<img>` tag with escaped attributes. */
export function img(
  src: string,
  alt: string,
  attrs: { width?: string | number; height?: string | number; title?: string } = {},
): string {
  const parts = [`src="${escapeHtml(src)}"`, `alt="${escapeHtml(alt)}"`];
  if (attrs.title) parts.push(`title="${escapeHtml(attrs.title)}"`);
  if (attrs.width !== undefined) parts.push(`width="${escapeHtml(String(attrs.width))}"`);
  if (attrs.height !== undefined) parts.push(`height="${escapeHtml(String(attrs.height))}"`);
  return `<img ${parts.join(' ')} />`;
}

/** Wraps `inner` into a link when the URL is safe; otherwise returns `inner`. */
export function link(href: string | undefined, inner: string): string {
  const url = safeUrl(href);
  return url ? `<a href="${escapeHtml(url)}">${inner}</a>` : inner;
}

export function center(inner: string): string {
  return `<p align="center">\n${inner}\n</p>`;
}

/** Joins non-empty blocks with blank lines. */
export function blocks(...items: (string | undefined | false)[]): string {
  return items.filter((i): i is string => Boolean(i && i.trim())).join('\n\n');
}
