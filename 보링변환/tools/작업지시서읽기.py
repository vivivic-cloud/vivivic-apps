#!/usr/bin/env python3
"""보링작업지시서 읽기 (보링변환 v1.18.0 · 12-01)

「보링작업지시서양식 … .xlsx」 의 모든 시트를 읽어 제품(빨간 표기 자리 = 표 바로 위 제품명)마다
부속명 · 사이즈 · 수량 · 자재색상 줄을 뽑는다. 표 위치가 시트마다 달라 **칸 이름**으로 찾는다.

    python3 보링변환/tools/작업지시서읽기.py "<xlsx>"                 # 읽은 수만 센다 (안 씀)
    python3 보링변환/tools/작업지시서읽기.py "<xlsx>" --json 나갈.json  # 뽑은 것을 파일로
    python3 보링변환/tools/작업지시서읽기.py "<xlsx>" --올려            # 창고에 쓴다

창고 (artifacts/vivivic-4b7ef/public/data/)
  boring_order/목록   { 글: JSON {파일, 읽은때, 시트수, 제품:[…], 못읽음:[…]}, 올린때 }

· 표 머리 = 한 줄에 「보링작업」 또는 「부속명」 칸 + 오른쪽 6칸 안에 사이즈 칸(마감사이즈·사이즈·재단사이즈)
  + 사이즈 칸 오른쪽 3칸 안에 「수량」 이 든 칸(불량·작업 수량 제외 아님 — 처음 것).
  「자재색상」 칸이 머리 줄에 있으면 색상으로 가져온다.
· 제품명 = 머리 줄 위 4줄 · 부속 칸 왼쪽 1 ~ 오른쪽 2 칸에서 가장 가까운 글자
  (「…작업지시서」 · 「보링파일」 · 본사2611-24-07 같은 번호 · 날짜 · 출고 날짜만 있는 칸은 건너뜀).
  없으면 같은 칸 줄기 위 표의 제품을 잇는다(곡면보링 표 등). 그래도 없으면 못읽음.
· 줄 = 머리 아래부터, 부속 칸이 「※」 로 시작하거나 다음 표 머리·제품명 자리이거나 빈 줄 3개 연속이면 끝.
· 고른 것(단품명·부속명·분할)은 화면이 boring_order_pick/{id} 에 쓴다 · id = 시트@표머리칸.
· 업무 자료다 — 뽑은 json 을 저장소에 커밋하지 마라(공개 저장소). 저절로 돌리지 마라.
"""
import datetime, json, re, sys, time, urllib.request

import openpyxl

부속머리 = {'보링작업', '부속명', '작업', '구성'}
사이즈머리 = {'마감사이즈', '사이즈', '재단사이즈'}
색상머리 = {'자재색상', '자재'}
건너뜀 = re.compile(r'작업지시서|^보링파일$|^보링폴더명$|^[가-힣]{2}\d{4}-|^\d{1,2}/\d{1,2}\s*출고$|^PO넘버|^AMT$')
숫자 = re.compile(r'^-?\d+(\.\d+)?$')


def 글(v):
    if v is None:
        return ''
    if isinstance(v, datetime.datetime):
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return re.sub(r'\s+', ' ', str(v)).strip()


def 머리글(v):
    return re.sub(r'\s+', '', 글(v))


def 시트읽기(ws):
    칸 = {}
    for row in ws.iter_rows():
        for c in row:
            t = 글(c.value)
            if t:
                칸[(c.row, c.column)] = t
    표들 = []
    for (r, c), t in sorted(칸.items()):
        if 머리글(t) not in 부속머리:
            continue
        줄머리 = [(k, 머리글(칸.get((r, k)))) for k in range(max(1, c - 3), c + 12)]
        sc = next((k for k, h in 줄머리 if k > c and h in 사이즈머리), None)
        if sc is None or sc > c + 6:
            continue
        끝칸 = next((k for k, h in 줄머리 if k > c and '점검' in h), c + 12)
        qcs = [(k, h) for k, h in 줄머리 if c < k < 끝칸 and '수량' in h and '불량' not in h and '완료' not in h]
        qc = qcs[0][0] if qcs else None
        qh = qcs[0][1] if qcs else ''
        bc = next((k for k, h in qcs if h == '보링수량' and k != qc), None)
        cc = next((k for k, h in 줄머리 if h in 색상머리 and abs(k - c) <= 3), None)
        다음 = next((k for k, h in 줄머리 if k > sc and h), sc + 4)
        표들.append({'r': r, 'c': c, 'sc': sc, 'se': min(다음, sc + 3), 'qc': qc, 'qh': qh, 'bc': bc, 'cc': cc})
    머리자리 = {(t['r'], t['c']) for t in 표들}
    이름자리 = set()
    for t in 표들:
        t['이름'] = None
        for rr in range(t['r'] - 1, max(0, t['r'] - 5), -1):
            if 칸.get((rr, t['c'])) and 칸.get((rr, t['sc'])):
                break  # 위 줄이 앞 표의 부속 줄(부속+사이즈) — 같은 제품의 다음 표(곡면보링 등)
            for k in (t['c'], t['c'] - 1, t['c'] + 1, t['c'] + 2):
                v = 칸.get((rr, k))
                if v and not 건너뜀.search(v) and not re.fullmatch(r'[\d.\s/-]+', v):
                    t['이름'], t['이름칸'] = v, (rr, k)
                    break
            if t['이름']:
                break
        if not t['이름'] and not (칸.get((t['r'] - 1, t['c'])) or 칸.get((t['r'] - 2, t['c'])) and 칸.get((t['r'] - 2, t['sc']))):
            # 멀리(30줄) — 위 보링표 머리를 넘지 않고, 홀로 있는 글자(「품목」 표 위 제품명 등)
            for rr in range(t['r'] - 5, max(0, t['r'] - 31), -1):
                if any(x['c'] == t['c'] and x['r'] == rr for x in 표들):
                    break
                v = 칸.get((rr, t['c']))
                if (v and not v.startswith('※') and not 건너뜀.search(v) and not 숫자.match(v)
                        and not any(칸.get((rr, k)) for k in range(t['c'] + 1, t['c'] + 4))):
                    t['이름'], t['이름칸'], t['멀리'] = v, (rr, t['c']), True
                    break
        if t['이름']:
            이름자리.add(t['이름칸'])
    out, 못 = [], []
    앞 = {}  # 칸 줄기(c) → 앞 제품
    앞표 = {}
    for t in sorted(표들, key=lambda t: (t['c'], t['r'])):
        줄들, 빈, rr, 문제 = [], 0, t['r'] + 1, []
        if t['qc'] is None:
            문제.append('수량 칸을 못 찾음(머리: ' + ' · '.join(칸.get((t['r'], k), '') for k in range(t['sc'] + 1, t['sc'] + 4)) + ')')
        while rr <= ws.max_row:
            a = 칸.get((rr, t['c']), '')
            if a.startswith('※') or (rr, t['c']) in 머리자리 or (rr, t['c']) in 이름자리 or (rr, t['c'] - 1) in 이름자리:
                break
            if not a:
                빈 += 1
                if 빈 >= 4:
                    break
                rr += 1
                continue
            빈 = 0
            크기들 = [칸[(rr, k)] for k in range(t['sc'], t['se']) if 칸.get((rr, k))]
            크기 = 크기들[0] if 크기들 and not 숫자.match(크기들[0]) else '*'.join(x for x in 크기들 if 숫자.match(x))
            수량 = 칸.get((rr, t['qc']), '') if t['qc'] else ''
            if not 크기 and not 수량:
                break  # 부속 칸만 있는 줄(「완제품 재고」 같은 다른 글) — 표 끝
            줄들.append({'부속': a, '사이즈': 크기, '수량': 수량,
                       '색상': 칸.get((rr, t['cc']), '') if t['cc'] else '',
                       '비고': 칸.get((rr, t['bc']), '') if t['bc'] else '',
                       '칸': openpyxl.utils.get_column_letter(t['c']) + str(rr)})
            rr += 1
        자리 = openpyxl.utils.get_column_letter(t['c']) + str(t['r'])
        이름 = t['이름']
        이어 = False
        if not 이름 and t['c'] in 앞:
            이름, 이어 = 앞[t['c']], True
        if not 이름:
            못.append({'시트': ws.title, '칸': 자리, '왜': '제품명을 못 찾음', '줄수': len(줄들)})
            continue
        if 이어:
            for x in out:  # 같은 칸 줄기 위 표의 제품에 줄을 잇는다(곡면보링 표 등)
                if x is 앞표[t['c']]:
                    x['줄'] += 줄들
                    x['문제'] += 문제
            continue
        if not 줄들:
            문제.append('표 아래 줄이 없음')
        앞[t['c']] = 이름
        out.append({'시트': ws.title, '칸': 자리, '이름': 이름, '이어': 이어,
                    '이름칸': (openpyxl.utils.get_column_letter(t['이름칸'][1]) + str(t['이름칸'][0])) if not 이어 else '',
                    '색상칸': bool(t['cc']), '수량칸': t['qh'], '멀리': bool(t.get('멀리')), '줄': 줄들, '문제': 문제})
        앞표[t['c']] = out[-1]
    if not 표들:
        못.append({'시트': ws.title, '칸': '', '왜': '표 머리(보링작업·부속명 + 사이즈 + 수량)를 못 찾음', '줄수': 0})
    out.sort(key=lambda p: (int(re.sub(r'\D', '', p['칸'])), openpyxl.utils.column_index_from_string(re.sub(r'\d', '', p['칸']))))
    return out, 못


def 읽기(p):
    wb = openpyxl.load_workbook(p, data_only=True)
    제품, 못 = [], []
    for i, ws in enumerate(wb.worksheets):
        o, m = 시트읽기(ws)
        for x in o:
            x['시트번호'] = i
        제품 += o
        못 += m
    for i, x in enumerate(제품):
        x['id'] = (x['시트'] + '@' + x['칸']).replace('/', '／')   # 고른 것 열쇠 — 시트 이름 + 표 머리 칸(시트 차례가 바뀌어도 그대로)
    return {'파일': p.split('/')[-1], '읽은때': int(time.time() * 1000), '시트수': len(wb.worksheets),
            '시트': wb.sheetnames, '제품': 제품, '못읽음': 못}


KEY = 'AIzaSyB9X_hzd2D3goQ7oenK53Pz805P1c7oSqs'
DOCS = 'projects/vivivic-4b7ef/databases/(default)/documents'
PATH = 'artifacts/vivivic-4b7ef/public/data'


def 올리기(d):
    def 부르기(url, 몸, 토큰=None):
        머리 = {'Content-Type': 'application/json'}
        if 토큰:
            머리['Authorization'] = 'Bearer ' + 토큰
        rq = urllib.request.Request(url, data=json.dumps(몸).encode(), headers=머리)
        try:
            with urllib.request.urlopen(rq, timeout=60) as r:
                return r.status, json.loads(r.read() or b'{}')
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read() or b'{}')
    s, a = 부르기(f'https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={KEY}', {'returnSecureToken': True})
    if s != 200:
        sys.exit(f'들어가지 못했습니다 {s}')
    g = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    s, r = 부르기(f'https://firestore.googleapis.com/v1/{DOCS}:commit', {'writes': [{'update': {
        'name': f'{DOCS}/{PATH}/boring_order/목록', 'fields': {
            '글': {'stringValue': g}, '올린때': {'integerValue': str(int(time.time() * 1000))}}}}]}, a['idToken'])
    if s != 200:
        sys.exit(f'쓰기 실패 {s} {str(r)[:300]}')
    print(f'올렸습니다 · {len(g.encode())} 바이트')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit('작업지시서 xlsx 를 주십시오')
    d = 읽기(args[0])
    줄 = sum(len(x['줄']) for x in d['제품'])
    문제 = sum(1 for x in d['제품'] if x['문제'])
    print(f"시트 {d['시트수']} · 제품 {len(d['제품'])} · 부속 줄 {줄} · 못읽음 {len(d['못읽음'])} · 문제 있는 제품 {문제}")
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w') as fh:
            json.dump(d, fh, ensure_ascii=False, indent=1)
    if '--올려' in sys.argv:
        올리기(d)


if __name__ == '__main__':
    main()
