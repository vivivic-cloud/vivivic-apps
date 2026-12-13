#!/usr/bin/env python3
"""상세이미지 한 장에서 옵션별 제품 그림만 잘라 가로 680px · JPEG 품질 80 으로 저장.

사용: python3 도구/옵션이미지자르기.py <원본이미지> <x0-x1> <출력폴더> <y0-y1> [<y0-y1> ...]
  예) python3 도구/옵션이미지자르기.py w/detail/12.jpg 0-500 w/opt 430-760 830-1160 ...
  - x0-x1 : 제품 그림이 있는 가로 범위(글자 칸은 빼고). y0-y1 : 옵션 한 개가 들어 있는 세로 띠(대충이면 됨).
  - 띠 안에서 흰 바탕이 아닌 부분(제품)을 찾아 그 둘레만 남긴다(너무 길쭉하면 좌우를 넓혀 3:4 가까이).
  - 결과: 출력폴더/01.jpg, 02.jpg ... (띠 순서 = 옵션 순서로 넘길 것)
  - 자른 뒤 반드시 결과 그림을 열어 「그 제품만」 보이는지 눈으로 확인한다.
필요: Pillow
"""
import os, sys
from PIL import Image, ImageChops

src, xr, out = sys.argv[1], sys.argv[2], sys.argv[3]
bands = sys.argv[4:]
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert("RGB")
X0, X1 = map(int, xr.split("-"))
PAD = 30
for n, b in enumerate(bands, 1):
    y0, y1 = map(int, b.split("-"))
    y1 = min(y1, im.height)
    reg = im.crop((X0, y0, X1, y1))
    diff = ImageChops.difference(reg, Image.new("RGB", reg.size, (255, 255, 255))).convert("L")
    diff = diff.point(lambda v: 255 if v > 12 else 0)
    bb = diff.getbbox()
    if not bb:
        print(f"{n:02d}: 띠 {b} 에 그림 없음 — 범위 확인 필요")
        continue
    l, t, r, btm = bb[0] + X0, bb[1] + y0, bb[2] + X0, bb[3] + y0
    w, h = r - l, btm - t
    want_w = max(w, int(h * 0.75))
    cx = (l + r) // 2
    l2 = max(X0, cx - want_w // 2 - PAD)
    r2 = min(X1, cx + want_w // 2 + PAD)
    t2, b2 = max(0, t - PAD), min(im.height, btm + PAD)
    c = im.crop((l2, t2, r2, b2))
    c = c.resize((680, int(c.height * 680 / c.width)), Image.LANCZOS)
    p = os.path.join(out, f"{n:02d}.jpg")
    c.save(p, "JPEG", quality=80)
    print(f"{n:02d}: 띠 {b} → 잘라낸 곳 ({l2},{t2})-({r2},{b2}) → {p} {c.size}")
