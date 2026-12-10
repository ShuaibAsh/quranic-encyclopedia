# Progress

_Last update: 2026-12-10 — branch `phase-3-discovery`_

## Done

- **Phase 0 — Audit**: archive inspected, figures confirmed, docs/data-audit.md generated.
- **Phase 1 — Foundation**: Astro 7 + Tailwind 4 + TS strict; Zod schemas; deterministic import / validate / report scripts.
- **Phase 2 — Core**: home, chapter list, chapter, category, topic and verse pages; reverse verse lookup; language switch keeps the page.
- **Phase 3 — Discovery & reading**:
  - Arabic interface (`/ar/`): Quranic text first, English title as secondary, both translations on verse pages.
  - Full-text search in verses and translations (Pagefind, 16,518 verse pages, 3 languages) — tested: diacritic-free Arabic
    query "استعينوا بالصبر" finds 2:153 and 2:45; Urdu "صبر اور نماز" and English "patience and prayer" return the expected verses.
  - Popular themes on the home page (configurable), local bookmarks page, bookmark buttons on topics and verses.
  - `?q=` support on the search page (WebSite SearchAction structured data).
- **Phase 4 (partial)**: per-locale sitemaps with hreflang, sitemap index, robots.txt gated by `publicRelease`,
  Playwright journeys (14 pass: navigation, language switch en→ur→ar, search ×3 languages, reference + non-indexed verse,
  full-text Arabic, reverse lookup, bookmarks, copy, mobile menu without horizontal scroll, dark mode, hreflang/noindex),
  12 Vitest data-integrity tests. All docs listed in the brief exist.

## Technical decisions

- **npm** instead of pnpm (not installed).
- Playwright uses the installed Google Chrome (`channel: 'chrome'`), no browser download.
- Pagefind indexes only verse pages, through a hidden normalised copy (diacritics/letter variants removed) — never displayed;
  results show the original text as snippet.
- Astro 7 `astro preview` runs in the background by default here; Playwright reuses the server on :4321.

## Waiting for the editorial team

- Official chapter titles; translation identity; review of Urdu/Arabic UI strings; choice of popular themes;
  decisions on source anomalies (category 43, verse 14:43, duplicates).

## Next

1. Lighthouse + accessibility audit (measured), fixes.
2. Open Graph images, structured data for topics.
3. Choose a host compatible with ~41,800 files; deployment only after approval.
