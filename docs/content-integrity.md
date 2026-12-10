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
- The script is **Indo-Pak**; it is never converted to Uthmani.
- Missing content is labelled explicitly ("missing from the source data").
- A topic title missing in the page language falls back to another language, marked with its `lang` attribute.

## Search

Normalisation (diacritics, tatweel, alef/ya/kaf/ha variants, Arabic-Indic digits) is applied to the index and the query only.
A valid reference absent from the dataset is reported as "not indexed in the available encyclopedia data", never as non-existent.
