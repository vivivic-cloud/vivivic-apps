#!/usr/bin/env python3
"""수입 서류 안 내용(품목 줄) → 창고 `발주역입력_수입관리/_서류내용`
(발주역입력/수입관리.html 「서류내용」 — 한 줄 = 서류 한 품목 줄 · 월·서류 걸러 보기).

  python3 수입서류내용.py <목록.json> --안씀   # 읽은 줄만 찍음
  python3 수입서류내용.py <목록.json>          # 창고에 씀 → 다시 읽어 대조

- <목록.json>(저장소 밖 ~/.vivivic/수입서류내용예시.json) =
  {"파일": [{거래처, 차수, 서류, 로컬(작업용으로 받아 둔 엑셀), 파일(차수 폴더 아래 이름)}],
   "서류관리": [{거래처, 차수, 서류, id(서류관리 창고 docs_files 문서 id — 서버가 이미 뜬 원본표 cipl.sheets 를 읽기만)}]}
- 엑셀: 보이는 시트 중 CI(이름에 invoice/CI) 시트 하나, 없으면 첫 표 시트 하나. 머리줄 = 위 15줄 안에서 머리 낱말이 3개 넘는 첫 줄
  (바로 밑 줄이 숫자 없는 머리면 칸마다 이어 붙임 — 「제품명 品名」). 품목 줄 = 머리 밑 ~ 합계 낱말(TOTAL·合计·합계) 줄 앞, 빈 줄 둘이면 끝.
  열 이름 = 서류 머리 글자 그대로. 값이 하나도 없는 열은 뺌.
- 서류 날짜 = 서류 위쪽 「DATE」 칸 값(서류관리는 brief.orderDate·invoiceDate). 없으면 파일 이름 속 날짜(날짜출처 = 파일이름).
- 가격 가림 = 서류관리 js/match.js `가격칸` 규칙 그대로(가격말·합계칸말·비가격말·돈표). **가릴 값은 창고에 안 씀**(수입관리는 로그인이 없어 늘 가림) — `가림` 에 열 이름만.
"""
import sys, re, json, datetime, urllib.parse
import openpyxl
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류내용'
서류관리 = 'artifacts/vivivic-4b7ef/public/data/docs_files/'
가격말 = re.compile(r'price|fob|amount|단가|금액|가격|매입가|원가|환율|운임|单价|金额|总价|价格|货值|usd|cny|rmb|currency|value|cost', re.I)
합계칸말 = re.compile(r'^(sub)?total$|^합계$|^총계$|^합$|^合计$|^总计$')
돈표 = re.compile(r'[¥￥$€£]|&yen;|(?:^|[^a-z])(?:cny|usd|rmb)(?:$|[^a-z])', re.I)
합계말 = re.compile(r'total|合计|總計|总计|小计|합계', re.I)
머리말 = re.compile(r'qty|quantity|수량|数量|pcs|product|desc|제품명|품명|品名|code|color|컬러|size|사이즈|尺寸|model|item', re.I)
날짜꼴 = [(re.compile(r'(20\d\d)[.\-/](\d{1,2})[.\-/](\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'([A-Za-z]{3})[.\-/ ](\d{1,2})[.\-/, ]+(20\d\d)'), lambda m: (m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[1].lower()) + 1), m[2]))]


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
    for h, r in enumerate(rows[:15]):
        if sum(1 for v in r if v and 머리말.search(v)) < 3: continue
        머리 = list(r)
        if h + 1 < len(rows):
            n = rows[h + 1]
            if sum(1 for v in n if v) >= 3 and not any(re.fullmatch(r'[\d.,]+', v) for v in n if v):
                머리 = [' '.join(x for x in (a, b) if x) for a, b in zip(머리 + [''] * (len(n) - len(머리)), n + [''] * (len(머리) - len(n)))]
                h += 1
        줄, 빈 = [], 0
        for r2 in rows[h + 1:]:
            if not any(r2):
                빈 += 1
                if 빈 >= 2: break
                continue
            if any(합계말.search(v) for v in r2 if v): break
            빈 = 0; 줄.append(r2)
        return 머리, 줄, rows[:h]
    return None


def 엑셀(경로):
    wb = openpyxl.load_workbook(경로, data_only=True)
    시트들 = [ws for ws in wb.worksheets if ws.sheet_state == 'visible']
    시트들.sort(key=lambda ws: 0 if re.search(r'invoice|(^|[^A-Z])CI([^A-Z]|$)', ws.title, re.I) else 1)
    for ws in 시트들:
        rows = [[글(v) for v in r] for r in ws.iter_rows(values_only=True)]
        t = 표뜨기(rows)
        if t: return ws.title, *t
    return None


def 담기(뜻, 시트, 머리, 줄, 날, 날출, 모음):
    가림칸 = 가격칸(머리)
    쓸 = [c for c in range(len(머리)) if 머리[c] and any(c < len(r) and r[c] for r in 줄)]
    for r in 줄:
        값, 가림 = {}, []
        for c in 쓸:
            v = r[c] if c < len(r) else ''
            if c in 가림칸 or (v and 돈표.search(v)):
                if v: 가림.append(머리[c])
                continue
            if v: 값[머리[c]] = v
        if not 값: continue
        모음.append({'거래처': 뜻['거래처'], '차수': 뜻['차수'], '서류': 뜻['서류'], '날짜': 날, '날짜출처': 날출, '파일': 뜻['파일'], '시트': 시트,
                    '열': [머리[c] for c in 쓸], '값': 값, '가림': 가림})


def 위날짜(위):
    for r in 위:
        for i, v in enumerate(r):
            if re.fullmatch(r'DATE\s*:?', v or '', re.I):
                for w in r[i + 1:]:
                    d = 날짜(w)
                    if d: return d
    return ''


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    목 = json.load(open(a[0], encoding='utf-8')); 모음 = []; 못 = []
    for 뜻 in 목.get('파일', []):
        t = 엑셀(뜻['로컬'])
        if not t: 못.append(뜻['파일']); continue
        시트, 머리, 줄, 위 = t
        날 = 위날짜(위); 날출 = '서류' if 날 else '파일이름'
        담기(뜻, 시트, 머리, 줄, 날 or 날짜(뜻['파일']), 날출, 모음)
    t = 토큰() if 목.get('서류관리') else None
    for 뜻 in 목.get('서류관리', []):
        d = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/' + urllib.parse.quote(서류관리 + 뜻['id']), None, t)
        f = {k: 값풀기(v) for k, v in d['fields'].items()}; c = f.get('cipl') or {}
        뜻 = {**뜻, '파일': f['name']}
        시트들 = sorted(c.get('sheets') or [], key=lambda s: 0 if re.fullmatch(r'CI|발주서', s.get('name', '')) else 1)
        if not 시트들: 못.append(f['name']); continue
        s = 시트들[0]; rows = [[글(v) for v in (r.get('c') if isinstance(r, dict) else r)] for r in s['rows']]
        h, ff = s.get('h', 1), s.get('f', len(rows))
        머리 = rows[h - 1] if h else []
        b = c.get('brief') or {}
        날 = 날짜(b.get('orderDate') or c.get('invoiceDate') or ''); 날출 = '서류' if 날 else '파일이름'
        담기(뜻, s['name'], 머리, rows[h:ff], 날 or 날짜(f['name']), 날출, 모음)
    for x in 모음[:3]: print(json.dumps(x, ensure_ascii=False)[:300])
    셈 = {}
    for x in 모음: 셈[(x['거래처'], x['서류'], x['날짜'], x['날짜출처'])] = 셈.get((x['거래처'], x['서류'], x['날짜'], x['날짜출처']), 0) + 1
    for k, n in 셈.items(): print(*k, n, '줄')
    if 못: print('못 읽음:', 못)
    if '--안씀' in sys.argv: return
    값 = {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '예시': True, '줄': 모음}
    크 = len(json.dumps(값, ensure_ascii=False).encode()); assert 크 < 900_000, 크
    t = t or 토큰()
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit',
        {'writes': [{'update': {'name': f'{뿌리}/{창고}/{문서}', 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 문서)}', None, t)
    if 값풀기(받['fields']['줄']) != 모음: print('✗ 창고 값이 읽은 줄과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {창고}/{문서} ({크} 바이트) · {len(모음)}줄 · 다시 읽어 같음')


if __name__ == '__main__': main()
