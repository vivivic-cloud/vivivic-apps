#!/usr/bin/env python3
"""나스 공유 링크(2026년 수입발주 폴더) → 창고 `발주역입력_수입관리/_서류2026`
(발주역입력/수입관리.html 「거래처 보기」가 읽기만 하고 거래처 박스에 차수별로 보임).

  python3 수입서류읽기.py <연결.json> --안씀   # 셈만(창고 안 건드림)
  python3 수입서류읽기.py <연결.json>          # 창고에 씀 → 다시 읽어 같은지 대조

- 나스는 공유 링크의 목록 API(SYNO.FolderSharing.List)로 **이름만** 읽는다. 내려받기·바꾸기 없음. 소유자(사람 이름) 칸은 묻지 않는다.
- <연결.json> = {"나스": 주소, "공유": 공유 id, "뿌리폴더": 경로, "연결": {"영림원 등록 구매사명": ["차수 폴더 약칭", ...]}}
  — 나스 주소·업무 값이라 저장소 밖(~/.vivivic/수입서류연결.json)에만 둔다(공개 저장소).
- 차수 폴더 = 이름이 `26-숫자3-약칭`(가운데 _ 도) 으로 시작하는 폴더. 그 안 파일 전부(하위 폴더 포함, 경로는 차수 폴더 아래부터만 — 위 폴더 이름은 안 실음).
- 사진·영상·압축·임시 파일은 서류가 아니라 뺀다.
"""
import sys, re, json, datetime, http.cookiejar, urllib.request, urllib.parse
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류2026'
나스 = 공유 = 뿌리폴더 = ''   # main 에서 설정 파일로 채움
뺄파일 = re.compile(r'(^~\$|^Thumbs\.db$|^\.DS_Store$|\.(jpe?g|png|gif|heic|bmp|webp|mp4|mov|avi|zip|rar|7z|tmp|ini)$)', re.I)
차수꼴 = re.compile(r'^26-(\d{3})[-_]([A-Za-z&]+?)(?:\d|-|\s|\(|$)')

열기 = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


def 세션():
    열기.open(f'{나스}/sharing/{공유}').read()
    열기.open(f'{나스}/fsdownload/{공유}/' + urllib.parse.quote(뿌리폴더.split('/')[1])).read()


def 목록(경로):
    몸 = urllib.parse.urlencode({'api': 'SYNO.FolderSharing.List', 'method': 'list', 'version': '2', 'offset': '0', 'limit': '5000',
        'action': '"enum"', 'filetype': '"all"', 'folder_path': json.dumps(경로, ensure_ascii=False), '_sharing_id': json.dumps(공유)}).encode()
    d = json.loads(열기.open(f'{나스}/fsdownload/webapi/entry.cgi', 몸).read())
    if not d.get('success'): raise SystemExit(f'✗ 나스 목록 못 읽음 {경로} {d.get("error")}')
    return d['data']['files']


def 걷기(경로, 앞=''):
    for f in 목록(경로):
        이름 = f['name']
        yield 앞 + 이름, f['isdir']
        if f['isdir']: yield from 걷기(f['path'], 앞 + 이름 + '/')


def 모으기(연결):
    약칭들 = {a.lower(): 거 for 거, 줄 in 연결.items() for a in 줄}
    세션()
    전부 = list(걷기(뿌리폴더))
    차수 = {}   # 폴더 경로 → {차수, 약칭, 파일[]}
    for p, d in 전부:
        if not d: continue
        m = 차수꼴.match(p.split('/')[-1].strip())
        if m and m.group(2).lower() in 약칭들: 차수[p] = {'차수': p.split('/')[-1].strip(), '번호': m.group(1), '약칭': m.group(2), '파일': []}
    for p, d in 전부:
        if d or 뺄파일.search(p.split('/')[-1]): continue
        위 = max((k for k in 차수 if p.startswith(k + '/')), key=len, default=None)   # 가장 안쪽 차수 폴더
        if 위: 차수[위]['파일'].append(p[len(위) + 1:])
    거래처 = {거: [] for 거 in 연결}
    for c in sorted(차수.values(), key=lambda c: c['번호']):
        for 거, 줄 in 연결.items():
            if c['약칭'].lower() in (a.lower() for a in 줄): 거래처[거].append({'차수': c['차수'], '파일': sorted(c['파일'])})
    return 거래처, len(전부)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    global 나스, 공유, 뿌리폴더
    설정 = json.load(open(a[0], encoding='utf-8'))
    나스, 공유, 뿌리폴더, 연결 = 설정['나스'], 설정['공유'], 설정['뿌리폴더'], 설정['연결']
    거래처, 전체 = 모으기(연결)
    for 거, 줄 in 거래처.items(): print(f'{거}: 차수 {len(줄)} · 파일 {sum(len(c["파일"]) for c in 줄)}')
    print(f'나스 2026년 이름 {전체}개 읽음')
    if '--안씀' in sys.argv: return
    값 = {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '거래처': 거래처}
    크 = len(json.dumps(값, ensure_ascii=False).encode()); assert 크 < 900_000, 크
    t = 토큰()
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit',
        {'writes': [{'update': {'name': f'{뿌리}/{창고}/{문서}', 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 문서)}', None, t)
    if 값풀기(받['fields']['거래처']) != 거래처: print('✗ 창고 값이 읽은 목록과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {창고}/{문서} ({크} 바이트) · 다시 읽어 같음')


if __name__ == '__main__': main()
