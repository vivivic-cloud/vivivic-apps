#!/usr/bin/env python3
"""조혼가구 거래명세서(스캔)를 읽어 맞춘 JSON → 창고(Firestore) 발주역입력_조혼출고 에 새 달만 더함(조혼출고.html 이 읽음).

  조혼출고넣기.py <JSON>          # 셈만 본다(창고 안 씀)
  조혼출고넣기.py <JSON> --씀     # 없는 달만 더하고, 다시 읽어 견줌

· JSON = {'2026-01': {'달','칸','줄':[{'v':[칸 차례대로 글],'p':쪽}]}, …}. 업무 값이라 저장소에 넣지 마라.
· 이미 있는 달이 하나라도 끼면 창고가 통째로 거절한다(exists:false) — 옛 자료를 덮지 않는다.
"""
import sys, os, re, json
from urllib.parse import quote
import 로앤출고읽기 as 로앤

칸 = ['출고일', '제품명', '수량', '단가', '금액', '비고', '원본 파일']
뿌리 = 'projects/vivivic-4b7ef/databases/(default)/documents'
길, api = 뿌리 + '/artifacts/vivivic-4b7ef/public/data/발주역입력_조혼출고', 'https://firestore.googleapis.com/v1/'


def 검사(달들):
    for 달, d in 달들.items():
        assert re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])', 달) and d['달'] == 달 and d['칸'] == 칸 and d['줄'], 달
        for r in d['줄']:
            v = r['v']
            assert len(v) == len(칸) and v[1] and v[0].startswith(f'{int(달[5:])}월 ') and 로앤.수(v[2]) is not None, (달, v)
            q, p, m = map(로앤.수, v[2:5])
            assert None in (p, m) or abs(q * p - m) <= q / 2 + 1 or v[5], ('까닭 없이 안 맞는 줄', 달, v)


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    달들 = json.load(open(sys.argv[1], encoding='utf-8')); 검사(달들)
    for 달, d in sorted(달들.items()):
        print(달, '줄', len(d['줄']), f"· 금액 합 {sum(로앤.수(r['v'][4]) or 0 for r in d['줄']):,.0f}")
    if '--씀' not in sys.argv: return
    html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '재단.html'), encoding='utf-8').read()
    key = re.search(r'apiKey:\s*"([^"]+)"', html).group(1)
    토큰 = 로앤.부름(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={key}', {'returnSecureToken': True})['idToken']
    로앤.부름(api + quote(뿌리, safe='/()') + ':commit', {'writes': [{'update': {'name': f'{길}/{m}', 'fields': {k: 로앤.값싸기(v) for k, v in d.items()}},
                                                 'currentDocument': {'exists': False}} for m, d in 달들.items()]}, 토큰)
    for 달, d in 달들.items():
        읽 = 로앤.부름(api + quote(f'{길}/{달}', safe='/()'), None, 토큰)
        assert 읽['fields'] == {k: 로앤.값싸기(v) for k, v in d.items()}, f'다시 읽은 값이 다름: {달}'
    print('창고에 더하고 다시 읽어 같음:', sorted(달들))


if __name__ == '__main__':
    main()
