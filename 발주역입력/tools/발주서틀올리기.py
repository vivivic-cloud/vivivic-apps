#!/usr/bin/env python3
"""해피코 원본 발주서 엑셀 → erp_prices/해피코발주서_{차수} (수입관리 「발주부터 입고까지」 의 틀 · 발주서틀.js 가 읽음).
  ~/.vivivic/venv/bin/python 발주서틀올리기.py 26-25 <엑셀> [--씀]
원본에 단가가 있어 열린 창고에는 올리지 않는다. 쓰는 계정·자리 = 담당자칸.py 와 같음."""
import base64, os, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import openpyxl
import 비빅품목등록읽기 as B, 담당자칸

차수, 엑셀 = sys.argv[1:3]
s = openpyxl.load_workbook(엑셀, data_only=True).worksheets[0]
assert str(s['C14'].value).startswith('code#') and str(s['I14'].value).startswith('PRICE') and str(s['P14'].value).startswith('ORDER'), '머리 칸이 다름'
줄 = []
for r in range(16, s.max_row + 1):
    if str(s.cell(r, 16).value or '').strip() and not str(s.cell(r, 3).value or '').strip(): break   # 합계 줄
    if str(s.cell(r, 3).value or '').strip():
        줄.append({'행': r, '코드': str(s.cell(r, 3).value).strip(), '이름': str(s.cell(r, 4).value or '').strip(), '단가': s.cell(r, 9).value})
assert len({(x['코드'], x['이름']) for x in 줄}) == len(줄), '같은 코드·이름이 두 줄'
print(차수, '제품 줄', len(줄), '행', 줄[0]['행'], '~', 줄[-1]['행'])
if '--씀' in sys.argv:
    d = {'파일': base64.b64encode(open(엑셀, 'rb').read()).decode(), '줄': 줄}
    t = 담당자칸.토큰(); 길 = f'{B.뿌리}/erp_prices/해피코발주서_{차수}'
    B.부름(f'https://firestore.googleapis.com/v1/{B.뿌리}:commit', {'writes': [{'update': {'name': 길, 'fields': {k: B.값싸기(v) for k, v in d.items()}}}]}, t)
    x = B.부름('https://firestore.googleapis.com/v1/' + urllib.parse.quote(길), None, t)
    assert x['fields']['파일']['stringValue'] == d['파일'] and len(x['fields']['줄']['arrayValue']['values']) == len(줄); print('씀 · 다시 읽어 같음')
