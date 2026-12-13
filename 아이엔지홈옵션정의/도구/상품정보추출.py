#!/usr/bin/env python3
"""아이엔지홈 상품 1개의 옵션·가격·상세이미지를 뽑는다(Chrome 안 씀).

사용: python3 -I 도구/상품정보추출.py <product_no> <작업폴더>
  예) python3 -I 도구/상품정보추출.py 5382 /tmp/작업/5382
결과(작업폴더 안):
  info.json      상품명·기준가·정가·할인율·옵션(옵션명, 추가금, 판매가)·상세이미지 주소 순서
  detail/NNN.jpg 상세페이지(#prdDetail) 이미지를 순서대로 받은 것 (파일명 = 순번)
  main.jpg       대표(썸네일) 이미지
페이지 전체 HTML 은 화면에 찍지 않는다. info.json 의 detail 목록으로 필요한 이미지만 열어 본다.

읽는 곳(카페24 공통):
- 기준가  : product_price = '72000'      (스크립트 변수)
- 정가    : id="span_product_price_custom" 안 <strike>118,800원</strike>
- 옵션    : var option_stock_data = '{...}'  → 품목코드별 option_value(옵션명, 여러 단이면 '#$%'·'-' 로 이어짐),
            stock_price(추가금), is_display/is_selling.  select 의 <option> 순서대로 정렬.
- 상세이미지: <div id="prdDetail"> ~ <!-- //prdDetail --> 사이 <img ec-data-src|src>
"""
import csv, html, json, os, re, subprocess, sys

BASE = "https://inghome.co.kr"
UA = "Mozilla/5.0"


def get(url, binary=False):
    r = subprocess.run(["curl", "-sL", "--max-time", "60", "-A", UA, url], capture_output=True)
    if r.returncode or not r.stdout:
        raise RuntimeError("받기 실패: " + url)
    return r.stdout if binary else r.stdout.decode("utf-8", "replace")


def absurl(u):
    u = html.unescape(u.strip())
    if u.startswith("//"):
        return "https:" + u
    if u.startswith("/"):
        return BASE + u
    return u


def main():
    no, out = sys.argv[1], sys.argv[2]
    os.makedirs(os.path.join(out, "detail"), exist_ok=True)
    url = f"{BASE}/product/detail.html?product_no={no}"
    s = get(url)
    # 문서에 적는 주소 = 사이트 목록의 상품 링크 그대로(product_no=…&cate_no=…&display_group=1, 상품목록.csv 상품URL)
    lst = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "상품목록.csv")
    for r in csv.DictReader(open(lst, encoding="utf-8-sig")):
        if r["product_no"] == no and "cate_no=" in r["상품URL"]:
            url = r["상품URL"]

    name = re.search(r'<meta property="og:title" content="([^"]*)"', s)
    name = html.unescape(name.group(1)).strip() if name else ""
    base = re.search(r"product_price = '(\d+)'", s)
    base = int(base.group(1)) if base else None
    cons = re.search(r'span_product_price_custom"><strike>([\d,]+)원', s)
    cons = int(cons.group(1).replace(",", "")) if cons else None
    rate = round((1 - base / cons) * 100) if base and cons else None

    # 옵션 select 들 (순서·제목)
    selects = []
    for m in re.finditer(r"<select option_product_no=[^>]*>(.*?)</select>", s, re.S):
        tag = s[m.start():s.find(">", m.start())]
        title = re.search(r'option_title="([^"]*)"', tag)
        vals = [html.unescape(v) for v in re.findall(r'<option value="([^"*][^"]*)"', m.group(1))]
        selects.append({"title": html.unescape(title.group(1)) if title else "", "values": vals})

    options = []
    m = re.search(r"var option_stock_data = '(.*?)';", s)
    if m:
        data = json.loads(json.loads('"' + m.group(1) + '"'))
        order = selects[0]["values"] if len(selects) == 1 else []
        shown = [c for c, v in data.items() if v.get("is_display") == "T"]
        for code, v in data.items():
            # 보이는 옵션이 하나도 없으면(선택창이 빈 상품) 숨은 옵션을 「숨김」 표시로 남긴다
            if shown and v.get("is_display") != "T":
                continue
            add = int(float(v.get("stock_price") or 0))
            options.append({
                "code": code,
                "옵션명": v.get("option_value", "").replace("#$%", " / "),
                "추가금": add,
                "판매가": (base or 0) + add,
                "판매중": v.get("is_selling") == "T",
                "숨김": v.get("is_display") != "T",
            })
        if order:
            options.sort(key=lambda o: order.index(o["옵션명"]) if o["옵션명"] in order else 999)

    a = s.find('<div id="prdDetail"')
    b = s.find("<!-- //prdDetail -->", a)
    detail = []
    for im in re.finditer(r"<img[^>]*>", s[a:b]):
        # 따옴표 없는 src=http://... 도 있음(피카 9011 등)
        src = (re.search(r'ec-data-src=["\']?([^"\'\s>]+)', im.group(0))
               or re.search(r'\ssrc=["\']?([^"\'\s>]+)', im.group(0)))
        if src:
            u = absurl(src.group(1))
            if u not in detail:
                detail.append(u)
    for i, u in enumerate(detail, 1):
        ext = os.path.splitext(u.split("?")[0])[1] or ".jpg"
        p = os.path.join(out, "detail", f"{i:03d}{ext}")
        if not os.path.exists(p):
            open(p, "wb").write(get(u, binary=True))

    main_img = re.search(r'<meta property="og:image" content="([^"]+)"', s)
    if main_img:
        open(os.path.join(out, "main.jpg"), "wb").write(get(absurl(main_img.group(1)), binary=True))

    info = {"product_no": no, "상품명": name, "URL": url, "기준가": base, "정가": cons, "할인율": rate,
            "selects": selects, "옵션": options, "detail": detail}
    json.dump(info, open(os.path.join(out, "info.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{name} | 기준가 {base} 정가 {cons} ({rate}%) | 옵션 {len(options)}개 | 상세이미지 {len(detail)}장", file=sys.stderr)
    for o in options:
        print(f"  {o['옵션명']}  +{o['추가금']}  = {o['판매가']}{'' if o['판매중'] else '  (품절/판매안함)'}{'  (숨김: 선택창에 없음)' if o.get('숨김') else ''}", file=sys.stderr)


if __name__ == "__main__":
    main()
