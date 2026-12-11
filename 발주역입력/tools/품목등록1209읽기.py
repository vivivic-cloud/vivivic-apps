#!/usr/bin/env python3
"""vivic 품목등록1209 엑셀(시트 12개) → 창고 `발주역입력_품목등록1209` (vivic품목등록1209.html 이 읽음).

  python3 품목등록1209읽기.py <엑셀> --안씀 [--json 나갈파일]   # 셈·견줌만
  python3 품목등록1209읽기.py <엑셀>                           # 창고에 씀

- 엑셀은 읽기만. 값은 원본 그대로(앞뒤 빈칸·줄바꿈만 정리), 줄마다 시트·셀 자리를 붙인다.
- 비어 있지 않은 모든 셀이 어느 주제 줄에든 들어갔는지 센다(안 들어간 셀 = 「참고」 로 감 · 제목·머리 셀은 따로 셈).
- 공개 저장소라 업무 값은 이 파일에 적지 않는다.
"""
import sys, os, re, json, datetime, importlib.util
from collections import defaultdict, OrderedDict
import openpyxl
from openpyxl.utils import get_column_letter as L, column_index_from_string as C

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_품목등록1209'
조각한도 = 500_000


def 값(v):
    if v is None: return ''
    if isinstance(v, datetime.datetime): return v.strftime('%Y-%m-%d')
    if isinstance(v, float):
        v = round(v, 6); return int(v) if v == int(v) else v
    if isinstance(v, str): return re.sub(r'\s+', ' ', v).strip()
    return v


class 시트:
    def __init__(s, ws):
        s.이름 = ws.title; s.상태 = ws.sheet_state; s.c = {}
        for r in ws.iter_rows():
            for x in r:
                if x.value is not None and 값(x.value) != '': s.c[(x.row, x.column)] = 값(x.value)
        s.합친 = {}
        for m in ws.merged_cells.ranges:
            for r in range(m.min_row, m.max_row + 1):
                for c in range(m.min_col, m.max_col + 1): s.합친[(r, c)] = (m.min_row, m.min_col)
        s.쓴 = set(); s.머리 = set()
        s.끝행 = max([r for r, _ in s.c] or [0]); s.끝열 = max([c for _, c in s.c] or [0])

    def g(s, r, c, 합=False):
        if (r, c) in s.c: s.쓴.add((r, c)); return s.c[(r, c)]
        if 합 and (r, c) in s.합친 and s.합친[(r, c)] in s.c: return s.c[s.합친[(r, c)]]
        return ''

    def 행(s, r, a, b): return [c for c in range(a, b + 1) if (r, c) in s.c]


def 자리(r, cs): return f'{L(min(cs))}{r}' if len(cs) == 1 else f'{L(min(cs))}{r}:{L(max(cs))}{r}'


부속칸 = ['시트', '셀', '제품코드', '제품명', '합판', '납품처 품목', '구성', '필름', '재단 사이즈', '수량/1조', '엣지면', '우라홈', '마감 사이즈', '비고']
상세칸 = ['시트', '셀', '제품코드', '제품명', '거래처', '거래처', '거래처', '거래처', '거래처', '자재', '가공', '구성', '필름', '재단 사이즈', '수량/1조', '엣지면', '우라홈']


def 블록들(s):
    """머리 줄에 「구성」「재단 사이즈」 가 있는 표를 열 묶음마다 찾아 (제품코드, 제품명, 줄들) 로."""
    머 = []
    for (r, c), v in sorted(s.c.items()):
        if v != '구성': continue
        처 = c
        while (r, 처 - 1) in s.c and 처 > 1: 처 -= 1
        if s.c.get((r, 처)) == '구성': 처 -= 1          # 머리 「합판」 이 빠진 표
        끝 = c
        while (r, 끝 + 1) in s.c: 끝 += 1
        머.append((r, 처, 끝))
    for r, a, b in 머:
        for c in range(a, b + 1):
            if (r, c) in s.c: s.머리.add((r, c))
    오른 = lambda a: min([x for _, x, _ in 머 if x > a] or [b0 + 3 for b0 in [max(b for _, _, b in 머)]]) - 1
    for r, a, b in 머:
        상세 = s.c.get((r, a)) == '거래처'
        제 = next(x for x in range(r - 1, 0, -1) if s.행(x, a, b))
        제칸 = s.행(제, a, b); 코드 = s.c[(제, 제칸[0])]; 이름 = [s.c[(제, c)] for c in 제칸[1:]]
        for c in 제칸: s.머리.add((제, c))
        다음 = [x for x, a2, b2 in 머 if x > r and not (b2 < a or a2 > b)]
        끝 = s.끝행
        if 다음:
            n = min(다음); a2, b2 = next((p, q) for x, p, q in 머 if x == n and not (q < a or p > b))
            끝 = next(x for x in range(n - 1, 0, -1) if s.행(x, a2, b2)) - 1
        yield 상세, r, a, b, (b if 상세 else max(b, 오른(a))), 끝, 코드, ' / '.join(map(str, 이름)), f'{L(제칸[0])}{제}'


def 부속읽기(시트들, 부속, 상세표):
    for s in 시트들:
        for 상세, h, a, b, b2, 끝, 코드, 이름, 제셀 in 블록들(s):
            머 = {c: (s.c.get((h, c)) or '합판') for c in range(a, b + 1)}
            for r in range(h + 1, 끝 + 1):
                cs = s.행(r, a, b2)
                if not cs: continue
                if not [c for c in cs if c <= b]: continue
                if len(cs) == 1 and cs[0] == a: continue      # 절 제목
                if 상세:
                    상세표.append([s.이름, 자리(r, cs), 코드, 이름] + [s.g(r, c, True) for c in range(a, b + 1)])
                else:
                    d = {}
                    for c in range(a, b + 1): d[re.sub(r'\(1T\)$', '', 머[c])] = s.g(r, c)
                    비 = ' '.join(str(s.g(r, c)) for c in cs if c > b)
                    부속.append([s.이름, 자리(r, cs), 코드, 이름] + [d.get(k, '') for k in 부속칸[4:-1]] + [비])


명세칸 = ['시트', '셀', '일자', '명세표 파일', '품목', '사이즈', '수량', '단가', '공급가액÷수량(셈한 값)', '공급가액', '세액', '작업구분', 'PO / 비고']


def 명세읽기(s, 명세):
    머 = {s.c[(1, c)]: c for c in range(1, s.끝열 + 1) if (1, c) in s.c}
    for c in 머.values(): s.머리.add((1, c))
    쓸 = [머[k] for k in ['월', '일자', '명세표 파일', 'PO / 비고', '품목', '사이즈', '수량', '단가', '공급가액', '세액', '작업구분'] if k in 머]
    for r in range(2, s.끝행 + 1):
        if not re.match(r'\d{4}-', str(s.c.get((r, 머['일자']), ''))): continue
        g = lambda k: s.g(r, 머[k]) if k in 머 else ''
        g('월'); 단, 수, 공 = g('단가'), g('수량'), g('공급가액')
        셈 = round(공 / 수) if 단 == '' and 수 and 공 else ''
        명세.append([s.이름, 자리(r, [c for c in 쓸 if (r, c) in s.c]), g('일자'), g('명세표 파일'), g('품목'), g('사이즈'), 수, 단, 셈, 공, g('세액'), g('작업구분'), g('PO / 비고')])


변동칸 = ['시트', '셀', '품목', '사이즈 / 규격', '단가', '공급가액÷수량(셈한 값)', '시기', '건수']


def 변동셈(명세, 현):
    묶 = OrderedDict()
    for x in sorted(명세, key=lambda x: (x[0] != 명세[0][0], x[2])): 묶.setdefault((x[0], x[4], x[5]), []).append(x)
    out = []
    for (시, 품, 사), xs in sorted(묶.items(), key=lambda k: (k[0][0] != 명세[0][0], str(k[0][1]), str(k[0][2]))):
        떼 = []
        for x in xs:
            k = (x[7], x[8])
            if 떼 and 떼[-1][0] == k: 떼[-1][1].append(x)
            else: 떼.append((k, [x]))
        for (단, 셈), ys in 떼:
            시기 = ys[0][2] if ys[0][2] == ys[-1][2] else f'{ys[0][2]} ~ {ys[-1][2]}'
            out.append([시, ' '.join(y[1].split(':')[0] for y in ys), 품, 사, 단, 셈, 시기, len(ys)])
    ni = len(현['칸']) - 1
    for x in 현['줄']:
        글 = str(x[ni]).lstrip('※ ').strip()
        if 글 == '': continue
        for 조 in re.split(r' → | · ', 글):
            m = re.match(r'^(.+?)\((.+월)\)$', 조)
            단 = m.group(1) if m else 조
            if re.fullmatch(r'[\d,]+', 단): 단 = int(단.replace(',', ''))
            out.append([x[0], f"N{x[1].split(':')[0][1:]}", x[2], x[3], 단, '', (m.group(2) if m else ''), ''])
    return out


수율칸 = ['시트', '셀', '가공', '두께', '사이즈', '사용제품', '발주재단률', '멤브레인수율/1판', '필름커팅m/1판', '필름소요면적㎡/1판', '필름소요량㎡/1p', '알판', '알판사이즈/재단률', '부속', '필름(현진)', '합판', '합판업체', '미확인사항']


def 수율읽기(s, 수율):
    h = next((r for (r, c), v in s.c.items() if v == '발주재단률'), None)
    if not h: return
    a = min(c for (r, c) in s.c if r == h); 끝 = max(c for (r, c) in s.c if r == h)
    for c in range(a, 끝 + 1): s.머리.add((h, c))
    k = next(c for c in range(a, 끝 + 1) if '알판' in str(s.c.get((h, c), '')))
    알 = s.c[(h, k)].split('알판')[0].strip()
    for r in range(h + 1, s.끝행 + 1):
        if not (r, a + 1) in s.c or not (r, a) in s.c: continue
        v = [s.g(r, c) for c in range(a, 끝 + 1)]; i = k - a
        수율.append([s.이름, 자리(r, s.행(r, a, 끝)), s.c[(h, a)]] + v[:i] + [알 if v[i] != '' else '', v[i]] + v[i + 1:])


def 목록읽기(s, 칸수=None):
    """첫 줄이 머리인 표(끊김 없이 이어진 줄까지) — 머리가 되풀이되면 건너뜀."""
    머c = [c for c in range(1, s.끝열 + 1) if (1, c) in s.c]
    a, b = min(머c), max(머c); 머 = [s.c.get((1, c), '') for c in range(a, b + 1)]
    for c in 머c: s.머리.add((1, c))
    줄 = []
    for r in range(2, s.끝행 + 1):
        cs = s.행(r, a, b)
        if not cs: break
        if s.c.get((r, a)) == 머[0]:
            for c in cs: s.머리.add((r, c))
            continue
        줄.append([s.이름, 자리(r, cs)] + [s.g(r, c) for c in range(a, b + 1)])
    return {'칸': ['시트', '셀'] + 머, '줄': 줄}


관련칸 = ['시트', '셀', '단품코드', '단품명', '구분', '상품명', '판매상태', '상품코드', '구성 단품']


def 관련읽기(s, 단품):
    줄, 묶 = [], OrderedDict(); 지 = None; 코드들 = sorted({str(x[5]) for x in 단품['줄']}, key=len, reverse=True)
    for r in range(1, s.끝행 + 1):
        v = {c: s.c.get((r, c), '') for c in range(1, 5)}
        if str(v[4]).startswith('←'):
            t = str(v[1]); 코 = next((k for k in 코드들 if t == k or t.startswith(k + ' ')), t.split(' ')[0])
            지 = (코, t[len(코):].strip(), re.sub(r'^.*\((.*)\)$', r'\1', str(v[4])), f'A{r}')
            묶[지] = 0
            for c in (1, 4): s.머리.add((r, c))
        elif v[1] == '상품명':
            for c in range(1, 5): s.머리.add((r, c))
        elif 지 and any(x != '' for x in v.values()):
            줄.append([s.이름, 자리(r, s.행(r, 1, 4)), 지[0], 지[1], 지[2]] + [s.g(r, c) for c in range(1, 5)]); 묶[지] += 1
    return 줄, 묶


def 짝읽기(부속, 현):
    """합판 이름 ↔ 납품처 품목(같은 줄에 함께 적힌 것)."""
    현셀 = {}
    for x in 현['줄']: 현셀.setdefault(re.sub(r'\s+', ' ', str(x[2])), x[1].split(':')[0])
    m = OrderedDict()
    for x in 부속:
        if x[4] != '' and x[5] != '': m.setdefault((x[0], x[4], x[5]), []).append(x[1].split(':')[0])
    return [[k[0], ' '.join(v), k[1], k[2], len(v), 현셀.get(k[2], '')] for k, v in sorted(m.items())]


# ───────── 시트끼리 다른 값 ─────────
다른칸 = ['구분', '제품코드', '항목', '시트', '셀', '값', '시트', '셀', '값']


def 부이름(n): return re.sub(r'\s', '', str(n))


def 다름셈(부속, 상세표, 명세, 수율, 단품, 관련묶, 관련줄, S):
    out = []
    def 더(구, 코, 항, a, b): out.append([구, 코, 항, *a, *b])
    첫 = lambda 셀: 셀.split(':')[0]
    # 1) 같은 제품코드 부속표가 두 곳 — 부속 이름·순번마다 견줌
    제 = OrderedDict()
    for x in 부속: 제.setdefault(x[2], OrderedDict()).setdefault((x[0], re.match(r'[A-Z]+', x[1]).group(), x[3]), []).append(x)
    표 = OrderedDict()
    for 코, d in 제.items():
        조 = []
        for (시, 열, 명), xs in d.items():
            # 같은 시트 같은 열에 같은 제품코드·이름이 떨어져 있으면 따로
            떼, 앞 = [], None
            for x in xs:
                r = int(re.search(r'\d+', x[1]).group())
                if 앞 is None or r - 앞 > 4: 떼.append([])
                떼[-1].append(x); 앞 = r
            조 += 떼
        # 열이 다른 줄(첫 칸이 빈 줄)은 같은 표 — 시트·이름이 같고 행이 이어지면 합침
        합 = []
        for t in sorted(조, key=lambda t: (t[0][0], int(re.search(r'\d+', t[0][1]).group()))):
            r0 = int(re.search(r'\d+', t[0][1]).group())
            for u in 합:
                if u[0][0] == t[0][0] and u[0][3] == t[0][3] and min(abs(int(re.search(r'\d+', y[1]).group()) - r0) for y in u) <= 4: u += t; break
            else: 합.append(list(t))
        표[코] = 합
    def 순번(xs, i):
        셈 = defaultdict(int); o = OrderedDict()
        for x in xs:
            k = 부이름(x[i]); 
            if not k: continue
            셈[k] += 1; o[k + (f' {셈[k]}' if 셈[k] > 1 else '')] = x
        return o
    for 코, 들 in 표.items():
        for j in range(1, len(들)):
            A, B = 순번(들[0], 6), 순번(들[j], 6); 구 = '같은 제품코드 부속표'
            a0, b0 = 들[0][0], 들[j][0]
            for k in list(A) + [k for k in B if k not in A]:
                if k in A and k in B:
                    for i in (4, 7, 8, 9, 10, 11, 12):
                        if A[k][i] != B[k][i]: 더(구, 코, f'{k} {부속칸[i]}', (A[k][0], 첫(A[k][1]), A[k][i]), (B[k][0], 첫(B[k][1]), B[k][i]))
                else:
                    x = A.get(k) or B.get(k); y = (x[0], 첫(x[1]), x[8]); 없 = ((b0 if k in A else a0)[0], '', '')
                    더(구, 코, f'{k} 줄', *((y, 없) if k in A else (없, y)))
    # 2) 부속표 ↔ 상세표(같은 제품코드) — 사이즈 · 구성으로 짝
    상제 = OrderedDict()
    for x in 상세표: 상제.setdefault((x[0], x[2]), []).append(x)
    낱 = lambda t: frozenset(w.replace('EO', 'E0') for w in re.split(r'[-\s]+', str(t)) if w and w != 'LPM')
    for (시, 코), xs in 상제.items():
        if 코 not in 표: continue
        ps = 표[코][0]; 남 = list(ps)
        for x in xs:
            구성, 규, 수 = 부이름(x[11]), x[13], x[14]
            짝 = [p for p in 남 if p[8] == 규 and (부이름(p[6]).split('-')[0] == 구성.split('-')[0])]
            if not 짝: 짝 = [p for p in 남 if p[8] == 규]
            if not 짝:
                더('부속표 ↔ 상세', 코, f'{구성} {규}', ('', '', ''), (시, 첫(x[1]), 수)); continue
            for p in 짝: 남.remove(p)
            p = 짝[0]; 이름 = f'{구성} {규}'; 합수 = sum(q[9] for q in 짝 if isinstance(q[9], (int, float)))
            견 = [('구성', '·'.join(str(q[6]) for q in 짝), x[11], lambda a, b: 부이름(a) == 부이름(b)),
                 ('합판', p[4], f'{x[9]} {x[10]}', lambda a, b: 낱(a) == 낱(b)),
                 ('필름', p[7], x[12], lambda a, b: str(a) == str(b)), ('수량/1조', 합수, x[14], lambda a, b: a == b),
                 ('엣지면', p[10], x[15], lambda a, b: a == b), ('우라홈', p[11], x[16], lambda a, b: a == b)]
            for 항, a, b, 같 in 견:
                if not 같(a, b): 더('부속표 ↔ 상세', 코, f'{이름} {항}', (p[0], 첫(p[1]), a), (시, 첫(x[1]), b))
        for p in 남:
            if p[8] != '': 더('부속표 ↔ 상세', 코, f'{부이름(p[6])} {p[8]}', (p[0], 첫(p[1]), p[9]), (시, '', ''))
    # 3) 재단률·수율 표 ↔ 부속표·상세표(같은 부속 사이즈)
    for u in 수율:
        for x in 부속:
            if x[8] != u[4] or '멤브레인' not in str(x[4]): continue
            if x[5] != '' and x[5] != u[15]: 더('재단률·수율 ↔ 부속표', x[2], f'{부이름(x[6])} {u[4]} 합판', (u[0], 첫(u[1]), u[15]), (x[0], 첫(x[1]), x[5]))
            if x[7] != u[14]: 더('재단률·수율 ↔ 부속표', x[2], f'{부이름(x[6])} {u[4]} 필름', (u[0], 첫(u[1]), u[14]), (x[0], 첫(x[1]), x[7]))
        for x in 상세표:
            if x[13] != u[4] or '멤브레인' not in str(x[10]): continue
            if 부이름(u[16]) not in 부이름(x[4]): 더('재단률·수율 ↔ 상세', x[2], f'{x[11]} {u[4]} 합판업체', (u[0], 첫(u[1]), u[16]), (x[0], 첫(x[1]), x[4]))
            if x[12] != u[14]: 더('재단률·수율 ↔ 상세', x[2], f'{x[11]} {u[4]} 필름', (u[0], 첫(u[1]), u[14]), (x[0], 첫(x[1]), x[12]))
    # 4) 제품명 · 매입처 · 관련상품 수
    i = {k: n for n, k in enumerate(단품['칸'])}
    단 = {str(x[i['단품코드']]): x for x in 단품['줄']}
    봄 = set()
    for x in list(부속) + list(상세표):
        k = (x[0], x[2], x[3])
        if k in 봄: continue
        봄.add(k); 제셀 = 제품셀[(x[0], x[2], x[3])]
        y = 단.get(str(x[2]))
        if not y: 더('제품코드', x[2], '제품코드', (x[0], 제셀, x[2]), (단품['줄'][0][0], '', ''))
        elif 부이름(y[i['단품명']]) != 부이름(x[3]): 더('제품명', x[2], '제품명', (x[0], 제셀, x[3]), (y[0], 'E' + y[1].split(':')[0][1:], y[i['단품명']]))
    for (코, 명, 매, 셀), n in 관련묶.items():
        y = 단.get(코); 관 = 관련줄[0][0]
        if not y: 더('관련상품', 코, '단품코드', (관, 셀, 코), (단품['줄'][0][0], '', '')); continue
        행 = y[1].split(':')[0][1:]
        if 부이름(y[i['단품명']]) != 부이름(명): 더('관련상품', 코, '단품명', (관, 셀, 명), (y[0], 'E' + 행, y[i['단품명']]))
        적 = {a: int(b) for a, b in re.findall(r'(\S+) (\d+)', str(y[i['관련상품']]))}
        셈 = defaultdict(int)
        for z in 관련줄:
            if z[2] == 코 and z[6] != '': 셈[z[6]] += 1
        for k in set(적) | set(셈):
            if 적.get(k, 0) != 셈.get(k, 0): 더('관련상품', 코, f'{k} 수', (관, 셀, f'{셈.get(k, 0)} (셈한 값)'), (y[0], 'N' + 행, y[i['관련상품']]))
    for 코 in 단:
        if 코 not in {k[0] for k in 관련묶}: 더('관련상품', 코, '단품코드', (단[코][0], 'D' + 단[코][1].split(':')[0][1:], 코), (관련줄[0][0], '', ''))
    # 5) 한 줄 안에서 셈이 안 맞는 것
    for x in 명세:
        if '' not in (x[6], x[7], x[9]) and abs(x[6] * x[7] - x[9]) > 1:
            더('수량×단가 ≠ 공급가액', '', f'{x[2]} {x[4]} {x[5]}'.strip(), (x[0], 첫(x[1]), x[9]), (x[0], '', f'{round(x[6] * x[7], 2)} (셈한 값)'))
    for x in 단품['줄']:
        a, b, c = (x[i[next(k for k in i if k.startswith(t))]] for t in ('조립비', '철물비', '합계'))
        if c != '' and (a or 0) + (b or 0) != c: 더('조립비+철물비 ≠ 합계', x[i['단품코드']], '합계', (x[0], 첫(x[1]), c), (x[0], '', f'{(a or 0) + (b or 0)} (셈한 값)'))
    수 = lambda t: [float(n) for n in re.findall(r'\d+(?:\.\d+)?', str(t))]
    for x in 부속:
        a, b = 수(x[8]), 수(x[12])
        if len(a) == 2 and len(b) == 2 and max(abs(a[0] - b[0]), abs(a[1] - b[1])) > 2: 더('재단 ↔ 마감 사이즈', x[2], 부이름(x[6]), (x[0], 첫(x[1]), x[8]), (x[0], 첫(x[1]), f'{x[12]} {x[13]}'.strip()))
    # 소계
    for s in S.values():
        for (r, c), v in sorted(s.c.items()):
            if not isinstance(v, str) or not v.endswith('소계'): continue
            앞 = v.split(' 작업')[0]
            ys = [x for x in 명세 if x[0] == s.이름 and x[11] == 앞]
            for c2 in range(c + 1, s.끝열 + 1):
                w = s.c.get((r, c2))
                if w is None: continue
                셈 = sum(y[6] for y in ys if y[6] != '') if s.c.get((1, c2)) == '수량' else sum(y[9] for y in ys if y[9] != '')
                if 셈 != w: 더('소계 ≠ 줄 합', '', f'{v} {s.c.get((1, c2), "")}', (s.이름, f'{L(c2)}{r}', w), (s.이름, '', f'{셈} (셈한 값)'))
    # 명세 사이즈 ↔ 부속 사이즈 — 품목 낱말이 같은데 사이즈가 1~2mm 다른 것
    크기 = lambda t: tuple(sorted(수(t))) if re.fullmatch(r'\d+(\.\d+)?\*\d+(\.\d+)?', str(t)) else None
    규들 = [(부이름(x[6]), x[2], x[0], 첫(x[1]), x[8], 크기(x[8])) for x in 부속] + [(부이름(u[5]) + 부이름(u[13]), '', u[0], 첫(u[1]), u[4], 크기(u[4])) for u in 수율]
    명묶 = OrderedDict()
    for x in 명세:
        if 크기(x[5]): 명묶.setdefault((x[0], x[4], x[5]), []).append(첫(x[1]))
    for (시, 품, 사), 셀들 in 명묶.items():
        z = 크기(사); 말 = [w for w in re.findall(r'[가-힣]{2,}', 품) if w not in ('품명', '미기재')]
        if any(g[5] == z for g in 규들): continue
        봄2 = set()
        for g in 규들:
            if g[5] and max(abs(g[5][0] - z[0]), abs(g[5][1] - z[1])) <= 2 and any(w in g[0] for w in 말) and (g[2], g[4]) not in 봄2:
                봄2.add((g[2], g[4])); 더('명세 사이즈 ↔ 부속 사이즈', '', 품, (시, ' '.join(셀들), 사), (g[2], g[3], g[4]))
    # 같은 내용이 두 시트에 되풀이되면 한 줄로
    모 = OrderedDict()
    for x in out: 모.setdefault((*x[:6], x[8]), []).append(x)
    out = [[*k[:6], ' · '.join(OrderedDict.fromkeys(y[6] for y in ys)), ' · '.join(OrderedDict.fromkeys(y[7] for y in ys)), k[6]] for k, ys in 모.items()]
    # 치수·수량·업체가 다른 것 먼저, 이름·표기가 다른 것 뒤
    return sorted(out, key=lambda x: (2 if x[0] == '제품명' else 1 if x[2].split(' ')[-1] in ('필름', '구성') else 0))


제품셀 = {}


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True); 식 = openpyxl.load_workbook(sys.argv[1])
    S = OrderedDict((ws.title, 시트(ws)) for ws in wb)
    찾 = lambda *t: next(s for s in S.values() if all(any(v == k for (r, c), v in s.c.items() if r == 1) for k in t))
    부속, 상세표, 명세, 수율 = [], [], [], []
    부시 = [s for s in S.values() if any(v == '구성' for v in s.c.values())]
    for s in 부시:
        for b in 블록들(s): 제품셀[(s.이름, b[6], b[7])] = 제품셀.get((s.이름, b[6], b[7]), b[8])
    부속읽기(부시, 부속, 상세표)
    for s in S.values():
        if any(v == '명세표 파일' for (r, _), v in s.c.items() if r == 1): 명세읽기(s, 명세); 수율읽기(s, 수율)
    현 = 목록읽기(찾('납품제품명')); 단품 = 목록읽기(찾('단품코드', '단품명'))
    관s = next(s for s in S.values() if any(str(v).startswith('←') for v in s.c.values()))
    관련, 관련묶 = 관련읽기(관s, 단품)
    단품['칸'] = [k if k else '구분' for k in 단품['칸']]
    # 미확인 — 「?」·미확인·미기재·오류 글자가 든 셀, 줄은 있는데 비어 있는 칸
    미 = []
    for s in S.values():
        for (r, c), v in sorted(s.c.items()):
            if (r, c) in s.머리: continue
            if isinstance(v, str) and (re.search(r'\?|미확인|미기재', v) or v.startswith('#')): 미.append([s.이름, f'{L(c)}{r}', '적힌 글자', v])
    for u in 수율:
        if u[17] != '': 미.append([u[0], u[1].split(':')[1], '미확인사항', f'{u[4]} {u[5]} — {u[17]}'])
    for x in 부속:
        if x[6] == '': continue
        for i in (8, 9):
            if x[i] == '': 미.append([x[0], x[1].split(':')[0], '빈칸', f'{x[2]} {x[6]} — {부속칸[i]}'])
        if x[7] == '' and (x[10] not in ('', 0, 'X') or '멤브레인' in str(x[4])): 미.append([x[0], x[1].split(':')[0], '빈칸', f'{x[2]} {x[6]} {x[8]} — 필름'])
    for x in 상세표:
        if x[12] == '': 미.append([x[0], x[1].split(':')[0], '빈칸', f'{x[2]} {x[11]} {x[13]} — 필름'])
    # 참고 — 어느 표에도 안 들어간 셀
    참 = []
    for s in S.values():
        행 = OrderedDict()
        for (r, c) in sorted(s.c):
            if (r, c) not in s.쓴 and (r, c) not in s.머리: 행.setdefault(r, []).append(c)
        for r, cs in 행.items():
            덩 = []
            for c in cs:
                if 덩 and c - 덩[-1][-1] == 1: 덩[-1].append(c)
                else: 덩.append([c])
            for d in 덩:
                참.append([s.이름, 자리(r, d)] + [' | '.join(str(s.g(r, c)) for c in d)])
    다름 = 다름셈(부속, 상세표, 명세, 수율, 단품, 관련묶, 관련, S)
    주제 = [('부속표', 부속칸, 부속), ('신발장 상세', 상세칸, 상세표), ('가공 명세', 명세칸, 명세), ('단가 변동', 변동칸, 변동셈(명세, 현)),
          ('재단률·수율·필름 소요', 수율칸, 수율), ('납품 품목', 현['칸'], 현['줄']), ('합판 ↔ 납품처 품목', ['시트', '셀', '합판', '납품처 품목', '건수', '납품 품목 셀'], 짝읽기(부속, 현)),
          ('단품', 단품['칸'], 단품['줄']), ('관련상품', 관련칸, 관련), ('시트끼리 다른 값', 다른칸, 다름), ('미확인', ['시트', '셀', '구분', '내용'], 미), ('참고', ['시트', '셀', '내용'], 참)]
    print('── 시트별: 셀(비어 있지 않음) = 표에 들어간 셀 + 제목·머리 셀')
    for s in S.values():
        남 = [k for k in s.c if k not in s.쓴 and k not in s.머리]
        print(f'  {s.이름}({s.상태}) 행 {len({r for r, _ in s.c})} · 셀 {len(s.c)} = {len(s.쓴)} + {len(s.머리 - s.쓴)}' + (' ✓' if not 남 else f' ✗ 빠짐 {len(남)} {[L(c) + str(r) for r, c in 남[:10]]}')
              + ' · 줄 ' + ' '.join(f'{n} {k}' for n, k in ((n, sum(1 for x in 줄 if x[0] == s.이름)) for n, _, 줄 in 주제 if n not in ('시트끼리 다른 값',)) if k))
    for n, 칸, 줄 in 주제:
        틀 = [i for i, x in enumerate(줄) if len(x) != len(칸)]
        print(f'{n}: {len(줄)}줄' + (f' ✗ 칸 수 다름 {len(틀)}' if 틀 else ''))
    if '--json' in sys.argv: json.dump([{'이름': n, '칸': k, '줄': z} for n, k, z in 주제], open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=0)
    if '--안씀' in sys.argv: return
    sp = importlib.util.spec_from_file_location('로앤', os.path.join(os.path.dirname(os.path.abspath(__file__)), '로앤출고읽기.py'))
    로 = importlib.util.module_from_spec(sp); sp.loader.exec_module(로); 로.창고 = 창고
    문서, 목 = {}, []
    for t, (n, 칸, 줄) in enumerate(주제, 1):
        조, 크 = [[]], 0
        for x in 줄:
            b = len(json.dumps(x, ensure_ascii=False).encode())
            if 크 + b > 조각한도: 조.append([]); 크 = 0
            조[-1].append({'v': x}); 크 += b
        이름들 = [f'{t:02d}_{j}' for j in range(1, len(조) + 1)]
        for 이, z in zip(이름들, 조): 문서[이] = {'주제': n, '줄': z}
        목.append({'이름': n, '칸': 칸, '조각': 이름들, '줄수': len(줄)})
    문서['_목록'] = {'주제': 목, '출처': os.path.basename(sys.argv[1]), '올린때': datetime.datetime.now().isoformat(timespec='seconds')}
    로.쓰기(문서)
    print('창고에 씀:', 창고, list(문서))


if __name__ == '__main__': main()
