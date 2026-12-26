import os
import sys,json; sys.path.insert(0,os.environ['WORD_INDEX_WORK']+'/v8')
from build import *
def job(x):
    ch,n,p,key,ex,at,nm=x; s=int(key.split(':')[0])
    if len(ex)<8: return None
    c0=cov(ex,key); 
    if c0 is not None and c0>=.8: return None
    names=[i+1 for i in range(114) if NN[i]==nm] or [s]
    best=max(((cov(ex,f'{t}:{a}') or 0,f'{t}:{a}') for t in set(names+[s]) for a in range(1,AY[t-1]+1)),default=(0,''))
    if best[0]>.8 and best[0]>(c0 or 0)+.1: return (ch,n,p,key,c0,best,nm,ex,at)
    if c0 is not None: return (ch,n,p,key,c0,best,nm,ex,at)
if __name__=='__main__':
    from multiprocessing import get_context
    D=json.load(open(S+'v8/final.json')); J=[(ch,e['n0'],e['page'],r['key'],r.get('ex',''),r.get('at'),r.get('name','')) for ch,E in D.items() for e in E for r in e['refs'] if r['key']]
    with get_context('fork').Pool(4) as P: O=[o for o in P.map(job,J,chunksize=200) if o]
    json.dump(O,open(S+'v8/mis.json','w'),ensure_ascii=False)
    for o in O: print(*o[:7],o[7][:50],len(o[7]))
