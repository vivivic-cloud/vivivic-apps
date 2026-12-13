#!/usr/bin/env python3
"""상세이미지 한 장에서 옵션별 「사양 카드」(제품 사진 + 옵션명 + 사이즈 글자)를 표본과 똑같이 잘라 낸다.

표본(아이엔지홈옵션정의/표본_슈가미니멀신발장_옵션정의.html) 이미지 = 상세이미지(가로 1200)의
가운데 x 120~1080(가로 960) · 카드 내용 위아래 40px 여백 · 원본 해상도 그대로(키우지도 줄이지도 않음) · JPEG 품질 92.

사용: python3 도구/옵션이미지자르기.py <원본이미지> <x0-x1> <출력폴더> <띠> [<띠> ...]
  예) python3 도구/옵션이미지자르기.py w/detail/012.jpg 120-1080 w/opt 420-780 810-1210 ...
  - x0-x1 : 자를 가로 범위. 사양 카드가 가로 한 줄 전체면 120-1080(가로 1200 이미지 기준, 표본 그대로).
  - 띠    : y0-y1 (옵션 한 개 카드가 들어 있는 세로 범위, 대충이면 됨 — 이웃 카드와 겹치지만 않게).
            한 줄에 여러 제품이 나란히 있으면 x0-x1:y0-y1 로 그 띠만 가로 범위를 따로 준다.
  - 띠 안에서 바탕색(띠 왼쪽 위 점 색)과 다른 부분의 위·아래 끝을 찾아 40px 씩 여백을 두고 자른다.
    가로는 준 범위 그대로(표본처럼 카드 폭 전체).
  - 결과: 출력폴더/01.jpg, 02.jpg ... (띠 순서 = 옵션 순서로 넘길 것)
  - 자른 뒤 반드시 결과 그림을 열어 「그 옵션의 사진 + 이름(+사이즈)」이 보이는지 눈으로 확인한다.
필요: Pillow
"""
import os, sys
from PIL import Image, ImageChops

PAD = 40       # 표본: 카드 내용 위아래 여백
QUALITY = 92   # 표본 JPEG 과 같은 무게

src, xr, out = sys.argv[1], sys.argv[2], sys.argv[3]
bands = sys.argv[4:]
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert("RGB")
for n, b in enumerate(bands, 1):
    x0, x1 = map(int, (b.split(":")[0] if ":" in b else xr).split("-"))
    y0, y1 = map(int, b.split(":")[-1].split("-"))
    x1, y1 = min(x1, im.width), min(y1, im.height)
    reg = im.crop((x0, y0, x1, y1))
    bg = reg.getpixel((0, 0))
    diff = ImageChops.difference(reg, Image.new("RGB", reg.size, bg)).convert("L")
    bb = diff.point(lambda v: 255 if v > 24 else 0).getbbox()
    if not bb:
        print(f"{n:02d}: 띠 {b} 에 그림 없음 — 범위 확인 필요")
        continue
    t2, b2 = max(0, y0 + bb[1] - PAD), min(im.height, y0 + bb[3] + PAD)
    c = im.crop((x0, t2, x1, b2))
    p = os.path.join(out, f"{n:02d}.jpg")
    c.save(p, "JPEG", quality=QUALITY)
    print(f"{n:02d}: 띠 {b} → 잘라낸 곳 ({x0},{t2})-({x1},{b2}) → {p} {c.size}")
