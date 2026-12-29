# Word index

Volumes 6–8 (Urdu edition: printed pp. 4125–6604) are *al-Fihris al-Jāmiʿ li-Alfāẓ al-Qurʾān*:
every word form of the Qur'an, grouped by its first letter (not by root), in the book's order, with
its occurrence count, a short meaning (in Urdu or English, depending on the edition), and every verse where it occurs.

## Data

- Raw, git-ignored: `data/raw/index/NN-<letter>.json`, one file per letter (`letter`, `source`, `entries`
  with `page`, `pageEn`, `rasm`, `count`, `meaning.ur`, `meaning.en`, `refs`; `sourceEn` when the English
  edition has been transcribed too).
- `npm run data:import` writes `data/processed/word-index.json`:
  - `word` is the headword taken byte-for-byte from a cited verse of the source text that contains it (pause
    marks removed), choosing the token whose vowels are closest to the printed headword (raw `ar`, an unproofread
    OCR reading that is never displayed); `null` when the exact form is in none of its available verses. The page then shows the
    undiacritised `rasm`.
  - each reference gets a status: `verified` (the word is in the verse), `variant` (a prefix or spelling
    variant is, e.g. ثمرات under الثمرات), `unchecked` (verse not in the source), `notfound` (an issue).
    `basmala` marks the book's 1:1 "Basmala" (see below).
  - `printed` keeps the reference as printed when it differs from the one shown (misprint or renumbering).
  - the number of references must equal the printed count (issue `word-index-count` otherwise; the accepted
    gaps are listed in `tests/data.test.ts`).

## Transcription method (letter ث, 2026-12-12)

1. Vision OCR (`ar-SA`) of each page gives the Arabic lines and references (digits come out reversed).
2. Every page was read by eye: headwords, counts, Urdu meanings, and the references the OCR missed
   (wrapped across lines). The OCR references agree with the manual list in order, 149 of 161.
3. Checked against the source text: 152 of 161 references are verses of the source, all contain the word.

4. English edition (vol. VI, pp. 763–773), 2026-12-25: glosses, counts and references transcribed by eye,
   independently, then compared: the 57 headwords and 161 references are the same in both editions.
   Note: in the English edition the left column comes first.

## Letter ظ (2026-12-25), English edition first

A test of semi-automatic transcription: English vol. VII, pp. 541–559, 78 headwords, 372 references.

1. `scripts/word-index/column-ocr.swift` renders each column on its own at high resolution and reads it with
   Vision `ar-SA`: verse excerpts, surah names, references and English glosses all come out in one pass.
2. `scripts/word-index/parse.py` rebuilds the entries and flags: a printed count that differs from the
   references found, a surah name that does not match its number, an excerpt that does not match the
   source verse, a verse number that does not exist.
3. For this test every page was also read by eye, independently. The OCR had missed 7 references and misread
   4; **all 11 are flagged**: the missed ones by the printed count, the misread ones by an impossible verse
   number (e.g. 22:171), a check added after this test. Six glosses needed a small correction (e.g.
   "Camopies"), and only reading them reveals that. References whose verse is not in the source (30 here)
   cannot be compared with its text, so they need a look at the page.
4. The references were compared with the Urdu edition (vol. 7): the same 372.

Printing errors common to both editions: الظلمين announces 91 but lists 90 (61:7 seems to be the missing one;
not added); under ظننتم, 41:23 is printed 14/23 (corrected, logged as `word-index-ref-corrected`).
3:159 (فظًّا) is not in the English index. The Urdu glosses of this letter are not transcribed yet: Urdu pages
show the English ones and say so.

Glosses are kept as printed, including the English edition's "Sāliḥ" (elsewhere "Ṣāliḥ"); its honorific
sign is written out as "[peace be upon him]".

Excerpts printed in the book are not used: verse text always comes from the source data (rule 1).

## Letters ج to ق (2026-12-25), English volume 7

Sixteen letters (ج 235 headwords, ح 317, خ 265, د 131, ذ 98, ر 313, ز 114, س 358, ش 181, ص 205, ض 65, ط 111, ع 425,
غ 136, ف 218, ق 340: 3,512 headwords, 17,138 references). ج starts in vol. 6 and ق ends in vol. 8; both are complete.

**Not every page was read by eye.** The OCR (same method as ظ) was checked as follows, and only what a check flagged was
looked at on the page:

- printed count against references listed; verse excerpt and surah name against each reference; order of references;
- every reference against an OCR of the Urdu edition;
- headword against the cited verses; headwords whose verses are all missing from the source: all looked at;
- English glosses: spell-checked against a second, English-language OCR reading; differences, unknown words, proper
  names and brackets looked at. A wrong but plausible English word could still have slipped through.

Scripts: `scripts/word-index/batch/` (`build` → `gloss` → `ur` → `align` → `final` → `write`; run from the repository root
with `WORD_INDEX_WORK` set to the folder holding the OCR output). The decisions taken by eye are in the git-ignored
`data/raw/index/work/vol7-decisions.py`.

### Printing errors corrected (recorded here only: the site shows no editorial notes, owner's decision 2026-12-26)

| Headword | Printed | Read as |
| --- | --- | --- |
| خسروا | 7:35 | 7:53 |
| خلقكم | 21:41 (reversed) | 41:21 |
| الخيرات | 21:7 | 21:73 |
| الدنيا | 14:3 | 14:27 |
| الساجدون | 9:12 | 9:112 |
| صالحا | 7:189 (second) | 7:190 |
| عمل | 97:16 (reversed) | 16:97 |
| فعلتم | 89:12 (reversed) | 12:89 |
| بقوة | 11:52 | 9:69 |

### Kept as printed

- Counts that differ from the references listed (17 headwords, e.g. قال 529/528, القربى 16/13, قومها 9/11): recorded here only, not on the site.
- Several references with no printed count: the count shown is the number of references (raw `uncounted`).
- References whose verse does not contain the word: 37:168 (عندنا) under بالعباد, 70:9 (كالعهن) under بعهدهم, 12:51
  (راودتن) under ران, and the inflected forms 7:13, 7:119, 12:32 under صاغرون. (2:65 does contain خاسئين, in a spelling the
  matcher does not recognise: it is shown without a mark.)
- حسير (67:4) listed under خ; English misspellings ("accross", "vigilint", "seperated", "apparant", "infront", "Begger",
  "safegaurd", "hopless").

## Letters ا ب ت and ك to ي (2026-12-26), English volumes 6 and 8

The last ten letters: 7,927 headwords, 29,608 references (headwords/references: ا 2272/11590, ب 305/1051, ت 1251/2915, ك 239/1489, ل 110/366, م 1059/3543, ن 668/2137, ه 82/290, و 231/710, ي 1710/5517). The index now has its
28 letters: 11,574 headwords, 47,279 references.

Same method and same limits as volume 7: **not every page was read by eye**, only what a check flagged. English glosses only.
Scripts: `scripts/word-index/batch-vol6-8/`; decisions taken by eye: git-ignored `data/raw/index/work/vol6-8-decisions*.py`
and `vol6-8-write.py`.

### Printing errors corrected

| Headword | Printed | Read as |
| --- | --- | --- |
| امنوا | 4:175 | 4:173 |
| باذنه | 2:225 | 2:255 |
| الاقربين | 2:80 | 2:180 |
| اقعدوا | 9:46 | 9:5 |
| الله | 9:116 | 9:112 |
| البينت | 10:14 | 10:15 |
| بيوتهم | 43:44 | 43:34 |
| تذكرون | 45:43 | 45:23 |
| تهتدوا | 24:135 | 24:54 |
| بالكفرين | 5:53 | 5:54 |
| مستقرا | 25:66 | 25:76 |
| المسجد | 31:7 (reversed) | 7:31 |
| يمعشر | 55:35 | 55:33 |
| المليكه | 78:33 | 78:38 |
| ملومين | 70:23 | 70:30 |
| المنكر | 9:72 | 9:67 |
| نصرهم | 36:76 | 36:75 |
| نوح | 26:71 (reversed) | 71:26 |
| يحملون | 40:5 | 40:7 |
| يخافون | 24:37 | 24:50 |
| يري | 2:156 | 2:165 |
| يشاون | 50:50 | 50:35 |
| يصروا | 3:134 | 3:135 |
| يكيدون | 15:86 (reversed) | 86:15 |

### Kept as printed

- Counts that differ from the references listed: 48 headwords (e.g. اللهُ 873/969, اللهَ 523/579, اللهِ 882/962, اليم 85/58).
- Excerpt and reference that disagree, when the verse cited does contain the word: the reference is kept (الأنعام 47:12, printed
  with the text of 47:1; يوقنون 52:36; أفواههم 36:65).
- Verses that do not contain the word: 41:16 (أخزى) under الأخرى, 26:14 under وجدنا.
- Incomplete brackets: 24:27 under بيوتكم, printed "[]", and 3:173 under إيمانا, printed without its closing part.
- تجتنبوا listed under ك; English misspellings ("accross", "succesful", "adultry", "I dols", "Ilijah", "date plam", "burried"…).

### Matching

The source splits some words (وَ جِلَتْ, مُدْهَآ مَّتٰنِ) or spells them otherwise (اَفْـِٕدَة, نَاٰ): `headwordHits` in
`src/lib/normalize.ts` joins the halves, and the raw field `alsoWritten` lists the other spellings. Neither changes any
displayed text.

### Al-Fātiḥa

The book counts the Basmala as verse 1; the source text starts at al-Ḥamd. References are shown with the source's numbers,
with the printed one beside them (book 1:4 → source 1:3; صراط الذين, book 1:7 → source 1:6). The Basmala itself, cited under
الرحمن and الرحيم, is shown as such and not linked. Under الحمد the book itself prints 1:1.

## Pages

English pages show the English gloss, Urdu pages the Urdu one, Arabic pages both (the book has no Arabic
gloss). The filter searches headwords and both glosses.

`/{locale}/words/` (the 28 letters, linked when transcribed) and `/{locale}/words/{n}/` (one letter;
entries fold open to their verses, with the word marked and the topics each verse belongs to).
The verses are HTML fragments (`/{locale}/words/{n}/{part}/`, about 60 references each) fetched when an entry is opened;
an entry with more verses than that is spread over several fragments, loaded with a "Show more verses" button;
without JavaScript, or if the fetch fails, the linked references are shown.

## From a verse to the index

- Words of a verse that have an entry open a card (`src/components/WordSheet.astro`): meaning, number of occurrences, a few other
  verses, and the link to all of them. The "Words" button lists all the entries of the verse (keyboard and screen-reader route).
- `src/lib/word-links.ts` decides which word belongs to which entry. It compares vowels first (الله has three entries by case), then
  spelling. Doubtful cases give no link. About 43,000 of 80,000 words are linked; most others are particles and pronouns, which the
  book does not list as such. A word with several entries (about 60 cases) shows them all.
- The pages only carry the positions (`data-w`). The cards come from `/word-cards/{surah}/{ten}.json`, fetched when a word is touched.
- The uses explained on the index page are those of the book's preface (English edition, vol. I, pp. 18-19); water, fire and river
  are its own examples.
