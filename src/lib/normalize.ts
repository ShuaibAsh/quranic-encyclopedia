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

const dropAlif = (s: string) => s.replace(/ا/g, '');

/**
 * Word-index matching. How a verse token relates to a headword listed under `letter`:
 * 'exact' = same word (long alif and attached particles such as و ف ب ل ال aside), 'loose' = contains it
 * or spells it the Quranic way (رحمت for رحمة, سيمىٰهم for سيماهم).
 */
export function matchHeadword(token: string, rasm: string, letter: string): 'exact' | 'loose' | null {
  const l = normalizeForSearch(letter);
  const alif = l === 'ا';
  const stem = (s: string) => {
    const n = normalizeForSearch(s);
    // Under alif the first alif belongs to the word: only particles and the article standing before one are set aside.
    if (alif) {
      const w = n.replace(/^[وفبلکس]*(?:ال|ل)?(?=ا.)/, '');
      return w.startsWith(l) ? l + dropAlif(w) : dropAlif(w);
    }
    const at = n.indexOf(l);
    return dropAlif(at > 0 && /^[وفبلکاس]+$/.test(n.slice(0, at)) ? n.slice(at) : n);
  };
  const a = stem(token);
  const b = stem(rasm);
  if (!a || !b) return null;
  if (a === b) return 'exact';
  if (a.includes(b) && (!alif || b.length > 2)) return 'loose';
  // Spellings of the source: dagger alif on ya, subscript alif for a long i, sad read as sin, final ta.
  const respell = (s: string) => stem(s.replace(/ٰ[ىی]|[ىی]ٰ/g, 'ا').replace(/ٖ/g, 'ی').replace(/ص(?=[ً-ْ]*ۜ)/g, 'س')).replace(/ہ$/, 'ت');
  if (respell(token) === respell(rasm)) return 'loose';
  // Wasl alif not written (وَسْـَٔلُوا), vocative ya joined to the word, article or particle beginning with the letter itself.
  const variants = (s: string) => {
    const n = normalizeForSearch(s);
    const out = [stem(s)];
    if (alif) out.push(dropAlif(stem(s)).replace(/^[وف](?=..)/, ''));
    for (const m of [/^ی/, /^[وف]?[بلک]/, /^[وفبلک]*ال/, /^لل/]) if (l !== 'ی' && n.replace(m, '').startsWith(l) && n.replace(m, '').length > 1) out.push(stem(n.replace(m, '')));
    return out.filter((x) => x.length > 1);
  };
  const vb = variants(rasm);
  return variants(token).some((x) => vb.includes(x)) ? 'loose' : null;
}

/**
 * Where a headword stands among the words of a verse (positions). 'exact' hits win over 'loose' ones. Also finds headwords
 * the source splits in two (وَ جِلَتْ, لَا سْتَكْثَرْتُ: both halves are returned) and its other spellings, listed in `also`.
 */
export function headwordHits(tokens: string[], rasm: string, letter: string, also: string[] = []): { level: 'exact' | 'loose' | null; at: number[] } {
  const m = tokens.map((t) => matchHeadword(t, rasm, letter));
  for (const level of ['exact', 'loose'] as const) if (m.includes(level)) return { level, at: m.flatMap((x, i) => (x === level ? [i] : [])) };
  const key = dropAlif(normalizeForSearch(rasm));
  const split = tokens.flatMap((t, i) => {
    if (i + 1 === tokens.length) return [];
    const joined = t + tokens[i + 1]!;
    const particle = /^[وفبلک]?ا?$/.test(normalizeForSearch(t));
    return dropAlif(normalizeForSearch(joined)) === key || (particle && matchHeadword(joined, rasm, letter) === 'exact') ? [i, i + 1] : [];
  });
  if (split.length) return { level: 'loose', at: split };
  const forms = also.map(normalizeForSearch);
  const at = tokens.flatMap((t, i) => (forms.includes(normalizeForSearch(t)) ? [i] : []));
  return { level: at.length ? 'loose' : null, at };
}
