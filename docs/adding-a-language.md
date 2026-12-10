# Adding a language (e.g. French)

1. **Content**: the encyclopedia data must contain titles/translations for the language, or a validated translation
   (e.g. The Manifest Qur'an in French) must be imported. Extend `ContentLangSchema` and `LocalisedSchema` in
   `src/schemas/processed.ts`, then map the new fields in `scripts/import-data.ts`. Never machine-translate titles.
2. **Locale**: add an entry to `LOCALES` in `src/i18n/config.ts` (`dir`, `htmlLang`, `titleLangs`, `translation`, …).
3. **Interface strings**: add a dictionary in `src/i18n/ui.ts` (TypeScript enforces that every key exists).
4. **Fonts**: add a Fontsource package and a `html[lang='xx']` rule in `global.css` if the script needs it.
5. Run `npm run build && npm run test:e2e`. Sitemaps, hreflang, search index and Pagefind pick the locale up automatically.

Until content exists for a language, the locale would only show fallback titles — do not publish it in that state.
