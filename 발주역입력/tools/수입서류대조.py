"""수입서류대조.py — 창고에 든 줄을 원본 엑셀과 다시 견줌(1-1 사장님 「원본과 동일한게 기본아니야?」 · 「전체 업체 다확인해」)
읽는 프로그램(수입서류엑셀.py)의 읽기를 안 쓰고 openpyxl/xlrd 로 따로 읽음 → 같은 잘못을 같이 하지 않게. 수입서류엑셀.py --씀 끝에 저절로 이어 돎(따로 예약된 것 없음).
보고 넘긴 것은 ~/.vivivic/수입서류대조_본것.json 에 적어 두고 새로 생긴 어긋남만 알림: 글·제품명·수량이 다름, 숨은 줄에 수량, 원본에 있는데 안 들어온 줄, 수량이 안 읽힌 줄. PDF 는 못 견줌(눈으로).
쓰는 법: python 수입서류대조.py [--본것]   --본것 = 지금 나온 것을 다 확인했다고 적음"""
import sys,os,re,json,collections,unicodedata,warnings,openpyxl,xlrd; warnings.filterwarnings('ignore')
import 수입서류엑셀 as X
S=X.문서들읽기(X.창고,X.표()); N=lambda s:unicodedata.normalize('NFC',str(s)); 앞='_서류내용_'
D=json.load(open(os.path.expanduser('~/.vivivic/수입서류연결.json')))['비빅폴더']['뿌리'].split('/관리프로그램')[0]; 길=collections.defaultdict(list)
for b in ('관리프로그램/발주역입력/수입서류','중국'):
    for r,_,fs in os.walk(os.path.join(D,b)):
        for f in fs:
            if re.search(r'\.(xlsx?|xlsm)$',f,re.I) and not f.startswith('~$'): 길[N(f)].append(os.path.join(r,f))
def 뼈(v):
    if v is None: return ''
    if isinstance(v,float): v=round(v,4); v=int(v) if v==int(v) else v
    return re.sub(r'[^0-9a-z가-힣一-龥]','',N(v).lower().replace('\u3000',' '))
def 수(v):
    try: return float(re.sub(r'[,\s]','',re.sub(r'(?i)(pcs|sets?|ctns?|ea|kg|m|개)\.?$','',str(v).strip())))
    except: return None
캐={}
def 시트(p):
    if p in 캐: return 캐[p]
    o={}
    if open(p,'rb').read(2)==b'PK':
        import io
        for ws in openpyxl.load_workbook(io.BytesIO(open(p,'rb').read()),data_only=True).worksheets:
            o[N(ws.title)]=([[c for c in r] for r in ws.iter_rows(values_only=True,min_row=1,min_col=1)],{i-1 for i,d in ws.row_dimensions.items() if d.hidden},{openpyxl.utils.column_index_from_string(k)-1 for k,d in ws.column_dimensions.items() if d.hidden})
    else:
        try: wb=xlrd.open_workbook(p,formatting_info=True)
        except Exception: wb=xlrd.open_workbook(p)
        for ws in wb.sheets(): o[N(ws.name)]=([ws.row_values(i) for i in range(ws.nrows)],{i for i,d in ws.rowinfo_map.items() if d.hidden},set())
    캐[p]=o; return o
수말=re.compile(r"qty|quantity|수량|数量|q'ty",re.I); 결=[]
for k in sorted(S):
    d=S[k]
    if not k.startswith(앞) or '파일들' not in d: continue
    거=k[len(앞):]; 줄=[r for n in [k]+[f'{k}~{i}' for i in range(2,(d.get('조각') or 1)+1)] for r in S[n]['줄']]; c=collections.Counter(); 말=[]
    묶=collections.defaultdict(list)
    for r in 줄: 묶[r['f']].append(r)
    for f,F in enumerate(d['파일들']):
        이=N(F['파일'].split('/')[-1]); ps=길.get(이,[])
        if len(ps)>1:
            밑=N(F['파일']); q=[p for p in ps if N(p).endswith(밑) and N(F['차수'].split(' ')[0]) in N(p)] or [p for p in ps if N(p).endswith(밑)]; ps=q or ps
        c['표']+=1
        if not ps or F.get('시트') is None or str(F.get('시트')).startswith(('PDF','표 PDF')): c['엑셀로 못 견준 표']+=1; 말.append(('원본 못 견줌',F['차수'],F['서류'],이,F.get('시트'))); continue
        good=None
        for p in ps:
            sh=시트(p); s=sh.get(N(F['시트'])) or next((v for n,v in sh.items() if n.strip()==N(F['시트']).strip()),None)
            if not s: continue
            rows,hid,hc=s; 뼈들=[[뼈(v) for v in r] for r in rows]; used=set(); at=0; bad=[]; 행=[]
            for r in 묶[f]:
                want=[뼈(v) for v in r['값'].values()]; want=[w for w in want if w]; best=None
                for i in [*range(at,len(rows)),*range(0,at)]:
                    if i in used: continue
                    have=set(뼈들[i]); n=sum(w in have for w in want)
                    if best is None or n>best[0]: best=(n,i)
                    if n==len(want): break
                n,i=best if best else (0,0); used.add(i); at=i+1; 행.append(i)
                miss=[h for h,v in r['값'].items() if 뼈(v) and 뼈(v) not in set(뼈들[i])]
                bad.append((r,i,miss,i in hid))
            sc=sum(len(b[2]) for b in bad)
            if good is None or sc<good[0]: good=(sc,p,rows,hid,used,bad,뼈들,행)
        if good is None: c['엑셀로 못 견준 표']+=1; 말.append(('시트 없음',F['차수'],이,F['시트'])); continue
        sc,p,rows,hid,used,bad,뼈들,행=good
        for r,i,miss,h in bad:
            c['견준 줄']+=1; 단=r.get('단품') or {}
            miss=[m for m in miss if not re.search(r'cbm|비율|weight|n\.w|g\.w',m,re.I)]
            if miss: c['글이 다른 줄']+=1; 말.append(('다름',F['차수'],F['서류'],이,i+1,{m:(r['값'][m][:60]) for m in miss},[str(x)[:40] for x in rows[i] if x not in (None,'')][:9]))
            if bool(r.get('숨'))!=h: c['숨김 표시 다름']+=1; 말.append(('숨',F['차수'],이,i+1,h))
            q=[수(v) for hh,v in r['값'].items() if 수말.search(hh) and not re.search(r'carton|ctn|box|price|cbm|kg',hh,re.I)]; q=[x for x in q if x]
            if h: c['숨은 줄']+=1; c['숨은 줄인데 수량 있음']+=bool(단.get('양')); 
            if h and 단.get('양'): 말.append(('숨은 줄에 수량',F['차수'],F['서류'],이,i+1,단.get('제') or 단.get('명'),단['양'],단.get('코드')))
            if 단 and 단.get('양') and q and 단['양'] not in q: c['수량 다름']+=1; 말.append(('수량',F['차수'],이,i+1,단['양'],q))
            if not 단 and q and not h: 말.append(('수량은 있는데 제품 줄로 안 셈',F['차수'],F['서류'],이,i+1,sorted(v[:30] for v in r['값'].values())[:5]))
            if 단 and not h and not 단.get('양'): c['보이는데 수량 없음']+=1; 말.append(('보이는데 수량 없음',F['차수'],F['서류'],이,i+1,(단.get('제') or 단.get('명') or '')[:50],{a:b for a,b in r['값'].items() if 수말.search(a)}))
            if 단.get('제') and 뼈(단['제']) not in 뼈들[i] and not r.get('합'): c['제품명 다름']+=1; 말.append(('제품명',F['차수'],이,i+1,단['제']))
        # 원본에는 있는데 안 들어온 줄: 견준 줄들 사이·아래 보이는 줄 중 글 2칸 + 숫자 2칸
        lo,hi=min(행),max(행)
        for i in range(lo,min(len(rows),hi+6)):
            if i in used: continue
            t=[v for v in rows[i] if isinstance(v,str) and re.search(r'[A-Za-z가-힣一-龥]{2}',v)]; m=[v for v in rows[i] if isinstance(v,(int,float)) and v]
            if t and m and not any(re.search(r'total|합계|小计|合计|sub|总|balance|deposit',v,re.I) for v in t): c['안 들어온 줄?']+=1; 말.append(('안 들어온 줄?',F['차수'],F['서류'],이,i+1,'숨음' if i in hid else '',[str(v)[:30].replace('\n',' ') for v in rows[i] if v not in (None,'')][:8]))
    결.append((거,dict(c),말))
본길=os.path.expanduser('~/.vivivic/수입서류대조_본것.json'); 본=set(json.load(open(본길))) if os.path.exists(본길) else set()
모두=[json.dumps([거,*m],ensure_ascii=False,default=str,sort_keys=True) for 거,_,말 in 결 for m in 말]; 새=[m for m in 모두 if m not in 본]
print(f"원본 대조: {sum(c['견준 줄'] for _,c,_ in 결 if '견준 줄' in c)}줄 · 새로 어긋난 것 {len(새)}"); [print('  ⚠',m[:300]) for m in 새]
if '--본것' in sys.argv: json.dump(sorted(모두),open(본길,'w'),ensure_ascii=False,indent=0); print('✓ 본 것으로 적음',len(모두))
elif 새: sys.exit(1)
