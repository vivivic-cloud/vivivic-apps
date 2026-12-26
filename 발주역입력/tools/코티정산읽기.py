#!/usr/bin/env python3
"""코티퍼 월 정산 엑셀(나스 「비빅/거래처정산/2026년/N월/코티2026NN최종.xls」) 「거래처원장」 시트 → 창고 코티출고 에 없는 달만 더함(코티출고.html 이 읽음).

  코티정산읽기.py <달=파일> …          # 셈만 본다(창고 안 씀). 예: 2026-01=/…/코티202601최종.xls
  코티정산읽기.py <달=파일> … --씀     # 없는 달만 더하고, 다시 읽어 견줌
  코티정산읽기.py --시험

· 외출 = 출고 한 줄 · 외입 = 우리가 코티에 판 것(정산에서 빠짐) → 수량·금액을 마이너스로, 구분 「매입 공제」 · 반입 = 돌려보낸 것(마이너스) · 입금 줄은 뺌(잔액 셈에만 씀).
· 맞춤: 줄마다 잔액이 앞줄에서 이어짐 · 줄 합 = 월계 = 「일별」 시트 「합 계(V-)」 · 달 끝 잔액 = 다음 달 전기이월. 하나라도 다르면 멈춘다.
· 정산할 때 손으로 더한 줄(날짜 = 엑셀 날짜 · 계정 빈칸 · 수량 없음, 예 「현금보상」)도 한 줄로 넣음.
· ⚠ 비고(적요)에 고객 이름·지역·운송장 번호가 있다 → 담당자칸.돈칸 에 넣어 열린 자리에는 빈칸으로만 둔다.
· 실행 = ~/.vivivic/venv/bin/python (xlrd). 나스는 읽기만.
"""
import sys, os, re, datetime, unicodedata

칸 = ['출고일', '구분', '제품명', '규격', '수량', '단가', '금액', '비고', '원본 파일']


def 수(v):
    t = re.sub(r'[\s,*]', '', str(v))
    return float(t) if t else None


def 글(v): return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', str(v))).strip()
def 수글(x): return f'{x:,.0f}' if x == int(x) else f'{x:,}'


def 원장(달, 줄들, 파일):
    """「거래처원장」 줄(11칸) → (문서, 전기이월, 끝 잔액)"""
    낸, 이월, 잔, 월계, 매출, 매입 = [], None, None, None, 0, 0
    for r in 줄들:
        날, 계정, 품, 규, 적 = map(글, r[:5]); q, p, 출, 입, 세, 끝 = map(lambda v: 수(v) if re.search(r'\d', str(v)) else None, r[5:11])
        if '전 기 이 월' in 품: 이월 = 잔 = 끝; continue
        if 날.startswith('월계'): 월계 = (출 or 0, 끝); break
        if isinstance(r[0], float) and 품: 날, 계정 = (datetime.date(1899, 12, 30) + datetime.timedelta(r[0])).strftime('%y.%m.%d'), 계정 or '외출'   # 손으로 더한 줄(엑셀 날짜, 계정 빈칸)
        m = re.fullmatch(r'(\d\d)\.(\d\d)\.(\d\d)', 날)
        if not m: assert not any((날, 계정, 품)) or 이월 is None, ('모르는 줄', 달, r); continue
        assert f'20{m[1]}-{m[2]}' == 달, ('다른 달 줄', 달, 날)
        assert 계정 in ('외출', '반입', '외입', '입금'), ('모르는 계정', 달, 계정)
        부호 = 1 if 계정 in ('외출', '반입') else -1   # 반입 = 수량·금액이 이미 마이너스
        돈 = (출 if 부호 > 0 else 입) or 0
        잔 += 부호 * (돈 + (세 or 0))
        assert abs(잔 - 끝) < 1, ('잔액이 안 이어짐', 달, 날, 품, 잔, 끝)
        if 계정 == '입금': continue
        덧 = re.search(r'\[(.*)\]$', 품)   # 품명 끝 [고객/지역] = 비고로(품명은 누구나 읽는 자리)
        if 덧: 품 = 품[:덧.start()].strip()
        assert 품 and (abs(q * p - 돈) < 1 if None not in (q, p) else q is None or not 돈), ('수량×단가 ≠ 금액', 달, 날, 품)
        if 부호 > 0: 매출 += 돈
        else: 매입 += 돈
        낸.append({'v': [f'{int(m[2])}월 {int(m[3])}일', {'외출': '출고', '외입': '매입 공제'}.get(계정, 계정), 품, 규, '' if q is None else 수글(부호 * q), '' if p is None else 수글(p), '' if p is None and q is not None else 수글(부호 * 돈), ' · '.join(filter(None, [덧 and 덧[1], 적])), 파일]})
    assert 월계 and abs(월계[0] - 매출) < 1 and abs(월계[1] - 잔) < 1, ('월계와 다름', 달, 월계, 매출, 잔)
    return {'달': 달, '칸': 칸, '줄': 낸}, 이월, 잔, 매출 - 매입


def 읽기(달, 길):
    import xlrd
    w = xlrd.open_workbook(길); s = w.sheet_by_name('거래처원장')
    줄 = lambda s: [[s.cell_value(r, c) if c < s.ncols else '' for c in range(max(11, min(s.ncols, 40)))] for r in range(s.nrows)]
    d, 이월, 잔, 합 = 원장(달, [r[:11] for r in 줄(s)], 글(os.path.basename(길)))
    일별 = [[수(c) for c in r if re.search(r'\d', str(c))][-1] for r in 줄(w.sheet_by_name('일별')) if any(re.fullmatch(r'합\s*계\(V-\)', 글(c)) for c in r)]
    assert len(일별) == 1 and abs(일별[0] - 합) < 1, ('일별 시트 합계와 다름', 달, 일별, 합)
    return d, 이월, 잔, 합


def main():
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import 로앤출고읽기 as 로앤, 담당자칸
    from urllib.parse import quote
    달들, 앞 = {}, None
    for a in sorted(x for x in sys.argv[1:] if '=' in x):
        달, 길 = a.split('=', 1); assert re.fullmatch(r'20\d\d-(0[1-9]|1[0-2])', 달), 달
        d, 이월, 잔, 합 = 읽기(달, 길)
        이어 = 앞 is None or abs(앞 - 이월) < 1
        print(달, '줄', len(d['줄']), f'· 합계(VAT별도) {합:,.0f}', '' if 이어 else f'⚠ 앞달 끝 잔액 {앞:,.0f} ≠ 전기이월 {이월:,.0f}')
        assert 이어, '달 사이 잔액이 안 이어짐'
        달들[달], 앞 = d, 잔
    if '--씀' not in sys.argv or not 달들: return
    api, 토큰 = 'https://firestore.googleapis.com/v1/', 담당자칸.토큰()
    로앤.부름(api + quote(담당자칸.뿌리, safe='/()') + ':commit', {'writes': [w for m, d in 달들.items() for w in 담당자칸.쓸것('코티출고', m, d, 로앤.값싸기, True)]}, 토큰)
    for m, d in 달들.items():
        for w in 담당자칸.쓸것('코티출고', m, d, 로앤.값싸기):
            assert 로앤.부름(api + quote(w['update']['name'], safe='/()'), None, 토큰)['fields'] == w['update']['fields'], ('다시 읽은 값이 다름', m)
    print('창고에 더하고 다시 읽어 같음:', sorted(달들))


def 시험():
    줄 = lambda *a: list(a) + [''] * (11 - len(a))
    밑 = [줄('26.01.01', '', '< 전 기 이 월 >', '', '', '', '', '', '', '', '*****1,100'),
         줄('26.01.02', '외출', '가', '', '이름', 2.0, 100.0, 200.0, '', 20.0, 1320.0), 줄('26.01.03', '입금', '', '', '코티퍼', '', '', '', 1100.0, '      ', 220.0),
         줄('26.01.04', '외입', '$나', '', ' ', ' 1', ' 100', '', ' 100', ' 10', ' 110'), 줄('월계:26.01', '', '', '', '', '', '', 200.0, 1200.0, 10.0, 110.0)]
    d, 이, 잔, 합 = 원장('2026-01', 밑, 'f')
    assert (이, 잔, 합) == (1100, 110, 100) and [r['v'][1:2] + r['v'][4:8] for r in d['줄']] == [['출고', '2', '100', '200', '이름'], ['매입 공제', '-1', '100', '-100', '']]
    밑[1][10] = 1321.0
    try: 원장('2026-01', 밑, 'f')
    except AssertionError: print('됨')
    else: raise SystemExit('잔액이 틀린데 안 멈춤')


if __name__ == '__main__':
    시험() if '--시험' in sys.argv else main()
