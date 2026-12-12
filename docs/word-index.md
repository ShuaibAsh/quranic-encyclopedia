# Word index (pilot)

Volumes 6–8 of the Urdu edition (printed pp. 4125–6604) are *al-Fihris al-Jāmiʿ li-Alfāẓ al-Qurʾān*:
every word form of the Qur'an, grouped by its first letter (not by root), in the book's order, with
its occurrence count, a short Urdu meaning by the author, and every verse where it occurs.

## Data

- Raw, git-ignored: `data/raw/index/NN-<letter>.json`, one file per letter (`letter`, `source`, `entries`
  with `page`, `rasm`, `count`, `meaning.ur`, `refs`).
- `npm run data:import` writes `data/processed/word-index.json`:
  - `word` is the headword taken byte-for-byte from the first cited verse of the source text that contains
    it (pause marks removed); `null` when none of its verses is in the source. The page then shows the
    undiacritised `rasm`.
  - each reference gets a status: `verified` (the word is in the verse), `variant` (a prefix or spelling
    variant is, e.g. ثمرات under الثمرات), `unchecked` (verse not in the source), `notfound` (an issue).
  - the number of references must equal the printed count (issue `word-index-count` otherwise).

## Transcription method (letter ث, 2026-12-12)

1. Vision OCR (`ar-SA`) of each page gives the Arabic lines and references (digits come out reversed).
2. Every page was read by eye: headwords, counts, Urdu meanings, and the references the OCR missed
   (wrapped across lines). The OCR references agree with the manual list in order, 149 of 161.
3. Checked against the source text: 152 of 161 references are verses of the source, all contain the word.

Excerpts printed in the book are not used: verse text always comes from the source data (rule 1).

## Pages

`/{locale}/words/` (the 28 letters, linked when transcribed) and `/{locale}/words/{n}/` (one letter;
entries fold open to their verses, with the word marked and the topics each verse belongs to).
