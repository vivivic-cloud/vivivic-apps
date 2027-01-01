#!/usr/bin/env python3
"""수입 서류(발주서 PO · CI)의 제품 줄 ↔ 벤더피아 단품 — 수입관리 「서류내용」 의 「벤더피아 단품」 칸.

  ~/.vivivic/venv/bin/python 수입서류단품.py [--거래처 YIJIAYI,DP] [--씀 --백업 <폴더>]   # 기본 = 셈만
  python3 수입서류단품.py --시험

읽기: 창고 `_서류내용_<거래처>`(줄) · `납품내역_단품목록`(벤더피아 단품 사본) · `docs_임시발주`(서류관리가 올린 벤더피아 구매발주목록 — 단가는 안 옮김).
쓰기: 같은 줄에 `단품` = {상, 코드[], 까닭, 후보[]} 만 더함(다른 칸 그대로). 벤더피아는 안 건드림.
  상 = '맞음'  ① 서류에 단품코드가 적힘(서류관리와 같은 코드열쇠 — 밑줄 꼴만 하나로) ② CI 설명 = 같은 차수 발주서 설명(코드 있는 줄) + 그 차수 벤더피아 구매발주에 그 단품이 있음
               ③ 이름이 글자까지 같은 단품 하나 + 그 차수 구매발주에 있음
       '확인'  후보만(이름·크기·색·수량이 비슷 — 맞다고 치지 않음)   '없음'  제품 줄인데 못 찾음
  제품 줄이 아닌 줄(두 줄로 나뉜 글·안내)은 `단품` 없음.
  '확인'·'없음' 줄은 `열쇠` 도 — 화면에서 사람이 고른 단품은 창고 `_단품연결`.링크[열쇠] = {코드들[], 때}(이 도구는 안 건드림 → 다시 돌려도 남음).
  모든 제품 줄에 `명`·`명키`(화면 「단품매칭」 한 줄 = 같은 명키, 고른 것은 `_단품연결`.명칭[명키]) · `색` · `홀`(색·제품군이 안 적혀 도구는 차수마다 가름, 화면은 수입묶음.js 가 같은 이름이면 다시 묶음) · `양`(수량) — `이름붙이기()`.
  열쇠 = 차수·서류·파일·제품 글·수량·같은 것 중 몇 째 → 서류가 바뀐 줄은 다시 골라야 함(다른 줄에 잘못 붙지 않게).
"""
import re, sys, os, json, time, hashlib, unicodedata, collections

# 거래처 → 벤더피아 구매사명(docs_임시발주 문서)
발주처 = {
    'YIJIAYI': ['E공장1-YIJIAYI'],
    'E공장1-AMT (수입)': ['E공장1-AMT (수입)', 'OK-비요크(18T)', 'OK-그로브ZW'],
    '제헤우드': ['E공장1-AMT (수입)', 'OK-비요크(18T)', 'OK-그로브ZW'],
    'Sung-E': ['OK-E공장Sung'], 'Tongda': ['E공장3-Tongda'], 'Greenbell': ['E공장3-Greenbell'],
    '사이공': ['E공장3 -saigon', 'E공장3 -q-origins'], '쏜까오': ['E공장3-Songao'], 'Weihong': ['본사-사입1(철제다리)'], 'SUNBO': ['본사-사입1(철제다리)'], 'Green Bell': ['E공장3-Greenbell'],
    'KnJ': ['E공장3 -t-KnJ'], 'TSL': ['E공장3 -TSL'], 'SHENGGE': ['E공장3-SHENGGE'], 'SASUN': ['E공장3-SASUN'], 'LEADING': ['E공장3-LD'], 'MAXF': ['E공장3-MAXF'], 'XDC': ['E공장3-XDC'], 'Junan': ['E공장3 -Junan'], 'U-LIKE': ['E공장3-U-LIKE'], 'FY': ['E공장3-FY'], '천진세라믹': ['OK-E공장AMT'],
    '청아(Hong-S)': ['OK-모리Hong-S'], '청아(RH)': ['E공장3-CHB'], '청아(S-Hong)': ['E공장3-CHB'],
    'CASO': ['E공장3-CASO'], 'DP': ['E공장3 -DP'], 'DELUX': ['E공장3-DELUX'], 'ERGOTEK': ['E공장3-ERGOTEK'], 'HAPPYCO': ['E공장2 -HPO', 'OK-그로브HPO'], 'HAIBAOTE': ['E공장1 -HBT'],
    **{k: ['E공장3 -saigon', 'E공장3 -q-origins', 'E공장3-Songao'] for k in ('사이공(PTP_1)', '사이공(PTP_2)', '사이공(Songao)')},
}
색 = {'내추럴오크', '내추럴', '블랙', '화이트', '올화이트', '크림버치', '토피브라운', '베이지', '오트베이지', '웜그레이', '샌드그레이', '플레인우드', '크림아이보리',
     '머스타드', '브라운', '그린', '오렌지', '마젠타핑크', '실버', '빈티지내추럴'}
옮김 = [(r'natural oak', '내추럴오크'), (r'natur?al|natual|\bna\b', '내추럴'), (r'toffee ?brown', '토피브라운'), (r'cream ivory', '크림아이보리'), (r'plain ?woo+d', '플레인우드'),
      (r'cream(?=\s*/|$|\s)', '크림버치'), (r'oat beige', '오트베이지'), (r'soft mustard', '머스타드'), (r'sand ?gr[ae]y', '샌드그레이'), (r'\bgr[ae]y', '웜그레이'),
      (r'\bbeige', '베이지'), (r'\bblack', '블랙'), (r'\bwhite', '화이트'), (r'\bsilver', '실버'),
      (r'albero', '알베로'), (r'\bnoah', '노아'), (r'\beden', '이던'), (r'\breve?\b', '레브'), (r'\bgoat', '고트'), (r'\bmond\w*', '몬드'), (r'rooky', '루키'), (r'\braon', '라온'),
      (r'\bondam', '온담'), (r'\bkino', '키노'), (r'\bmori\b', '모리'), (r'day ?bed', '원목 침대'), (r'\bround', '원형'), (r'ceramic', '세라믹'), (r'\bchair', '의자'), (r'\bbench', '벤치'),
      (r'bjork', '비요크'), (r'\bgrove', '그로브'), (r'big door', '안전가드 중'), (r'small door', '안전가드 소'), (r'\bfoot\b', '풋'), (r'side drawer', '서랍 협탁'), (r'side frame', '측면 프레임'), (r'drawer', '서랍'), (r'hanger', '행거'), (r'side table', '선반 협탁'), (r'head panel', '헤드 확장 패널'), (r'growingfit', '그로잉핏'),
      (r'\btori\b', '토리'), (r'mybook', '마이북'), (r'mytoy', '마이토이'), (r'kids book cart', '어린이 북카트'), (r'bookshelf', '책장'), (r'\bq/k\b', 'qk'), (r'extension', '확장'),
      (r'dining table', '식탁'), (r'table leg|\blegs?\b', '다리'), (r'\bframe', '프레임'), (r'table top', '세라믹 상판'), (r'\bstair', '계단'), (r'\(pw\)', '우드'), (r'\(pvc\)', '레더'),
      (r'felt basket|storage basket|펠트바구니', '토리 바구니'), (r'\bhead\b', '헤드'), (r'bed base|깔판', '바닥판'), (r'large guard', '대가드'), (r'\bbed\b', '침대')]
침대꼴 = {'ss', 'qk', 'lk'}
품종 = {'식탁', '벤치', '의자'}   # 서로 다르면 후보도 아님(벤치 1400 ↔ 식탁 1400)
품명말 = {'알베로', '노아', '이던', '레브', '고트', '몬드', '루키', '라온', '온담', '키노'}   # 사이공 서류는 「식탁(1400)」 처럼 어느 제품군인지 안 적힌 줄이 많음
덤줄 = re.compile(r'a/s|spare|sample|f\.?o\.?c|무상|샘플', re.I)
합계줄 = re.compile(r'total|합계|合计|总计', re.I)


def 엔(s): return unicodedata.normalize('NFC', str(s or '')).strip()
def 코드열쇠(s): return re.sub('[_▁＿‗]', '_', 엔(s))                       # 서류관리 js/parse.js 코드열쇠 와 같은 뜻(대소문자·- 는 다르면 다른 단품)
def 뼈(s): return re.sub(r'[\W_]', '', unicodedata.normalize('NFKC', str(s or '')).lower())
def 수(s):
    s = re.sub(r'[\s,]|pcs|pkgs', '', str(s or ''), flags=re.I)
    m = re.fullmatch(r'(\d+)/(\d+)', s) or re.fullmatch(r'\d+CTNS\((\d+)\)', s, re.I) or re.fullmatch(r'(\d+)(?:\.0+)?(?:세트|\([^()]*\)|[一-龥]+)?', s)   # 「6 / 4」 = 6 + 4(CI 10) · 「1 CTNS (4 PCS)」 · 「60세트」 · 「3(F.O.C)」
    return sum(map(int, m.groups())) if m else None


def 낱말(s):
    s = re.sub(r'#\s?\d+', ' ', unicodedata.normalize('NFKC', 엔(s)).lower())   # #601 = 색 번호
    for 꼴, 한 in 옮김: s = re.sub(꼴, f' {한} ', s)
    return {w for w in re.findall(r'[가-힣]+|\d+|[a-z]+', s) if len(w) > 1 or w in '소중대slm'}


def 안어긋(글, 이름):   # 색이나 부위가 둘 다 적혔는데 겹치는 것이 없으면 False(올화이트 ↔ 화이트 는 맞음 · 「(선반)」 ↔ 「(측판)」 은 아님)
    for 갈 in (색 | {'발리오크'}, {'선반', '측판', '상판'}):
        a, b = 낱말(글) & 갈, 낱말(이름) & 갈
        if a and b and not any(x in y or y in x for x in a for y in b): return False
    return True


def 꼴풀기(적힌, 글, 단품, 뼈코드):
    """벤더피아 목록에 글자 그대로는 없는 서류 코드 → 단품들. ① 밑줄·- 만 다름(LS_liwh = LS-liwh) ② 상자로 나눈 제품(GR_LKN = 프레임 1/3 + 2/3). 색·부위가 어긋나면 안 맞음"""
    b = 뼈(적힌); k = 뼈코드.get(b, []) if len(b) > 4 and re.search('[a-z]', b) and re.search(r'\d|[_\-]', 적힌) else []
    if len(k) != 1:
        상 = [적힌 + str(n) for n in range(1, 10) if re.search(r'\d/\d', 단품.get(적힌 + str(n), ('', ''))[1])]
        몸 = lambda c: re.sub(r'\s*\d/\d', '', 단품[c][1]); k = [c for c in 상 if 몸(c) == 몸(상[0])] if len(상) > 1 else []   # 이름이 다른 상자(다리 3/3)는 안 넣음
    return k if k and all(안어긋(글, 단품[c][1]) for c in k) else []


def 설명말(s):   # CI ↔ 같은 차수 PO 설명 견주기
    return tuple(sorted(set(re.findall(r'[a-z]+|\d+', re.sub(r'\bn/m\b', ' ', 엔(s).lower())))))


def 칸(열, 꼴, 뺄=None):
    return [h for h in dict.fromkeys(열) if re.search(꼴, h, re.I) and not (뺄 and re.search(뺄, h, re.I))]


제목순 = (r'구성별|^DESCRIPTION OF GOODS: \(2\)$', r'item ?name/color|name.*\(?kr|제품명|품명|item.*\(kr', r'^(product|item) *name?\b|name', r'^desc.*of ?goods|commodity', r'^item( \(en\))?$', r'desc', r'model|article', r'item|goods|marks|type|구성')
def 적힌제품명(r, 글칸):
    """원본 제품명 칸에 적힌 글 그대로 {제: 제품명 칸, 제코: 코드 칸, 곁: [나머지 칸]} — 1-1 사장님 「서류상 제품명이 뭔뜻인지 몰라?」 「원본과 동일한게 기본아니야?」. 윗줄·다른 칸의 글을 안 붙임(세로로 정말 합친 칸은 `합본` 으로 받음)"""
    v = {h: ' '.join(엔(r[h]).split()) for h in dict.fromkeys(글칸) if r.get(h) and not re.search(r'^h[ts]s? ?code|numbers of pkgs|^marks ?& ?num', h, re.I)}; v = {h: t for h, t in v.items() if t and not re.fullmatch(r'n/?m|[-/#`]+|#(n/a|ref!)|sets?|pcs|ctns|ing', t, re.I)}
    코칸 = [h for h in v if re.search(r'code|벤더코드', h, re.I) or re.fullmatch(r'[A-Za-z]\w*_\w+', v[h]) or re.search(r'^item no', h, re.I) and not re.search('[가-힣]|\\(|[a-z]{3,} [a-z]{3}', h + v[h])]
    딴칸 = [h for h in v if h in 코칸 or re.search(r'colou?r|색|颜色|产品描述|컬러|size|사이즈|尺寸|dimension|material|옵션|zh#|c/t', h, re.I) and not re.search(r'name|품명|type', h, re.I) or h == 'Description' and '产品描述' in v or not re.search('[A-Za-z一-龥]{2}|[가-힣]', v[h]) or v[h] in ('완조립', '넉다운')]
    이름 = [h for h in v if h not in 딴칸] or [h for h in v if 'SIZE' in h and re.search('[가-힣]{2}', v[h])]; 순 = lambda h: (next((i for i, 꼴 in enumerate(제목순) if re.search(꼴, h, re.I)), 9), not re.search('[가-힣]', v[h]))
    제 = min(이름, key=순, default=None)
    이, 코 = v.get(제, ''), v[코칸[0]] if 코칸 else ''
    return {'제': 이 or 코, '제코': 코 if 이 and 코 != 이 else '', '곁': list(dict.fromkeys(t for h, t in v.items() if h != 제 and h not in 코칸[:1] and t not in (이, 코)))}


def 이름붙이기(파일들, 줄들, 정, 결, 단품, 거=''):
    """제품 줄마다 `명`(서류에 적힌 제품명·크기·색·코드) · `명키`(단품매칭에서 한 줄로 묶는 열쇠) · `색` · `홀`(1 = 명칭만으로 단품을 못 가름)
    코드가 적혀 있으면 명키 = 코드(이름·크기·색은 안 봄 — 12-23 사장님 「이미 발주서와 ci 안에 벤더코드가 있는데 왜이렇게 어렵게 연결하지?」).
    같은 명칭이어도 색·크기가 안 적혔거나 제품군을 모르면 그 차수·수량 안에서만 묶음 — 잘못된 연결이 다른 차수로 안 퍼지게."""
    사 = re.sub(r'_\d\)$', ')', 거)   # 사이공(PTP_1)·(PTP_2) = 같은 서류 → 한 번만 연결
    조 = {}; 합본 = {}
    for i, (F, v, 양, 글, 덧, 코, 글칸, 적) in enumerate(정):
        합본 = {h: v.get(h) or (합본.get(h) if h in 줄들[i].get('합', ()) else '') for h in F['열']} if i and 줄들[i - 1]['f'] == 줄들[i]['f'] else dict(v)   # 세로로 합친 칸 = 윗줄 글
        if not 결[i]: continue
        갈 = {'이름': [], '크기': [], '색': [], '코드': []}
        for h in 글칸:
            t = ' '.join((엔(v.get(h)) or 덧.get(h, '')).split())
            if 거 == 'KnJ': t = re.sub(r'\s*\b(?:CH|TA)2\d{4}[A-Z]\d{3}\b', '', t)   # 제조번호는 이름이 아님 — 같은 의자가 차수마다 다른 줄이 되지 않게
            if not t or re.fullmatch(r'n/?m', t, re.I) or re.fullmatch(r'zh#', h, re.I): continue
            k = '색' if h == '(이름 없는 칸)' else '코드' if re.search(r'code|벤더코드', h, re.I) else '색' if re.search(r'colou?r|色|컬러', h, re.I) else '크기' if re.search(r'size|사이즈|尺寸|dimension', h, re.I) else '이름'
            if t not in 갈[k]: 갈[k].append(t)
        결[i].update(적힌제품명(합본, 글칸))
        적힌 = 코드열쇠(갈['코드'][0]) if len(갈['코드']) == 1 and (코 or re.fullmatch(r'[A-Za-z]\w*[_\-]\w+', 코드열쇠(갈['코드'][0]))) and not re.search(r'\s', 갈['코드'][0]) else ''
        명 = ' · '.join(x for k in (('코드', '이름', '크기', '색') if 적힌 else 갈) for x in 갈[k]); 말 = 낱말(명)
        제색 = 말 & 색 if not 덤줄.search(명) else 낱말(' '.join(엔(v.get(h)) for h in 글칸)) & 색   # A/S·견본 줄은 윗줄 색을 잘못 물려받음
        조[i] = [명, 제색, bool(코), '코드|' + 적힌 if 적힌 else 'k'.join(re.sub(r'\s+', '', 코드열쇠(unicodedata.normalize('NFKC', ' '.join(갈[k]))).casefold()) + '|' for k in 갈), 0]
        if 결[i].get('부'): 조[i][3] += '|' + 결[i]['부']   # 한쪽만 온 줄 = 세트 줄과 따로(세트의 열쇠는 그대로)
        if 적힌: continue   # 코드가 적힌 줄 = 서류마다 이름이 달라도 코드 하나로 묶음(한 번 연결 = 그 코드가 나온 모든 서류)
        이름글 = ' '.join(갈['이름'])
        짝 = [c for x in 결[i]['코드'] + 결[i]['후보'] for c in x.split('+')]
        색모름 = not 제색 and (not 짝 or any(w in 단품[코드열쇠(c)][1] for c in 짝 for w in 색))   # 색이 안 적혔는데 그 제품은 색이 갈림
        조[i][4] = int(not 코 and (색모름 or not re.search(r'[A-Za-z가-힣]{2}', re.sub(r'\bpcs\b', '', 이름글)) or (사.startswith('사이공') and not 말 & 품명말)))
    한표 = collections.Counter((줄들[i]['f'], x[3]) for i, x in 조.items() if not any('보상' in str(t) for t in 줄들[i]['값'].values()))   # 「커버1개보상」 = 같은 제품을 더 준 줄
    맞 = collections.defaultdict(set)
    for i, x in 조.items():
        if 결[i]['상'] == '맞음': 맞[x[3]].add('+'.join(결[i]['코드']))
    째 = collections.Counter(); 뜻 = lambda i: (파일들[줄들[i]['f']]['차수'], frozenset(낱말(조[i][0]) - 색), 정[i][2])
    def 홀로(i):
        명, 색들, 코, 열쇠, 홀 = 조[i]
        if 열쇠.startswith('코드|') or 결[i]['까닭'].startswith('QR 스티커'): return False
        return 홀 or (not 코 and not 색들 and 한표[줄들[i]['f'], 열쇠] > 1) or (len(맞[열쇠]) > 1 and 결[i]['상'] != '맞음')   # 한 표에 같은 이름이 여러 번 = 안 적힌 것이 다름
    같은것 = collections.defaultdict(set)
    for i, x in 조.items():
        if not 홀로(i): 같은것[뜻(i)].add(x[3])
    for i, x in 조.items():
        명, 색들, 코, 열쇠, 홀 = x; f = 줄들[i]['f']; F = 파일들[f]
        홀 = 홀로(i); 짝 = 같은것[뜻(i)] if 홀 else set()
        if len(짝) == 1 and len(맞[min(짝)]) < 2 and not 한표[f, min(짝)]: 열쇠, 홀 = min(짝), 0   # 같은 차수의 다른 파일(엑셀 ↔ PDF)에 같은 이름·수량으로 색까지 적힌 것이 하나뿐
        elif 홀:
            밑 = (f, 뜻(i)); 째[밑] += 1
            열쇠 = '|'.join([F['차수'], ' '.join(sorted(뜻(i)[1])), str(정[i][2]), str(째[밑])])
        elif len(맞[열쇠]) > 1: 열쇠 += '=' + '+'.join(결[i]['코드'])   # 같은 명칭이 이미 서로 다른 단품으로 맞음 → 단품마다 따로
        결[i].update({'명': 명, '명키': 'n' + hashlib.sha1(f'{사}|{열쇠}'.encode()).hexdigest()[:16]})
        if 색들: 결[i]['색'] = sorted(색들)
        if 홀: 결[i]['홀'] = 1
        if 정[i][2] and not 줄들[i].get('숨') and not 미룬줄(F, 줄들[i]['값']) and not (거 == '청아(Hong-S)' and F['서류'] == 'CI' and 결[i]['코드'][:1] and 결[i]['코드'][0].startswith('mori_')): 결[i]['양'] = 정[i][2]   # 모리 CI 의 철물 = 상자 수(실수량이 아님)


def 미룬줄(F, 값):
    """발주서 비고 「다음 컨테이너에 상차 (32차)」 = 다음 차수 발주서에 다시 적힌 줄 → 보이되 수량으로 안 셈"""
    return F.get('서류') == 'PO' and any(re.match(r'\s*다음\s*컨테이너에\s*상차', str(v)) for v in 값.values())


def 발주고름(차수, 발주들):
    """서류 차수 → 그 차수의 벤더피아 구매발주 {코드: 수량} — 26-NNN 번호 · 제헤우드 26-N차 · 괄호 안 「노아 17차」"""
    차 = 엔(차수); 번 = re.match(r'(\d\d-\d{3})\b', 차.replace('_', '-')); 제 = re.match(r'zh-26-0*(\d+)', 차, re.I)
    괄 = re.search(r'\((.+?)\)', 차); 괄말 = []
    if 괄:
        for 조 in re.split(r'[+&]', 괄[1]):
            m = re.match(r'\s*(.*?)\s*((?:\d\d-)?\d+)차', 조)
            if m: 괄말.append((set(re.findall(r'[가-힣]+', m[1])), m[2].split('-')[-1]))
        if not 괄말 and 뼈(괄[1]): 괄말.append((set(re.findall(r'[가-힣]+', 괄[1])), ''))
    사차 = re.match(r'(해피코|해보트) (2\d-\d+)차$', 차)   # 「해피코26-27」 · 「HPC26-26」
    모, 이름 = collections.Counter(), []
    for 발, 줄 in 발주들.items():
        명 = 엔(발)
        맞 = bool(번 and re.search(rf'(?<!\d){번[1]}(?!\d)', 명))
        if 제: 맞 = bool(re.search(rf'(?:제헤우드 ?26-|zh26-|amt-zh-)0*{제[1]}(?!\d)', 명, re.I))
        elif 사차: 맞 = bool(re.search(rf'(?:{사차[1]}|HPC)[ -]*{사차[2]}(?!\d)', 명, re.I))
        elif not 맞 and not re.search(r'(?<!\d)26-\d{3}(?!\d)', 명):
            차번 = re.search(r'(\d+)차|\b26-(\d+)\b', 명); 차번 = (차번[1] or 차번[2]) if 차번 else ''
            글자 = re.sub(r'[^가-힣]', '', 명)
            맞 = any(말 and all(w in 글자 for w in 말) and n.lstrip('0') == 차번.lstrip('0') for 말, n in 괄말)
        if 맞:
            이름.append(명)
            for c, q in 줄: 모[c] += q
    return 모, 이름


스색 = {'pink': '핑크', 'grey': '그레이', 'gray': '그레이', 'blue': '블루'}


def 스티커단품(글, 단품):
    """QR 스티커 「상품명\t하우저 상품코드」 → 단품 열쇠들 (하우저 코드로 만든 단품 h340872 → 단품명 → 색을 섞어 적은 것은 색마다)"""
    명, _, 하 = 글.partition('\t'); 하 = 'h' + re.sub(r'\D', '', 하); 명 = re.sub(r'\([A-Za-z_ ]+\)$', '', 명)
    if 하 in 단품: return [하]
    같 = [k for k, (_, n) in 단품.items() if 뼈(n) == 뼈(명)]
    if not 같 and re.search(r'_AS ?부품', 명): 같 = [k for k, (_, n) in 단품.items() if n.endswith(' AS') and n.startswith(명.split('_')[0])]   # 「위니_AS 부품_01」 = 「위니의자 AS」
    if 같 or '컬러혼적' not in 명: return 같[:1]
    몸 = 뼈(명.split('(')[0]); return [k for k, (_, n) in 단품.items() if '_' in n and 뼈(n.rsplit('_', 1)[0]) == 몸]


def 에르고짝(v, 글, 양, 들, 있, 단품, 발):
    """ERGOTEK 줄 → 스티커짝 과 같은 꼴. 서류의 색 이름이 단품과 다름: 의자 BEIGE = 피치 · PURPLE = 라벤더, 책상 BEIGE = 크림(스티커 시트 이름 「340898_米色椅」 와 구매입고 수량으로 확인).
    그 차수 스티커에 있거나 구매발주 수량이 같으면 맞음, 아니면 후보만(3차 = CI 는 흰 책상, 스티커는 크림)."""
    if re.search(r'bookshelf|footrest|sample', re.sub('without bookshelf', '', 글, flags=re.I), re.I): return None
    의 = bool(re.search(r'chair|M111', 글, re.I)); 부 = re.search(r'spare|replacement', 글, re.I); 커 = 의 and re.search('cover', 글, re.I)
    if not 의 and not re.search(r'desk|table|E510', 글, re.I): return None
    색들 = {'beige': '피치', 'purple': '라벤더', 'gr[ae]y': '그레이'} if 의 else {'white': '화이트', 'beige|cream': '크림'}; 색 = next((b for a, b in 색들.items() if re.search(a, 글, re.I)), '')
    if 부:
        이름들 = ['위니의자 AS' if 의 else '키디책상 AS']; 상자 = re.search(r'(?:^|\|)\s*(\d+)\s*\(\s*\d+ *PCS', '|'.join(map(엔, v.values())), re.I); 양 = int(상자[1]) if 상자 else 양   # 「1 (10PCS)」 = 1상자
    elif 의: 이름들 = [('위니 의자커버_' if 커 else '위니 어린이 의자_') + c for c in ([색] if 색 else 색들.values() if 커 else [])]
    else: 이름들 = ['키디 어린이 책상 ' + p + 색 for p in (['상판_'] if re.search(r'\btop\b', 글, re.I) else ['다리_'] if re.search(r'\bleg\b', 글, re.I) else ['상판_', '다리_'])] if 색 else []
    코 = [k for n in 이름들 for k, (_, m) in 단품.items() if m == n]
    if not 코 or len(코) != len(이름들): return None
    return 코, {}, 양, bool((색 or 부) and ((있 and all(k in 들 for k in 코)) or (양 and all(발[k] == 양 for k in 코))))


디럭스수납 = {'26-130': 'wiac_w', '26-154': 'wiac_s'}   # 7차 = 서류에 수납함이 안 적혔지만 책상과 같은 235개 입고(PO 2375), 9차 = 구매발주가 스토퍼 든 것(PO 2529) — 12-29 견줌


def 스티커짝(F, v, 글, 양, 스티커, 단품, 발주들):
    """디럭스 CI 줄 → None | (코드열쇠[], {코드열쇠: 수량}, 양, 확실한가) — 그 차수 상자 스티커에 있는 단품 가운데 글에 적힌 부위·색 (사장님 12-26 「차수별로 포함된 단품박스에 붙이는 스티커거든? 거기에 단품명 나와 있다」)
    책상 1세트 = 상판 + 다리(서류에 「수납함(o)」·「소품(o)」 가 적혔으면 수납정리함도). 의자는 색별 수량이 안 적혔으면 같은 차수 구매발주의 합이 같을 때만. 스티커 파일이 없는 차수는 구매발주 수량까지 같아야."""
    있 = 스티커.get(F['차수']); 들 = list(dict.fromkeys(k for x in (있 or [y for z in 스티커.values() for y in z]) for k in 스티커단품(x, 단품)))
    고 = lambda *말: [k for k in 들 if any(m in 단품[k][1] for m in 말)]
    번 = lambda x: (m := re.match(r'(\d\d-\d{3})-[A-Za-z]+-0*(\d+)', 엔(x))) and m.groups()   # 「26-002-ERGOTEK-01」 = 「26-002-ERG-01」
    발 = collections.Counter()
    for 이, 줄 in 발주들.items():
        if 번(이) and 번(이) == 번(F['차수']):
            for k, q in 줄: 발[k] += q
    if any('위니' in 단품[k][1] for k in 들): return 에르고짝(v, 글, 양, 들, 있, 단품, 발)
    if not re.search(r'XLX|YB606', 글): return None   # 견본(HX-120)
    설 = ' '.join(엔(x) for h, x in v.items() if re.search('desc', h, re.I))
    if re.search(r'spare', 설, re.I):
        if 'XLX' not in 글: return None
        코 = 고('2인시공 부품'); 상자 = re.search(r'(\d+)\s*CTNS', '|'.join(map(엔, v.values())), re.I); 양 = int(상자[1]) if 상자 else None   # 벤더피아 입고 = 상자 수
    elif re.search(r'chair', 설, re.I):
        쪽 = [k for k in 고('의자') if ('커버' in 단품[k][1]) == bool(re.search('cover', 설, re.I))]
        적 = {c: int(n) if n else 0 for c, n in ((스색[a.lower()], n) for a, n in re.findall(r'(pink|gr[ea]y|blue)\s*(\d*)', 설, re.I))}
        나 = {k: n for c, n in 적.items() for k in 쪽 if c in 단품[k][1]} or {k: 발[k] for k in 쪽 if 발[k]}
        if len(적) == 1 and len(나) == 1 and 양: 나 = {k: 양 for k in 나}
        return (list(나), 나, 양, True) if 나 and 양 and sum(나.values()) == 양 and (있 or all(발[k] == n for k, n in 나.items())) else (쪽, {}, 양, False) if 쪽 and 양 else None
    elif re.search(r'desk\s*top', 설, re.I): 코 = 고('상판')
    elif re.search(r'desk\s*leg', 설, re.I): 코 = 고('다리')
    elif re.search(r'desk.*w/leg', 설, re.I | re.S):
        코 = 고('상판', '다리'); 수납 = 고('수납정리함'); 옆 = F['파일'] + F['차수'] + ' '.join(map(엔, v.values()))
        if len(코) != 2: return None
        특 = 디럭스수납.get((번(F['차수']) or [''])[0])
        if 특 in 단품 and 양: 코 = 코 + [특]
        elif re.search(r'(수납함|소품)\s*\(?\s*[oOㅇ○]|수납세트', 옆) or (양 and 수납 and 발[수납[0]] == 양 and not re.search(r'소품\s*\(?[xX]', 옆)): 코 = 코 + 수납
    else: return None
    return (코, {}, 양, bool(있 or (양 and all(발[k] == 양 for k in 코)))) if 코 else None


def 그로브다리(차, 코):
    """해피코 그로브 침대 → 다리 상자(3/3) — 26-17 ~ 19차만 따로 구매입고됨(프레임과 같은 수량, 12-29 견줌). 그 앞 차수는 1/3 · 2/3 뿐, 블랙 LK 는 다리 입고가 없음"""
    m = re.fullmatch(r'GR_(LK|DB|SS)([NB])1', 코[0]) if 코 and re.search(r'26-1[789]차', 차) else None
    return f"GR_{m[1].replace('DB', 'QK')}{m[2]}3" if m and m[1] + m[2] != 'LKB' else ''


플레인예외 = {('해피코 25-20차', '18_ru12W'): '상부장만'}   # 서류는 세트로 적혔지만 벤더피아 입고는 상부장 20개뿐(12-29 견줌) → 하부장을 안 더함


def 플레인짝(차, 값들):
    """해피코 플레인 책상 18_r[ud]NN색 → (단품 열쇠들, 부위 말) — 서류는 세트를 상부장 코드 하나로 적음. 「하부장만」·「상부장만」·-dn 이 적힌 줄만 한쪽(-up 은 사장님이 손으로 연결하심), 나머지는 상부장 + 하부장(차수별 입고 수량과 맞음)"""
    코 = next((m for x in 값들 for m in [re.fullmatch(r'18_r[ud](1[24][WC])(-dn)?', 코드열쇠(x))] if m), None)
    if not 코: return None
    글 = ' '.join(map(엔, 값들))
    부 = '하부장만' if 코[2] == '-dn' or re.search(r'하부장\s*만|desk only|only desk', 글, re.I) else '상부장만' if re.search(r'상부장\s*만', 글) else 플레인예외.get((차, 코[0]), '')
    return [f'18_r{x}{코[1]}' for x in ('ud' if not 부 else 'd' if 부 == '하부장만' else 'u')], '' if 코[2] else 부


플로우세트 = {('해피코 25-17차', f'flw{n}'): {f'flw{p}_{c}': 30 for p in (f'B{n}', f'F{n}', 'L') for c in 'BW'} for n in (10, 12, 14, 16)}
# CI 는 완제품 60개(색 안 적힘) — 같은 차수 발주서(PDF)가 상판·가로대·원통다리 × 블랙 30·화이트 30, 부품 단가 합 = CI 단가(12-29). `확` = 쪽에서 크기 견주기 안 함(1000 책상 = 1060 상판)


모리부위 = [(r'medium pocket guard ?& ?door.*right', 'moSS_RD6bg', 'moSS_RD7bg'), (r'small guard with handle.*right', 'moSS_RD6b', 'moSS_RD7b'), (r'medium pocket guard(?! ?&)', 'moK_pg', 'mo7K_pg'), (r'head ?& ?foot ?& ?small guard', 'moSS_6', 'm7SS_6'),
          (r'large guard', 'moK_g1', 'mo7K_g1'), (r'^k ?- ?head', 'moK_6', 'mo7K_6'), (r'^k ?- ?guard.*900', 'moK_9', ''), (r'^ss ?-? ?guard.*900', 'moSS_9', ''), (r'^ss bed base', 'moSS_f', ''), (r'^king bed base', 'moK_f', '')]


def 모리짝(v):
    """모리 침대 CI 줄 → 단품코드 또는 None. 색은 이름 없는 칸, 부위·높이는 설명 둘째 칸 — 발주서의 「구성별 이름 + 색 → 벤더코드」 와 같고 2~5차 구매발주 수량으로 확인(12-29 사장님 「발주서나 시아이에 단서 없냐」).
    CI 4차가 SS 바닥판·오트에 적은 moK_fb 는 K 바닥판 코드(잘못 적힘) → 이 표가 먼저. 730 = 735 = 750 은 같은 단품. 좌형·견본·좌우가 안 적힌 도어용은 안 정함."""
    명 = ' '.join(엔(v.get('DESCRIPTION OF GOODS: (2)')).lower().split()); 색글 = 엔(v.get('(이름 없는 칸)')).lower()
    색 = 'b' if 색글 == 'oat beige' else 'm' if 색글 == 'soft mustard' else ''
    if not 색 or 'sample' in (명 + str(v)).lower() or '샘플' in str(v): return None
    for 꼴, 낮, 높 in 모리부위:
        if re.search(꼴, 명):
            코 = 높 if re.search(r'73[05]|750', 명) else 낮
            return (코 if 'D' in 코 and 색 == 'b' else 코 + 색 if 'D' not in 코 else None) if 코 else None
    return None


# ── 이름표 (12-29 사장님 「모든 발주서와 시아이를 비교하고 … 벤더피아 구매발주/구매 입고등의 단서를 찾아서 다시한번 매칭해 주세요」)
# 서류에 적힌 이름·크기·색 → 단품. 2025-09~2026-12 벤더피아 입고 358건의 단품코드·수량과 차수마다 견줘 확인한 것만 둠
상자세트 = [tuple(f'1-HT{n}{x}{c}' for x in 'ABC') for c in 'wnb' for n in (10, 12, 14, 16)] + [tuple(f'1-HT6{x}wH' for x in 'ABC'), ('1-bt16', '1-bi16', '1-bs16')] \
    + [tuple(f'HP-ac{n}{x}' for x in 'sfd') for n in (12, 14)] + [(f'35_2{c}1', f'35_2{c}2') for c in 'wnb']   # 해피코 서류는 완제품을 상자 하나의 코드로 적음 — 입고 49건 모두 세 상자(책장은 두 상자)가 같은 수량
바코드 = dict(IN001='olgc400', IN002='olgc800', IN003='olgc1200', IN067='EF-co16', IN068='EF-co18', IN102='b_mtH3Y', IN104='b_mtL3Y', IN105='b_mtL4Y', IN106='b_mb1Y', IN107='b_mb2Y', IN108='b_mbO2Y', IN109='b_mbW2Y', IN110='b_mybD2Y', IN228='b_mybO3Y')   # HAIBAOTE 「N.O」 = 벤더피아 단품 바코드(12-29 사장님 「네」)
바코드둘 = dict(IN103=('b_mtH4Y', 'b_mtH4W'), IN111=('Pn-cbl12', 'Pn-whl12'), IN112=('Pn-cbl14', 'Pn-whl14'), IN113=('Pn-whh12', 'Pn-cbh12'), IN114=('Pn-whh14', 'Pn-cbh14'), IN121=('P3-w320', 'P3-cb320'), IN013=('O-cb1440', '13-d144N'), IN172=('98_lg06', '4-st600'))   # 바코드가 두 단품에 같이 있음 → 후보만


def 첫(t, 표): return next((코 for 꼴, 코 in 표 if re.search(꼴, t)), None)


def 모리이름(차, t):
    if re.search('sample|샘플|개발비|development', t): return None
    색 = 'm' if 'soft mustard' in t else 'b' if 'oat beige' in t else ''
    if '모리침대 1차' in 차:   # 발주서에 코드가 없는 첫 차수 — 입고 1614: 헤드 70 + 풋 70 + 소가드 25 = moSS_6b 165
        철 = re.search(r'꺽쇠\).*?: ?(\d+) ?개', t)
        if 철: return [f'mori_{철[1]}p']
        코 = 첫(t, [('대가드', ['moK_g1']), ('중가드', ['moK_pg']), (r'king 헤드\+풋', ['moK_6', 'moK_pg']), ('king 풋', ['moK_pg']), ('king 600 헤드', ['moK_6']), ('king 900 헤드', ['moK_9']), ('king 깔판', ['moK_f']),
                    (r'ss 헤드\+풋', ['moSS_6', 'moSS_6']), ('ss 900 헤드', ['moSS_9']), ('ss 깔판', ['moSS_f']), ('ss 600 헤드|ss 풋|소가드', ['moSS_6'])]) if 색 else None
        return 코 and [c + 색 for c in 코]
    철 = 첫(t, [(r'볼트 ?/|\[bolt\]', 'mori_a4'), (r'와셔 ?/|\[washer\]', 'mori_a3'), (r'꺽쇠|\[angle bracket\]', 'mori_a1'), (r'평철|\[flat bracket\]', 'mori_a2'), (r'세트스크류|\[set screw\]', 'mori_hwset')])
    if 철: return [철]
    if 'roy stool' in t and 'hardware' not in t: return ['royst_iv']   # 입고 2298 에 아이보리 50 뿐
    if 색 != 'b': return None
    문 = 첫(t, [('medium pocket guard ?& ?door', 'bg'), ('small guard with handle', 'b')])
    if 문: return [f"moSS_{'L' if re.search('left|좌형', t) else 'R'}D{7 if re.search('73[05]|750', t) else 6}{문}"]   # 10~14차 발주서는 좌형 두 코드가 서로 바뀌어 적힘 → 벤더피아 이름대로
    if re.search(r'- ?720', t): return 첫(t, [('small guard', ['m7SS_6b']), ('pocket guard', ['mo7K_pgb']), ('large guard', ['mo7K_g1b']), ('k- ?head', ['mo7K_6b'])])   # 720 → 730 으로 입고(2차 9개씩)
    return None


def 세라믹이름(t):
    if re.search(r'리벤|계란형|cabinet|pad|크림옐로우|컬러 ?미정', t): return None
    색 = 첫(t, [(r'화이트 ?\+ ?그레이|white ?\+ ?gr[ae]y', 'gw'), ('샌드그레이|sand gr[ae]y', 's'), ('베이지|beige', 'b'), ('웜그레이|gr[ae]y', 'g'), ('화이트|white', 'w'), ('마블|marble|대리석', 'm')]) or ''
    크 = re.search(r'(?<!\d)(1000|1200|1400|1600|1800|2000)(?!\d)', t); 크 = 크[1][:2] if 크 else ''
    if re.search(r'135\*135\*705', t): return ['ha_leg']
    if re.search(r'프레임|table leg', t):
        if '카르민' in t: return [f'Kar{크}_w'] if 크 else None
        if '로이드' in t: return [f'loydf_{크}'] if 크 else None
        if '테디' in t: return 첫(t, [('1100', ['Tedf_11S']), ('900', ['Tedf_9S'])])
        일 = 첫(t, [(r'1294\*486|1600 프레임 \(일체형', '16'), (r'1094\*486|1400 프레임 \(일체형', '14')]); return [f'stfms_{일}', 'stms_leg'] if 일 else None   # 34차 60·24 + 다리 84, 35차 16 + 16
    if '카르민' in t: return [f'Kar{크}t_{색}'] if 크 and 색 in ('g', 'w') else None
    if '로이드' in t: return [f"lo{크}th_{'w' if '무늬목' in t else 'c'}"] if 크 and re.search('무늬목|세라믹', t) else None
    if '테디' in t: return None
    if '타원형' in t: return [f'sttwg_{크}'] if 색 == 'g' and '12t mdf' in t else None
    if '1518*800' in t: return ['ard_R250'] if 색 == 'b' else None
    if 색 == 's': return [f'alce{크}sg'] if 크 in ('10', '12') else None
    if 색 == 'gw': return ['Cth20_gw'] if 크 == '20' else None
    if '라운드' in t: return [f'39tar{크}{색.upper()}'] if 색 in ('w', 'm') else None
    if re.search(r'r ?250', t): return [f'Cth{크}_{색}'] if 크 in ('16', '18') and 색 else None
    return [f'39tas{크}{색.upper()}'] if re.search(r'r ?100', t) and 크 in ('14', '16', '18') and 색 else None


def 사이공이름(거, 차, t, 서류):
    """사이공·쏜까오 — 제품군 + 부위 + 크기 + 색. 발주서는 프레임과 다리를 따로 적고 CI 는 프레임 한 줄 = 프레임 + 다리(2026년 입고 42건과 수량 견줌, 12-31).
    같은 제품이라도 쏜까오 것은 「(S)…」 단품, 사이공은 26-044 부터 몬드·세라믹 원형이 「N…」, 26-065 부터 원형 내추럴이 새 코드"""
    쏜, 번 = 거 == '쏜까오', 차[:6]
    if 'cushion' in t: return None
    if 번 == '26-088': return 첫(t, [('goat', ['SM_R0025']), (r'\(pw\)', ['SM_R0026']), (r'\(pvc\)', ['SM_R0027']), ('frame round', ['SM_R0024']), ('round', ['SM_R0023'])])
    색 = 첫(t, [('toffee|토피|\\btbr\\b', 'T'), ('black|블랙', 'B'), ('cream|크림', 'C'), ('plain ?woo+d|플레인', 'P'), (r'nat|내추럴|\bna\b', 'N')])
    크 = re.search(r'(?<!\d)(1[01245680]|20)00(?!\d)|rt-(1[02])0', t); 크 = 크 and (크[1] or 크[2])
    군들 = ((r'day ?bed|baby bed|원목 ?침대', '침대'), (r'book ?shelf|rooky shelf|회전 ?책장', '책장'), ('ondam|온담|낮은|sg-41|accessory', '온담'), ('kino|키노', '키노'), ('denev|데네브', '데네브'), (r'\bre(v|ve)\b|레브', '레브'),
            ('goat|고트', '고트'), ('mond|몬드', '몬드'), ('eden|이던', '이던'), ('noah|노아', '노아'), ('raon|라온', '라온'), ('round|원형', '원형'), ('albero|알베로', '알베로'))
    군 = 첫(t, 군들) or 첫(차.split('(', 1)[-1], 군들[1:2] + 군들[2:3] + 군들[9:])   # 25년 발주서 「식탁(1400)」 은 제품군이 차수 이름에만 있음
    if not 색 or not 군: return None
    if 군 == '침대':
        c = {'C': 'c', 'P': 'n'}.get(색)
        부 = 첫(t, [(r'\(풋\)|foot \(a/s\)', 'rooAS{}_f'), (r'\(헤드\)|head \(a/s\)', 'rooAS{}_h'), ('헤드/풋|head ?& ?foot', 'noSS{}_h'), ('깔판|base', 'noSS{}_b'), ('협세트|- side', 'noSS{}_st'), ('big door|안전가드 중', 'noSS{}_sm'),
                    ('small door|안전가드 소', 'noSS{}_ss'), ('stair|계단', 'noSS{}_s'), ('drawer|서랍', 'noSS{}_d')])
        return c and ([부.format(c)] if 부 else [f'noSS{c}_{x}' for x in ('h', 'b', 'st')] if 서류 == 'CI' else None)
    if 군 == '책장':
        단 = re.search(r'([34])(?:단| floors|-tier)', t); return [f"noo_{단[1]}{ {'C': 'ci', 'P': 'n'}[색]}"] if 단 and 색 in 'CP' else None
    if 군 == '온담':
        if 색 != 'P': return None
        부 = 첫(t, [('후크|가방걸이|bag hook|accessory 1', 'od_bag'), ('선반|accessory 2', 'od_rack'), ('트레이|매거진|accessory 3', 'od_mr'), ('체어|의자|chair', 'od_ch')])
        if 부: return [부]
        if re.search('bench|벤치', t): return [f'od_b{크}00'] if 크 in ('10', '12') else None
        return ['od_leg'] if '다리' in t else [f'od_t{크}00'] + ['od_leg'] if 크 in ('14', '16') else None
    의, 벤, 다 = bool(re.search('chair|의자|체어', t)), bool(re.search('bench|벤치', t)), bool(re.search(r'다리(?! ?:)|table leg', t)); 우 = bool(re.search(r'\bpw\b|우드', t)); 소 = 색.lower()
    if 쏜: 표 = {('레브', 'T', True): 'SRepw_tb'}
    else: 표 = {('레브', 'N', False): 'Repvc_na', ('레브', 'N', True): 'Revc_na', ('레브', 'T', False): 'Repvc_tb', ('레브', 'T', True): 'Repw_tb', ('레브', 'B', False): 'Repvc_bl'}
    if 군 == '레브': return [표[군, 색, 우]] if (군, 색, 우) in 표 and (우 or 색 == 'B' or 'pvc' in t) else None
    if 색 not in 'NTBP': return None
    if 군 == '고트': return ['Sgoat_' + 색 if 쏜 else 'goat_' + 소] if 색 in 'NT' else None
    if 쏜 and 군 != '원형': return None
    if 군 == '몬드': return [('NMond_N' if 색 == 'N' and 번 >= '26-044' else f'Mond_{색}')] if 색 in 'NT' else None
    if 군 == '이던' or 군 == '노아' and 의: return [f'edc{색}'] if 색 in 'NT' else None
    if 군 == '라온' and 의: return [f'raon_{소}']
    if 군 == '키노' and 의: return [f'kino_ch{소}']
    if 군 == '알베로' and 의: return [f"alc{색}_{'pw' if 우 else 'pvc'}"] if 우 or 'pvc' in t else None
    나 = {'N': 'na', 'T': 'tb'}.get(색, '-')
    if 벤: return {'라온': [f'raob{크}_{소}'], '키노': [f'ki_{크}bc{소}'], '데네브': [f'DEb{크}_{나}'], '알베로': [f'alb{색}_{크}']}.get(군) if 크 else None
    if 군 == '원형':
        세 = 색 == 'B' or bool(re.search('세라믹|ceramic|table frame', t)); 새 = 'N' if 세 and 색 == 'N' and (쏜 or 번 >= '26-044') else ''
        if 세: 판, 발 = f'{"Sace" if 쏜 else 새 + "alce"}{크}{소}', f'{("SNac" if 새 else "Saoc") if 쏜 else "Nalc" if 새 else "aloc"}_lg{"b" if 쏜 and 색 == "B" else 색}'
        elif 색 == 'N' and (쏜 or 번 >= '26-065'): 판, 발 = f'{"Sa" if 쏜 else "al"}{크}_ON', f'{"Sa" if 쏜 else "al"}_legON'
        else: 판, 발 = f'{"Sa" if 쏜 else "al"}C{크}_{색}', f'{"SaOT" if 쏜 else "alO" + 색}_leg'
    else: 판, 발 = {'라온': (f'raon{크}_{소}', f'ratlg_{나}'), '노아': (f'not{색}_{크}', f'not{색}_leg'), '키노': (f'kino_{크}{소}', f'kino_lg{소}'), '데네브': (f'Det{크}_{나}', f'Detlg_{나}'), '알베로': (f'alt{색}_{크}', f'alt{색}_leg')}[군]
    if 다: return None if 군 == '원형' and 서류 == 'PO' and '식탁다리' in t and 번 != '26-076' else [발]   # 원형 발주서의 「식탁다리」 한 줄 = 여러 색을 더한 수량
    return [판] + [발] * (서류 == 'CI' or 군 == '키노') if 크 else None


def 통다이름(차, t):
    """Tongda 토리 바구니 — 크기(BL·L·M·S·Mini) + 색. 26-003 CI 는 색이 없음(발주서에서 수량 있는 색이 하나뿐 · 2026-02-19 입고와 같음)"""
    if '북엔드' in t: return ['pbe_iv']
    if re.search('밴드|^band', t): return None if '옐로우' in t else ['mori_Dl']   # 26-160 발주서 밑의 옛 바구니 색 줄
    if re.search('oz plastic chair|플라스틱 의자', t): return ['ozu_C_IV'] if re.search('ivory|아이보리', t) else None
    if t.startswith('chair') and 차.startswith('25-145'): return ['ozu_C_IV']   # 같은 차수 발주서의 의자가 오즈 아이보리 하나(2025-12-16 입고)
    if re.search('^pencil holder(?! parts)|회전 ?연필꽂이', t): return ['pod_W']
    if not re.search('바구니|basket', t): return None
    크 = 첫(t, [('mini', 'Mi'), (r'\b(bl|xl)\b|400x280', '4'), (r'350x240x270|\bl\b|basket-l', '32'), (r'350x240x180|\bm\b|basket-m', '31'), (r'180\*130|\bs\b|basket-s', 'S')])
    색 = 첫(t, [('米|베이지', 'B'), ('黄|옐로우', 'Y'), ('绿|그린', 'G'), ('褐|브라운', 'A'), ('桔|오렌지', 'O'), ('玫|마젠타', 'M')]) or ({'31': 'A'}.get(크, 'B') if 크 and 차.startswith('26-003') else '')
    if 색 == 'A' and 크 in ('S', 'Mi'): 색 = 'R'
    return [f'bo_to{크}{색}'] if 크 and 색 else None


def 낱개이름(거, t):
    """다리·손잡이·매트 — 낱개 단품이 하나뿐인 것만. 마틴 다리·뮤트 손잡이는 벤더피아에 4개·5개 묶음만 있어 안 정함"""
    if 거 == 'Weihong': return None if '마틴' in t else 첫(t, [('리안 다리.*골드', ['L1-bag16']), ('리안 다리.*실버', ['L1-bas16']), ('zinc handle', ['N97-lu1p'])])
    if 거 == 'SUNBO': return ['mori_Dh'] if 'wooden ball' in t else None
    return ['toto_mat'] if t.startswith('mat') else None


def 의자이름(거, 차, t, 서류):
    """나스 비빅 「26년(수입)」 의 의자·소파·파티션 업체(12-31) — 공장 품번 + 색. 품번 뜻은 발주서 한글 이름, 상판·다리처럼 나뉜 단품은 2026년 입고로 확인"""
    if 거 not in ('SASUN', 'XDC') and re.search(r'spare|sample|only frame|a/s parts|cushion|table top r\d|\bcover\b|hardware|carton|swatch|mold|connector', t): return None
    if 거 == 'KnJ':
        품 = re.search(r'\b(?:kjct?|pp)(\d{3,4})(-1)?', t)
        if not 품: return None
        n, 하 = 품[1], bool(품[2]); 색 = 첫(t, [('walnut|월넛', 'w'), ('mostaza|mustard', 'my'), ('yellow|옐로우', 'ye'), ('gr[ae]y|그레이', 'gr'), ('black|블랙', 'bl'), ('natural|wood color|내추럴|네추럴', 'n'), ('ivory|아이보리|beige', 'iv')])
        if n == '205': return 첫(t, [('k-2tp', ['94_stayC']), ('a-?4tp', ['94_stayB'])])
        if n == '4398':   # 발주서는 -1 이 화이트 다리인데 CI 는 09-A 만 거꾸로(발주 120·50 = 입고 화이트 120·실버 50)
            return ['Bia_C_IV' if ('chrome_' in t if 서류 == 'PO' else 하 and '-09' in 차) else 'Bia_W_IV']
        if n == '4455': return {'iv': ['kech_gr' if 'ch20906c004' in t else 'kech_iv'], 'gr': ['kech_gr'], 'ye': ['kech_ye']}.get(색)   # 제조번호 …C004 는 26-040 발주서에서 그레이(입고도 그레이), CI 글만 아이보리
        if n == '5248': return [f"bruno_{'w' if 하 or 색 == 'w' else 'n'}"]
        if n == '5249': return [f"brunoA_{'w' if 하 or 색 == 'w' else 'n'}"]
        if n == '4457': return {'w': ['elC_WN'], 'bl': ['elC_BL'], 'n': ['elC_NA']}.get(색)
        if n == '6816': return ['moch_my'] if 색 == 'my' else ['moch_cb'] if 색 == 'iv' else None
        return None if 하 else {'659': ['94_stchC'] if 'k-2tp' in t else None, '503': ['94velNWB'] if '72575' in t else None, '4456': ['kebe_iv'], '6945': ['cuch_cb'], '100': ['ozu_C_IV'],
                               '5233': ['arc_8h', 'ar_8leg'], '5234': ['arcq_8h', 'arq_8leg'], '5235': ['arcq_11h', 'ar_11leg']}.get(n)
    if 거 == 'TSL':
        if 'black backrest' in t: return None
        return 첫(t, [('sc53.*(023|ivory)', ['94_moIV']), ('sc53.*044', ['94_moY']), ('sc53.*037', ['94_moDG']), ('sc53.*035', ['94_moNA']), ('sc58-1.*ivory', ['lua_iv']), ('sc58.*ivory', ['luc_iv']), ('sc58.*0583.*루카', ['luc_lg']), ('sc81.*walnut', None), ('sc81', ['neo_gb'])])
    if 거 == 'SHENGGE':
        색 = 첫(t, [('cream', 'c'), ('camel', 'm')]); 의 = 첫(t, [('snug', 'snug'), ('karren', 'kar')])
        if 의: return [f'{의}ch_{색}', f'{의}st_{색}'] if 색 else None   # 의자 한 줄 = 의자 + 발받침(footrest 줄이 밑에)
        return 첫(t, [(r'connie.*\br1\b', ['con_6SC', 'con_6leg', 'coni_600']), (r'connie.*\br2\b', ['con_8SC', 'con_8leg', 'coni_800'])])
    if 거 == 'SASUN': return 첫(t, [('900247', ['benu_c']), ('xm2303-c', ['rodinn_c']), ('swivel armchair.*(navy|blue)', ['roa_dn']), ('swivel armchair', ['roa_c'])])
    if 거 == 'LEADING': 색 = 첫(t, [('onyx|black|黑色', 'ob'), ('minimal|brown|浅棕', 'mb'), ('amber|graphite|石墨', 'as')]); return [f'tovL_{색}', f'tovR_{색}'] if 색 and 'smart sofa' in t else None
    if 거 == 'MAXF':
        크, 색 = 첫(t, [('240 ?x ?200', '20'), ('240 ?x ?180', '18'), ('200 ?x ?150', '15')]), 첫(t, [('wooden', 'n'), ('black', 'b'), ('white', 'i'), ('taupe', 't')]); return [f'mare{크}{색}'] if 크 and 색 else None
    if 거 == 'XDC': return 첫(t, [('seat: ?black|black version', ['core_bl']), ('seat: ?beige', ['core_be']), (r'\bblack\b', ['core_bl']), (r'\bwhite\b', ['core_be'])])   # CI 의 white = 발주서 흰 틀 + 베이지 좌판
    if 거 == 'Junan':   # CI 의 5P·4P·3P = 발주서의 6인·4인·3인(26-112 · 입고 19·5·2세트)
        if 'right armrest' in t: return ['Am6_ri']
        벌 = 첫(t, [(r'\b5p\b', ('6', 'le ri mi co ba leg')), (r'\b4p\b', ('4', 'le ri mi ba leg')), (r'\b3p\b', ('3', 'le ri ba leg'))]); return [f'Am{벌[0]}_{x}' for x in 벌[1].split()] if 벌 else None
    if 거 == 'U-LIKE': return 첫(t, [('w-09', ['ric_hbr', 'ri_legbr']), ('w-07', ['ric_hbk', 'ri_legbk']), ('mc-01', ['riP_hw', 'riP_legw'])])   # 2026-02-04 입고 56·30·56
    if 거 == '천진세라믹':   # CI 는 상판 + 프레임 한 줄, 발주서는 따로(26-025 · 입고 2026-05-13 과 수량 모두 같음)
        크 = 첫(t, [(r'circular ?900|\b900', '9'), (r'circular ?1200|\b1200', '12'), (r'\b1400', '14'), (r'\b1600', '16')]); 틀, 스 = '프레임' in t, bool(re.search('square|스퀘어', t))
        if not 크: return None
        if 스: return [f'cts{크}_bA']
        판, 발 = 'ctc9_whA' if 크 == '9' else f'cth{크}_wA', 'cf9wAM' if 크 == '9' else f'cf{크}wA'
        return [발] if 틀 else [판] if '상판' in t else [판, 발]
    return ['momo_bag'] if 'momo' in t else None


def 이름짝(거, 차, 글, 서류=''):
    """서류 글 → 단품코드들(같은 코드가 둘 = 1줄에 2개) 또는 None"""
    t = ' '.join(unicodedata.normalize('NFKC', 엔(글)).lower().split())
    if 거 in ('사이공', '쏜까오'): return 사이공이름(거, 차, t, 서류)
    if 거 == 'Tongda': return 통다이름(차, t)
    if 거 == '제헤우드':   # 25년 CI 의 옛 코드 — 3단 오픈과 더블 오픈이 같은 코드(W03)라 이름으로. 2025-12-19 · 2026-01-12 · 2026-02-11 입고와 품목·수량 같음
        색 = 첫(t, [('w03c', 'C'), ('w03b', 'B')])
        if 색 and re.search('op(en|ne) 3s', t): return [f"myB_{'DO' if re.search('d-op(en|ne)', t) else 'O'}3{색}"]
        return 첫(t, [('kids book cart', ['toto_bc']), ('kids toy cart', ['toto_tc']), ('bookshelf 3s.c type.*black|gro3c.b', ['groC_B']), ('bookshelf 3s.c type.*white|gro3c.w', ['groC_W'])])
    if 거 in ('KnJ', 'TSL', 'SHENGGE', 'SASUN', 'LEADING', 'MAXF', 'XDC', 'Junan', 'U-LIKE', 'FY', '천진세라믹'): return 의자이름(거, 차, t, 서류)
    if 거 in ('Weihong', 'SUNBO', 'Green Bell'): return 낱개이름(거, t)
    if 거 == '청아(Hong-S)': return 모리이름(차, t)
    if 거 == 'Sung-E': return 세라믹이름(t)
    if 거 == 'CASO': return 첫(t, [(r'(sliver|silver) cover', ['Caso-AS']), (r'\bode\b', ['ods_l2', 'ods_r2']), (r'sofa ?\(r(ight)?\)', ['eira_r']), ('chair', ['eira_arm']), ('ottoman|stool', ['eira_stl']), ('sofa', ['eira_l', 'eira_r'])])
    if 거 == 'ERGOTEK' and 'g01-22r' in t: return ['h436694']
    if 'sample' in t or '샘플' in t: return None
    if 거 == 'DP':
        폭 = re.search(r'\b(?:w)?(1100|1600)\b', t); 두 = re.search(r'mgm(12|16)', t)
        return {('16', '1600'): ['cool16K'], ('16', '1100'): ['coolly16'], ('12', '1100'): ['coolly12']}.get((두[1], 폭[1])) if 두 and 폭 and 'cover' not in t else None
    if 거 == 'ERGOTEK':
        의 = 첫(t, [('beige', 'pea'), ('gr[ae]y', 'gre'), ('purple', 'lav')])
        if 'chair cover' in t: return [f'wi_c{의}'] if 의 else None
        if 'm111' in t and 'replacement' in t: return ['ERGO-AS2']
        if 'split backrest' in t: return [{'pea': 'wi_pea', 'gre': 'wi_grey', 'lav': 'wi_lav'}[의]] if 의 else None
        책 = 첫(t, [('beige', 'C'), ('white', 'W')]); return [f'ki-de{책}', f'ki-leg{책}'] if 책 and 'table, without bookshelf' in t else None
    if 거 == '청아(RH)':
        if re.search('cover|커버|bed', t): return None
        자 = 첫(t, [('stool|스툴', 'st'), (r'\b1p\b|1인', '1s'), ('left|좌형', 'le'), ('right|우형', 'ri'), ('gois|middle|암리스', 'al')]); N = 'N' if 자 != '1s' and re.search(r'플로라 26-([2-9]|\d\d)차', 차) else ''   # 4인은 26-2차부터 구매발주·입고가 모두 N플로라
        return [f'{N}Flo{"" if N else "ra"}_{자}'] if 자 else None
    if 거 == '청아(S-Hong)': return 첫(t, [('코너|corner', ['cal_CRL']), ('우형|right', ['calie_R']), ('좌형|left', ['calie_L']), ('암리스|gois', ['calie_A'])])
    if 거 == 'YIJIAYI':
        서 = re.search(r'([46])00 bookshelf with rolling drawer (white|black) ?/ ?(white|silver) edge', t)
        if 서: return [f"md_{서[1]}00{'b' if 서[2] == 'black' else 'aw' if 서[3] == 'white' else 'w'}"]
        색 = 'W' if 'white' in t else 'B' if 'black' in t else ''
        if '책장 측면프레임' in t or 'book shelf side frame' in t: return 첫(t, [('stainless|스테인리스', ['mdb_s']), ('white|화이트', ['mdb_aw'])])
        if 'mute shelf 1000 3-tier parts' in t: return ['mute1000']
        if 'stainless steel tube 340' in t: return ['tespst']   # 8차 400 + 9차 1600 = 입고 2000
        return 색 and 첫(t, [('800mm universal pegboard', [f'md_de2{색}']), ('drawer system hanger 800 connector type', [f'md_drp{색}', f'md_drr{색}']), ('400 side table', [f'md_st4{색}']), ('800 common desk top', [f'md_de1{색}']), ('living room shelf 1600 open', [f'modn_16{색}'])]) or None
    if 거 == 'HAPPYCO':
        if 차 == '해피코 26-21차' and '단책장 용 선반' in t: return ['35_2w1']   # 그 차수 발주서 비고 「선반* 추가 10개 요청」(35-2w1 줄)
        판 = re.search(r'35[-_]2([wnb])[12]\b', t)
        if 판 and re.search(r'shelf panel|\(선반\)', t): return [f'35_2{판[1]}1']   # 「(선반) 재고 맞춤용」 은 35-2w2 로 적혔어도 선반(입고 2026-09-14 = 세트 50 + 선반 10)
        상판 = re.search(r'\bob(1[24]60)([wc])\b', t)
        if 상판: return [f"{'OK-w' if 상판[2] == 'w' else 'o-cb'}{상판[1]}"]   # 서류 OB1260W/C · OB1460W/C = 입고는 OK-w · O-cb 로 50개씩(25-20 · 26-2차)
        필 = re.search(r'edge banding.*?(0\.45|\b1) ?\* ?(\d+) ?t', t)
        if 필 and re.search(r'26-(3\d|[4-9]\d)차', 차): return [f"tr_{필[1]}*{필[2]}_{첫(t, [('자작', 'bi'), ('화이트오크', 'wo'), ('발리오크', 'bo'), ('블랙', 'bk'), ('아이보리', 'iv'), ('베이지', 'be'), ('화이트', 'wt')])}"]   # 그 앞 차수 엣지필름은 사장님이 손으로 다 이으심 — 도구가 이으면 묶음 열쇠가 바뀌어 손 연결이 끊김
        return None if '플레이트' in t else 첫(t, [('오즈 테이블 다리', ['ozu_leg']), ('토토리 테이블 다리', ['toto_leg'])])
    return None


def 합친줄(파일들, 줄들, 정, 결, 단품):
    """Sung-E 인보이스 줄(「1800*800*11 · BEIGE」)은 R100·R250·라운드를 한 줄로 더해 적음 → 같은 차수 팩킹리스트의 같은 크기·색 줄 합과 같으면 그 단품들로 나눔"""
    def 크색(t): t = ' '.join(unicodedata.normalize('NFKC', t).lower().split()); 크 = re.search(r'\b(1[468])00\*800\*11\b', t); return (크[1], 첫(t, [('베이지|beige', 'b'), ('gr[ae]y|그레이', 'g'), ('화이트|white', 'w')])) if 크 else None
    모 = collections.defaultdict(lambda: collections.defaultdict(list)); 맨, 쓴 = [], set()
    for i, x in enumerate(정):
        if not 결[i] or x[0]['서류'] != 'CI' or not x[2]: continue
        키 = 크색(x[3] + x[4]); 코 = 이름짝('Sung-E', '', x[3] + x[4])
        if 키 and 코 and 코[0] in 단품: 모[x[0]['차수'], 키][줄들[i]['f']].append((단품[코[0]][0], x[2]))
        elif 키 and not re.search(r'r ?\d|상판|\bas\b|pad', x[3], re.I): 맨.append((i, 키))
    for i, 키 in 맨:
        나 = None
        for f, 짝 in 모[정[i][0]['차수'], 키].items():
            합 = collections.Counter()
            for c, n in 짝: 합[c] += n
            한 = next((k for k, (c, n) in enumerate(짝) if n == 정[i][2] and (줄들[i]['f'], f, 키, k) not in 쓴), None)   # 같은 수량이 둘이면 적힌 차례대로
            if sum(합.values()) == 정[i][2]: 나 = dict(합)
            elif len(합) == 1: 나 = {짝[0][0]: 정[i][2]}
            elif 한 is not None: 쓴.add((줄들[i]['f'], f, 키, 한)); 나 = {짝[한][0]: 정[i][2]}
            if 나: break
        if 나: 결[i] = {'상': '맞음', '코드': sorted(나), '후보': [], '까닭': '발주서의 제품명과 같음 · 같은 차수 팩킹리스트의 같은 크기·색', '확': 1, **({'나눔': 나} if len(나) > 1 else {})}


def 잇기(파일들, 줄들, 단품, 발주들, 자료끝='', 거='', 스티커=None):
    """줄들 [{f, 값}] → [None | {상, 코드, 까닭, 후보}] (같은 차례). 단품 = {코드열쇠: (코드, 이름)} · 발주들 = {발주명: [(코드열쇠, 수량)]}"""
    결 = [None] * len(줄들); 이름들 = collections.defaultdict(list)
    for k, (c, n) in 단품.items(): 이름들[뼈(n)].append(k)
    뼈코드 = collections.defaultdict(list)
    for k in 단품: 뼈코드[뼈(k)].append(k)
    단낱 = {}; 산 = {c for 줄 in 발주들.values() for c, _ in 줄 if c in 단품}
    def 낱(k): return 단낱.setdefault(k, 낱말(단품[k][1]))
    잦 = collections.Counter(w for k in 산 for w in 낱(k))
    차발 = {차: 발주고름(차, 발주들) for 차 in {x['차수'] for x in 파일들}}
    설명 = collections.defaultdict(dict)   # 차수 → {설명말: [코드]}
    def 매(k): return [단품[c][0] for c in k]

    앞f, 이은, 묶 = None, {}, None
    줄이름 = lambda v: (엔(v.get('Dedcription of goods')), 엔(v.get('SIZE'))); 번쌍 = collections.Counter((r['f'], 줄이름(r['값'])) for r in 줄들)
    정, 이은칸, 부들, 모들, 표들, 같음 = [], [], [], [], [], set()
    for i, r in enumerate(줄들):
        F = 파일들[r['f']]; v = r['값']; 열 = F['열']
        if r['f'] != 앞f: 앞f, 이은, 묶 = r['f'], {}, None
        수칸 = 칸(열, r"qty|quantity|수량|数量|q'ty", r'carton|ctn|box|price|cbm|kg|weight|packages|8월판매분')   # KnJ 08 발주서 「8월판매분」 = 지난 판매 수량
        색표 = not 수칸; 수칸 = 수칸 or [h for h in 열 if re.fullmatch(r'\s*total\s*', h, re.I)]   # 색마다 칸을 나눈 표(해보트) = 「Total」 이 수량. 금액 합계 칸은 `가림` 이라 값에 없음
        글칸 = 칸(열, r'name|desc|model|colou?r|色|컬러|size|사이즈|尺寸|type|구성|item|goods|marks|dimension|품명|code|벤더코드|c/t|옵션|zh#', r'price|box size|packing|remark|carton|/ctn|hs code|HS number|item number|^\d+[.)] ?(marks|origin)')
        양 = next((수(v[h]) for h in 수칸 if 수(v.get(h)) is not None), None)
        홑 = [] if any(v.get(h) for h in 글칸) or not 양 else [h for h in 열 if re.search('[A-Za-z]{3}|[가-힣]{2}', v.get(h) or '') and not re.search(r'remark|비고|备|cbm|unit', h, re.I)]
        if len(홑) != 1: 홑 = []
        글칸 = 글칸 + 홑   # 이름이 딴 칸(그림·포장·재질)에만 적힌 줄 — 그 줄에 적힌 글만 씀(모리 세트스크류 · Junan 코너커버 · CASO 「SOFA SAMPES」)
        새줄 = bool(홑) or '#N/A' in v.values()
        if 거 == '사이공' and 양 is None and F['서류'] == 'PO' and re.search('원목침대 SS .(깔판|협세트)', str(v)) and any(h in r.get('합', ()) for h in 수칸): 양 = 앞양   # 헤드/풋·깔판·협세트 세 줄이 수량 한 칸
        앞양 = 양
        글 = ' '.join(엔(v[h]) for h in 글칸 if v.get(h))
        # 세로로 합친 칸은 맨 윗줄에만 있음 → 아래로 이음(「표 PDF」 는 정말 합친 칸 `합` 만). 선 없는 「PDF n쪽」 은 가운데 줄에 글이 와서 안 이음.
        덧 = ''; 덧칸 = {}
        if not str(F.get('시트', '')).startswith('PDF') and not 새줄:
            for h in 칸(글칸, '.', r'code'):
                if 거 == 'HAPPYCO' and not v.get(h) and h not in r.get('합', ()): continue   # 숨긴 「알렉스 카페탑」 줄의 크기·색 글이 아래 그로브 침대 이름에 붙던 것(1-1)
                if '코드' in h and not v.get(h) and h not in r.get('합', ()): continue   # 빈 코드 칸 = 코드 없음(윗줄 코드를 물려받으면 딴 제품이 그 코드로 묶임) — 정말 합친 칸만 이음
                if v.get(h): 이은[h] = 엔(v[h])
                elif 이은.get(h) and (양 is not None and F.get('시트') != '표 PDF' and not 색표 or h in r.get('합', ()) and (양 is not None or 거 == 'Sung-E')): 덧 += ' ' + 이은[h]; 덧칸[h] = 이은[h]
        if 거 == 'HAIBAOTE' and v.get('N.O') and 번쌍[r['f'], 줄이름(v)] > 1: 글칸 = [*글칸, 'N.O']   # 이름·크기가 같은 두 제품 = 품번으로 가름(IN063 ↔ IN067)
        if 거 == 'LEADING': 글칸 = [*글칸, *칸(열, 'material')]; 글 = ' '.join(엔(v[h]) for h in 글칸 if v.get(h))   # 토브소파 색은 재질 칸에만 있음
        모 = 모리짝(v) if 거 == '청아(Hong-S)' and F['서류'] == 'CI' else None
        if 거 == '청아(Hong-S)' and F['서류'] == 'CI' and 엔(v.get('(이름 없는 칸)')).lower() in ('oat beige', 'soft mustard'): 글칸 = [*글칸, '(이름 없는 칸)']
        코 = []
        for h in 글칸 + [h for h in 열 if h.startswith('(이름 없는 칸)')]:   # 모리 CI 는 표 오른쪽 이름 없는 칸에 단품코드를 적어 둠
            if 코 and 거 == '청아(Hong-S)' and h.startswith('(이름 없는 칸)'): break   # 벤더코드 칸이 있으면 그것만 — 11차 발주서는 이름 없는 칸의 코드가 줄이 밀려 있음(12-29)
            for t in re.split(r'[\s()/,]+', 엔(v.get(h))):
                k = 코드열쇠(t)
                if k in 단품 and k not in 코 and (re.search(r'code|벤더코드|^item no$', h.strip(), re.I) or re.search(r'[A-Za-z].*[_\-]|[_\-].*[A-Za-z]', k)): 코.append(k)
        if len(코) > 1:   # 한 칸에 코드 둘(위아래 줄 것이 같이 적힘) — 이름이 똑같은 것 하나면 그것
            같 = [k for k in 코 if any(뼈(v.get(h)) == 뼈(단품[k][1]) for h in 글칸)]
            if len(같) == 1: 코 = 같
        for h in [] if 코 else 칸(열, r'code|벤더코드|^item no$'):
            for t in 엔(v.get(h)).split():
                if not 코: 코 = 꼴풀기(코드열쇠(t), 글, 단품, 뼈코드)
        if 모 in 단품: 코 = [모]
        모들.append(모 in 단품)
        플 = 플레인짝(F['차수'], v.values()) if 거 == 'HAPPYCO' else None
        부들.append(플[1] if 플 and all(k in 단품 for k in 플[0]) else '')
        if 플 and all(k in 단품 for k in 플[0]): 코 = 플[0]
        상세 = next((g for g in 상자세트 if 코 == [k for k in g if k in 코]), ()) if 거 == 'HAPPYCO' and 코 else ()
        if 상세 and all(k in 단품 for k in 상세): 코 = list(상세)
        다 = 그로브다리(F['차수'], 코) if 거 == 'HAPPYCO' else ''
        if 다 in 단품: 코 = [*코, 다]
        이름 = None if 홑 and re.search('samp', str(v), re.I) else 이름짝(거, '25-121 (데네브 6차)' if F.get('시트') == '20GP' else F['차수'], ' '.join([글, 덧, *(엔(v[k]) for k in v if 거 == '청아(Hong-S)' and k.startswith('(이름 없는 칸'))]), F['서류'])
        번 = re.sub(r'^[lI1]N', 'IN', 엔(v.get('N.O'))) if 거 == 'HAIBAOTE' else ''
        if 바코드.get(번) in 단품 and 'leg' not in 글.lower(): 이름 = [바코드[번]]
        같음.add(i) if 코 and 이름 and set(이름) == set(코) else 0
        표들.append([] if not 이름 or set(이름) == set(코) or not all(k in 단품 for k in 이름) else 이름)
        적 = '' if 코 else next((t for h in 칸(글칸, r'code') for t in 엔(v.get(h)).split() if re.fullmatch(r'[A-Za-z]\w*[_▁\-]\w+', t)), '')
        정.append((F, v, 양, 글, 덧, 코, 글칸, 적)); 이은칸.append(덧칸)
        if 코 and F['서류'] == 'PO':   # 같은 묶음(설명 칸이 빈 아랫줄 = 프레임/선반) 코드를 설명에 모음
            설칸 = 칸(열, r'description of goods|product name$|item name\(en\)|item no\. \(en\)')
            설 = next((엔(v[h]) for h in 설칸 if v.get(h)), '')
            if 설: 묶 = 설명말(설); 설명[F['차수']][묶] = []
            if 묶 is not None: 설명[F['차수']][묶] += [k for k in 코 if k not in 설명[F['차수']][묶]]

    def 세트(산것, k):   # 상자 1/3·2/3·3/3 — 같은 차수 구매발주에 같은 수량으로 같이 있는 것
        m = re.fullmatch(r'(.+)([1-9])', k)
        if not m or not re.search(r'\d/\d|\(\d\)$', 단품[k][1]): return [k]
        형 = [m[1] + str(n) for n in range(1, 10)]
        return [x for x in 형 if x in 단품 and 산것.get(x) == 산것.get(k) and re.search(r'\d/\d|\(\d\)$', 단품[x][1])] if 산것.get(k) else [k]

    def 설명찾기(차, 글):   # CI 설명 → 같은 차수 발주서 설명의 코드들
        말, 설 = 설명말(글), 설명[차]
        if len(말) < 3: return None
        if 말 in 설: return 설[말]
        품 = [k for m, k in 설.items() if set(말) <= set(m)]   # CI 에서 몇 낱말 빠진 꼴(「WHITE」 ↔ 「White / Silver Edge」) — 품는 것이 하나일 때만
        return 품[0] if len(품) == 1 else None

    설코 = [설명찾기(F['차수'], 글) if F['서류'] == 'CI' and not 코 else None for F, v, 양, 글, 덧, 코, 글칸, 적 in 정]
    실은 = collections.defaultdict(collections.Counter)   # 파일 → 코드별 CI 수량 합(프레임 하나를 여러 줄이 나눠 씀)
    for r, x, ks in zip(줄들, 정, 설코):
        for k in ks or []: 실은[r['f']][k] += x[2] or 0

    # 해피코 = 발주서 「ITEM NAME」 ↔ CI 「Description of goods」(영어 줄 + 한글 줄) — 사장님 12-25 「발주서에 아이템네임 이랑 씨아이 Description of goods 랑 연결하면 씨아이에서도 확정할 수 있잖아」
    제품줄 = lambda v, 글칸: [뼈(t) for h in 글칸 if not re.search(r'code|size|^colou?r|item no$', h, re.I) for t in 엔(v.get(h)).split('\n') if re.search('[가-힣]', t) and len(뼈(t)) > 5]
    발이 = collections.defaultdict(set)
    if 거 == 'HAPPYCO':
        for F, v, 양, 글, 덧, 코, 글칸, 적 in 정:
            if F['서류'] == 'PO' and 코:
                for t in 제품줄(v, 글칸): 발이[t].add(tuple(k for k in 코 if k != 그로브다리(F['차수'], 코)))

    for i, (F, v, 양, 글, 덧, 코, 글칸, 적) in enumerate(정):
        차 = F['차수']; 산것, 발이름 = 차발[차]; 발글 = '벤더피아 구매발주 「' + ' · '.join(발이름) + '」'
        if 합계줄.search(글) or 거 == 'Sung-E' and F['서류'] == 'CI' and [t for t in v.values() if not re.fullmatch(r'\d+|pcs', t, re.I)] == ['AS']: continue   # Sung-E 합계 밑의 「AS」 = 위 제품 줄에 이미 든 수량을 빼 적은 것
        if 표들[i] and (양 or len(v) + len(줄들[i].get('가림', ())) > 2):
            셈 = collections.Counter(표들[i])
            결[i] = {'상': '맞음', '코드': 매(셈), '후보': [], '까닭': '발주서의 제품명과 같음 · 벤더피아 단품명·입고와 견줌', '확': 1, **({'나눔': {단품[k][0]: n * 양 for k, n in 셈.items()}} if 양 and max(셈.values()) > 1 else {})}
            continue
        if 코:
            둘 = [x for k in 코 for x in 세트(산것, k)]
            결[i] = {'상': '맞음', '코드': 매(코), '후보': ['+'.join(매(둘))] if len(코) == 1 and len(둘) > 1 else [],
                    '까닭': ('발주서의 제품명과 같음 · 색까지' if 모들[i] else '서류에 적힌 단품코드') + (f' · {발글}에도 있음' if all(산것.get(k) for k in 코) else '')
                    + (' · 같은 세트의 다른 상자도 구매발주에 같은 수량' if len(코) == 1 and len(둘) > 1 else '')}
            if 부들[i]: 결[i]['부'] = 부들[i]
            continue
        스 = 스티커짝(F, v, 글 + 덧, 양, 스티커, 단품, 발주들) if 스티커 else None
        if 스:
            코들, 나눔, 양, 확 = 스; 정[i] = (*정[i][:2], 양, *정[i][3:])
            결[i] = {'상': '맞음' if 확 else '확인', '코드': 매(코들) if 확 else [], '후보': [] if 확 else 매(코들), '까닭': ('' if 확 else '그 차수 스티커·수량으로는 못 가름 · ') + 'QR 스티커의 단품명과 같음'
                    + ('' if 스티커.get(차) else '(이 차수는 스티커 파일이 없어 다른 차수 스티커 + 구매발주 수량)'), **({'나눔': {단품[k][0]: n for k, n in 나눔.items()}} if len(나눔) > 1 else {})}
            continue
        플 = next((플로우세트[차, t] for h in 칸(F['열'], '^item no$') for t in [엔(v.get(h))] if (차, t) in 플로우세트), None) if F['서류'] == 'CI' else None
        if 플 and 양 == 60 and all(k in 단품 for k in 플):
            결[i] = {'상': '맞음', '코드': 매(플), '후보': [], '까닭': '발주서의 제품명과 같음 · 색별 30개', '확': 1, '나눔': {단품[k][0]: n for k, n in 플.items()}}; continue
        이 = {c for t in 제품줄(v, 글칸) for c in 발이.get(t, ())}
        if len(이) == 1:
            한이 = min(이); 다 = 그로브다리(차, 한이)
            결[i] = {'상': '맞음', '코드': 매([*한이, 다] if 다 in 단품 else 한이), '후보': [], '까닭': '발주서의 제품명과 같음'}; continue
        ks = 설코[i]
        if ks and 양 and all(산것.get(k) == 실은[줄들[i]['f']][k] for k in ks):
            결[i] = {'상': '맞음', '코드': 매(ks), '후보': [], '까닭': f'같은 차수 발주서의 설명과 같음 · {발글}와 수량도 같음'}; continue
        if 양 is None and len(v) + len(줄들[i].get('가림', ())) < 3 or not re.search(r'[A-Za-z가-힣]{2}', 글):   # 수량이 0 이거나 빈 제품 줄도 실음(사장님 12-25) — 글만 한두 칸이면 제목·안내 줄
            if 양 and re.search(r'\d', 글): 결[i] = {'상': '없음', '코드': [], '후보': [], '까닭': '서류의 제품 글을 읽지 못함(번호·수량만 읽힘)'}
            continue
        줄낱 = 낱말(글 + 덧)
        이꼴 = {뼈(t) + 뼈(c) for h in 글칸 for t in {엔(v.get(h)), *엔(v.get(h)).split('\n')} if len(뼈(t)) > 5 for c in [''] + sorted(줄낱 & 색)}
        같 = list(dict.fromkeys(k for x in sorted(이꼴) for k in 이름들.get(x, [])))
        같산 = [k for k in 같 if 산것.get(k)] or (같 if len(같) == 1 and re.search('[가-힣]', 단품[같[0]][1]) else [])   # 그 차수 구매발주에 없어도 같은 이름의 단품이 하나뿐이면 그것
        제색 = 낱말(글) & 색   # 색이 그 줄이 아니라 윗줄(합친 칸)에서 온 것이면 수량도 같아야 맞음(A/S 줄이 윗색을 물려받음)
        if len(같산) == 1 and (제색 or not 낱(같산[0]) & 색 or 산것[같산[0]] == 양 or not 양):
            결[i] = {'상': '맞음', '코드': 매(같산), '후보': [], '까닭': '단품명이 글자까지 같음' + (f' · {발글}에 있음' if 산것.get(같산[0]) else '')}; continue
        if '화이트' in 줄낱: 줄낱.add('올화이트')   # 영어 서류의 white 는 화이트·올화이트를 못 가름 — 둘 다 후보
        못, 말 = [], set(설명말(글)) if F['서류'] == 'CI' else set()
        첫말 = next((w for h in 글칸 if 거 == 'HAPPYCO' and not re.search('code|item no$', h, re.I) for w in re.findall('[가-힣]{2,}', 엔(v.get(h)))), '')   # 해피코 아이템 네임의 첫 낱말 = 제품군 — 단품명에 없으면 수량이 같아도 후보 아님
        for 곳 in ([k for k in 산것 if k in 단품] or 산, 단품 if 첫말 else ()):
          for k in 곳:
            if 첫말 and (첫말 not in 단품[k][1] or (곳 is 단품 and re.search('사용안함|리퍼|샘플|아울렛', 단품[k][1]))): continue
            if 첫말 and any(a in 글 and b not in 글 and b in 단품[k][1] and a not in 단품[k][1] for a, b in (('상부', '하부'), ('하부', '상부'))): continue
            n = 낱(k); 수줄, 수단 = ({w for w in x if w.isdigit() and len(w) > 2} for x in (줄낱, n))
            if 수줄 and 수단 and not 수줄 & 수단: continue
            if any(줄낱 & 갈 and n & 갈 and not 줄낱 & n & 갈 for 갈 in (색, 침대꼴, 품종)): continue
            맞 = {w for w in n if w in 줄낱 or (len(w) > 1 and re.match('[가-힣]', w) and any(len(r) > 1 and (r in w or w in r) for r in 줄낱 - 색))}
            설닮 = max((len(말 & set(m)) / len(말) for m, ks2 in 설명[차].items() if k in ks2), default=0) if len(말) > 2 else 0   # 같은 차수 발주서 영어 설명과 겹침
            if not {w for w in 맞 - 색 if not w.isdigit()} and 설닮 < .6: continue
            무 = lambda ws: sum(1 / (1 + 잦[w]) ** .5 for w in ws)
            if 첫말 and (무(맞) / 무(n) < .4 or (곳 is 단품 and sum(not w.isdigit() for w in 맞 - 색) < 2)): continue   # 수량이 같아서 문턱을 넘는 것 빼기 · 구매발주에 없던 단품은 낱말 둘 이상 같을 때만
            못.append((max(무(맞) / 무(n), 설닮) + (.25 if 양 and 산것.get(k) == 양 else 0), bool(양) and 산것.get(k) == 양, k))
          if 못: break
        못.sort(key=lambda t: -t[0])
        못 = [t for t in 못 if t[0] >= max(.4, 못[0][0] * .75)]
        못.sort(key=lambda t: bool(re.match(r'\((K|30mm ?발통)\)', 단품[t[2]][1])))   # 앞에 (K) = 국내생산 단품은 뒤로(12-29)
        후 = 매(같); 수같 = bool(not 같 and 못 and 못[0][1])
        for _, _, k in 못:
            x = '+'.join(매(세트(산것, k)))
            if x not in 후: 후.append(x)
        if ks: 후 = ['+'.join(매(ks))] + [x for x in 후 if x != '+'.join(매(ks))]
        if len(이) > 1: 후 = list(dict.fromkeys(['+'.join(매(k)) for k in sorted(이)] + 후))
        한 = [k for k in 산것 if k in 단품 and 산것[k] == 양] if 양 and 양 > 9 and not 후 and not any(v.get(h) for h in 칸(F['열'], r'code|벤더코드|^item no$')) else []   # 수량만 같은 단품 = 품번도 비슷한 이름도 없을 때만(사장님 12-25 「구매입고 수량이 맞다고 왜 후보가 되는거야」)
        수만 = '+'.join(매(세트(산것, 한[0]))) if 한 and len(세트(산것, 한[0])) == len(한) else ''
        if 수만: 후 = [수만]
        말 = [f'서류 코드 {적} 는 벤더피아 단품 목록에 없음'] if 적 else []
        if ks: 말.append(f"{'+'.join(매(ks))} = 같은 차수 발주서의 설명과 같지만 구매발주 수량과 안 맞음" if 산것 else '첫 후보 = 같은 차수 발주서의 설명과 같음')
        elif 같: 말.append('첫 후보 = 이름이 같음')
        elif 못: 말.append('이름·크기·색이 비슷함' + (' · 첫 후보는 구매발주 수량도 같음' if 수같 else ''))
        if 수만: 말.append(f'{수만} = 구매발주에서 수량이 {양}인 것은 이것뿐')
        말.append(발글 if 산것 else '이 차수의 구매발주 자료 없음' + (f'(벤더피아 구매발주목록 {자료끝}까지)' if 자료끝 else ''))
        결[i] = {'상': '확인' if 후 else '없음', '코드': [], '후보': 후[:5], '까닭': ' · '.join(([] if 후 or 적 else ['비슷한 단품을 찾지 못함']) + 말)}
    if 거 == 'Sung-E': 합친줄(파일들, 줄들, 정, 결, 단품)
    for i in 같음:
        if 결[i] and 결[i]['상'] == '맞음': 결[i]['확'] = 1   # 코드와 이름표가 같음 — 서류 735 = 단품명 750 처럼 적는 크기만 다름
    for r, x, o in zip(줄들, 정, 결):
        둘 = 바코드둘.get(re.sub(r'^[lI1]N', 'IN', 엔(r['값'].get('N.O')))) if 거 == 'HAIBAOTE' and o and o['상'] != '맞음' else None
        if 둘: o.update({'상': '확인', '후보': 매(k for k in 둘 if k in 단품)})
    몇 = collections.Counter()
    for r, x, o in zip(줄들, 정, 결):
        if not o or o['상'] == '맞음': continue
        F = x[0]; 밑 = '|'.join([F['차수'], F['서류'], F['파일'], ' '.join((x[3] + x[4]).split()), str(x[2])]); 몇[r['f'], 밑] += 1
        o['열쇠'] = 'k' + hashlib.sha1(unicodedata.normalize('NFC', f'{밑}|{몇[r["f"], 밑]}').encode()).hexdigest()[:16]
    이름붙이기(파일들, 줄들, [x[:4] + (덧칸,) + x[5:] for x, 덧칸 in zip(정, 이은칸)], 결, 단품, 거)
    return 결


# ── 창고
def 자료읽기(t):
    """(단품 {코드열쇠: (코드, 이름)}, 구매사 → 발주명 → [(코드열쇠, 수량)], 구매발주목록 마지막 발주일)"""
    from 비빅품목등록읽기 import 문서들읽기
    자리 = 'artifacts/vivivic-4b7ef/public/data/'; 단품 = {}
    for d in 문서들읽기(자리 + '납품내역_단품목록', t).values():
        for s in d.get('줄') or []:
            a = s.split('\t')
            if a[0].strip(): 단품.setdefault(코드열쇠(a[0]), (a[0].strip(), a[1].strip() if len(a) > 1 else ''))
    구매, 끝 = {}, ''
    for 사, d in 문서들읽기(자리 + 'docs_임시발주', t).items():
        구매[사] = collections.defaultdict(list)
        for r in d.get('rows') or []:
            c = r['c']; 구매[사][c[1]].append((코드열쇠(c[6]), 수(c[8]) or 0)); 끝 = max(끝, 엔(c[4])[:10])
    if len(단품) < 1000 or not 끝: raise SystemExit(f'✗ 벤더피아 단품 {len(단품)}개 · 구매발주 끝 「{끝}」 — 자료가 비어 멈춤')
    return 단품, 구매, 끝


포니엘구성 = {'AMT-S03-01': {'SS (헤드/풋)': 2, 'SS (협)': 1, 'SS (바닥판)': 1, '철물 (기본형-7P)': 1}, 'AMT-S03-03': {'SS (포켓 안전가드)': 1, '철물 (포켓가드용-3P)': 1},
          'AMT-S03-04': {'SS (헤드/풋)': 1, 'SS (협)': 2, 'SS (바닥판)': 1, 'SS (하프 안전가드)': 1, '철물 (기본형-7P)': 1, '철물 (포켓가드용-3P)': 1}}   # 발주서 remark(「깔판+협+후드2」) + 벤더피아 구매발주 8건의 수량과 모두 맞음(12-26)


def 포니엘짝(파일들, 줄들, 단품, 스티커):
    """베이지아 — 서류의 AMT-S03-0N = QR 스티커에 적힌 포니엘 단품 묶음. 그 차수 스티커에 없는 단품이 끼면 후보만. 스티커 없는 차수(25년)는 같은 코드라 그대로"""
    찾 = {n: c for c, n in 단품.values()}; 결 = []
    for r in 줄들:
        F, v = 파일들[r['f']], r['값']; 코 = next((k for x in v.values() for k in 포니엘구성 if k == 엔(x)), '')
        if not 코: 결.append(None); continue
        양 = next((수(x) for h, x in v.items() if re.search('qty|quantity', h, re.I)), None); 이름들 = {'포니엘 침대 ' + n: q for n, q in 포니엘구성[코].items()}
        코들 = [찾[n] for n in 이름들 if n in 찾]; 있 = 스티커.get(F['차수'])
        확 = len(코들) == len(이름들) and (not 있 or set(이름들) <= {x.split('\t')[0] for x in 있}); 명 = ' '.join(엔(next((x for h, x in v.items() if 'NAME' in h), '')).split())
        결.append({'상': '맞음' if 확 else '확인', '코드': 코들 if 확 else [], '후보': [] if 확 else 코들, '까닭': 'QR 스티커의 단품명과 같음', '양': 양, '명': ' · '.join(x for x in (명, 코) if x), '명키': 'b' + 코.lower().replace('-', ''),
                  '열쇠': 'b' + hashlib.sha1('|'.join([F['차수'], F['서류'], F['파일'], 코]).encode()).hexdigest()[:16], **({'나눔': {찾[n]: q * 양 for n, q in 이름들.items()}} if 확 and 양 else {}), **적힌제품명(v, 칸(v, r'name|desc|colou?r|size|code'))})
    return 결


def 붙이기(거, 값, 자료):
    """값['줄'] 마다 `단품` 을 새로 붙임 → 셈 {(서류, 상): 줄 수}"""
    단품, 구매, 끝 = 자료; 발주 = {}
    for 사 in 발주처.get(거, []): 발주.update(구매.get(사, {}))
    셈 = collections.Counter()
    for r, o in zip(값['줄'], 포니엘짝(값['파일들'], 값['줄'], 단품, 값['스티커']) if 거 == '베이지아' else 잇기(값['파일들'], 값['줄'], 단품, 발주, 끝, 거, 거 in ('DELUX', 'ERGOTEK') and 값.get('스티커'))):
        r.pop('단품', None)
        if o: r['단품'] = o; 셈[값['파일들'][r['f']]['서류'], o['상']] += 1
    return 셈


def 시험():
    assert [수(x) for x in ('1,200 PCS', '6 / 4', '1 CTNS\n( 4 PCS)', '60세트', '3(F.O.C)', '1500\n表面不处理', '30.0', 'PCS', '1094*486')] == [1200, 10, 4, 60, 3, 1500, 30, None, None]
    제 = lambda r: tuple(적힌제품명(r, list(r)).values())
    assert 제({'code#': 'GA_LKN', 'ITEM NAME/COLOR\n(KRO)': '가나 침대 LK _내추럴오크', 'ITEM NAME\n(ENG)': 'Gana LK'}) == ('가나 침대 LK _내추럴오크', 'GA_LKN', ['Gana LK']) and 제({'ITEM NO.': 'E5 Pro, table', 'COLOR': 'White'}) == ('E5 Pro, table', '', ['White'])
    assert 제({'DESCRIPTION OF GOODS:': 'BED', 'DESCRIPTION OF GOODS: (2)': 'SS bed base'})[0] == 'SS bed base' and 제({'Item(KR)': '식탁(1600)', 'Description': '넉다운', 'COLOR': 'Natural'}) == ('식탁(1600)', '', ['넉다운', 'Natural'])
    표 = [{'차수': 'a', '서류': 'PO', '파일': 'x', '시트': 's', '열': ['code#', 'ITEM NAME', 'COLOR', 'QTY']}]; 둘 = lambda 거, 합: [{'f': 0, '값': {'code#': 'aa_1', 'ITEM NAME': 'Gana top', 'COLOR': 'Cafe White', 'QTY': '1'}}, {'f': 0, '값': {'code#': 'bb_1', 'ITEM NAME': 'Gana bed', 'QTY': '2'}, **합}]
    for 합, 명 in (({}, 'bb_1 · Gana bed'), ({'합': ['COLOR']}, 'bb_1 · Gana bed · Cafe White')):   # 해피코 = 정말 합친 칸만 아래로 이음(1-1 「알렉스 카페탑」)
        줄 = 둘('HAPPYCO', 합); 붙이기('HAPPYCO', {'파일들': 표, '줄': 줄}, ({'aa_1': ('aa_1', '가나 상판'), 'bb_1': ('bb_1', '가나 침대')}, {}, '2026-01-01')); assert 줄[1]['단품']['명'] == 명 and 줄[1]['단품']['제'] == 'Gana bed', 줄[1]['단품']
    이 = lambda *a: 이름짝(*a)
    assert 이('사이공', '26-043-x', 'ALBERO DINING TABLE FRAME 1400 NATURAL', 'CI') == ['altN_14', 'altN_leg'] and 이('사이공', '26-043-x', 'Albero dining table-1400 식탁(1400) 내추럴', 'PO') == ['altN_14']
    assert 이('사이공', '25-142-x (노아 15차)', '의자 토피브라운', 'PO') == ['edcT'] and 이('사이공', '26-044-x', 'MOND CHAIR NATURAL', 'CI') == ['NMond_N'] and 이('사이공', '25-139-x', 'MOND CHAIR NATURAL', 'CI') == ['Mond_N']
    assert 이('사이공', '26-068-x', 'ROOKY DAYBED CREAM IVORY', 'CI') == ['noSSc_h', 'noSSc_b', 'noSSc_st'] and 이('사이공', '26-068-x', 'ROOKY DAYBED - SMALL DOOR- PLAIN WOOD', 'CI') == ['noSSn_ss']
    assert 이('사이공', '26-076-x', '식탁다리 ALBERO ROUND DINING TABLE-1000 BLACK', 'PO') == ['aloc_lgB'] and 이('쏜까오', '26-127-x', 'table leg 알베로 원형(세라믹) 식탁 프레임 1200_내추럴 Natural', 'PO') == ['SNac_lgN']
    assert 이('Tongda', '26-037-x', '펠트바구니 (M) 사이즈 : M/350x240x180 014 桔红 (오렌지)', 'PO') == ['bo_to31O'] and 이('Tongda', '26-003-x', 'STORAGE BASKET-S', 'CI') == ['bo_toSB'] and not 이('Weihong', '', '마틴 다리 (사선 골드)', 'PO')
    단품 = {k: (k, n) for k, n in [('aa_1w', '가나책장 600 프레임 (화이트)'), ('aa_2w', '가나책장 600 선반 (화이트)'), ('bb_S', '다라행거 (실버)'), ('cc_Q1', '마바침대 QK (1/2)'), ('cc_Q2', '마바침대 QK (2/2)')]}
    발주 = {'26-900-가짜-01': [('aa_1w', 10), ('aa_2w', 10), ('bb_S', 7), ('cc_Q1', 5), ('cc_Q2', 5)]}
    파 = lambda 서, 열: {'차수': '26-900-가짜-01', '서류': 서, '파일': 서, '시트': 'S', '열': 열}
    파일들 = [파('PO', ['Description of Goods', 'Code', 'Qty']), 파('CI', ['Description', 'Qty']), 파('PO', ['품명', 'Qty'])]
    줄 = [{'f': f, '값': v} for f, v in [
        (0, {'Description of Goods': 'Gana bookshelf 600 white', 'Code': 'aa▁1w', 'Qty': '10'}), (0, {'Code': 'aa_2w', 'Qty': '10'}),
        (0, {'Description of Goods': 'Dara hanger', 'Code': 'bb_S', 'Qty': '7'}), (0, {'Description of Goods': 'Mabar', 'Code': 'cc_Q1', 'Qty': '5'}),
        (1, {'Description': 'GANA BOOKSHELF 600 WHITE', 'Qty': '4'}), (1, {'Description': 'Gana bookshelf 600 white', 'Qty': '6'}),
        (1, {'Description': 'TOTAL', 'Qty': '10'}), (1, {'Description': 'Spare part', 'Qty': '1'}), (1, {'Description': 'Spare part', 'Qty': '1'}),
        (2, {'품명': '다라행거 (실버)', 'Qty': '7'}), (2, {'품명': '다라행거 실버형', 'Qty': '7'}), (0, {'Code': 'aa_9z', 'Qty': '3'})]]
    r6 = 잇기([파('CI', ['Desc of goods', 'SIZE', 'WH', 'Total'])], [{'f': 0, '값': {'Desc of goods': 'TABLE BOARD', 'SIZE': '1200*18', 'Total': '0'}}, {'f': 0, '값': {'SIZE': '1400*18', 'WH': '7', 'Total': '7'}, '합': ['Desc of goods']}], 단품, 발주)
    assert r6[1]['양'] == 7 and r6[1]['명'] == 'TABLE BOARD · 1400*18'        # 색 칸마다 적은 수량 = 「Total」 칸
    assert [미룬줄({'서류': 'PO'}, {'remark': v}) for v in ('다음 컨테이너에 상차\n(32차)', '30차 미선적분 31차에 상차')] == [True, False]
    r = 잇기(파일들, 줄, 단품, 발주); 상 = [o and (o['상'], o['코드']) for o in r]
    assert 상[0] == ('맞음', ['aa_1w']) and 상[1] == ('맞음', ['aa_2w'])          # 밑줄 꼴만 다른 코드
    assert 상[3] == ('맞음', ['cc_Q1']) and r[3]['후보'] == ['cc_Q1+cc_Q2']      # 상자 세트는 알려만 줌
    assert 상[4] == 상[5] == ('맞음', ['aa_1w', 'aa_2w'])                       # CI 두 줄로 나뉘어도 합 10 = 발주 10
    assert [그로브다리(a, b) for a, b in (('해피코 26-18차', ['GR_DBN1', 'GR_DBN2']), ('해피코 26-16차', ['GR_DBN1']), ('해피코 26-18차', ['GR_LKB1']), ('해피코 26-19차', []))] == ['GR_QKN3', '', '', '']
    assert 상[6] is None and 상[7][0] == '없음' and r[7]['열쇠'] != r[8]['열쇠']   # 합계 줄 · 똑같은 줄 둘
    assert 상[9] == ('맞음', ['bb_S']) and 상[10] == ('확인', []) and r[10]['후보'][0] == 'bb_S'   # 이름이 비슷한 것은 맞음이 아님
    assert 상[11][0] == '없음' and '목록에 없음' in r[11]['까닭']
    명키 = [o and o['명키'] for o in r]
    assert 명키[4] == 명키[5] and 명키[7] != 명키[8] and r[7]['홀'] and not r[9].get('홀') and r[9]['명'] == '다라행거 (실버)'   # 색까지 적힌 같은 명칭 = 한 줄 · 색 없는 것 = 따로
    머 = ['품명', '색상 color', 'Qty']; 두 = [{**파('PO', 머), '시트': 'PDF 1', '차수': f'26-90{n}-가짜'} for n in (1, 2, 1)]
    r2 = 잇기(두, [{'f': f, '값': {'품명': '다라 행거', '색상 color': c, 'Qty': '3'}} for f, c in ((0, 'Silver'), (1, 'Silver'), (0, 'Black'), (0, ''), (1, ''), (2, ''))], 단품, 발주); k2 = [o['명키'] for o in r2]
    assert k2[0] == k2[1] != k2[2] and k2[3] != k2[4] and r2[3]['홀']            # 차수가 달라도 같은 명칭은 하나 · 색이 다르면 따로 · 색이 빈 줄은 차수마다
    assert r2[5]['홀']                                                        # 같은 차수의 다른 파일이지만 은색·검정 둘 다 수량이 같아 못 가름
    r3 = 잇기(두, [{'f': f, '값': {'품명': '다라 행거', '색상 color': c, 'Qty': '3'}} for f, c in ((0, 'Silver'), (2, ''))], 단품, 발주); assert r3[0]['명키'] == r3[1]['명키'] and '홀' not in r3[1]
    줄[5]['값']['Qty'] = '7'; assert 잇기(파일들, 줄, 단품, 발주)[4]['상'] == '확인'    # 설명이 같아도 수량 합이 다르면 확인
    코머 = {**파('PO', ['품명', 'code#', 'Qty']), '시트': '표 PDF'}
    r4 = 잇기([코머, {**코머, '차수': '26-901-가짜'}], [{'f': f, '값': {'품명': n, 'code#': c, 'Qty': '3'}} for f, n, c in ((0, '다라 행거', 'zz_1'), (1, 'Dara hanger', 'zz▁1'), (0, '다라 행거', 'zz_2'), (0, '다라 행거', 'bb_S'), (1, '행거', 'zz-1'))], 단품, 발주); k4 = [o['명키'] for o in r4]
    assert k4[0] == k4[1] != k4[2] and k4[4] not in k4[:4] and '홀' not in r4[0] and r4[3]['상'] == '맞음'   # 이름이 달라도 코드가 같으면 한 줄
    r5 = 잇기([파('PO', ['품명', '벤더코드', 'Qty']), 파('PO', ['ITEM NO', 'desc', 'Qty'])], [{'f': f, '값': v, **더} for f, v, 더 in (
        (0, {'품명': '다라 행거', '벤더코드': 'bb_S', 'Qty': '3'}, {}), (0, {'품명': '라마 서랍', 'Qty': '3'}, {}), (0, {'품명': '라마 문', 'Qty': '3'}, {'합': ['벤더코드']}), (1, {'ITEM NO': 'QQ12W', 'desc': 'Qqq top white', 'Qty': '3'}, {}))], {**단품, 'QQ12W': ('QQ12W', '큐큐')}, 발주)
    assert 'bb_S' not in r5[1]['명'] and r5[1]['명키'] != r5[0]['명키'] and 'bb_S' in r5[2]['명']   # 빈 코드 칸은 윗줄 코드를 안 물려받음(합친 칸만)
    assert (r5[3]['상'], r5[3]['코드']) == ('맞음', ['QQ12W'])                  # 「ITEM NO」 칸의 코드(밑줄 없는 꼴)
    해단 = {**단품, 'LS-ab': ('LS-ab', '사아 거실장 화이트'), 'GG_N1': ('GG_N1', '자차침대 프레임_블랙 1/3'), 'GG_N2': ('GG_N2', '자차침대 프레임_블랙 2/3'), 'GG_N3': ('GG_N3', '자차침대 다리_블랙 3/3'), 'TT-9': ('TT-9', '카타 테이블 화이트')}
    해파 = [파('PO', ['code#', 'ITEM NAME/COLOR (KRO)', 'Qty']), 파('CI', ['Description of goods', 'ITEM NO', 'Qty'])]
    r7 = 잇기(해파, [{'f': 0, '값': {'code#': 'LS_ab', 'ITEM NAME/COLOR (KRO)': '사아 거실장 화이트', 'Qty': '3'}}, {'f': 0, '값': {'code#': 'GG_N', 'ITEM NAME/COLOR (KRO)': '자차침대 _블랙', 'Qty': '20'}},
        {'f': 1, '값': {'Description of goods': 'Sa cabinet (white)\n사아 거실장（화이트）', 'ITEM NO': 'zz-77', 'Qty': '3'}}, {'f': 1, '값': {'Description of goods': 'Ja bed(white)\n자차침대 화이트', 'ITEM NO': 'GG_N', 'Qty': '20'}},
        {'f': 1, '값': {'Description of goods': 'Pa parts\n파하 부속', 'ITEM NO': 'PP-1', 'Qty': '30'}}], 해단, {'26-900-가짜-01': [('TT-9', 30)]}, 거='HAPPYCO')
    assert [(o['상'], o['코드']) for o in r7[:3]] == [('맞음', ['LS-ab']), ('맞음', ['GG_N1', 'GG_N2']), ('맞음', ['LS-ab'])]   # 밑줄·- 만 다른 코드 · 상자로 나뉜 제품 · 발주서 아이템 네임 = CI 설명
    assert r7[3]['상'] != '맞음' and r7[4]['상'] == '없음'                         # 코드는 같아도 색이 다름 · 수량만 같은 딴 제품은 후보 아님
    스단 = {k: (k, n) for k, n in (('w_t', '위키 책상 (상판_top)'), ('w_l', '위키 책상 (다리_leg)'), ('w_c', '위키 수납정리함_화이트'), ('h112233', '2인시공 부품(AS용)'), ('t_p', '팅 의자_핑크'), ('t_g', '팅 의자_그레이'), ('t_cp', '팅 의자커버_핑크'), ('t_cg', '팅 의자커버_그레이'))}
    스 = {'26-900-DX-01': ['위키 책상 (상판_top)\t1', '위키 책상 (다리_leg)\t2', '위키 수납정리함_화이트(CASE)\t3', '2인시공 부품\t11-22-33', '팅 의자_핑크\t4', '팅 의자_그레이\t5', '팅의자커버 (컬러혼적)\t6']}
    스파 = [{**파('CI', ['Description', 'Model', 'Quantity', '(이름 없는 칸)']), '차수': c} for c in ('26-900-DX-01', '26-901-DX-02')]
    r8 = 잇기(스파, [{'f': f, '값': {'Description': d, 'Model': m, 'Quantity': q, '(이름 없는 칸)': e}} for f, d, m, q, e in (
        (0, 'DESK\n(W/LEG, W/BOOKSHELF)', 'XLX120', '235', '수납함(o)'), (0, 'DESK\n(W/LEG, W/BOOKSHELF)', 'XLX120', '8', ''), (0, 'SPARE PARTS', 'XLX120', '7 CTNS\n( 122 PCS)', ''), (0, 'CHAIR COVER\nPINK 50/GREY 50', 'YB606B', '100', ''),
        (0, 'CHAIR', 'YB606B', '100', ''), (0, 'CHAIR', 'YB606B', '90', ''), (0, 'DESK\nSAMPLE', 'HX-120', '1', ''), (1, 'DESK\n(W/LEG, W/BOOKSHELF)', 'XLX120', '240', ''), (1, 'DESK LEG', 'XLX120', '9', ''), (0, 'SPARE PARTS', 'XLX120', 'CTNS\n(  PCS)', ''))], 스단,
        {'26-900-DX-01': [('t_p', 60), ('t_g', 40)], '26-901-Dx-02': [('w_t', 240), ('w_l', 240)]}, 스티커=스)
    assert [(o['상'], o['코드']) for o in r8[:4]] == [('맞음', ['w_t', 'w_l', 'w_c']), ('맞음', ['w_t', 'w_l']), ('맞음', ['h112233']), ('맞음', ['t_cp', 't_cg'])] and r8[2]['양'] == 7 and r8[3]['나눔'] == {'t_cp': 50, 't_cg': 50}, r8[:4]
    assert r8[4]['나눔'] == {'t_p': 60, 't_g': 40} and r8[5]['상'] == '확인' and r8[6]['상'] != '맞음' and r8[7]['코드'] == ['w_t', 'w_l'] and r8[8]['상'] == '확인' and '양' not in r8[9] and '홀' not in r8[0] and r8[0]['명키'] != r8[1]['명키']   # 색 수량 = 구매발주 합이 같을 때만 · 견본 · 스티커 없는 차수 = 구매발주 수량까지
    에단 = {k: (k, n) for k, n in (('e_p', '위니 어린이 의자_피치'), ('e_l', '위니 어린이 의자_라벤더'), ('k_tw', '키디 어린이 책상 상판_화이트'), ('k_lw', '키디 어린이 책상 다리_화이트'), ('k_tc', '키디 어린이 책상 상판_크림'), ('k_lc', '키디 어린이 책상 다리_크림'), ('AS2', '위니의자 AS'), ('AS1', '키디책상 AS'))}
    에스 = {'26-902-EE-03': ['위니 어린이 의자_피치\t1', '키디 어린이 책상 상판_크림\t2', '키디 어린이 책상 다리_크림\t3', '위니_AS 부품_01\t4']}
    에파 = [{**파('CI', ['Goods', 'Color', 'Qty']), '차수': c} for c in ('26-902-EE-03', '26-903-EE-01')]
    r9 = 잇기(에파, [{'f': f, '값': {'Goods': g, 'Color': c, 'Qty': q}} for f, g, c, q in ((0, 'M111S, CHAIR', 'BEIGE', '60'), (0, 'M111S, CHAIR', 'PURPLE', '45'), (0, 'E510S, DESK TABLE TOP', 'WHITE', '8'), (0, 'E510S table, without bookshelf', 'Beige', '9'),
        (0, 'M111S, Replacement Parts', '', '3'), (1, 'E510S, DESK', 'WHITE', '21'), (1, 'DESK SPARE PARTS(F.O.C)', '', '1\n(10PCS)'), (1, 'E510S, BOOKSHELF', 'WHITE', '21'))], 에단, {'26-903-E-01': [('k_tw', 21), ('k_lw', 21), ('AS1', 1)]}, 스티커=에스)
    assert [(o['상'], o['코드']) for o in r9[:7]] == [('맞음', ['e_p']), ('확인', []), ('확인', []), ('맞음', ['k_tc', 'k_lc']), ('맞음', ['AS2']), ('맞음', ['k_tw', 'k_lw']), ('맞음', ['AS1'])] and r9[6]['양'] == 1 and r9[7]['상'] != '맞음', r9
    포단 = {str(i): (str(i), '포니엘 침대 ' + n) for i, n in enumerate(dict.fromkeys(n for a in 포니엘구성.values() for n in a))}
    r10 = 포니엘짝([{'차수': 'a', '서류': 'CI', '파일': 'x'}, {'차수': 'b', '서류': 'CI', '파일': 'x'}], [{'f': f, '값': {'Description of Goods': g, 'Quantity': q}} for f, g, q in ((0, 'AMT-S03-01', '50'), (0, 'AMT-S03-04', '5'), (1, 'AMT-S03-04', '5'), (0, 'BED', ''))], 포단, {'b': ['포니엘 침대 SS (협)\t1']})
    assert [o and o['상'] for o in r10] == ['맞음', '맞음', '확인', None] and r10[0]['나눔']['0'] + r10[1]['나눔']['0'] == 105 and r10[0]['나눔']['1'] + r10[1]['나눔']['1'] == 60, r10
    플 = 플레인짝; assert 플('a', ['18_ru14C', '*상하부장세트']) == (['18_ru14C', '18_rd14C'], '') and 플('a', ['18_ru14C', '세트\n-하부장만']) == (['18_rd14C'], '하부장만') and 플('a', ['18_ru14W-dn', 'x - desk only']) == (['18_rd14W'], '')
    assert 플('a', ['18_ru14W-up', 'book shelf only']) is None and 플('해피코 25-20차', ['18_ru12W']) == (['18_ru12W'], '상부장만') and 플('a', ['35-de16b']) is None
    모 = lambda 명, 색, **더: 모리짝({'DESCRIPTION OF GOODS: (2)': 명, '(이름 없는 칸)': 색, **더})
    assert [모('SS bed base (1P)', 'Oat beige', **{'(이름 없는 칸) (4)': 'moK_fb'}), 모('SS bed base (1P)', 'soft mustard'), 모('Large guard (1P)600', 'Soft Mustard'), 모('Large guard (1P) - 735', 'Oat beige'), 모('Medium pocket guard (1P )- 730', 'Oat beige'), 모('Medium pocket guard & door - 735(RIGHT)', 'Oat beige')] == ['moSS_fb', 'moSS_fm', 'moK_g1m', 'mo7K_g1b', 'mo7K_pgb', 'moSS_RD7bg']
    assert [모('Medium pocket guard & door - 600', 'Oat beige'), 모('Medium pocket guard & door - 600 [LEFT]', 'Oat beige'), 모('735 BED', 'Oat beige'), 모('SS bed base (1P)', ''), 모('SS bed base (1P)', 'Oat beige', x='샘플')] == [None] * 5
    모단 = {k: (k, k) for k in ('moSS_fb', 'moSS_fm')}; 모줄 = [{'f': 0, '값': {'DESCRIPTION OF GOODS:': 'BED', 'DESCRIPTION OF GOODS: (2)': 'SS bed base (1P)', '(이름 없는 칸)': c, 'QUANTITY': '5'}} for c in ('Oat beige', 'Soft Mustard')]
    r11 = 잇기([파('CI', ['DESCRIPTION OF GOODS:', 'DESCRIPTION OF GOODS: (2)', '(이름 없는 칸)', 'QUANTITY'])], 모줄, 모단, {}, 거='청아(Hong-S)'); assert [(o['코드'], 'beige' in o['명']) for o in r11] == [(['moSS_fb'], True), (['moSS_fm'], False)]
    성 = 잇기([파('PO', ['SIZE / TYPE', 'COLOR', 'ORDER QUANTITY'])], [{'f': 0, '값': {'SIZE / TYPE': '라운드 1400', 'COLOR': 'WHITE'}}, {'f': 0, '값': {'COLOR': 'MARBLE 대리석'}, '합': ['SIZE / TYPE'], '가림': ['a', 'b']}], {}, {}, 거='Sung-E'); assert 성[1]['명'] == '라운드 1400 · MARBLE 대리석'   # 수량이 빈 줄도 합친 크기를 물려받음
    해 = 잇기([파('CI', ['N.O', 'Dedcription of goods', 'SIZE', 'Total'])], [{'f': 0, '값': {'N.O': n, 'Dedcription of goods': 'Table Leg', 'SIZE': s, 'Total': '0'}} for n, s in (('IN063', '1600'), ('IN067', '1600'), ('IN066', '1400'))], {}, {}, 거='HAIBAOTE'); assert ['IN0' in o['명'] for o in 해] == [True, True, False]
    디 = 잇기([파('CI', ['DESCRIPTION', 'Qty'])], [{'f': 0, '값': {'DESCRIPTION': 'Mattress cover', 'Qty': '2'}}, {'f': 0, '값': {'DESCRIPTION': 'Mattress cover', 'Qty': '1', '비고': '커버1개보상'}}], {}, {}); assert 디[0]['명'] == 디[1]['명']
    플단 = {k: (k, k) for x in 플로우세트.values() for k in x}
    플 = 잇기([{'차수': '해피코 25-17차', '서류': 'CI', '파일': 'a', '열': ['Description of goods', 'ITEM NO', 'QUANTITY']}, {'차수': '해피코 26-1차', '서류': 'CI', '파일': 'b', '열': ['Description of goods']}], [{'f': 0, '값': {'Description of goods': 'Flow Desk 1000', 'ITEM NO': 'flw10', 'QUANTITY': q}} for q in ('60', '50')] + [{'f': 1, '값': {'Description of goods': 'Daiko bed'}}], 플단, {}, 거='HAPPYCO')
    assert 플[0]['나눔'] == {f'flw{a}_{c}': 30 for a in ('B10', 'F10', 'L') for c in 'BW'} and 플[0]['양'] == 60 and '나눔' not in 플[1]
    for 거, 차, 글, 서, 답 in [('KnJ', '25-145-K&J-09', 'KJC4398 CH20905B012 BELFAST 023', 'CI', ['Bia_W_IV']), ('KnJ', '25-145-K&J-09', 'KJC4398-1 CH20905B012', 'CI', ['Bia_C_IV']), ('KnJ', '25-170-K&J-10', 'KJC4398-1 white Chrome iron leg', 'CI', ['Bia_W_IV']), ('KnJ', '', 'KJC4398/Chrome_Ivory_BELFAST 023', 'PO', ['Bia_C_IV']),
                              ('KnJ', '', 'KJC205 pu covered seat. Cream K-2TP', 'CI', ['94_stayC']), ('KnJ', '', 'KJCT5235 glass table top，chrome', 'CI', ['arcq_11h', 'ar_11leg']), ('KnJ', '', '/ Only Frame', 'CI', None), ('KnJ', '', 'KJC4456-1/Ivory NO.1', 'PO', None), ('TSL', '', 'SC58-1 SHANGHAI0973.0132(Ivory)', 'CI', ['lua_iv']),
                              ('제헤우드', '', 'myB_W03C Tori mybook opne 3s', 'CI', ['myB_O3C']), ('제헤우드', '', 'myB_W03B Tori mybook D-opne 3s', 'CI', ['myB_DO3B']), ('제헤우드', '', 'gro3C_W Growingfit bookshelf 3s_C Type', 'CI', ['groC_W']), ('제헤우드', '', 'Growingfit end unit 3s', 'CI', None),
                              ('SHENGGE', '', 'Connie TABLE TOP R1', 'CI', None), ('SHENGGE', '', 'LEISURE CHAIR Snug(F-2337) Camel', 'CI', ['snugch_m', 'snugst_m']), ('MAXF', '', 'BAMBOO DIVIDER 240X180 White', 'CI', ['mare18i']), ('LEADING', '', 'Smart sofa (TOV) 黑色迪拉皮', 'CI', ['tovL_ob', 'tovR_ob']), ('Junan', '', '3P WHITE 布', 'CI', ['Am3_le', 'Am3_ri', 'Am3_ba', 'Am3_leg'])]:
        assert 이름짝(거, 차, 글, 서) == 답, (거, 글, 이름짝(거, 차, 글, 서))
    for 거, 차, 글, 답 in [('Sung-E', '', '스퀘어 1800 상판 1800*800*11 R250 * 4 웜그레이 #601', ['Cth18_g']), ('Sung-E', '', '스톤엘 타원형 1400 상판 (+12T MDF) 웜그레이', ['sttwg_14']), ('Sung-E', '', '테디 식탁 무늬목 원형 상판 900*900', None),
                          ('청아(Hong-S)', '모리침대 1차', 'SS 헤드+풋(2P) Oat beige', ['moSS_6b', 'moSS_6b']), ('청아(Hong-S)', '모리침대 10차', 'Medium pocket guard & door (Left) - 735 Oat beige', ['moSS_LD7bg']), ('청아(Hong-S)', '모리침대 7차', 'ㄱ자 브라켓(꺽쇠) / 8控', ['mori_a1']),
                          ('청아(RH)', '플로라 26-3차', 'SOFA (Left) 4인', ['NFlo_le']), ('청아(RH)', '플로라 19차', 'STOOL', ['Flora_st']), ('청아(RH)', '플로라 26-3차', 'SOFA 1P', ['Flora_1s']), ('DP', '', 'MGM16 1600*2000*160', ['cool16K']), ('DP', '', 'COVER FOR MGM16 1600*2000*160', None),
                          ('HAPPYCO', '', '플러스 2 단 책장 화이트 (선반) 35-2w2', ['35_2w1']), ('HAPPYCO', '', '플러스 2 단책장(화이트) 35-2w1', None), ('YIJIAYI', '', '400 bookshelf with rolling drawer White /Silver Edge (KD)', ['md_400w']), ('CASO', '', 'SOFA(R) cream', ['eira_r'])]:
        assert 이름짝(거, 차, 글) == 답, (거, 글, 이름짝(거, 차, 글))
    print('✓ 시험 통과')


def main():
    if '--시험' in sys.argv: return 시험()
    뒤 = lambda 이름: sys.argv[sys.argv.index(이름) + 1] if 이름 in sys.argv else ''
    씀, 백업 = '--씀' in sys.argv, 뒤('--백업')
    if 씀 and not 백업: raise SystemExit('✗ --씀 은 --백업 <폴더> 와 같이')
    from 비빅품목등록읽기 import 토큰, 문서들읽기
    from 수입서류엑셀 import 쓰기, 창고, 문서
    t = 토큰(); 자료 = 자료읽기(t); 고른 = [x for x in 뒤('--거래처').split(',') if x]
    모두 = lambda: {k: v for k, v in 문서들읽기(창고, t).items() if k.startswith(문서)}
    옛 = 모두(); 옛_원본 = json.loads(json.dumps(옛))
    if 씀:
        os.makedirs(백업, exist_ok=True); 길 = os.path.join(백업, f'수입서류내용_{time.strftime("%m%d_%H%M%S")}.json')
        json.dump(옛, open(길, 'w', encoding='utf-8'), ensure_ascii=False); print('백업', 길)
    for 이름, d in sorted(옛.items()):
        거 = 이름[len(문서):]
        if '파일들' not in d or (고른 and 거 not in 고른): continue
        조각들 = [이름] + [f'{이름}~{i}' for i in range(2, (d.get('조각') or 1) + 1)]
        값 = {**d, '줄': [r for n in 조각들 for r in 옛[n]['줄']]}
        print(거, {'·'.join(k): n for k, n in sorted(붙이기(거, 값, 자료).items())})
        if 씀:
            지금 = 모두()   # 그 사이 다른 작업자가 바꿨으면 안 덮음
            if any(지금.get(n) != 옛_원본[n] for n in 조각들): raise SystemExit(f'✗ {거}: 그 사이 창고가 바뀜 — 다시 돌리세요')
            쓰기(거, 값, t)


if __name__ == '__main__': main()
