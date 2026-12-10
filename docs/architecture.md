# Architecture

Static site (no server, no database), built in two steps:

```
data/raw/*.zip ──import-data.ts──▶ data/processed/{dataset,verses,issues}.json ──validate──▶ astro build ──▶ dist/ ──pagefind──▶ dist/pagefind/
```

| Layer | Choice | Why |
|---|---|---|
| Framework | Astro 7, static output | One HTML file per page, zero JS by default, fast on cheap phones. |
| Styling | Tailwind CSS 4 + design tokens in `src/styles/global.css` | Logical properties for RTL; light/dark via `data-theme`. |
| Data | Normalised JSON validated by Zod | No database needed; deterministic and reproducible. |
| Title search | Custom per-locale JSON index (`/{locale}/search-index.json`), loaded on first focus | Instant, diacritic-insensitive matching for en/ur/ar titles and `2:153` references. |
| Verse full-text | Pagefind 1.6, indexing only verse pages | Chunked static index; a normalised hidden copy of the text gives diacritic-insensitive Arabic/Urdu matching. |
| Client JS | Small inline scripts (search, copy/share, bookmarks, preferences, theme) | Progressive enhancement; pages work without JS. |
| Tests | Vitest (data integrity), Playwright with the local Chrome (journeys) | |

Key folders: `src/pages/[locale]/…` (routes), `src/components/`, `src/i18n/` (locales + UI strings),
`src/config/` (site, chapter titles, popular topics), `src/lib/` (data access, normalisation, Quran facts), `scripts/` (data pipeline).

Build output (3 locales): ~25,000 HTML pages, ~41,800 files including the Pagefind index.
