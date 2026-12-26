import os
import json,difflib
S=os.environ['WORD_INDEX_WORK']+'/v7/'
D=json.load(open(S+'draft.json')); U=[x for x in json.load(open(S+'ur.json')) if x[0]=='R']; K=[x[5] for x in U]
tot=0; rows=[]; at=0
for ch,E in D.items():
    en=[(i,j,r['key']) for i,e in enumerate(E) for j,r in enumerate(e['refs'])]; k=[x[2] for x in en]
    # locate the start: best window
    pos={}
    lo=max(0,at-400); win=K[lo:at+len(k)+1500]
    sm=difflib.SequenceMatcher(None,k,win,autojunk=False); mb=[b for b in sm.get_matching_blocks() if b.size>=4]
    if not mb: print(ch,'no match'); continue
    s=lo+mb[0].b-mb[0].a; e=lo+mb[-1].b+len(k)-mb[-1].a; s=max(0,s); at=e
    sm=difflib.SequenceMatcher(None,k,K[s:e],autojunk=False); n=0
    for op,a,b,c,d in sm.get_opcodes():
        if op=='equal': n+=b-a; continue
        ei,ej,_=en[min(a,len(en)-1)]; rows.append((ch,ei+1,E[ei]['page'],E[ei]['ar'],E[ei]['count'],len(E[ei]['refs']),op,k[a:b],K[s+c:s+d],[(x[1],x[2]) for x in U[s+c:s+d]][:1]))
    print(ch,'en',len(k),'ur',e-s,'equal',n)
json.dump(rows,open(S+'diff.json','w'),ensure_ascii=False)
print(len(rows))
