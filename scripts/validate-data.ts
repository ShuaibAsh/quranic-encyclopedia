/**
 * Validates data/processed against the schemas and checks referential integrity.
 * Exits with code 1 on any hard error.
 */
import { z } from 'zod';
import { DatasetSchema, VerseSchema } from '../src/schemas/processed.ts';
import { loadDataset } from '../src/lib/load-data.ts';
import { isValidVerse } from '../src/lib/quran.ts';

const { dataset, verses } = loadDataset();
const errors: string[] = [];

const ds = DatasetSchema.safeParse(dataset);
if (!ds.success) errors.push(...ds.error.issues.slice(0, 20).map((i) => `dataset: ${i.path.join('.')} ${i.message}`));
const vs = z.array(VerseSchema).safeParse(verses);
if (!vs.success) errors.push(...vs.error.issues.slice(0, 20).map((i) => `verses: ${i.path.join('.')} ${i.message}`));

const unique = <T>(arr: T[], label: string) => {
  const seen = new Set<T>();
  for (const v of arr) {
    if (seen.has(v)) errors.push(`duplicate ${label}: ${String(v)}`);
    seen.add(v);
  }
  return seen;
};

const chapterIds = unique(dataset.chapters.map((c) => c.id), 'chapter id');
const categoryIds = unique(dataset.categories.map((c) => c.id), 'category id');
const topicIds = unique(dataset.topics.map((t) => t.id), 'topic id');
const verseKeys = unique(verses.map((v) => v.key), 'verse key');

const topicById = new Map(dataset.topics.map((t) => [t.id, t]));

for (const c of dataset.chapters) {
  for (const id of c.categoryIds) if (!categoryIds.has(id)) errors.push(`chapter ${c.id} → unknown category ${id}`);
  for (const id of c.directTopicIds) if (!topicIds.has(id)) errors.push(`chapter ${c.id} → unknown topic ${id}`);
}
for (const cat of dataset.categories) {
  if (!chapterIds.has(cat.chapterId)) errors.push(`category ${cat.id} → unknown chapter ${cat.chapterId}`);
  for (const id of cat.topicIds) if (topicById.get(id)?.categoryId !== cat.id) errors.push(`category ${cat.id} ↔ topic ${id} mismatch`);
}
let associations = 0;
for (const t of dataset.topics) {
  if (!chapterIds.has(t.chapterId)) errors.push(`topic ${t.id} → unknown chapter ${t.chapterId}`);
  if (t.categoryId !== null && !categoryIds.has(t.categoryId)) errors.push(`topic ${t.id} → unknown category ${t.categoryId}`);
  for (const k of t.verses) {
    associations++;
    if (!verseKeys.has(k)) errors.push(`topic ${t.id} → unknown verse ${k}`);
  }
}
for (const v of verses) {
  if (!isValidVerse(v.surah, v.ayah)) errors.push(`invalid verse ${v.key}`);
  for (const id of v.topicIds) if (!topicById.get(id)?.verses.includes(v.key)) errors.push(`reverse index ${v.key} → topic ${id} broken`);
}
// Every association appears in the reverse index.
const verseByKey = new Map(verses.map((v) => [v.key, v]));
for (const t of dataset.topics) for (const k of t.verses) if (!verseByKey.get(k)?.topicIds.includes(t.id)) errors.push(`reverse index missing ${k} → ${t.id}`);

if (associations !== dataset.meta.counts.associations) errors.push(`association count ${associations} ≠ meta ${dataset.meta.counts.associations}`);
const sumTopics = dataset.chapters.reduce((s, c) => s + c.topicCount, 0);
if (sumTopics !== dataset.topics.length) errors.push(`chapter topic counts ${sumTopics} ≠ ${dataset.topics.length}`);

if (errors.length) {
  console.error(`✗ ${errors.length} validation error(s):\n` + errors.slice(0, 50).join('\n'));
  process.exit(1);
}
console.log(`✓ Data valid: ${dataset.chapters.length} chapters, ${dataset.categories.length} categories, ${dataset.topics.length} topics, ${associations} associations, ${verses.length} verses.`);
