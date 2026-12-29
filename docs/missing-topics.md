# Topics missing from the source data

Comparison of the imported data (`data/processed/dataset.json`) with the
**Detailed Contents** of the printed English edition (vol. I, pp. 25–466 of the
PDF), done on 2026-12-11.

- The book numbers its topics continuously: **2,802 topics** (no. 1 to no. 2802).
- The data holds **2,578 topics**, so about **224 are missing**.
- All 30 chapters and all section titles in the data match the book.

## The main gap: topics that open a chapter

In the book, some chapters list topics directly under the chapter title,
before their first section. Every one of these opening runs is missing from
the data.

Chapters that have no sections at all (5, 8, 9, 10, 13, 14 and 24) are
complete. Only chapters that mix opening topics and sections lost them.

| Ch. | Chapter | Missing topics (book no.) | Count | Verses in |
|---:|---|---|---:|---|
| 2 | Belief in Messengership | 300–306 | 7 | vol. II, pp. 559–569 |
| 3 | Belief in the Divinely Revealed Books | 438–441 | 4 | vol. II, pp. 793–807 |
| 4 | Belief in the Angels | 649–672 | 24 | vol. III, pp. 169–201 |
| 6 | Belief in the Life Hereafter | 712–747 | 36 | vol. III, pp. 265–345 |
| 7 | Ritual Prayer | 898–935 | 38 | vol. III, pp. 487–515 |
| 16 | Knowledge and Its Excellence | 1257–1282 | 26 | **vol. IV**, pp. 1–38 |
| 21 | Places and Lands | 2013–2050 | 38 | **vol. IV**, pp. 819–c. 846 |
| 23 | Good Character | 2109–2121 | 13 | vol. V, pp. 71–92 |
| 27 | Economic and Financial Rulings | 2318–2346 | 29 | vol. V, pp. 341–377 |

## Other gaps

Topic IDs in the source are the book's topic numbers, so the missing numbers
give the exact list (224 topics in all).

- **Ch. 3, section "The Supplication of Prophet Yunus"** (empty in the data):
  566, *The Supplication of Prophet Yunus (Jonah)*.
- **Ch. 7, section "The Mosques are the Sacred Houses of God"**: the book has
  17 topics (nos. 936–952), the data 12. The missing topics are:
  - 945, *The ban on the idolaters to maintain and frequent the mosques*;
  - 949, *Women's prayer in the mosques*;
  - 950, *Dressing up decently (maintaining inner and outward purity) when entering the mosque*;
  - 951, *The command to clean the mosques and to maintain them*;
  - 952, *The prohibition of specifying mosques on sectarian grounds*.
- **Ch. 17** (vol. IV): 1513–1514.
- **Ch. 27, section "Principles of Trade and Industry"**: 2355, *Property Rights*.

## What exists to fill the gaps

- **Topic titles**:
  - English and Arabic: printed in the vol. I contents.
  - Urdu: the English edition has none, so Urdu stays missing until an
    official source is supplied.
- **Verse references** for each topic: printed in vols. II–V.
  - The PDFs of vols. II, III and V are available.
  - **Vol. IV is not**, and it covers chapters 16 and 21.
- **Verse text and translations**: taken from the existing verse data
  (`verses.json`). Nothing is copied from the scans.

## Status (2026-12-11)

- **Added: 158 topics** — every gap except vol. IV. They are kept in the
  git-ignored `data/raw/supplement/topics.json` and merged by
  `npm run data:import`. The pages show no note about it (owner's decision, 2026-12-26); the origin is kept in the dataset (`printed`, `added`).
  - Verse references were read from the scans and checked against the
    translation in `verses.json`. 17 were corrected (OCR or printing errors)
    and 18 match only partly; all are listed in `issues.json`.
  - 245 cited verses are absent from the source data: their text shows as
    missing.
- **Still missing: 66 topics** in vol. IV (1257–1282, 1513–1514, 2013–2050).

## Update 2026-12-12: Urdu edition

The owner supplied the Urdu edition (8 vols, pp. 1–6604; vols 1–5 topics,
vols 6–8 index of Quranic words). It fills 60 of the 66 vol. IV gaps; the six
topics it lacks (1257, 1261, 1263, 1277–1279) need the English vol. IV.
Details and corrections to review: `data/raw/supplement/review.md`.

## Update 2026-12-25: English vol. IV

The owner supplied the full English edition (8 vols, `data/raw/books/QE-en/`,
git-ignored). The last six topics (1257, 1261, 1263, 1277–1279) were
transcribed from vol. IV, pp. 3–34.

**No gap remains: the data holds all 2,802 topics of the book.**

The 60 topics taken from the Urdu edition were compared with the English
vol. IV: every verse reference agrees. Ten topics still have no Urdu title
(714, 1257, 1261, 1263, 1277–1279, 2321, 2325, 2355).
