#!/usr/bin/env python3
"""비빅품목등록 엑셀(드라이브 관리프로그램/발주역입력/업체별단품/비빅품목등록/*.xlsx) → 창고 `발주역입력_비빅품목등록`
(발주역입력/비빅품목등록.html 이 읽기만 함).

  python3 비빅품목등록읽기.py <엑셀> --안씀 [--json 나갈파일]   # 표 나눔·셀 수 대조만(창고 안 건드림)
  python3 비빅품목등록읽기.py <엑셀>                           # 창고에 씀 → 다시 읽어 시트별 셀 수·값 대조
  python3 비빅품목등록읽기.py --대조                            # 창고만 다시 읽어 대조(엑셀 경로도 줌)

- 엑셀은 읽기만. 모든 시트(숨은 시트 포함)의 내용 있는 셀(값이 None·'' 아님)을 하나도 빼지 않고 표(직사각형 범위)에 담는다.
  표 = 붙어 있는 셀 덩어리(병합 칸 포함). 제품 블록 시트는 머리 줄(「구성」·「상품명」) 바로 위 제목 줄에서 끊고,
  머리 없는 작은 덩어리는 바로 위(3줄 안·같은 열) 표에 붙인다. 거래명세·현진·업체별단품명 시트는 아래 `손표` 범위.
- 셀 값 = 원본 그대로(글자는 앞뒤 빈칸·줄바꿈·탭까지). 숫자·날짜는 원본 칸 서식대로 보이는 글자(v)와 원래 값(n).
- 병합 칸 = 표 범위 안으로 자른 {r1,c1,r2,c2}.
- 분류(메뉴) 이름 = 원본에 적힌 말(아래 `분류` 참고). 공개 저장소라 업무 값은 이 파일에 적지 않는다.
"""
import sys, os, re, json, datetime, urllib.request, urllib.error, urllib.parse
from collections import OrderedDict, defaultdict
import openpyxl
from openpyxl.utils import get_column_letter as L, range_boundaries

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_비빅품목등록'
조각한도 = 450_000

# 거래명세·현진산업·업체별단품명 = 덩어리가 옆으로 떨어져도 한 표(머리 줄이 이어짐) → 범위를 손으로 정함
손표 = {
    '진아가공': ['A1:M50', 'E53:K58', 'C60:P82', 'H86:J86'],
    '다성가공': ['A1:Q138', 'H141:H141', 'C143:P145'],
    '현진산업': ['A1:N52', 'A55:B82'],
    '업체별단품명': ['A1:U312'],   # 1213: G열 「vivic 등록여부」 더해짐 · 1220: P~U열에 새 칸
    'Sheet1': ['A3:H15', 'A19:H27', 'M19:U38', 'M41:U59'],   # 1220 새 시트: 옆 표와 붙은 줄이 있어 손으로 나눔
}
뺀칸 = {('업체별단품명', 147, 18)}   # 1220 R147 = 금액 → 창고에 안 올림(원본 엑셀은 그대로)
머리말 = {'구성', '상품명'}   # 제품 블록의 머리 줄에 있는 낱말(원본)
# 분류 이름 = 원본 글: 본사 A1 「>>>제품정보 나열」 · 신발장 A87 「신발장 상세정보」 · 진아가공/다성가공 머리 「명세표 파일」 ·
#   표 제목 「진아산업 멤브레인」「다성씨앤씨 멤브레인」「멤브레인필름 소요측정 기준」 · 현진산업 머리 「납품제품명」 · 시트 이름 업체별단품명 · 관련상품
#   (1213 판) 아인 시트 = 제품 블록(본사·조혼과 같은 꼴) → 제품정보 · 새 시트 「재단내역」「amt 재단」 = 시트 이름
분류차례 = ['제품정보', '신발장 상세정보', '명세표', '멤브레인', '납품제품명', '업체별단품명', '관련상품', '재단내역', 'amt 재단']


def 분류(시트, r1, 범위):
    if 시트 in ('본사', '진아', '럭스', '조혼', '아인', 'Sheet1'): return '제품정보'
    if 시트 == '신발장': return '제품정보' if r1 < 87 else '신발장 상세정보'
    if 시트 == '슈가신발장(상세)': return '신발장 상세정보'
    if 시트 in ('진아가공', '다성가공'): return '명세표' if r1 == 1 else '멤브레인'
    if 시트 == '현진산업': return '납품제품명'
    if 시트 in ('업체별단품명', '관련상품', '재단내역', 'amt 재단'): return 시트
    raise SystemExit(f'분류 못 정함: {시트} {범위}')


def 보임(v, f):
    """엑셀이 칸에 보여 주는 글자(서식 = 이 파일에 쓰인 것만: General · #,##0 · #,##0.## · 0.000 · yyyy-mm-dd)."""
    if isinstance(v, str): return v
    if isinstance(v, bool): return 'TRUE' if v else 'FALSE'
    if isinstance(v, datetime.datetime): return v.strftime('%Y-%m-%d') if v.time() == datetime.time(0) else v.strftime('%Y-%m-%d %H:%M:%S')
    if isinstance(v, datetime.date): return v.strftime('%Y-%m-%d')
    if isinstance(v, (int, float)):
        if f == '#,##0': return f'{round(v):,}'
        if f == '#,##0.##':
            s = f'{v:,.2f}'.rstrip('0'); return s[:-1] if s.endswith('.') else s
        if f == '0.000': return f'{v:.3f}'
        if f != 'General': raise SystemExit(f'모르는 서식 {f!r}')
        if isinstance(v, int) or float(v).is_integer(): return str(int(v))
        s = f'{v:.10g}'
        return s
    return str(v)


뺀셈 = []


class 시트:
    def __init__(s, ws):
        s.이름 = ws.title; s.상태 = ws.sheet_state; s.c = {}
        for row in ws.iter_rows():
            for x in row:
                if x.value is None or x.value == '': continue
                if (s.이름, x.row, x.column) in 뺀칸: 뺀셈.append((s.이름, x.coordinate)); continue
                n = x.value if isinstance(x.value, (int, float)) and not isinstance(x.value, bool) else None
                s.c[(x.row, x.column)] = {'v': 보임(x.value, x.number_format), **({'n': n} if n is not None else {})}
        s.병합 = [(m.min_row, m.min_col, m.max_row, m.max_col) for m in ws.merged_cells.ranges]

    def 덩어리(s):
        칸 = set(s.c)
        for r1, c1, r2, c2 in s.병합:
            if (r1, c1) in s.c: 칸 |= {(r, c) for r in range(r1, r2 + 1) for c in range(c1, c2 + 1)}
        본, 덩 = set(), []
        for p in sorted(칸):
            if p in 본: continue
            st, g = [p], []; 본.add(p)
            while st:
                q = st.pop(); g.append(q)
                for dr in (-1, 0, 1):
                    for dc in (-1, 0, 1):
                        n = (q[0] + dr, q[1] + dc)
                        if n in 칸 and n not in 본: 본.add(n); st.append(n)
            덩.append(g)
        return 덩


def 상자(g): return [min(r for r, _ in g), min(c for _, c in g), max(r for r, _ in g), max(c for _, c in g)]


def 표나눔(s):
    """[(r1,c1,r2,c2)] — 이 시트의 표 범위들."""
    if s.이름 in 손표: return [tuple(range_boundaries(a)[i] for i in (1, 0, 3, 2)) for a in 손표[s.이름]]
    조각 = []
    for g in s.덩어리():
        r1, c1, r2, c2 = 상자(g)
        머 = sorted({r for (r, c) in g if (r, c) in s.c and s.c[(r, c)]['v'].strip() in 머리말})
        끊 = [r1] + [h - 1 for h in 머 if h - 1 > r1]
        for i, a in enumerate(끊):
            b = 끊[i + 1] - 1 if i + 1 < len(끊) else r2
            gg = [p for p in g if a <= p[0] <= b]
            if gg: 조각.append({'상': 상자(gg), '머리': any(a <= h <= b for h in 머)})
    표 = [x['상'] for x in 조각 if x['머리']]
    남 = sorted([x['상'] for x in 조각 if not x['머리']])
    외 = []
    for b in 남:   # 머리 없는 작은 덩어리 → 바로 위(3줄 안·열 겹침) 표에 붙임
        겹 = lambda t: not (t[3] < b[1] or t[1] > b[3])
        위 = [t for t in 표 if 겹(t) and t[0] < b[0] and b[0] - t[2] <= 4]
        if 위:
            t = max(위, key=lambda t: t[2])
            t[0], t[1], t[2], t[3] = min(t[0], b[0]), min(t[1], b[1]), max(t[2], b[2]), max(t[3], b[3])
        else: 외.append(b)
    합 = []   # 혼자 남은 덩어리끼리는 1줄 사이·열 겹침이면 한 표
    for b in 외:
        if 합 and b[0] - 합[-1][2] <= 2 and not (합[-1][3] < b[1] or 합[-1][1] > b[3]):
            t = 합[-1]; t[0], t[1], t[2], t[3] = min(t[0], b[0]), min(t[1], b[1]), max(t[2], b[2]), max(t[3], b[3])
        else: 합.append(list(b))
    return [tuple(t) for t in 표 + 합]


def 범위글(r1, c1, r2, c2): return f'{L(c1)}{r1}' if (r1, c1) == (r2, c2) else f'{L(c1)}{r1}:{L(c2)}{r2}'


def 읽기(경로):
    wb = openpyxl.load_workbook(경로, data_only=True)
    S = [시트(ws) for ws in wb]
    표들, 시트셈, 틀림 = [], [], []
    for s in S:
        범위들 = sorted(표나눔(s), key=lambda t: (t[0], t[1]))
        든 = defaultdict(list)
        for i, (r1, c1, r2, c2) in enumerate(범위들):
            칸 = [{'r': r, 'c': c, **s.c[(r, c)]} for (r, c) in sorted(s.c) if r1 <= r <= r2 and c1 <= c <= c2]
            for x in 칸: 든[(x['r'], x['c'])].append(i)
            합 = []
            for a, b, cc, d in s.병합:
                if not (r1 <= a <= r2 and c1 <= b <= c2): continue   # 왼쪽 위가 범위 밖인 병합은 범위 안 칸이 빈칸 → 안 씀
                합.append({'r1': a, 'c1': b, 'r2': min(cc, r2), 'c2': min(d, c2)})
            범 = 범위글(r1, c1, r2, c2)
            표들.append({'id': f'{s.이름}!{범}', '시트': s.이름, '범위': 범, 'r1': r1, 'c1': c1, 'r2': r2, 'c2': c2,
                       '분류': 분류(s.이름, r1, 범), '칸': 칸, '병합': 합, '셀수': len(칸)})
        빠 = [k for k in s.c if k not in 든]; 겹 = [k for k, v in 든.items() if len(v) > 1]
        if 빠 or 겹: 틀림.append(f'{s.이름}: 빠짐 {[L(c) + str(r) for r, c in 빠[:20]]} 겹침 {[L(c) + str(r) for r, c in 겹[:20]]}')
        시트셈.append({'이름': s.이름, '상태': s.상태, '원본': len(s.c), '표에': sum(len(t['칸']) for t in 표들 if t['시트'] == s.이름), '표수': len(범위들)})
    return S, 표들, 시트셈, 틀림


# ───────── 창고(Firestore REST) — 로앤출고읽기.py 와 같은 길(익명 로그인) ─────────
뿌리 = 'projects/vivivic-4b7ef/databases/(default)/documents'


def 값싸기(v):
    if v is None: return {'nullValue': None}
    if isinstance(v, bool): return {'booleanValue': v}
    if isinstance(v, int): return {'integerValue': str(v)}
    if isinstance(v, float): return {'doubleValue': v}
    if isinstance(v, dict): return {'mapValue': {'fields': {k: 값싸기(x) for k, x in v.items()}}}
    if isinstance(v, list): return {'arrayValue': {'values': [값싸기(x) for x in v]}}
    return {'stringValue': str(v)}


def 값풀기(f):
    k, v = next(iter(f.items()))
    if k == 'nullValue': return None
    if k == 'integerValue': return int(v)
    if k == 'mapValue': return {a: 값풀기(b) for a, b in v.get('fields', {}).items()}
    if k == 'arrayValue': return [값풀기(x) for x in v.get('values', [])]
    return v


def 부름(url, body=None, 토큰=None, method=None):
    h = {'content-type': 'application/json'}
    if 토큰: h['Authorization'] = 'Bearer ' + 토큰
    req = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), headers=h,
                                 method=method or ('POST' if body is not None else 'GET'))
    try:
        with urllib.request.urlopen(req, timeout=60) as res: return json.loads(res.read() or b'{}')
    except urllib.error.HTTPError as e: raise RuntimeError(f'{e.code} {e.read().decode()[:300]}')


def 토큰():
    html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '재단.html'), encoding='utf-8').read()
    key = re.search(r'apiKey:\s*"([^"]+)"', html).group(1)
    return 부름(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={key}', {'returnSecureToken': True})['idToken']


def 문서들읽기(모음, t):
    """모음(창고 경로) 안 문서 모두 {id: 값}."""
    나, 쪽 = {}, ''
    while True:
        u = f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(모음)}?pageSize=300' + (f'&pageToken={쪽}' if 쪽 else '')
        d = 부름(u, None, t)
        for x in d.get('documents', []): 나[x['name'].rsplit('/', 1)[1]] = {k: 값풀기(v) for k, v in x.get('fields', {}).items()}
        쪽 = d.get('nextPageToken')
        if not 쪽: return 나


def 쓰기(문서들, t, 지울=()):
    ws = [{'update': {'name': f'{뿌리}/{창고}/{n}', 'fields': {k: 값싸기(v) for k, v in d.items()}}} for n, d in 문서들.items()]
    ws += [{'delete': f'{뿌리}/{창고}/{n}'} for n in 지울]
    for i in range(0, len(ws), 3): 부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': ws[i:i + 3]}, t)


def 묶기(표들, 시트셈, 출처):
    문서, 목, 크, 이 = OrderedDict(), [], 0, 0
    분류목 = []
    for 분 in 분류차례:
        속 = [t for t in 표들 if t['분류'] == 분]
        if not 속: raise SystemExit(f'빈 분류 {분}')
        분류목.append({'이름': 분, '표수': len(속), '시트': list(OrderedDict.fromkeys(t['시트'] for t in 속)), '조각': []})
        조들 = []
        for t in 속:   # 한 표가 조각한도보다 크면 줄 단위로 나눠 같은 id 로 여러 조각에(화면이 id 로 다시 합침 · 「쪽」 = 나눈 차례)
            if len(json.dumps(t, ensure_ascii=False).encode()) <= 조각한도: 조들.append(t); continue
            줄칸 = defaultdict(list)
            for x in t['칸']: 줄칸[x['r']].append(x)
            줄들 = sorted(줄칸); 묶, 칸, 크기, 쪽 = [], [], 0, 0
            for r in 줄들:
                묶.append(r); 칸 += 줄칸[r]; 크기 += len(json.dumps(줄칸[r], ensure_ascii=False).encode())
                if 크기 > 조각한도 * 0.8 or r == 줄들[-1]:
                    조들.append({**t, '칸': 칸, '병합': [m for m in t['병합'] if 묶[0] <= m['r1'] <= 묶[-1]], '셀수': len(칸), '쪽': 쪽}); 쪽 += 1; 묶, 칸, 크기 = [], [], 0
        for t in 조들:
            b = len(json.dumps(t, ensure_ascii=False).encode())
            if not 문서 or 크 + b > 조각한도 or 문서[next(reversed(문서))]['분류'] != 분:
                이 += 1; 문서[f'표_{이:02d}'] = {'분류': 분, '표': []}; 크 = 0; 분류목[-1]['조각'].append(f'표_{이:02d}')
            if b > 조각한도: raise SystemExit(f'조각 너무 큼 {t["id"]} {b}')
            문서[f'표_{이:02d}']['표'].append(t); 크 += b
    문서['_목록'] = {'분류': 분류목, '시트': 시트셈, '출처': 출처, '올린때': datetime.datetime.now().isoformat(timespec='seconds'),
                  '셀수': sum(x['원본'] for x in 시트셈), '표수': len(표들)}
    return 문서


def 대조(S, 받은):
    """창고에서 다시 읽은 문서 → 시트별 셀 수·값이 원본과 같은지."""
    목 = 받은.get('_목록') or {}
    창 = defaultdict(dict)
    for 분 in 목.get('분류', []):
        for j in 분['조각']:
            for t in 받은[j]['표']:
                for x in t['칸']:
                    k = (x['r'], x['c'])
                    if k in 창[t['시트']]: 창[t['시트']][k] = '겹침'
                    else: 창[t['시트']][k] = {kk: x[kk] for kk in ('v', 'n') if kk in x}
    줄, 다 = [], True
    for s in S:
        같 = sum(1 for k, x in s.c.items() if 창[s.이름].get(k) == x or (isinstance(창[s.이름].get(k), dict) and 창[s.이름][k].get('v') == x['v'] and abs(float(창[s.이름][k].get('n', 0)) - float(x.get('n', 0))) < 1e-9))
        더 = len([k for k in 창[s.이름] if k not in s.c])
        ok = 같 == len(s.c) == len(창[s.이름]) and not 더
        다 &= ok
        줄.append(f'  {s.이름}({s.상태}) 원본 {len(s.c)} · 창고 {len(창[s.이름])} · 같은 값 {같}' + ('' if ok else '  ✗'))
    return 다, 줄


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    경로 = a[0]
    S, 표들, 시트셈, 틀림 = 읽기(경로)
    print('── 시트별 셀 수(원본 = 내용 있는 셀 · 표에 = 표 범위에 든 셀)')
    for x in 시트셈: print(f"  {x['이름']}({x['상태']}) 원본 {x['원본']} · 표에 {x['표에']} · 표 {x['표수']}" + (' ✓' if x['원본'] == x['표에'] else ' ✗'))
    print(f"  합 원본 {sum(x['원본'] for x in 시트셈)} · 표에 {sum(x['표에'] for x in 시트셈)}")
    print('  일부러 뺀 칸(금액):', 뺀셈)
    print('── 분류별 표 수')
    for 분 in 분류차례: print(f"  {분}: {sum(1 for t in 표들 if t['분류'] == 분)}")
    if 틀림: print('✗', *틀림, sep='\n'); sys.exit(2)
    if '--json' in sys.argv: json.dump(표들, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=0)
    if '--안씀' in sys.argv: return
    t = 토큰()
    if '--대조' not in sys.argv:
        옛 = 문서들읽기(창고, t)
        문서 = 묶기(표들, 시트셈, os.path.basename(경로))
        쓰기(문서, t, [n for n in 옛 if n not in 문서])
        print('창고에 씀:', 창고, len(문서), '문서')
    다, 줄 = 대조(S, 문서들읽기(창고, t))
    print('── 창고 다시 읽어 대조'); print(*줄, sep='\n')
    if not 다: print('✗ 창고 값이 원본과 다름'); sys.exit(3)
    print('✓ 모든 시트 셀 수·값 같음')


if __name__ == '__main__': main()
