import os
import re,json,sys,unicodedata,difflib,glob
from functools import lru_cache
S=os.environ['WORD_INDEX_WORK']+'/'; R=os.getcwd()+'/'
AY=[int(n) for n in re.search(r'AYAH_COUNTS[^=]*=\s*\[(.*?)\]',open(R+'src/config/surahs.ts').read() if glob.glob(R+'src/config/surahs.ts') else open(next(f for f in glob.glob(R+'src/**/*.ts',recursive=True)+glob.glob(R+'scripts/*.ts') if re.search(r'AYAH_COUNTS[^=]*=\s*\[',open(f).read()))).read(),re.S)[1].replace('\n',' ').split(',') if n.strip()]
# (letter no, char, title, [(vol, first pdf page, last)])
LET=[(1,'ا','حرف الألف',[(6,19,558)]),(2,'ب','حرف الباء',[(6,561,612)]),(3,'ت','حرف التاء',[(6,615,770)]),(22,'ك','حرف الكاف',[(8,79,148)]),(23,'ل','حرف اللام',[(8,151,168)]),(24,'م','حرف الميم',[(8,171,348)]),(25,'ن','حرف النون',[(8,351,459)]),(26,'ه','حرف الهاء',[(8,463,477)]),(27,'و','حرف الواو',[(8,481,517)]),(28,'ي','حرف الياء',[(8,521,806)])]
@lru_cache(None)
def norm(s):
    s=unicodedata.normalize('NFKD',s); s=''.join(c for c in s if not unicodedata.combining(c) and c!='ـ')
    return re.sub('[أإآٱ]','ا',s).replace('ى','ي').replace('ی','ي').replace('ئ','ي').replace('ؤ','و').replace('ک','ك').replace('ة','ه').replace('ہ','ه').replace('ھ','ه').replace('ۃ','ه').replace('ء','')
loose=lambda t:re.sub('[^\u0621-\u064a]','',norm(t)).replace('ا','')
V={v['key']:loose(v['arabic']) for v in json.load(open(R+'data/processed/verses.json')) if v['arabic']}
NAMES="الفاتحة البقرة آلعمران النساء المائدة الأنعام الأعراف الأنفال التوبة يونس هود يوسف الرعد إبراهيم الحجر النحل الإسراء الكهف مريم طه الأنبياء الحج المؤمنون النور الفرقان الشعراء النمل القصص العنكبوت الروم لقمان السجدة الأحزاب سبأ فاطر يس الصافات ص الزمر غافر فصلت الشورى الزخرف الدخان الجاثية الأحقاف محمد الفتح الحجرات ق الذاريات الطور النجم القمر الرحمن الواقعة الحديد المجادلة الحشر الممتحنة الصف الجمعة المنافقون التغابن الطلاق التحريم الملك القلم الحاقة المعارج نوح الجن المزمل المدثر القيامة الإنسان المرسلات النبأ النازعات عبس التكوير الانفطار المطففين الانشقاق البروج الطارق الأعلى الغاشية الفجر البلد الشمس الليل الضحى الشرح التين العلق القدر البينة الزلزلة العاديات القارعة التكاثر العصر الهمزة الفيل قريش الماعون الكوثر الكافرون النصر المسد الإخلاص الفلق الناس".split()
assert len(NAMES)==114
NN=[loose(n) for n in NAMES]
FIXL={'ٱلْمَرِيضِ - 111 - 2':'Ill - 2 - ٱلْمَرِيضِ','فَاذْهَبْ -GO- 7':'Go - 7 - فَاذْهَبْ','آذْهَبَا - GO - 3':'Go - 3 - ٱذْهَبَا','اذْهَبُواْ -G0 - 2':'Go - 2 - ٱذْهَبُواْ','امْضُواْ -Go':'Go - ٱمْضُواْ','10wn - 5 - أَمْلِكُ':'I own - 5 - أَمْلِكُ','تفْعَلُوْ - Do-9':'Do - 9 - تَفْعَلُواْ','مَرِيضًا - I11 - 3':'Ill - 3 - مَّرِيضًا','يَأْجُوج -C0s-2':'Gog - 2 - يَأْجُوجَ'}
def load(vol):
    L=[]
    for f in glob.glob(S+f'v68/ar-{vol}-*.tsv'):
        for l in open(f):
            q=l.rstrip('\n').split('\t')
            if len(q)==6: L.append((int(q[0]),int(q[1]),float(q[2]),float(q[3]),float(q[4]),re.sub('[\u200b-\u200f\u202a-\u202e\u2066-\u2069]','',q[5])))
    L=[l[:5]+(FIXL.get(l[5],l[5]),) for l in L]
    return sorted(L)
def cov(ex,k):
    v=V.get(k)
    if v is None: return None
    if len(ex)<2: return 0
    if ex in v: return 1.0
    sm=difflib.SequenceMatcher(None,ex,v,autojunk=False); return sum(b.size for b in sm.get_matching_blocks() if b.size>2)/len(ex)
fixd=lambda s:int(s.translate(str.maketrans('OoIlSs|•وTir٠١٢٣٤٥٦٧٨٩','0011551091110123456789')))
D='[0-9OoIlSs|•وTir٠-٩]'
REF=re.compile(r'[\[\](]?\s*([^\[\]،,0-9.•]*?)\s*[،,]?\s*[\[\]L]?\s*('+D+r'{1,4})\s*(?:-\s*('+D+r'{1,4})\s*)?/\s*('+D+r'{1,4})\s*[\]\[)|]?')
REV=re.compile(r'^(.*?)[\[L]?\s*('+D+r'{1,4})\s*/\s*('+D+r'{1,4})\s*،\s*([\u0600-\u06ff ]+)[\]\[]')
SH=re.compile(r'^(?:[A-Z][a-z]{1,3}|I [a-z]{2,4}|[A-Z] [a-z]{1,4})\s*[-–=]+\s*(?:\d{1,3}\s*[-–=]+\s*)?[\u0600-\u06ff]')
isg=lambda t:bool(SH.match(t)) or not re.match(r'^[\[\]]?\s*[A-Za-z0-9|]{1,6}\s*/\s*\d{1,3}\W*$',t) and bool(re.match(r'(A[lI]{2}|FO0d)\s*-',t)) or len(re.findall('[a-z]',t))>=2 and len(re.findall('[A-Za-z]',t))>=3
def variants(s):
    n=fixd(s); out=[n]; t=str(n)
    if len(t)>1 and t[0]=='1': out.append(int(t[1:]))
    if len(t)>1 and t[-1]=='1': out.append(int(t[:-1]))
    return out
def build(let):
    no,ch,title,parts=let; ents=[]; cur=None; buf=''; log=[]
    for vol,a,b in parts:
        lines=[l for l in load(vol) if a<=l[0]<=b]
        skip={l[0] for l in lines if 'حرف ال' in norm(l[5]) and '/' not in l[5]}
        for p,c,y,x,x2,t in lines:
            if p in skip: continue
            t=re.sub(r'(?<![A-Za-z])L?([0-9nrTolIi]{1,5})\s*/\s*([0-9nrTolIi]{1,3})(?![A-Za-z])',lambda m:'/'.join(g.translate(str.maketrans('nrTolIi','1110111')) for g in m.groups()),t)
            m=REV.match(t)
            if m: t=f'{m[1]} [{m[4]}، {m[2]}/{m[3]}]'
            if isg(t):
                if cur and not cur['refs'] and '[' not in buf and '.' not in buf and len(buf.strip())<14 and (cur['pdf'],cur['vol'],cur['col'])==(p,vol,c) and buf.strip():
                    w=re.sub('[^\u0600-\u06ff ]','',buf).strip()
                    if not cur['ar'] and re.search('[\u0621-\u064a]',w): cur['ar']=w; cur['headline']=1; buf=''
                    elif re.search(r'[-–=]',cur['raw']) and not re.search(r'[-–=]',t): buf=''
                if cur and buf.strip(' ].['): log.append(f'left p{p-8}: {buf[:120]}')
                ar=' '.join(re.findall('[\u0600-\u06ff\u0750-\u077f]+',t))
                if cur and not cur['refs'] and not buf.strip(' ].[') and (cur['pdf'],cur['vol'],cur['col'])==(p,vol,c) and (not ar or not cur['ar'] or not re.search(r'[-=–]',t)):
                    cur['raw2']+=' '+t; cur['ar']=cur['ar'] or ar; buf=''; continue
                cur={'vol':vol,'pdf':p,'page':p-8,'col':c,'y':y,'raw':t,'raw2':'','ar':ar,'refs':[]}; ents.append(cur); buf=''
            elif cur and re.fullmatch(r'it|me|us|her|him|you|on|of|God|TWO',t.strip()) and not cur['refs'] and not buf.strip(' ].[') and (cur['pdf'],cur['vol'],cur['col'])==(p,vol,c): cur['raw2']+=' '+t
            elif cur is None: log.append('orphan '+t)
            else:
                if not cur['ar'] and not cur['refs'] and not buf.strip() and re.search('[\u0621-\u064a]',t) and not re.search(r'[\[.،/]',t) and len(t.split())<=2 and len(t)<22: cur['ar']=t.strip(' -–='); cur['raw']+=' '+t; continue
                t=re.sub(r'\[\s*('+D+r'{1,3})\s*/\s*('+D+r'{1,3})\s*$',r'\1/\2]',t) if re.search(r'،\s*\[',t) else t
                t=re.sub(r'،\s*\[?\s*([IlT0-9]{1,3})\s*[ \[]\s*(\d{1,3})\s*\]?$',r'، \1/\2]',t)
                buf+=' '+t
                while True:
                    m=REF.search(buf)
                    if not m: break
                    ex=re.split(r'[\[]',buf[:m.start(1)])[0]; ex=loose(ex)
                    cur['refs'].append({'raw':m[0].strip(),'A':m[2],'B':m[3],'S':m[4],'name':loose(m[1].split(']')[-1].split('.')[-1]),'ex':ex,'at':[vol,p,c,y]}); buf=buf[m.end():]
    for e in ents:
        raw=e['raw']; q=re.search(r'[-=–]\s*('+D+r'{1,4})\s*[-=–]',raw) or re.search(r'[\u0600-\u06ff]\s*[-=–]\s*(و)\s*$',raw) or re.search(r'\s(\d{1,3})\s*[-=–]',raw); e['count']=fixd(q[1]) if q else 1
        g=re.split(r'\s*[-=–]+\s*(?:'+D+r'{1,4}\s*[-=–]|[\u0600-\u06ff]|$)',raw)[0]; g=re.sub('[\u0600-\u06ff\u0750-\u077f]+','',g).strip(' ,')
        e['gloss']=re.sub(r'\s+',' ',(g+re.sub('[\u0600-\u06ff\u0750-\u077f]+','',e['raw2']))).strip(' -')
        prev=(0,0)
        for r in e['refs']:
            cand=[]
            byname=max(range(114),key=lambda i:difflib.SequenceMatcher(None,r['name'],NN[i]).ratio()) if r['name'] else None
            for s in dict.fromkeys(variants(r['S'])+([byname+1] if byname is not None and NN[byname]==r['name'] else [])):
                if not 1<=s<=114: continue
                ns=difflib.SequenceMatcher(None,r['name'],NN[s-1]).ratio()
                for a in variants(r['A']):
                    if 1<=a<=AY[s-1]:
                        cv=cov(r['ex'],f'{s}:{a}'); direct=(s==fixd(r['S']))+(a==fixd(r['A']))
                        cand.append(((cv if cv is not None else .75)*2+ns+direct*.15+((s,a)>=prev)*.3,s,a,cv,ns))
            if not cand: r['key']=None; r['why']=['unreadable']; continue
            _,s,a,cv,ns=max(cand); r['key']=f'{s}:{a}'; r['cov']=cv; why=[]
            if ns<.7: why.append('name '+r['name'])
            if cv is None: why.append('absent')
            elif cv<.75: why.append(f'text {cv:.2f}')
            if (s,a)<prev: why.append('order')
            if (s,a)!=(fixd(r['S']),fixd(r['A'])): why.append('fixed '+r['raw'][-12:])
            if r['B']: why.append('range')
            r['why']=why; prev=(s,a)
        # an excerpt swallowing a missed reference
    return ents,log
if __name__=='__main__':
    from multiprocessing import get_context
    from collections import Counter
    with get_context('fork').Pool(4) as P: res=P.map(build,LET,chunksize=1)
    out={}
    for let,(E,log) in zip(LET,res):
        if not E: continue
        out[let[1]]=E; rs=[r for e in E for r in e['refs']]
        W=Counter(w.split()[0] for r in rs for w in r['why'])
        bad=[e for e in E if len(e['refs'])!=e['count']]
        print(let[1],'entries',len(E),'refs',len(rs),'printed',sum(e['count'] for e in E),'| count mismatch',len(bad),'| no headword',sum(not e['ar'] for e in E),dict(W),'log',len(log))
        json.dump({'log':log},open(S+f'v8/log-{let[0]}.json','w'),ensure_ascii=False,indent=0)
    json.dump(out,open(S+'v8/draft.json','w'),ensure_ascii=False,indent=1)
