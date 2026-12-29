# Quranic Encyclopedia — web platform

Multilingual, static, open-access website to explore the Holy Qur'an by topic, based on
**al-Mawsūʿa al-Qurʾāniyya (الموسوعة القرآنية)** by Shaykh-ul-Islam Dr Muhammad Tahir-ul-Qadri.

> Development preview. Not for public distribution until publication is approved (see docs/publication-readiness.md).

## Source material

`data/raw/quranic_encyclopedia_offline.zip` — offline data package of the Minhaj Islamic Encyclopedia app
(227 JSON files: 30 chapters, 220 categories, 2,578 topics, 11,752 topic–verse associations, 5,506 verses; Arabic, English, Urdu).
Full audit: [docs/data-audit.md](docs/data-audit.md). Raw and processed data are git-ignored.

## Getting started

New contributor? Follow [CONTRIBUTING.md](CONTRIBUTING.md): the data is in a separate private repository.

Requirements: Node.js ≥ 22.23.

```bash
npm install
npm run data:import     # zip → data/processed/*.json (deterministic)
npm run data:validate   # schemas + referential integrity
npm run data:report     # regenerates docs/data-audit.md
npm run dev             # http://localhost:4321
npm run build           # static site in dist/ (runs import + validate first)
npm test                # unit + integrity tests
npm run test:e2e        # Playwright journeys (uses installed Chrome; run after build)
```

## What is built

- English, Urdu and Arabic interfaces (`/en/`, `/ur/`, `/ar/`), Arabic Quranic text on every verse, full RTL support.
- Home, chapter, category, topic and verse pages — one permanent URL per item (25,018 pages).
- Reverse lookup: each verse page lists every topic that references it.
- Instant search on chapter/category/topic titles (en/ur/ar, diacritic-insensitive), verse references (`2:153`, `۲:۱۵۳`)
  and full text of verses and translations (Pagefind).
- Popular themes on the home page (`src/config/popular.ts`), local bookmarks, sitemaps with hreflang.
- Reading preferences (translation on/off, Arabic size), copy & share, light/dark mode — all stored locally, no tracking.

## Known limitations

- **Chapter titles are absent from the archive** → shown as "Chapter N" until filled in `src/config/chapter-titles.json`.
- Translation identity (probably *The Manifest Qur'an* / *Irfan-ul-Qur'an*) is unconfirmed by the data.
- Arabic interface strings and Arabic plural forms should be reviewed by the editorial team.
- ~41,800 files in the build: check hosting limits (docs/deployment.md).

## Documentation

CLAUDE.md (permanent rules) · PROGRESS.md · docs/data-audit.md · docs/data-model.md · docs/content-integrity.md · docs/publication-readiness.md
