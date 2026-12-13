#!/usr/bin/env python3
"""아이엔지홈(inghome.co.kr) 전체 상품 목록 수집 → 상품목록.csv

사용: python3 -I 도구/상품목록수집.py  [출력csv경로]
  (기본 출력: 이 스크립트 위 폴더의 상품목록.csv)
- Chrome 안 씀. curl 로 공개 목록 페이지만 읽는다(robots.txt 허용 경로 /product/list.html).
- 카테고리는 첫 화면 메뉴(대분류 > 중분류)에서 뽑는다. 메뉴가 바뀌면 자동으로 따라간다.
- 한 상품이 여러 분류에 있으면 메뉴 순서상 첫 분류를 대/중분류로, 나머지는 「전체분류」 칸에 적는다.
- 메뉴 분류에 없고 MORE PRODUCTS(cate_no=78)에만 있는 상품은 대분류 「분류없음」.
"""
import csv, html, os, re, subprocess, sys, time

BASE = "https://inghome.co.kr"
UA = "Mozilla/5.0"
# 첫 화면 메뉴의 대분류 cate_no (메뉴 순서). 이름은 첫 화면에서 읽는다.
TOP = ["331", "336", "332", "359", "333", "334", "335", "337", "338"]
EXTRA = "78"  # MORE PRODUCTS — 빠진 상품 확인용


def get(url):
    for i in range(3):
        r = subprocess.run(["curl", "-sL", "--max-time", "40", "-A", UA, url], capture_output=True)
        if r.returncode == 0 and r.stdout:
            return r.stdout.decode("utf-8", "replace")
        time.sleep(2)
    raise RuntimeError("받기 실패: " + url)


def clean(t):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t))).strip()


def menu():
    """첫 화면에서 대분류 → [(중분류 cate_no, 이름)] 구조를 뽑는다."""
    s = get(BASE + "/")
    names = {}
    order = []
    for m in re.finditer(r'<a[^>]*href="/product/list\.html\?cate_no=(\d+)"[^>]*>(.*?)</a>', s, re.S):
        no, t = m.group(1), clean(m.group(2)).rstrip(" +").strip()
        if not t:
            continue
        if no not in names:
            names[no] = t
            order.append(no)
        elif names[no] in ("Discover", "Monthly Best", "Weekly Best") and t not in ("Discover",):
            names[no] = t
    # 메뉴에서 대분류 다음에 오는 번호들이 그 중분류 (다음 대분류 전까지)
    tree = {}
    cur = None
    for no in order:
        if no in TOP:
            cur = no
            tree[cur] = []
        elif cur and no not in ("24", "91", "78", "31"):
            tree[cur].append(no)
    return names, tree


def list_products(cate):
    """한 분류의 모든 쪽을 넘기며 (product_no, 상품명, 판매가, 정가) 목록."""
    out, seen, page = [], set(), 1
    while True:
        s = get(f"{BASE}/product/list.html?cate_no={cate}&page={page}")
        boxes = re.split(r'<div id="anchorBoxId_', s)[1:]
        new = 0
        for b in boxes:
            no = re.match(r"(\d+)", b).group(1)
            if no in seen:
                continue
            seen.add(no)
            new += 1
            nm = re.search(r'<div class="prd_name">\s*<a[^>]*>(.*?)</a>', b, re.S)
            pr = re.search(r'd-price="(\d*)" d-custom="(\d*)"', b)
            hr = re.search(r'href="(/product/detail\.html\?product_no=\d+[^"]*)"', b)
            link = BASE + html.unescape(hr.group(1)) if hr else f"{BASE}/product/detail.html?product_no={no}"
            out.append((no, clean(nm.group(1)) if nm else "", pr.group(2) if pr else "", pr.group(1) if pr else "", link))
        if new == 0 or not re.search(rf"page={page + 1}\b", s):
            break
        page += 1
        time.sleep(0.5)
    return out


def main():
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dest = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, "상품목록.csv")
    names, tree = menu()
    rows = {}  # product_no -> dict
    def add(no, nm, sale, cons, link, big, mid):
        label = big + (" > " + mid if mid else "")
        if no not in rows:
            rows[no] = dict(대분류=big, 중분류=mid, 상품명=nm, product_no=no,
                            상품URL=link,  # 목록 페이지 링크 그대로(product_no=…&cate_no=…&display_group=1)
                            판매가=sale, 정가=cons, 전체분류=[label])
        elif label not in rows[no]["전체분류"]:
            rows[no]["전체분류"].append(label)
    for top in TOP:
        big = names.get(top, top)
        for sub in tree.get(top, []):
            for p in list_products(sub):
                add(*p, big, names.get(sub, sub))
            print(f"  {big} > {names.get(sub, sub)}: 누적 {len(rows)}", file=sys.stderr)
        for p in list_products(top):  # 중분류에 안 걸린 대분류 상품
            add(*p, big, "")
    for p in list_products(EXTRA):
        add(*p, "분류없음", "")
    with open(dest, "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f)
        cols = ["대분류", "중분류", "상품명", "product_no", "상품URL", "판매가", "정가", "전체분류"]
        w.writerow(cols)
        for r in rows.values():
            r = dict(r, 전체분류=" | ".join(r["전체분류"]))
            w.writerow([r[c] for c in cols])
    print(f"총 {len(rows)}개 → {dest}", file=sys.stderr)


if __name__ == "__main__":
    main()
