#!/usr/bin/env python3
"""
Build src/assets/fonts/qe-indopak.woff2, the Quran font of the Urdu pages.

Source: DigitalKhatt IndoPak (OFL 1.1, https://github.com/DigitalKhatt/indopakfont), release file
DigitalKhattIndoPak.otf. The OFL allows modified versions; this one is renamed "QE IndoPak".
The font is adapted to the text, never the text to the font:
  1. U+06CC and U+06E4, used by the source text, are mapped to the font's own yeh and maddah;
  2. eight signs absent from the font are copied from Noto Naskh Arabic (OFL 1.1), U+06E7 uses the font's small high yeh;
  3. a waqf sign that directly follows a vowel mark is raised like the others, instead of lying on the baseline.

Usage: build-indopak-font.py DigitalKhattIndoPak.otf   (needs fonttools and brotli)
"""
import copy, io, json, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.otlLib.builder import buildCoverage

NOTO = 'node_modules/@fontsource/noto-naskh-arabic/files/noto-naskh-arabic-arabic-400-normal.woff2'
OUT = 'src/assets/fonts/qe-indopak.woff2'
BASE = 260  # width given to a waqf sign (400 in the original)
SCALE = 1.35  # Noto's signs, brought to the size of the font's own
HIGH, ZERO, LOW = 'smallhightah', 'smallhighroundedzero', 'smalllowmeem'  # glyphs whose behaviour is copied
NEW = {0x65A: HIGH, 0x6D7: HIGH, 0x6E0: HIGH, 0x6E5: HIGH, 0x6EB: HIGH, 0x6EC: HIGH, 0x6E1: ZERO, 0x6EA: LOW}

f, noto = TTFont(sys.argv[1]), TTFont(NOTO)
cmap = f.getBestCmap()
gset, nset, ncmap = f.getGlyphSet(), noto.getGlyphSet(), noto.getBestCmap()

def bounds(gs, g):
    p = BoundsPen(gs); gs[g].draw(p); return p.bounds

# --- outlines
top = f['CFF2'].cff.topDictIndex[0]
cs = top.CharStrings
order = f.getGlyphOrder()
size = {}
for u in NEW:
    x0, y0, x1, y1 = bounds(nset, ncmap[u])
    name = f'qe{u:04X}'
    pen = T2CharStringPen(None, nset, CFF2=True)
    nset[ncmap[u]].draw(TransformPen(pen, (SCALE, 0, 0, SCALE, -x0 * SCALE, -y0 * SCALE)))
    fd = top.FDArray[0]
    char = pen.getCharString(private=fd.Private, globalSubrs=cs.globalSubrs)
    cs.charStringsIndex.append(char)
    cs.charStrings[name] = len(cs.charStringsIndex) - 1
    if getattr(top, 'FDSelect', None) is not None: top.FDSelect.append(0)
    order.append(name)
    f['hmtx'].metrics[name] = (0, 0)
    size[name] = ((x1 - x0) * SCALE, (y1 - y0) * SCALE)
f.setGlyphOrder(order)
top.charset = order

names = {f'qe{u:04X}': t for u, t in NEW.items()}

# --- the new signs behave like their model everywhere in the layout tables
gdef = f['GDEF'].table
for n, t in names.items():
    gdef.GlyphClassDef.classDefs[n] = gdef.GlyphClassDef.classDefs[t]
    mac = getattr(gdef, 'MarkAttachClassDef', None)
    if mac and t in mac.classDefs: mac.classDefs[n] = mac.classDefs[t]

def anchor(a, x, y):
    a = copy.deepcopy(a); a.XCoordinate, a.YCoordinate = round(x), round(y); return a

def extend(coverage, records=None, make=None):
    old = list(coverage.glyphs)
    for n, t in names.items():
        if t in old:
            coverage.glyphs.append(n)
            if records is not None: records.append(make(records[old.index(t)], n))

def mark1(rec, n):
    rec = copy.deepcopy(rec); w, h = size[n]
    tb = bounds(gset, names[n])
    # same height relative to the anchor as the model, centred on the sign itself
    y = rec.MarkAnchor.YCoordinate if names[n] != LOW else rec.MarkAnchor.YCoordinate - tb[3] + h
    rec.MarkAnchor = anchor(rec.MarkAnchor, w / 2, y); return rec

def mark2(rec, n):
    rec = copy.deepcopy(rec); w, h = size[n]; tb = bounds(gset, names[n])
    rec.Mark2Anchor = [a and anchor(a, w / 2, a.YCoordinate - tb[3] + h) for a in rec.Mark2Anchor]; return rec

seen = set()
def walk(o):
    if o is None or id(o) in seen or isinstance(o, (str, int, float, bytes)): return
    seen.add(id(o))
    if isinstance(o, (list, tuple)):
        for x in o: walk(x)
        return
    if isinstance(o, ot.MarkBasePos):
        extend(o.MarkCoverage, o.MarkArray.MarkRecord, mark1); return
    if isinstance(o, ot.MarkMarkPos):
        extend(o.Mark1Coverage, o.Mark1Array.MarkRecord, mark1); extend(o.Mark2Coverage, o.Mark2Array.Mark2Record, mark2); return
    if isinstance(o, ot.SinglePos):
        extend(o.Coverage, o.Value if o.Format == 2 else None, lambda r, n: copy.deepcopy(r)); return
    if isinstance(o, ot.MultipleSubst):
        for n, t in names.items():
            if t in o.mapping: o.mapping[n] = [n if g == t else g for g in o.mapping[t]]
        return
    if isinstance(o, ot.Coverage): extend(o); return
    if hasattr(o, 'ensureDecompiled'): o.ensureDecompiled()
    if hasattr(o, '__dict__'):
        for v in list(vars(o).values()): walk(v)
walk(f['GSUB'].table.LookupList); walk(f['GPOS'].table.LookupList)
if getattr(gdef, 'MarkGlyphSetsDef', None): walk(gdef.MarkGlyphSetsDef)
for t in ('GSUB', 'GPOS'):
    for l in f[t].table.LookupList.Lookup: l.SubTableCount = len(l.SubTable)

# --- waqf signs: always put on their invisible base ("waqfbase"), whatever precedes
gsub = f['GSUB'].table
split = next(i for i, l in enumerate(gsub.LookupList.Lookup) for s in l.SubTable if isinstance(getattr(s, 'ExtSubTable', s), ot.MultipleSubst) and 'waqf.jeem' in getattr(s, 'ExtSubTable', s).mapping)
sub = gsub.LookupList.Lookup[split].SubTable[0]; sub = getattr(sub, 'ExtSubTable', sub)
signs = [g for g in sub.mapping if g != 'meemiqlab']  # the iqlab meem is also a mark inside words: left to the font's own rules
gm = f.getReverseGlyphMap()
def chain(back, inp, records):
    c = ot.ChainContextSubst(); c.Format = 3
    c.BacktrackCoverage = [buildCoverage(back, gm)] if back else []; c.BacktrackGlyphCount = len(c.BacktrackCoverage)
    c.InputCoverage = [buildCoverage(inp, gm)]; c.InputGlyphCount = 1
    c.LookAheadCoverage = []; c.LookAheadGlyphCount = 0
    c.SubstLookupRecord = []
    for l in records:
        r = ot.SubstLookupRecord(); r.SequenceIndex, r.LookupListIndex = 0, l; c.SubstLookupRecord.append(r)
    c.SubstCount = len(c.SubstLookupRecord); return c
based = [g for g in order if g.startswith(('endofaya', 'waqfbase', 'disputedeoa'))]
lk = ot.Lookup(); lk.LookupType, lk.LookupFlag = 6, 0
lk.SubTable = [chain(sorted(set(based) | set(sub.mapping), key=gm.get), signs, []), chain([], signs, [split])]
lk.SubTableCount = 2
gsub.LookupList.Lookup.append(lk); gsub.LookupList.LookupCount = len(gsub.LookupList.Lookup)
for r in gsub.FeatureList.FeatureRecord:
    if r.FeatureTag == 'rclt':
        r.Feature.LookupListIndex.append(len(gsub.LookupList.Lookup) - 1); r.Feature.LookupCount = len(r.Feature.LookupListIndex)

# U+06E7 written between two spaces (7:196, 25:49, 27:36, 46:33) needs a base too, or it runs into the next word
YEH = 'smallhighyeh'
ms = ot.MultipleSubst(); ms.mapping = {YEH: ['waqfbase.isol', YEH]}
l1 = ot.Lookup(); l1.LookupType, l1.LookupFlag, l1.SubTable, l1.SubTableCount = 2, 0, [ms], 1
gsub.LookupList.Lookup.append(l1)
l2 = ot.Lookup(); l2.LookupType, l2.LookupFlag, l2.SubTable, l2.SubTableCount = 6, 0, [chain(['space'], [YEH], [len(gsub.LookupList.Lookup) - 1])], 1
gsub.LookupList.Lookup.append(l2); gsub.LookupList.LookupCount = len(gsub.LookupList.Lookup)
for r in gsub.FeatureList.FeatureRecord:
    if r.FeatureTag == 'rclt':
        r.Feature.LookupListIndex.append(len(gsub.LookupList.Lookup) - 1); r.Feature.LookupCount = len(r.Feature.LookupListIndex)
yb = bounds(gset, YEH)
for l in f['GPOS'].table.LookupList.Lookup:
    for s in l.SubTable:
        s = getattr(s, 'ExtSubTable', s)
        if isinstance(s, ot.MarkBasePos) and 'waqfbase.isol' in s.BaseCoverage.glyphs:
            g = s.MarkCoverage.glyphs
            if HIGH not in g: continue
            rec = copy.deepcopy(s.MarkArray.MarkRecord[g.index(HIGH)])
            rec.MarkAnchor = anchor(rec.MarkAnchor, (yb[0] + yb[2]) / 2, yb[1])
            i = next((k for k, x in enumerate(g) if gm[x] > gm[YEH]), len(g))
            g.insert(i, YEH); s.MarkArray.MarkRecord.insert(i, rec)

# the base is made narrower: the text also has a space after the sign
f['hmtx'].metrics['waqfbase.isol'] = (BASE, 0)
for l in f['GPOS'].table.LookupList.Lookup:
    for s in l.SubTable:
        s = getattr(s, 'ExtSubTable', s)
        if isinstance(s, ot.MarkBasePos) and 'waqfbase.isol' in s.BaseCoverage.glyphs:
            for a in s.BaseArray.BaseRecord[s.BaseCoverage.glyphs.index('waqfbase.isol')].BaseAnchor:
                if a: a.XCoordinate = BASE // 2

# --- characters
extra = {0x6CC: cmap[0x64A], 0x6E4: cmap[0x653], 0x6E7: 'smallhighyeh', **{u: f'qe{u:04X}' for u in NEW}}
for t in f['cmap'].tables: t.cmap.update(extra)

for r in f['name'].names:
    if r.nameID in (1, 3, 4, 6, 16):
        r.string = r.toUnicode().replace('DigitalKhatt IndoPak', 'QE IndoPak').replace('DigitalKhattIndoPak', 'QEIndoPak')
    if r.nameID == 0: r.string = r.toUnicode() + '; signs from Noto Naskh Arabic, Copyright The Noto Project Authors'
if 'DSIG' in f: del f['DSIG']
f['OS/2'].fsType = 0

# --- only the characters of the verses and headwords, with every shape and rule they use (195 KB -> 134 KB)
used = set(range(0x621, 0x653)) | {0x20, 0x200C, 0x200D, 0x25CC, 0x670, 0x671}
for v in json.load(open('data/processed/verses.json')): used |= set(map(ord, v['arabic'] or ''))
for l in json.load(open('data/processed/word-index.json'))['letters']:
    for e in l['entries']: used |= set(map(ord, l['title'] + l['char'] + e['rasm'] + (e['word'] or '')))
buf = io.BytesIO(); f.save(buf); buf.seek(0); f = TTFont(buf)
sub = subset.Subsetter(subset.Options(layout_features=['*'], notdef_outline=True, name_IDs=['*'], hinting=False))
sub.populate(unicodes=used & set(f.getBestCmap())); sub.subset(f)
order = f.getGlyphOrder()
f.flavor = 'woff2'
f.save(OUT)
print(OUT, len(order), 'glyphs')
