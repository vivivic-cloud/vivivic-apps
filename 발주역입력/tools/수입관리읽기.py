#!/usr/bin/env python3
"""수입등록 엑셀(드라이브 관리프로그램/발주역입력/업체별단품/수입등록/*.xlsx · 시트 「영림원_해외영업」) → 창고 `발주역입력_수입관리/_목록`
(발주역입력/수입관리.html 이 읽기만 하고 거래처(구매사)별로 묶어 보임).

  python3 수입관리읽기.py <엑셀> --안씀   # 셈만(창고 안 건드림)
  python3 수입관리읽기.py <엑셀>          # 창고에 씀 → 다시 읽어 줄·값 대조

- 엑셀은 읽기만. 2줄 = 열 이름, 3줄부터 자료(빈 줄 뺌). 값 = 원본 글자 그대로(None = '').
- 개인정보 열(담당자)은 읽지도 싣지도 않는다(사장님 12-17 「개인정보읽지마」).
- 공개 저장소라 업무 값은 이 파일에 적지 않는다.
"""
import sys, os, json, datetime, urllib.parse
import openpyxl
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
시트 = '영림원_해외영업'
뺄열 = {'담당자'}


def 읽기(경로):
    ws = openpyxl.load_workbook(경로, read_only=True, data_only=True)[시트]
    머리 = [str(x or '').strip() for x in next(ws.iter_rows(min_row=2, max_row=2, values_only=True))]
    쓸 = [i for i, h in enumerate(머리) if h and h not in 뺄열]
    assert not 뺄열 & {머리[i] for i in 쓸}
    줄 = []
    for r, row in enumerate(ws.iter_rows(min_row=3, values_only=True), start=3):
        값 = ['' if i >= len(row) or row[i] is None else str(row[i]) for i in 쓸]
        if any(v.strip() for v in 값): 줄.append({'r': r, '값': 값})
    return [머리[i] for i in 쓸], 줄


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    열, 줄 = 읽기(a[0])
    구 = 열.index('구매사')
    셈 = {}
    for x in 줄: k = x['값'][구].strip(); 셈[k] = 셈.get(k, 0) + 1
    print(f'열 {len(열)} · 줄 {len(줄)} · 거래처(구매사) {len(셈)}')
    if '--안씀' in sys.argv: return
    문서 = {'출처': os.path.basename(a[0]), '시트': 시트, '올린때': datetime.datetime.now().isoformat(timespec='seconds'), '열': 열, '줄': 줄}
    크 = len(json.dumps(문서, ensure_ascii=False).encode()); assert 크 < 900_000, 크
    t = 토큰()
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit',
        {'writes': [{'update': {'name': f'{뿌리}/{창고}/_목록', 'fields': {k: 값싸기(v) for k, v in 문서.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/_목록")}', None, t)
    받 = {k: 값풀기(v) for k, v in 받['fields'].items()}
    if 받['열'] != 열 or 받['줄'] != 줄: print('✗ 창고 값이 원본과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {창고}/_목록 ({크} 바이트) · 다시 읽어 줄·값 같음')


if __name__ == '__main__': main()
