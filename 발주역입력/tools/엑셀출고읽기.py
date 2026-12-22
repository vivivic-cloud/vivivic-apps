#!/usr/bin/env python3
"""명세서가 엑셀로 온 달(26년 10월~) → 창고(Firestore) 로앤·이룸·에이엠티 그외가공에 **없는 달만** 더한다. 문서 꼴 = PDF 도구(로앤출고읽기·이룸출고읽기·에이엠티가공읽기)와 같다.

쓰는 법(openpyxl 이 있는 ~/.vivivic/venv/bin/python 으로):
  엑셀출고읽기.py "<엑셀 폴더>"                       # 셈만 본다(창고 안 씀)
  엑셀출고읽기.py "<폴더>" --json <파일>              # 읽은 것을 JSON 으로(검토용, 저장소에 넣지 마라)
  엑셀출고읽기.py "<폴더>" --씀 --백업 <저장소 밖 폴더>   # 지금 달 목록을 백업하고 새 달을 더함

· 「N월 보링출고내역」 = 로앤 · 「N월 엣지출고내역」 = 이룸 : 시트 「N월총출고」 만 읽고 날짜 시트 합계와 견준다.
· 「AMT 거래명세표(…)-가공」 = 에이엠티 그외가공. 「재단거래명세표」 는 안 읽음.
· 창고 = 새 달(이미 있으면 통째로 거절)과 `_달목록`(그사이 바뀌었으면 거절)을 한 번에 쓴다. 다른 달·메모·단품·부속명은 안 건드림.
  ⚠ PDF 도구는 준 폴더의 달만으로 `_달목록` 을 새로 쓴다 — 엑셀로 넣은 달이 목록에서 빠지니 돌린 뒤 확인.
"""
import sys, os, re, glob, json, datetime
from urllib.parse import quote
import 로앤출고읽기 as 로앤
from 에이엠티가공읽기 import 칸 as 가공칸, 발주

NFC, 수 = 로앤.NFC, 로앤.수
오늘 = datetime.date.today().isoformat()
붙 = lambda v: re.sub(r'\s', '', str(v or ''))
def 글(v, 자리=0):
    if isinstance(v, datetime.datetime): return f'{v.month}월 {v.day}일'
    if isinstance(v, (int, float)): return f'{v:,.{자리}f}' if 자리 or v == int(v) else f'{v:,}'
    return NFC(str(v if v is not None else '')).replace('\n', '').strip()


def 출고(f, 이름, 보링):
    import openpyxl
    책 = openpyxl.load_workbook(f, data_only=True); 틀림 = []
    m = int(re.search(r'(\d+)월', 이름).group(1)); 시 = 책[f'{m}월총출고']
    R = list(시.iter_rows(values_only=True)); 자리 = [i for i, v in enumerate(R[1]) if v]; 칸 = [글(R[1][i]) for i in 자리]
    금, 수량, 단 = (칸.index(k) for k in (('보링 가공비', '수량', '보링단가') if 보링 else ('엣지가공합계', '수량', '엣지단가')))
    줄 = []; 날 = {}; 어긋 = []; 총 = None; 필총 = None
    for n, r in enumerate(R[2:], 3):
        v = [r[i] for i in 자리]
        if 붙(v[0]) == '총합계': 총 = v[금 - 1] if v[금] in (None, '') else v[금]; 필총 = v[-1]; continue   # 합친 칸이라 단가 자리에 옴
        if not any(x not in (None, '') for x in r): continue
        if not isinstance(v[0], datetime.datetime) or not isinstance(v[금], (int, float)): 틀림.append(f'{n}행 모르는 줄'); continue
        if v[0].month != m: 틀림.append(f'{n}행 다른 달')
        if abs(v[수량] * v[단] - v[금]) > 0.6: 어긋.append(f'{n}행')
        날[v[0].day] = 날.get(v[0].day, 0) + v[금]
        줄.append({'v': [글(x, 2 if 칸[i] == '필름소요량' else 0) for i, x in enumerate(v)], 'p': 1})
    합 = sum(날.values())
    날합 = 0
    for s in 책:
        if s is 시: continue
        for r in s.iter_rows(values_only=True):
            for i, x in enumerate(r):
                if 붙(x) in ('보링합계', '엣지합계'): 날합 += next((y for y in r[i + 1:] if isinstance(y, (int, float))), 0)
    if 총 is None or abs(합 - 총) > 0.6: 틀림.append(f'합 {합:,} ≠ 총합계 {총}')
    if abs(날합 - 합) > 0.6: 틀림.append(f'날짜 시트 합 {날합:,} ≠ {합:,}')
    합계 = [{'v': '총 합 계', 'n': 금 - 1}, {'v': 글(총), 'n': 2}] + ([] if 보링 else [{'v': str(필총), 'n': 1}])
    return {'달': f'2026-{m:02d}', '파일': 이름, '쪽수': 1, '제목': 글(R[0][0]), '칸': 칸, '줄': 줄, '합계': 합계,
            '주의': [f'수량×단가≠합계 {x}' for x in 어긋], '읽은날': 오늘}, 합, 틀림


def 가공(f, 이름):
    import openpyxl
    시 = openpyxl.load_workbook(f, data_only=True).worksheets[0]; 자리 = None; 월 = 일 = ''; 줄 = []; 총 = None; 틀림 = []; 합 = 0; 어긋 = []
    m = int(re.search(r'(\d+)월', 이름).group(1))
    for n, r in enumerate(시.iter_rows(values_only=True), 1):
        k = [붙(x) for x in r]
        if k[0] == '월' and '품목' in k: 자리 = {re.sub(r'\(.*?\)', '', x): i for i, x in enumerate(k) if x}; continue
        if 자리 is None: continue
        if k[0].startswith('총합계'): 총 = next(x for x in r[1:] if isinstance(x, (int, float))); continue
        끝 = sorted(자리.values()) + [len(r)]
        g = lambda c: next((x for x in r[자리[c]:끝[끝.index(자리[c]) + 1]] if x not in (None, '')), None)   # 머리와 값의 합친 칸 시작이 다름
        if g('월'): 월 = 붙(g('월'))
        if g('일'): 일 = 붙(g('일'))
        품 = NFC(' '.join(str(g('품목') or '').split()))
        if not 품:
            if g('금액'): 틀림.append(f'{n}행 품목 없는 금액')
            continue
        a, b, c = g('수량'), g('단가'), g('금액')
        if None not in (a, b, c) and abs(a * b - c) > 0.6: 어긋.append(f'{n}행')
        합 += c or 0; p = 발주.search(품)
        줄.append({'v': [f'{월}월 {일}일', 품[:p.start()] if p else 품, p.group(1) if p else '', 글(g('규격')), 글(a), 글(b), 글(c), 글(g('비고')), 이름], 'p': 1})
    if not 줄 or 총 is None or abs(합 - 총) > 0.6: 틀림.append(f'합 {합:,} ≠ 총합계 {총}')
    return {'달': f'2026-{m:02d}', '칸': 가공칸, '줄': 줄, '파일들': [{'이름': 이름, '줄수': len(줄), '총합계': 총}], '읽은날': 오늘,
            '주의': [f'수량×단가≠금액 {x}' for x in 어긋]}, 합, 틀림


def 더하기(모두, 백업):
    html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '재단.html'), encoding='utf-8').read()
    key = re.search(r'apiKey:\s*"([^"]+)"', html).group(1)
    토큰 = 로앤.부름(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={key}', {'returnSecureToken': True})['idToken']
    뿌리 = 'projects/vivivic-4b7ef/databases/(default)/documents'; api = 'https://firestore.googleapis.com/v1/'
    for 곳, 달들 in 모두.items():
        길 = f'{뿌리}/artifacts/vivivic-4b7ef/public/data/{곳}'
        목 = 로앤.부름(api + quote(길, safe='/()') + '/_달목록'.replace('달목록', quote('달목록')), None, 토큰)
        with open(os.path.join(백업, f'{곳}__달목록.json'), 'x', encoding='utf-8') as o: json.dump(목, o, ensure_ascii=False)
        옛 = [x['stringValue'] for x in 목['fields']['달들']['arrayValue']['values']]
        ws = [{'update': {'name': f'{길}/{m}', 'fields': {k: 로앤.값싸기(v) for k, v in d.items()}}, 'currentDocument': {'exists': False}} for m, d in 달들.items()]
        ws.append({'update': {'name': f'{길}/_달목록', 'fields': {'달들': 로앤.값싸기(sorted({*옛, *달들}))}}, 'updateMask': {'fieldPaths': ['`달들`']},
                   'currentDocument': {'updateTime': 목['updateTime']}})
        로앤.부름(api + 뿌리 + ':commit', {'writes': ws}, 토큰)
        print('창고에 더함:', 곳, sorted(달들))


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    모두 = {}; 나쁨 = []
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.xlsx')), key=NFC):
        이름 = NFC(os.path.basename(f))
        if '보링출고내역' in 이름: 곳 = '발주역입력_로앤'; d, 합, 틀림 = 출고(f, 이름, True)
        elif '엣지출고내역' in 이름: 곳 = '발주역입력_이룸'; d, 합, 틀림 = 출고(f, 이름, False)
        elif 이름.startswith('AMT 거래명세표') and '가공' in 이름: 곳 = '발주역입력_에이엠티가공'; d, 합, 틀림 = 가공(f, 이름)
        else: print('- 안 읽음', 이름); continue
        print('✗' if 틀림 else '✓', 곳, d['달'], '줄', len(d['줄']), f'합 {합:,}', d['주의'], 틀림)
        if 틀림: 나쁨.append(이름); continue
        assert d['달'] not in 모두.setdefault(곳, {}), f'같은 달 두 파일: {이름}'
        모두[곳][d['달']] = d
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8') as o: json.dump(모두, o, ensure_ascii=False)
    if '--씀' in sys.argv: 더하기(모두, sys.argv[sys.argv.index('--백업') + 1])
    if 나쁨: sys.exit('안 맞아 뺀 파일: ' + ', '.join(나쁨))


if __name__ == '__main__':
    main()
