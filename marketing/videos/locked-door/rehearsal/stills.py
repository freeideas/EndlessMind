#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=10.1", "numpy"]
# ///
"""The rehearsal's exact words: the end card, and the sticker's words laid on the sketches.

Run from marketing/videos/locked-door/ after the sketches are made (pictures.json):

    uv run rehearsal/stills.py

Writes work/pictures/end.png (the card in the home page's look: dark, Fraunces 900,
amber) and work/pictures/s05-sticker.png and s06-sticker.png: the sketch with
"EndlessMind.com" set into its blank sticker, fitted to the sticker's four corners and
kept only where the sticker's paper shows (fingers stay in front).
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
WORK = HERE.parent / "work" / "pictures"
FONT = HERE.parents[3] / "site" / "fonts" / "fraunces-900.woff2"
BG, FG, ACCENT = "#100f0d", "#f1ece2", "#f5a733"  # site/style.css --bg, --fg, --accent
STICKER = "EndlessMind.com"

# The blank sticker's corners in each sketch (top left, top right, bottom right, bottom left), in its pixels.
# The sketches are the ones chosen (s05-2.png, s06-2.png); a new sketch needs new corners.
CORNERS = {
    "s05-2": [(278, 726), (528, 720), (530, 928), (284, 935)],
    "s06-2": [(255, 237), (486, 245), (488, 388), (256, 395)],
}


def card() -> None:
    W, H = 1080, 1920
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    big = ImageFont.truetype(str(FONT), 118)
    lines = [("If you can", FG), ("describe a", FG), ("game, you can", FG), ("make it.", FG), ("TONIGHT.", ACCENT)]
    x, y, lead = 90, 380, 116
    for text, colour in lines:
        d.text((x, y), text, font=big, fill=colour)
        y += lead
    # A marker stroke under TONIGHT, as on the home page.
    l, t, r, b = d.textbbox((x, y - lead), "TONIGHT.", font=big)
    pts = [(l - 4 + (r - l + 8) * i / 40, b + 14 + 7 * np.sin(i / 40 * 2 * np.pi * 1.3)) for i in range(41)]
    d.line(pts, fill=ACCENT, width=14, joint="curve")
    url = ImageFont.truetype(str(FONT), 92)
    d.text((x, y + 110), "EndlessMind.com", font=url, fill=ACCENT)
    im.save(WORK / "end.png")


def sticker(name: str, corners) -> None:
    src = Image.open(WORK / f"{name}.png").convert("RGB")
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = corners
    w = int(max(x1 - x0, x2 - x3) * 4)
    h = int(max(y3 - y0, y2 - y1) * 4)
    flat = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(flat)
    size = h
    while True:
        f = ImageFont.truetype(str(FONT), size)
        l, t, r, b = d.textbbox((0, 0), STICKER, font=f)
        if r - l <= w * 0.86 and b - t <= h * 0.5:
            break
        size -= 2
    d.text(((w - (r - l)) / 2 - l, (h - (b - t)) / 2 - t), STICKER, font=f, fill=255)
    # Map the flat text onto the sticker's four corners.
    coeffs = _perspective([(0, 0), (w, 0), (w, h), (0, h)], corners)
    warped = flat.transform(src.size, Image.PERSPECTIVE, coeffs, Image.BICUBIC)
    # Keep the words only on the sticker's paper: bright, nearly grey pixels.
    a = np.asarray(src).astype(int)
    paper = (a.min(axis=2) > 200) & (a.max(axis=2) - a.min(axis=2) < 40)
    alpha = np.asarray(warped).astype(float) / 255 * paper
    ink = np.array(Image.new("RGB", (1, 1), "#1b160e").getpixel((0, 0)), float)
    out = a * (1 - alpha[..., None]) + ink * alpha[..., None]
    Image.fromarray(out.astype("uint8")).save(WORK / f"{name.split('-')[0]}-sticker.png")


def _perspective(dst, src):
    """Coefficients for Image.transform that take points in the output (src: the sticker
    corners in the picture) back to the flat text (dst)."""
    A, B = [], []
    for (x, y), (u, v) in zip(src, dst):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float)).tolist()


if __name__ == "__main__":
    card()
    for k, c in CORNERS.items():
        if c:
            sticker(k, c)
