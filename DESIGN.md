---
name: Quranic Encyclopedia
description: The Quran organised by theme, after al-Mawsūʿa al-Qurʾāniyya by Dr Muhammad Tahir-ul-Qadri, in English, Urdu and Arabic.
colors:
  primary: "#17787e"
  primary-pressed: "#11636a"
  on-primary: "#ffffff"
  accent: "#2ca4ab"
  tint: "#e8f5f6"
  notice: "#8a5a00"
  ink: "#1f2125"
  muted: "#5e636b"
  line: "#e6e8eb"
  line-strong: "#d5d9de"
  bg: "#ffffff"
  surface: "#ffffff"
  sunken: "#f6f7f8"
  dark-bg: "#121417"
  dark-surface: "#1a1d21"
  dark-sunken: "#0e1013"
  dark-tint: "#1b3235"
  dark-ink: "#e8eaed"
  dark-muted: "#a0a6ae"
  dark-line: "#2a2e34"
  dark-line-strong: "#383d44"
  dark-primary: "#5cc8ce"
  dark-primary-pressed: "#7ad3d8"
  dark-on-primary: "#0f1b1c"
  dark-notice: "#e5b567"
typography:
  display:
    fontFamily: "Noto Sans Variable, Noto Sans, system-ui, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  display-home:
    fontFamily: "Noto Sans Variable, Noto Sans, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Noto Sans Variable, Noto Sans, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Noto Sans Variable, Noto Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Noto Sans Variable, Noto Sans, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
  quran:
    fontFamily: "Noto Naskh Arabic, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 2.25
    letterSpacing: "0.06em"
    fontFeature: "kern, liga, calt"
  arabic-ui:
    fontFamily: "Noto Sans Arabic, Noto Naskh Arabic, sans-serif"
    fontSize: "1.04rem"
    fontWeight: 400
    lineHeight: 1.9
  urdu:
    fontFamily: "Noto Nastaliq Urdu, Noto Naskh Arabic, serif"
    fontSize: "1.06rem"
    fontWeight: 400
    lineHeight: 2.1
rounded:
  focus: "8px"
  tile: "10px"
  row: "12px"
  card: "16px"
  pill: "999px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "40px"
  card-pad: "20px"
  card-pad-lg: "28px"
  container: "76rem"
  measure: "48rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
    padding: "0 1.4rem"
    height: "2.75rem"
  button-primary-hover:
    backgroundColor: "{colors.primary-pressed}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.35rem 0.85rem"
  button-outline-hover:
    backgroundColor: "{colors.sunken}"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "0.4rem 0.8rem"
  button-ghost-current:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
  button-icon:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "2.4rem"
  search-field-lg:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    height: "4rem"
    padding: "0 0.6rem 0 1.5rem"
  search-field-sm:
    backgroundColor: "{colors.sunken}"
    rounded: "{rounded.pill}"
    height: "2.5rem"
    padding: "0 0.95rem"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  panel:
    backgroundColor: "{colors.sunken}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad-lg}"
  num-tile:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.tile}"
    size: "2.25rem"
  logo-tile:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.tile}"
    size: "2.25rem"
  count-pill:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.65rem"
  ref-pill:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.7rem"
  chip:
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "0.05rem 0.55rem"
  lang-switch-current:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
    height: "1.75rem"
  row-link:
    rounded: "{rounded.row}"
    padding: "0.8rem 1rem"
  row-link-current:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
---

# Design System: Quranic Encyclopedia

## Overview

**Creative North Star: "The Clear Index"**

This is the category standard played straight: a clean, modern Quran web app held to the craft of Quran.com, not a catalog world and not a reinterpretation. The owner chose the canon on purpose. Its job is to get a person from a word to the verses that speak about it in as few steps as possible, so search is the front door and every other surface is a well-lit index of the scholar's hierarchy (chapters, categories, topics, verses). The interface recedes; the Quranic Arabic leads.

The world is white ground with cool grey hairlines, near-black ink, and a single teal voice used for actions, links, selection and counts. Depth is soft and quiet: bordered cards with a faint diffuse shadow that lifts one pixel on hover. Everything interactive outside cards is a pill (search, buttons, navigation, language switch, counts, verse references). Numbered tiles carry position in the hierarchy. Dark mode is a deep neutral charcoal with a brighter teal, never green.

Three scripts are first-class: Latin UI in Noto Sans, Arabic in Noto Naskh Arabic (Quran text) and Noto Sans Arabic (Arabic UI), Urdu in Noto Nastaliq Urdu. Each script gets its own line-height and alignment rather than inheriting Latin metrics, and RTL is a full mirror, including directional icons. The confirmed visual rejection is the incumbent dark-green-and-gold "Islamic" look.

**Key Characteristics:**
- One teal accent on white; tint for selected and hover, filled teal only for the primary action and the current language.
- Pill geometry for every control; 16px cards; 10px number tiles.
- Soft, diffuse elevation that responds to hover; flat sunken panels for secondary blocks.
- Quran text in Naskh at 1.75rem, line-height 2.25, never restyled beyond size.
- Script-aware metrics for Urdu Nastaliq and Arabic, full RTL mirroring.

## Colors

A restrained neutral palette with one teal voice, split into a text-safe teal and a brighter decorative teal.

### Primary
- **Deep Reading Teal** (primary): links, filled buttons, the current language, count and reference pill text, the logo tile. Darkened for 5.2:1 on white so it can carry text.
- **Pressed Teal** (primary-pressed): hover and pressed state of filled buttons only.
- **Bright Lagoon Teal** (accent): focus rings, the search focus halo, hovered card borders, selection and search-hit highlights. Decoration and rings only; never body text.
- **Teal Mist** (tint): background of selected navigation, current row, number tiles, count pills, reference pills, the on-state of bookmarks, and the home hero glow.

### Secondary
- **Ochre Notice** (notice): the only non-teal hue, reserved for integrity notices such as missing title, missing Arabic, missing translation, and the preview-build line in the footer.

### Neutral
- **Ink** (ink): headings, Quran text, body copy.
- **Slate Muted** (muted): secondary text, metadata, ghost buttons at rest, breadcrumbs.
- **Hairline** (line): card borders, dividers, list separators, outline buttons.
- **Firm Hairline** (line-strong): hovered outline buttons, scrollbar thumb.
- **Paper White** (bg, surface): page ground and card surface are the same white; cards separate by border and shadow, not by tone.
- **Sunken Grey** (sunken): panels, footer, the compact header search field, hover fill for rows and ghost buttons.

Dark mode swaps every neutral for the `dark-*` tokens (deep charcoal ground #121417, slightly raised surface, darker sunken) and the teal for a brighter `dark-primary` with dark text on filled teal. Notice ochre lightens to `dark-notice`.

### Named Rules
**The One Teal Rule.** Teal is the only interactive hue. Filled teal appears on at most the primary action and the current-language pill in any viewport; everything else that is selected uses Teal Mist with teal text.

**The Two Teals Rule.** Text and fills use Deep Reading Teal; rings, highlights and borders use Bright Lagoon Teal. Never set text in the bright teal on white.

**The Missing Is Ochre Rule.** Missing source data is shown, never hidden or invented, and it is always marked in Ochre Notice so a reader can tell absence from content.

## Typography

**Display Font:** Noto Sans Variable (with Noto Sans, system-ui)
**Body Font:** Noto Sans Variable
**Quran Font:** Noto Naskh Arabic
**Arabic UI Font:** Noto Sans Arabic (with Noto Naskh Arabic)
**Urdu Font:** Noto Nastaliq Urdu (with Noto Naskh Arabic)

**Character:** One sober sans voice for the interface, where weight alone carries rank, set against the traditional Naskh of the Quranic text and the calligraphic Nastaliq of Urdu. The UI stays neutral so the scripture carries all the ornament.

### Hierarchy
- **Display** (700, 1.75rem mobile to 2.4rem desktop, 1.15, -0.02em, balanced): page titles on topic, verse, search, bookmarks, about. The home heading runs 2rem to 3rem.
- **Headline** (700, 1.3rem, 1.3, -0.01em): section headings such as "Popular themes" and the chapter list.
- **Body** (400, 1rem, 1.6): interface copy. Translations run at about 1.02rem, relaxed leading; Urdu translations at 1.08rem. Reading columns cap at 48rem.
- **Label** (600, 0.78rem, tabular numerals): count pills, verse references (0.85rem), metadata. Never uppercase, never tracked out.
- **Quran** (Naskh 400, 1.75rem default, line-height 2.25, word-spacing 0.06em, right-aligned, isolated): every verse. Readers can change the size through the reading preferences, which set the same variable.

In Urdu pages the display face becomes Nastaliq 700 at line-height 2; in Arabic pages it becomes Naskh 600 at line-height 1.6. Letter-spacing is always 0 in Arabic scripts.

### Named Rules
**The Untouched Text Rule.** Quranic Arabic is rendered exactly as sourced, as plain text, in Naskh. Typography may change its size and line-height; nothing may alter its characters, weight or shaping.

**The Script Metrics Rule.** Each script sets its own line-height (Latin 1.6, Arabic UI 1.9, Urdu 2.1, Quran 2.25). Nastaliq sits low in its tall line box, so inline icons inside Urdu buttons drop 0.3em to its visual centre, and Urdu pills and fields get extra height rather than clipped descenders.

**The Weight Carries Rank Rule.** Hierarchy comes from weight and size in one family. No second display face, no uppercase labels, no eyebrow text above headings.

## Layout

A centred container (max 76rem) with gutters of 16px, 24px from 640px and 40px from 1024px. The header is a sticky 4.25rem bar on a 95% translucent ground with backdrop blur: logo tile and name, pill navigation (from 1024px), a compact search field centred (from 768px, hidden on home and search), the language pill switch, theme button, and a menu sheet below 1024px.

Home opens with a centred hero on a faint teal radial glow: Arabic book name in teal, display heading, author line, a 45rem search pill, then a row of counts. Below sit a card grid of popular themes (1, 2 then 4 columns) and the 30 chapters as numbered-tile cards (2 then 3 columns). Topic pages use a two-column reading layout from 1024px (fluid main plus a 19rem sticky sibling list); below that the sibling list collapses into a disclosure card. Verse cards stack in a single column with 16px gaps. Section spacing is generous (64px between home sections, 96px before the footer).

**The Front Door Rule.** Search is reachable from every page in one step: the large pill on home, the compact field in the header from 768px, an icon button to the search page on phones.

## Elevation & Depth

A light, hybrid system. Cards sit on white with a hairline border and an almost invisible diffuse shadow; linked cards lift one pixel and deepen their shadow on hover. Secondary blocks (footer, about panel) are flat and sunken instead of raised. The large search pill and the mobile menu float with the strongest shadow. In dark mode shadows turn to plain black and matter less; borders do the work.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 1px 2px rgba(31,33,37,0.04), 0 2px 8px rgba(31,33,37,0.04)`): every card at rest.
- **Card lift** (`box-shadow: 0 2px 4px rgba(31,33,37,0.04), 0 10px 24px rgba(31,33,37,0.08)`): hovered linked cards, with a 1px rise.
- **Pop** (`box-shadow: 0 8px 28px rgba(31,33,37,0.1)`): the home search pill, the mobile menu sheet, the search results popover.
- **Focus halo** (`box-shadow: 0 0 0 4px` bright teal at 18%): search fields on focus.

### Named Rules
**The Soft Lift Rule.** Shadows are diffuse and low-opacity, never hard or offset. Elevation is a response: a card deepens only when it is a link and is hovered.

## Shapes

Two corner families: the pill (999px) for every control, field, count and reference, and the soft rectangle for containers (16px cards and panels, 12px list rows, 10px number and logo tiles, 8px focus outlines). Borders are 1px hairlines. Icons are single-weight stroke glyphs drawn inline as SVG (stroke 2 to 2.2, round caps), 13 to 18px.

## Components

### Buttons
Calm, rounded, and quiet until they matter.
- **Shape:** full pill (999px).
- **Primary:** filled Deep Reading Teal with white text, 2.75rem tall, 1.4rem side padding, 600 weight; 2.9rem inside the large search pill. One per view.
- **Hover / Focus:** background shifts to Pressed Teal over 150ms; focus is a 2px bright-teal outline offset 2px.
- **Outline:** white with a hairline border, ink text, 0.85rem; hover firms the border and fills sunken grey. Used for verse actions (copy, share, bookmark).
- **Ghost:** borderless muted text; hover fills sunken grey; the current page is Teal Mist with teal text. Used for header navigation and secondary links.
- **Icon:** 2.4rem round, hairline border, for search, theme and menu.
- **Bookmark on:** the outline button switches to Teal Mist with teal text and no border.

### Chips
- **Count pill:** Teal Mist with teal 600 label text, tabular numerals; shows verse and topic counts on cards and page headers.
- **Reference pill:** Teal Mist with teal text, verse reference such as 2:153, always LTR; hover deepens the tint. Links to the verse page.
- **Chip:** hairline-bordered muted micro label for secondary metadata.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** surface white (dark: raised charcoal).
- **Shadow Strategy:** card rest, card lift on hover for links (see Elevation & Depth).
- **Border:** 1px hairline; hovered link cards mix 45% bright teal into the border.
- **Internal Padding:** 20px, 28px for verse cards on desktop; 12 to 16px for chapter tiles.
- **Panel:** sunken grey, 16px corners, no border or shadow, 28 to 40px padding.

### Inputs / Fields
- **Large search (home, search page):** white pill, 4rem tall (3.5rem on phones, 4.4rem in Urdu), hairline border, pop shadow, search icon at the start and the teal Search button inside at the end.
- **Compact search (header):** 2.5rem sunken pill without border; turns white on focus.
- **Focus:** border becomes bright teal plus a 4px teal halo at 18%; no outline inside the field.

### Navigation
- **Header nav:** ghost pills; current section in Teal Mist.
- **Language switch:** a bordered pill track holding EN / اردو / عربي, each label in its own script; the current one is filled teal.
- **Rows:** list links with 12px corners, sunken hover, Teal Mist and teal 600 text for the current row; used in the mobile menu and sibling-topic lists.
- **Breadcrumbs:** small muted trail with mirrored chevrons, current item in ink, long labels truncated.
- **Prev / Next:** a two-card grid at the end of a page, label above the title, arrows that mirror in RTL.

### Verse Card (signature)
The unit of the product. A card with a header row (reference pill plus surah name in Arabic, English name on English pages), the Quran text in Naskh, the translation for the page language below it, then a hairline-divided footer of outline actions (copy, share, bookmark) and, on topic pages, a teal ghost link to the other topics that cite the verse. Missing Arabic or translation is shown in Ochre Notice.

### Number Tile (signature)
A 2.25rem rounded square in Teal Mist with the chapter or position number in teal 700 tabular numerals. The logo tile is the same shape filled teal with the Arabic letter م.

## Do's and Don'ts

### Do:
- **Do** keep teal the only interactive hue: Deep Reading Teal (#17787e) for text and fills, Bright Lagoon Teal (#2ca4ab) for rings and highlights only.
- **Do** use pills (999px) for every control and 16px corners for every card.
- **Do** render Quranic Arabic in Noto Naskh Arabic at the reader's chosen size, line-height 2.25, right-aligned and isolated.
- **Do** give Urdu its Nastaliq face and taller metrics (line-height 2.1, taller fields and pills, icons dropped 0.3em).
- **Do** mirror layout and directional icons in RTL and keep verse references LTR.
- **Do** mark missing data in Ochre Notice instead of hiding or filling it.
- **Do** keep dark mode a neutral charcoal (#121417) with brighter teal.

### Don't:
- **Don't** use the dark-green-and-gold "Islamic" palette, or any green ground in dark mode.
- **Don't** set text in the bright teal, or fill more than the primary action and current language with solid teal.
- **Don't** use hard or offset shadows; elevation stays soft and diffuse.
- **Don't** add uppercase eyebrow labels, kickers or a second display typeface.
- **Don't** apply letter-spacing to Arabic or Urdu text, or style, bold or reshape the Quranic text.
- **Don't** use icon fonts or emoji as icons; icons are inline single-stroke SVG.
