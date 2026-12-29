#!/usr/bin/env python3
"""수입서류 발주서·CI 엑셀 속 제품 사진 → 수입관리 「단품매칭」 제품명 옆 작은 사진. 지금은 YIJIAYI 만.

  ~/.vivivic/venv/bin/python 수입제품사진.py ~/.vivivic/수입서류연결.json [--보기 <그림.png>] [--씀]   # 기본 = 셈만
  python3 수입제품사진.py --시험

사장님 12-26 「YIJIAYI 초반 발주서랑 CI 보면 제품명에 해당 사진 있는데 이사진 단품매칭에 제품명 별로 정리해서 사진 보기 만들어줘」 · 「크지않게 작게 형태만 알아볼정도면 된다」.
- 어느 줄 사진인지 = 엑셀 안 그림 자리. 제품 줄 하나에 든 그림, 또는 합친 칸에 든 그림만 씀(여러 줄에 그냥 걸친 그림 = 표를 찍은 화면이라 버림. 제품 줄 밖 = 도장·서명).
- 같은 제품이면 사진이 없는 서류에도 같은 사진: 이름 글에서 `종류()` = (물건, 크기, 색). 색·물건을 못 정하면 사진 없음.
- 한 종류에 사진이 여럿이면 한 줄짜리 > 다른 종류에 덜 쓰인 것(서류가 600 화이트 책장 그림을 400·800 에도 붙여 둠) > 이른 차수.
- 창고 `_제품사진_<거래처>` = {올린때, 사진:{번호: 작은 그림 data 글}, 명:{명키: 번호}}. 가격·표가 찍힌 그림은 올리지 않음 — 올리기 전에 `--보기` 로 눈으로 볼 것.
"""
import sys, os, re, io, json, time, base64, hashlib, posixpath, zipfile, collections, unicodedata, urllib.parse
from xml.etree import ElementTree as E

거래처 = 'YIJIAYI'
변 = 112   # 화면 56px 의 두 배
손 = {'nfe96a990c6fc1498': ('책장측면', '', '실버')}   # 3차 CI 「Side Frame Stainless Frame」 30개 = 발주서 책장 측면프레임 30개. 5차부터 같은 글은 행거 측면(200·150·230개)

XDR, A = '{http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing}', '{http://schemas.openxmlformats.org/drawingml/2006/main}'
R, S = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}', '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
엔 = lambda s: unicodedata.normalize('NFC', s)
맨 = lambda s: re.sub(r'\s+', '', str(s if s is not None else ''))


def 종류(명):
    s = 명.lower(); 있 = lambda 말: re.search(말, s)
    if 있(r'sample|spare part|bedside|tube|rod 340'): return None
    크 = next(iter(re.findall(r'(?<![\d*])(1600|1200|1000|800|600|400)(?!\d)', s)), '')
    색 = '올화이트' if 있(r'올 ?화이트|화이트 ?엣지|white ?/ ?white') else '블랙' if 있(r'블랙|black') else '화이트' if 있(r'화이트|white') else ''
    if 있(r'옷봉|hanging rod'): return ('옷봉', 크, '')
    if 있(r'측면 ?프레임|side frame'):
        철 = bool(있(r'철제|powder')); return ('책장측면', '', '화이트' if 철 else '실버') if 철 or 있(r'책장|book ?shelf') else ('행거측면', '', '')
    if 있(r'뮤[트프]선반|mute shelf'): return ('뮤트선반', 크, '')
    for 말, 물 in ((r'타공판|pegboard', '타공판'), (r'책상 ?상판|desk top', '상판'), (r'협탁|side table', '협탁'), (r'거실 ?선반|living room', '거실선반'), (r'바퀴형 서랍|rolling drawer', '바퀴서랍'),
                 (r'서랍형? ?행거|drawer system hanger', '서랍행거'), (r'코너 ?선반|corner shelf', '코너선반'), (r'corner type|코너 ?행거|코너 독립형', '코너행거'), (r'책장|bookshelf', '책장'),
                 (r'행거|system hanger', '행거'), (r'선반|shelf', '선반')):
        if 있(말): return (물, 크, 색) if 크 and 색 else None
    return None


def 관계(z, p):
    q = posixpath.join(posixpath.dirname(p), '_rels', posixpath.basename(p) + '.rels')
    if q not in z.namelist(): return {}
    return {e.get('Id'): e.get('Target')[1:] if e.get('Target').startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(p), e.get('Target'))) for e in E.fromstring(z.read(q))}


def 그림들(길, 시트):
    """시트 속 그림마다 (걸친 줄 [그림 높이의 15% 이상], 그림 바이트)"""
    z = zipfile.ZipFile(길); wr = 관계(z, 'xl/workbook.xml')
    p = next(wr[s.get(R + 'id')] for s in E.fromstring(z.read('xl/workbook.xml')).iter(S + 'sheet') if s.get('name') == 시트)
    sh, rel = E.fromstring(z.read(p)), 관계(z, p); fm = sh.find(S + 'sheetFormatPr'); 기 = float((fm.get('defaultRowHeight') if fm is not None else None) or 15)
    높 = {int(r.get('r')): 0 if r.get('hidden') == '1' else float(r.get('ht') or 기) for r in sh.iter(S + 'row')}; H = lambda r: 높.get(r, 기)
    for d in sh.iter(S + 'drawing'):
        dp = rel[d.get(R + 'id')]; dr = 관계(z, dp)
        for a in E.fromstring(z.read(dp)):
            f, t, 속 = a.find(XDR + 'from'), a.find(XDR + 'to'), [dr.get(b.get(R + 'embed')) for b in a.iter(A + 'blip')]
            if f is None or not 속: continue
            자 = lambda e: (int(e.find(XDR + 'row').text) + 1, int(e.find(XDR + 'rowOff').text) / 12700)
            r0, o0 = 자(f)
            if t is not None: r1, o1 = 자(t)
            else:
                r1, o1 = r0, o0 + int(a.find(XDR + 'ext').get('cy')) / 12700
                while o1 > H(r1): o1 -= H(r1); r1 += 1
            겹 = {r: (min(o1, H(r)) if r == r1 else H(r)) - (o0 if r == r0 else 0) for r in range(r0, r1 + 1)}; 합 = sum(v for v in 겹.values() if v > 0) or 1
            for m in 속:
                if m in z.namelist(): yield [r for r, v in 겹.items() if v / 합 >= .15], z.read(m)


def 고르기(붙은):
    """[(차례, 합침, 종류들, 번호)] → {종류: 번호}"""
    쓰임 = collections.defaultdict(set); 후 = collections.defaultdict(list)
    for 차, 합침, 종들, 번 in 붙은: 쓰임[번] |= set(종들)
    for 차, 합침, 종들, 번 in 붙은:
        for 종 in 종들: 후[종].append((합침, len(쓰임[번]), 차, 번))
    return {종: min(a)[-1] for 종, a in 후.items()}


def 작게(b):
    from PIL import Image, ImageChops
    im = Image.open(io.BytesIO(b)).convert('RGBA'); 흰 = Image.new('RGBA', im.size, 'white'); 흰.alpha_composite(im); im = 흰.convert('RGB')
    회 = im.convert('L'); 상 = ImageChops.difference(회, Image.new('L', 회.size, 회.getpixel((0, 0)))).point(lambda v: 255 if v > 8 else 0).getbbox()
    if 상: im = im.crop(상)
    im.thumbnail((변, 변), Image.LANCZOS); 점 = im.convert('L').histogram()
    if sum(점[200:]) > .9 * sum(점): im = im.point(lambda v: round(255 * (v / 255) ** 3))   # 흰 제품·흰 바탕 = 윤곽이 안 보여 진하게
    o = io.BytesIO(); im.save(o, 'JPEG', quality=72, optimize=True); return o.getvalue()


def 시험():
    assert 종류('모든랙 800 2단행거 블랙 /실버엣지 · modn_8B · 2-Tier System Hanger 800 Connector Type Black / Silver Edge') == 종류('2-Tier System Hanger 800 Connector Type BLACK') == ('행거', '800', '블랙')
    assert 종류('2-Tier System Hanger 800 Corner Type WHITE') == ('코너행거', '800', '화이트') and 종류('800 corner Shelf white') == ('코너선반', '800', '화이트')
    assert 종류('모든랙 800 2단 코너행거 독립형 블랙/실버엣지 · md_corB(선반) md_copB(프레임) · x') == ('코너행거', '800', '블랙')
    assert 종류('모든랙 400 책장 올 화이트 · 6-Tier System bookshelf 400 Steel Frame Connector Type White / White Edge')[2] == '올화이트'
    assert 종류('Side Frame Stainless Frame')[0] == '행거측면' and 종류('Side Frame White Powder Coating') == 종류('책장 측면프레임_ 철제 화이트 · Side Frame White Powder Coating Steel Frame')
    assert 종류('Drawer System Hanger 800 Connector Type WHITE')[0] == '서랍행거' and 종류('400 bookshelf with rolling drawer White /Silver Edge (KD)') == ('바퀴서랍', '400', '화이트')
    assert 종류('HANGER sample') is None and 종류('stainless steel tube 340*8mm') is None
    a, b, c = '행거블', '행거흰', '책장'
    assert 고르기([(1, True, [a, b], '함께'), (2, False, [b], '흰'), (3, False, [b], '흰2'), (1, False, [c, a, b], '돌려씀'), (4, False, [c], '책')]) == {a: '돌려씀', b: '흰', c: '책'}
    print('✓ 시험 통과')


def main():
    if '--시험' in sys.argv: return 시험()
    import openpyxl
    from 비빅품목등록읽기 import 부름, 토큰, 값싸기, 값풀기, 뿌리, 문서들읽기
    import 수입서류엑셀 as 엑
    길들 = {(c['차수'], 엔(이)): 길 for c in 엑.걷기(json.load(open(os.path.expanduser(sys.argv[1]), encoding='utf-8')))[거래처] for 이, 길 in c['엑셀']}
    t = 토큰(); 문 = 문서들읽기(엑.창고, t); v = 문[엑.문서 + 거래처]; 줄 = v['줄'] + [x for i in range(2, (v.get('조각') or 1) + 1) for x in 문[f'{엑.문서}{거래처}~{i}']['줄']]
    명들 = {x['단품']['명키']: x['단품']['명'] for x in 줄 if (x.get('단품') or {}).get('명키')}; 종 = {k: 손.get(k) or 종류(n) for k, n in 명들.items()}
    붙은, 그림, 곳, 버림 = [], {}, collections.defaultdict(set), 0
    for i, f in enumerate(v['파일들']):
        길 = 길들.get((f['차수'], 엔(f['파일'])))
        if not 길: print('  원본 못 찾음', f['차수'], f['파일']); continue
        if not 길.endswith('x'): continue
        ws = openpyxl.load_workbook(길, data_only=True)[f['시트']]; 글 = {r: ''.join(맨(c.value) for c in ws[r][:9]) for r in range(1, ws.max_row + 1)}; 번, r = {}, 0
        for x in (x for x in 줄 if x['f'] == i):   # 창고 줄 → 엑셀 줄 번호(앞 세 칸 글이 다 든 다음 줄)
            찾 = [맨(x['값'][h]) for h in f['열'][:3] if x['값'].get(h) and h not in (x.get('합') or [])]
            q = next((q for q in range(r + 1, ws.max_row + 1) if 찾 and all(a in 글[q] for a in 찾)), None)
            if not q: print('  엑셀 줄 못 찾음', f['차수'], 찾); continue
            r = q; 번[q] = (x.get('단품') or {}).get('명키')
        for 줄들, b in 그림들(길, f['시트']):
            걸 = [q for q in 줄들 if q in 번]
            if not 걸: continue
            합침 = len(걸) > 1
            if 합침 and not any(m.min_row <= 걸[0] and 걸[-1] <= m.max_row for m in ws.merged_cells.ranges): 버림 += 1; continue
            h = hashlib.md5(b).hexdigest()[:10]; 그림[h] = b; 곳[h].add((f['차수'], f['서류']))
            붙은.append((f['날짜'] or '9', 합침, [종[번[q]] for q in 걸 if 종.get(번[q])], h))
    골 = 고르기(붙은); 명 = {k: 골[j] for k, j in 종.items() if j in 골}; 쓴 = sorted(set(명.values()))
    사진 = {h: 'data:image/jpeg;base64,' + base64.b64encode(작게(그림[h])).decode() for h in 쓴}
    print(f'그림 {len(그림)}가지(여러 줄에 걸쳐 버린 자리 {버림}) · 쓴 사진 {len(쓴)} · 명키 {len(명)}/{len(명들)} · {sum(map(len, 사진.values()))} 바이트')
    print('차수마다 쓴 사진', dict(sorted(collections.Counter(min(곳[h]) for h in 쓴).items())))
    for n in sorted({명들[k] for k in 명들 if k not in 명}): print('  사진 없음', n[:90])
    if '--보기' in sys.argv:
        from PIL import Image, ImageDraw, ImageFont
        폰 = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc', 12); W = Image.new('RGB', (1500, (len(쓴) + 2) // 3 * 122), 'white'); d = ImageDraw.Draw(W)
        for i, h in enumerate(쓴):
            x, y = i % 3 * 500, i // 3 * 122; W.paste(Image.open(io.BytesIO(작게(그림[h]))), (x, y + 3))
            for j, n in enumerate(sorted({명들[k][:58] for k in 명 if 명[k] == h})[:8]): d.text((x + 118, y + 2 + j * 14), n, fill='black', font=폰)
        W.save(sys.argv[sys.argv.index('--보기') + 1])
    if '--씀' not in sys.argv: return
    값 = {'올린때': time.strftime('%Y-%m-%dT%H:%M:%S'), '사진': 사진, '명': 명}; 이름 = '_제품사진_' + 거래처
    부름(f'https://firestore.googleapis.com/v1/{뿌리}:commit', {'writes': [{'update': {'name': f'{뿌리}/{엑.창고}/{이름}', 'fields': {k: 값싸기(x) for k, x in 값.items()}}}]}, t)
    받 = 부름(f'https://firestore.googleapis.com/v1/{뿌리}/{urllib.parse.quote(엑.창고 + "/" + 이름)}', None, t)
    if {k: 값풀기(x) for k, x in 받['fields'].items()} != 값: print('✗ 창고 값이 다름'); sys.exit(3)
    print('✓ 창고에 씀', 이름)


if __name__ == '__main__': main()
