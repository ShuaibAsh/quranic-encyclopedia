import os
import json,re,glob
from difflib import SequenceMatcher as SM
S=os.environ['WORD_INDEX_WORK']+'/v8/'
D=json.load(open(S+'draft.json')); L={}
for vol in (6,8):
    for f in glob.glob(S+f'../v68/en-{vol}-*.tsv'):
        for l in open(f):
            q=l.rstrip('\n').split('\t')
            if len(q)==6: L.setdefault((vol,int(q[0]),int(q[1])),[]).append((float(q[2]),q[5]))
words={w.strip().lower() for w in open('/usr/share/dict/words')}
def latin(t):
    t=re.split(r'\s*[-–=—]+\s*(?=\d|[^A-Za-z]|$)',t+' ')[0] if re.search('[-–=—]',t) else t
    return re.sub(r'\s+',' ',t).strip(' .,-')
key=lambda t:re.sub('[^a-z]','',t.lower())
def okw(w):
    w=w.lower().replace('’',"'"); w=re.sub("'s$","",w)
    return len(w)<2 or w in words or any(w.endswith(s) and (w[:-len(s)] in words or w[:-len(s)]+'e' in words or w[:-len(s)]+'y' in words or (len(w)>len(s)+1 and w[:-len(s)-1] in words)) for s in('s','es','ies','ed','d','ing','ied','er','ers'))
EXTRA=set('became women jewellery slightest expertise fearingness huruf hijr hunayn prophet allah'.split()); words|=EXTRA
def fix(g):
    g=re.sub(r'^[1l|] ?(?=[a-z])',lambda m:'I ' ,g) if re.match(r'^[1|]',g) or (re.match(r'^I[a-z]',g) and not okw(g.split()[0]) and okw(g.split()[0][1:])) else g
    m=re.match(r'^I([a-z]+)',g)
    if m and not okw(m[0]) and okw(m[1]): g='I '+g[1:]
    def f(m):
        w=m[1]
        if okw(w+m[2]): return m[0]
        if m[2]=='l' and okw(w): return w+'/ '
        if m[2]=='u' and okw(w+'t'): return w+'t/ '
        return m[0]
    return re.sub(r"([A-Za-z'-]+?)([lu]) (?=[a-z])",f,g)
if __name__=='__main__':
    n=0; full=[]
    for ch,E in D.items():
        for i,e in enumerate(E):
            g=re.sub(r'\s*/\s*','/ ',e['gloss']).strip(' ,.-/'); g=fix(g); g=g[:1].upper()+g[1:]
            c=L.get((e['vol'],e['pdf'],e['col']),[]); near=sorted((abs(y-e['y']),t) for y,t in c if abs(y-e['y'])<.012)
            alt=latin(near[0][1]) if near else None; m=1
            if alt is not None: a,b=key(e['raw'].split('-')[0]),key(alt); m=SM(None,a,b).ratio() if a!=b else 1
            bad=[w for w in re.findall("[A-Za-z'’]+",g) if not okw(w)]
            fl=[]
            if bad: fl.append('spell '+','.join(bad))
            if alt is None: fl.append('noalt')
            elif m<1: fl.append('alt '+alt)
            if re.search(r"[^A-Za-z'’/ ,()\-]",g) or not g: fl.append('char')
            if re.search(r'[a-z] [A-Z]',g): fl.append('case')
            e['gloss']=g; e['gf']=fl; n+=bool(fl)
    json.dump(D,open(S+'g.json','w'),ensure_ascii=False)
    print(n,'flagged of',sum(map(len,D.values())))
