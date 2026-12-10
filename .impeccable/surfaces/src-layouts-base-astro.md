---
version: 1
slug: "src-layouts-base-astro"
primary_target: "src/layouts/Base.astro"
related_targets: ["src/pages/[locale]/index.astro"]
---

# Surface: whole site (home, browse, topic, verse, search, bookmarks, about)

Mode: Operate (find a theme fast), with Read on verse and topic pages.
Audience: general public on phones, preachers and teachers preparing lessons, researchers. Languages en / ur / ar.

## Direction contract

THESIS: The category standard played straight: a clean modern Quran web app at Quran.com craft. Search is the front door; every screen gets a person from a word to the verses in as few steps as possible. Refuses the incumbent dark-green-and-gold "Islamic" look.

OWN-WORLD: White ground with cool grey lines, ink #1F2125, one teal accent (fills and links, darkened for text contrast) with a pale teal tint for selected and hover states. Noto Sans for UI with Noto Naskh Arabic and Noto Nastaliq Urdu as first-class scripts. Rounded search pill, 16px-radius cards with a soft offset shadow, pill chips and pill navigation, numbered tiles. Dark mode as a deep neutral, not green.

STORY: The visitor understands this is the Quran organised by theme by Dr Tahir-ul-Qadri, types a subject, and lands on verses they can read, copy, share and save; from any topic they can move sideways to sibling topics and up the hierarchy.

FIRST VIEWPORT: Home: header (wordmark tile + name, pill nav Browse / Bookmarks / About, language pill switch, theme button), centred Arabic name, heading "Explore the Quran by theme", one line of author and counts, a 720px search pill with a teal Search button as the primary action; below, "Popular themes" as a 3-column card grid (Arabic title, local title, count pill), then "Browse 30 chapters" as numbered tiles.

FORM: canon (standing exit), chosen by the owner over the dealt hand. seed: seed:934e417333ab2509

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
