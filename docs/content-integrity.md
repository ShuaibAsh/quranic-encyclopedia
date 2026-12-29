# Content integrity

## What the import does to the source

| Field | Transformation | Why |
|---|---|---|
| `ar_text_erab` (Quran) | **None.** Empty string → `null` (shown as "missing"). | Sacred text; enforced by a byte-equality test. |
| `en_text` | HTML entities decoded (12 verses). | Export artefact. |
| `ur_text` | `<br>` → newline (24 verses); entities decoded. | Export artefact; the break separates an alternative reading "(یا:- …)". |
| Titles | Entities decoded, whitespace collapsed and trimmed. | Export artefacts (~300 titles). |
| Order | Preserved: file order (chapter, category number), then JSON order. Duplicate verses inside a topic are kept. | Scholarly classification. |

Nothing is added: no chapter titles, no descriptions, no translations, no commentary.

## Display rules

- Quranic text is rendered as text (never `set:html`), `lang="ar"`, `dir="rtl"`, in a font supporting Indo-Pak marks.
- A stop sign written after a space is kept on the line of its word (`src/components/QuranText.astro`): the text is only wrapped in a span, its characters do not change (`tests/verse-text.test.ts`).
- The script is **Indo-Pak**; it is never converted to Uthmani.
- Missing content is labelled explicitly ("missing from the source data").
- A topic title missing in the page language falls back to another language, marked with its `lang` attribute.

## Search

`src/config/search-synonyms.json` lists search equivalences (wudu → ablution, riba → usury). They only decide which titles are proposed; no title, verse or translation is changed, and the results page says when a typing error was corrected. The list is to be reviewed by the owner.

Normalisation (diacritics, tatweel, alef/ya/kaf/ha variants, Arabic-Indic digits) is applied to the index and the query only.
A valid reference absent from the dataset is reported as "not indexed in the available encyclopedia data", never as non-existent.

## Verse notes

The source translations keep the marks of the book's footnotes (`*`, `٭`, `(1)`) but not the footnotes. They are transcribed from the
page images of both printed editions in `data/raw/supplement/verse-notes.json` (volume and printed page for each) and shown under the
translation (`src/components/VerseNotes.astro`): 43 verses, 44 English and 33 Urdu notes. The translations are unchanged.

- When a note is printed several times, one printing is kept. Italics are not reproduced; honorific emblems are written out.
- Printed slips are kept: English 7:188 cites "24:81" for 81:24; Urdu 89:3 has "وگی".
- 10:26, 20:1, 36:1 and 85:10 have a printed note but no mark in the source: the note is shown without a mark.
- Marks with no note in the printed volumes. English: 2:9, 2:58, 23:12, 28:85, 33:37. Urdu: 2:9, 20:121, 24:11, 28:85, 33:37, 47:19,
  52:48, 53:8, 53:13, 53:16, 63:5, 90:3, 93:6, 93:7, 93:8.
- Notes that only give the source of a quotation in the chapters' commentary are left out: that commentary is not on the site.
