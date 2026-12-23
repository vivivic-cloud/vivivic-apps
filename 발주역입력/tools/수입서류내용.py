#!/usr/bin/env python3
"""수입 서류 안 내용(품목 줄) → 창고 `발주역입력_수입관리/_서류내용_<거래처>` (거래처마다 따로 — 여러 작업자가 동시에 돌려도 안 덮음)
(발주역입력/수입관리.html 「서류내용」 — 한 줄 = 서류 한 품목 줄 · 월·서류 걸러 보기).

  ~/.vivivic/venv/bin/python 수입서류내용.py ~/.vivivic/수입서류연결.json --거래처 Tongda [--안씀]
  ~/.vivivic/venv/bin/python 수입서류내용.py ~/.vivivic/수입서류연결.json --거래처 "E공장1-AMT (수입)"   # 제헤우드(드라이브)
  ~/.vivivic/venv/bin/python 수입서류내용.py ~/.vivivic/수입서류연결.json --거래처 전부   # 나스 걷기 한 번으로 모든 거래처(쉼표로 여럿도)

- 가상환경 ~/.vivivic/venv(저장소 밖) = pdfplumber · xlrd · openpyxl.
- 나스 거래처(연결.json 「연결」): 수입서류읽기.모으기 로 거래처 보기와 같은 PO·CIPL·BL·CO 파일을 골라, 작업용 임시 폴더에 받아 읽고 끝나면 폴더째 지움.
  「연결」 약칭이 같은 거래처(사이공 PTP_1·PTP_2)는 한 번 읽어 둘 다 씀. 파일 이름이 두 갈래(BLCIPL)면 갈래마다 한 벌.
- 드라이브 거래처(연결.json 「드라이브」, 제헤우드): 서류관리 창고 docs_files 의 서버 원본표(cipl.sheets)를 읽기만 · 원본표가 없으면 드라이브 동기 폴더(차수 폴더)의 파일을 그 자리에서 읽기만.
- 엑셀(xlsx·xlsm = openpyxl, xls = xlrd): 보이는 시트 중 CI(이름에 invoice/CI) 시트 먼저, 머리를 찾은 첫 시트 하나.
  PDF(pdfplumber): 쪽마다 표(선 → 안 되면 글자 줄 맞춤)를 이어 한 표로. 글자가 하나도 안 나오면 「스캔」(셈만, 지어 넣지 않음).
  머리줄 = 위 15줄 안에서 머리 낱말이 3개 넘는 첫 줄(바로 밑 줄이 숫자 없는 머리면 칸마다 이어 붙임 — 「제품명 品名」).
  품목 줄 = 머리 밑 ~ 합계 낱말(TOTAL·合计·합계) 줄 앞, 빈 줄 둘이면 끝. 열 이름 = 서류 머리 글자 그대로. 값이 하나도 없는 열은 뺌.
- 서류 날짜 = 서류 위쪽 「DATE」 값(서류관리는 brief.orderDate·invoiceDate). 없으면 파일 이름 속 날짜(날짜출처 = 파일이름).
- 첫 칸이 계좌 글(Beneficiary·BANK·SWIFT·开户 …)인 줄부터는 안 실음(12-22 사장님 허락으로 창고에 있던 것도 지움).
- 연락처(TEL·FAX·메일·attn·담당 …)가 든 값은 안 실음(사람 이름·연락처 빼기).
- 가격 가림 = 서류관리 js/match.js `가격칸` 규칙 + 운송비·运费(12-18 사장님 쪽 지시). **가릴 값은 창고에 안 씀** — `가림` 에 열 이름만.
- 창고 꼴: {올린때, 거래처, 조각, 파일들:[{차수, 서류, 날짜, 날짜출처, 파일, 시트, 열[]}], 줄:[{f(파일들 차례), 값{머리:값}, 가림[], 단품?(수입서류단품.py)}],
  못읽음:{까닭: 개수}} — 900KB 넘으면 줄을 `_서류내용_<거래처>~2` … 로 나눔(첫 문서 조각 = 개수).
"""
import sys, os, re, json, time, datetime, tempfile, shutil, urllib.parse
import openpyxl, xlrd, pdfplumber
import 수입서류읽기 as 나스도구, 수입서류드라이브 as 드도구, 수입서류단품 as 단품도구
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류내용_'   # + 거래처
서류관리 = 'artifacts/vivivic-4b7ef/public/data/docs_files/'
가격말 = re.compile(r'운송비|运费|price|fob|amount|단가|금액|가격|매입가|원가|환율|운임|单价|金额|总价|价格|货值|usd|cny|rmb|currency|value|cost', re.I)
합계칸말 = re.compile(r'^(sub)?total$|^합계$|^총계$|^합$|^合计$|^总计$')
돈표 = re.compile(r'[¥￥$€£]|&yen;|(?:^|[^a-z])(?:cny|usd|rmb)(?:$|[^a-z])', re.I)
연락말 = re.compile(r'\btel\b|\bfax\b|phone|mobile|e-?mail|@|attn|contact|담당|联系人|电话|手机|先生|小姐', re.I)
계좌말 = re.compile(r'^\s*(?:bene|bank|swift|account|a/c|开户|收款|银行)', re.I)   # 송금 계좌 글 — 여기부터 표 끝(창고에 안 씀)
합계말 = re.compile(r'total|合计|總計|总计|小计|합계', re.I)
머리말 = re.compile(r'goods|marks|c/t|meas|cbm|n\.w|g\.w|unit|price|amount|fob|qty|quantity|수량|数量|pcs|product|desc|제품명|품명|品名|code|color|컬러|size|사이즈|尺寸|model|item', re.I)
날짜꼴 = [(re.compile(r'(20\d\d)[.\-/](\d{1,2})[.\-/](\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'(20\d\d)年(\d{1,2})月(\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'\b(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*-(\d{2,4})\b', re.I), lambda m: (m[3] if len(m[3]) == 4 else '20' + m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[2][:3].lower()) + 1), m[1])),
         (re.compile(r'\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[.\-/ ]+(\d{1,2})[.\-/, ]+(20\d\d)', re.I), lambda m: (m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[1][:3].lower()) + 1), m[2]))]


def 날짜(s):
    for 꼴, 뽑 in 날짜꼴:
        m = 꼴.search(str(s or ''))
        if m:
            y, mo, d = 뽑(m)
            return f'{y}-{int(mo):02d}-{int(d):02d}'
    return ''


def 글(v):
    if v is None: return ''
    if isinstance(v, float): v = round(v, 4); return str(int(v)) if v.is_integer() else str(v)
    if isinstance(v, datetime.datetime): return v.strftime('%Y-%m-%d')
    return str(v).strip()


def 칸글(m): return re.sub(r'\s+', '', m.lower())


def 가격칸(머리):   # 서류관리 js/match.js 가격칸 의 칸 고르기 그대로
    칸 = set()
    for c, m in enumerate(머리):
        if not m:
            if c - 1 in 칸: 칸.add(c)
            continue
        if 가격말.search(m) or 합계칸말.search(칸글(m)): 칸.add(c)
    return 칸


def 표뜨기(rows):
    """rows(글 2차원) → (머리[], 품목줄[], 위 글) — 머리를 못 찾으면 None"""
    for h, r in enumerate(rows[:60]):
        if sum(1 for v in r if v and 머리말.search(v)) < 3: continue
        머리 = list(r)
        if h + 1 < len(rows):
            n = rows[h + 1]
            if sum(1 for v in n if v) >= 3 and not any(re.search(r'\d', v) for v in n if v):
                머리 = [' '.join(x for x in (a, b) if x) for a, b in zip(머리 + [''] * (len(n) - len(머리)), n + [''] * (len(머리) - len(n)))]
                h += 1
        줄, 빈 = [], 0
        for r2 in rows[h + 1:]:
            if not any(r2):
                if not 줄: continue   # 머리와 첫 품목 사이 빈 줄
                빈 += 1
                if 빈 >= 2: break
                continue
            if any(합계말.search(v) for v in r2 if v): break
            빈 = 0; 줄.append(r2)
        return 머리, 줄, rows[:h]
    return None


def 낱말줄(pg):
    """선 없는 PDF 표 → 글 줄(같은 높이 낱말) · 칸 = 머리줄 낱말 덩이의 가로 자리에 가장 가까운 칸.
    shortcut: 머리 한 줄 기준 · 두 줄 머리·칸 넘친 글은 어긋날 수 있음 — 서류 꼴이 많이 틀리면 꼴별로 고침."""
    낱 = sorted(pg.extract_words(keep_blank_chars=False, use_text_flow=False), key=lambda w: (round(w['top']), w['x0']))
    줄들 = []
    for w in 낱:
        if 줄들 and abs(줄들[-1][0]['top'] - w['top']) < 5: 줄들[-1].append(w)
        else: 줄들.append([w])
    덩 = lambda ws: [g for g in _묶(sorted(ws, key=lambda w: w['x0']))]
    덩줄 = [덩(ws) for ws in 줄들]
    머 = next((d for d in 덩줄 if sum(1 for g in d if 머리말.search(g['t'])) >= 3), None)
    if not 머: return [[' '.join(g['t'] for g in d)] for d in 덩줄]
    가운 = [(g['x0'] + g['x1']) / 2 for g in 머]
    가까운 = lambda g: min(range(len(머)), key=lambda k: abs((g['x0'] + g['x1']) / 2 - 가운[k]))
    mi = 덩줄.index(머); 머글 = [g['t'] for g in 머]
    while mi + 1 < len(덩줄) and 줄들[mi + 1][0]['top'] - 줄들[mi][0]['top'] < 12 and not any(re.search(r'\d', g['t']) for g in 덩줄[mi + 1]):
        for g in 덩줄.pop(mi + 1): 머글[가까운(g)] += ' ' + g['t']   # 두 줄 머리(「NO OF PKGS」)
        줄들.pop(mi + 1)
    out = []
    for d in 덩줄:
        if d is 머: out.append(머글); continue
        r = [''] * len(머)
        for g in d:
            c = 가까운(g)
            r[c] = (r[c] + ' ' + g['t']).strip()
        out.append(r)
    return out


def _묶(ws):   # 한 줄 낱말 → 사이가 6pt 넘게 벌어지면 다른 칸
    g = None
    for w in ws:
        if g and w['x0'] - g['x1'] <= 6: g['t'] += ' ' + w['text']; g['x1'] = w['x1']
        else:
            if g: yield g
            g = {'t': w['text'], 'x0': w['x0'], 'x1': w['x1']}
    if g: yield g


def 시트들(경로):
    """파일 → [(시트 이름, rows 글 2차원)] · 읽을 수 없는 꼴이면 까닭(str)"""
    확 = 경로.rsplit('.', 1)[-1].lower()
    if 확 in ('xlsx', 'xlsm'):
        wb = openpyxl.load_workbook(경로, data_only=True)
        return [(ws.title, [[글(v) for v in r] for r in ws.iter_rows(values_only=True)]) for ws in wb.worksheets if ws.sheet_state == 'visible']
    if 확 == 'xls':
        wb = xlrd.open_workbook(경로)
        def 칸(c):
            if c.ctype == xlrd.XL_CELL_DATE: return xlrd.xldate_as_datetime(c.value, wb.datemode).strftime('%Y-%m-%d')
            return 글(c.value)
        return [(ws.name, [[칸(c) for c in ws.row(i)] for i in range(ws.nrows)]) for ws in wb.sheets() if ws.visibility == 0]
    if 확 == 'pdf':
        with pdfplumber.open(경로) as pdf:
            if not ''.join(pg.extract_text() or '' for pg in pdf.pages).strip(): return '스캔'
            쪽들 = []
            for i, pg in enumerate(pdf.pages):
                선 = [[글(v).replace('\n', ' ') for v in r] for t in pg.extract_tables() for r in t]
                낱 = 낱말줄(pg)
                찬 = lambda rows: sum(sum(1 for v in r if v) for r in (표뜨기(rows) or ([], []))[1])   # 품목 줄에 찬 칸 수
                쪽들.append((f'PDF {i + 1}쪽', 선 if 찬(선) > 찬(낱) else 낱))
        return 쪽들
    return f'꼴 {확}'


def 엑셀(경로, 갈래=''):
    ss = 시트들(경로)
    if isinstance(ss, str): return ss
    ss.sort(key=lambda x: -1 if 갈래 == 'PO' and x[0].strip() == 'PO' else 0 if re.search(r'invoice|(^|[^A-Z])CI([^A-Z]|$)', x[0], re.I) else 1)
    for 이름, rows in ss:
        t = 표뜨기(rows)
        if t: return 이름, t[0], t[1], t[2] + rows[len(t[2]):]   # 날짜 = 머리 위 먼저, 없으면 서류 전체(PDF 는 DATE 줄이 표 밑에도)
    return '표 못 찾음'


def 번호칸펴기(머리, 줄):
    """머리 하나가 「번호 | 제품 글」 두 칸을 덮는 표(사이공 CI·PL) — 제품 글을 그 머리 밑으로(안 하면 머리 없는 칸이라 빠짐)"""
    줄 = [list(r) for r in 줄]
    for c in range(len(머리) - 1):
        두 = [(r[c], r[c + 1]) for r in 줄 if len(r) > c + 1]
        if not 머리[c] or 머리[c + 1] or not any(re.search(r'[A-Za-z가-힣]{2}', b) for _, b in 두) or not all(re.fullmatch(r'(?:\d{1,3}(?:-\d{1,2})?)?', a) for a, _ in 두): continue
        for r in 줄:
            if len(r) > c + 1 and r[c + 1]: r[c], r[c + 1] = r[c + 1], ''
    return 줄


def 담기(뜻, 시트, 머리, 줄, 날, 날출, 모음):
    줄 = 번호칸펴기(머리, 줄)
    가림칸 = 가격칸(머리)
    쓸 = [c for c in range(len(머리)) if 머리[c] and any(c < len(r) and r[c] for r in 줄)]
    f = len(모음['파일들'])
    모음['파일들'].append({'차수': 뜻['차수'], '서류': 뜻['서류'], '날짜': 날, '날짜출처': 날출, '파일': 뜻['파일'], '시트': 시트, '열': [머리[c] for c in 쓸]})
    for r in 줄:
        if 계좌말.search(next((v for v in r if v), '')): break
        값, 가림 = {}, []
        for c in 쓸:
            v = r[c] if c < len(r) else ''
            if c in 가림칸 or (v and 돈표.search(v)):
                if v: 가림.append(머리[c])
                continue
            if v and not 연락말.search(v): 값[머리[c]] = v   # 연락처·담당자 글은 안 실음
        if 값: 모음['줄'].append({'f': f, '값': 값, '가림': 가림})


def 위날짜(위):
    """머리 위 글에서 「DATE」 붙은 칸 → 같은 칸 나머지 · 오른쪽 칸 · 바로 밑 줄(같은 칸부터) 차례로 첫 날짜"""
    for j, r in enumerate(위):
        for i, v in enumerate(r):
            m = re.search(r'\bdate\b\s*[:：]?\s*(.*)', v or '', re.I)
            if not m or re.search(r'deliver|due|eta\b|etd\b|arriv|ship|departure|납기|선적|交货|交期', v, re.I): continue   # 납기·선적일 말고 서류 날짜
            밑 = 위[j + 1][i:] if j + 1 < len(위) else []
            for w in [m[1]] + r[i + 1:] + 밑:
                d = 날짜(w)
                if d: return d
    return ''


def 쓰기(거, 값, t):
    줄 = 값['줄']; 크기 = len(json.dumps(값, ensure_ascii=False).encode()); n = max(1, -(-크기 // 800_000))
    조각 = [줄[i * len(줄) // n:(i + 1) * len(줄) // n] for i in range(n)]
    이름들 = [문서 + 거] + [f'{문서}{거}~{i + 1}' for i in range(1, n)]
    for i, (이름, 몫) in enumerate(zip(이름들, 조각)):
        v = {**값, '조각': n, '줄': 몫} if i == 0 else {'줄': 몫}
        부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit',
            {'writes': [{'update': {'name': f'{뿌리}/{창고}/{이름}', 'fields': {k: 값싸기(x) for k, x in v.items()}}}]}, t)
        받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 이름)}', None, t)
        if 값풀기(받['fields']['줄']) != 몫: print(f'✗ {이름} 창고 값이 읽은 줄과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {", ".join(이름들)} ({크기} 바이트) · 다시 읽어 같음')


걸은 = None


def 나스읽기(설정, 거):
    시작 = time.time()
    나스도구.나스, 나스도구.공유, 나스도구.뿌리폴더 = 설정['나스'], 설정['공유'], 설정['뿌리폴더']
    global 걸은
    if 걸은 is None: 걸은 = 나스도구.모으기(설정['연결'])[0]   # 나스 걷기(몇 분)는 한 번만 — 여러 거래처를 한 번에 돌릴 때
    거래처 = 걸은
    print(f'나스 목록 {time.time() - 시작:.0f}초')
    모음 = {'파일들': [], '줄': [], '못읽음': {}}; 임시 = tempfile.mkdtemp(prefix='수입서류_')
    try:
        for c in 거래처[거]:
            받은 = {}
            for g in 나스도구.갈래들:
                for x in c[g]:
                    if x['원'] not in 받은:
                        경로 = os.path.join(임시, f'{len(받은)}.' + x['원'].rsplit('.', 1)[-1].lower())
                        open(경로, 'wb').write(나스도구.받기(x['원'])); 받은[x['원']] = 경로
                    뜻 = {'차수': c['차수'], '서류': g, '파일': x['이름']}
                    try: t = 엑셀(받은[x['원']])
                    except Exception as e: t = f'오류 {type(e).__name__}'
                    if isinstance(t, str):
                        print('  못읽음', t, g, x['이름'])
                        모음['못읽음'][t] = 모음['못읽음'].get(t, 0) + 1; continue
                    시트, 머리, 줄, 위 = t
                    날 = 위날짜(위); 날출 = '서류' if 날 else '파일이름'
                    담기(뜻, 시트, 머리, 줄, 날 or 날짜(x['이름']), 날출, 모음)
    finally:
        shutil.rmtree(임시)
    return 모음


def 드라이브읽기(설정, 거):
    s = [d for d in 설정['드라이브'] if d['거래처'] == 거]
    차수들 = 드도구.모으기({'드라이브': s})[거]; 뿌리이름 = os.path.basename(s[0]['폴더']).split(' (')[0]
    모음 = {'파일들': [], '줄': [], '못읽음': {}}; t = 토큰()
    for c in 차수들:
        for g in ('PO', 'CIPL'):
            for x in c[g]:
                경 = x.get('경로') or os.path.join(c['차수'], x['이름'])
                id = '~'.join([뿌리이름, *경.split(os.sep)])
                try: d = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/' + urllib.parse.quote(서류관리 + id), None, t)
                except Exception: d = {}
                f = {k: 값풀기(v) for k, v in d.get('fields', {}).items()}; ci = f.get('cipl') or {}
                ss = sorted(ci.get('sheets') or [], key=lambda q: 0 if re.fullmatch(r'CI|발주서', q.get('name', '')) else 1)
                if not ss:   # 서류관리 원본표 없음 → 드라이브 동기 폴더 파일을 그 자리에서 읽기만
                    try: tt = 엑셀(os.path.join(s[0]['폴더'], 경), g)   # PO·CI·PL 이 한 파일이면 PO = 「PO」 시트
                    except Exception as e: tt = f'오류 {type(e).__name__}'
                    if isinstance(tt, str):
                        print('  못읽음', tt, g, x['이름']); 모음['못읽음'][tt] = 모음['못읽음'].get(tt, 0) + 1; continue
                    시트, 머리, 줄, 위 = tt; 날 = 위날짜(위)
                    담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, 시트, 머리, 줄, 날 or 날짜(x['이름']), '서류' if 날 else '파일이름', 모음); continue
                q = ss[0]; rows = [[글(v) for v in (r.get('c') if isinstance(r, dict) else r)] for r in q['rows']]
                h, ff = q.get('h', 1), q.get('f', len(rows))
                b = ci.get('brief') or {}
                날 = 날짜(b.get('orderDate') or ci.get('invoiceDate') or ''); 날출 = '서류' if 날 else '파일이름'
                담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, q['name'], rows[h - 1] if h else [], rows[h:ff], 날 or 날짜(x['이름']), 날출, 모음)
    return 모음


def main():
    if '--시험' in sys.argv:
        assert 번호칸펴기(['품명', '', 'Qty'], [['1', 'Gana TABLE', '5'], ['1-1', 'Dara', '6']]) == [['Gana TABLE', '', '5'], ['Dara', '', '6']]
        assert 번호칸펴기(['품명', '', 'Qty'], [['가나', '설명 글', '5']]) == [['가나', '설명 글', '5']]   # 번호 칸이 아니면 그대로
        print('✓ 시험 통과'); return
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if '--거래처' not in sys.argv or not a: print(__doc__); sys.exit(1)
    고른 = sys.argv[sys.argv.index('--거래처') + 1]; a = [x for x in a if x != 고른]
    설정 = json.load(open(os.path.expanduser(a[0]), encoding='utf-8')); 시작 = time.time()
    드거 = [d['거래처'] for d in 설정.get('드라이브', [])]
    거들 = list(설정['연결']) + 드거 if 고른 == '전부' else 고른.split(',')
    한 = set()
    for 거 in 거들:
        if 거 in 한: continue
        if 거 in 설정['연결']:
            같은 = [k for k, v in 설정['연결'].items() if sorted(v) == sorted(설정['연결'][거])]; 모음 = 나스읽기(설정, 거)
        elif 거 in 드거: 같은 = [거]; 모음 = 드라이브읽기(설정, 거)
        else: raise SystemExit(f'✗ 연결.json 에 없는 거래처 {거}')
        한.update(같은); 셈 = {}
        for x in 모음['줄']:
            k = 모음['파일들'][x['f']]['서류']; 셈[k] = 셈.get(k, 0) + 1
        print(f'{"·".join(같은)}: 읽은 서류 {len(모음["파일들"])} · 줄 {len(모음["줄"])} {셈} · 못읽음 {모음["못읽음"]} · {time.time() - 시작:.0f}초')
        if '--안씀' in sys.argv: continue
        t = 토큰()
        자료 = 단품도구.자료읽기(t)
        for k in 같은: print('단품', k, dict(단품도구.붙이기(k, 모음, 자료)))   # v1.15.0 줄마다 벤더피아 단품
        for k in 같은: 쓰기(k, {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '거래처': k, **모음}, t)
    print(f'걸린 시간 {time.time() - 시작:.0f}초')


if __name__ == '__main__': main()
