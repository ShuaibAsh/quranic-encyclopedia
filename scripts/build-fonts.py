#!/usr/bin/env python3
"""
Build the light copies of the Noto fonts in src/assets/fonts/ from the @fontsource packages (OFL 1.1).

Only the characters are reduced (what the site shows, plus what people type in the search box); every shape, ligature and
positioning rule of those characters is kept, so the text looks the same. Weights 400-700 of Noto Sans are kept.
tests/fonts.test.ts checks that every character of the data and interface is covered; run this again if it fails.

Usage: build-fonts.py   (from the project folder; needs fonttools and brotli)
"""
import glob, json, os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC, OUT = 'node_modules/@fontsource', 'src/assets/fonts'
used = set()
for f in glob.glob('data/processed/*.json') + glob.glob('src/**/*.ts', recursive=True) + glob.glob('src/**/*.astro', recursive=True) + glob.glob('src/config/*.json'):
    text = open(f, encoding='utf8').read()
    used |= set(json.dumps(json.loads(text), ensure_ascii=False) if f.endswith('.json') else text)
used = {ord(c) for c in used}

span = lambda *r: {c for a, b in r for c in range(a, b + 1)}
LATIN = span((0x20, 0x7E), (0xA0, 0xFF), (0x2010, 0x2026), (0x2B0, 0x2FF), (0x300, 0x304), (0x323, 0x323)) | {0x131, 0x152, 0x153, 0x20AC, 0x2122, 0x2190, 0x2192, 0x2212}
EXT = span((0x2B0, 0x2FF)) | {c for c in used if 0x100 <= c <= 0x24F or 0x1E00 <= c <= 0x1EFF} | {ord(c) for c in 'ĀāĪīŪūḌḍḤḥṢṣṬṭẒẓḎḏṮṯḪḫĠġŠšẔẕ'}
# Arabic, Urdu and Persian keyboards, digits, vowel marks, joiners and the signs used in the text
ARABIC = {c for c in used if 0x600 <= c <= 0x6FF or 0x750 <= c <= 0x77F or 0x8A0 <= c <= 0x8FF or 0xFB50 <= c <= 0xFEFF} \
    | span((0x20, 0x20), (0x621, 0x63A), (0x640, 0x65F), (0x660, 0x671), (0x6F0, 0x6F9), (0x200C, 0x200F), (0x6D6, 0x6ED)) \
    | {ord(c) for c in '،؛؟۔ٹپچڈڑژکگںھہۂۃیےۓىۀ()[]«»:-./'} | {0xA0, 0x25CC, 0xFDFA, 0xFD3E, 0xFD3F}

def build(name, path, chars, weights=None):
    f = TTFont(f'{SRC}{path}.woff2')
    o = subset.Options(flavor='woff2', layout_features=['*'], notdef_outline=True, name_IDs=['*'], hinting=False)
    s = subset.Subsetter(o)
    s.populate(unicodes=chars & set(f.getBestCmap()))
    before = os.path.getsize(f'{SRC}{path}.woff2')
    s.subset(f)
    if weights: f = instancer.instantiateVariableFont(f, {'wght': weights})
    f.flavor = 'woff2'
    f.save(f'{OUT}/{name}.woff2')
    print(f'{name:22} {before // 1024:4} KB -> {os.path.getsize(f"{OUT}/{name}.woff2") // 1024:4} KB')

sans = '-variable/noto-sans/files/noto-sans-{}-wght-normal'
build('noto-sans', sans.format('latin'), LATIN, (400, 700))
build('noto-sans-ext', sans.format('latin-ext'), EXT, (400, 700))
for w in (400, 700): build(f'noto-nastaliq-{w}', f'/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-{w}-normal', ARABIC)
for w in (400, 600):
    build(f'noto-naskh-{w}', f'/noto-naskh-arabic/files/noto-naskh-arabic-arabic-{w}-normal', ARABIC)
    build(f'noto-sans-arabic-{w}', f'/noto-sans-arabic/files/noto-sans-arabic-arabic-{w}-normal', ARABIC)
# The word "اردو" of the language switch, alone: English and Arabic pages need nothing else in Nastaliq.
build('urdu-label', '/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-400-normal', {ord(c) for c in 'اردو '})
# Digits, spaces and punctuation of the Arabic-script fonts (separate files at the source)
for w in (400, 700): build(f'noto-nastaliq-latin-{w}', f'/noto-nastaliq-urdu/files/noto-nastaliq-urdu-latin-{w}-normal', LATIN)
for w in (400, 600):
    build(f'noto-naskh-latin-{w}', f'/noto-naskh-arabic/files/noto-naskh-arabic-latin-{w}-normal', LATIN)
    build(f'noto-sans-arabic-latin-{w}', f'/noto-sans-arabic/files/noto-sans-arabic-latin-{w}-normal', LATIN)
