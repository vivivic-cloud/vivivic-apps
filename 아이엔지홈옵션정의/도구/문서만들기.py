#!/usr/bin/env python3
"""info.json(상품정보추출.py 결과) + 사람이 읽어 적은 spec.json → 상품 하나의 데이터 조각(조각/[product_no].json).
12-13부터 index.html 은 「표 하나」(한 줄 = 옵션 하나) + 옵션정의.csv — 합치기.py 가 조각들로 만든다.

사용: python3 -I 도구/문서만들기.py <작업폴더>
- 결과: 조각/[product_no].json (상품명·URL·정가·기준가·할인율·확인일·섹션·타입설명·rows), 이미지/[product_no]_[옵션번호].jpg (opt 파일 그대로 복사)
  → 끝에 합치기.py 를 불러 index.html·옵션정의.csv 를 다시 만든다. 같은 상품을 다시 돌리면 그 조각·이미지만 바뀐다.
작업폴더/spec.json 형식(사람이 상세이미지를 보고 적는다, 예: 도구/표본_spec_5382.json):
{
 "상품명": "슈가 미니멀 현관 신발장 8type",   # 제목에 쓸 이름(없으면 info.json 상품명)
 "섹션": "한 눈에 보는 슈가 시리즈",          # 이미지·사이즈를 읽은 상세페이지 섹션 이름
 "확인일": "2026-12-13",
 "타입설명": "행잉형 = 설명 / 일반형 = 설명",  # 상품별 근거 → CSV 「타입 설명」 열, 한 줄로(타입명 = 설명, 「 / 」로 잇기)
 "URL": "...",                              # 넣지 않으면 info.json URL(사이트 목록 링크 그대로)
 "rows": [                                  # info.json 옵션 순서와 같은 순서, 같은 개수
   {"타입": "행잉형", "사이즈": "400 x 320 x 815", "이미지": "opt/01.jpg"},
   {"타입": "일반형 (하단 막힘)", ...}         # 타입명은 「~형」 또는 「~형 (특징)」, 줄여 쓰지 말 것
 ]
}
- 옵션명·추가금·판매가는 info.json(사이트 값)에서만 가져온다. 판매가 = 기준가 + 추가금.
- 링크(출처·링크 칸)는 사이트 주소 그대로(& 를 &amp; 로 바꾸지 않음 — 표본 그대로).
- 못 찾은 값은 spec 에 "확인 필요" 라고 적는다(지어내지 않기). 이미지가 없으면 칸에 「확인 필요」.
- 끝에 검사: 옵션 수 = 행 수, 판매가 = 기준가+추가금, 빈 사이즈 없음 → 어긋나면 멈춘다.
"""
import glob, html, json, os, re, shutil, subprocess, sys

wd = sys.argv[1]
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
info = json.load(open(os.path.join(wd, "info.json"), encoding="utf-8"))
spec = json.load(open(os.path.join(wd, "spec.json"), encoding="utf-8"))
opts, rows = info["옵션"], spec["rows"]
assert len(opts) == len(rows), f"옵션 {len(opts)}개 ≠ spec 행 {len(rows)}개"
base, cons, rate = info["기준가"], info["정가"], info["할인율"]
title = spec.get("상품명") or info["상품명"]
url = spec.get("URL") or info["URL"]
pno = re.search(r"product_no=(\d+)", url).group(1)
os.makedirs(os.path.join(D, "조각"), exist_ok=True)
os.makedirs(os.path.join(D, "이미지"), exist_ok=True)
for old in glob.glob(os.path.join(D, "이미지", f"{pno}_*.jpg")):
    os.remove(old)
trs = []
for i, (o, r) in enumerate(zip(opts, rows), 1):
    assert r.get("사이즈", "").strip(), f"{i}행 사이즈 비어 있음(못 찾았으면 '확인 필요')"
    assert o["판매가"] == base + o["추가금"], f"{i}행 판매가 계산 어긋남"
    p = os.path.join(wd, r["이미지"]) if r.get("이미지") else ""
    img = ""
    if p and os.path.exists(p):
        name = f"{pno}_{i:02d}.jpg"
        shutil.copyfile(p, os.path.join(D, "이미지", name))
        img = f"이미지/{name}"
    trs.append({"옵션명": o["옵션명"], "타입": r.get("타입", "확인 필요"), "사이즈": r["사이즈"],
                "추가금": o["추가금"], "판매가": o["판매가"], "이미지": img})

types = spec.get("타입설명", "")
if isinstance(types, list):
    types = " / ".join(types)
doc = {"product_no": pno, "상품명": title, "URL": url, "기준가": base, "정가": cons or 0, "할인율": rate or 0,
       "확인일": spec["확인일"], "섹션": spec["섹션"], "타입설명": types, "rows": trs}
old_html = os.path.join(D, "조각", f"{pno}.html")
if os.path.exists(old_html):
    os.remove(old_html)
dest = os.path.join(D, "조각", f"{pno}.json")
json.dump(doc, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{dest}  행 {len(trs)} = 옵션 {len(opts)}", file=sys.stderr)
subprocess.run([sys.executable, "-I", os.path.join(D, "도구", "합치기.py")], check=True)
