# Internationalisation

- Interface locales: `en` (default), `ur`, `ar`, declared in `src/i18n/config.ts`.
- URLs are always prefixed: `/en/…`, `/ur/…`, `/ar/…`. `/` redirects to the stored or browser language.
- The language switcher links to the same path in the other locale (IDs and slugs are shared), so a topic stays a topic.
  The choice is stored in `localStorage` (`qe-locale`).
- Interface strings live in `src/i18n/ui.ts`, separate from encyclopedia content.
- Content languages (`ar`, `en`, `ur`) are separate from interface locales: each locale declares
  `titleLangs` (titles to show), `translation` (verse translation under the Arabic, `null` for Arabic) and `altTitleLang`.
- Missing titles fall back to another language with the correct `lang` attribute; nothing is machine-translated.
- RTL: `dir` on `<html>`, logical CSS properties (`ms-`, `me-`, `ps-`, `start`, `end`), arrows flipped with `.flip-rtl`,
  references kept LTR with `dir="ltr"`, mixed scripts isolated with `unicode-bidi: isolate`.
- SEO: reciprocal `hreflang` + `x-default` on every page and in per-locale sitemaps.
