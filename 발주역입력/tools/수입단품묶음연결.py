#!/usr/bin/env python3
"""「서류내용」 줄을 한꺼번에 벤더피아 단품과 연결 → 창고 `발주역입력_수입관리/_단품연결`.링크[열쇠] = {코드들, 때, 묶음}
(12-23 사장님 「270개 연결해줘」 — 사이공 CI 중 첫 후보의 벤더피아 구매발주 수량까지 같은 줄. 화면에서 손으로 고른 것에는 `묶음` 이 없음)

  ~/.vivivic/venv/bin/python 수입단품묶음연결.py --거래처 "사이공(PTP_1)" --묶음 <이름> [--씀]
  ~/.vivivic/venv/bin/python 수입단품묶음연결.py --취소 <이름> [--씀]    # 그 묶음만 지움(손으로 고른 것·화면에서 다시 고른 것은 남음)

- 이미 연결이 있는 열쇠는 안 건드림. 읽은 뒤 누가 고르면 통째로 안 써짐(updateTime 조건) → 다시 돌림.
- 뺌: 첫 후보가 그 물건이 아닌 줄 — 「BAG HOOK」(식탁 프레임으로 잡힘) · 침대 본체 「ROOKY DAYBED <색>」(세 상자 = 헤드/풋·깔판·기둥이 다 같은 수량이라 첫 후보 하나로는 모자람).
"""
import sys, re, datetime, urllib.parse
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리, 문서들읽기

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
뺌 = re.compile(r'BAG HOOK|ROOKY DAYBED (?:CREAM|PLAIN)', re.I)


def 고르기(파일들, 줄들, 링크):
    """→ ({열쇠: [코드들]}, 뺀 줄 수, 이미 연결된 줄 수)"""
    골, 뺀, 있 = {}, 0, 0
    for r in 줄들:
        d = r.get('단품') or {}
        if 파일들[r['f']]['서류'] != 'CIPL' or d.get('상') != '확인' or '첫 후보는 구매발주 수량도 같음' not in d['까닭']: continue
        if d['열쇠'] in 링크: 있 += 1
        elif 뺌.search(' '.join(str(v) for v in r['값'].values())): 뺀 += 1
        else: 골[d['열쇠']] = d['후보'][0].split('+')
    return 골, 뺀, 있


def 시험():
    줄 = lambda k, 글, 까='이름 · 첫 후보는 구매발주 수량도 같음', 상='확인': {'f': 0, '값': {'D': 글}, '단품': {'상': 상, '열쇠': k, '까닭': 까, '후보': ['a_1+a_2', 'b']}}
    골, 뺀, 있 = 고르기([{'서류': 'CIPL'}], [줄('k1', 'RAON CHAIR'), 줄('k2', 'SIDE BAG HOOK'), 줄('k3', 'RAON BENCH'), 줄('k4', 'X', '이름이 비슷함'), 줄('k5', 'ROOKY DAYBED - STAIR'), 줄('k6', 'ROOKY DAYBED CREAM IVORY')], {'k3': {}})
    assert 골 == {'k1': ['a_1', 'a_2'], 'k5': ['a_1', 'a_2']} and (뺀, 있) == (2, 1)
    assert not 고르기([{'서류': 'PO'}], [줄('k1', 'RAON')], {})[0]
    print('✓ 시험 통과')


def main():
    if '--시험' in sys.argv: return 시험()
    값 = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else ''
    거, 이름 = 값('--거래처'), 값('--취소') or 값('--묶음')
    if not 이름 or not (거 or 값('--취소')): print(__doc__); sys.exit(1)
    t = 토큰(); 주소 = f'{뿌리}/{창고}/_단품연결'
    받 = 부름('https://firestore.googleapis.com/v1/' + urllib.parse.quote(주소), None, t); 링크 = 값풀기(받['fields']['링크'])
    if 값('--취소'):
        새 = {}; 열 = [k for k, v in 링크.items() if v.get('묶음') == 이름]; print(f'취소할 연결 {len(열)}')
    else:
        x = 문서들읽기(창고, t); 밑 = '_서류내용_' + 거; 줄 = [r for i in range(1, (x[밑].get('조각') or 1) + 1) for r in x[밑 if i == 1 else f'{밑}~{i}']['줄']]
        골, 뺀, 있 = 고르기(x[밑]['파일들'], 줄, 링크); 열 = list(골); print(f'연결할 줄 {len(골)} · 뺀 줄 {뺀} · 이미 연결된 줄 {있}')
        때 = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
        새 = {k: {'코드들': c, '때': 때, '묶음': 이름} for k, c in 골.items()}
    if '--씀' not in sys.argv or not 열: return
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'update': {'name': 주소, 'fields': {'링크': 값싸기(새)}},
        'updateMask': {'fieldPaths': [f'`링크`.{k}' for k in 열]}, 'currentDocument': {'updateTime': 받['updateTime']}}]}, t)
    뒤 = 값풀기(부름('https://firestore.googleapis.com/v1/' + urllib.parse.quote(주소), None, t)['fields'].get('링크') or 값싸기({}))
    assert 뒤 == {**{k: v for k, v in 링크.items() if k not in 열}, **새}, '다시 읽은 값이 다름'
    print(f'✓ 창고에 씀 · 다시 읽어 같음 · 연결 모두 {len(뒤)}')


if __name__ == '__main__': main()
