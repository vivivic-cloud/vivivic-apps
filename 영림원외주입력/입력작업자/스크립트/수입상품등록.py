"""수입상품등록(발주역입력/수입상품등록.html)의 「등록저장」 을 읽고, 영림원에 넣은 결과를 그 화면에 적는다. 영림원 저장은 하지 않는다.

⛔ 사장님이 「시작」 이라고 하신 건만 한다. 저절로 도는 확인을 만들지 말 것.
문서 = erp_prices/수입상품등록_<id> {상태: 작성중 → 등록저장 → 입력중 → 완료 | 막힘, 저장본:[{열쇠, 화면, 메뉴, 줄, 보류}], 결과:{열쇠:{상태, 메모, 때}}}

쓰는 법(토큰 = 작업자표.py — 입력 작업자 열쇠):
  python3 수입상품등록.py                             목록(id · 상태 · 업체 품목명 · 단계 결과)
  python3 수입상품등록.py 보기 <id>                    저장본(영림원 화면별 넣을 줄 그대로)
  python3 수입상품등록.py 시작 <id>                    등록저장 → 입력중(화면 잠김)
  python3 수입상품등록.py 단계 <id> <열쇠> 완료|막힘 ["메모"]
  python3 수입상품등록.py 끝 <id>                      모두 완료 = 완료, 하나라도 아니면 막힘(화면에서 고칠 수 있게 됨)
⚠ 값은 저장본만 쓴다. 「보류」 단계는 넣지 않는다. 「다시 확인」 단계는 전에 넣은 뒤 값이 바뀐 것이라 새로 넣지 말고 영림원 값과 견준다.
⚠ 보기 결과에는 단가가 있다 — 깃·공개 글에 옮기지 말 것.
⚠ 403 = 담당자 관리에서 입력 작업자의 「단가·계좌(담당자 전용)」 권한을 다시 저장해야 함.
"""
import sys, urllib.error, urllib.parse

import 질문올리기 as Q

앞 = 'erp_prices/수입상품등록_'


def 풀(v):
    k, x = next(iter(v.items()))
    if k == 'mapValue': return {a: 풀(b) for a, b in x.get('fields', {}).items()}
    if k == 'arrayValue': return [풀(b) for b in x.get('values', [])]
    return {'integerValue': int, 'doubleValue': float}.get(k, lambda y: y)(x) if k != 'nullValue' else None


def 문서(d):
    return dict({k: 풀(v) for k, v in d.get('fields', {}).items()}, id=urllib.parse.unquote(d['name'].rsplit('/', 1)[1])[len('수입상품등록_'):], _때=d['updateTime'])


def 하나(id):
    if id.startswith('_'): sys.exit('등록 문서가 아님')
    return 문서(Q.요청('GET', Q.A.DB + urllib.parse.quote(앞 + id)))


def 목록():
    뿌리 = 'projects/vivivic-4b7ef/databases/(default)/documents/' + 앞
    조 = lambda op, v: {'fieldFilter': {'field': {'fieldPath': '__name__'}, 'op': op, 'value': {'referenceValue': v}}}
    j = Q.요청('POST', Q.A.DB[:-1] + ':runQuery', {'structuredQuery': {'from': [{'collectionId': 'erp_prices'}], 'where': {'compositeFilter': {'op': 'AND', 'filters': [
        조('GREATER_THAN_OR_EQUAL', 뿌리), 조('LESS_THAN', 뿌리 + '\uf8ff')]}}}})
    return [z for z in (문서(r['document']) for r in j if r.get('document')) if not z['id'].startswith('_')]


def 바꿈(z, 칸):
    """읽은 뒤 화면에서 바뀌었으면 쓰지 않는다(updateTime)."""
    마 = '&'.join('updateMask.fieldPaths=' + urllib.parse.quote('.'.join('`%s`' % p for p in k)) for k in 칸)
    f = {}
    for 길, v in 칸.items():
        o = f
        for p in 길[:-1]: o = o.setdefault(p, {'mapValue': {'fields': {}}})['mapValue']['fields']
        o[길[-1]] = v
    Q.요청('PATCH', Q.A.DB + urllib.parse.quote(앞 + z['id']) + '?' + 마 + '&currentDocument.updateTime=' + urllib.parse.quote(z['_때']), {'fields': f})


def 결과말(z, t):
    r = (z.get('결과') or {}).get(t['열쇠']) or {}
    return r.get('상태') or ('보류: ' + t['보류'] if t.get('보류') else '입력 전')


def 끝상태(z):
    return '완료' if all(((z.get('결과') or {}).get(t['열쇠']) or {}).get('상태') == '완료' for t in z['저장본']) else '막힘'


if __name__ == '__main__':
    a = sys.argv[1:]
    try:
        if not a:
            들 = 목록()
            for z in 들:
                print('[%s] %s · %s' % (z.get('상태'), z['id'], (z.get('건') or {}).get('품목명')))
                for t in z.get('저장본') or []: print('  %s %s %d줄 · %s' % (t['열쇠'], t['화면'], len(t['줄']), 결과말(z, t)))
            print('등록', len(들))
        elif a[0] == '보기' and len(a) == 2:
            z = 하나(a[1])
            if not z.get('저장본'): sys.exit('등록저장 전 — 넣지 않는다(상태 %s)' % z.get('상태'))
            print('[%s] %s' % (z['상태'], z['건']['품목명']))
            for t in z['저장본']:
                print('\n## %s · %s (%s) · %s' % (t['열쇠'], t['화면'], t['메뉴'], 결과말(z, t)))
                for r in t['줄']: print('- ' + ' | '.join('%s=%s' % (k, r[k]) for k in sorted(r)))
        elif a[0] == '시작' and len(a) == 2:
            z = 하나(a[1])
            if z.get('상태') != '등록저장': sys.exit('등록저장이 아님(상태 %s)' % z.get('상태'))
            바꿈(z, {('상태',): Q.값('입력중')}); print('입력중', a[1])
        elif a[0] == '단계' and len(a) in (4, 5) and a[3] in ('완료', '막힘'):
            z = 하나(a[1]); t = next((t for t in z.get('저장본') or [] if t['열쇠'] == a[2]), None)
            if z.get('상태') != '입력중' or not t: sys.exit('입력중이 아니거나 없는 단계(상태 %s)' % z.get('상태'))
            바꿈(z, {('결과', a[2]): {'mapValue': {'fields': {'상태': Q.값(a[3]), '메모': Q.값(a[4] if len(a) == 5 else ''), '때': Q.값(Q.지금())}}}}); print(a[2], a[3])
        elif a[0] == '끝' and len(a) == 2:
            z = 하나(a[1])
            if z.get('상태') != '입력중': sys.exit('입력중이 아님(상태 %s)' % z.get('상태'))
            s = 끝상태(z); 바꿈(z, {('상태',): Q.값(s)}); print(s, a[1])
        else:
            print(__doc__)
    except urllib.error.HTTPError as e:
        sys.exit('저장소 %s — %s' % (e.code, e.read().decode()[:300]))
