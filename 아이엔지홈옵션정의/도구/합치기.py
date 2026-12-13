#!/usr/bin/env python3
"""조각/[product_no].html 을 상품목록.csv 순서(대분류 순)로 이어 붙여 index.html 을 만든다.

사용: python3 -I 도구/합치기.py      (폴더 어디서 돌려도 됨)
- index.html 은 손으로 고치지 않는다. 늘 조각에서 다시 만든다.
- git pull 에서 index.html 이 충돌하면: 아무 쪽이나 받고 이 스크립트를 다시 돌리면 된다.
- 목록에 없는 조각은 맨 끝에 product_no 순으로 붙인다.
"""
import csv, glob, html, os, sys

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
order = [r["product_no"] for r in csv.DictReader(open(os.path.join(D, "상품목록.csv"), encoding="utf-8-sig"))]
have = {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(D, "조각", "*.html"))}
pos = {p: i for i, p in enumerate(order)}
keys = sorted(have, key=lambda k: (pos.get(k, len(order)), int(k) if k.isdigit() else 0))
parts = [open(have[k], encoding="utf-8").read().strip() for k in keys]

# 머리·CSS 는 표본(표본_슈가미니멀신발장_옵션정의.html) 첫 4줄과 한 글자도 다르지 않게(제목만 전체 페이지 이름).
doc = ("""<!doctype html><html lang="ko"><meta charset="utf-8"><title>아이엔지홈 - 옵션 정의</title>
<style>body{font-family:-apple-system,'Apple SD Gothic Neo',sans-serif;margin:32px;color:#222}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:10px;vertical-align:middle;font-size:14px}
th{background:#f5f5f5}img{width:340px;display:block}a{color:#0a66c2}.note{color:#666;font-size:13px;line-height:1.6}</style>
""" + "\n".join(parts) + "</html>")
open(os.path.join(D, "index.html"), "w", encoding="utf-8").write(doc)
print(f"index.html  상품 {len(parts)}개 · {len(doc) // 1024}KB", file=sys.stderr)
