/**
 * Locale configuration. To add a language: add it here, add a dictionary in
 * src/i18n/ui.ts, and declare which content language it reads (see docs/adding-a-language.md).
 */
import type { ContentLang } from '../schemas/processed.ts';

export type Locale = 'en' | 'ur' | 'ar';

export interface LocaleConfig {
  code: Locale;
  name: string; // endonym shown in the language switcher
  short: string; // compact switcher label
  dir: 'ltr' | 'rtl';
  htmlLang: string;
  ogLocale: string;
  /** Content language used for titles; falls back in order. */
  titleLangs: ContentLang[];
  /** Translation shown under the Arabic verse text; null = Quranic text first, no translation by default. */
  translation: 'en' | 'ur' | null;
  /** Secondary title language shown under page headings. */
  altTitleLang: ContentLang;
  /** CSS class for text in this language. */
  textClass: string;
}

export const LOCALES: Record<Locale, LocaleConfig> = {
  en: { code: 'en', name: 'English', short: 'EN', dir: 'ltr', htmlLang: 'en', ogLocale: 'en_GB', titleLangs: ['en'], translation: 'en', altTitleLang: 'ar', textClass: 't-en' },
  ur: { code: 'ur', name: 'اردو', short: 'اردو', dir: 'rtl', htmlLang: 'ur', ogLocale: 'ur_PK', titleLangs: ['ur'], translation: 'ur', altTitleLang: 'ar', textClass: 't-ur' },
  ar: { code: 'ar', name: 'العربية', short: 'عربي', dir: 'rtl', htmlLang: 'ar', ogLocale: 'ar_AR', titleLangs: ['ar'], translation: null, altTitleLang: 'en', textClass: 't-ar' },
};

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_CODES = Object.keys(LOCALES) as Locale[];

/** Class/lang for rendering a piece of content in a given content language. */
export const CONTENT_TEXT_CLASS: Record<ContentLang, string> = { ar: 't-ar', en: 't-en', ur: 't-ur' };

export function isLocale(x: string | undefined): x is Locale {
  return !!x && x in LOCALES;
}
