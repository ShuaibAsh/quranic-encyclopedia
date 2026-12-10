# Publication readiness

Checklist before any public deployment (owner approval required at each step).

## Editorial (Minhaj-ul-Quran)

- [ ] Formal authorisation to publish the corpus online.
- [ ] Official titles of the 30 chapters (ar / en / ur) → `src/config/chapter-titles.json`.
- [ ] Confirmation of the English and Urdu translations and their edition → `src/config/site.ts`.
- [ ] Review of Urdu and Arabic interface strings (`src/i18n/ui.ts`).
- [ ] Choice of home page themes (`src/config/popular.ts`).
- [ ] Decisions on source anomalies: empty category 43, missing Arabic for 14:43, 7 duplicated verses in topics.
- [ ] Copyright line, publisher, contact page.

## Technical

- [ ] Production domain chosen → `SITE_URL`, `site.productionUrl`; then `site.publicRelease = true`.
- [ ] Sitemaps + hreflang validated on the real domain.
- [ ] Hosting limits: the build has ~41,800 files (25,018 pages + Pagefind index). Cloudflare Pages free plan is limited
      to 20,000 files per deployment → choose another host or plan (docs/deployment.md). To verify at deployment time.
- [ ] Lighthouse and accessibility audit measured on representative pages.
