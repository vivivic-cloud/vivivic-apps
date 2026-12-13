#!/usr/bin/env python3
"""상세이미지들을 번호 붙인 축소판 한 장(들)로 이어 붙인다 → 어느 이미지가 '한 눈에 보는 OO' 섹션인지 빨리 찾기.

사용: python3 도구/상세미리보기.py <작업폴더> [한장당개수=20]
  결과: <작업폴더>/preview_01.jpg, preview_02.jpg ...  (각 이미지 폭 200px, 5칸 격자, 왼쪽 위 노란 칸에 순번)
필요: Pillow (pip install pillow — 시스템 python 에 없으면 venv 를 만들어 쓴다)
"""
import glob, os, sys
from PIL import Image, ImageDraw

d = sys.argv[1]
per = int(sys.argv[2]) if len(sys.argv) > 2 else 20
files = sorted(glob.glob(os.path.join(d, "detail", "*")))
W = 200
for k in range(0, len(files), per):
    ims = []
    for f in files[k:k + per]:
        try:
            im = Image.open(f).convert("RGB")
        except Exception:
            continue
        im = im.resize((W, max(1, int(im.height * W / im.width))))
        ImageDraw.Draw(im).rectangle([0, 0, 34, 16], fill="yellow")
        ImageDraw.Draw(im).text((2, 2), os.path.basename(f).split(".")[0], fill="black")
        ims.append(im)
    if not ims:
        continue
    # 5칸 격자로 배치(칸마다 세로로 쌓음 — 순번은 위→아래, 왼쪽 칸부터)
    cols = 5
    colh = [0] * cols
    pos = []
    for im in ims:
        c = colh.index(min(colh))
        pos.append((c * (W + 6), colh[c]))
        colh[c] += im.height + 6
    sheet = Image.new("RGB", (cols * (W + 6), max(colh)), "white")
    for im, xy in zip(ims, pos):
        sheet.paste(im, xy)
    p = os.path.join(d, f"preview_{k // per + 1:02d}.jpg")
    sheet.save(p, quality=70)
    print(p, sheet.size)
