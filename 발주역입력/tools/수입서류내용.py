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
  PDF(pdfplumber): 표 선이 있으면 **선을 따라** 칸을 자름(`선표`, 시트 이름 「표 PDF」) — 한 칸의 여러 줄은 한 칸 그대로(\n), 모든 쪽을 이음. 선이 없을 때만 글자 줄 맞춤(`낱말줄`, 「PDF 글자」 — 줄이 원본과 어긋날 수 있음).
  글자가 하나도 안 나오면 「스캔」(셈만, 지어 넣지 않음).
- 합친 칸: 위와 합친 칸 = 줄의 `합`[머리…] (화면이 rowspan 으로 그림) · 옆과 합친 머리 = 같은 머리 이름 + 「 (2)」. 값은 첫 칸에만(지어 채우지 않음).
  머리줄 = 위 15줄 안에서 머리 낱말이 3개 넘는 첫 줄(바로 밑 줄이 숫자 없는 머리면 칸마다 이어 붙임 — 「제품명 品名」).
  품목 줄 = 머리 밑 ~ 합계 낱말(TOTAL·合计·합계) 줄 앞, 빈 줄 둘이면 끝. 열 이름 = 서류 머리 글자 그대로(같은 머리가 또 있으면 「 (2)」). 머리 없는 열은 안 실음(가격일 수 있음).
- 서류 날짜 = 서류 위쪽 「DATE」 값(서류관리는 brief.orderDate·invoiceDate). 없으면 파일 이름 속 날짜(날짜출처 = 파일이름).
- 첫 칸이 계좌 글(Beneficiary·BANK·SWIFT·开户 …)인 줄부터는 안 실음(12-22 사장님 허락으로 창고에 있던 것도 지움).
- 연락처(TEL·FAX·메일·attn·담당 …)가 든 값은 안 실음(사람 이름·연락처 빼기).
- 가격 가림 = 서류관리 js/match.js `가격칸` 규칙 + 운송비·运费(12-18 사장님 쪽 지시). **가릴 값은 창고에 안 씀** — `가림` 에 열 이름만.
- 창고 꼴: {올린때, 거래처, 조각, 파일들:[{차수, 서류, 날짜, 날짜출처, 파일, 시트, 열[]}], 줄:[{f(파일들 차례), 값{머리:값}, 가림[], 합?[], 단품?(수입서류단품.py)}],
  못읽음:{까닭: 개수}} — 900KB 넘으면 줄을 `_서류내용_<거래처>~2` … 로 나눔(첫 문서 조각 = 개수).
"""
import sys, os, re, json, time, functools, datetime, tempfile, shutil, urllib.parse
import openpyxl, xlrd, pdfplumber
import 수입서류읽기 as 나스도구, 수입서류드라이브 as 드도구, 수입서류폴더 as 폴도구, 수입서류단품 as 단품도구
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리, 문서들읽기

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류내용_'   # + 거래처
서류관리 = 'artifacts/vivivic-4b7ef/public/data/docs_files/'
가격말 = re.compile(r'운송비|运费|price|fob|amount|단가|금액|가격|매입가|원가|환율|운임|单价|金额|总价|价格|货值|usd|cny|rmb|currency|value|cost|[¥￥$€£]|마진|판매가|单\s*价|p\W*r\W*i\W*c\W*e', re.I)
수량말 = re.compile(r'qty|quantity|수량|数量|pcs', re.I)
합계칸말 = re.compile(r'^(sub)?total$|^합계$|^총계$|^합$|^合计$|^总计$')
돈표 = re.compile(r'[¥￥$€£]|&yen;|(?:^|[^a-z])(?:cny|usd|rmb)(?:$|[^a-z])', re.I)
연락말 = re.compile(r'\btel\b|\bfax\b|phone|mobile|e-?mail|@|attn|contact|담당|联系人|电话|手机|先生|小姐', re.I)
계좌말 = re.compile(r'^\s*(?:bene|bank|swift|account|a/c|开户|收款|银行)', re.I)   # 송금 계좌 글 — 여기부터 표 끝(창고에 안 씀)
합계말 = re.compile(r'total|合计|總計|总计|小计|합계', re.I)
머리말 = re.compile(r'goods|marks|c/t|meas|cbm|n\.w|g\.w|unit|price|amount|fob|qty|quantity|수량|数量|pcs|product|desc|제품명|품명|品名|code|color|컬러|size|사이즈|尺寸|model|item', re.I)
날짜꼴 = [(re.compile(r'(?<!\d)(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'(20\d\d)[.\-/](\d{1,2})[.\-/](\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'(20\d\d)年(\d{1,2})月(\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'\b(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*-(\d{2,4})\b', re.I), lambda m: (m[3] if len(m[3]) == 4 else '20' + m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[2][:3].lower()) + 1), m[1])),
         (re.compile(r'\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[.\-/ ]+(\d{1,2})[.\-/, ]+(20\d\d)', re.I), lambda m: (m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[1][:3].lower()) + 1), m[2]))]


class _합(str): """빈 글처럼 굴지만 「합친 칸에 덮인 자리」 임을 앎"""
위합, 옆합 = _합(), _합()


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
    return '' if str(v).startswith('=DISPIMG(') else str(v).strip()   # 그림 칸 수식


def 칸글(m): return re.sub(r'\s+', '', m.lower())


def 가격칸(머리):   # 서류관리 js/match.js 가격칸 의 칸 고르기 그대로
    칸 = set()
    for c, m in enumerate(머리):
        if not m:
            if c - 1 in 칸: 칸.add(c)
            continue
        if 가격말.search(m) or 합계칸말.search(칸글(m)): 칸.add(c)
    return 칸


def 셈칸빼기(머리):
    """표 오른쪽에 붙여 둔 환율·마진·판매가 셈 칸(머리가 「0.3」·「50% 마진」)과 머리가 숫자뿐인 칸은 이름까지 안 실음"""
    끝 = next((c for c, m in enumerate(머리) if m and re.search(r'^\d+ ?기준$|마진|판매가', m)), len(머리))
    return ['' if c >= 끝 or m and re.fullmatch(r'[\d,.]+', m) else m for c, m in enumerate(머리)]


def 셈수(v):
    v = re.sub(r'[\s,]', '', v or ''); return float(v) if re.fullmatch(r'\d+(\.\d+)?', v) else None


def 합계줄인가(줄, r):
    """「TOTAL」 글 없이 숫자만 적힌 합계 줄 — 글자가 없고 위 줄들을 더한 값과 같은 칸이 있음, 또는 글은 「*Remark …」 안내뿐이고 숫자가 있음"""
    글들 = [v for v in r if v and re.search(r'[A-Za-z가-힣一-龥]', v)]
    if len(줄) < 2 or any(not v.startswith('*') for v in 글들): return False
    if 글들 and any(셈수(v) for v in r): return True
    for c, v in enumerate(r):
        n = 셈수(v); 위 = [셈수(x[c]) for x in 줄 if c < len(x)]; 위 = [x for x in 위 if x]
        if n and len(위) > 1 and abs(sum(위) - n) <= (sum(위) * .1 if len(위) > 4 else .01): return True   # 고친 발주서는 합계가 안 맞기도 함(26-26차 648 ↔ 668)
    return False


def 뭉침(머리, 줄):   # 수량 칸 하나에 숫자가 여러 줄 = 줄마다 선이 없는 표(겉 테두리만) — 그런 줄이 반이 넘으면 선을 못 믿음
    칸들 = [c for c, m in enumerate(머리) if m and 수량말.search(m)]
    셀 = [[r[c] for c in 칸들 if c < len(r) and re.match(r'\d', r[c])] for r in 줄 if any(re.search(r'[A-Za-z가-힣]', v) for v in r if v)]; 셀 = [x for x in 셀 if x]
    return sum(any(re.fullmatch(r'[\d,. ]+(PCS)?(\n[\d,. ]+(PCS)?)+', v) for v in x) for x in 셀) * 2 > len(셀)


def 표뜨기(rows):
    """rows(글 2차원) → (머리[], 품목줄[], 위 글) — 머리를 못 찾으면 None"""
    for h, r in enumerate(rows[:60]):
        if sum(1 for v in r if v and 머리말.search(v)) < 3: continue
        머리 = list(r)
        글만 = lambda x: [v for v in x if v] if not any(re.search(r'\d', v) for v in x if v) else []
        if h + 2 < len(rows) and len(글만(rows[h + 1])) < 3 and (글만(rows[h + 1]) or not any(rows[h + 1])) and all(가격말.search(v) for v in 글만(rows[h + 1])) and sum(1 for v in 글만(rows[h + 2]) if 머리말.search(v) or 합계말.search(v)) >= 3:   # 세 줄 머리(모리 발주서 「U'price / 单价(FOB) / 단가(FOB)」)
            머리 = [' '.join(x for x in (a, b) if x) if b else a for a, b in zip(머리, rows[h + 1] + [''] * len(머리))]; h += 1
        if h + 1 < len(rows):
            n = rows[h + 1]
            if sum(1 for v in n if v) >= 3 and not any(re.search(r'\d', v) for v in n if v):
                위머 = ''
                for c, a in enumerate(머리):   # 옆으로 합친 윗머리는 아랫머리마다 붙음(「SIZE」 밑 W·D·H)
                    위머 = 위머 if a is 옆합 else a
                    if a is 옆합 and c < len(n) and n[c]: 머리[c] = '' if 가격말.search(위머) and 수량말.search(n[c]) else 위머   # 「Goods Value」 밑의 수량은 가격이 아님
                머리 = [a if a is 옆합 and not b else ' '.join(x for x in (a, b) if x) for a, b in zip(머리 + [''] * (len(n) - len(머리)), n + [''] * (len(머리) - len(n)))]
                h += 1
        줄, 빈 = [], 0; 끝칸 = max(c for c, m in enumerate(머리) if m or m is 옆합) + 1   # 표 오른쪽에 붙은 딴 작은 표의 TOTAL 에 멈추지 않게
        for r2 in rows[h + 1:]:
            if not any(r2):
                if not 줄: continue   # 머리와 첫 품목 사이 빈 줄
                빈 += 1
                if 빈 >= 2: break
                continue
            if not 줄 and all(re.search(r'^(FOB|country of origin)|,\s*china$', v.strip(), re.I) for v in r2 if v): continue   # 머리 밑 「FOB QINGDAO」 · 「COUNTRY OF ORIGIN:CHINA」
            if any(합계말.search(v) for v in r2[:끝칸] if v) or 합계줄인가(줄, r2): break
            빈 = 0; 줄.append(r2)
        return 머리, 줄, rows[:h]
    return None


코드글 = re.compile(r'(?=.*[A-Za-z])[\w▁\-./]{3,}')


def 선표(pg):
    """쪽의 선 있는 표들 → [rows]. 칸 = 글(여러 줄이면 \\n) · 위와 합친 자리 = 위합 · 옆과 합친 자리 = 옆합"""
    def 줄긋기(o):   # 채운 네모(칸 바탕색)는 표 선이 아님 — 흰 바탕의 끝이 합친 칸 가운데를 자르던 것. 얇은 네모 = 선
        return o['object_type'] != 'rect' or o.get('stroke') or min(o['width'], o['height']) < 3
    out = []
    def 표들(p):   # 쪽 끝에서 잘린 줄은 밑(위) 가로선이 없어 통째로 빠지던 것 → 세로선 끝에 가로선을 더함
        선 = [e for e in p.edges if e['orientation'] == 'v']
        return p.find_tables({'explicit_horizontal_lines': [min(e['top'] for e in 선), max(e['bottom'] for e in 선)]}) if 선 else []
    for t in 표들(pg.filter(줄긋기)) or 표들(pg):
        글들 = t.extract(); xs = sorted({c[0] for c in t.cells}); 줄 = [[글(v) if v is not None else '' for v in r] for r in 글들]
        ys = [r.bbox[1] for r in t.rows]
        if any(len(r) != len(xs) for r in 줄): continue
        폭 = {}   # (줄, 칸) → 덮은 줄 수
        for c in t.cells:
            i, j = min(range(len(ys)), key=lambda k: abs(ys[k] - c[1])), xs.index(c[0])
            폭[i, j] = sum(c[1] - 1 <= y < c[3] - 1 for y in ys)
            for a in range(i, i + 폭[i, j]):
                for b in range(j, len(xs)):
                    if (a, b) != (i, j) and xs[b] < c[2] - 1: 줄[a][b] = 위합 if b == j else 옆합
        for (i, j), n in 폭.items():   # 선 하나가 빠져 코드 두 개가 한 칸에 든 것(「myB_O2C / myB_O2B」, 수량은 두 줄) → 줄마다
            말 = 줄[i][j].split('\n')
            if n > 1 and len(말) == n and all(코드글.fullmatch(w) for w in 말):
                for a, w in enumerate(말): 줄[i + a][j] = w
        out.append(줄)
    return out


def 선이음(쪽표들):
    """모든 쪽의 선표 → 품목 표 하나(머리 줄 포함) 또는 None. 다음 쪽 = 머리가 같으면 머리만 빼고, 머리가 없으면 칸 수가 같을 때만 이음"""
    맨 = lambda r: [re.sub(r'\s+', '', v) for v in r]
    머수 = lambda r: sum(1 for v in r if v and 머리말.search(v))
    본, 머 = None, None
    for t in 쪽표들:
        h = next((i for i, r in enumerate(t[:60]) if 머수(r) >= 3), None)
        if 본 is None:
            if h is not None: 본, 머 = [list(r) for r in t], 맨(t[h])
        elif h is not None and len(t[h]) == len(머) and sum(a == b for a, b in zip(맨(t[h]), 머)) >= len(머) * .7: 본 += t[h + 1:]
        elif h is None and len(t[0]) == len(머): 본 += t
    return 본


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


def 합치기(rows, 범위들):
    for r1, r2, c1, c2 in 범위들:   # 0부터, r2·c2 는 다음 자리
        for i in range(r1, min(r2, len(rows))):
            for j in range(c1, min(c2, len(rows[i]))):
                if (i, j) != (r1, c1) and not rows[i][j]: rows[i][j] = 위합 if j == c1 else 옆합
    return rows


def 시트들(경로):
    """파일 → [(시트 이름, rows 글 2차원)] · 읽을 수 없는 꼴이면 까닭(str)"""
    확 = 경로.rsplit('.', 1)[-1].lower()
    if 확 in ('xlsx', 'xlsm'):
        wb = openpyxl.load_workbook(경로, data_only=True)
        return [(ws.title, 합치기([[글(v) for v in r] for r in ws.iter_rows(min_row=1, min_col=1, values_only=True)], [(m.min_row - 1, m.max_row, m.min_col - 1, m.max_col) for m in ws.merged_cells.ranges]))
                for ws in wb.worksheets if ws.sheet_state == 'visible']
    if 확 == 'xls':
        try: wb = xlrd.open_workbook(경로, formatting_info=True)   # 합친 칸은 이래야 나옴
        except Exception: wb = xlrd.open_workbook(경로)
        def 칸(c):
            if c.ctype == xlrd.XL_CELL_DATE: return xlrd.xldate_as_datetime(c.value, wb.datemode).strftime('%Y-%m-%d')
            return 글(c.value)
        return [(ws.name, 합치기([[칸(c) for c in ws.row(i)] for i in range(ws.nrows)], ws.merged_cells)) for ws in wb.sheets() if ws.visibility == 0]
    if 확 == 'pdf':
        with pdfplumber.open(경로) as pdf:
            if not ''.join(pg.extract_text() or '' for pg in pdf.pages).strip(): return '스캔'
            선 = 선이음([t for pg in pdf.pages for t in 선표(pg)]); 낱 = [낱말줄(pg) for pg in pdf.pages]
            뜬 = 선 and 표뜨기(선)
            낱뜬 = next((x for x in map(표뜨기, 낱) if x and x[1]), None); 셈 = lambda x: sum(len(v.split()) for r in x[1] if sum(map(bool, r)) > 1 for v in r)
            앞 = [('표 PDF', 선)] if 뜬 and 뜬[1] and (not 낱뜬 or not 뭉침(뜬[0], 뜬[1]) and 셈(뜬) * 2 >= 셈(낱뜬)) else []   # 선이 겉만 있어 한 칸에 뭉치거나 빠지는 표(BL·CO 몇 개) = 글자 줄
            return 앞 + [(f'PDF {i + 1}쪽', rows) for i, rows in enumerate(낱)]
    return f'꼴 {확}'


def 엑셀(경로, 갈래=''):
    ss = 시트들(경로)
    if isinstance(ss, str): return ss
    if ss[0][0] == '표 PDF':
        머리, 줄, 위 = 표뜨기(ss[0][1])
        return '표 PDF', 머리, 줄, [r for _, rows in ss[1:] for r in rows] + 위   # 날짜 글은 표 밖에도 있어 글자 줄에서 먼저
    ss.sort(key=lambda x: -2 if 갈래 == 'PO' and '수정' in x[0] else -1 if 갈래 == 'PO' and x[0].strip() == 'PO' else 0 if re.search(r'invoice|(^|[^A-Z])CI([^A-Z]|$)', x[0], re.I) else 1)
    for 이름, rows in ss:
        t = 표뜨기(rows)
        if t: return 이름, t[0], t[1], t[2] + rows[len(t[2]):]   # 날짜 = 머리 위 먼저, 없으면 서류 전체(PDF 는 DATE 줄이 표 밑에도)
    return '표 못 찾음'


def 집계표(경로):
    """제품 표 꼴이 아닌 사내 발주집계표(「발주 · 재고 · 월별 판매수량」) → [(시트, 머리, 줄, 작성일)] — 「※ …」 제목마다 표 하나, 머리 = 숫자가 반 넘는 첫 줄 위까지"""
    표들 = []
    for 시트, rows in 시트들(경로):
        if 시트 == '표 PDF' or 시트.startswith('PDF'): return []
        날 = next((m for r in rows for v in r if v for m in [re.search(r'작성일\D{0,4}(\d\d)[./](\d\d)[./](\d\d)', v)] if m), None)
        끊 = [i for i, r in enumerate(rows) if next((v for v in r if v), '').startswith('※')] + [len(rows)]
        for a, b in zip([0] + 끊, 끊):
            몸 = [r for r in rows[a:b]]; 수칸 = lambda r: [v for v in r if v]; 숫 = lambda r: sum(bool(re.match(r'-?[\d,.]+(\D.*)?$', v)) for v in 수칸(r)) * 2
            h = next((i for i, r in enumerate(몸) if len(수칸(r)) >= 3), None)
            if h is None: continue
            d = next((i for i in range(h + 1, len(몸)) if len(수칸(몸[i])) >= 3 and sum(bool(re.fullmatch(r'-?[\d,.]+', v)) for v in 수칸(몸[i])) * 2 >= len(수칸(몸[i]))), None)
            if d is None: continue
            폭 = max(map(len, 몸[h:])); 머리 = [''] * 폭
            for r in 몸[h:d]:
                위머 = ''
                for c, v in enumerate(r):
                    위머 = 위머 if v is 옆합 else v
                    if 위머: 머리[c] = (머리[c] + ' ' + re.sub(r'\s+', ' ', 위머)).strip()
            줄 = []
            for r in 몸[d:]:
                if any(합계말.search(v) for v in r if v): break
                if any(r): 줄.append(list(r) + [''] * (폭 - len(r)))
            표들.append((시트, [m or (f'칸 {c + 1}' if any(r[c] for r in 줄) else '') for c, m in enumerate(머리)], 줄, f'20{날[1]}-{날[2]}-{날[3]}' if 날 else ''))
    return 표들


def 번호칸펴기(머리, 줄):
    """머리 하나가 「번호 | 제품 글」 두 칸을 덮는 표(사이공 CI·PL) — 제품 글을 그 머리 밑으로(안 하면 머리 없는 칸이라 빠짐)"""
    줄 = [list(r) for r in 줄]
    for c in range(len(머리) - 1):
        두 = [(r[c], r[c + 1]) for r in 줄 if len(r) > c + 1]
        if not 머리[c] or 머리[c + 1] or 수량말.search(머리[c]) or not any(re.search(r'[A-Za-z가-힣]{2}', b) for _, b in 두) or not all(re.fullmatch(r'(?:\d{1,3}(?:-\d{1,2})?)?', a) for a, _ in 두): continue
        for r in 줄:
            if len(r) > c + 1 and r[c + 1]: r[c], r[c + 1] = r[c + 1], ''
    return 줄


def 담기(뜻, 시트, 머리, 줄, 날, 날출, 모음):
    머리 = 셈칸빼기(머리); 줄 = 번호칸펴기(머리, 줄); 머리 = [re.sub(r'\s*\n\s*', ' ', m) if 시트 == '표 PDF' and m else m for m in 머리]
    for c in range(1, len(머리)):
        if 머리[c] is 옆합 and any(c < len(r) and r[c] for r in 줄): 머리[c] = 머리[c - 1]   # 옆으로 합친 머리 밑의 둘째 칸
    가림칸 = 가격칸(머리); 몇 = {}
    for c, m in enumerate(머리):   # 같은 머리가 둘이면 뒤 칸이 앞 칸 값을 덮던 것(「CBM」 둘)
        if m: 몇[m] = 몇.get(m, 0) + 1; 머리[c] = m if 몇[m] == 1 else f'{m} ({몇[m]})'
    쓸 = [c for c in range(len(머리)) if 머리[c]]
    f = len(모음['파일들']); 첫 = True
    모음['파일들'].append({'차수': 뜻['차수'], '서류': 뜻['서류'], '날짜': 날, '날짜출처': 날출, '파일': 뜻['파일'], '시트': 시트, '열': [머리[c] for c in 쓸]})
    for r in 줄:
        if 계좌말.search(next((v for v in r if v), '')): break
        값, 가림, 합 = {}, [], [머리[c] for c in 쓸 if c < len(r) and r[c] is 위합 and not 첫]
        for c in 쓸:
            v = r[c] if c < len(r) else ''
            if c in 가림칸 or (v and 돈표.search(v)):
                if v: 가림.append(머리[c])
                continue
            if v and not 연락말.search(v): 값[머리[c]] = v   # 연락처·담당자 글은 안 실음
        if 값: 모음['줄'].append({'f': f, '값': 값, '가림': 가림, **({'합': 합} if 합 else {})}); 첫 = False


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
_표 = functools.lru_cache(1)(lambda 때: 토큰())
def 표(): return _표(time.time() // 1800)   # 익명 로그인을 거래처마다 새로 하면 「TOO_MANY_ATTEMPTS」 로 막힘 — 30분마다 하나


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
    모음 = {'파일들': [], '줄': [], '못읽음': {}}; t = 표()
    for c in 차수들:
        for g in ('PO', 'CIPL'):
            for x in c[g]:
                경 = x.get('경로') or os.path.join(c['차수'], x['이름'])
                id = '~'.join([뿌리이름, *경.split(os.sep)])
                try: d = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/' + urllib.parse.quote(서류관리 + id), None, t)
                except Exception: d = {}
                f = {k: 값풀기(v) for k, v in d.get('fields', {}).items()}; ci = f.get('cipl') or {}
                ss = sorted(ci.get('sheets') or [], key=lambda q: 0 if re.fullmatch(r'CI|발주서', q.get('name', '')) else 1)
                b = ci.get('brief') or {}; 서날 = 날짜(b.get('orderDate') or ci.get('invoiceDate') or '')
                if os.path.isfile(os.path.join(s[0]['폴더'], 경)) or not ss:   # 드라이브 동기 폴더 파일을 그 자리에서 읽기만(서류관리 원본표는 합친 칸·줄바꿈을 잃음)
                    try: tt = 엑셀(os.path.join(s[0]['폴더'], 경), g)   # PO·CI·PL 이 한 파일이면 PO = 「PO」 시트
                    except Exception as e: tt = f'오류 {type(e).__name__}'
                    if isinstance(tt, str):
                        print('  못읽음', tt, g, x['이름']); 모음['못읽음'][tt] = 모음['못읽음'].get(tt, 0) + 1; continue
                    시트, 머리, 줄, 위 = tt; 날 = 서날 or 위날짜(위)
                    담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, 시트, 머리, 줄, 날 or 날짜(x['이름']), '서류' if 날 else '파일이름', 모음); continue
                q = ss[0]; rows = [[글(v) for v in (r.get('c') if isinstance(r, dict) else r)] for r in q['rows']]
                h, ff = q.get('h', 1), q.get('f', len(rows))
                날 = 서날; 날출 = '서류' if 날 else '파일이름'
                담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, q['name'], rows[h - 1] if h else [], rows[h:ff], 날 or 날짜(x['이름']), 날출, 모음)
    return 모음


def 열림(길):
    try: return bool(open(길, 'rb').read(1))   # 목록·크기는 보여도 열 때만 막히는 파일이 있음
    except OSError: return False


def 폴더읽기(설정, 거):
    """나스 비빅 26년(수입) 폴더(기준). 폴더에 없는 옛 서류는 창고에 있던 줄을 그대로(`밖`: 1) — 같은 차수에 똑같은 표가 있으면 뺌(이름만 바뀐 파일)"""
    t = 표(); 차수들 = 폴도구.모으기(설정, 폴도구.옛읽기(t))[0][거]; 모음 = {'파일들': [], '줄': [], '못읽음': {}}; 못연 = set()
    옛 = 문서들읽기(창고, t); 옛몸 = 옛.get(문서 + 거) or {'파일들': [], '줄': []}
    옛줄 = [r for i in range(1, (옛몸.get('조각') or 1) + 1) for r in (옛몸 if i == 1 else 옛[f'{문서}{거}~{i}'])['줄']]
    for c in 차수들:
        for g in 폴도구.갈래들:
            for x in c[g]:
                if x.get('밖'): continue
                길 = x['원']; 대신 = os.path.expanduser('~/.vivivic/수입서류대신/' + 폴도구.엔(os.path.basename(길)))
                대신함 = os.path.exists(대신) and not 열림(길)   # 이름이 풀린 자모(NFD)로 저장돼 맥에서 안 열리는 파일 — 같은 이름의 사본을 여기 받아 둠
                if 대신함: 길 = 대신
                try: tt = 엑셀(길, g)
                except Exception as e: tt = f'오류 {type(e).__name__}'
                if tt == '스캔' and 'signed' in x['이름']:   # 도장 찍은 스캔본 = 같은 이름의 도장 전 PDF 와 같은 표
                    이꼴 = lambda s: re.sub(r'^S+\)|signed', '', s.split('/')[-1])
                    짝 = next((y for y in c[g] if y is not x and 이꼴(y['이름']) == 이꼴(x['이름'])), None)
                    if 짝: tt = 엑셀(짝['원'], g)
                if tt == '표 못 찾음' and g in ('PO', 'PI'):
                    집 = 집계표(길)
                    for 시트, 머리, 줄, 날 in 집: 담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, 시트, 머리, 줄, 날 or 날짜(x['이름']), '서류' if 날 else '파일이름', 모음); 모음['파일들'][-1]['집계'] = 1
                    if 집: continue
                if isinstance(tt, str):
                    print('  못읽음', tt, g, c['차수'], x['이름']); 모음['못읽음'][tt] = 모음['못읽음'].get(tt, 0) + 1
                    if tt.startswith('오류'): 못연.add((c['차수'], g, x['이름'].split('/')[-1]))   # 나스가 잠깐 못 여는 파일 — 창고의 옛 줄이 있으면 그대로 둠
                    continue
                시트, 머리, 줄, 위 = tt; 날 = 위날짜(위)
                담기({'차수': c['차수'], '서류': g, '파일': x['이름']}, 시트, 머리, 줄, 날 or 날짜(x['이름']), '서류' if 날 else '파일이름', 모음)
                if 대신함: 모음['파일들'][-1]['대신'] = 1
    몸 = lambda 줄들, i: json.dumps([r['값'] for r in 줄들 if r['f'] == i and not re.match(r'country of origin', ' '.join(r['값'].values()), re.I)], ensure_ascii=False, sort_keys=True)
    있 = {몸(모음['줄'], i) for i in range(len(모음['파일들']))}
    for i, F in enumerate(옛몸['파일들']):
        c = next((c for c in 차수들 for x in c.get(F['서류'], []) if x.get('밖') and x['이름'] == 폴도구.금액뺌(폴도구.엔(F['파일'])) and (c['차수'] == F['차수'] or c['차수'].startswith(F['차수'] + ' '))), None)
        잠깐 = (F['차수'], F['서류'], 폴도구.엔(F['파일']).split('/')[-1]) in 못연
        if not (c or 잠깐) or 몸(옛줄, i) in 있 | {'[]'}: continue
        n = len(모음['파일들']); 모음['파일들'].append({**F, '차수': c['차수'], '밖': 1} if c else F)
        모음['줄'] += [{**{k: v for k, v in r.items() if k != '단품'}, 'f': n} for r in 옛줄 if r['f'] == i]
    return 모음


def main():
    if '--시험' in sys.argv:
        assert 번호칸펴기(['품명', '', 'Qty'], [['1', 'Gana TABLE', '5'], ['1-1', 'Dara', '6']]) == [['Gana TABLE', '', '5'], ['Dara', '', '6']]
        assert 번호칸펴기(['품명', '', 'Qty'], [['가나', '설명 글', '5']]) == [['가나', '설명 글', '5']]   # 번호 칸이 아니면 그대로
        머 = ['품명', 'code', 'Qty', 'Color']
        t = [머, ['가나\nGana', 'a_1', '3', '흑'], [위합, 'a_2', '4', '백'], ['', '', '7', '']]
        assert 표뜨기(t)[1] == t[1:3]                                     # 글 없는 합계 줄에서 멈춤
        assert 표뜨기(t[:3] + [['다라', 'b_1', '7', '흑']])[1][-1][1] == 'b_1'    # 합과 수량이 우연히 같아도 제품이면 남음
        assert 선이음([t[:2], t[:1] + t[2:]]) == t and 선이음([t[:2], t[2:]]) == t   # 다음 쪽 — 머리가 되풀이되든 없든
        모 = {'파일들': [], '줄': []}; 담기({'차수': 'c', '서류': 'PO', '파일': 'f'}, '표 PDF', ['품명', 'CBM', 'CBM', 'Price'], [['가나', '1', '2', '9'], [위합, '3', '4', '9']], '', '', 모)
        assert 모['파일들'][0]['열'] == ['품명', 'CBM', 'CBM (2)', 'Price'] and 모['줄'][1] == {'f': 0, '값': {'CBM': '3', 'CBM (2)': '4'}, '가림': ['Price'], '합': ['품명']}
        assert 번호칸펴기(['품명', 'QTY', ''], [['가나', '60', 'PCS']]) == [['가나', '60', 'PCS']]   # 수량 옆 단위 칸이 수량을 덮던 것
        assert 표뜨기([['Item name', 'color', 'Size', 'Goods Value', 옆합], [위합, 위합, 'W', 'Unit price', 'Quantity'], ['가나', '흑', '1', '$9', '3']])[0][3:] == ['Goods Value Unit price', 'Quantity']
        assert 뭉침(['품명', 'QTY'], [['가\n나', '3\n4']]) and not 뭉침(['품명', 'QTY'], [['가\n나', '3'], ['다', '4']])
        assert 합계줄인가([['가', '3'], ['나', '4']], ['*Remark Please', '7'])
        assert 셈칸빼기(['품명', 'Total', '1440 기준', '0.3', '50% 마진', '프레임']) == ['품명', 'Total', '', '', '', ''] and 셈칸빼기(['품명', '14017.5']) == ['품명', ''] and 가격칸(['품명', 'Total(￥)', "U 'p ri ce"]) == {1, 2}
        삼 = 표뜨기([['product name', 'type', 'order quantity', 'price', 'Amount'], ['', '', '', '单价(FOB)', ''], ['제품명', '구성별', '발주수량', '단가(FOB)', '합계(금액)'], ['가', 'SS', '10', '19', '190'], ['Total', '', '10', '', '190']])
        assert 삼[0][2] == 'order quantity 발주수량' and [r[0] for r in 삼[1]] == ['가'] and 가격칸(삼[0]) == {3, 4}, 삼
        원 = 표뜨기([['DESCRIPTION OF GOODS', 'QUANTITY', 'UNIT PRICE'], ['', '', 'FOB'], ['COUNTRY OF ORIGIN:CHINA', '', ''], ['', '', ''], ['', '', ''], ['BED', '5', '1'], ['', '', ''], ['', '', '']])
        assert [r[0] for r in 원[1]] == ['BED'], 원
        assert 날짜('INVOICE DATE:20260825') == '2026-08-25'
        print('✓ 시험 통과'); return
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if '--거래처' not in sys.argv or not a: print(__doc__); sys.exit(1)
    고른 = sys.argv[sys.argv.index('--거래처') + 1]; a = [x for x in a if x != 고른]
    설정 = json.load(open(os.path.expanduser(a[0]), encoding='utf-8')); 시작 = time.time()
    드거 = [d['거래처'] for d in 설정.get('드라이브', [])]
    폴거 = list(dict.fromkeys(설정.get('비빅폴더', {}).get('거래처', {}).values()))
    거들 = list(dict.fromkeys(폴거 + list(설정['연결']) + 드거)) if 고른 == '전부' else 폴거 if 고른 == '폴더' else 고른.split(',')
    한 = set()
    for 거 in 거들:
        if 거 in 한: continue
        if 거 in 폴거: 같은 = [거]; 모음 = 폴더읽기(설정, 거)   # 12-24 기준 = 비빅 폴더
        elif 거 in 설정['연결']:
            같은 = [k for k, v in 설정['연결'].items() if sorted(v) == sorted(설정['연결'][거])]; 모음 = 나스읽기(설정, 거)
        elif 거 in 드거: 같은 = [거]; 모음 = 드라이브읽기(설정, 거)
        else: raise SystemExit(f'✗ 연결.json 에 없는 거래처 {거}')
        한.update(같은); 셈 = {}
        for x in 모음['줄']:
            k = 모음['파일들'][x['f']]['서류']; 셈[k] = 셈.get(k, 0) + 1
        print(f'{"·".join(같은)}: 읽은 서류 {len(모음["파일들"])} · 줄 {len(모음["줄"])} {셈} · 못읽음 {모음["못읽음"]} · {time.time() - 시작:.0f}초')
        if '--안씀' in sys.argv: continue
        t = 표()
        자료 = 단품도구.자료읽기(t)
        for k in 같은: print('단품', k, dict(단품도구.붙이기(k, 모음, 자료)))   # v1.15.0 줄마다 벤더피아 단품
        for k in 같은: 쓰기(k, {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '거래처': k, **모음}, t)
    print(f'걸린 시간 {time.time() - 시작:.0f}초')


if __name__ == '__main__': main()
