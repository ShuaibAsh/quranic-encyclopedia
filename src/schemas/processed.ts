/**
 * Normalised, language-independent data model consumed by the website.
 * Hierarchy: Encyclopedia → Chapters → (Categories) → Topics → Verse references.
 */
import { z } from 'zod';

/** Content languages present in the source (not the same thing as UI locales). */
export const ContentLangSchema = z.enum(['ar', 'en', 'ur']);
export type ContentLang = z.infer<typeof ContentLangSchema>;

/** Localised string. A missing language is simply absent (never invented). */
export const LocalisedSchema = z.object({
  ar: z.string().min(1).optional(),
  en: z.string().min(1).optional(),
  ur: z.string().min(1).optional(),
});
export type Localised = z.infer<typeof LocalisedSchema>;

/** Verse key, e.g. "2:153". */
export const VerseKeySchema = z.string().regex(/^\d{1,3}:\d{1,3}$/);

export const ChapterSchema = z.object({
  id: z.number().int().positive(), // source chapter number (from file name)
  order: z.number().int(),
  /** Titles are NOT present in the source archive. Filled only from config/chapter-titles.json when verified. */
  title: LocalisedSchema,
  titleVerified: z.boolean(),
  categoryIds: z.array(z.number().int()),
  directTopicIds: z.array(z.number().int()),
  topicCount: z.number().int(),
  slug: z.string(),
});

export const CategorySchema = z.object({
  id: z.number().int().positive(),
  chapterId: z.number().int(),
  order: z.number().int(),
  title: LocalisedSchema,
  topicIds: z.array(z.number().int()),
  slug: z.string(),
});

export const TopicSchema = z.object({
  id: z.number().int().positive(),
  chapterId: z.number().int(),
  categoryId: z.number().int().nullable(),
  order: z.number().int(), // global order across the encyclopedia (source order)
  title: LocalisedSchema,
  /** Ordered verse keys, exactly as in the source (duplicates preserved). */
  verses: z.array(VerseKeySchema),
  slug: z.string(),
  /**
   * Present only for topics absent from the source archive and transcribed from the printed
   * English edition (data/raw/supplement/topics.json): volume and page where the topic starts.
   */
  printed: z
    .object({
      volume: z.number().int(),
      page: z.number().int(),
      /** 'ur': verses and Urdu title from the Urdu edition (continuous page numbers); title en/ar from the English contents. */
      edition: z.literal('ur').optional(),
    })
    .optional(),
  /**
   * Verses printed under this topic in the English edition but missing from it in the source
   * (data/raw/supplement/verse-additions.json). They are also listed in `verses`.
   */
  added: z.object({ verses: z.array(VerseKeySchema), volume: z.number().int(), page: z.number().int() }).optional(),
});

/**
 * A footnote printed under the verse in the book (data/raw/supplement/verse-notes.json), as transcribed.
 * `mark` is the sign the source translation keeps for it (*, ٭, (1)); absent when the source has none.
 */
export const VerseNoteSchema = z.object({ mark: z.string().min(1).optional(), text: z.string().min(1), volume: z.number().int(), page: z.number().int() });
export type VerseNote = z.infer<typeof VerseNoteSchema>;

export const VerseSchema = z.object({
  key: VerseKeySchema,
  surah: z.number().int().min(1).max(114),
  ayah: z.number().int().min(1),
  /** Original Arabic text exactly as in the source; null when missing in the source. */
  arabic: z.string().nullable(),
  translations: z.object({
    en: z.string().nullable(),
    ur: z.string().nullable(),
  }),
  notes: z.object({ en: z.array(VerseNoteSchema).optional(), ur: z.array(VerseNoteSchema).optional() }).optional(),
  /** Topic IDs referencing this verse (reverse index), in encyclopedia order, unique. */
  topicIds: z.array(z.number().int()),
});

export const SurahSchema = z.object({
  number: z.number().int().min(1).max(114),
  nameAr: z.string(),
  nameEn: z.string(),
  ayahCount: z.number().int(),
});

export const DatasetSchema = z.object({
  meta: z.object({
    generatedFrom: z.string(),
    sourceSha256: z.string(),
    sourceFileCount: z.number().int(),
    counts: z.object({
      chapters: z.number().int(),
      categories: z.number().int(),
      topics: z.number().int(),
      associations: z.number().int(),
      verses: z.number().int(),
      surahs: z.number().int(),
    }),
  }),
  chapters: z.array(ChapterSchema),
  categories: z.array(CategorySchema),
  topics: z.array(TopicSchema),
  surahs: z.array(SurahSchema),
});

export type Chapter = z.infer<typeof ChapterSchema>;
export type Category = z.infer<typeof CategorySchema>;
export type Topic = z.infer<typeof TopicSchema>;
export type Verse = z.infer<typeof VerseSchema>;
export type Surah = z.infer<typeof SurahSchema>;
export type Dataset = z.infer<typeof DatasetSchema>;

/**
 * Word index (al-Fihris al-Jāmiʿ li-Alfāẓ al-Qurʾān, vols 6–8), letter by letter.
 * `meaning` holds the glosses printed in each edition (ur, en); `page` is the Urdu edition's page, `pageEn` the English one's.
 * `count` is the printed count, which the book does not always match with as many references.
 * `word` is the headword as written in the source verse text (null when none of its verses is in the source).
 * Ref status: 'verified' = the word is in the source verse; 'variant' = a spelling/prefix variant of it is;
 * 'unchecked' = verse not in the source; 'notfound' = verse present but the word was not found (to review);
 * 'basmala' = the Basmala, which the book numbers 1:1 and the source leaves unnumbered.
 * `printed` is the reference as printed, when it differs (misprint, or al-Fatiha numbered from the Basmala).
 */
export const WordRefSchema = z.object({ key: VerseKeySchema, status: z.enum(['verified', 'variant', 'unchecked', 'notfound', 'basmala']), printed: VerseKeySchema.optional() });
const EnglishRange = z.object({ edition: z.literal('en'), volume: z.number().int(), pageStart: z.number().int(), pageEnd: z.number().int() });
export const WordEntrySchema = z.object({
  n: z.number().int().positive(),
  page: z.number().int().optional(),
  pageEn: z.number().int().optional(),
  volumeEn: z.number().int().optional(), // only for letters that span two volumes
  rasm: z.string().min(1),
  alsoWritten: z.array(z.string().min(1)).optional(), // other spellings found in the source text, for matching only
  word: z.string().min(1).nullable(),
  count: z.number().int().positive(),
  meaning: LocalisedSchema,
  refs: z.array(WordRefSchema),
});
export const WordLetterSchema = z.object({
  number: z.number().int().positive(),
  char: z.string().min(1),
  title: z.string().min(1),
  source: z.object({ edition: z.literal('ur'), volume: z.number().int(), pageStart: z.number().int(), pageEnd: z.number().int() }).optional(),
  sourceEn: EnglishRange.optional(),
  sourceEnMore: z.array(EnglishRange).optional(), // continuation in the next volume
  entries: z.array(WordEntrySchema),
});
export const WordIndexSchema = z.object({ letters: z.array(WordLetterSchema) });
export type WordRef = z.infer<typeof WordRefSchema>;
export type WordEntry = z.infer<typeof WordEntrySchema>;
export type WordLetter = z.infer<typeof WordLetterSchema>;
export type WordIndex = z.infer<typeof WordIndexSchema>;
