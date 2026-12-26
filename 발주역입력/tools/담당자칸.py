"""금액이 든 출고 자료 나눠 쓰기(12-23 사장님 「다 닫아요」) — 온전한 문서 = 담당자 전용 칸 erp_prices/{이름}_{달}, 열린 자리 = 금액 칸만 빈칸.
쓰는 계정 = 「입력 작업자(터미널)」(담당자 관리 「단가·계좌」 저장 권한). 새 출고 자료에 금액 칸이 있으면 돈칸에 더한다.
확인: python3 발주역입력/tools/담당자칸.py
"""
import copy, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../영림원외주입력/입력작업자/스크립트'))
뿌리 = 'projects/vivivic-4b7ef/databases/(default)/documents'
돈칸 = {'재단': {'재단금액'}, '이룸': {'엣지단가', '엣지가공합계'}, '로앤': {'보링단가', '보링 가공비'},
      '에이엠티가공': {'단가', '금액'}, '조혼출고': {'단가', '금액'},
      '코티출고': {'단가', '금액', '비고'}}   # 비고 = 고객 이름·지역·운송장


def 토큰():
    import 작업자표
    return 작업자표.token()


def 가림(이름, d):
    """열린 자리에 둘 문서 — 금액 칸·금액 합계만 빈칸, 나머지는 그대로."""
    칸, 돈 = d['칸'], 돈칸[이름]
    assert 돈 <= set(칸), (이름, '금액 칸 이름이 바뀜', 칸)
    o = copy.deepcopy(d); 자리 = [i for i, k in enumerate(칸) if k in 돈]
    for r in o['줄']:
        for i in 자리:
            if i < len(r['v']): r['v'][i] = ''
    if isinstance(o.get('합계'), list) and o['합계']:   # 첫 칸 = 「총 합 계」, 나머지는 끝에서부터 n 칸씩(화면과 같은 셈)
        열 = len(칸) - sum(c.get('n') or 1 for c in o['합계'][1:])
        for c in o['합계'][1:]:
            n = c.get('n') or 1
            if any(k in 돈 for k in 칸[열:열 + n]): c['v'] = ''
            열 += n
    for f in o.get('파일들') or []: f.pop('총합계', None)
    return o


def 쓸것(이름, 달, d, 값싸기, 새것만=False):
    """commit 에 넣을 writes — 달 문서 = 담당자 칸 + 열린 자리 두 장, 「_」 문서 = 열린 자리 한 장."""
    칸들 = [(f'artifacts/vivivic-4b7ef/public/data/발주역입력_{이름}/{달}', d if 달.startswith('_') else 가림(이름, d))]
    if not 달.startswith('_'): 칸들.insert(0, (f'erp_prices/{이름}_{달}', d))
    return [{'update': {'name': f'{뿌리}/{길}', 'fields': {k: 값싸기(v) for k, v in x.items()}}, **({'currentDocument': {'exists': False}} if 새것만 else {})} for 길, x in 칸들]


if __name__ == '__main__':
    d = {'칸': ['제품명', '수량', '엣지단가', '엣지가공합계', '필름'], '줄': [{'v': ['가', '3', '100', '300', '1.5'], 'p': 1}],
         '합계': [{'v': '총 합 계', 'n': 3}, {'v': '300', 'n': 1}, {'v': '1.5', 'n': 1}]}
    o = 가림('이룸', d)
    assert o['줄'][0] == {'v': ['가', '3', '', '', '1.5'], 'p': 1} and [c['v'] for c in o['합계']] == ['총 합 계', '', '1.5'] and d['줄'][0]['v'][2] == '100'
    assert len(쓸것('이룸', '2026-01', d, str)) == 2 and len(쓸것('이룸', '_달목록', {'달들': []}, str)) == 1
    try: 가림('이룸', {'칸': ['제품명'], '줄': []}); raise SystemExit('칸 이름이 바뀌었는데 안 멈춤')
    except AssertionError: print('됨')
