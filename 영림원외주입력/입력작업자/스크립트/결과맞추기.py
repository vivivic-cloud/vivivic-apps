"""보드/엣지 매입현황 「영림원보내기」 줄 상태 맞추기 — 폼 문서 상태 → 공개 `발주역입력_영림원폼/{거래처}.결과` (폼 v305 · v307 넘긴 줄만).

사장님 11-20 「영림원에서 영림원 등록 대기중 되면 얘도 대기중되고 영림원 입력완료되면 얘도 입력완료되고 이렇게」
폼 `bdResSync`·`bdClsPub`(영림원외주입력.html) 와 **같은 셈**을 터미널에서 한다 — 폼 창이 안 열려 있어도 맞게.
⚠ 폼의 셈(bdEntries·bdDocOf·bdResOf·bdClsPub)을 바꾸면 여기도 같이 바꾼다.

쓰는 법(입력 작업자 — `bd` 칸 있는 분류·자재·구매단가 문서의 status 를 바꿀 때마다 그 직후):
  python3 결과맞추기.py            모든 거래처 맞춤(바뀐 칸만 씀) · 끝에 「어긋남 0」
  python3 결과맞추기.py 양지데코   그 거래처만
  python3 결과맞추기.py 보기       쓰지 않고 어긋난 칸만 보임
v313(11-20) 공정흐름 사본도: `발주역입력_영림원폼/_공정흐름` = 공정흐름(erp_flows) 완료 이름(폼 bdFlowPub 와 같은 셈)
  → 발주역입력/영림원품목등록 공정흐름 드롭(로그인 없는 기기). **흐름 status 를 바꾼 뒤에도 이 스크립트를 돌린다.**
v315(11-21) 구매+가공품목: `_가공품목_{거래처}.결과.{열쇠}.{원장분류|원장|공정|공정흐름|분류|자재}` = 폼 mixResSync 같은 셈(bd.출처 「구매+가공품목」·거래처·열쇠·단계 문서)
  + 완료 사본 `_자재`(erp_materials 완료) · `_공정`(erp_processes 완료) = 폼 bdCopyPub 같은 셈 → 보드매입현황 「구매+가공품목」 이 로그인 없을 때 실시간으로 받음.
  **자재·분류·공정·공정흐름 status 를 바꾼 뒤에도 이 스크립트를 돌린다.**
v376(11-28) 영림원품목등록 보내기 결과도: `발주역입력_영림원품목등록_보내기/{이름}`(조각 `/제품/*`) `결과` = 폼 yinResSync(창고·워크센터등록·품목·BOM·품목별공정흐름·소요자재·외주계약) ·
  iwResSync(워크센터) · mixResSync(재공품) 같은 셈 → 영림원품목등록 잠금·상태 칩(로그인 없는 기기). `python3 결과맞추기.py 영림원품목등록` = 이것만.
  **품목·BOM·공정흐름·소요자재·워크센터·외주계약·창고·재공품 status 를 바꾼 뒤에도 이 스크립트를 돌린다.**
토큰 = 작업자표.py. 출력엔 거래처·열쇠·단계·상태만(단가·토큰 안 적음).
"""
import json, os, sys, time, urllib.request, urllib.parse, urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import 작업자표 as 표

DB = 표.DB
BD = 'artifacts/vivivic-4b7ef/public/data/발주역입력_영림원폼'
SEP = ' > '
ST = {'대기': '대기', '수정대기': '대기', '진행중': '진행중', '완료': '완료', '오류': '오류'}
STAGES = ['분류', '자재', '구매단가']


# ───── Firestore REST 값 ⇄ 파이썬 ─────
def dec(v):
    if 'stringValue' in v: return v['stringValue']
    if 'integerValue' in v: return int(v['integerValue'])
    if 'doubleValue' in v: return v['doubleValue']
    if 'booleanValue' in v: return v['booleanValue']
    if 'nullValue' in v: return None
    if 'timestampValue' in v: return v['timestampValue']
    if 'mapValue' in v: return {k: dec(x) for k, x in (v['mapValue'].get('fields') or {}).items()}
    if 'arrayValue' in v: return [dec(x) for x in (v['arrayValue'].get('values') or [])]
    return None


def enc(v):
    if v is None: return {'nullValue': None}
    if isinstance(v, bool): return {'booleanValue': v}
    if isinstance(v, int): return {'integerValue': str(v)}
    if isinstance(v, float): return {'doubleValue': v}
    if isinstance(v, dict): return {'mapValue': {'fields': {k: enc(x) for k, x in v.items()}}}
    if isinstance(v, list): return {'arrayValue': {'values': [enc(x) for x in v]}}
    return {'stringValue': str(v)}


def req(method, url, body=None):
    h = {'Authorization': 'Bearer ' + 표.token(), 'Content-Type': 'application/json'}
    r = urllib.request.Request(url, json.dumps(body).encode() if body is not None else None, h, method=method)
    with urllib.request.urlopen(r, timeout=60) as x:
        return json.load(x)


def q(p): return urllib.parse.quote(p, safe='/')


def col(path):
    out, tok = [], ''
    while True:
        j = req('GET', DB + q(path) + '?pageSize=300' + ('&pageToken=' + urllib.parse.quote(tok) if tok else ''))
        for d in j.get('documents') or []:
            o = {k: dec(v) for k, v in (d.get('fields') or {}).items()}
            o['id'] = d['name'].rsplit('/', 1)[1]
            out.append(o)
        tok = j.get('nextPageToken')
        if not tok: return out


def bd_docs():   # 거래처 문서·_가공품목_ = 담당자 전용 칸(돈자리.py), 나머지 = 공개 자리
    import 돈자리
    돈 = [dict({k: dec(v) for k, v in (d.get('fields') or {}).items()}, id=d['id']) for d in 돈자리.앞모음('영림원폼_')]
    return [d for d in col(BD) if 돈자리.문서길(BD + '/' + d['id']) == BD + '/' + d['id']] + 돈


def fp(*segs):   # 칸 경로 — 모든 조각을 `` 로 감쌈
    return '.'.join('`' + s.replace('\\', '\\\\').replace('`', '\\`') + '`' for s in segs)


# ───── 폼 셈 그대로 ─────
def tr(v): return str('' if v is None else v).strip()
def cls_path(r): return SEP.join(tr(r.get(k)) for k in ('big', 'mid', 'name'))
def pur_key(r): return '|'.join(tr(r.get(k)) for k in ('vendor', 'code', 'from'))
def gone(r): return bool(r.get('ylwGone') and r.get('status') == '완료')
def bd_path(c):
    a = [tr(c.get(k)) for k in ('대분류', '중분류', '소분류')]
    return SEP.join(a) if any(a) else ''
def live(d): return [r for r in (d.get('보내기') or {}).get('줄') or [] if isinstance(r, dict) and r.get('상태') == '보냄']


def old_key(r):   # bdOld — 오류 아닌 것 먼저, 그다음 만든 때 늦은 것 먼저(폼 sort 와 같은 차례)
    return ((r.get('status') == '오류'), [-ord(ch) for ch in str(r.get('createdAt') or '')])


def first(rows): return sorted(rows, key=old_key)[0] if rows else None


def own(r, vn):   # 폼 v544 bdOwn — 같은 거래처 + 출처 「보드/엣지 매입현황」 또는 출처 없음(구매+가공품목 문서는 빼냄)
    b = r.get('bd')
    return isinstance(b, dict) and b.get('거래처') == vn and (not b.get('출처') or b.get('출처') == '보드/엣지 매입현황')


def doc_of(key, vn, e, data):
    a = data[key]
    mine = lambda r: own(r, vn) and r['bd'].get('열쇠') == e.get('key')   # 폼 v544 bdOwn — 출처 「보드/엣지 매입현황」(없음 포함)만
    if key == 'classes':
        p = SEP.join([e['vals']['big'], e['vals']['mid'], e['vals']['name']])
        m = first([r for r in a if r.get('kind') == '자재' and cls_path(r) == p])
        if m: return m
        return first([r for r in a if r.get('kind') == '자재' and r.get('status') == '오류' and isinstance(r.get('bd'), dict)
                      and own(r, vn) and any(k in e['keys'] for k in (r['bd'].get('열쇠') if isinstance(r['bd'].get('열쇠'), list) else [r['bd'].get('열쇠')]))])
    if key == 'materials':
        cd, nm = tr(e['vals']['code']), tr(e['vals']['name'])
        m = first([r for r in a if mine(r)])
        if m: return m
        if cd:
            for r in a:
                if r.get('status') == '완료' and not gone(r) and tr(r.get('code')) == cd and tr(r.get('name')) == nm: return r
        return None
    k = pur_key(e['vals'])
    hi = e.get('hi')
    return first([r for r in a if pur_key(r) == k and (r.get('status') != '오류' or mine(r))]) \
        or first([r for r in a if mine(r) and r['bd'].get('이력') == hi])   # 폼 v312 품번으로 못 찾으면 줄 열쇠로


def res_of(dd, mat=False):
    if not dd: return None
    o = {'상태': ST.get(dd.get('status'), '대기'), '이유': str(dd.get('agentNote') or '')[:300] if dd.get('status') == '오류' else '',
         '때': str(dd.get('doneAt') or dd.get('updatedAt') or dd.get('createdAt') or '')}
    if mat: o['자재번호'] = tr(dd.get('code'))
    return o


def sent_keys(vn, data):   # 폼 bdSentKeys(v307) — 등록대기로 넘긴 줄 열쇠 = bd 문서(거래처 같음)의 열쇠
    o = set()
    for k in ('classes', 'materials', 'purprices'):
        for r in data[k]:
            b = r.get('bd')
            if not own(r, vn): continue   # 폼 v544
            x = b.get('열쇠')
            for y in (x if isinstance(x, list) else [x]):
                if y is not None: o.add(y)
    return o


def want(d, data):
    """{열쇠: {단계: 결과}} — 폼 bdResSync 의 R · v307 넘긴 줄만(사장님 11-20 「입력폼 신호는 대기 입력을 했을때 부터 받아오는거야」)"""
    R = {}
    sent = sent_keys(d['id'], data)
    def put(k, st, v):
        if v and k in sent: R.setdefault(k, {})[st] = v
    g, order = {}, []
    for r in live(d):
        c = r.get('분류') or {}
        p = bd_path(c)
        if p not in g:
            g[p] = {'keys': [], 'vals': {'big': tr(c.get('대분류')), 'mid': tr(c.get('중분류')), 'name': tr(c.get('소분류'))}}
            order.append(p)
        g[p]['keys'].append(r.get('열쇠'))
    for p in order:
        v = res_of(doc_of('classes', d['id'], g[p], data))
        for k in g[p]['keys']: put(k, '분류', v)
    for r in live(d):
        m = r.get('자재등록') or {}
        e = {'key': r.get('열쇠'), 'vals': {'code': tr(m.get('자재번호')), 'name': tr(m.get('자재명'))}}
        put(r.get('열쇠'), '자재', res_of(doc_of('materials', d['id'], e, data), True))
        u = r.get('구매단가등록') or {}
        e = {'key': r.get('열쇠'), 'vals': {'vendor': tr(u.get('구매거래처')), 'code': tr(u.get('품번')), 'from': tr(u.get('적용시작일'))}}
        put(r.get('열쇠'), '구매단가', res_of(doc_of('purprices', d['id'], e, data)))
    return R


def diff(d, R):
    """[(열쇠, 단계, 새 값|None=지움, 옛 값)] — 바뀐 칸 + 보낼 줄인데 문서가 없어진 단계(v304)·안 넘긴 줄(v307)"""
    old = d.get('결과') if isinstance(d.get('결과'), dict) else {}
    out = []
    for k, sts in R.items():
        for st, v in sts.items():
            o = (old.get(k) or {}).get(st) if isinstance(old.get(k), dict) else None
            if o != v: out.append((k, st, v, o))
    for r in live(d):
        k = r.get('열쇠'); o = old.get(k)
        if not isinstance(o, dict): continue
        for st in STAGES:
            if o.get(st) and not (R.get(k) or {}).get(st): out.append((k, st, None, o.get(st)))
    return out


def write(vn, ch):
    mask, fields = [], {}
    for k, st, v, _ in ch:
        mask.append(fp('결과', k, st))
        if v is not None: fields.setdefault('결과', {}).setdefault(k, {})[st] = v
    body = {'fields': {n: enc(x) for n, x in fields.items()}}
    import 돈자리
    url = DB + q(돈자리.문서길(BD + '/' + vn)) + '?currentDocument.exists=true&' + '&'.join('updateMask.fieldPaths=' + urllib.parse.quote(m) for m in mask)
    req('PATCH', url, body)


def cls_pub(docs, data, dry):   # 폼 bdClsPub — _분류.영림원
    cd = next((x for x in docs if x['id'] == '_분류'), None)
    if not cd: return 0
    rows = []
    for r in data['classes']:
        if r.get('kind') == '자재' and r.get('status') == '완료' and not gone(r):
            c = r.get('ylwCode')
            rows.append({'대분류': tr(r.get('big')), '중분류': tr(r.get('mid')), '소분류': tr(r.get('name')), '코드': '/'.join(c) if isinstance(c, list) else tr(c)})
    rows.sort(key=lambda x: x['대분류'] + '\t' + x['중분류'] + '\t' + x['소분류'])
    old = (cd.get('영림원') or {}).get('줄')
    if old is not None and sorted(json.dumps(x, ensure_ascii=False, sort_keys=True) for x in old) == sorted(json.dumps(x, ensure_ascii=False, sort_keys=True) for x in rows):
        return 0
    if not dry:
        body = {'fields': {'영림원': enc({'줄': rows, '올린때': time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime()), '출처': '입력폼 품목대중소분류정의(자재·완료)'})}}
        req('PATCH', DB + q(BD + '/_분류') + '?currentDocument.exists=true&updateMask.fieldPaths=' + urllib.parse.quote(fp('영림원')), body)
    return 1


def flow_rows(flows):   # 폼 bdFlowRows — 공정흐름 완료·ylwGone 아님, createdAt 차례
    out, seen = [], set()
    for r in sorted((r for r in flows if r.get('status') == '완료' and not gone(r) and tr(r.get('name'))),
                    key=lambda r: (str(r.get('createdAt') or ''), tr(r.get('name')))):
        n = tr(r.get('name'))
        if n not in seen: seen.add(n); out.append(n)
    return out


def flow_pub(docs, data, dry):   # 폼 bdFlowPub (v313) — _공정흐름 = 영림원품목등록 공정흐름 드롭(로그인 없을 때)
    rows = flow_rows(data['flows'])
    cd = next((x for x in docs if x['id'] == '_공정흐름'), None)
    if cd and cd.get('줄') == rows: return 0
    if not dry:
        body = {'fields': {'줄': enc(rows), '올린때': enc(time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())), '출처': enc('입력폼 공정흐름유형등록(완료)')}}
        req('PATCH', DB + q(BD + '/_공정흐름'), body)   # 없으면 만듦 · 통째
    return 1


MIX_PRE, MIX_SRC = '_가공품목_', '구매+가공품목'
MIX_ST = ['원장분류', '원장', '공정', '공정흐름', '분류', '자재', '구매단가']   # 폼 MIX_ST(v365)
MIX_KEY = {'원장분류': 'classes', '원장': 'materials', '공정': 'processes', '공정흐름': 'flows', '분류': 'classes', '자재': 'materials', '구매단가': 'purprices'}


def mix_doc(st, vn, k, data):   # 폼 mixDoc
    rows = []
    for x in data[MIX_KEY[st]]:
        b = x.get('bd')
        if not isinstance(b, dict) or b.get('출처') != MIX_SRC or b.get('거래처') != vn or (b.get('단계') or '') != st: continue
        y = b.get('열쇠')
        if (k in y) if isinstance(y, list) else (y == k): rows.append(x)
    return first(rows)


def mix_stage_doc(st, vn, r, data):   # 폼 mixStageDoc (v316) — 이 줄이 넘긴 문서만
    return mix_doc(st, vn, r.get('열쇠'), data)


def mix_pub(docs, data, dry):   # 폼 mixResSync — 바뀐 칸만 · 문서 없어진 단계 지움
    n = 0
    for d in docs:
        if not d['id'].startswith(MIX_PRE) or not isinstance((d.get('보내기') or {}).get('줄'), list): continue
        vn, old, ch = d['id'][len(MIX_PRE):], d.get('결과') if isinstance(d.get('결과'), dict) else {}, []
        for r in d['보내기']['줄']:
            if not isinstance(r, dict) or r.get('상태') != '보냄': continue
            k = r.get('열쇠')
            for st in MIX_ST:
                doc = mix_stage_doc(st, vn, r, data)
                if st == '구매단가' and not doc: continue   # 손으로 넣은 완료 단가 칸(폼 mixPurHand)은 폼이 관리 — 여기선 지우지 않음
                v = res_of(doc)
                o = (old.get(k) or {}).get(st) if isinstance(old.get(k), dict) else None
                if o != v: ch.append((k, st, v, o))
        for k, st, v, o in ch:
            print('%s  %s  %s: %s → %s' % (d['id'], str(k).replace('\t', ' ').strip(), st, (o or {}).get('상태', '없음'), (v or {}).get('상태', '지움')))
        if ch and not dry: write(d['id'], ch)
        n += len(ch)
    return n


def mat_rows(a):   # 폼 bdMatRows
    out, seen = [], set()
    for r in a:
        if r.get('status') != '완료' or gone(r) or not tr(r.get('code')): continue
        p = [tr(x) for x in str(r.get('small') or '').split(SEP)]
        out.append({'자재번호': tr(r.get('code')), '자재명': tr(r.get('name')), '규격': tr(r.get('spec')), '기준단위': tr(r.get('unit')), '품목자산분류': tr(r.get('asset')),
                    '대분류': p[0] if len(p) == 3 else '', '중분류': p[1] if len(p) == 3 else '', '소분류': p[2] if len(p) == 3 else tr(r.get('small'))})
    out.sort(key=lambda x: x['자재번호'])
    res = []
    for x in out:
        if x['자재번호'] in seen: continue
        seen.add(x['자재번호']); res.append(x)
    return res


def copy_pub(docs, data, dry):   # 폼 bdCopyPub — _자재 · _공정 (다를 때만 통째)
    n = 0
    for name, rows, src in (('_자재', mat_rows(data['materials']), '입력폼 자재등록(완료)'), ('_공정', flow_rows(data['processes']), '입력폼 공정등록(완료)')):
        cd = next((x for x in docs if x['id'] == name), None)
        if cd and cd.get('줄') == rows: continue
        n += 1
        print(name + (' 다름' if dry else ' 올림'))
        if not dry:
            body = {'fields': {'줄': enc(rows), '올린때': enc(time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime())), '출처': enc(src)}}
            req('PATCH', DB + q(BD + '/' + name), body)
    return n


# ───── v376(11-28) 영림원품목등록 보내기 결과 — 폼 yinResSync · iwResSync · mixResSync(재공품) 같은 셈 ─────
# 사장님 11-28 「모든 부분에서 실제 완료 상황 좀 보게 만들어」 — 입력폼 창이 안 열려 있어도 영림원품목등록 회색 잠금·상태 칩이 따라오게.
# 자리 = 발주역입력_영림원품목등록_보내기/{이름} 머리 + /{이름}/제품/{조각} (폼 nwAssemble · nwPub — 결과는 그 열쇠의 조각 문서, 외주계약 = 머리)
NW = 'artifacts/vivivic-4b7ef/public/data/발주역입력_영림원품목등록_보내기'
YIN_SRC = '영림원품목등록'
YIN_KEY = {'창고': 'warehouses', '워크센터등록': 'workcenters', '품목': 'items', 'BOM': 'boms', '품목별공정흐름': 'itemflows',
           '소요자재': 'itemmats', '외주계약': 'contracts', '워크센터': 'itemwcs'}   # 워크센터 = 폼 iwResSync(12 워크센터 받기) · 나머지 = yinResSync
WIP_ST = ['원장분류', '원장', '공정', '공정흐름', '분류', '자재', '구매단가']   # 폼 MIX_ST(v365)
WIP_KEY = {'원장분류': 'classes', '원장': 'materials', '공정': 'processes', '공정흐름': 'flows', '분류': 'classes', '자재': 'materials', '구매단가': 'purprices'}


def nw_assemble(name, heads):   # 폼 nwAssemble — (줄, 열쇠→조각 자리, 머리 자리, 결과) | None
    M = heads.get(name)
    b = (M or {}).get('보내기') or {}
    if not b.get('나눔'): return None
    main = NW + '/' + name
    if name == '외주계약':
        return [{'열쇠': h.get('열쇠'), '상태': h.get('상태')} for h in (b.get('머리') or [])], {}, main, dict(M.get('결과') or {})
    P = {d['id']: d for d in col(main + '/제품')}
    rows, where, res = [], {}, {}
    for pid in b.get('제품들') or []:
        x = P.get(pid)
        if not x: continue
        for r in x.get('줄') or []:
            if isinstance(r, dict): rows.append(r); where[r.get('열쇠')] = main + '/제품/' + x['id']
        res.update(x.get('결과') or {})
    return rows, where, main, res


def nw_mine(a, k):   # 폼 yinMine · iwInMine
    return first([x for x in a if isinstance(x.get('bd'), dict) and x['bd'].get('출처') == YIN_SRC and x['bd'].get('열쇠') == k])


def wip_doc(a, st, k):   # 폼 mixDoc(vn = 영림원품목등록)
    rows = []
    for x in a:
        b = x.get('bd')
        if not isinstance(b, dict) or b.get('출처') != YIN_SRC or b.get('거래처') != YIN_SRC or (b.get('단계') or '') != st: continue
        y = b.get('열쇠')
        if (k in y) if isinstance(y, list) else (y == k): rows.append(x)
    return first(rows)


def nw_write(path, ch):   # ch = [(칸 경로 조각들, 값|None=지움)]
    mask, fields = [], {}
    for segs, v in ch:
        mask.append(fp(*segs))
        if v is not None:
            o = fields
            for s_ in segs[:-1]: o = o.setdefault(s_, {})
            o[segs[-1]] = v
    body = {'fields': {n: enc(x) for n, x in fields.items()}}
    req('PATCH', DB + q(path) + '?currentDocument.exists=true&' + '&'.join('updateMask.fieldPaths=' + urllib.parse.quote(m) for m in mask), body)


def nw_pub(data, dry):
    heads = {d['id']: d for d in col(NW)}
    n = 0
    for name in list(YIN_KEY) + ['재공품']:
        A = nw_assemble(name, heads)
        if not A: continue
        rows, where, main, res = A
        g = {}
        for r in rows:
            if r.get('상태') != '보냄': continue
            k = r.get('열쇠'); pth = where.get(k) or main
            if name == '재공품':
                for st in WIP_ST:
                    v = res_of(wip_doc(data[WIP_KEY[st]], st, k))
                    o = (res.get(k) or {}).get(st) if isinstance(res.get(k), dict) else None
                    if o != v:
                        g.setdefault(pth, []).append((('결과', k, st), v))
                        print('영림원품목등록 %s  %s  %s: %s → %s' % (name, str(k).replace('\t', ' ').strip(), st, (o or {}).get('상태', '없음'), (v or {}).get('상태', '지움')))
            else:
                v = res_of(nw_mine(data[YIN_KEY[name]], k)); o = res.get(k)
                if o != v:
                    g.setdefault(pth, []).append((('결과', k), v))
                    print('영림원품목등록 %s  %s: %s → %s' % (name, str(k).replace('\t', ' ').strip(), (o or {}).get('상태', '없음'), (v or {}).get('상태', '지움')))
        for pth, ch in g.items():
            n += len(ch)
            if not dry:
                for i in range(0, len(ch), 200): nw_write(pth, ch[i:i + 200])
    return n


def run(only=None, dry=False):
    data = {k: col('erp_' + k) for k in ('classes', 'materials', 'purprices', 'flows', 'processes')}
    yin = only is None or only == YIN_SRC   # v376
    if yin: data.update({k: col('erp_' + k) for k in set(YIN_KEY.values())})
    docs = bd_docs()
    vendors = sorted([d for d in docs if not d['id'].startswith('_') and isinstance((d.get('보내기') or {}).get('줄'), list)], key=lambda d: d['id'])
    left = 0
    for d in vendors:
        if only and d['id'] != only: continue
        ch = diff(d, want(d, data))
        if not ch: continue
        for k, st, v, o in ch:
            print('%s  %s  %s: %s → %s' % (d['id'], str(k).replace('\t', ' ').strip(), st, (o or {}).get('상태', '없음'), (v or {}).get('상태', '지움')))
        if dry: left += len(ch)
        else: write(d['id'], ch)
    c = cls_pub(docs, data, dry)
    if c: print('_분류.영림원 ' + ('다름' if dry else '올림'))
    f = flow_pub(docs, data, dry)
    if f: print('_공정흐름 ' + ('다름' if dry else '올림'))
    mx = mix_pub(docs, data, dry)
    cp = copy_pub(docs, data, dry)
    nw = nw_pub(data, dry) if yin else 0
    if not dry:   # 다시 읽어 확인
        docs = bd_docs()
        for d in docs:
            if d['id'].startswith('_') or not isinstance((d.get('보내기') or {}).get('줄'), list) or (only and d['id'] != only): continue
            left += len(diff(d, want(d, data)))
        if flow_pub(docs, data, True): left += 1
        left += mix_pub(docs, data, True) + copy_pub(docs, data, True) + (nw_pub(data, True) if yin else 0)
    else: left += (1 if f else 0) + mx + cp + nw
    print('어긋남 %d' % left)
    return left


if __name__ == '__main__':
    a = sys.argv[1:]
    dry = '보기' in a
    a = [x for x in a if x != '보기']
    sys.exit(1 if run(a[0] if a else None, dry) and not dry else 0)
