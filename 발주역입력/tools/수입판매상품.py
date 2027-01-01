"""수입판매상품.py — 수입 단품이 올해 실제로 어느 상품으로 팔렸나 → 창고 `_판매상품`.글 = {연도, 단품: {소문자 단품코드: [[상품코드, 상품명], …]}}(많이 팔린 차례)
1-1 사장님 「판매 중지 상품도 2026에 판매 내역이 있다면 등록해야 해」 · 「그로브침대 판매상품연결이 안되어있잖아」 — 지금 상품 구성만 보면 구성이 바뀐 상품(그로브 LK 가 BY_ 로)·판매중지 상품이 빠짐.
자료 = ~/벤더피아주문관리/<연도>/*.xlsx(고객 자료라 이 맥 밖으로 안 나감). 고객 칸은 읽지도 않고, 상품코드·상품명만 올림(판매 개수는 로그인 없이 읽히는 자리라 안 올림). 저절로 안 돎.
쓰는 법: python 수입판매상품.py 2026 [--씀]   ·   --시험"""
import sys, os, re, glob, json, collections, warnings
칸 = {'CS': 0, '상품코드': 7, '상품명': 8, '단품명': 9, '수량': 13}; 배송 = {'배송출발일': 47, '배송완료일': 48}
안올림 = re.compile(r'개인결제|협찬|기부|구세군|배송비|\*|님(?![가-힣])')   # 손님 이름이 든 상품명은 공용 창고에 안 올림
맞춤 = lambda s: re.sub(r'\s+', '', str(s or '')).lower()
줄인 = lambda s: re.sub(r'[^0-9a-z가-힣./*]', '', re.sub(r'\((사용x|사용안함|미니)\)', '', re.sub(r'(\d)/\d$', r'\1', 맞춤(s)))).replace('네추럴', '내추럴')   # 그 뒤 이름이 조금 바뀐 단품: 「1/2」→「1/3」(그로브) · 「-크림버치」→「_크림버치」(토리) · 「네추럴」(알베로)


def 세기(주문들, 단품들, 상품들):
    """주문들 = (CS, 상품코드, 상품명, 단품명, 수량) · 단품들 = (코드, 이름) · 상품들 = {소문자 상품코드: [단품코드]}"""
    표, 준 = collections.defaultdict(set), collections.defaultdict(set)
    for c, n in 단품들: 표[맞춤(n)].add(c); 준[줄인(n)].add(c)
    셈, 이름 = collections.defaultdict(collections.Counter), {}
    for cs, 상, 상명, 단명, 수 in 주문들:
        if not 상 or cs in ('AS', '취소', '반품') or 안올림.search(str(상명 or '')) or not (수 or 0) > 0: continue
        상 = str(상).strip(); 이름[상] = str(상명 or '').strip(); 든 = {c.lower() for c in 상품들.get(상.lower(), [])}
        for d in set(str(단명 or '').split('+')):
            코 = 표.get(맞춤(d)) or 준.get(줄인(d)) or set()
            if len(코) > 1: 코 = {c for c in 코 if c.lower() in 든}   # 이름이 같은 단품이 둘 = 그 상품 구성에 든 것만
            if len(코) == 1: 셈[next(iter(코)).lower()][상] += 수
    return {c: [[p, 이름[p]] for p, _ in s.most_common()] for c, s in 셈.items()}


def 시험():
    단 = [('GR_1', '그로브 LK 프레임 1/3'), ('BY_1', '비요크 1/3'), ('a', '같은 이름'), ('b', '같은 이름'), ('t', '(미니)토리 3단_크림')]
    주 = [(None, 'GR', '그로브', '그로브 LK 프레임 1/2+비요크 1/3', 2), ('AS', 'GR', '그로브', '그로브 LK 프레임 1/3', 9), ('취소', 'GR', '그로브', '비요크 1/3', 9), (None, 'S', '세트', '같은 이름', 1), (None, 'T', '토리', '토리 3단-크림', 3), (None, 'P', '홍*동님 개인결제', '비요크 1/3', 1)]
    assert 세기(주, 단, {'s': ['b']}) == {'gr_1': [['GR', '그로브']], 'by_1': [['GR', '그로브']], 'b': [['S', '세트']], 't': [['T', '토리']]}
    print('✓ 시험 통과')


def main():
    import openpyxl, 수입서류엑셀 as X
    warnings.filterwarnings('ignore'); 해 = next(a for a in sys.argv[1:] if re.fullmatch(r'20\d\d', a)); t = X.표(); 자 = X.창고.rsplit('/', 1)[0] + '/'
    글줄 = lambda c, h: [s.split('\t') for k, d in X.문서들읽기(자 + c, t).items() if k != '_정보' for s in d.get(h) or d.get('줄') or []]
    단품들 = [(r[0].strip(), r[1]) for r in 글줄('납품내역_단품목록', '단품') if len(r) > 1]
    상품들 = {r[0].strip().lower(): [c.strip() for c in re.split('[,+]', r[3])] for r in 글줄('납품내역_상품목록', '상품') if len(r) > 3}
    def 주문들():
        파일들 = sorted(glob.glob(os.path.expanduser(f'~/벤더피아주문관리/{해}/*.xlsx'))); assert 파일들, '주문 엑셀 없음'
        지난 = [f for m in (11, 12) for f in glob.glob(os.path.expanduser(f'~/벤더피아주문관리/{int(해) - 1}/{int(해) - 1}-{m}.xlsx'))]   # 지난해 끝에 주문받아 올해 나간 것
        for f in 파일들 + 지난:
            for s in openpyxl.load_workbook(f, read_only=True).worksheets:
                줄 = s.iter_rows(values_only=True); 머 = next(줄); assert all(머[i] == n for n, i in {**칸, **배송}.items()), f
                for r in 줄:
                    if f not in 지난 or any(re.match(f'(20)?{해[2:]}[-./]', str(r[i] or '')) for i in 배송.values()): yield tuple(r[i] for i in 칸.values())
    셈 = 세기(주문들(), 단품들, 상품들)
    쓰는 = set()   # 수입 서류에 이어진 단품만 올림
    for k, d in X.문서들읽기(X.창고, t).items():
        if k.startswith(X.문서): 쓰는 |= {c.lower() for r in d.get('줄') or [] for c in (r.get('단품') or {}).get('코드') or []}
        if k == '_단품연결': 쓰는 |= {c.lower() for v in d['명칭'].values() for c in v.get('코드들') or []}
    답 = {c: v for c, v in 셈.items() if c in 쓰는}; 글 = json.dumps({'연도': 해, '단품': 답}, ensure_ascii=False, separators=(',', ':'))
    print(f'수입 단품 {len(쓰는)} 가운데 {해}년에 팔린 단품 {len(답)}, 상품 {len({p for v in 답.values() for p, *_ in v})}, {len(글.encode())} 바이트'); assert len(글.encode()) < 900000
    if '--씀' in sys.argv:
        X.부름(f'https://firestore.googleapis.com/v1/{X.뿌리}:commit', {'writes': [{'update': {'name': f'{X.뿌리}/{X.창고}/_판매상품', 'fields': {'글': X.값싸기(글)}}}]}, t); print('✓ 창고에 씀')
    return 답


if __name__ == '__main__': 시험() if '--시험' in sys.argv else main()
