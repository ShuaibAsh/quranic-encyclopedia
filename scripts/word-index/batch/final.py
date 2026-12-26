import os
import sys,json,re,difflib
sys.path.insert(0,os.environ['WORD_INDEX_WORK']+'/v7')
from build import *
from collections import Counter
from difflib import SequenceMatcher as SM
VT={v['key']:v['arabic'].split() for v in json.load(open(R+'data/processed/verses.json')) if v['arabic']}
cl=lambda t:re.sub('[^\u0621-\u064a]','',norm(t))
def stem(w,l):
    n=cl(w); at=n.find(l); n=n[at:] if at>0 and re.match('^[وفبلكاس]+$',n[:at]) else n
    return n.replace('ا','')
def has(e,k,ch):
    if k not in VT: return None
    h=e['stem']; st=[stem(t,ch) for t in VT[k]]
    return h in st or (len(h)>2 and any(h in s for s in st))
def load_all():
    D=json.load(open(S+'v7/g.json')); U=[x for x in json.load(open(S+'v7/ur.json')) if x[0]=='R']; K=[x[5] for x in U]; todo=[]; at=0; auto=Counter()
    try: OV=json.load(open(S+'v7/overrides.json'))
    except FileNotFoundError: OV={}
    for ch,E in D.items():
        ov=OV.get(ch,{}); 
        for i,e in enumerate(E,1):
            e['n0']=i; o=ov.get(str(i),{}); e.update({k:v for k,v in o.items() if k in('ar','gloss','count','nocount','gapok')}); e['do']=o.get('do'); 
            if o.get('refs'): e['refs']=[{'key':k,'why':[],'eye':1} for k in o['refs']]; e['eyed']=1
        def subs(e,sb):
            for old,new in (sb or {}).items():
                nth=1
                if '#' in old: a_,b_=old.split('#'); nth,old=(int(a_),b_) if ':' in b_ else (int(b_),a_)
                hit=[q for q,r in enumerate(e['refs']) if r['key']==old]
                if old=='4:11': hit=[q for q in hit if q>3]; nth=1
                assert len(hit)>=nth,(ch,e['n0'],old,len(hit)); q=hit[nth-1]; r=e['refs'][q]
                r.update(key=new[0],eye=1); 
                if new[1]: r['printed']=new[1]
                if len(new)>2: e['refs'].insert(q+1,{'key':new[2],'why':[],'eye':1})
        for i,e in enumerate(E,1): subs(e,{k:v for k,v in (ov.get(str(i),{}).get('sub') or {}).items() if not k.startswith('4:11')})
        out=[]
        for e in E:
            if e['do']=='drop': continue
            if e['do']=='merge': out[-1]['refs']+=e['refs']; continue
            out.append(e)
        E=out; D[ch]=E
        # headword stem, corrected by consensus over the verses
        for e in E:
            h=stem(re.sub(r'(^|\s)و(?=\s|$)',' ',e['ar']).replace(' ',''),ch) if e['ar'] else ''
            c=Counter(); full={}; n=0
            for r in e['refs']:
                if r['key'] in VT:
                    n+=1; s=set()
                    for t in VT[r['key']]:
                        if ch in cl(t): s.add(stem(t,ch)); full.setdefault(stem(t,ch),Counter())[cl(t)]+=1
                    c.update(s)
            e['nv']=n; e['stem']=h; e['rasm']=cl(re.sub(r'(^|\s)و(?=\s|$)',' ',e['ar']))
            if n and not c.get(h) and 'ar' not in ov.get(str(e['n0']),{}):
                b=sorted(c,key=lambda k:-(c[k]/n+SM(None,k,h).ratio()*1.2))
                if b: e['stem']=b[0]; e['rasm']=full[b[0]].most_common(1)[0][0]; e['headfix']=(e['ar'],e['rasm'],round(c[b[0]]/n,2),round(SM(None,b[0],h).ratio(),2)); auto['head']+=1
        en=[(e,r) for e in E for r in e['refs']]; k=[r['key'] for _,r in en]
        lo=max(0,at-400); win=K[lo:at+len(k)+1500]
        mb=[b for b in difflib.SequenceMatcher(None,k,win,autojunk=False).get_matching_blocks() if b.size>=4]
        s=max(0,lo+mb[0].b-mb[0].a); t=lo+mb[-1].b+len(k)-mb[-1].a; at=t
        ins=[]
        for op,a,b,c,d in difflib.SequenceMatcher(None,k,K[s:t],autojunk=False).get_opcodes():
            if op=='equal':
                for x in range(a,b): en[x][1]['ur']=1
                continue
            A=en[a:b]; B=K[s+c:s+d]; loc=U[s+c][1:5] if s+c<len(U) else None
            if op=='replace' and len(A)==len(B):
                for (e,r),u in zip(A,B):
                    if r.get('eye'): continue
                    x,y=(has(e,r['key'],ch) if r['key'] else False),(has(e,u,ch) if u else False)
                    if x and not y: auto['keep en']+=1
                    elif y and not x and u: r.update(key=u,why=['from ur']); auto['take ur']+=1
                    elif x and u and u.split(':')[0]==r['key'].split(':')[0] and len(u)<len(r['key']) and (r.get('cov') or 0)>.8: auto['keep en']+=1
                    else: todo.append((ch,e['n0'],e['page'],'replace',r['key'],u,x,y,r.get('at'),loc))
            else:
                for e,r in A:
                    if has(e,r['key'],ch) and (r.get('cov') or 0)>.75 or r.get('eye'): auto['keep en']+=1
                    else: todo.append((ch,e['n0'],e['page'],'ur lacks',r['key'],None,has(e,r['key'],ch),None,r.get('at'),loc))
                if op=='insert':
                    for u in B:
                        cand=[x for x in ([en[a-1][0]] if a else [])+([en[a][0]] if a<len(en) else []) if len(x['refs'])<x['count']]
                        e=cand[0] if cand else None
                        if e and u and has(e,u,ch) is not False:
                            j=next((q for q,(ee,rr) in enumerate(en[a:],a)),None)
                            nxt=en[a][1] if a<len(en) and en[a][0] is e else None
                            ins.append((e,nxt,u)); auto['added from ur']+=1
                            if has(e,u,ch) is None: todo.append((ch,e['n0'],e['page'],'added, verse absent',None,u,None,None,None,loc))
                        else: todo.append((ch,(cand or [en[max(0,a-1)][0]])[0]['n0'],en[max(0,a-1)][0]['page'],'only ur',None,u,None,None,None,loc))
        for e,nxt,u in ins:
            j=next((q for q,r in enumerate(e['refs']) if r is nxt),len(e['refs'])); e['refs'].insert(j,{'key':u,'why':['from ur'],'ur':1})
        for e in E:
            for r in e['refs']:
                if r['key'] is None: todo.append((ch,e['n0'],e['page'],'unreadable',r.get('raw'),None,None,None,r.get('at'),None)); continue
                h=has(e,r['key'],ch)
                if h is False and not r.get('eye'): todo.append((ch,e['n0'],e['page'],'word not in verse',r['key'],e['stem'],r.get('cov'),r.get('ur'),r.get('at'),None))
            if len(e['refs'])!=e['count'] and not e.get('nocount') and not e.get('gapok'): todo.append((ch,e['n0'],e['page'],'count',len(e['refs']),e['count'],e['gloss'],None,[e['vol'],e['pdf'],e['col'],e['y']],None))
    return D,todo,auto
if __name__=='__main__':
    D,todo,auto=load_all()
    json.dump(D,open(S+'v7/final.json','w'),ensure_ascii=False)
    json.dump(todo,open(S+'v7/todo.json','w'),ensure_ascii=False)
    print(dict(auto),'entries',sum(map(len,D.values())),'refs',sum(len(e['refs']) for E in D.values() for e in E),'todo',len(todo)); print(Counter(t[3] for t in todo))
    for t in todo: print(*t[:8],t[8][:3] if t[8] else '')
