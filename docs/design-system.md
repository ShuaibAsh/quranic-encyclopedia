# Design system

Tokens are CSS variables in `src/styles/global.css`, exposed to Tailwind via `@theme`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--c-bg` | #FAF9F6 | #101A16 | Page background |
| `--c-surface` | #FFFFFF | #15221D | Cards, inputs |
| `--c-text` | #1B2924 | #E6ECE8 | Body text |
| `--c-muted` | #5B6B62 | #9AABA2 | Secondary text (AA contrast) |
| `--c-primary` | #103C31 | #A9D4C3 | Headings, active states |
| `--c-accent` | #C5A572 | #C5A572 | Thin rules, ornaments only |
| `--c-accent-text` | #7D6235 | #D6BD8F | Gold used as text (AA) |

Typography (self-hosted via Fontsource, OFL licences, no third-party requests):

- Latin UI: Inter; editorial headings: Source Serif 4.
- Arabic UI: Noto Sans Arabic; Arabic headings and titles: Noto Naskh Arabic.
- Urdu: Noto Nastaliq Urdu (line-height ≥ 2).
- Quranic text: Noto Naskh Arabic, `.quran` class, size controlled by `--quran-size` (reader preference).
  The source uses Indo-Pak orthography. The Urdu pages show verses and Quranic words in **QE IndoPak**
  (`src/assets/fonts/qe-indopak.woff2`), a modified DigitalKhatt IndoPak (OFL 1.1, licence in `public/fonts/OFL.txt`).
  Rebuild it with `scripts/build-indopak-font.py`, which lists every change. The text itself is untouched.

Principles: generous whitespace, editorial lists rather than cards, 1px lines, no shadows except dropdowns, no decorative motion.
Classes: `.h-display`, `.eyebrow`, `.chip`, `.btn-ghost`, `.index-list`, `.quran`, `.translation`, `.t-ar/.t-ur/.t-en` (mixed-script spans).
- Words of a verse carry no underline: it would run into the vowel signs. A hover tint, a one-time tip above the verses and the
  "Words" button show that they open.
