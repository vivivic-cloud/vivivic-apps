#!/usr/bin/env python3
"""드라이브 동기 폴더(서류관리 원본 — 거래처 차수 폴더) → 창고 `발주역입력_수입관리/_서류2026드라이브`
(발주역입력/수입관리.html 「거래처 보기」 가 나스 서류(_서류2026)와 같이 차수별 PO·CIPL 로 보임 · 누르면 드라이브 보기).

  python3 수입서류드라이브.py <연결.json> --안씀   # 셈만
  python3 수입서류드라이브.py <연결.json>          # 창고에 씀 → 다시 읽어 대조

- <연결.json> 의 "드라이브": [{"폴더": 동기 폴더 경로, "차수꼴": 정규식, "거래처": 영림원 등록 구매사명}] — 저장소 밖(~/.vivivic/수입서류연결.json).
- 「낱장꼴」(차수꼴 대신, 괄호 하나 = 차수 이름): 차수 폴더 없이 파일만 있는 폴더(YIJIAYI 「26년 수입」) — 파일 이름에서 차수·갈래(나스와 같은 PO·CIPL 낱말, 한 파일이 둘이면 둘 다).
- 드라이브는 **읽기만**(파일 이름 + 드라이브 앱이 붙인 파일 id 속성). 서류관리 원본·화면은 안 건드림.
- 갈래 = 서류관리 sync.gs `이름갈래_` 와 같은 낱말(⚠ 저쪽이 바뀌면 같이): order → PO · cipl → CIPL. 다른 갈래는 안 실음.
- 차수 폴더 밖 「분류전」 폴더의 PO·CIPL 도 이름 속 차수 번호로 그 차수에 붙임(분류전() 참고).
- 열기 = 서류관리와 같은 드라이브 보기 주소(drive.google.com/file/d/<id>/view) — 드라이브 권한 있는 계정만 열림.
"""
import sys, os, re, json, datetime, subprocess, hashlib, urllib.parse
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리
from 수입서류읽기 import 갈래

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류2026드라이브'


def 이름갈래(raw):   # vivivic-docs appsscript/sync.gs 이름갈래_ 앞부분 그대로(order·cipl 까지 가는 차례가 같아야 함)
    n = re.sub(r'(\.[a-z0-9]{2,5})\1+$', r'\1', re.sub(r'^TalkFile_+', '', raw, flags=re.I), flags=re.I).strip()
    if re.search(r'선하증권|\b(?:SH|H|M)?BL[-_ \t]*[A-Z0-9]{4,}|\bB\s*/\s*L\b|提单', n, re.I): return 'bl'
    if re.search(r'영수증|수령증|receipt', n, re.I): return 'receipt'
    if re.search(r'(?<![A-Za-z])PI(?![A-Za-z])|proforma|形式发票', n, re.I): return 'pi'
    if re.search(r'CI\s*[&＆和]\s*PL|CI\s*_?\s*PL\b|packing\s*list|装箱单|出货明细', n, re.I): return 'cipl'
    if re.search(r'70\s*%', n): return 'cipl'
    if re.search(r'合同|계약서|주문계약', n): return 'pi'
    if re.search(r'30\s*%', n): return 'pi'
    if re.search(r'상차|装[车車]|裝車|loading', n, re.I): return 'loading'
    if re.search(r'ordersheet|order\s*sheet|(?<![A-Za-z])PO(?![A-Za-z])|purchase\s*order|발주서|주문서', n, re.I): return 'order'
    return 'etc'


갈래표 = {'order': 'PO', 'cipl': 'CIPL'}


def 드라이브id(경로):
    r = subprocess.run(['xattr', '-p', 'com.google.drivefs.item-id#S', 경로], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else ''


번호꼴 = re.compile(r'(?:\(ZH\)\s*26-|AMT_ZH_26-|ING\s*26\s*-\s*|26-\d{3}-AMT-ZH-|ZH-26-)(\d{1,2})(?=20\d\d|\D|$)', re.I)   # 「ING26 -102026.06.18」 = 10차
md5 = lambda p: hashlib.md5(open(p, 'rb').read()).hexdigest()


def 분류전(s, 차수들):
    """12-18 사장님 「서류관리에 파일명 보고 중국폴더에서 찾아봐 있을거야」 — 차수 폴더 밖 「분류전」 폴더의 2026 PO·CIPL 을
    이름 속 차수 번호(AMT(ZH)26-1st · ZEHE-ING26 -1 · 26-0xx-AMT-ZH-NN …)로 그 차수에 붙임(폴더 없는 차수는 Zh-26-NN 로 만듦).
    같은 차수·갈래에 내용(md5)이 같은 파일이 이미 있으면 안 붙임(카톡 사본 (1) · _pdf 같은 겹침)."""
    뿌 = os.path.join(s['폴더'], '분류전')
    if not os.path.isdir(뿌): return
    번 = lambda 차: int(re.search(r'26-(\d+)', 차).group(1))
    본 = {}
    for f in sorted(os.listdir(뿌)):
        p = os.path.join(뿌, f); g = 갈래표.get(이름갈래(f)); m = 번호꼴.search(f)
        if not g or not m or not os.path.isfile(p): continue
        n = int(next(x for x in m.groups() if x))
        c = next((c for c in 차수들 if 번(c['차수']) == n), None)
        if not c: c = {'차수': f'Zh-26-{n:02d}', 'PO': [], 'CIPL': []}; 차수들.append(c)
        키 = (n, g)
        if 키 not in 본: 본[키] = {md5(os.path.join(s['폴더'], x['경로'])) for x in c[g]}
        h = md5(p)
        if h in 본[키]: continue
        본[키].add(h)
        c[g].append({'이름': '분류전/' + f, '경로': os.path.relpath(p, s['폴더']), '드라이브': 드라이브id(p)})
    윗분류전(s, 차수들)


def 윗분류전(s, 차수들):
    """12-23 사장님 「넣어줘」(제헤우드 4차 CI&PL) — 중국 폴더 바로 밑 「분류전」. 그 갈래가 아예 빈 차수만 채움 · 여럿이면 가장 나중에 고친 파일 하나."""
    뿌 = os.path.join(os.path.dirname(s['폴더']), '분류전')
    if not os.path.isdir(뿌): return
    후보 = {}
    for f in os.listdir(뿌):
        p = os.path.join(뿌, f); g = 갈래표.get(이름갈래(f)); m = 번호꼴.search(f)
        if g and m and os.path.isfile(p): 후보.setdefault((int(m.group(1)), g), []).append(p)
    for c in 차수들:
        for g in ('PO', 'CIPL'):
            ps = 후보.get((int(re.search(r'26-(\d+)', c['차수']).group(1)), g))
            if c[g] or not ps: continue
            p = max(ps, key=os.path.getmtime)
            c[g].append({'이름': '분류전/' + os.path.basename(p), '경로': os.path.relpath(p, s['폴더']), '드라이브': 드라이브id(p)})


def 낱장(s):
    차 = {}
    for f in sorted(os.listdir(s['폴더'])):
        p = os.path.join(s['폴더'], f); m = re.search(s['낱장꼴'], f, re.I)
        if not m or f.startswith('~$') or not os.path.isfile(p): continue
        c = 차.setdefault(m.group(1), {'차수': m.group(1), 'PO': [], 'CIPL': []})
        for g in set(갈래(f)) & {'PO', 'CIPL'}: c[g].append({'이름': f, '경로': f, '드라이브': 드라이브id(p)})
    return [차[k] for k in sorted(차)]


def 모으기(설정):
    거래처 = {}
    for s in 설정['드라이브']:
        if s.get('낱장꼴'): 거래처[s['거래처']] = 낱장(s); continue
        꼴 = re.compile(s['차수꼴'], re.I); 차수들 = []
        for d in sorted(os.listdir(s['폴더'])):
            위 = os.path.join(s['폴더'], d)
            if not os.path.isdir(위) or not 꼴.match(d): continue
            c = {'차수': d, 'PO': [], 'CIPL': []}
            for 뿌, _, 파일들 in os.walk(위):
                for f in sorted(파일들):
                    g = 갈래표.get(이름갈래(f))
                    if not g: continue
                    p = os.path.join(뿌, f)
                    c[g].append({'이름': os.path.relpath(p, 위), '경로': os.path.relpath(p, s['폴더']), '드라이브': 드라이브id(p)})
            차수들.append(c)
        분류전(s, 차수들)
        번호 = lambda c: int(re.search(r'26-(\d+)', c['차수']).group(1))
        거래처[s['거래처']] = sorted(차수들, key=번호)
    return 거래처


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    거래처 = 모으기(json.load(open(a[0], encoding='utf-8')))
    for 거, 줄 in 거래처.items():
        없 = sum(1 for c in 줄 for g in ('PO', 'CIPL') for x in c[g] if not x['드라이브'])
        print(f'{거}: 차수 {len(줄)} · PO {sum(len(c["PO"]) for c in 줄)} · CIPL {sum(len(c["CIPL"]) for c in 줄)} · id 없음 {없}')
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
