#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow", "numpy", "opencv-python-headless"]
# ///
"""Build each shot's picture (work/film/clips/<line id>/clip.mp4) for rough-cut.py from the Flow clips and the
end card; rough-cut.py then lays the approved sound and captions.

  uv run film/build.py            (from marketing/videos/locked-door/)

Inputs: work/film/flow/<clip>.mp4 (clips.json names them; shot 1 is the Bob Short's own take), the rehearsal's
end card (work/pictures/end.png, from rehearsal/stills.py) and work/film/cut/lines.json (each shot's length, from
a first run of the cut). A shot whose inputs are missing is skipped.

The sticker is blank in every clip. sticker() finds its white paper in each frame, following it from a frame
where it is plainly in view, and sets "EndlessMind.com" into it in the site's heavy serif, drawn only where the
paper shows, so fingers stay in front of the words."""
import json
import pathlib
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
FILM = HERE.parent
WORK = FILM / "work/film"
FLOW = WORK / "flow"
OUT = WORK / "clips"
TMP = WORK / "parts"
W, H, FPS = 1080, 1920, 30
FONT = FILM.parents[2] / "site/fonts/fraunces-900.woff2"
INK = np.array([27, 22, 14], float)                                    # site/style.css --ink, as RGB
STICKER = "EndlessMind.com"
CLIPS = json.loads((HERE / "clips.json").read_text())
LENGTH = {r["id"]: r["seconds"] for r in json.loads((WORK / "cut/lines.json").read_text())}
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]


def run(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"failed: {' '.join(map(str, cmd))[:300]}\n{r.stderr[-1500:]}")


def src_of(name):
    e = CLIPS.get(name, {})
    return (HERE / e["from"]).resolve() if "from" in e else FLOW / f"{name}.mp4"


def flow_part(name, a, b, out, seconds=None):
    """A stretch of a clip at the film's size and frame rate; given seconds, slowed (or sped) to last that long."""
    src = src_of(name)
    if not src.exists():
        return False
    slow = f"setpts={seconds / (b - a):.4f}*PTS," if seconds else ""
    run("ffmpeg", "-y", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", src,
        "-vf", f"{slow}scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},fps={FPS},setsar=1", *ENC, out)
    return True


def join(parts, out, seconds):
    """Parts one after another, cut or held to exactly the shot's length."""
    out.parent.mkdir(parents=True, exist_ok=True)
    lst = out.parent / "parts.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst,
        "-vf", f"tpad=stop_mode=clone:stop_duration=10,fps={FPS}", "-t", f"{seconds:.3f}", *ENC, out)
    lst.unlink()


def frames(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
    return list(np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W, 3))


def write(frames_, out):
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", *ENC, str(out)], stdin=subprocess.PIPE)
    for f in frames_:
        p.stdin.write(np.ascontiguousarray(f).tobytes())
    p.stdin.close()
    p.wait()


def paper(f):
    """Where the frame shows the sticker's white paper: bright and nearly grey."""
    a = f.astype(np.int16)
    return ((a.min(axis=2) > 185) & (a.max(axis=2) - a.min(axis=2) < 38)).astype(np.uint8)


def quad(mask, near, min_area):
    """The four corners of the white region that holds the point `near`, or None."""
    n, lab, stats, cent = cv2.connectedComponentsWithStats(mask, 8)
    x, y = int(near[0]), int(near[1])
    if not (0 <= x < W and 0 <= y < H):
        return None
    k = lab[y, x]
    if k == 0:                                                         # the centre is covered: the nearest big region
        best = [(np.hypot(*(cent[i] - near)), i) for i in range(1, n) if stats[i, 4] >= min_area]
        if not best:
            return None
        k = min(best)[1]
    if stats[k, 4] < min_area:
        return None
    if stats[k, 4] > 0.15 * W * H:                                     # a wall or a window, not a sticker
        return None
    m = (lab == k).astype(np.uint8)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = cv2.convexHull(max(cs, key=cv2.contourArea))
    if stats[k, 4] < 0.75 * cv2.contourArea(hull):                       # not a clean flat card
        return None
    box = cv2.boxPoints(cv2.minAreaRect(hull))                          # a rectangle, then each corner moved to the hull
    pts = hull.reshape(-1, 2).astype(float)
    corners = np.array([pts[np.argmin(((pts - b) ** 2).sum(1))] for b in box])
    s = corners.sum(1); d = corners[:, 1] - corners[:, 0]               # order: top left, top right, bottom right, bottom left
    return np.array([corners[np.argmin(s)], corners[np.argmin(d)], corners[np.argmax(s)], corners[np.argmax(d)]])


def text_plate(w, h):
    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    size = h
    while True:
        f = ImageFont.truetype(str(FONT), size)
        l, t, r, b = d.textbbox((0, 0), STICKER, font=f)
        if r - l <= w * 0.86 and b - t <= h * 0.42:
            break
        size -= 2
    d.text(((w - (r - l)) / 2 - l, (h - (b - t)) / 2 - t), STICKER, font=f, fill=255)
    return np.asarray(img)


def sticker(src, out, seed_at, direction, seed_xy=None, min_area=6000, until=None, corners=None):
    """Sets the sticker's words into a clip. seed_at: the frame (seconds) where the sticker is plainly in view,
    seed_xy: a point on it there (in the film's 1080x1920 frame); direction +1 follows it forward from there,
    -1 backward, 0 both ways. Where it is lost (too small, gone, edge-on) the words are left off. until:
    seconds after which the words are left off. corners: the four corners of a sticker that stays put, for
    every frame (a hand in front of it is still kept in front of the words)."""
    fr = frames(src)
    n = len(fr)
    i0 = min(n - 1, int(seed_at * FPS))
    found = {}
    if corners:                                                         # a sticker that does not move (the camera is still)
        found = {i: np.array(corners, float) for i in range(n)}
    for step in ([] if corners else [1, -1] if direction == 0 else [direction]):
        near, prev, missed = np.array(seed_xy, float), None, 0
        rng = range(i0, n) if step > 0 else range(i0, -1, -1)
        for i in rng:
            if until is not None and i / FPS > until:
                break
            q = quad(paper(fr[i]), near, min_area)
            if q is not None and prev is not None and np.abs(q - prev).max() > 60:
                q = None                                                # a jump: a hand or a glare, not the sticker moving
            if q is None:                                               # hold the last corners for a few frames
                missed += 1
                if prev is None or missed > 12:
                    break
                found[i] = prev
                continue
            if prev is not None:
                q = 0.6 * q + 0.4 * prev                                # steadier corners
            found[i], prev, near, missed = q, q, q.mean(0), 0
        for _ in range(min(missed, 12)):                                # the held frames at the end were not found after all
            found.pop(max(found) if step > 0 else min(found), None)
    plates = {}
    for i, q in found.items():
        w = int(max(np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[2] - q[3])))
        h = int(max(np.linalg.norm(q[3] - q[0]), np.linalg.norm(q[2] - q[1])))
        if w < 80 or h < 30:
            continue
        key = (w // 8, h // 8)
        if key not in plates:
            plates[key] = text_plate(key[0] * 8 * 2, key[1] * 8 * 2)
        pl = plates[key]
        ph, pw = pl.shape
        M = cv2.getPerspectiveTransform(np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]]), np.float32(q))
        a = cv2.warpPerspective(pl, M, (W, H), flags=cv2.INTER_AREA).astype(float) / 255
        a *= cv2.GaussianBlur(paper(fr[i]).astype(float), (3, 3), 0)
        f = fr[i].astype(float)
        fr[i] = (f * (1 - a[..., None]) + INK * a[..., None]).astype(np.uint8)
    write(fr, out)
    return sorted(found)


def end_card(out, seconds):
    png = FILM / "work/pictures/end.png"
    if not png.exists():
        run("uv", "run", HERE.parent / "rehearsal/stills.py")
    out.parent.mkdir(parents=True, exist_ok=True)
    run("ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", png, "-vf", f"scale={W}:{H},fade=t=in:st=0:d=0.4",
        "-t", f"{seconds:.3f}", *ENC, out)


def main():
    TMP.mkdir(parents=True, exist_ok=True)
    made = []
    c = CLIPS

    def simple(line, clip):
        a, b = c[clip]["use"]
        length = sum(LENGTH[x] for x in line.split("-"))
        p = TMP / f"{clip}.mp4"
        if flow_part(clip, a, b, p):
            join([p], OUT / line / "clip.mp4", length)
            made.append(line)

    simple("1.1", "c1")                                                  # the Bob Short's own take
    parts = []                                                           # shot 2: four quick cuts
    for k in ("c2a", "c2b", "c2c", "c2d"):
        a, b = c[k]["use"]
        if flow_part(k, a, b, TMP / f"{k}.mp4"):
            parts.append(TMP / f"{k}.mp4")
    if len(parts) == 4:
        join(parts, OUT / "2.1/clip.mp4", LENGTH["2.1"])
        made.append("2.1")
    simple("3.1", "c3")
    simple("4.1", "c4")
    e = c["c5"]                                                          # shot 5: the sticker out of the screen
    if flow_part("c5", *e["use"], TMP / "c5.mp4"):
        got = sticker(TMP / "c5.mp4", TMP / "c5-words.mp4", e["use"][1] - e["use"][0] - 0.1, -1, **e["track"])
        print("c5 words on frames", got[:1], "to", got[-1:])
        join([TMP / "c5-words.mp4"], OUT / "5.1-6.1/clip.mp4", LENGTH["5.1"] + LENGTH["6.1"])
        made.append("5.1-6.1")
    a1, a2 = c["c6a"], c["c6b"]                                          # shot 6: on the door, then it opens
    if flow_part("c6a", *a1["use"], TMP / "c6a.mp4", a1.get("fit")) and flow_part("c6b", *a2["use"], TMP / "c6b.mp4", a2.get("fit")):
        g1 = sticker(TMP / "c6a.mp4", TMP / "c6a-words.mp4", a1.get("seed", 0.0), 0, **a1["track"])
        g2 = sticker(TMP / "c6b.mp4", TMP / "c6b-words.mp4", a2.get("seed", 0.0), 1, **a2["track"])
        print("c6a words on", len(g1), "frames; c6b on", len(g2))
        join([TMP / "c6a-words.mp4", TMP / "c6b-words.mp4"], OUT / "7.1/clip.mp4", LENGTH["7.1"])
        made.append("7.1")
    simple("8.1", "c7")
    end_card(OUT / "9.1/clip.mp4", LENGTH["9.1"])
    made.append("9.1")
    print("made:", " ".join(made))


if __name__ == "__main__":
    main()
