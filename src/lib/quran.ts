/**
 * Static facts about the Qur'an used only for VALIDATION (not content).
 * Number of ayahs per surah, standard Kufan count (6,236 ayahs).
 */
export const AYAH_COUNTS: readonly number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77,
  227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55,
  78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36,
  25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

export function isValidVerse(surah: number, ayah: number): boolean {
  return Number.isInteger(surah) && Number.isInteger(ayah) && surah >= 1 && surah <= 114 && ayah >= 1 && ayah <= AYAH_COUNTS[surah - 1]!;
}

export function verseKey(surah: number, ayah: number): string {
  return `${surah}:${ayah}`;
}

export function parseVerseKey(key: string): { surah: number; ayah: number } {
  const [s, a] = key.split(':').map(Number);
  return { surah: s!, ayah: a! };
}

/**
 * Parse a user query like "2:153", "2 153", "٢:١٥٣", "۲:۱۵۳" into a verse reference.
 * Returns null when the query is not a reference.
 */
export function parseReferenceQuery(query: string): { surah: number; ayah: number } | null {
  const ascii = query
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .trim();
  const m = ascii.match(/^(\d{1,3})\s*[:.\-/\s]\s*(\d{1,3})$/);
  if (!m) return null;
  return { surah: Number(m[1]), ayah: Number(m[2]) };
}
