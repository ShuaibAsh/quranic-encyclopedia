/**
 * Search-only normalisation (indexes and queries). NEVER applied to displayed text.
 * Handles Arabic/Urdu diacritics, tatweel, letter variants, Arabic-Indic digits,
 * Latin accents and apostrophes.
 */
export function normalizeForSearch(input: string): string {
  return input
    .normalize('NFKD')
    // Arabic diacritics, Quranic marks, superscript alef
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭ࣓-ࣿ]/g, '')
    .replace(/ـ/g, '') // tatweel
    .replace(/[آأإٱٲٳ]/g, 'ا') // alef variants → ا
    .replace(/[ىیےيې]/g, 'ی') // ya variants (ى ي ے) → ی
    .replace(/[كک]/g, 'ک') // kaf ك → ک
    .replace(/[هہھە]/g, 'ہ') // ha variants → ہ
    .replace(/ة/g, 'ہ') // ta marbuta → ہ
    .replace(/[ؤ]/g, 'و') // ؤ → و
    .replace(/[ئ]/g, 'ی') // ئ → ی
    .replace(/ء/g, '') // hamza
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[̀-ͯ]/g, '') // Latin accents
    .toLowerCase()
    .replace(/[’'`ʿʾ]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
