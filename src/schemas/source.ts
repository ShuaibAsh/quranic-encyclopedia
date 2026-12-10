/**
 * Zod schemas for the RAW source files found in quranic_encyclopedia_offline.zip.
 * One file per category: `chapter{N}_cat{M}.json`.
 * These schemas describe the source as-is; they must never be "fixed" to hide anomalies.
 */
import { z } from 'zod';

export const SourceReferenceSchema = z.object({
  ar_text_erab: z.string(), // Arabic Quranic text with diacritics (Indo-Pak orthography)
  ur_text: z.string(), // Urdu translation
  en_text: z.string(), // English translation
  ayat_no: z.number().int(),
  sura_no: z.number().int(),
  sura_arname: z.string(),
  sura_enname: z.string(),
});

export const SourceTopicSchema = z.object({
  topic_id: z.number().int(),
  topic_name_arabic: z.string(),
  topic_name_english: z.string(),
  topic_name_urdu: z.string(),
  references: z.array(SourceReferenceSchema),
});

export const SourceCategoryFileSchema = z.object({
  cat_id: z.number().int(), // 0 = "Full Chapter" (chapter without intermediate categories)
  cat_name_arabic: z.string(),
  cat_name_english: z.string(),
  cat_name_urdu: z.string(),
  topics: z.array(SourceTopicSchema),
});

export type SourceReference = z.infer<typeof SourceReferenceSchema>;
export type SourceTopic = z.infer<typeof SourceTopicSchema>;
export type SourceCategoryFile = z.infer<typeof SourceCategoryFileSchema>;

/** File name pattern of the source archive. */
export const SOURCE_FILE_PATTERN = /^chapter(\d+)_cat(\d+)\.json$/;
