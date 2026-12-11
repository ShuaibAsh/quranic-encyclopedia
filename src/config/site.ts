/**
 * Central site configuration. Everything that is editorial or legal lives here
 * so it can be confirmed / changed without touching components.
 */
export const site = {
  name: 'Quranic Encyclopedia',
  nameAr: 'الموسوعة القرآنية',
  nameUr: 'قرآنی انسائیکلوپیڈیا',
  /** Production URL — NOT confirmed yet. Leave null until a domain is chosen. */
  productionUrl: null as string | null,
  /** Until true, every page is `noindex` and robots.txt disallows crawling. */
  publicRelease: false,

  author: {
    en: 'Shaykh-ul-Islam Dr Muhammad Tahir-ul-Qadri',
    ur: 'شیخ الاسلام ڈاکٹر محمد طاہرالقادری',
    ar: 'شيخ الإسلام الدكتور محمد طاهر القادري',
  },
  publisher: {
    name: 'Minhaj-ul-Quran International',
    /** To confirm with the publishing department before release. */
    edition: null as string | null,
    copyright: '© Minhaj-ul-Quran International. All rights reserved.',
  },
  /**
   * Translation credits. The source archive has NO translation metadata —
   * `confirmed`: identity confirmed by the owner (Minhaj-ul-Quran), 2026-12-11.
   */
  translations: {
    en: { label: 'English translation', probableTitle: 'The Manifest Qur’an', translator: 'Dr Muhammad Tahir-ul-Qadri', confirmed: true },
    ur: { label: 'اردو ترجمہ', probableTitle: 'عرفان القرآن', translator: 'ڈاکٹر محمد طاہرالقادری', confirmed: true },
  },
  /** Contact — leave null rather than inventing an address. */
  contactUrl: null as string | null,

  features: {
    search: true,
    bookmarks: false, // Phase 3
    analytics: false,
  },
} as const;
