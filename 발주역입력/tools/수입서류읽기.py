#!/usr/bin/env python3
"""나스 공유 링크(2026년 수입발주 폴더) → 창고 `발주역입력_수입관리/_서류2026` + BL·CO 사본 Storage `imports/2026/`
(발주역입력/수입관리.html 「거래처 보기」가 읽기만 하고 거래처 박스에 차수별 PO·CIPL·BL·CO 로 보임 · BL·CO 는 눌러 염).

  python3 수입서류읽기.py <연결.json> --안씀   # 셈만(창고·Storage 안 건드림, 나스에서 안 받음)
  python3 수입서류읽기.py <연결.json>          # BL·CO 사본 올림 → 창고에 씀 → 다시 읽어 같은지 대조
  python3 수입서류읽기.py <연결.json> --목록만 # 사본은 안 올리고(나스에서 안 받음) 갈래 목록만 창고에 씀

- 나스는 공유 링크의 목록 API(SYNO.FolderSharing.List)로 이름을 읽고, **BL·CO 파일만** 받아(SYNO.FolderSharing.Download) Storage 에 사본을 둔다.
  나스는 바꾸지 않는다. 소유자(사람 이름) 칸은 묻지 않는다.
- <연결.json> = {"나스": 주소, "공유": 공유 id, "뿌리폴더": 경로, "연결": {"영림원 등록 구매사명": ["차수 폴더 약칭", ...]}}
  — 나스 주소·업무 값이라 저장소 밖(~/.vivivic/수입서류연결.json)에만 둔다(공개 저장소).
- 차수 폴더 = 이름이 `26-숫자3-약칭`(가운데 _ 도) 으로 시작하는 폴더. 그 안 파일(하위 폴더 포함, 경로는 차수 폴더 아래부터만 — 위 폴더 이름은 안 실음).
- 갈래 = 파일 이름(대문자 낱말)으로만 가림: PO · CIPL(CI·PL·CI&PL·팩킹리스트) · BL(BL·SBL·提单) · CO. 둘에 들면 둘 다. 못 가리는 파일은 안 실고 셈(기타)만.
- Storage 사본 = imports/2026/<차수번호>/<원경로 sha1 앞 16자>.<확장자> · 같은 이름이 이미 있으면 크기만 대조(덮어쓰기 막음).
"""
import sys, re, json, datetime, hashlib, http.cookiejar, urllib.request, urllib.parse, urllib.error
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류2026'
버킷 = 'vivivic-4b7ef.firebasestorage.app'
나스 = 공유 = 뿌리폴더 = ''   # main 에서 설정 파일로 채움
뺄파일 = re.compile(r'(^~\$|^Thumbs\.db$|^\.DS_Store$|\.(jpe?g|png|gif|heic|bmp|webp|mp4|mov|avi|zip|rar|7z|tmp|ini)$)', re.I)
차수꼴 = re.compile(r'^26-(\d{3})[-_]([A-Za-z&]+?)(?:\d|-|\s|\(|$)')
낱 = lambda w: re.compile(r'(^|[^A-Z])(' + w + r')([^A-Z]|$)')   # 대문자 낱말(앞뒤가 대문자 아님)
갈래꼴 = {
    'PO': [낱('PO')],
    'CIPL': [낱('CI|PL|CIPL'), re.compile(r'CI\s*[&,]\s*PL|BLCIPL|팩킹리스트')],
    'BL': [낱('S?BL'), re.compile(r'BLCIPL|提单')],
    'CO': [낱('CO')],
}
갈래들 = list(갈래꼴)
종류표 = {'pdf': 'application/pdf', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'png': 'image/png',
         'xls': 'application/vnd.ms-excel', 'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}

열기 = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))


def 갈래(이름):
    return [g for g in 갈래들 if any(r.search(이름) for r in 갈래꼴[g])]


def 세션():
    열기.open(f'{나스}/sharing/{공유}').read()
    열기.open(f'{나스}/fsdownload/{공유}/' + urllib.parse.quote(뿌리폴더.split('/')[1])).read()


def 목록(경로):
    몸 = urllib.parse.urlencode({'api': 'SYNO.FolderSharing.List', 'method': 'list', 'version': '2', 'offset': '0', 'limit': '5000',
        'action': '"enum"', 'filetype': '"all"', 'folder_path': json.dumps(경로, ensure_ascii=False), '_sharing_id': json.dumps(공유)}).encode()
    d = json.loads(열기.open(f'{나스}/fsdownload/webapi/entry.cgi', 몸).read())
    if not d.get('success'): raise SystemExit(f'✗ 나스 목록 못 읽음 {경로} {d.get("error")}')
    return d['data']['files']


def 받기(전경로):
    q = urllib.parse.urlencode({'dlink': '"' + 전경로.encode().hex() + '"', '_sharing_id': json.dumps(공유), 'api': 'SYNO.FolderSharing.Download',
        'version': '2', 'method': 'download', 'mode': 'download', 'stdhtml': 'false'})
    return 열기.open(f'{나스}/fsdownload/webapi/file_download.cgi/' + urllib.parse.quote(전경로.split('/')[-1]) + '?' + q).read()


def 걷기(경로, 앞=''):
    for f in 목록(경로):
        이름 = f['name']
        yield 앞 + 이름, f['isdir']
        if f['isdir']: yield from 걷기(f['path'], 앞 + 이름 + '/')


def 모으기(연결):
    세션()
    전부 = list(걷기(뿌리폴더))
    약칭들 = {a.lower() for 줄 in 연결.values() for a in 줄}
    차수 = {}   # 폴더 경로 → {차수, 번호, 약칭, 기타, 갈래별[]}
    for p, d in 전부:
        if not d: continue
        m = 차수꼴.match(p.split('/')[-1].strip())
        if m and m.group(2).lower() in 약칭들:
            차수[p] = {'차수': p.split('/')[-1].strip(), '번호': m.group(1), '약칭': m.group(2), '기타': 0, **{g: [] for g in 갈래들}}
    for p, d in 전부:
        if d: continue
        위 = max((k for k in 차수 if p.startswith(k + '/')), key=len, default=None)   # 가장 안쪽 차수 폴더
        if not 위: continue
        이름 = p.split('/')[-1]
        gs = 갈래(이름)
        if not gs:
            if not 뺄파일.search(이름): 차수[위]['기타'] += 1
            continue
        for g in gs: 차수[위][g].append({'이름': p[len(위) + 1:], '원': 뿌리폴더 + '/' + p})
    차례 = sorted(차수.values(), key=lambda c: c['번호'])
    거래처 = {거: [c for c in 차례 if c['약칭'].lower() in {a.lower() for a in 줄}] for 거, 줄 in 연결.items()}
    return 거래처, 차례, len(전부)


def 올리기(c, 원, t):
    """BL·CO 하나 → Storage 사본 경로. 원본은 나스에서 받기만."""
    끝 = 원.split('/')[-1]
    확 = 끝.rsplit('.', 1)[-1].lower() if '.' in 끝 else 'bin'
    이름 = f"imports/2026/{c['번호']}/{hashlib.sha1(원.encode()).hexdigest()[:16]}.{확}"
    몸 = 받기(원)
    u = f'https://storage.googleapis.com/upload/storage/v1/b/{버킷}/o?uploadType=media&ifGenerationMatch=0&name=' + urllib.parse.quote(이름, safe='')
    rq = urllib.request.Request(u, 몸, {'Authorization': f'Bearer {t}', 'Content-Type': 종류표.get(확, 'application/octet-stream')}, method='POST')
    try:
        urllib.request.urlopen(rq).read(); return 이름, 'new'
    except urllib.error.HTTPError as e:
        if e.code != 412: raise
    g = json.loads(urllib.request.urlopen(urllib.request.Request(f'https://storage.googleapis.com/storage/v1/b/{버킷}/o/' + urllib.parse.quote(이름, safe=''),
        headers={'Authorization': f'Bearer {t}'})).read())
    assert int(g['size']) == len(몸), ('이미 있는데 크기 다름', 이름)
    return 이름, 'same'


def main():
    global 나스, 공유, 뿌리폴더
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    설정 = json.load(open(a[0], encoding='utf-8'))
    나스, 공유, 뿌리폴더, 연결 = 설정['나스'], 설정['공유'], 설정['뿌리폴더'], 설정['연결']
    거래처, 차례, 전체 = 모으기(연결)
    쓰는 = [c for c in 차례 if any(c in 줄 for 줄 in 거래처.values())]
    for 거, 줄 in 거래처.items():
        print(f'{거}: 차수 {len(줄)} · ' + ' · '.join(f'{g} {sum(len(c[g]) for c in 줄)}' for g in 갈래들) + f' · 기타 {sum(c["기타"] for c in 줄)}')
    print(f'나스 2026년 이름 {전체}개 · 차수 {len(쓰는)} · 기타(못 가림) {sum(c["기타"] for c in 쓰는)} · BL·CO 파일 {sum(len(c["BL"]) + len(c["CO"]) for c in 쓰는)}')
    if '--안씀' in sys.argv: return
    t = 토큰(); 셈 = {'new': 0, 'same': 0}; 올린 = {}
    for c in ([] if '--목록만' in sys.argv else 쓰는):
        for x in c['BL'] + c['CO']:
            if x['원'] not in 올린:
                올린[x['원']], s = 올리기(c, x['원'], t); 셈[s] += 1
            x['사본'] = 올린[x['원']]
    print(f'Storage 사본 새로 {셈["new"]} · 이미 있음 {셈["same"]}')
    값 = {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '갈래': 갈래들,
         '거래처': {거: [{'차수': c['차수'], '기타': c['기타'], **{g: [{k: v for k, v in x.items() if k != '원'} for x in c[g]] for g in 갈래들}} for c in 줄]
                  for 거, 줄 in 거래처.items()}}
    크 = len(json.dumps(값, ensure_ascii=False).encode()); assert 크 < 900_000, 크
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit',
        {'writes': [{'update': {'name': f'{뿌리}/{창고}/{문서}', 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 문서)}', None, t)
    if 값풀기(받['fields']['거래처']) != 값['거래처']: print('✗ 창고 값이 읽은 목록과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {창고}/{문서} ({크} 바이트) · 다시 읽어 같음')


if __name__ == '__main__': main()
