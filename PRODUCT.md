# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, all confirmed by the owner:

- **General public, mostly on mobile**: Muslims who want to know what the Quran says about a subject (patience, parents, repentance) and need to land on the verses fast.
- **Preachers and teachers** (imams, teachers, Minhaj-ul-Quran speakers) who prepare a lesson or a talk and gather verses on a theme.
- **Researchers and students** who browse the scholarly classification in depth, cite precisely and compare.

Interface languages: English, Urdu, Arabic. The Arabic Quranic text is always present.

## Product Purpose

An interactive edition of *al-Mawsūʿa al-Qurʾāniyya* by Shaykh-ul-Islam Dr Muhammad Tahir-ul-Qadri: 30 chapters → 220 categories → 2,578 topics → 11,752 verse associations covering 5,506 verses. The primary job the site must make obvious is **finding a theme fast**: type a word or subject and reach the verses that speak about it. Browsing the classification and gathering/sharing verses come second.

## Positioning

A thematic index of the Quran compiled by a recognised scholar, with every verse placed inside a human-made hierarchy. Quran readers (quran.com and similar) are organised by surah; this is organised by meaning. The reverse lookup ("this verse appears under these topics") is unique to this source.

## Operating Context

Phones first (quick lookups, sharing on WhatsApp), desktop for lesson preparation and research. Users copy Arabic text plus translation into messages, slides and notes.

## Capabilities and Constraints

- Static Astro site; routes `/{locale}/chapters|categories|topics/{id}-{slug}/` and `/{locale}/verses/{surah}/{ayah}/`; stable source IDs.
- Search: title index, verse reference lookup, Pagefind full-text search in Arabic, Urdu and English.
- Bookmarks (local storage), copy/share, reading preferences, dark mode.
- Content integrity is absolute: Quranic Arabic never altered; translations never rewritten; titles never invented; hierarchy order and duplicates preserved; no AI tafsir. Search normalisation applies to indexes only.
- Chapter titles are not in the source yet; they are shown as missing until verified titles arrive from Minhaj.
- Not public until the owner approves (noindex, robots disallow).

## Brand Commitments

- Its own sober identity dedicated to the Encyclopedia, crediting the author. No Minhaj-ul-Quran logo or colours imposed.

## Evidence on Hand

- The full source dataset (data/raw, git-ignored), counts above.
- No official chapter titles, no confirmed translation names, no imagery, no testimonials. Do not fabricate any of these.

## Product Principles

1. The theme is the way in: every screen should get a person from a word to the right verses in as few steps as possible.
2. The scholar's structure is the content: show the hierarchy faithfully and let people move up and down it without getting lost.
3. Reverence through restraint: the Quranic text leads, the interface recedes.
4. Built for three scripts: Arabic, Urdu Nastaliq and Latin are each first-class, in RTL and LTR.

## Accessibility & Inclusion

WCAG 2.2 AA. Full RTL support. Readable Nastaliq and Arabic sizes on small phones. Works on modest Android devices and slow connections.

## Visual Commitments

- Owner chose the category standard (decision round, 2026-12-10): a clean, modern Quran web app. Craft bar: Quran.com. The owner's words: useful, beautiful, functional and professional.
