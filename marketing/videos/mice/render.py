#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright"]
# ///
"""Render the wide video: film.html drawn frame by frame in Chromium, then voice, music and effects mixed under it.

    uv run render.py                 # work/mice.mp4 (1920x1080, 30 fps, -14 LUFS)
    uv run render.py --stills 0,3,8  # one sheet of moments, work/stills.jpg
    uv run render.py --parts 0,4     # draw only the first and last fifth again
    uv run render.py --sound-only    # remix the sound onto the last picture

Frames go straight into ffmpeg, so nothing piles up on the disk. Needs work/ as README.md says.
"""
import argparse, json, re, subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WORK = HERE / "work"
FPS, LENGTH, VOICE_AT = 30, 124.4, 0.2   # the last two as in film.html


def at(i):
    return json.loads((WORK / "data.js").read_text(encoding="utf-8").split("WORDS = ")[1].split(";\n")[0])[i][0] + VOICE_AT


def open_film(p):
    b = p.chromium.launch(executable_path="/usr/bin/chromium", args=["--allow-file-access-from-files"])
    page = b.new_page(viewport={"width": 1920, "height": 1080})
    page.on("pageerror", lambda e: print("ERROR", e))
    page.goto((HERE / "film.html").as_uri())
    page.evaluate("window.ready()")
    return b, page


def stills(times):
    out = WORK / "stills"
    out.mkdir(exist_ok=True)
    for f in out.glob("*.jpg"):
        f.unlink()
    with sync_playwright() as p:
        b, page = open_film(p)
        for n, t in enumerate(times):
            page.evaluate(f"draw({t})")
            page.screenshot(path=str(out / f"{n:03d}.jpg"), type="jpeg", quality=90)
        b.close()
    cols = 3
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(out / "%03d.jpg"), "-vf", f"scale=640:-1,tile={cols}x{-(-len(times) // cols)}", "-frames:v", "1", str(WORK / "stills.jpg")], check=True)


def part(a):
    k, start, stop = a
    out = WORK / f"part{k}.mp4"
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast",
                           "-threads", "2", "-crf", "17", "-pix_fmt", "yuv420p", str(out)], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b, page = open_film(p)
        for f in range(start, stop):
            page.evaluate(f"draw({f / FPS})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=93))
        b.close()
    ff.stdin.close()
    assert ff.wait() == 0
    return out


def picture(path, only=None, workers=5):
    n = round(LENGTH * FPS)
    step = -(-n // workers)
    with ProcessPoolExecutor(workers) as ex:
        jobs = [(k, i, min(n, i + step)) for k, i in enumerate(range(0, n, step))]
        done = dict(zip([j[0] for j in jobs if not only or j[0] in only], ex.map(part, [j for j in jobs if not only or j[0] in only])))
    for k, i, stop in jobs:   # parts not drawn again are cut from the last picture; each starts on a key frame
        if k not in done:
            done[k] = WORK / f"part{k}.mp4"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{i / FPS + .001:.3f}", "-i", str(path), "-frames:v", str(stop - i), "-c", "copy", "-avoid_negative_ts", "make_zero", str(done[k])], check=True)
    parts = [done[k] for k in sorted(done)]
    path = path.with_name("picture-new.mp4")
    (WORK / "parts.txt").write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(WORK / "parts.txt"), "-c", "copy", str(path)], check=True)
    for p in parts:
        p.unlink()
    path.replace(WORK / "picture.mp4")


def sound(path):
    fx = [("squeak", at(1), -13), ("squeak", at(3), -16), ("slap", at(9), -9), ("pop", at(18), -12), *[("pop", at(40) + i * .22, -14) for i in range(4)], ("pop", at(64), -12), ("reveal", at(80) - .2, -17), ("slap", at(110), -11), ("error", at(112) + .5, -15),
          ("slap", at(130), -11), ("reveal", at(142) - .2, -17), ("typing", at(169), -20), ("typing", at(177), -20), ("typing", at(188), -20), ("error", at(230), -14), ("ding", at(241), -14), ("ding", at(256) - .3, -13), *[("pop", at(260 + i), -12) for i in range(4)],
          ("squeak", at(274), -12), ("squeak", at(282), -12), ("squeak", at(284), -12), ("pop", at(333), -14), ("pop", at(335), -14), ("pop", at(337), -14), ("end", at(362) + .2, -14)]
    ins, parts, labels = ["-i", str(WORK / "take1.mp3"), "-stream_loop", "-1", "-i", str(WORK / "music.mp3")], [], ["[v]", "[m]"]
    parts += [f"[0:a]adelay={int(VOICE_AT * 1000)}:all=1,apad[v]",
              f"[1:a]volume=-24dB,volume=0:enable='between(t,{at(71) - .2:.2f},{at(77) - .2:.2f})',afade=t=out:st={LENGTH - 2}:d=2[m]"]   # quiet while the problem lands
    for i, (name, when, gain) in enumerate(fx):
        ins += ["-i", str(WORK / "sfx" / f"{name}.mp3")]
        parts.append(f"[{i + 2}:a]volume={gain}dB,adelay={int(when * 1000)}:all=1,apad[e{i}]")
        labels.append(f"[e{i}]")
    mix = "".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{LENGTH},aformat=sample_rates=48000:channel_layouts=stereo"
    raw = WORK / "mix-raw.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", ";".join(parts) + ";" + mix, "-t", str(LENGTH), str(raw)], check=True)
    r = subprocess.run(["ffmpeg", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
    m = json.loads(re.search(r"\{[^{}]*\}", r.stderr[r.stderr.rfind("[Parsed_loudnorm"):]).group(0))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000", str(path)], check=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--stills")
    ap.add_argument("--parts", help="draw only these fifths again, for example 0,4")
    ap.add_argument("--sound-only", action="store_true")
    a = ap.parse_args()
    if a.stills:
        stills([float(x) for x in a.stills.split(",")])
    else:
        if not a.sound_only:
            picture(WORK / "picture.mp4", {int(x) for x in a.parts.split(",")} if a.parts else None)
        sound(WORK / "sound.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(WORK / "picture.mp4"), "-i", str(WORK / "sound.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(WORK / "mice.mp4")], check=True)
        print(WORK / "mice.mp4")
