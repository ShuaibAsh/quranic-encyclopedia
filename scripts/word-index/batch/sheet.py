import os
import sys,json,subprocess,glob
S=os.environ['WORD_INDEX_WORK']+'/'
B=os.getcwd()+'/data/raw/books/'
EN={v:glob.glob(B+f'QE-en/*Volume-0{v}*')[0] for v in(6,7,8)}; UR={v:glob.glob(B+f'QE/Volume-0{v}*')[0] for v in(6,7,8)}
def sheet(out,items,ncol=4,ed='en'):
    """items: (label, vol, pdfpage, col, y, before, after)"""
    f=EN if ed=='en' else UR; L=[]
    for lab,v,p,c,y,b,a in items:
        y=.077+.83*y
        x=(.07,.52) if c==0 else (.49,.93)
        L.append('\t'.join(map(str,(f[v],p,*x,y-b,y+a,lab))))
    subprocess.run([S+'strips',out,str(ncol)],input='\n'.join(L)+'\n',text=True,check=True)
