# CLAUDE.md — permanent project instructions

Quranic Encyclopedia web platform, based on *al-Mawsūʿa al-Qurʾāniyya* by Shaykh-ul-Islam Dr Muhammad Tahir-ul-Qadri.
The project owner is a member of Minhaj-ul-Quran. Talk to them in **French**; code, comments and docs in **English**.

## Non-negotiable content rules

1. **Never alter Quranic Arabic text.** It is copied byte-for-byte from the source (`ar_text_erab`) and rendered as plain text. A test enforces this.
2. **Never invent** verses, translations, chapter/category/topic titles, references, or commentary. Missing data is shown as missing.
3. **Never rewrite translations.** Only HTML-entity decoding and `<br>` → newline are allowed (see docs/content-integrity.md).
4. **Preserve the scholarly hierarchy and order** (chapters → categories → topics → verses), including duplicate verse associations.
5. **No AI-generated tafsir or summaries** presented as the author's work.
6. Search normalisation (diacritics, letter variants) applies to indexes and queries only — never to displayed text.
7. Chapter titles come **only** from `src/config/chapter-titles.json` with `verified: true`.

## Publication

- Do not deploy publicly, buy a domain, or use paid services without explicit approval.
- `site.publicRelease` stays `false` (noindex + robots disallow) until approved.
- Development preview (approved by the owner, 2026-12-11): public GitHub Pages at https://shuaibash.github.io/quranenc/, deployed with `scripts/deploy-pages.sh` (builds locally with `BASE_PATH=/quranenc`, force-pushes to `ShuaibAsh/ShuaibAsh.github.io` under `quranenc/`). Internal URLs must go through `withBase()` (`src/lib/base.ts`). Code repo: `ShuaibAsh/quranic-encyclopedia` (public). Deploy only when the owner asks.
- `data/raw/` and `data/processed/` are git-ignored; keep them out of any public repository.

## Commands

`npm run data:import` · `data:validate` · `data:report` · `dev` · `build` · `test` · `test:e2e` (needs a build + preview on :4321)

## Architecture

Astro (static) + Tailwind v4 + TypeScript strict. Locales in `src/i18n/config.ts` (en, ur, ar). Full-text verse search via Pagefind (`npm run build` runs it).
URLs: `/{locale}/chapters|categories|topics/{id}-{slug}/`, `/{locale}/verses/{surah}/{ayah}/`. IDs are the stable source IDs.

## UI vocabulary

Three levels, same words everywhere: **Chapter** (باب) → **Section** (فصل; `category` in code and URLs) → **Topic** (موضوع). Do not introduce "subject", "theme" or "category" in visible text.
