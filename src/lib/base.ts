/**
 * Site base path ('' at the domain root, '/quranenc' on GitHub Pages).
 * Every internal URL goes through withBase(); set BASE_PATH at build time.
 */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const withBase = (path: string) => `${BASE}${path}`;
