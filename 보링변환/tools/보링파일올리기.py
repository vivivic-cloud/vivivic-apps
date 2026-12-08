#!/usr/bin/env python3
"""보링파일 올리기 (보링변환 v1.14.0 · 12-01 · 원본 폴더 바꿈 v1.23.0 · 12-08)

맥에 붙은 구글드라이브 「관리프로그램/보링파일정리/Skipper-1 (munna)」 폴더의 .bpp 를 **글자 그대로** 창고에 올린다.
(12-08 사장님 「연결된곳이 있다면 해제하고 이 새로운 경로의 파일 기준으로만 적용되게 해주세요」 — 옛 「관리프로그램/보링파일」 안 씀)
그림은 올리지 않는다 — 화면이 파일을 누를 때 그 자리에서 읽어 셈해 그린다.

    python3 보링변환/tools/보링파일올리기.py "<보링파일 폴더>"
    python3 보링변환/tools/보링파일올리기.py "<보링파일 폴더>" --볼것만     # 무엇이 바뀌었는지만 센다(안 씀)
    python3 보링변환/tools/보링파일올리기.py "<보링파일 폴더>" --지움       # 올린 뒤 목록에 없는 boring_bpp/<열쇠> 문서를 지운다

쓰는 곳 (artifacts/vivivic-4b7ef/public/data/)
  boring_bpp/<열쇠>       { 길, 글, 크기, 때 }      열쇠 = sha1(길) 앞 20자
  boring_bpp_list/목록    { 글: JSON [[길, 열쇠, 크기, 때], …], 수, 올린때 }
                          길 = 보링파일 폴더 밑에서부터 · NFC · '/' 로 잇는다

· 바뀐 파일(크기·고친때가 다른 것)만 다시 올린다. 목록은 맨 끝에 한 번 쓴다.
· 드라이브에서 사라진 파일은 목록에서 빠진다(속 문서는 남는다 — `--지움` 을 줄 때만 지운다).
· ⚠ 저절로 돌리지 마라(관리자 규칙 「저절로 도는 것을 만들지 마라」). 사장님이 말씀하실 때 사람이 돌린다.
· 이름없는 손님(익명)으로 들어간다. 열쇠는 보링변환.html 에 이미 있는 웹 열쇠다.
"""
import hashlib, json, os, sys, time, unicodedata, urllib.request

KEY = 'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs'
PROJECT = 'vivivic-4b7ef'
DOCS = f'projects/{PROJECT}/databases/(default)/documents'
BASE = f'https://firestore.googleapis.com/v1/{DOCS}'
PATH = 'artifacts/vivivic-4b7ef/public/data'


def 부르기(url, 몸=None, 토큰=None, 방법=None):
    머리 = {'Content-Type': 'application/json'}
    if 토큰:
        머리['Authorization'] = 'Bearer ' + 토큰
    rq = urllib.request.Request(url, data=None if 몸 is None else json.dumps(몸).encode(), headers=머리, method=방법)
    try:
        with urllib.request.urlopen(rq, timeout=60) as r:
            return r.status, json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b'{}')


def 걷기(뿌리):
    out = []
    for d, _, fs in os.walk(뿌리):
        for f in fs:
            if not f.lower().endswith('.bpp'):
                continue
            q = os.path.join(d, f)
            길 = unicodedata.normalize('NFC', os.path.relpath(q, 뿌리).replace(os.sep, '/'))
            st = os.stat(q)
            out.append((길, q, st.st_size, int(st.st_mtime * 1000)))
    return sorted(out)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    볼것만 = '--볼것만' in sys.argv
    if not args or not os.path.isdir(args[0]):
        sys.exit('보링파일 폴더를 주십시오')
    파일 = 걷기(args[0])

    s, d = 부르기(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}', {'returnSecureToken': True})
    if s != 200:
        sys.exit(f'들어가지 못했습니다 {s} {d}')
    토큰 = d['idToken']

    s, d = 부르기(f'{BASE}/{PATH}/boring_bpp_list/' + urllib.request.quote('목록'), 토큰=토큰)
    전 = {}
    if s == 200 and 'glob' not in d:
        try:
            for 길, 열쇠, 크기, 때 in json.loads(d['fields']['글']['stringValue']):
                전[길] = (크기, 때)
        except Exception:
            전 = {}

    바뀐 = [f for f in 파일 if 전.get(f[0]) != (f[2], f[3])]
    빠진 = set(전) - {f[0] for f in 파일}
    print(f'파일 {len(파일)} · 새로·바뀜 {len(바뀐)} · 빠짐 {len(빠진)}')
    if 볼것만:
        return

    쓰기 = []
    def 내보내기():
        if not 쓰기:
            return
        s, d = 부르기(f'{BASE}:commit', {'writes': 쓰기}, 토큰)
        if s != 200:
            sys.exit(f'쓰기 실패 {s} {str(d)[:300]}')
        쓰기.clear()

    for i, (길, q, 크기, 때) in enumerate(바뀐):
        with open(q, encoding='utf-8') as fh:
            글 = fh.read()
        열쇠 = hashlib.sha1(길.encode()).hexdigest()[:20]
        쓰기.append({'update': {'name': f'{DOCS}/{PATH}/boring_bpp/{열쇠}', 'fields': {
            '길': {'stringValue': 길}, '글': {'stringValue': 글},
            '크기': {'integerValue': str(크기)}, '때': {'integerValue': str(때)}}}})
        if len(쓰기) >= 200:
            내보내기()
            print(f'  {i + 1}/{len(바뀐)}')
    내보내기()

    목록 = [[길, hashlib.sha1(길.encode()).hexdigest()[:20], 크기, 때] for 길, _, 크기, 때 in 파일]
    글 = json.dumps(목록, ensure_ascii=False, separators=(',', ':'))
    쓰기.append({'update': {'name': f'{DOCS}/{PATH}/boring_bpp_list/목록', 'fields': {
        '글': {'stringValue': 글}, '수': {'integerValue': str(len(목록))},
        '올린때': {'integerValue': str(int(time.time() * 1000))}}}})
    내보내기()
    print(f'목록 {len(목록)}개 · {len(글.encode())} 바이트 · 다 올렸습니다')
    if '--지움' in sys.argv:
        새열쇠 = {x[1] for x in 목록}
        옛, pt = [], ''
        while True:
            s, d = 부르기(f'{BASE}/{PATH}/boring_bpp?pageSize=300&mask.fieldPaths=%60%EA%B8%B8%60' + ('&pageToken=' + pt if pt else ''), 토큰=토큰)
            if s != 200:
                sys.exit(f'옛 문서 읽기 실패 {s} {str(d)[:300]}')
            옛 += [x['name'] for x in d.get('documents', []) if x['name'].split('/')[-1] not in 새열쇠]
            pt = d.get('nextPageToken')
            if not pt:
                break
        for n in 옛:
            쓰기.append({'delete': n})
            if len(쓰기) >= 400:
                내보내기()
        내보내기()
        print(f'목록에 없는 옛 속 문서 {len(옛)}개 지웠습니다')


if __name__ == '__main__':
    main()
