import os
import re,sys,glob,json,difflib
sys.path.insert(0,os.environ['WORD_INDEX_WORK']+'/v7')
from build import *
TR=str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789')
def refs(vol):
    L=[]
    for f in glob.glob(S+f'v7/ur-{vol}-*.tsv'):
        for l in open(f):
            q=l.rstrip('\n').split('\t')
            if len(q)==4 and float(q[2])<.95: L.append((int(q[0]),0 if float(q[1])>=.5 else 1,float(q[2]),q[3].translate(TR)))
    L.sort(); buf='';out=[];ur=0
    for p,c,y,t in L:
        if re.search(r'\(.*[\u0600-\u06ff].*\)',t) and '/' not in t: buf=''; out.append(('H',vol,p,c,y,t)); continue
        buf+=' '+t
        while True:
            m=re.search(r'([^\[\]،,0-9.]*?)\s*[،,]?\s*[\[\]]?\s*(\d{1,4})\s*/\s*(\d{1,4})\s*[\]\[]?',buf)
            if not m: break
            ex=loose(re.split(r'\[',buf[:m.start(1)])[0]); nm=loose(m[1]); A,B=m[2],m[3]; cand=[]
            by=[i+1 for i in range(114) if NN[i]==nm]
            for s in dict.fromkeys(variants(B)+by):
                if not 1<=s<=114: continue
                ns=difflib.SequenceMatcher(None,nm,NN[s-1]).ratio()
                for a in variants(A):
                    if 1<=a<=AY[s-1]:
                        cv=cov(ex,f'{s}:{a}'); cand.append(((cv if cv is not None else .75)*2+ns+((s==int(B))+(a==int(A)))*.15,s,a,cv,ns))
            if cand: _,s,a,cv,ns=max(cand); out.append(('R',vol,p,c,y,f'{s}:{a}',cv,ns))
            else: out.append(('R',vol,p,c,y,None,0,0))
            buf=buf[m.end():]
    return out
def seq(vols):
    from multiprocessing import get_context
    with get_context('fork').Pool(3) as P: return [x for v in P.map(refs,vols) for x in v]
if __name__=='__main__':
    U=seq([6,7,8]); json.dump(U,open(S+'v7/ur.json','w'),ensure_ascii=False)
    print(sum(x[0]=='R' for x in U),sum(x[0]=='H' for x in U))
