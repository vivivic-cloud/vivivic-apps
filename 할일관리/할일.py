"""할일관리 — 작업자(Claude Code 방)가 사장님 답을 읽고 처리 표시하는 도구. 쓰는 법 = 이 폴더 CLAUDE.md.

  python3 할일관리/할일.py 보기 [방 이름 일부]          답 기다리는 일 + 답 온 일
  python3 할일관리/할일.py 답 [방 이름 일부]            답 온 일(상태 「답함」)만 — 번호 · 답한때 · 답 전문
  python3 할일관리/할일.py 처리됨 <번호> <답한때> "<무엇을 했나>"   그 답대로 끝낸 뒤. 그 사이 답이 바뀌었으면 표시 안 함
  python3 할일관리/할일.py 올림 "<방>" "<할 일 한 줄>" [답 필요|결과 확인|화면 확인]
  python3 할일관리/할일.py 고침 <번호> "<할 일 한 줄>"     답이 아직 없을 때만. 「재확인 필요」 표시도 지움

⚠ 할 일 글·메모에 단가·계정·비밀번호를 쓰지 않는다.
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '영림원외주입력', '입력작업자', '스크립트'))
import 작업자표 as A

길 = A.DB + urllib.parse.quote('artifacts/vivivic-4b7ef/public/data/할일관리')
종류들 = ('답 필요', '결과 확인', '화면 확인')


def 요청(method, url, body=None):
    r = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None,
                               headers={'Authorization': 'Bearer ' + A.token(), 'Content-Type': 'application/json'})
    with urllib.request.urlopen(r) as x:
        return json.loads(x.read() or b'{}')


def 값(v):
    if isinstance(v, bool): return {'booleanValue': v}
    if isinstance(v, int): return {'integerValue': str(v)}
    return {'stringValue': str(v)}


def 풀기(d):
    o = {}
    for k, x in d.get('fields', {}).items():
        t, v = next(iter(x.items()))
        o[k] = int(v) if t == 'integerValue' else v
    o['id'], o['_판'] = d['name'].rsplit('/', 1)[1], d['updateTime']
    return o


def 모두():
    out, pt = [], ''
    while True:
        j = 요청('GET', 길 + '?pageSize=300' + ('&pageToken=' + urllib.parse.quote(pt) if pt else ''))
        out += [풀기(d) for d in j.get('documents', [])]
        pt = j.get('nextPageToken')
        if not pt: return sorted(out, key=lambda q: q.get('차례', 0))


def 하나(번호):
    try:
        return 풀기(요청('GET', 길 + '/' + urllib.parse.quote(번호, safe='')))
    except urllib.error.HTTPError as e:
        if e.code == 404: sys.exit('번호 %s 없음' % 번호)
        raise


def 씀(q, 바):
    """읽은 뒤 아무도 안 고쳤을 때만(updateTime) 준 칸만 고친다."""
    마 = ''.join('&updateMask.fieldPaths=' + urllib.parse.quote('`%s`' % k) for k in 바)
    try:
        요청('PATCH', 길 + '/' + urllib.parse.quote(q['id'], safe='') + '?currentDocument.updateTime=' + urllib.parse.quote(q['_판']) + 마,
             {'fields': {k: 값(v) for k, v in 바.items()}})
    except urllib.error.HTTPError as e:
        if e.code in (400, 409, 412) and b'FAILED_PRECONDITION' in e.read(): sys.exit('그 사이 바뀜 — 다시 읽을 것')
        raise


def 지금():
    return time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())


def 올림(방, 글, 종류='답 필요', 재확인=False):
    if 종류 not in 종류들: sys.exit('종류 = ' + ' | '.join(종류들))
    if not 방.strip() or not 글.strip(): sys.exit('방 · 할 일 빈칸')
    차 = max([q.get('차례', 0) for q in 모두()] + [0]) + 1
    doc = {'차례': 차, '종류': 종류, '방': 방.strip(), '할일': 글.strip(), '답': '', '상태': '대기', '만든때': 지금(), '답한때': '', '처리한때': '', '메모': '', '재확인': 재확인}
    요청('POST', 길 + '?documentId=%d' % 차, {'fields': {k: 값(v) for k, v in doc.items()}})   # 같은 번호가 있으면 409 로 막힘
    return 차


def 찍음(목):
    for q in 목:
        print('[%s] %s · %s · %s%s\n  할 일: %s' % (q.get('상태'), q['id'], q.get('종류'), q.get('방'), ' · 방에서 재확인 필요' if q.get('재확인') else '', q.get('할일')))
        if q.get('답'): print('  답한때: %s\n  답: %s' % (q.get('답한때'), q['답']))
    if not 목: print('없음')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] in ('보기', '답') and len(a) <= 2:
        찍음([q for q in 모두() if (q.get('상태') == '답함' or (a[0] == '보기' and q.get('상태') == '대기')) and (len(a) < 2 or a[1] in q.get('방', ''))])
    elif a and a[0] == '처리됨' and len(a) == 4 and a[3].strip():
        q = 하나(a[1])
        if q.get('상태') != '답함': sys.exit('상태 「%s」 — 답함일 때만 표시' % q.get('상태'))
        if q.get('답한때') != a[2]: sys.exit('답이 바뀜(답한때 %s) — 새 답을 읽고 다시' % q.get('답한때'))
        씀(q, {'상태': '처리됨', '처리한때': 지금(), '메모': a[3].strip()}); print('처리됨', a[1])
    elif a and a[0] == '올림' and len(a) in (3, 4):
        print('올림', 올림(*a[1:]))
    elif a and a[0] == '고침' and len(a) == 3 and a[2].strip():
        q = 하나(a[1])
        if q.get('상태') != '대기': sys.exit('상태 「%s」 — 답이 없을 때만 고침' % q.get('상태'))
        씀(q, {'할일': a[2].strip(), '재확인': False}); print('고침', a[1])
    else:
        sys.exit(__doc__)
