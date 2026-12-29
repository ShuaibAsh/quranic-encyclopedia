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
| Word search | `/word-search.json` (headwords of the word index, shared by the locales), matching and typing errors in `src/lib/search.ts` | One search box for topics, words and verses |
| Verse full-text | Pagefind 1.6, indexing only verse pages | Chunked static index; a normalised hidden copy of the text gives diacritic-insensitive Arabic/Urdu matching. |
| Client JS | Small inline scripts (search, copy/share, bookmarks, preferences, theme) | Progressive enhancement; pages work without JS. |
| Tests | Vitest (data integrity), Playwright with the local Chrome (journeys) | |

Key folders: `src/pages/[locale]/…` (routes), `src/components/`, `src/i18n/` (locales + UI strings),
`src/config/` (site, chapter titles, popular topics), `src/lib/` (data access, normalisation, Quran facts), `scripts/` (data pipeline).

Build output (3 locales): ~25,000 HTML pages, ~41,800 files including the Pagefind index.

## Weight

- Fonts: `src/styles/fonts.css`, light copies made by `scripts/build-fonts.py` (characters in use only, all shaping rules kept).
  `tests/fonts.test.ts` fails when new content brings a character that is not covered: run the script again.
- Icons: one shared file, `src/assets/icons.svg`, used through `Icon.astro`. Do not inline SVG in pages: there are 29,000 of them.
- `VerseCard` is styled in `global.css` instead of utility classes, and repeated labels sit once on `<body>`, for the same reason.
- GitHub Pages limits a site to 1 GB. Check the size of `dist/` after adding anything that is repeated on each page or card.

## Installed app

- One manifest per language (`[locale]/manifest.webmanifest.ts`), a bottom tab bar under 1024 px (topic pages have their reading bar
  instead), a back button shown only in the installed app, safe areas, sheets that close when pulled down.
- `src/pages/sw.js.ts`: pages come from the network first and are kept for offline reading (150 last pages); files whose name changes
  with their content are kept. It only touches its own caches (`qe-*`), since the address is shared with other projects.
