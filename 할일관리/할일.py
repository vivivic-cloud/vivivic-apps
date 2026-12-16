"""할일관리 — 작업자(Claude Code 방)가 사장님 답을 읽고 처리 표시하는 도구. 쓰는 법 = 이 폴더 CLAUDE.md.

  python3 할일관리/할일.py 보기 [방 이름 일부]          처리완료 아닌 일 모두(리플 포함)
  python3 할일관리/할일.py 답 [방 이름 일부]            답 온 일(상태 「확인대기」)만 — 번호 · 답한때 · 답 전문
  python3 할일관리/할일.py 확인 <번호> <답한때> "<짧은 메모>"      답을 읽고 확인 — 확인대기 → 답변확인(확인때·확인메모)
  python3 할일관리/할일.py 처리됨 <번호> <답한때> "<무엇을 했나>"   그 답대로 끝낸 뒤 → 처리완료(3일 뒤 화면이 지움). 그 사이 답이 바뀌었으면 표시 안 함
  python3 할일관리/할일.py 올림 "<방>" "<할 일 한 줄>" [답 필요|결과 확인|화면 확인]
  python3 할일관리/할일.py 리플 <큰 줄 번호> "<재질문 한 줄>"   새 줄이 아니라 그 줄 안 리플로 다시 여쭘
  python3 할일관리/할일.py 고침 <번호> "<할 일 한 줄>"     답이 아직 없을 때만. 「재확인 필요」 표시도 지움
  계정(A 맥미니 · P 맥북프로)·방주소(이 방 claude://code/continue?session=…)는 올림·리플 때 저절로 적힘. 계정은 환경변수 할일계정=A|P 로 바꿀 수 있음.

⚠ 할 일 글·메모에 단가·계정·비밀번호를 쓰지 않는다.
"""
import json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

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


def 상태(q):
    """옛 이름(답함·처리됨)은 새 이름으로 — 화면 index.html 과 같음."""
    return {'답함': '확인대기', '처리됨': '처리완료'}.get(q.get('상태'), q.get('상태') or '대기')


def 계정():
    """A = 맥미니 · P = 맥북프로(사장님 12-16). 모르면 빈칸."""
    v = os.environ.get('할일계정', '').strip().upper()
    if v in ('A', 'P'): return v
    try: n = subprocess.run(['scutil', '--get', 'ComputerName'], capture_output=True, text=True).stdout.lower()
    except OSError: n = ''
    return 'A' if 'mini' in n else 'P' if 'macbook' in n or '맥북' in n else ''


def 방주소():
    """질문한 방 = 이 Claude 데스크톱 방(local_…) — 데스크톱 앱이 여는 꼴. 다른 맥의 방은 안 열릴 수 있음."""
    s = os.environ.get('CLAUDE_CODE_HOST_SESSION_ID', '')
    return 'claude://code/continue?session=' + s if s.startswith('local_') else ''


def 올림(방, 글, 종류='답 필요', 재확인=False, 부모=''):
    if 종류 not in 종류들: sys.exit('종류 = ' + ' | '.join(종류들))
    if not 방.strip() or not 글.strip(): sys.exit('방 · 할 일 빈칸')
    차 = max([q.get('차례', 0) for q in 모두()] + [0]) + 1
    doc = {'차례': 차, '종류': 종류, '방': 방.strip(), '할일': 글.strip(), '답': '', '상태': '대기', '만든때': 지금(), '답한때': '', '처리한때': '', '메모': '', '재확인': 재확인,
           '계정': 계정(), '방주소': 방주소(), '확인때': '', '확인메모': ''}
    if 부모: doc['부모'] = 부모
    요청('POST', 길 + '?documentId=%d' % 차, {'fields': {k: 값(v) for k, v in doc.items()}})   # 같은 번호가 있으면 409 로 막힘
    return 차


def 찍음(목):
    for q in 목:
        print('[%s] %s%s · %s · %s%s%s\n  할 일: %s' % (상태(q), q['id'], ' (%s 의 리플)' % q['부모'] if q.get('부모') else '', q.get('종류'), q.get('방'), ' · 계정 ' + q['계정'] if q.get('계정') else '', ' · 방에서 재확인 필요' if q.get('재확인') else '', q.get('할일')))
        if q.get('답'): print('  답한때: %s\n  답: %s' % (q.get('답한때'), q['답']))
        if q.get('확인때'): print('  확인: %s %s' % (q['확인때'], q.get('확인메모', '')))
    if not 목: print('없음')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] in ('보기', '답') and len(a) <= 2:
        찍음([q for q in 모두() if (상태(q) == '확인대기' or (a[0] == '보기' and 상태(q) != '처리완료')) and (len(a) < 2 or a[1] in q.get('방', ''))])
    elif a and a[0] == '확인' and len(a) == 4:
        q = 하나(a[1])
        if 상태(q) != '확인대기': sys.exit('상태 「%s」 — 확인대기일 때만 확인' % 상태(q))
        if q.get('답한때') != a[2]: sys.exit('답이 바뀜(답한때 %s) — 새 답을 읽고 다시' % q.get('답한때'))
        씀(q, {'상태': '답변확인', '확인때': 지금(), '확인메모': a[3].strip()}); print('답변확인', a[1])
    elif a and a[0] in ('처리됨', '처리완료') and len(a) == 4 and a[3].strip():
        q = 하나(a[1])
        if 상태(q) not in ('확인대기', '답변확인'): sys.exit('상태 「%s」 — 답이 온 뒤에만 처리완료' % 상태(q))
        if q.get('답한때') != a[2]: sys.exit('답이 바뀜(답한때 %s) — 새 답을 읽고 다시' % q.get('답한때'))
        씀(q, {'상태': '처리완료', '처리한때': 지금(), '메모': a[3].strip()}); print('처리완료', a[1])
    elif a and a[0] == '올림' and len(a) in (3, 4):
        print('올림', 올림(*a[1:]))
    elif a and a[0] == '리플' and len(a) == 3 and a[2].strip():
        q = 하나(a[1])
        if q.get('부모'): sys.exit('%s 는 리플 — 큰 줄 번호 %s 에 다시' % (a[1], q['부모']))
        print('리플', 올림(q.get('방', ''), a[2], q.get('종류') or 종류들[0], 부모=q['id']), '→', a[1])
    elif a and a[0] == '고침' and len(a) == 3 and a[2].strip():
        q = 하나(a[1])
        if 상태(q) != '대기': sys.exit('상태 「%s」 — 답이 없을 때만 고침' % 상태(q))
        씀(q, {'할일': a[2].strip(), '재확인': False}); print('고침', a[1])
    else:
        sys.exit(__doc__)
