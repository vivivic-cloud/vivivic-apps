#!/usr/bin/env python3
"""나스 「비빅」 의 26년(수입) 폴더(맥에 붙은 드라이브) → 창고 `발주역입력_수입관리/_서류2026폴더`
사장님 12-24 「이를 기준으로 서류를 다시 정리하 여기에 없는 거래처는 분리해서 관리하는 것으로 … 이 폴더의 월별서류가 기준이야」
— 여기 있는 거래처 = 수입관리.html 첫 쪽 위 묶음, 없는 거래처 = 아래 묶음.

  python3 수입서류폴더.py <연결.json> --안씀   # 셈 + 못 가린 파일 보기
  python3 수입서류폴더.py <연결.json>          # 목록을 창고에 씀 → 다시 읽어 대조 (내용은 수입서류내용.py --거래처 …)
  python3 수입서류폴더.py --시험

- <연결.json> 의 "비빅폴더" = {"뿌리": 붙은 자리(예 /Volumes/…), "이름": 폴더 이름 앞글, "거래처": {"폴더 앞글[/하위]": 구매사명}}.
- 나스는 **읽기만**. 사본은 안 올림. 정산서·영수증·상자 라벨·AS 부품 목록·OLD 는 안 실음(기타 셈).
- 폴더에 없는 옛 서류(나스 2.수입발주·드라이브에서 온 것)는 안 지우고 `밖: 1` 로 같이 둠. 사본·드라이브 열기 길은 이름이 같으면 물려줌.
"""
import sys, os, re, json, datetime, unicodedata, urllib.parse, collections
from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리

창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_수입관리'
문서 = '_서류2026폴더'
갈래들 = ('PO', 'PI', 'CIPL', 'BL', 'CO')
엔 = lambda s: unicodedata.normalize('NFC', s)
코드꼴 = re.compile(r'(?<!\d)(2\d-\d{3})[-_ ]+([A-Za-z]+)[-_]+(\d+)', re.I)


def 갈래(경로):
    """차수 폴더 아래 경로 → 갈래들(못 가리면 [])"""
    *위, 이 = 경로.split('/'); 위글 = '/'.join(위); 확 = 이.rsplit('.', 1)[-1].lower()
    if 확 not in ('pdf', 'xls', 'xlsx', 'jpg') or re.search(r'정산서|(^|/)OLD(/|$)|면장정정|AS자재', 위글): return []
    if re.search(r'영수증|receipt|정산|통관자금|备[品件]|外箱|箱标|(^|[^A-Z])QR([^A-Z]|$)|AS ?PARTS|SPARE PART|贴纸|신청서|계획서|검수필요|확인용|确认用', 이, re.I): return []
    낱 = lambda w: re.search(r'(^|[^A-Z])(' + w + r')([^A-Z]|$)', 이)
    if 낱('CO') or re.search(r'FTA|K26MA346', 이): return ['CO']
    if 확 != 'jpg' and re.search(r'INV ?& ?P|CI ?[&,与_]* ?PL|明细|箱单|팩킹|패킹|정리표', 이) or 확 != 'jpg' and 낱('CI|PL'): return ['CIPL']
    if 낱('S?H?BL|BLCIPL') or re.search(r'BL-|提单|电放|(^|[^A-Za-z])hbl|XLT[A-Z]{2,3}\d{6}|텔렉스|TELEX', 이, re.I): return ['BL']
    if 확 == 'jpg': return []
    if 낱('PO') or re.search(r'HPC|ORDER PREPARATION|발주 ?집계', 이): return ['PO']
    if 낱('PI') or re.search(r'(^|/)[\d. ]*(PI|PO[_,]PI)\b', 위글): return ['PI']
    if '발주' in 이: return ['PO']
    if 확 == 'pdf' and re.match(r'(ING|SH) ?-.*SOF[A-Z]+\d+', 이): return ['BL']
    if not 위 and 코드꼴.match(이): return ['PO']   # 차수 폴더 바로 밑에 차수 이름뿐인 파일 = 발주서
    return ['CIPL'] if re.search(r'선적서류|출고서류|서류$', 위글) and 확 != 'pdf' else []


def 차수이름(거, 폴더, 하위차, 이름들):
    """폴더 이름에 26-NNN 번호가 없으면 파일 이름에서 찾아 앞에 — 벤더피아 구매발주와 맞추는 열쇠"""
    if 거 in ('HAPPYCO', 'HAIBAOTE'):
        m = re.search(r'(2\d-\d+)', 폴더) or re.search(r'(2\d-\d+)[次차]', ' '.join(이름들))
        return f'{"해피코" if 거 == "HAPPYCO" else "해보트"} {m[1]}차' if m else 폴더
    if not 하위차 and re.match(r'2\d-\d{3}', 폴더): return 폴더.strip()
    셈 = collections.Counter(f'{a}-{b.upper()}-{c}' for n in 이름들 for a, b, c in 코드꼴.findall(n) if not 하위차 or int(c) == int(하위차) or 거 == 'Sung-E')
    코 = 셈.most_common(1)[0][0] if 셈 else ''; 뒤 = re.sub(r'^\d{6}_' + re.escape(코) + '$', '', 폴더, flags=re.I) if not 하위차 else f'{하위차}차'
    return f'{코} ({뒤.strip()})' if 코 and 뒤.strip() else 코 or 폴더.strip() + (f' {하위차}차' if 하위차 else '')


def 금액뺌(이): return re.sub(r'[_ ]*(?:TT|[$￥¥]) ?(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d\d(?!\d))', '', 이)   # 파일 이름에 적힌 송금액(「…_TT1,234.50.xlsx」)은 창고에 안 씀


def 모으기(설정, 옛목록=None):
    """→ {거래처: [{차수, 기타, 갈래별 [{이름, 원(맥 경로 — 창고엔 안 씀)}]}]} · 못 가린 파일 이름들"""
    s = 설정['비빅폴더']; 뿌 = next((os.path.join(s['뿌리'], x) for x in os.listdir(s['뿌리']) if 엔(x).startswith(s['이름'])), None) if os.path.isdir(s['뿌리']) else None
    if not 뿌: raise SystemExit('✗ 나스 비빅 폴더가 이 맥에 안 붙어 있음')
    모 = collections.defaultdict(list); 모름 = set()
    for p, ds, fs in os.walk(뿌, onerror=lambda e: (_ for _ in ()).throw(e)):   # 못 읽는 폴더가 있으면 멈춤(서류가 사라진 것으로 보지 않게)
        ds[:] = sorted(d for d in ds if d[0] not in '@#.')
        for f in fs:
            if f.startswith(('~$', '.')) or f == 'Thumbs.db': continue
            q = os.path.join(p, f); r = 엔(os.path.relpath(q, 뿌))
            앞 = max((k for k in s['거래처'] if r.startswith(k)), key=len, default=None)
            if not 앞: 모름.add(r.split('/')[0]); continue
            거 = s['거래처'][앞]; 칸 = r.split('/')[1 + 앞.count('/'):]
            if len(칸) == 1 or 거 == 'HAIBAOTE': 칸 = ['', *칸]
            하 = re.match(r'(\d+)차', 칸[1]) or re.search(r'Delux-(\d+)', 칸[-1], re.I) if re.search(r'\d+차-\d+차|\d+,\d+차', 칸[0]) else None   # 여러 차수가 한 폴더(11차-19차 · 35,36차)
            모[거, 칸[0], 하[1] if 하 else ''].append(('/'.join(칸[1:]), q))
    if 모름: print('⚠ 연결.json 에 없는 폴더', sorted(모름))
    거래처, 못 = {}, []
    for (거, 폴, 하), 들 in sorted(모.items()):
        c = {'차수': 차수이름(거, 폴, 하, [x for x, _ in 들]), '기타': 0, **{g: [] for g in 갈래들}}
        for 이, q in sorted(들):
            gs = 갈래(이)
            if not gs: c['기타'] += 1; 못.append(f'{c["차수"]} | {이}')
            for g in gs: c[g].append({'이름': 금액뺌(이), '원': q})
        거래처.setdefault(거, []).append(c)
    for 거, 줄 in 거래처.items():
        assert len({c['차수'] for c in 줄}) == len(줄), ('같은 차수 이름', 거, [c['차수'] for c in 줄])
        옛 = (옛목록 or {}).get(거, []); 있 = {(g, x['이름'].split('/')[-1]): x for c in 줄 for g in 갈래들 for x in c[g]}
        for o in 옛:
            for g in 갈래들:
                for x in o.get(g) or []:
                    x = {**x, '이름': 금액뺌(엔(x['이름']))}   # 옛 목록엔 자모가 풀린 이름도 있음 — 안 맞추면 같은 파일이 「밖」 이 됨
                    새 = 있.get((g, x['이름'].split('/')[-1]))
                    if 새: 새.update({k: x[k] for k in ('사본', '드라이브') if x.get(k)}); continue
                    c = next((c for c in 줄 if c['차수'] == o['차수']), None) or next((c for c in 줄 if 코드꼴.match(o['차수']) and c['차수'].startswith(코드꼴.match(o['차수'])[0])), None)
                    if not c: c = {'차수': o['차수'], '기타': 0, **{h: [] for h in 갈래들}}; 줄.append(c)
                    c[g].append({'이름': x['이름'], **{k: x[k] for k in ('사본', '드라이브') if x.get(k)}, '밖': 1})
        줄.sort(key=lambda c: [int(n) for n in re.findall(r'\d+', c['차수'])][:3])
    return 거래처, 못


def 옛읽기(t):
    """지금 창고의 목록 — 이 문서가 있으면 그것, 없는 거래처는 옛 두 목록(나스 2.수입발주 · 드라이브)"""
    나 = {}
    for n in ('_서류2026', '_서류2026드라이브', 문서):
        try: d = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/' + urllib.parse.quote(창고 + '/' + n), None, t)
        except Exception as e:
            if str(e).startswith('404') and n == 문서: continue   # 처음 돌릴 때
            raise
        나.update(값풀기(d['fields']['거래처']))
    return 나


def 시험():
    assert 갈래('선적서류/HBL-SOFLYHQB0752100.pdf') == ['BL'] and 갈래('선적서류/SOFLYHQB1752100 _CI&PL_Re.pdf') == ['CIPL'] and 갈래('선적서류/CO-25-20#.pdf') == ['CO']
    assert 갈래('PO_HPC-25-17차 _20251128 (1201수정).pdf') == ['PO'] and 갈래('PI/26-073-CASO-04_ CS-ING09-1_가나4차.xlsx') == ['PI'] and 갈래('정산서/수입정산.pdf') == [] and 갈래('PI/계약금영수증 (1).pdf') == []
    assert 갈래('선적서류/ING第25-17次出货明细2025.12.30.xlsx') == ['CIPL'] and 갈래('선적서류/代理提单SHSF2611157.pdf') == ['BL'] and 갈래('선적서류/XLTKR26110370.pdf') == ['BL']
    assert 차수이름('HAPPYCO', '26-8 - HAPPYCO', '', []) == '해피코 26-8차' and 차수이름('DELUX', '260820(26-4차)', '', ['26-102-DELUX-04_CI,PL.xlsx']) == '26-102-DELUX-04 (260820(26-4차))'
    assert 갈래('선적서류/CO-S1.jpg') == ['CO'] and 갈래('PI/26-019-가-01_ PI20260305 _가나 1차 발주.xls') == ['PI'] and 갈래('PI/가나 2차 발주 _260325.xlsx') == ['PI']
    assert 갈래('선적서류/ING-SEAH SOFLYHQB0792102.pdf') == ['BL'] and 갈래('26-026-Gana-002 (다라 1차_1인).pdf') == ['PO']
    assert 금액뺌('PI/가 PI 20251207_TT1,234.50.xlsx') == 'PI/가 PI 20251207.xlsx' and 금액뺌('PO_TT-01.xlsx') == 'PO_TT-01.xlsx'
    assert 차수이름('Sung-E', '26-039-Sung-01 (가 26-1차)', '', []) == '26-039-Sung-01 (가 26-1차)'
    print('✓ 시험 통과')


def main():
    if '--시험' in sys.argv: return 시험()
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    if not a: print(__doc__); sys.exit(1)
    t = 토큰(); 거래처, 못 = 모으기(json.load(open(os.path.expanduser(a[0]), encoding='utf-8')), 옛읽기(t))
    for 거, 줄 in 거래처.items():
        print(f'{거}: 차수 {len(줄)} · ' + ' · '.join(f'{g} {sum(len(c[g]) for c in 줄)}' for g in 갈래들) + f' · 기타 {sum(c["기타"] for c in 줄)} · 폴더에 없는 옛 서류 {sum(1 for c in 줄 for g in 갈래들 for x in c[g] if x.get("밖"))}')
    if '--안씀' in sys.argv: print('\n'.join(['— 안 실은 파일', *못])); return
    값 = {'올린때': datetime.datetime.now().isoformat(timespec='seconds'), '거래처': {거: [{**c, **{g: [{k: v for k, v in x.items() if k != '원'} for x in c[g]] for g in 갈래들}} for c in 줄] for 거, 줄 in 거래처.items()}}
    크 = len(json.dumps(값, ensure_ascii=False).encode()); assert 크 < 900_000, 크
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'update': {'name': f'{뿌리}/{창고}/{문서}', 'fields': {k: 값싸기(v) for k, v in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(창고 + "/" + 문서)}', None, t)
    if 값풀기(받['fields']['거래처']) != 값['거래처']: print('✗ 창고 값이 읽은 목록과 다름'); sys.exit(3)
    print(f'✓ 창고에 씀 {문서} ({크} 바이트) · 다시 읽어 같음')


if __name__ == '__main__': main()
