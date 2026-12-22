#!/usr/bin/env python3
"""에이엠티 「곡면,신제품등 그외가공」 거래명세표 PDF(월별 1~2개) → 창고(Firestore) 발주역입력_에이엠티가공 에 달마다 문서 하나.

쓰는 법(pdfplumber 가 있는 ~/.vivivic/venv/bin/python 으로):
  에이엠티가공읽기.py "<곡면,신제품등 그외가공 폴더>" --안씀                 # 셈만 본다
  에이엠티가공읽기.py "<폴더>" --안씀 --json <파일>                          # 읽은 것을 JSON 으로(검토용, 저장소에 넣지 마라)
  에이엠티가공읽기.py "<폴더>"                                                # 읽고 창고에 씀(파일별 합이 총합계와 다르면 안 씀)

· 월·일 빈칸 = 위 줄에서 이어받음(파일마다 새로) — 2월 샘플은 「일」 칸이 없어 「2월」 만.
· PO NO. = 품목 글자 안 「본사YYMM-NN-NN」「PO#본사YYMM-NN-NN(임시)」 를 떼어 냄. 나머지 품목 글자 = 제품명 그대로(합치지 않음).
· 1월 샘플 = 단가 칸 없음 → 빈칸. 2월 샘플 = 「금액」 이 단가, 「단가총액」 이 금액. 「-」 는 그대로 둠(0 아님).
· 품목 없는 줄(「-」 만 있는 띄움 줄 · 「신제품 가공(…)」 갈래 글)은 목록에 안 넣음.
"""
import sys, os, re, glob, json, datetime
import 로앤출고읽기 as 로앤   # 창고 쓰기·NFC·수 같이 씀

NFC, 수 = 로앤.NFC, 로앤.수
칸 = ['출고일', '제품명', 'PO NO.', '작업 종류', '수량', '단가', '금액', '비고', '원본 파일']
발주 = re.compile(r'\s*/?\s*(?:PO#)?((?:본사|ING)\d{4}-[^\s()]+(?:\(임시\))?)\s*$')
빈뺌 = lambda s: re.sub(r'\s', '', s)


def 한파일(f):
    import pdfplumber
    이름 = NFC(os.path.basename(f)); 자리 = None; 월 = 일 = ''; 줄 = []; 총 = None
    with pdfplumber.open(f) as pdf:
        for pi, pg in enumerate(pdf.pages):
            for tb in pg.extract_tables():
                for r in tb:
                    r = [NFC(' '.join((c or '').split())) for c in r]; k = [빈뺌(c) for c in r]
                    if k[0] == '월' and '품목' in k:
                        자리 = {re.sub(r'\(.*?\)', '', x): i for i, x in enumerate(k) if x}; continue
                    if 자리 is None: continue
                    if k[0].startswith('총합계'):
                        총 = next((수(x) for x in k[1:] if 수(x) is not None), None); continue
                    칸값 = lambda n: r[자리[n]] if n in 자리 else ''
                    if 빈뺌(칸값('월')).isdigit(): 월 = 빈뺌(칸값('월'))
                    if 빈뺌(칸값('일')).isdigit(): 일 = 빈뺌(칸값('일'))
                    품 = 칸값('품목')
                    if not 품: continue
                    m = 발주.search(품)
                    if '단가총액' in 자리: 단, 금 = 칸값('금액'), 칸값('단가총액')
                    else: 단, 금 = 칸값('단가'), 칸값('금액')
                    줄.append({'v': [f'{월}월' + (f' {일}일' if 일 else ''), 품[:m.start()] if m else 품, m.group(1) if m else '',
                                    칸값('규격'), 빈뺌(칸값('수량')), 빈뺌(단), 빈뺌(금), 칸값('비고'), 이름], 'p': pi + 1})
    return 이름, 줄, 총


def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(1)
    달들 = {}; 틀림 = []; 오늘 = datetime.date.today().isoformat()
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.pdf')), key=NFC):
        이름, 줄, 총 = 한파일(f)
        y, m = map(int, re.search(r'(\d+)년 ?(\d+)월', 이름).groups()); 달 = f'20{y:02d}-{m:02d}'
        합 = sum(수(r['v'][6]) or 0 for r in 줄)
        어긋 = [r['v'][1] for r in 줄 if None not in (a := [수(r['v'][i]) for i in (4, 5, 6)]) and abs(a[0] * a[1] - a[2]) > 0.6]
        맞음 = bool(줄) and 총 is not None and abs(합 - 총) < 1 and not 어긋
        if not 맞음: 틀림.append(이름)
        print(f"{'✓' if 맞음 else '✗'} {이름} 줄 {len(줄)} · 합 {합:,.0f} / 총합계 {총 or 0:,.0f} · 수량×단가≠금액 {len(어긋)}")
        d = 달들.setdefault(달, {'달': 달, '칸': 칸, '줄': [], '파일들': [], '읽은날': 오늘})
        d['줄'] += 줄; d['파일들'].append({'이름': 이름, '줄수': len(줄), '총합계': 총})
    print('모두', sum(len(d['줄']) for d in 달들.values()), '줄 ·', len(달들), '달')
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8') as o: json.dump(달들, o, ensure_ascii=False, indent=1)
    if 틀림 or not 달들: sys.exit('맞지 않는 파일: ' + (', '.join(틀림) or 'PDF 없음'))
    if '--안씀' in sys.argv: return
    로앤.창고 = 'artifacts/vivivic-4b7ef/public/data/발주역입력_에이엠티가공'
    로앤.쓰기({**달들, '_달목록': {'달들': sorted(달들), '읽은날': 오늘}})
    print('창고에 씀:', 로앤.창고, sorted(달들))


if __name__ == '__main__':
    main()
