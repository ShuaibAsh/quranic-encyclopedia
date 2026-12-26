import os
import json,re,collections
S=os.environ['WORD_INDEX_WORK']+'/v7/'; R=os.getcwd()+'/data/raw/index/'
D=json.load(open(S+'final.json')); OV=json.load(open(S+'overrides.json'))
N={'ج':(5,'05-jim','الجيم'),'ح':(6,'06-ha','الحاء'),'خ':(7,'07-kha','الخاء'),'د':(8,'08-dal','الدال'),'ذ':(9,'09-dhal','الذال'),'ر':(10,'10-ra','الراء'),'ز':(11,'11-zay','الزاي'),'س':(12,'12-sin','السين'),'ش':(13,'13-shin','الشين'),'ص':(14,'14-sad','الصاد'),'ض':(15,'15-dad','الضاد'),'ط':(16,'16-ta','الطاء'),'ع':(18,'18-ayn','العين'),'غ':(19,'19-ghayn','الغين'),'ف':(20,'20-fa','الفاء'),'ق':(21,'21-qaf','القاف')}
FIX=dict(x.split('=') for x in '''ج48=لجاعلون ح6=حاجزين ح26=حافظوا ح37=بحاملين ح267=حملها ح281=الحنث ح308=لحياتي ح310=حيتانهم خ35=خافية خ15=خاسرة خ53=خامدين خ61=خبت خ140=خطاياهم خ152=خطيئته ح22=الحافرة د10=داحضة ذ4=لذائقو ذ5=لذائقون ذ56=ذكراها ذ65=ذكرهم ر5=رأتهم ر115=الرجعى ر131=رحلة ز65=زلزلة ج134=فجعلناهن ج117=جزيتهم ج114=جزعنا س15=سئلت س24=سائق س60=سالمون س64=بالساهرة س156=السرائر س223=سكرة س245=سلطانيه ش26=شاهدون ش30=الشتاء ش68=شركاءهم ش69=شركاؤكم ش70=شركاؤنا ش116=شقي ش182=شيعة ص14=صاحبته ص43=صامتون ص32=الصافون ع2=عائدون ع52=عاملة ع207=العزى ع212=عسر ع232=عشية ع345=عليون ع427=أفعيينا غ14=غافلا غ77=غطاءك ف32=فاقرة ف74=الفجرة ف113=فرضناها'''.split())
FIXN=dict(x.split('=') for x in 'ح14=الحاسبين خ170=خلاقكم د1=دأب ر6=رأس ر23=رأيته ر125=رجمناك ط44=طريقة ق53=قانتين س356=بسيماهم ص29=صاغرون'.split())
def key(k): return k.split('#')[0]
tot=mis=0
for c,E in D.items():
    out=[]; vols=collections.defaultdict(list)
    for e in E:
        k=c+str(e['n0']); refs=[]; cor=[]; ren=[]
        for r in e['refs']:
            q=r['key']
            if q.startswith('1:') and k!='ح244':
                n=int(q[2:])
                if n==1: refs.append('basmala'); continue
                nq='1:6' if k=='ص116' and n==7 else '1:7' if n==7 else f'1:{n-1}'
                if nq!=q: ren.append({'ref':nq,'printed':q})
                q=nq
            refs.append(q)
            if r.get('printed'): cor.append({'ref':q,'printed':r['printed']}); mis+=1
        x={'pageEn':e['page'],**({'volumeEn':e['vol']} if c in 'جق' else {}),'rasm':FIX.get(k,e['rasm']),'ar':e['ar'],'count':len(refs) if e.get('nocount') else e['count']}
        if e.get('nocount'): x['uncounted']=True
        x['meaning']={'en':e['gloss']}; x['refs']=refs
        if cor: x['corrected']=cor
        if ren: x['renumbered']=ren
        out.append(x); vols[e['vol']].append(e['page']); tot+=len(refs)
    for q,v in FIXN.items():
        if q[0]==c: assert not (out[int(q[1:])-1]['rasm'][:1]!=v[:1]),q; out[int(q[1:])-1]['rasm']=v
    n,f,t=N[c]
    LET={'ج':[(6,785,807),(7,9,50)],'ح':[(7,51,118)],'خ':[(7,119,172)],'د':[(7,173,200)],'ذ':[(7,201,220)],'ر':[(7,221,328)],'ز':[(7,329,344)],'س':[(7,345,424)],'ش':[(7,425,474)],'ص':[(7,475,514)],'ض':[(7,515,528)],'ط':[(7,529,546)],'ع':[(7,569,670)],'غ':[(7,671,694)],'ف':[(7,695,734)],'ق':[(7,735,806),(8,9,76)]}[c]
    src=[{'edition':'en','volume':v,'pageStart':a-8,'pageEnd':max(vols[v]+[a-8])} for v,a,b in LET]
    doc={'_about':f"Letter {n} (حرف {t}) of al-Fihris al-Jāmiʿ li-Alfāẓ al-Qurʾān, English edition. Entries in book order. 'rasm' is the headword without diacritics (used to find the word in the source verse text); 'ar' is the OCR reading of the printed headword, NOT proofread, used only to choose between homographs and never displayed. Transcribed 2026-12-25 by Vision OCR; every reference compared with the Urdu edition; doubtful references, counts and glosses read by eye, not every page. 'corrected': misprinted reference, with what the book prints. 'renumbered': al-Fatiha is numbered from the Basmala in the book and from al-Hamd in the source. 'basmala': the book's 1:1. 'uncounted': the book prints no count. See docs/word-index.md. Awaiting review.",
     'letter':{'number':n,'char':c,'title':'حرف '+t},'sourceEn':src[0]}
    if len(src)>1: doc['sourceEnMore']=src[1:]
    doc['entries']=out
    json.dump(doc,open(R+f+'.json','w'),ensure_ascii=False,indent=1)
print(tot,'refs',mis,'misprints')
