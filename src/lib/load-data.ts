/** Loads the processed dataset (build time / scripts only). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Dataset, Verse } from '../schemas/processed.ts';

const ROOT = join(import.meta.dirname, '../..');

export function loadDataset(root = ROOT): { dataset: Dataset; verses: Verse[] } {
  const dataset = JSON.parse(readFileSync(join(root, 'data/processed/dataset.json'), 'utf8')) as Dataset;
  const verses = JSON.parse(readFileSync(join(root, 'data/processed/verses.json'), 'utf8')) as Verse[];
  return { dataset, verses };
}
