#!/usr/bin/env python3
"""상세이미지 한 장에서 옵션별 이미지를 원본 해상도 그대로 잘라 낸다.

★ 규칙: 사진은 그 행(옵션)의 제품 「하나만」 — 옵션명의 그 크기·그 색 한 개.
  다른 크기·다른 색·다른 제품이 같이 보이면 틀림(12-13 사장님 지적: 피카 라인업 사진 통째로 넣음).
  여러 사이즈가 나열된 글자(「1600 / 1400 / 1200 / 1000」)도 넣지 않는다.

두 가지 방식
1) 사양 카드(표본): 카드 하나에 그 옵션 제품 한 개 + 이름 + 사이즈 글자가 있을 때.
   표본(아이엔지홈옵션정의/표본_슈가미니멀신발장_옵션정의.html) 그대로 = 가로 1200 상세이미지의
   x 120~1080(960) · 카드 내용 위아래 40px · 원본 해상도 · JPEG 92.
     python3 도구/옵션이미지자르기.py <원본> 120-1080 <출력폴더> <y0-y1> [<y0-y1> ...]
   한 줄에 카드가 나란히 있으면 띠를 x0-x1:y0-y1 로.
2) --한개 : 라인업처럼 여러 제품이 한 그림에 있을 때, 그 옵션 제품 하나만 잘라 낸다.
     python3 도구/옵션이미지자르기.py --한개 <원본> - <출력폴더> <x0-x1:y0-y1[+x0-x1:y0-y1]> ...
   - 띠는 그 제품 하나만 들어가게(이웃 제품과 안 겹치게) x·y 모두 준다.
   - 띠 안에서 바탕색과 다른 부분을 꼭 맞게 잘라 사방 40px 바탕색 여백을 붙인다(키우지 않음).
   - `+` 로 조각을 이으면 위→아래로 쌓는다(예: 제품 사진 + 그 제품만 가리키는 이름 글자).

★ 검사(자른 뒤 꼭): 도구가 각 결과의 첫 조각에서 「가로 덩어리 수」를 센다.
   --한개 면 1 이어야 한다(아니면 「확인!」). 사양 카드는 제품+글자라 보통 2.
   숫자와 상관없이 결과 그림을 열어 「제품이 1개, 옵션명의 그 크기·그 색인가」 눈으로 확인한다.
결과: 출력폴더/01.jpg, 02.jpg ... (띠 순서 = 옵션 순서)
필요: Pillow
"""
import os, sys
from PIL import Image, ImageChops

PAD = 40       # 표본: 카드 내용 여백
QUALITY = 92   # 표본 JPEG 과 같은 무게
GAP = 8        # 이보다 넓은 빈 세로줄이면 다른 덩어리

args = sys.argv[1:]
one = args[0] == "--한개"
if one:
    args = args[1:]
src, xr, out = args[0], args[1], args[2]
bands = args[3:]
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert("RGB")


def mask(reg, bg):
    d = ImageChops.difference(reg, Image.new("RGB", reg.size, bg)).convert("L")
    return d.point(lambda v: 255 if v > 24 else 0)


def blobs(reg, bg):
    m = mask(reg, bg)
    cols = [m.crop((x, 0, x + 1, m.height)).getbbox() is not None for x in range(m.width)]
    n, last = 0, -999
    for x, c in enumerate(cols):
        if c:
            if x - last > GAP:
                n += 1
            last = x
    return n


def piece(b):
    x0, x1 = map(int, (b.split(":")[0] if ":" in b else xr).split("-"))
    y0, y1 = map(int, b.split(":")[-1].split("-"))
    x1, y1 = min(x1, im.width), min(y1, im.height)
    reg = im.crop((x0, y0, x1, y1))
    bg = reg.getpixel((0, 0))
    bb = mask(reg, bg).getbbox()
    if not bb:
        return None, bg, None
    if one:
        return reg.crop(bb), bg, (x0 + bb[0], y0 + bb[1], x0 + bb[2], y0 + bb[3])
    t2, b2 = max(0, y0 + bb[1] - PAD), min(im.height, y0 + bb[3] + PAD)
    return im.crop((x0, t2, x1, b2)), bg, (x0, t2, x1, b2)


for n, b in enumerate(bands, 1):
    ps = [piece(s) for s in b.split("+")]
    if any(p[0] is None for p in ps):
        print(f"{n:02d}: 띠 {b} 에 그림 없음 — 범위 확인 필요")
        continue
    bg = ps[0][1]
    if one:
        w = max(p[0].width for p in ps) + 2 * PAD
        h = sum(p[0].height for p in ps) + PAD * (len(ps) + 1)
        c = Image.new("RGB", (w, h), bg)
        y = PAD
        for p in ps:
            c.paste(p[0], ((w - p[0].width) // 2, y))
            y += p[0].height + PAD
    else:
        c = ps[0][0]
    cnt = blobs(ps[0][0], bg)
    warn = "" if (not one or cnt == 1) else "  ← 확인! 제품 1개가 아님"
    p = os.path.join(out, f"{n:02d}.jpg")
    c.save(p, "JPEG", quality=QUALITY)
    print(f"{n:02d}: {b} → {[q[2] for q in ps]} → {p} {c.size} 가로 덩어리 {cnt}{warn}")
