import re,json,sys,unicodedata,difflib
"""
Rebuild word-index entries from the output of column-ocr.swift (English edition, Vision ar-SA) and flag doubtful ones.
Usage, from the repository root: python3 -I scripts/word-index/parse.py <ocr.tsv> <out.json> [pdf page - printed page = 8]
The result is a draft: headwords, glosses and every flagged line must be checked against the printed page.
"""
OCR,OUT=sys.argv[1:3]; OFFSET=int(sys.argv[3]) if len(sys.argv)>3 else 8
def load(f):
    L=[]
    for l in open(f):
        p,c,y,x,x2,t=l.rstrip('\n').split('\t'); L.append((int(p),int(c),float(y),float(x),float(x2),t))
    return sorted(L)
def norm(s):
    s=unicodedata.normalize('NFKD',s); s=''.join(ch for ch in s if not unicodedata.combining(ch) and ch!='ـ')
    return re.sub('[أإآٱ]','ا',s).replace('ى','ي').replace('ی','ي').replace('ئ','ي').replace('ؤ','و').replace('ک','ك').replace('ة','ه').replace('ء','')
D=json.load(open('data/processed/dataset.json')); AYAHS=[int(n) for n in re.search(r'AYAH_COUNTS[^=]*=\s*\[(.*?)\]',open('src/lib/quran.ts').read(),re.S)[1].replace('\n',' ').split(',') if n.strip()]
names={s['number']:norm(re.sub(r'^سورة ','',s['nameAr'])).replace(' ','') for s in D['surahs']}
A=load(OCR); entries=[]; cur=None; buf=''
isgloss=lambda t: len(re.findall('[a-z]',t))>=3
fixd=lambda s:s.translate(str.maketrans('OoIlS|','001151'))
i=0; log=[]
while i<len(A):
    p,c,y,x,x2,t=A[i]
    m=re.match(r'^(.*?)\[?\s*[\[L]?([0-9IOlo]+)\s*/\s*([0-9IOlo]+)\s*،\s*([\u0600-\u06ff ]+)\]',t)
    if m: t=f'{m[1]} [{m[4]}، {m[2]}/{m[3]}]'
    if isgloss(t):
        ar=re.findall('[\u0600-\u06ff\u0750-\u077f]+',t); 
        cur={'pdf':p,'page':p-OFFSET,'raw':t,'ar':' '.join(ar),'refs':[]}; entries.append(cur); buf=''
    elif cur is None: log.append(('orphan',t))
    else:
        buf+=' '+t
        # a reference: [name، a/s]
        while True:
            m=re.search(r'\[?\s*([^\[\]،0-9]*?)،\s*[\[\]L]?\s*([0-9OoIlS]{1,3})\s*/\s*([0-9OoIlS]{1,3})\s*\]?',buf)
            if not m: break
            a,s=int(fixd(m[2])),int(fixd(m[3])); nm=norm(m[1].split('.')[-1]).replace(' ','')
            r=difflib.SequenceMatcher(None,nm,names.get(s,'')).ratio()
            cur['refs'].append({'s':s,'a':a,'name':nm,'score':round(r,2),'ex':buf[:m.start()].strip(),'y':(p,c,y)}); buf=buf[m.end():]
    i+=1
    if cur and i<len(A) and isgloss(A[i][5]) and buf.strip(' ].'): log.append(('left',p,c,round(y,3),buf)); 

# RTL-damaged refs such as "LI17/I1 ،هود]" come out as "[a/s ،name]": handled in fixline below
# merge continuation gloss lines (no Arabic, previous entry has no refs)
M=[]
for e in entries:
    if M and not e['ar'] and not M[-1]['refs']: M[-1]['raw2']=M[-1].get('raw2','')+' '+e['raw']; M[-1]['refs']=e['refs']
    else: M.append(e)
entries=M
V={v['key']:v for v in json.load(open('data/processed/verses.json'))}
ALIAS={'غافر':40,'فصلت':41,'الاسرا':17,'الانسان':76,'الشرح':94}
loose=lambda t:norm(t).replace('ا','').replace(' ','')
tot=bad=0
for n,e in enumerate(entries):
    m=re.match(r'^(.*?)(?:\s*[-=]\s*(\d+)\s*)?\s*[-=]\s*[^A-Za-z]*$',re.sub('[\u0600-\u06ff ,]+$','',e['raw']).rstrip()+' ' if re.search('[-=]',e['raw']) else e['raw']+' -')
    c=re.search(r'(\d+)\s*-',e['raw']); e['count']=int(c[1]) if c else 1
    g=re.split(r'\s*[-=]\s*\d*\s*[-=]?',e['raw'])[0].strip(); e['gloss']=(g+e.get('raw2','')).strip()
    probs=[]
    for r in e['refs']:
        tot+=1; k=f"{r['s']}:{r['a']}"; r['key']=k; v=V.get(k); why=[]
        if not(r['score']>.8 or ALIAS.get(r['name'])==r['s']): why.append('name='+r['name'])
        if not(1<=r['s']<=114 and 1<=r['a']<=AYAHS[r['s']-1]): why.append('impossible verse number')
        if v and v['arabic']:
            ex=loose(re.sub(r'\[.*','',r['ex'])); vt=loose(v['arabic']); 
            sm=difflib.SequenceMatcher(None,ex,vt,autojunk=False); cov=sum(b.size for b in sm.get_matching_blocks() if b.size>2)/max(1,len(ex)); r['cov']=round(cov,2)
            if cov<.8: why.append(f'text {cov:.2f}')
        else: r['cov']=None; why.append('absent')
        if why: probs.append(k+' '+','.join(why)); 
        if why and why!=['absent']: bad+=1
    flag='' if len(e['refs'])==e['count'] else f"  <<< COUNT {e['count']} vs {len(e['refs'])}"
    print(n+1,e['page'],e['gloss'],'|',e['ar'],'|',e['count'],flag,probs or '')
print('refs',tot,'flagged',bad,'sum counts',sum(e['count'] for e in entries))
json.dump(entries,open(OUT,'w'),ensure_ascii=False,indent=1)
for l in log: print(*l)
