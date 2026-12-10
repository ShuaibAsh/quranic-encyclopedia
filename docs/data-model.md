# Data model

Defined with Zod in `src/schemas/processed.ts`; produced by `scripts/import-data.ts`.

```
Encyclopedia
└── Chapter (id = file chapter number, 1–30)
    ├── Category (id = cat_id)            ← absent for "Full Chapter" files (cat_id 0)
    │   └── Topic (id = topic_id)
    └── Topic (direct, when no category)
            └── verses: ["22:26", "22:27", …]   ordered keys, duplicates preserved
Verse (key "surah:ayah") — stored once in verses.json
    arabic, translations {en, ur}, topicIds (reverse index)
```

Files in `data/processed/`:

- `dataset.json` — meta (counts, source SHA-256), chapters, categories, topics, surahs.
- `verses.json` — 5,506 verses, sorted by surah/ayah.
- `issues.json` — every anomaly detected at import.

Localised fields (`title`) hold `ar`, `en`, `ur` when present; absent languages are simply missing.
Slugs come from the English title; URLs always include the stable ID (`/topics/1015-prophet-ibrahims-…/`), so a slug change never breaks identity.
