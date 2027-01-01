#!/usr/bin/env python3
"""드라이브 「발주역입력/수입서류」 폴더의 원본 엑셀 → 수입관리 창고(발주서 PO · CI 제품목록만).

  ~/.vivivic/venv/bin/python 수입서류엑셀.py ~/.vivivic/수입서류연결.json            # 셈만 + 엑셀 없는 서류·못 가린 엑셀 보기
  ~/.vivivic/venv/bin/python 수입서류엑셀.py ~/.vivivic/수입서류연결.json --씀 --백업 <폴더>
  ~/.vivivic/venv/bin/python 수입서류엑셀.py --시험

사장님 12-25 「지금까지 한거 다 지우고 이 폴더 기준으로 다시 만들어」 · 「실제서류의 제품목록 부분을 업체 양식에 맞게 모두 보여줘」 ·
「수량이 0인 제품도 일단 표기해」 · 「PO랑 CI는 확실히 나누고」 · 「모두 원본엑셀이 있는거 같으니 이를 참조하고」 · 「일단 발주서랑 CI만 가져와」.
- 갈래 = 파일 이름이 아니라 **시트 안 제목**: PURCHASE ORDER·ORDER PREPARATION = PO, COMMERCIAL INVOICE·INVOICE = CI. 나머지(PROFORMA·ORDER FORM·PACKING LIST·SALES CONTRACT·집계표)는 안 가져옴.
  한 파일에 PO(수정본·처음본)나 CI(신고용·업체용)가 여러 시트면 모두, 시트 이름과 함께.
- 표 = 머리줄 ~ 합계 줄 앞. 칸 이름·차례·줄 그대로. 이름 없는 칸도 값이 있으면 `(이름 없는 칸)`. 수량이 0 이거나 빈 줄도 실음.
- 가격·금액 값은 창고에 안 씀(`가림` 에 칸 이름만) · 계좌·연락처는 표 밖이라 안 실음 · 원본은 읽기만.
- 창고: `_서류2026폴더` {거래처: [{차수, PO:[{이름, 드라이브}], CI:[…]}]} · `_서류내용_<거래처>`(800KB 넘으면 `~2`…) — 쓸 때 옛 `_서류내용_*` 는 모두 지우고 새로.
  `_서류내용_` 꼴 = {올린때, 거래처, 조각, 파일들:[{차수, 서류:'PO'|'CI', 날짜, 날짜출처, 파일, 시트, 열, 머합?}], 줄:[{f: 파일들 번호, 값:{열: 글}, 가림?:[열], 합?:[위와 합친 열], 단품?}]}
  머합 = 머리가 왼쪽 칸과 합쳐진 열 · 단품 = 수입서류단품.py 가 붙임
"""
import sys, os, re, json, time, functools, datetime, collections, subprocess, unicodedata, urllib.parse
import openpyxl, xlrd
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리, 문서들읽기
import 수입서류단품 as 단품도구

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류내용_'
목록 = '_서류2026폴더'
갈래들 = ('PO', 'CI')
엔 = lambda s: unicodedata.normalize('NFC', s)
코드꼴 = re.compile(r'(?<!\d)(2\d-\d{3})[-_ ]+([A-Za-z]+)[-_]+(\d+)', re.I)
가격말 = re.compile(r'운송비|运费|price|fob|am+ount|링크|단가|금액|가격|매입가|원가|환율|운임|单价|金额|总价|价格|货值|usd|cny|rmb|currency|value|cost|[¥￥$€£]|마진|판매가|单\s*价|p\W*r\W*i\W*c\W*e', re.I)
수량말 = re.compile(r'qty|quantity|수량|数量|pcs', re.I)
합계칸말 = re.compile(r'^(sub)?total$|^합계$|^총계$|^합$|^合计$|^总计$')
돈표 = re.compile(r'[¥￥$€£]|&yen;|(?:^|[^a-z])(?:cny|usd|rmb)(?:$|[^a-z])', re.I)
연락말 = re.compile(r'\btel\b|\bfax\b|phone|mobile|e-?mail|@|attn|contact|담당|联系人|电话|手机|先生|小姐', re.I)
계좌말 = re.compile(r'^\s*(?:bene|bank|swift|account|a/c|开户|收款|银行)', re.I)   # 송금 계좌 글 — 여기부터 표 끝(창고에 안 씀)
합계말 = re.compile(r'total(?!\s*height)|合计|總計|总计|小计|합계', re.I)
머리말 = re.compile(r'goods|marks|c/t|meas|cbm|n\.w|g\.w|unit|price|amount|fob|qty|quantity|수량|数量|pcs|product|desc|제품명|품명|品名|code|color|컬러|size|사이즈|尺寸|model|item', re.I)
날짜꼴 = [(re.compile(r'(?<!\d)(20\d\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'(20\d\d)[.\-/]+(\d{1,2})[.\-/]+(\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'(20\d\d)年(\d{1,2})月(\d{1,2})'), lambda m: (m[1], m[2], m[3])),
         (re.compile(r'\b(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*-(\d{2,4})\b', re.I), lambda m: (m[3] if len(m[3]) == 4 else '20' + m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[2][:3].lower()) + 1), m[1])),
         (re.compile(r'\b(\d{1,2})(?:st|nd|rd|th)?[\s,.]+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s,.]+(20\d\d)', re.I), lambda m: (m[3], str(['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].index(m[2][:3].lower()) + 1), m[1])),   # 디럭스 「1st,Jun,2026」 · CASO 「30  Oct , 2025」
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


PO제목 = re.compile(r'^\W*(purchase order|order preparation|PO NO\.\s*$)', re.I)   # 키노 발주서는 제목 없이 「PO NO.」 만
CI제목 = re.compile(r'^\W*(comm*ercial|cermercial)\s*invoice\W*(\(인보이스\))?$|^\W*(ING[\d\-]+次)?\s*invoice\W*$|^\W*commercial\s+invoice\s*(\n|& packing list$)', re.I)   # TSL 은 제목 칸 둘째 줄에 날짜, 모모 가방은 포장 목록과 한 장
딴제목 = re.compile(r'^\W*(pro|per)forma\s*invoice|^\W*order form|^\W*sales contract|packing list', re.I)
뺀이름 = re.compile(r'(^|/)OLD(/|$)|确认用|확인용|검수필요', re.I)   # 옛 초안 · 확인하려고 적은 사본
이름없음 = '(이름 없는 칸)'


def 시트갈래(rows):
    for r in rows[:14]:
        for v in r:
            v = (v or '').strip()
            if PO제목.search(v): return 'PO'
            if CI제목.search(v): return 'CI'
            if 딴제목.search(v): return ''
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


def 셈수(v):
    v = re.sub(r'[\s,]', '', v or ''); return float(v) if re.fullmatch(r'\d+(\.\d+)?', v) else None


def 합계줄인가(줄, r):
    """「TOTAL」 글 없이 숫자만 적힌 합계 줄 — 글자가 없고 위 줄들을 더한 값과 같은 칸이 있음, 또는 글은 「*Remark …」 안내뿐이고 숫자가 있음"""
    글들 = [v for v in r if v and re.search(r'[A-Za-z가-힣一-龥]', v) and not re.match(r'색상표시|ING FURNITURE', v)]   # 사이공 발주서 합계 줄 옆의 컨테이너 안내
    if len(줄) < 2 or any(v[0] not in '*※' for v in 글들): return False
    if 글들 and any(셈수(v) for v in r): return True
    for c, v in enumerate(r):
        n = 셈수(v)
        for 들 in (줄, [x for x in 줄 if not isinstance(x, 숨은줄)]):   # 숨긴 줄이 옛 수량이면 보이는 줄만 더한 값(토리 바구니 3차 700)
            위 = [셈수(x[c]) for x in 들 if c < len(x)]; 위 = [x for x in 위 if x]
            if n and len(위) > 1 and abs(sum(위) - n) <= (sum(위) * .1 if len(위) > 4 else .01): return True   # 고친 발주서는 합계가 안 맞기도 함(26-26차 648 ↔ 668)
    return False


class 숨은줄(list): pass   # 엑셀에서 숨긴 줄(인쇄본에 안 나옴)


def 숨김빼기(줄, 합줄, 수칸):
    """합계가 보이는 줄만 더한 값이면 수량이 남은 숨긴 줄은 옛 차수 찌꺼기(플로라 26-7차 77 ↔ 143) → 뺌. 수량 0 인 숨긴 줄은 그대로"""
    for c, v in enumerate(합줄 or []):
        수 = lambda r: (셈수(r[c]) or 0) if c < len(r) else 0
        n = 셈수(v); 보임 = sum(수(r) for r in 줄 if not isinstance(r, 숨은줄))
        if n and abs(보임 - n) < .01 and abs(sum(map(수, 줄)) - n) > .01: return [r for r in 줄 if not isinstance(r, 숨은줄) or not any(c < len(r) and 셈수(r[c]) for c in 수칸)]
    return 줄


def 합치기(rows, 범위들, 숨은=()):
    for r1, r2, c1, c2 in 범위들:   # 0부터, r2·c2 는 다음 자리
        for i in range(r1, min(r2, len(rows))):
            for j in range(c1, min(c2, len(rows[i]))):
                if (i, j) != (r1, c1) and not rows[i][j]: rows[i][j] = 위합 if j == c1 else 옆합
    return [숨은줄(r) if i in 숨은 else r for i, r in enumerate(rows)]


def 시트들(경로):
    """엑셀 → [(시트 이름, rows 글 2차원)] · 보이는 시트만"""
    확 = 경로.rsplit('.', 1)[-1].lower()
    with open(경로, 'rb') as f:
        if 확 == 'xls' and f.read(2) == b'PK': 확 = 'xlsx'   # 이름만 .xls 인 새 엑셀(알베로 원형 11차 CI)
    if 확 in ('xlsx', 'xlsm'):
        with open(경로, 'rb') as f: wb = openpyxl.load_workbook(f, data_only=True)
        return [(ws.title, 합치기([[글(v) for v in r] for r in ws.iter_rows(min_row=1, min_col=1, values_only=True)], [(m.min_row - 1, m.max_row, m.min_col - 1, m.max_col) for m in ws.merged_cells.ranges], {i - 1 for i, d in ws.row_dimensions.items() if d.hidden}))
                for ws in wb.worksheets if ws.sheet_state == 'visible']
    if 확 == 'xls':
        try: wb = xlrd.open_workbook(경로, formatting_info=True)   # 합친 칸은 이래야 나옴
        except Exception: wb = xlrd.open_workbook(경로)
        def 칸(c):
            if c.ctype == xlrd.XL_CELL_DATE: return xlrd.xldate_as_datetime(c.value, wb.datemode).strftime('%Y-%m-%d')
            return 글(c.value)
        return [(ws.name, 합치기([[칸(c) for c in ws.row(i)] for i in range(ws.nrows)], ws.merged_cells, {i for i, d in ws.rowinfo_map.items() if d.hidden})) for ws in wb.sheets() if ws.visibility == 0]
    if 확 == 'pdf': return PDF시트(경로)
    raise ValueError(확)


PDF업체 = {'KnJ': r'PO_', 'U-LIKE': r'CI,PL', '천진세라믹': r'PO|CIPL', '제헤우드': r'Ordersheet', 'Weihong': r'PO_|CI&PL'}   # 엑셀 없이 PDF 만 있는 발주서 · CI(파일 이름 꼴)


def PDF시트(경로):
    """PDF 첫 장 → 엑셀 시트와 같은 꼴. 표 줄이 없으면(U-LIKE 인보이스) 「품번 … 수량 상자 $」 글에서"""
    import pdfplumber
    with pdfplumber.open(경로) as d:
        글자 = d.pages[0].extract_text(); 표들 = [t for t in d.pages[0].extract_tables() if len(t[0]) > 3]; 낱 = d.pages[0].extract_words()
        for q in d.pages[1:]:   # 둘째 장으로 이어진 표(제헤우드 25-3·4차) = 같은 머리는 빼고 붙임
            for t in q.extract_tables():
                큰 = max(표들, key=len, default=[])
                if 큰 and len(t[0]) == len(큰[0]) and t[0] in 큰: 큰 += t[1:]
    위 = [[x] for x in 글자.split('\n')[:14]]
    if 'weihong' in 경로.lower():   # 세로로 합친 칸(제품 이름)
        for t in 표들: t[0:] = [[위합 if c is None and i and t[i - 1][j] else c for j, c in enumerate(r)] for i, r in enumerate(t)]
    for t in 표들: t[0:] = [r for r in t if [c for c in r if c] != ['Price']]   # KnJ 두 줄 머리의 아랫줄
    for t in 표들: t[0:] = [['Item' if c == 'Picture' and 'FOB' in r else c for c in r] for r in t if any(r)]   # 천진세라믹 CI 는 제품 이름이 「Picture」 칸에
    if 표들: return [('PDF', 위 + [[re.sub(r'^(?:#|\d{1,2})(?=(?:KJ|PP|OC)[A-Z]*\d)|^o\. (?=Item)', '', c or '') if c is not 위합 else c for c in r] for r in max(표들, key=len)])]   # KnJ 는 번호 칸이 품번 칸에 붙어 읽힘
    설 = lambda 품: ' '.join(w['text'] for w in 낱 if 170 < w['x0'] < 338 and any(abs(w['top'] - y['top']) < 22 for y in 낱 if y['text'] == 품[0] and abs(y['top'] - 품[1]) < 1))
    자리 = [(w['text'], w['top']) for w in 낱 if re.fullmatch(r'UCT\d{5}', w['text'])]
    줄 = [[m[1], 설(자리[len([1 for x in re.finditer(r'UCT\d{5}', 글자[:m.start()])])]), s[1], n[1]] for m in re.finditer(r'(UCT\d{5})(.*?)(?=UCT\d{5}|Total PCS)', 글자, re.S) if (n := re.search(r'(\d+) \d+ \$', m[2])) and (s := re.search(r'\b((?:W|MC)-\d\d)\b', re.sub(r'(W|MC)-\s.*?\n(\d\d)\n', r'\1-\2 ', m[2], flags=re.S)))]
    return [('PDF', 위 + [['Item No.', 'DESCRIPTION', 'COLOR', 'QUANTITY(PCS)'], *줄])]


비용말 = re.compile(r'inspection|검수비|deduct|reduce|blance|balance|deposit|compensation|claim|defect', re.I)   # 합계 밑 돈 셈 줄
무상말 = re.compile(r'^(AS\b|spare|실리콘)', re.I)   # 합계 밑에 따로 적은 보상·예비 부품
큰제목 = re.compile(r'HPC (2\d-\d+)')   # 한 시트에 여러 차수 발주서(HAPPYCO 26-13~16차)
셈넣은칸 = re.compile(r'colou?r|mat(e)?ri?al|w\*d\*h', re.I)   # HAPPYCO 발주서는 숨긴 크기·색·재질 칸에 단가 셈을 적어 둠 → 숫자뿐이면 가림
금액글뺌 = lambda v: '' if re.search(r'单价|价格 ?\d|总计 ?[\d.]', v) else re.sub(r'[\d,.]+ ?-> ?[\d,.]+으로 단가', '단가', re.sub(r'[*×]? ?[\d,.]+ ?위안화?', '', v)).strip()   # 글 속에 적힌 단가
덮임 = lambda v: v is 위합 or v is 옆합


def 머리찾기(rows, 부터=0, 까지=None):
    """→ (머리줄 첫 자리, 첫 품목 줄 자리, 머리[]) 또는 None — 머리 낱말 3개 넘는 첫 줄, 두·세 줄 머리는 칸마다 이어 붙임"""
    for h, r in enumerate(rows[부터:까지], 부터):
        if sum(1 for v in r if v and 머리말.search(v)) < 3 or sum(셈수(v) is not None for v in r if v) > 1: continue   # 숫자가 여럿 = 제품 줄(모리 7차 CI 첫 줄 옆에 딴 작은 표의 머리가 붙어 있음)
        첫 = h; 머리 = list(r)
        글만 = lambda x: [v for v in x if v] if not any(re.search(r'\d', v) for v in x if v) else []
        if h + 2 < len(rows) and len(글만(rows[h + 1])) < 3 and (글만(rows[h + 1]) or not any(rows[h + 1])) and all(가격말.search(v) for v in 글만(rows[h + 1])) and sum(1 for v in 글만(rows[h + 2]) if 머리말.search(v) or 합계말.search(v)) >= 3:   # 세 줄 머리(모리 발주서)
            머리 = [' '.join(x for x in (a, b) if x) if b else a for a, b in zip(머리, rows[h + 1] + [''] * len(머리))]; h += 1
        n = rows[h + 1] if h + 1 < len(rows) else []
        if sum(1 for v in n if v) >= 3 and not any(re.search(r'\d', v) for v in n if v and not re.fullmatch(r'[24]0(GP|HQ)|\d+월', v)):
            위머 = ''
            for c, a in enumerate(머리):   # 옆으로 합친 윗머리는 아랫머리마다 붙음(「SIZE」 밑 W·D·H)
                위머 = 위머 if a is 옆합 else a
                if a is 옆합 and c < len(n) and n[c]: 머리[c] = '' if 가격말.search(위머) and 수량말.search(n[c]) else 위머   # 「Goods Value」 밑의 수량은 가격이 아님
            머리 = [a if a is 옆합 and not b else ' '.join(x for x in (a, b) if x) for a, b in zip(머리 + [''] * (len(n) - len(머리)), n + [''] * (len(머리) - len(n)))]; h += 1
        return 첫, h + 1, 머리
    return None


def 뽑기(rows):
    """시트 → [(차수 꼬리, 머리, 품목 줄들, 머리 위 글)] · 품목 줄 = 머리 밑 ~ 합계 앞(소계 묶음은 건너뜀) + 합계 밑의 보상·예비 부품 줄과 수량 0 줄"""
    찾 = 머리찾기(rows, 0, 60); out = []; 첫머리 = None; 남 = []
    while 찾:
        첫, 부터, 머리 = 찾
        이름들 = {칸글(m) for m in 머리 if m}
        if 첫머리 and len(이름들 & 첫머리) * 10 < len(이름들) * 7: 찾 = 머리찾기(rows, 부터); continue   # 밑에 붙은 딴 표(포장 목록)
        첫머리 = 첫머리 or 이름들
        다음 = 머리찾기(rows, 부터); 끝 = 다음[0] if 다음 else len(rows)
        폭 = max(c for c, m in enumerate(머리) if m or m is 옆합) + 1
        비고칸 = {c for c, m in enumerate(머리) if m and re.search(r'remark|비고|备注|备 *注', m, re.I)}
        합 = lambda r, 앞: any(합계말.search(v) for c, v in enumerate(r[:폭]) if v and c not in 비고칸) or 합계줄인가(앞, r)   # 비고의 「总计」 는 합계 줄이 아님(Tongda 장바구니)
        소계 = lambda r: any('구성별 합계' in v for v in r if v)
        줄 = []; 합계뒤 = 빈 = 0; 소계칸 = None
        for i in range(부터, 끝):
            r = rows[i]; 첫글 = next((v for v in r if v), '')
            if 계좌말.search(첫글): break
            if not 첫글:
                빈 += not any(map(덮임, r))
                if 줄 and 빈 >= 2 and not 합계뒤 and not any(합(q, 줄) for q in rows[i:끝]): break   # 합계 줄이 없는 표 = 빈 줄 둘이 끝
                continue
            빈 = 0
            if any(v.strip() == 'SUB' for v in r if v): continue   # 마레 디바이더 발주서의 크기별 소계
            if 소계(r): 소계칸 = next(c for c, v in enumerate(r) if '구성별 합계' in (v or '')); continue
            if 소계칸 is not None and r[소계칸] is 위합: continue
            소계칸 = None
            if 합계뒤:
                수 = [r[c] for c, m in enumerate(머리) if m and 수량말.search(m) and c < len(r) and r[c]]
                if 무상말.search(첫글) and not 비용말.search(첫글) or 수 and 수[0] == '0' and sum(map(bool, r)) >= 4: 줄.append(r)
                else: 남.append((i, r))
                continue
            if 합(r, 줄): 합계뒤 = 1; 줄 = 숨김빼기(줄, r, [c for c, m in enumerate(머리) if m and 수량말.search(m)]); continue
            줄.append(r)
        제 = next((m[1] for r in rows[max(0, 첫 - 3):첫] for v in r if v for m in [큰제목.search(v)] if m), '')
        if 줄: out.append((제, 머리, 줄, rows[:첫]))
        찾 = 다음
    for i, r in 남:   # 플로라 발주서 합계 밑의 「부자재」 작은 목록(이름 · 수량)
        if [v for v in r if v] == ['부자재']:
            c = r.index('부자재'); 밑 = [q for _, q in 남 if q[c] and c + 1 < len(q) and re.fullmatch(r'\d+', q[c + 1]) and not any(q[c + 2:])]
            if 밑: out.append(('', [''] * c + ['부자재', 옆합], 밑, out[0][3]))
    뽑기.남 = 남   # 합계 밑에 남긴 줄(살펴보기용)
    return out


def 수량합칸(머리, 줄):
    """색마다 칸을 나눠 수량을 적은 표(해보트)의 「Total」 = 앞 색 칸들의 합 → 금액이 아니라 수량"""
    얻 = lambda r, c: (셈수(r[c]) if c < len(r) else None) or 0
    def 맞(c, a): return all(abs(얻(r, c) - sum(얻(r, d) for d in range(a, c))) < .01 for r in 줄)
    return {c for c, m in enumerate(머리) if 합계칸말.search(칸글(m)) and sum(얻(r, c) > 0 for r in 줄) > 2 and any(맞(c, a) for a in range(c - 2))}


def 담기(뜻, 머리, 줄, 모음):
    끝 = next((c for c, m in enumerate(머리) if m and re.search(r'^\d+ ?기준$|마진|판매가|^사이즈별 수량', m)), None)   # 표 오른쪽에 붙여 둔 환율·마진 셈은 이름까지 안 실음
    폭 = 끝 if 끝 is not None else max(map(len, [머리, *줄]))
    숫 = lambda v: re.fullmatch(r'[\d.,\s+\-*/×=()%]+', v)
    머리 = [m if m is 옆합 or not 숫(m or '-') else '' for m in (머리 + [''] * 폭)[:폭]]; 숫칸 = set(); 머합 = []; 몇 = {}
    for c in range(폭):
        칸 = [r[c] for r in 줄 if c < len(r) and r[c]]
        if not 머리[c]:
            if not 칸: continue
            if 머리[c] is 옆합 and c and 머리[c - 1]: 머리[c] = 머리[c - 1]; 머합.append(c)   # 옆으로 합친 머리 밑의 둘째 칸
            if 머리[c] and 머리[c] is not 옆합 and all(숫(v) for v in 칸) and not re.search(r'size|pack|qty|quantity|수량|数量', 머리[c], re.I): 숫칸.add(c)   # 플로라 「부자재」 옆 숫자 칸 = 단가
            elif not 머리[c] or 머리[c] is 옆합: 머리[c] = 이름없음; 숫칸 |= {c} if all(숫(v) for v in 칸) else set()   # 이름 없는 숫자 칸 = 가격일 수 있음
    이름 = list(머리); 가림칸 = (가격칸(머리) | 숫칸) - 수량합칸(머리, 줄)
    for c, m in enumerate(머리):   # 같은 머리가 둘이면 「 (2)」
        if m: 몇[m] = 몇.get(m, 0) + 1; 이름[c] = m if 몇[m] == 1 else f'{m} ({몇[m]})'
    쓸 = [c for c in range(폭) if 이름[c]]; f = len(모음['파일들']); 첫 = True
    모음['파일들'].append({**뜻, '열': [이름[c] for c in 쓸], **({'머합': [이름[c] for c in 머합]} if 머합 else {})})
    for r in 줄:
        값, 가림, 합 = {}, [], [이름[c] for c in 쓸 if c < len(r) and r[c] is 위합 and not 첫]
        for c in 쓸:
            v = r[c] if c < len(r) else ''
            if v and not 덮임(v): v = 금액글뺌(v)
            if v and (c in 가림칸 or 돈표.search(v) or (머리[c] == 이름없음 or 셈넣은칸.search(머리[c])) and 숫(v)): 가림.append(이름[c])
            elif v and not 연락말.search(v): 값[이름[c]] = v
        if 값: 모음['줄'].append({'f': f, '값': 값, '가림': 가림, **({'합': 합} if 합 else {}), **({'숨': 1} if isinstance(r, 숨은줄) else {})}); 첫 = False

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
    홑 = {날짜(v) for r in 위 for v in r if re.fullmatch(r'\s*20\d\d[.\-/]\d{1,2}[.\-/]\d{1,2}(\s+00:00:00)?\s*', v or '')}   # YIJIAYI CI = 이름표 없이 날짜만 적힌 칸. 하나뿐일 때만
    return 홑.pop() if len(홑) == 1 else ''


def 차수이름(거, 폴더, 하위차, 이름들):
    """폴더 이름에 26-NNN 번호가 없으면 파일 이름에서 찾아 앞에 — 벤더피아 구매발주와 맞추는 열쇠"""
    if 거 in ('HAPPYCO', 'HAIBAOTE'):
        m = re.search(r'(2\d-\d+)', 폴더) or re.search(r'(2\d-\d+)[次차]', ' '.join(이름들))
        return f'{"해피코" if 거 == "HAPPYCO" else "해보트"} {m[1]}차' if m else 폴더
    if not 하위차 and re.match(r'2\d-\d{3}', 폴더): return 폴더.strip()
    셈 = collections.Counter(f'{a}-{b.upper()}-{c}' for n in 이름들 for a, b, c in 코드꼴.findall(n) if not 하위차 or int(c) == int(하위차) or 거 == 'Sung-E')
    코 = 셈.most_common(1)[0][0] if 셈 else ''; 뒤 = re.sub(r'^\d{6}_' + re.escape(코) + '$', '', 폴더, flags=re.I) if not 하위차 else f'{하위차}차'
    return f'{코} ({뒤.strip()})' if 코 and 뒤.strip() else 코 or 폴더.strip() + (f' {하위차}차' if 하위차 else '')


def 금액뺌(이): return re.sub(r'[_ ]*(?:TT|[$￥¥]) ?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d\d(?!\d))', '', 이)   # 파일 이름에 적힌 송금액(「…_TT1,234.50.xlsx」)은 창고에 안 씀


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


_표 = functools.lru_cache(1)(lambda 때: 토큰())
def 표(): return _표(time.time() // 1800)   # 익명 로그인을 거래처마다 새로 하면 「TOO_MANY_ATTEMPTS」 로 막힘 — 30분마다 하나


def 배나눔(c):
    """한 발주가 배 둘로 나뉜 것(KnJ 「…-09-A_CI」·「…-09-B_CI」)은 입고도 따로 → 차수 둘. 글자 없는 서류(발주서)는 A 에"""
    배 = lambda x: (re.search(r'-([AB])_CI', x[0]) or ['', 'A'])[1]
    return [{'차수': f"{c['차수']}-{b}", '엑셀': [x for x in c['엑셀'] if 배(x) == b]} for b in 'AB'] if {'A', 'B'} <= {m[1] for x, _ in c['엑셀'] if (m := re.search(r'-([AB])_CI', x))} else [c]


def 걷기(설정):
    """폴더 → {거래처: [{차수, 엑셀:[(차수 폴더 아래 이름, 맥 경로)]}]}"""
    s = 설정['비빅폴더']; 뿌 = next((os.path.join(s['뿌리'], x) for x in os.listdir(s['뿌리']) if 엔(x).startswith(s['이름'])), None) if os.path.isdir(s['뿌리']) else None
    if not 뿌: raise SystemExit('✗ 수입서류 폴더가 이 맥에 안 보임')
    모 = collections.defaultdict(list); 모름 = set()
    for p, ds, fs in os.walk(뿌, onerror=lambda e: (_ for _ in ()).throw(e)):   # 못 읽는 폴더가 있으면 멈춤(서류가 사라진 것으로 보지 않게)
        ds[:] = sorted(d for d in ds if d[0] not in '@#.')
        for f in fs:
            if f.startswith(('~$', '.')) or f == 'Thumbs.db': continue
            q = os.path.join(p, f); r = 엔(os.path.relpath(q, 뿌))
            앞 = max((k for k in s['거래처'] if r.startswith(k)), key=len, default=None)
            if not 앞: 모름.add(r.split('/')[0]); continue
            거 = s['거래처'][앞]; 칸 = r.split('/')[1 + 앞.count('/'):]
            if 거 == 'HAIBAOTE':   # 차수가 한 폴더에 섞임 → 파일 이름의 「25-24次」 로 나눔. 차수가 안 적힌 PDF·그림은 안 읽는 것
                번 = re.search(r'(2\d-\d+)[次차]', 칸[-1])
                if not 번 and not f.lower().endswith(('.xls', '.xlsx', '.xlsm')): continue
                칸 = [번[1] if 번 else '', *칸]
            elif len(칸) == 1: 칸 = ['', *칸]
            하 = re.match(r'(\d+)차', 칸[1]) or re.search(r'Delux-(\d+)', 칸[-1], re.I) if re.search(r'\d+차-\d+차|\d+,\d+차', 칸[0]) else None   # 여러 차수가 한 폴더(11차-19차 · 35,36차)
            모[거, 칸[0], 하[1] if 하 else ''].append(('/'.join(칸[1:]), q))
    if 모름: print('⚠ 연결.json 에 없는 폴더', sorted(모름))
    거래처 = collections.defaultdict(list)
    for (거, 폴, 하), 들 in sorted(모.items()):
        거래처[거].append({'차수': 차수이름(거, 폴, 하, [x for x, _ in 들]), '엑셀': [(x, q) for x, q in sorted(들) if x.lower().endswith(('.xls', '.xlsx', '.xlsm')) or 거 in PDF업체 and x.lower().endswith('.pdf') and re.search(PDF업체[거], x)]})
    거래처['KnJ'] = [d for c in 거래처['KnJ'] for d in 배나눔(c)]
    for 거, 줄 in 거래처.items():
        assert len({c['차수'] for c in 줄}) == len(줄), ('같은 차수 이름', 거, [c['차수'] for c in 줄])
        줄.sort(key=lambda c: [int(n) for n in re.findall(r'\d+', c['차수'])][:3])
    return 거래처


def 드번호(길):   # 드라이브 동기 폴더가 파일마다 적어 둔 번호 = 화면 「원본 열기」
    r = subprocess.run(['xattr', '-p', 'com.google.drivefs.item-id#S', 길], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else ''


def 스티커(시트):
    """상자에 붙이는 QR 스티커 엑셀 → [「상품명 칸 글\t하우저 상품코드」] — 발주서·CI 에는 안 섞고 단품 잇는 단서로만(수입서류단품.py)"""
    나 = []
    for _, rows in 시트:
        옆 = lambda 꼴: next((엔(v) for r in rows for i, x in enumerate(r) if x and not 덮임(x) and re.search(꼴, x) for v in r[i + 1:] if v and not 덮임(v)), '')
        x = 옆(r'^\s*상품명\s*$') + '\t' + 옆('상품코드')
        if x[0] != '\t' and x not in 나: 나.append(x)
    return 나


겹침업체 = {'사이공', '쏜까오', 'Tongda', 'Weihong', 'SUNBO', 'Green Bell', 'Craft&Gifts', 'SHENGGE', 'LEADING', 'XDC'}


def 겹침빼기(모음):
    """같은 제품을 두 번 적은 시트는 앞의 것만 — CI 는 세관용·송금용 두 벌(한 차수에서 수량 합이 같음), 발주서는 한 파일의 둘째 시트가 고치기 전 것(12-31)"""
    합 = collections.Counter()
    for r in 모음['줄']:
        글 = ' '.join(map(str, r['값'].values())); 수 = next((셈수(v) for h, v in r['값'].items() if 수량말.search(h) and not re.search('carton|ctn', h, re.I) and 셈수(v)), 0)
        if not re.search(r'\bfee\b|charge', 글, re.I): 합[r['f']] += 수 or 0
    본, 뺄 = set(), set()
    for i, F in enumerate(모음['파일들']):
        키들 = [(F['차수'], F['서류'], 합[i])] + ([(F['차수'], F['파일'])] if F['서류'] == 'PO' and F.get('시트') != '20GP' else [])
        if not 합[i] or any(k in 본 for k in 키들): 뺄.add(i)
        본.update(키들 if 합[i] else ())
    뺄 = {i for i in 뺄 if any(j not in 뺄 and F['차수'] == 모음['파일들'][i]['차수'] and F['서류'] == 모음['파일들'][i]['서류'] for j, F in enumerate(모음['파일들']))}
    새 = {i: n for n, i in enumerate(i for i in range(len(모음['파일들'])) if i not in 뺄)}
    모음['줄'] = [{**r, 'f': 새[r['f']]} for r in 모음['줄'] if r['f'] in 새]; 모음['파일들'] = [모음['파일들'][i] for i in 새]


def 읽기(차수들, 거=''):
    """한 거래처 → (모음, 목록 [{차수, PO:[], CI:[]}], 못 가린 시트들)"""
    모음 = {'파일들': [], '줄': [], '스티커': {}}; 목 = [{'차수': c['차수'], 'PO': [], 'CI': []} for c in 차수들]; 못 = []; 본 = set()
    for c, 자 in zip(차수들, 목):
        for 이, 길 in sorted(c['엑셀'], key=lambda x: x[0].lower().endswith('.pdf')):
            if 이.lower().endswith('.pdf') and 거 in ('KnJ', 'Weihong') and any(not x['이름'].lower().endswith('.pdf') for x in 자['CI' if 거 == 'Weihong' and 'CI' in 이 else 'PO']): continue   # 엑셀이 있으면 엑셀만
            if re.search(r'外箱|标签|QR', 이, re.I):
                for x in 스티커(시트들(길)):
                    if x not in 모음['스티커'].setdefault(c['차수'], []): 모음['스티커'][c['차수']].append(x)
                continue
            if 뺀이름.search(이): 못.append((c['차수'], 이, '뺀 이름')); continue
            for 시트, rows in 시트들(길):
                g = 시트갈래(rows); 파 = 이.split('/')[-1]
                if g == 'CI' and re.search(r'(^|[^A-Z])PI([^A-Z]|$)', 파) and not re.search(r'(^|[^A-Z])CI([^A-Z]|$)|^INV\b', 파): g = ''   # PI 파일에 든 INVOICE 시트(「INV - PACK … PI 01-GOAT」 는 CI)
                if 거 == 'LEADING' and 'CI,PL' in 파 and any('PROFORMA' in v for r in rows[:14] for v in r if v): g = 'CI'   # 토브소파 1차 CI 는 견적서 양식 그대로
                if 거 == '사이공' and '25-121' in c['차수'] and 시트.strip() == '20GP': g = 'PO'   # 노아 14차와 같이 실은 데네브 6차 발주 — 제목이 「데네브 식탁 6차 수량」 뿐
                if not g:
                    if any(any(r) for r in rows): 못.append((c['차수'], 이, 시트))
                    continue
                뽑 = 뽑기(rows)
                if not 뽑: 못.append((c['차수'], 이, 시트 + ' ⚠ 표 못 찾음')); continue
                for 꼬, 머리, 줄, 위 in 뽑:
                    c2 = next((d for d in 목 if 꼬 and d['차수'].endswith(f' {꼬}차')), 자); 이름 = 금액뺌(이); 날 = 위날짜(위) or 위날짜(rows)
                    if (c2['차수'], 이름, 시트, 꼬, tuple(map(str, 머리)), len(줄)) in 본: continue   # 여러 차수가 한 발주서 파일이면 차수 폴더마다 같은 사본이 있음(HAPPYCO 26-13~16차)
                    본.add((c2['차수'], 이름, 시트, 꼬, tuple(map(str, 머리)), len(줄)))
                    담기({'차수': c2['차수'], '서류': g, '날짜': 날 or 날짜(이), '날짜출처': '서류' if 날 else '파일이름', '파일': 이름, '시트': 시트.strip()}, 머리, 줄, 모음)
                    if not any(x['이름'] == 이름 for x in c2[g]): c2[g].append({'이름': 이름, '드라이브': 드번호(길)})
    if 거 in 겹침업체: 겹침빼기(모음)
    return 모음, [c for c in 목 if c['PO'] or c['CI']], 못


베이지아차수 = {21: '25-181-AMT-12-B (포니엘 25-5차)', 22: '25-182-AMT-13-B (포니엘 25-6차)', 23: '25-183-AMT-14-B (포니엘 25-7차)', 25: '26-017-AMT-02-B (포니엘 26-2차)',
             26: '26-062-AMT-03-B (포니엘 26-3차)', 27: '26-063-AMT-04-B (포니엘 26-4차)', 28: '26-098-AMT-05 (포니엘 26-5차)', 29: '26-150-AMT-06 (포니엘 26-6차)'}   # 공장 송장 번호 F-0NN → 차수. 파일에 안 적혀 있어 제조번호·송금 영수증·폴더로 맞춤(12-26). 새 번호는 여기에 더함


def 베이지아(중국):
    """드라이브 「중국/베이지아」(포니엘 침대) → 읽기() 와 같은 꼴. 발주서 = PDF(PO_…), CI = 이름에 装箱单 이 있는 F-0NN, 없는 차수만 形式发票(제목은 COMMERCIAL INVOICE, 계약금 때 송장), 스티커 = QR 엑셀.
    사장님 12-26 「디럭스와 같은 방식의 큐알이 있고 그외 다른 연결점이 없는것들은 이렇게 연결해줘」 → 박스 새로 만들기 「네」"""
    import pdfplumber
    모음 = {'파일들': [], '줄': [], '스티커': {}}; 목 = {}; 스 = {}; 못 = []
    길들 = [(os.path.relpath(엔(os.path.join(p, f)), 엔(중국)), os.path.join(p, f)) for p, _, fs in os.walk(중국) if re.search('/(베이지아|제헤우드)(/|$)', 엔(p)) for f in fs if f[0] not in '.~']   # 26-3차 발주서는 제헤우드/분류전 에 있음
    칸 = lambda 차: 목.setdefault(차, {'차수': 차, 'PO': [], 'CI': []})
    def 싣기(차, g, 이, 길, rows, 날, 시트):
        for _, 머리, 줄, _위 in 뽑기(rows):
            앞 = len(모음['줄']); 담기({'차수': 차, '서류': g, '날짜': 날, '날짜출처': '서류', '파일': 이, '시트': 시트}, 머리, 줄, 모음); 크 = next((c for c, m in enumerate(머리) if m and m.startswith('SIZE')), None)
            for r, x in zip(줄, 모음['줄'][앞:]):   # 담기() 는 해피코 때문에 숫자뿐인 크기 칸을 가림 — 여기는 정말 크기(2385*1370*830)
                if 크 is not None and 머리[크] in x['가림'] and re.fullmatch(r'\d{3,4}(\*\d{3,4}){2}', r[크]): x['가림'].remove(머리[크]); x['값'][머리[크]] = r[크]
        칸(차)[g].append({'이름': 이, '드라이브': 드번호(길)})
    for 이, 길 in sorted(길들, key=lambda x: ('装箱单' not in x[0], x[0].endswith('.pdf'), x[0])):   # 같은 송장이면 装箱单 있는 것, 그다음 엑셀 먼저
        파 = 이.split('/')[-1]; 발 = re.search(r'PO_.*(?:poniel|포니엘)', 파, re.I); 송 = re.match(r'(?:TalkFile_)?F-0(\d\d)形式发票', 파) if 이.startswith('베이지아/') else None
        if 'QR' in 파 and (m := re.search(r'포니엘 (2\d)-0*(\d+)차', 파)):
            스[f'(포니엘 {m[1]}-{m[2]}차)'] = [x for n, rows in 시트들(길) if n != '템플릿' for x in [스티커칸(rows)] if x]
        elif 발 and 이.endswith('.pdf'):
            with pdfplumber.open(길) as d: 글 = d.pages[0].extract_text(); 표들 = [[re.sub(r'(?<=세)\n(?=트)|(?<=하)\n(?=프가드)', '', c or '').replace('\n', ' ') for c in r] for t in d.pages[0].extract_tables() for r in t]
            번, 차 = re.search(r'PO NO\s+(2\d-\d{3}-AMT-\d+(?:-B)?)', 글), re.search(r'(2\d)-0*(\d+)', re.sub(r'2\d-\d{3}-AMT-\d+', '', 파)); 날 = 날짜((re.search(r'Order Date\s+(\S+)', 글) or ['', ''])[1])
            for r in 표들:   # 26-3·4차 PDF 는 한글이 글자로 안 들어 있음 → 눈으로 읽은 원본 글
                for 코, 한, 비 in (('AMT-S03-01', '포니엘 패브릭 침대 SS ', '구성품 깔판+협+후드2'), ('AMT-S03-03', '포니엘 패브릭 포켓 가드 ', '구성품 안전가드 1'), ('AMT-S03-04', '', '구성품 깔판+협2+후드1+하프가드1')):
                    if 코 in r and not r[-1] and '26-0' in 파 and re.search('26-0[34]', 파): r[1] = 한 * (not re.search('[가-힣]', r[1])) + r[1]; r[-1] = 비
            싣기(f'{번[1]} (포니엘 {차[1]}-{차[2]}차)', 'PO', 이, 길, 표들, 날, '발주서')
        elif 송:
            차 = 베이지아차수.get(int(송[1]))
            if not 차: print('⚠ 베이지아 — 차수를 모르는 송장', 이); continue
            if 칸(차)['CI']: continue
            if 이.endswith('.pdf'):
                with pdfplumber.open(길) as d: 글 = d.pages[0].extract_text(); rows = [[(c or '').replace('\n', ' ') for c in r] for r in d.pages[0].extract_tables()[0]]
            else: rows = next(r for _, r in 시트들(길) if 시트갈래(r) == 'CI'); 글 = '\n'.join(v for r in rows for v in r if v)
            m = re.search(r'FURNITURE\s+(2\d)\d+\s+([A-Za-z]{3})[a-z]*\.?\s*(\d\d?)', 글)
            싣기(차, 'CI', 이, 길, rows, 날짜(f'{m[2]} {m[3]} 20{m[1]}') if m else '', 'CI')
    for 차 in 목:
        if (k := 차[차.index('('):]) in 스: 모음['스티커'][차] = 스[k]
    몇 = lambda 차: [int(n) for n in re.findall(r'\d+', 차[차.index('('):])]; 차례 = sorted(range(len(모음['파일들'])), key=lambda f: 몇(모음['파일들'][f]['차수']))
    모음['줄'] = [{**r, 'f': i} for i, f in enumerate(차례) for r in 모음['줄'] if r['f'] == f]; 모음['파일들'] = [모음['파일들'][f] for f in 차례]
    return 모음, sorted(목.values(), key=lambda c: 몇(c['차수'])), 못


def 스티커칸(rows):   # 베이지아 QR = 왼쪽 「상품명」 옆이 비고 그 밑이나 오른쪽에 이름 → 표 안의 글로 찾음
    글들 = [엔(v) for r in rows for v in r if v and not 덮임(v)]; 명 = next((v for v in 글들 if v.startswith('포니엘 침대')), '')
    return 명 and 명 + '\t' + next((v for v in 글들 if re.fullmatch(r'\d\d-\d\d-\d\d', v)), '')


def 시험():
    assert [날짜(x) for x in ('1st,Jun,2026', '30  Oct , 2025', '23th,Dec,2025', 'Apr 20.2026')] == ['2026-06-01', '2025-10-30', '2025-12-23', '2026-04-20']
    assert 위날짜([['Order Date', '2026..09.04', '', '   2025-11-28']]) == '2026-09-04'   # HAPPYCO 26-25차 = 점 두 개, 옆은 인쇄 밖 옛 메모
    assert [len(d['엑셀']) for d in 배나눔({'차수': 'x', '엑셀': [('x-A_CI.xls', 1), ('x-B_CI.xls', 1), ('x_PO.pdf', 1)]})] == [2, 1] and len(배나눔({'차수': 'x', '엑셀': [('x-B_PO.pdf', 1)]})) == 1
    assert 위날짜([['CI', '2026.05.05']]) == '2026-05-05' and not 위날짜([['2026.05.05', '2026.05.26']])
    assert 스티커칸([['상품명', 옆합], ['포니엘 침대 SS (협)', ''], ['', '41-94-27']]) == '포니엘 침대 SS (협)\t41-94-27' and not 스티커칸([['상품명', '하우저']])
    겹 = {'파일들': [{'차수': 'a', '서류': g, '파일': x} for g, x in (('CI', '1'), ('CI', '1'), ('CI', '2'), ('PO', '3'), ('PO', '3'))], '줄': [{'f': f, '값': {'Quantity': q}} for f, q in ((0, '5'), (1, '5'), (2, '6'), (3, '7'), (4, '9'))]}
    겹침빼기(겹); assert [(r['f'], r['값']['Quantity']) for r in 겹['줄']] == [(0, '5'), (1, '6'), (2, '7')]
    머 = ['품명', 'code', 'Qty', 'Color', 'Price', '', '']
    t = [머, ['가나', 'a_1', '3', '흑', '9', '메모', '5'], [위합, 'a_2', '0', '백', '9', '', ''], ['다라', 'a_3', '', '백', '9', '', '7'], ['TOTAL', '', '3', '', '27', '', ''], ['라마', 'a_4', '0', '적', '', '', ''], ['AS', '', '2', '', '4', '', ''], ['Inspection Fee', '', '', '', '140', '', '']]
    [(_, 머리, 줄, _위)] = 뽑기(t); assert [r[1] for r in 줄] == ['a_1', 'a_2', 'a_3', 'a_4', ''], 줄   # 수량 0·빈칸 줄도, 합계 밑의 0 줄·보상 줄도 · 검수비는 뺌
    모 = {'파일들': [], '줄': []}; 담기({'서류': 'PO'}, 머리, 줄, 모)
    assert 모['파일들'][0]['열'] == ['품명', 'code', 'Qty', 'Color', 'Price', 이름없음, 이름없음 + ' (2)'], 모['파일들']
    assert 모['줄'][0] == {'f': 0, '값': {'품명': '가나', 'code': 'a_1', 'Qty': '3', 'Color': '흑', 이름없음: '메모'}, '가림': ['Price', 이름없음 + ' (2)']} and 모['줄'][1]['합'] == ['품명']
    assert not re.search(r'"(9|27|140|7)"', json.dumps(모, ensure_ascii=False))   # 가격이 하나도 안 남음
    assert [r[1] for r in 숨김빼기([['가', '3'], 숨은줄(['나', '9']), 숨은줄(['다', '0'])], ['TOTAL', '3'], [1])] == ['3', '0'] and len(숨김빼기([['가', '3'], 숨은줄(['나', '9'])], ['TOTAL', '12'], [1])) == 2
    소 = 뽑기([머[:4], ['가', 'a', '1', ''], ['구성별 합계', '헤드', '1', ''], [위합, '깔판', '1', ''], ['Hardware', '볼트', '9', ''], ['TOTAL', '', '10', '']])
    assert [r[0] for r in 소[0][2]] == ['가', 'Hardware'], 소
    둘 = 뽑기([['HPC 26-13'], 머[:4], ['가', 'a', '1', ''], ['TOTAL', '', '1', ''], ['HPC 26-14 (59cbm)'], 머[:4], ['나', 'b', '2', ''], ['', '', '2', '']])
    assert [(x[0], len(x[2])) for x in 둘] == [('26-13', 1), ('26-14', 2)] or [(x[0], len(x[2])) for x in 둘] == [('26-13', 1), ('26-14', 1)], 둘
    assert 시트갈래([['COMMERCIAL  INVOICE\n   Date:2026-01-26']]) == 시트갈래([['COMMERCIAL INVOICE & PACKING LIST']]) == 'CI' and not 합계말.search('total height: 600') and 합계말.search('TOTAL')
    assert 시트갈래([['PURCHASE ORDER']]) == 'PO' and 시트갈래([['COMMERCIAL INVOICE']]) == 'CI' and not 시트갈래([['PROFORMA INVOICE']]) and not 시트갈래([['PACKING LIST']])
    삼 = 머리찾기([['product name', 'type', 'order quantity', 'price', 'Amount'], ['', '', '', '单价(FOB)', ''], ['제품명', '구성별', '발주수량', '단가(FOB)', '합계(금액)'], ['가', 'SS', '10', '19', '190']])
    assert 삼[1] == 3 and 삼[2][2] == 'order quantity 발주수량' and 가격칸(삼[2]) == {3, 4}
    assert 머리찾기([['QUANTITY', '', 'AMOUNT', 'desc'], ['', '', '', ''], ['base', '70', '27', 'QUANTITY', 'HS CODE', 'item']], 1) is None
    색표 = [['가', '1', '', '2', '3'], ['나', '', '4', '', '4'], ['다', '5', '5', '5', '15']]
    assert 수량합칸(['품명', 'WH', 'BK', 'NO', 'Total'], 색표) == {4} and not 수량합칸(['품명', 'Qty', 'BK', 'Price', 'Total'], [r[:4] + ['99'] for r in 색표])
    assert 스티커([('桌上', [['', '상품명', 옆합, '가나 책상 (상판)'], ['하우저 상품코드', '', '11-22-33']]), ('빈', [['x']])]) == ['가나 책상 (상판)\t11-22-33']
    assert 금액글뺌('1.35+水标0.2\n总计1.5单价\n最终价格1.5') == ''
    assert 금액글뺌('실리콘 패드 2,000개*9위안화') == '실리콘 패드 2,000개' and 금액글뺌('*26차 부터 100 -> 200으로 단가 변경') == '*26차 부터 단가 변경'
    assert 금액뺌('PI/가 PI 20251207_TT1,234.50.xlsx') == 'PI/가 PI 20251207.xlsx' and 차수이름('HAPPYCO', '26-8 - HAPPYCO', '', []) == '해피코 26-8차'
    print('✓ 시험 통과')


def main():
    if '--시험' in sys.argv: return 시험()
    뒤 = lambda 이름: sys.argv[sys.argv.index(이름) + 1] if 이름 in sys.argv else ''
    씀, 백업 = '--씀' in sys.argv, 뒤('--백업')
    if len(sys.argv) < 2 or 씀 and not 백업: print(__doc__); sys.exit(1)
    설정 = json.load(open(os.path.expanduser(sys.argv[1]), encoding='utf-8')); 거래처 = 걷기(설정); 다 = {}
    for 거, 차수들 in [*거래처.items(), ('베이지아', None)]:
        다[거] = 모음, 목, 못 = 읽기(차수들, 거) if 차수들 else 베이지아(설정['비빅폴더']['뿌리'].split('/관리프로그램')[0] + '/중국')
        차수들 = 차수들 or 목
        셈 = collections.Counter(모음['파일들'][r['f']]['서류'] for r in 모음['줄'])
        print(f'{거}: 차수 {len(목)} · 발주서 {sum(len(c["PO"]) for c in 목)}개 {셈["PO"]}줄 · CI {sum(len(c["CI"]) for c in 목)}개 {셈["CI"]}줄')
        for g, 말 in (('PO', '발주서'), ('CI', 'CI')):
            있 = {c['차수'] for c in 목 if c[g]}; 없 = [c['차수'] for c in 차수들 if c['차수'] not in 있]
            if 없: print(f'  엑셀 {말} 없는 차수:', ' · '.join(없))
        if '--못' in sys.argv: print('\n'.join('  안 가져온 시트 ' + ' | '.join(x) for x in 못))
    if not 씀: return
    t = 표(); 옛 = 문서들읽기(창고, t); os.makedirs(os.path.expanduser(백업), exist_ok=True)
    길 = os.path.join(os.path.expanduser(백업), f'수입관리_{time.strftime("%m%d_%H%M%S")}.json'); json.dump(옛, open(길, 'w', encoding='utf-8'), ensure_ascii=False); print('백업', 길, len(옛), '문서')
    자료 = 단품도구.자료읽기(t); 때 = datetime.datetime.now().isoformat(timespec='seconds')
    for 거, (모음, 목, _) in 다.items():
        print('단품', 거, {'·'.join(k): n for k, n in sorted(단품도구.붙이기(거, 모음, 자료).items())})
        쓰기(거, {'올린때': 때, '거래처': 거, **모음}, t)
    값 = {'올린때': 때, '거래처': {거: 목 for 거, (_, 목, _) in 다.items()}}
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'update': {'name': f'{뿌리}/{창고}/{목록}', 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 목록)}', None, t)
    if 값풀기(받['fields']['거래처']) != 값['거래처']: print('✗ 창고 목록이 읽은 것과 다름'); sys.exit(3)
    지금 = 문서들읽기(창고, t); 새것 = {f'{문서}{거}' + (f'~{i}' if i > 1 else '') for 거 in 다 for i in range(1, (지금[문서 + 거].get('조각') or 1) + 1)}
    남은 = sorted(k for k in 지금 if k.startswith(문서) and k not in 새것)   # 폴더에 없는 거래처·줄어든 조각
    if 남은: 부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'delete': f'{뿌리}/{창고}/{k}'} for k in 남은]}, t)
    print('✓ 창고에 씀 · 옛 문서 지움', 남은)
    import subprocess; subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), '수입서류대조.py')])   # 원본과 다시 견줘 새로 어긋난 줄을 알림


if __name__ == '__main__': main()
