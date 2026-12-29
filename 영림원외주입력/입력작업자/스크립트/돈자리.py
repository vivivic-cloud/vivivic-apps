"""금액이 든 창고 자료의 자리(12-23 사장님 「다 닫아요」) — ../../../shared/돈자리.js 와 같은 표(고치면 둘 다). 옛 자리 이름을 주면 담당자 전용 칸 erp_prices 자리를 돌려준다.
문서길(길) · 모음(길) = [문서 dict(REST 꼴, 이름은 옛 문서 이름)] · 부름(길, body, method) — 로그인 = 작업자표(「입력 작업자(터미널)」).
확인: python3 영림원외주입력/입력작업자/스크립트/돈자리.py
"""
import json, os, re, sys, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
뿌리 = 'artifacts/vivivic-4b7ef/public/data/'
통째 = {'발주역입력_보드매입': '보드매입_', '발주역입력_명세서': '명세서_', '발주역입력_영림원품목등록_보내기/외주계약/제품': '외주계약_'}
일부 = {'발주역입력_영림원폼': ('영림원폼_', r'^[^_]|^_가공품목_|거래명세'), '발주역입력_조혼생산제품정보': ('조혼생산_', r'^_가공단가$|^_백업_')}


def 앞말(모음이름, 문서):
    if 모음이름 in 통째: return 통째[모음이름]
    앞, 꼴 = 일부.get(모음이름, ('', '$^'))
    return 앞 if re.search(꼴, 문서) else ''


def 문서길(길):
    if not 길.startswith(뿌리): return 길
    모, _, 문 = 길[len(뿌리):].rpartition('/')
    앞 = 앞말(모, 문)
    return 'erp_prices/' + 앞 + 문 if 앞 else 길


def 부름(길, body=None, method=None, q=''):
    import 작업자표 as 표
    r = urllib.request.Request(표.DB + urllib.parse.quote(길) + q, None if body is None else json.dumps(body).encode(),
                               {'Authorization': 'Bearer ' + 표.token(), 'Content-Type': 'application/json'}, method=method or ('GET' if body is None else 'PATCH'))
    with urllib.request.urlopen(r, timeout=60) as x: return json.loads(x.read() or b'{}')


def 앞모음(앞):
    """erp_prices 에서 이름이 앞말로 시작하는 문서 모두(이름에서 앞말 뗌)."""
    import 작업자표 as 표
    n = 'projects/vivivic-4b7ef/databases/(default)/documents/erp_prices/'
    조건 = lambda op, v: {'fieldFilter': {'field': {'fieldPath': '__name__'}, 'op': op, 'value': {'referenceValue': n + v}}}
    body = {'structuredQuery': {'from': [{'collectionId': 'erp_prices'}], 'where': {'compositeFilter': {'op': 'AND', 'filters': [조건('GREATER_THAN_OR_EQUAL', 앞), 조건('LESS_THAN', 앞 + '\uf8ff')]}}}}
    r = urllib.request.Request(표.DB.rstrip('/') + ':runQuery', json.dumps(body).encode(), {'Authorization': 'Bearer ' + 표.token(), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r, timeout=120) as x: 답 = json.load(x)
    return [dict(d['document'], id=d['document']['name'].rsplit('/', 1)[1][len(앞):]) for d in 답 if d.get('document')]


if __name__ == '__main__':
    a = lambda p: 문서길(뿌리 + p)
    assert a('발주역입력_명세서/_동일품') == 'erp_prices/명세서__동일품' and a('발주역입력_영림원폼/_가공품목_진아산업') == 'erp_prices/영림원폼__가공품목_진아산업'
    assert a('발주역입력_영림원폼/_진아거래명세2025').startswith('erp_prices/') and a('발주역입력_영림원품목등록_보내기/외주계약/제품/가') == 'erp_prices/외주계약_가'
    for p in ('발주역입력_영림원폼/_자재', '발주역입력_영림원폼/_품목_영림원품목등록', '발주역입력_영림원품목등록_보내기/외주계약', '발주역입력_조혼생산제품정보/_입력'): assert a(p) == 뿌리 + p, p
    print('됨')
