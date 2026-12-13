#!/usr/bin/env python3
"""조각/[product_no].json 을 상품목록.csv 순서(대분류 순)로 모아 「표 하나」 index.html + 옵션정의.csv 를 만든다.

사용: python3 -I 도구/합치기.py      (폴더 어디서 돌려도 됨)
- index.html · 옵션정의.csv 는 손으로 고치지 않는다. 늘 조각에서 다시 만든다.
- git pull 에서 index.html·옵션정의.csv 가 충돌하면: 아무 쪽이나 받고 이 스크립트를 다시 돌리면 된다.
- 목록에 없는 조각은 맨 끝에 product_no 순으로 붙인다.
- 한 줄 = 옵션 하나. 열 순서 고정(COLS). 대분류·중분류는 상품목록.csv 에서.
- 검사: 페이지·CSV 의 열 머리줄이 COLS 와 같은가, 행 수 = 조각 rows 합 = CSV 행 수 인가(어긋나면 멈춤).
"""
import csv, glob, html, json, os, re, sys, urllib.parse

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = "https://vivivic-cloud.github.io/vivivic-apps/" + urllib.parse.quote("아이엔지홈옵션정의") + "/"
COLS = ["No", "대분류", "중분류", "상품명", "옵션명", "타입", "사이즈 (mm)", "정가", "기준가", "추가금", "판매가", "이미지", "링크"]
CSV_MORE = ["product_no", "확인일", "이미지 섹션", "타입 설명"]   # 상품별 근거(페이지엔 안 보이고 CSV 에만)

lst = list(csv.DictReader(open(os.path.join(D, "상품목록.csv"), encoding="utf-8-sig")))
cat = {r["product_no"]: r for r in lst}
pos = {r["product_no"]: i for i, r in enumerate(lst)}
have = {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(D, "조각", "*.json"))}
keys = sorted(have, key=lambda k: (pos.get(k, len(lst)), int(k) if k.isdigit() else 0))
E = html.escape


def won(n):
    return f"{n:,}원" if n else "확인 필요"


rows, days = [], set()
for k in keys:
    d = json.load(open(have[k], encoding="utf-8"))
    c = cat.get(k, {})
    days.add(d["확인일"])
    for r in d["rows"]:
        rows.append({"d": d, "r": r, "대분류": c.get("대분류", "분류없음"), "중분류": c.get("중분류", "")})

trs, out = [], []
for i, x in enumerate(rows, 1):
    d, r = x["d"], x["r"]
    add = "기본" if r["추가금"] == 0 else "+" + won(r["추가금"])
    img = r.get("이미지") or ""
    cell_img = (f'<a href="{E(img)}" target="_blank"><img src="{E(img)}" loading="lazy"></a>' if img else "확인 필요")
    trs.append(
        f'<tr data-c="{E(x["대분류"])}"><td>{i}</td><td>{E(x["대분류"])}</td><td>{E(x["중분류"])}</td><td>{E(d["상품명"])}</td>'
        f'<td><b>{E(r["옵션명"])}</b></td><td>{E(r["타입"])}</td><td>{E(r["사이즈"])}</td><td>{won(d["정가"])}</td>'
        f'<td>{won(d["기준가"])}</td><td>{add}</td><td><b>{won(r["판매가"])}</b></td><td>{cell_img}</td>'
        f'<td><a href="{E(d["URL"])}" target="_blank">상품 페이지</a></td></tr>')
    out.append([i, x["대분류"], x["중분류"], d["상품명"], r["옵션명"], r["타입"], r["사이즈"], won(d["정가"]),
                won(d["기준가"]), add, won(r["판매가"]), (PAGES + urllib.parse.quote(img)) if img else "확인 필요",
                d["URL"], d["product_no"], d["확인일"], d["섹션"], d["타입설명"]])

cats = []
for x in rows:
    if x["대분류"] not in cats:
        cats.append(x["대분류"])
opts = "".join(f"<option>{E(c)}</option>" for c in cats)
day = " · ".join(sorted(days))

# CSS 는 표본(표본_슈가미니멀신발장_옵션정의.html) 그대로 + 표 하나에 필요한 것만(줄바꿈 없음·썸네일 120px·표 안 스크롤).
doc = f"""<!doctype html><html lang="ko"><meta charset="utf-8"><title>아이엔지홈 - 옵션 정의</title>
<style>body{{font-family:-apple-system,'Apple SD Gothic Neo',sans-serif;margin:32px;color:#222}}
table{{border-collapse:collapse}}td,th{{border:1px solid #ddd;padding:10px;vertical-align:middle;font-size:14px;white-space:nowrap}}
th{{background:#f5f5f5;position:sticky;top:0;z-index:1}}img{{width:120px;display:block}}a{{color:#0a66c2}}.note{{color:#666;font-size:13px;line-height:1.6}}
.wrap{{overflow:auto;max-height:calc(100vh - 220px)}}.wrap::-webkit-scrollbar{{width:12px;height:12px}}.wrap::-webkit-scrollbar-thumb{{background:#bbb}}.wrap::-webkit-scrollbar-track{{background:#f5f5f5}}</style>
<h2>아이엔지홈 - 옵션 정의</h2>
<p class="note">출처: 아이엔지홈(https://inghome.co.kr) 상품 페이지(링크 열) / {day} 확인 · 사이즈는 W x D x H (mm) · 이미지: 상세페이지 사진에서 그 옵션 제품 하나만 캡처(누르면 원본) · 못 찾은 값은 「확인 필요」<br>
상품별 근거(이미지 섹션·타입 설명)는 CSV 에: <a href="옵션정의.csv" download>옵션정의.csv 내려받기</a></p>
<p><select id="cat"><option value="">대분류 전체</option>{opts}</select> <input id="q" type="search" placeholder="상품명·옵션명 검색"> <span id="n"></span></p>
<div class="wrap"><table id="t"><thead><tr>{"".join(f"<th>{c}</th>" for c in COLS)}</tr></thead><tbody>
{chr(10).join(trs)}
</tbody></table></div>
<script src="../발주역입력/칸넓이.js?v=5"></script>
<script>
const t=document.getElementById('t'),cat=document.getElementById('cat'),q=document.getElementById('q'),n=document.getElementById('n');
function 거르기(){{const c=cat.value,s=q.value.trim().toLowerCase();let k=0;
  for(const tr of t.tBodies[0].rows){{const ok=(!c||tr.dataset.c===c)&&(!s||(tr.cells[3].textContent+' '+tr.cells[4].textContent).toLowerCase().includes(s));tr.style.display=ok?'':'none';if(ok)k++;}}
  n.textContent=k+' / '+t.tBodies[0].rows.length+'행';}}
cat.onchange=거르기;q.oninput=거르기;거르기();
if(window.칸넓이)칸넓이.달기(document.querySelector('.wrap'),{{열쇠:'아이엔지홈옵션정의_칸넓이',표:'table'}});
</script>
</html>"""
open(os.path.join(D, "index.html"), "w", encoding="utf-8").write(doc)
with open(os.path.join(D, "옵션정의.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f)
    w.writerow(COLS + CSV_MORE)
    w.writerows(out)

# 검사: 머리줄·행 수
pg = open(os.path.join(D, "index.html"), encoding="utf-8").read()
head = re.findall(r"<th>(.*?)</th>", re.search(r"<thead>(.*?)</thead>", pg).group(1))
assert head == COLS, f"페이지 머리줄 어긋남: {head}"
back = list(csv.reader(open(os.path.join(D, "옵션정의.csv"), encoding="utf-8-sig")))
assert back[0][:len(COLS)] == COLS, f"CSV 머리줄 어긋남: {back[0]}"
want = sum(len(json.load(open(have[k], encoding="utf-8"))["rows"]) for k in keys)
assert pg.count("<tr data-c=") == len(back) - 1 == want, f"행 수 어긋남: 페이지 {pg.count('<tr data-c=')} · CSV {len(back) - 1} · 조각 {want}"
print(f"index.html·옵션정의.csv  상품 {len(keys)}개 · {want}행 · 머리줄 {len(COLS)}열 확인 · {len(doc) // 1024}KB", file=sys.stderr)
