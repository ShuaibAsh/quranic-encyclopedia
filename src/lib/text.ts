/**
 * Text helpers. IMPORTANT: Quranic Arabic text is never passed through these
 * display transformations — see docs/content-integrity.md.
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  nbsp: ' ',
};

/** Decode HTML entities left in the source (e.g. `Rada&#039;a`). */
export function decodeEntities(input: string): string {
  return input.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, body: string) => {
    if (body[0] === '#') {
      const code = body[1]?.toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

/** Clean a title: decode entities, collapse whitespace, trim. Returns undefined when empty. */
export function cleanTitle(input: string | null | undefined): string | undefined {
  if (!input) return undefined;
  const out = decodeEntities(input).replace(/\s+/g, ' ').trim();
  return out.length > 0 ? out : undefined;
}

/**
 * Clean a translation: decode entities and turn the only markup found in the
 * source (`<br>`) into a newline. Wording is never changed. Returns null when empty.
 */
export function cleanTranslation(input: string | null | undefined): string | null {
  if (!input || !input.trim()) return null;
  return decodeEntities(input.replace(/<br\s*\/?>\s*/gi, '\n')).trim();
}

/** URL slug from an English title (ASCII, lowercase, max ~60 chars, cut on a word boundary). */
export function slugify(input: string | undefined, max = 60): string {
  if (!input) return '';
  const base = input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ﷺ/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (base.length <= max) return base;
  const cut = base.slice(0, max);
  const lastDash = cut.lastIndexOf('-');
  return (lastDash > 20 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '');
}

/** Build the `id-slug` URL segment. */
export function idSlug(id: number, slug: string): string {
  return slug ? `${id}-${slug}` : String(id);
}
