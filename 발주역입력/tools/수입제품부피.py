#!/usr/bin/env python3
"""해피코 패킹리스트 엑셀 → 제품 1개당 CBM. 수입관리 「발주서 만들기」 가 발주서 cbm 칸이 빈 제품에만 씀.

  ~/.vivivic/venv/bin/python 수입제품부피.py [--씀]

사장님 12-27 「CBM도 수량 넣으면 계산되게 해주고」. 창고 `_제품부피` = {업체: {HAPPYCO: {열쇠: {개당, 근거}}}} (열쇠 = 발주서틀.js 열쇠).
- 개당 = 그 제품이 실린 가장 최근 차수의 MEASUREMENT ÷ QUANTITY(소수 넷째 자리). 10개 미만만 실린 차수는 반올림 오차가 커서 다른 차수가 없을 때만.
- 여러 줄이 CBM 한 칸을 같이 쓰면(합친 칸) 제품별 값이 아니라 안 씀. 없는 제품은 안 채움.
"""
import sys, os, re, glob, json, urllib.parse, unicodedata, collections, openpyxl
from 수입서류엑셀 import 창고, 부름, 토큰, 값싸기, 값풀기, 뿌리, 문서들읽기

뺌 = {'ob1460w'}   # 26-2차 = 상판이 아니라 책상 한 벌의 부피
색만다름 = {'E-al52ok': 'E-al21wt', 'OB1260B': 'OB1260W', 'OB1460B': 'OB1460C', 'OB1460W': 'OB1460C', 'OL-60wt': 'OL-60bk'}   # 제 값이 없는 제품 → 색만 다른 같은 제품(이름·크기를 사람이 견줌)
엔 = lambda s: unicodedata.normalize('NFC', s)
맞 = lambda v: re.sub(r'[\s()/_\-·,]', '', unicodedata.normalize('NFKC', str(v or ''))).lower()
수 = lambda v: v if isinstance(v, (int, float)) and v > 0 else 0


def 실린것(폴더):
    답 = []
    for 길 in glob.glob(폴더 + '/*/선적서류/*.xlsx'):
        차 = re.search(r'(2\d)-(\d+)', os.path.relpath(길, 폴더))
        if '~$' in 길 or not 차: continue
        s = openpyxl.load_workbook(길, data_only=True)['PACKING LIST']; assert s['H15'].value == 'MEASUREMENT' and s['E15'].value == 'QUANTITY', 길
        합친 = {c for m in s.merged_cells.ranges if m.max_row > m.min_row for c in m.cells}
        for r in range(16, s.max_row + 1):
            이름, 양, 부 = s.cell(r, 1).value, 수(s.cell(r, 5).value), 수(s.cell(r, 8).value)
            if str(이름 or '').strip() == 'TOTAL': break
            if 양 and 부 and (r, 8) not in 합친: 답.append(((int(차[1]), int(차[2])), 맞(s.cell(r, 2).value), 맞(이름), 양, 부))
    return 답


def 고르기(줄들, 실린):
    """줄들 = [(코드, 이름)] — 코드가 같은 것, 코드가 여러 제품에 쓰였거나 서류에 다르게 적혔으면 제품명이 같은 것"""
    답, 셈 = {}, collections.Counter(맞(c) for c, _ in 줄들)
    for 코드, 이름 in 줄들:
        c, n = 맞(코드), 맞(이름)
        같 = [] if c in 뺌 else ([p for p in 실린 if p[1] == c] if 셈[c] == 1 else []) or [p for p in 실린 if n and p[2].endswith(n)]
        if 같:
            차, _, _, 양, 부 = max(같, key=lambda p: (p[3] >= 10, p[0]))
            답['\t'.join(re.sub(r'\s+', '', v or '') for v in (코드, 이름))] = {'개당': round(부 / 양, 4), '근거': f'{차[0]}-{차[1]}차 패킹리스트'}
        elif 코드 in 색만다름:
            for v in 고르기([(색만다름[코드], '')], 실린).values(): 답['\t'.join(re.sub(r'\s+', '', x or '') for x in (코드, 이름))] = {'개당': v['개당'], '근거': f"{v['근거']}의 색만 다른 {색만다름[코드]}"}
    return 답


def main():
    실 = [((26, 1), 'a1', '이름가', 30, 6), ((26, 3), 'a1', '이름가', 1, .6), ((26, 2), 'x', 'eng이름나', 20, 1)]
    assert {k: v['개당'] for k, v in 고르기([('A-1', '이름 가'), ('b', '이름나'), ('c', '없음')], 실).items()} == {'A-1\t이름가': .2, 'b\t이름나': .05}
    뿌 = json.load(open(os.path.expanduser('~/.vivivic/수입서류연결.json')))['비빅폴더']['뿌리']
    폴더 = next(d for d in glob.glob(뿌.rstrip('/') + '/**/HAPPYCO*', recursive=True) if os.path.isdir(d))
    t = 토큰(); 문 = 문서들읽기(창고, t); 줄들 = []
    파일들 = 문['_서류내용_HAPPYCO']['파일들']; 쓸 = {i for i, f in enumerate(파일들) if f['서류'] == 'PO' and f['차수'] in ('해피코 26-25차', '해피코 26-28차')}   # 수입관리.html `발주틀` 의 원본
    for 이 in sorted(k for k in 문 if k.startswith('_서류내용_HAPPYCO')): 줄들 += [(r['값'].get('code#', ''), r['값'].get('ITEM NAME/COLOR\n(KRO)', '')) for r in 문[이]['줄'] if r['f'] in 쓸]
    줄들 = list(dict.fromkeys(줄들)); 답 = 고르기(줄들, 실린것(폴더)); [print(k.split(chr(9))[0], v) for k, v in 답.items() if '색만' in v['근거']]; print('발주서 제품', len(줄들), '· 패킹리스트에서 찾음', len(답))
    if '--씀' not in sys.argv: return
    길 = f'{뿌리}/{창고}/_제품부피'; 값 = {'업체': {'HAPPYCO': 답}}
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'update': {'name': 길, 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    assert {k: 값풀기(v) for k, v in 부름('https://firestore.googleapis.com/v1/' + urllib.parse.quote(길), None, t)['fields'].items()} == 값; print('✓ 씀')


if __name__ == '__main__': main()
