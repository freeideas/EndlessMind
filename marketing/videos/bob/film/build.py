#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
"""Build each shot's picture (work/film/clips/<line id>/clip.mp4) for rough-cut.py from the Flow clips, the
real screen recordings and the cards, then nothing else: rough-cut.py lays the approved sound and captions.

  uv run film/build.py            (from marketing/videos/bob/)

Inputs: work/film/flow/<clip>.mp4 (clips.json names them), ../footage/bob/localhost.mp4 and coder.mp4 (real
recordings made on the EndlessMind AgentVM desktop), work/film/cut/lines.json (each shot's length, from a
first run of the cut). A shot whose inputs are missing is skipped."""
import json
import pathlib
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = pathlib.Path(__file__).resolve().parent
BOB = HERE.parent
WORK = BOB / "work/film"
FLOW = WORK / "flow"
OUT = WORK / "clips"
FOOT = BOB.parent / "footage/bob"
W, H, FPS = 1080, 1920, 30
BG, FG, ACCENT, MUTED = (18, 17, 16), (239, 235, 228), (242, 169, 59), (168, 161, 150)   # endlessmind.com's colours (site/style.css)
SANS = "/System/Library/Fonts/SFNS.ttf"
SENTENCE = "My friends don't believe my game is real. Put it online using EndlessMind.com. I want a link I can send them."
CLIPS = json.loads((HERE / "clips.json").read_text())
LENGTH = {r["id"]: r["seconds"] for r in json.loads((BOB / "work/film/cut/lines.json").read_text())}
ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]


def run(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"failed: {' '.join(map(str, cmd))[:300]}\n{r.stderr[-1500:]}")


def font(size, bold=False):
    f = ImageFont.truetype(SANS, size)
    try:
        f.set_variation_by_name("Bold" if bold else "Regular")
    except Exception:
        pass
    return f


def wrap(d, text, fnt, width):
    lines, cur = [], ""
    for word in text.split():
        t = f"{cur} {word}".strip()
        if d.textlength(t, font=fnt) <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = word
    return lines + [cur]


def flow_part(name, a, b, out, seconds=None):
    """A stretch of a Flow clip, at the film's size and frame rate; given seconds, slowed (or sped) to last
    exactly that long."""
    src = FLOW / f"{name}.mp4"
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


def sentence_card(path):
    """Bob's sentence, large, in a quoted box: on top of the real screen, so it can be read on a phone."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    fnt = font(58, bold=True)
    lines = wrap(d, f"“{SENTENCE}”", fnt, W - 200)
    lh = 74
    top = 250
    d.rounded_rectangle((60, top - 40, W - 60, top + lh * len(lines) + 40), radius=28, fill=(250, 248, 244, 240))
    for i, l in enumerate(lines):
        d.text((100, top + i * lh), l, font=fnt, fill=(31, 29, 26))
    img.save(path)


def screen(src, at, crop, out, seconds, speed=1.0, card=None, zoom=0.04, bg_top=0):
    """A stretch of a real screen recording: the cropped part large in the middle, the rest of the same frame
    blurred behind it (from bg_top down, so a bright browser bar does not show), a slow push-in; optionally the
    sentence card on top."""
    x, y, w, h = crop
    big_w = W - 60
    big_h = round(h * big_w / w)
    flt = (f"[0]setpts=PTS/{speed},fps={FPS},split[a][b];"   # fps here: zoompan below counts frames, not time
           f"[a]crop=iw:ih-{bg_top}:0:{bg_top},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:3,eq=brightness=-0.25[bg];"
           f"[b]crop={w}:{h}:{x}:{y},scale={big_w}:{big_h}:flags=lanczos[fg];"
           f"[bg][fg]overlay=(W-w)/2:(H-h)/2-80,"
           f"zoompan=z='1+{zoom}*on/({seconds}*{FPS})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS}")
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", f"{at:.3f}", "-i", src]
    if card:
        cmd += ["-loop", "1", "-i", card]
        flt += "[v];[v][1]overlay=0:0"
    run(*cmd, "-filter_complex", flt, "-t", f"{seconds:.3f}", *ENC, out)


def restack(src, at, pieces, out, seconds):
    """A still stretch of a real screen recording with its lines re-wrapped larger: each piece (x, y, w, h,
    scale) of the same frame is cut out and stacked down the middle, on that frame blurred. Nothing is
    retyped; a long link split at a character boundary reads on a phone where the whole line could not."""
    n = len(pieces)
    flt = f"[0]fps={FPS},split={n + 1}[bg0]" + "".join(f"[p{i}]" for i in range(n)) + ";"
    flt += f"[bg0]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:3,eq=brightness=-0.25[b0];"
    sizes = [(round(p[2] * p[4]), round(p[3] * p[4])) for p in pieces]
    beside = [len(p) > 5 and p[5] == "right" for p in pieces]         # "right": on the same row, after the piece before
    total = sum(h for (_, h), b in zip(sizes, beside) if not b) + 40 * (n - 1 - sum(beside))
    top, left = (H - total) // 2 - 80, 60
    for i, (p, (sw, sh)) in enumerate(zip(pieces, sizes)):
        x, y, w, h = p[:4]
        if beside[i]:
            top -= sizes[i - 1][1] + 40
            left += sizes[i - 1][0]
        else:
            left = 60
        flt += f"[p{i}]crop={w}:{h}:{x}:{y},scale={sw}:{sh}:flags=lanczos[c{i}];"
        flt += f"[b{i}][c{i}]overlay={left}:{top}[b{i + 1}];"
        top += sh + 40
    flt = flt.rstrip(";").rsplit(f"[b{n}]", 1)[0]
    run("ffmpeg", "-y", "-v", "error", "-ss", f"{at:.3f}", "-i", src, "-filter_complex", flt, "-t", f"{seconds:.3f}", *ENC, out)


def end_card(path):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    rows = [("Tell your AI coder.", font(80, True), FG, 34), ("Then you can send", font(80, True), FG, 0),
            ("your friends a link.", font(80, True), FG, 70), ("EndlessMind.com", font(104, True), ACCENT, 26),
            ("free and open", font(60), MUTED, 0)]
    total = sum(f.size + 24 + gap for _, f, _, gap in rows)
    y = (H - total) // 2 - 80
    for text, f, col, gap in rows:
        d.text(((W - d.textlength(text, font=f)) // 2, y), text, font=f, fill=col)
        y += f.size + 24 + gap
    img.save(path)


def main():
    tmp = WORK / "parts"
    tmp.mkdir(parents=True, exist_ok=True)
    made = []
    c = {k: v for k, v in CLIPS.items() if not k.startswith("_") and k != "TAIL"}

    def simple(line, clip):
        use = c[clip]["use"]
        spans = use if isinstance(use[0], list) else [use]                # several stretches: cut together, then fitted;
        spans = [x if len(x) == 3 else [clip, *x] for x in spans]          # [other clip, a, b] takes a stretch of another take
        whole = sum(b - a for _, a, b in spans)
        parts = []
        for n, (src, a, b) in enumerate(spans):
            p = tmp / f"{clip}-{n}.mp4"
            if not flow_part(src, a, b, p, (b - a) * LENGTH[line] / whole if c[clip].get("fit") else None):
                return
            parts.append(p)
        join(parts, OUT / line / "clip.mp4", LENGTH[line])
        made.append(line)

    simple("1.1", "c1")
    simple("2.1", "c2")
    simple("3.1", "c34")                                                   # Bob explains
    simple("4.1", "c4")                                                    # the friends laugh, over his shoulder
    simple("9.1", "c10")
    simple("10.1", "c11")

    if (FOOT / "localhost.mp4").exists():                                  # shot 5: the address bar, nothing of the game
        (OUT / "5.1").mkdir(parents=True, exist_ok=True)
        screen(FOOT / "localhost.mp4", 1.0, (230, 92, 420, 70), OUT / "5.1/clip.mp4", LENGTH["5.1"], zoom=0.06, bg_top=170)
        made.append("5.1")

    card = tmp / "sentence.png"
    sentence_card(card)
    coder = FOOT / "coder.mp4"
    TYPED = (4.0, 16.4)          # in coder.mp4: the sentence being typed
    LINK = 118.0                 # the answer with the link on screen
    if coder.exists() and (FLOW / "c7.mp4").exists():                     # shot 6: Bob types, then the real screen
        bob = 1.2
        flow_part("c7", c["c7"]["use"][0], c["c7"]["use"][0] + bob, tmp / "c7.mp4")
        rest = LENGTH["6.1"] - bob
        screen(coder, TYPED[0], (0, 952, 1000, 62), tmp / "s7.mp4", rest, speed=(TYPED[1] - TYPED[0]) / (rest - 0.6), card=card)
        join([tmp / "c7.mp4", tmp / "s7.mp4"], OUT / "6.1/clip.mp4", LENGTH["6.1"])
        made.append("6.1")
    if coder.exists() and (FLOW / "c8.mp4").exists():                     # shot 7: the real link, then Bob sends it
        show = 2.6
        C = 12                   # the terminal's character width; the link is cut between characters, "m/" put back after "co"
        restack(coder, LINK, [(24, 238, 600, 30, 1.6), (26, 287, 40 * C, 26, 2.0), (26 + 40 * C, 287, 20 * C, 26, 2.0),
                              (26 + 60 * C, 287, 21 * C, 26, 2.0), (26, 313, 2 * C, 26, 2.0, "right")], tmp / "s8.mp4", show)
        a = c["c8"]["use"][0]
        flow_part("c8", a, a + LENGTH["7.1"] - show, tmp / "c8.mp4")
        join([tmp / "s8.mp4", tmp / "c8.mp4"], OUT / "7.1/clip.mp4", LENGTH["7.1"])
        made.append("7.1")
    if all((FLOW / f"c9{k}.mp4").exists() for k in "abc"):                 # shot 8: a cut on each buzz
        cuts = [0.0, 2.2, 4.5, LENGTH["8.1"]]
        parts = []
        for i, k in enumerate("abc"):
            a = c[f"c9{k}"]["use"][0]
            flow_part(f"c9{k}", a, a + cuts[i + 1] - cuts[i], tmp / f"c9{k}.mp4")
            parts.append(tmp / f"c9{k}.mp4")
        join(parts, OUT / "8.1/clip.mp4", LENGTH["8.1"])
        made.append("8.1")

    png = tmp / "end.png"                                                  # shot 11: the end card, held
    end_card(png)
    (OUT / "11.1").mkdir(parents=True, exist_ok=True)
    run("ffmpeg", "-y", "-v", "error", "-loop", "1", "-i", png, "-vf", "fade=t=in:st=0:d=0.4", "-t", f"{LENGTH['11.1']:.3f}", *ENC,
        OUT / "11.1/clip.mp4")
    made.append("11.1")
    print("made:", " ".join(made))


if __name__ == "__main__":
    main()
