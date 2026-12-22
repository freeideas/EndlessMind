#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright"]
# ///
"""Render the sad-link Short: film.html drawn frame by frame in Chromium, then voice, music and effects mixed under it.

    uv run render.py                 # work/sad-link.mp4 (1080x1920, 30 fps, -14 LUFS)
    uv run render.py --stills 0,3,8  # work/stills/t<sec>.png only, to look at moments

Needs work/voice.mp3, work/music.mp3 and work/sfx/*.mp3 (see README.md for how they were made).
"""
import argparse
import json
import re
import shutil
import subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
WORK = HERE / "work"
FPS = 30
VOICE_AT = 0.1     # same as film.html
LENGTH = 33.0       # same as film.html


def W(s: float) -> float:
    return s + VOICE_AT


# (file, time on the film's clock, gain in dB)
EFFECTS = [("pop", 0.1, -6), ("pop", W(3.5), -9), ("error", W(7.4), -5)]
EFFECTS += [("ding", W(s), -10) for s in (8.82, 10.7)]
EFFECTS += [("pop", W(12.3), -7), ("typing", W(14.6), -12), ("pop", W(17.5), -9), ("pop", W(18.2), -6)]
EFFECTS += [("pop", W(21.3), -9), ("pop", W(22.1), -9), ("end", W(30.0), -8)]


def browser(p):
    exe = shutil.which("chromium") or shutil.which("google-chrome") or shutil.which("chrome")
    b = p.chromium.launch(executable_path=exe, args=["--allow-file-access-from-files"])
    page = b.new_page(viewport={"width": 1080, "height": 1920})
    page.goto((HERE / "film.html").as_uri())
    page.evaluate("document.fonts.ready")
    return b, page


def stills(times: list[float]) -> None:
    out = WORK / "stills"
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b, page = browser(p)
        for t in times:
            page.evaluate(f"draw({t})")
            page.screenshot(path=str(out / f"t{t:05.2f}.png"))
        b.close()
    print(out)


def chunk(args) -> None:
    start, stop = args
    frames = WORK / "frames"
    with sync_playwright() as p:
        b, page = browser(p)
        for f in range(start, stop):
            page.evaluate(f"draw({f / FPS})")
            page.screenshot(path=str(frames / f"{f:05d}.jpg"), type="jpeg", quality=95)
        b.close()


def picture(path: Path, workers: int = 5) -> None:
    """Frames as JPEGs (PNG screenshots of the grain are six times slower), in parallel, then one encode."""
    frames = WORK / "frames"
    shutil.rmtree(frames, ignore_errors=True)
    frames.mkdir(parents=True)
    n = round(LENGTH * FPS)
    step = -(-n // workers)
    with ProcessPoolExecutor(workers) as ex:
        list(ex.map(chunk, [(i, min(n, i + step)) for i in range(0, n, step)]))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(frames / "%05d.jpg"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", str(path)], check=True)


def sound(path: Path) -> None:
    ins = ["-i", str(WORK / "voice.mp3"), "-i", str(WORK / "music.mp3"), "-i", str(WORK / "music.mp3")]
    parts = [f"[0:a]adelay={int(VOICE_AT * 1000)}:all=1,apad[v]",
             # muffled under the problem, open from the sentence on, dead silent while the chat is, back for the answer
             f"[1:a]asplit=2[mx][my];[mx]lowpass=f=700,volume=-20dB,afade=t=out:st={W(13.6):.2f}:d=0.4,apad[m1]",
             f"[my]volume=-19dB,afade=t=in:st={W(14.3):.2f}:d=0.15,afade=t=out:st={W(20.5):.2f}:d=0.2,atrim=0:{W(20.8):.2f},apad[m1b]",
             f"[2:a]volume=-18dB,afade=t=in:st={W(22.9):.2f}:d=0.1,afade=t=out:st={LENGTH - 1.6:.2f}:d=1.5,apad[m2]"]
    labels = ["[v]", "[m1]", "[m1b]", "[m2]"]
    for i, (name, at, gain) in enumerate(EFFECTS):
        ins += ["-i", str(WORK / "sfx" / f"{name}.mp3")]
        parts.append(f"[{i + 3}:a]volume={gain}dB,adelay={int(at * 1000)}:all=1,apad[e{i}]")
        labels.append(f"[e{i}]")
    mix = "".join(labels) + f"amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{LENGTH},aformat=sample_rates=48000:channel_layouts=stereo"
    graph = ";".join(parts) + ";" + mix
    raw = WORK / "mix-raw.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *ins, "-filter_complex", graph, str(raw)], check=True)
    # two-pass loudness to -14 LUFS, true peak -1.5 dB
    r = subprocess.run(["ffmpeg", "-i", str(raw), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = json.loads(re.search(r"\{[^{}]*\}", r.stderr[r.stderr.rfind("[Parsed_loudnorm"):]).group(0))
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", af, str(path)], check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--stills", help="comma-separated seconds")
    ap.add_argument("--sound-only", action="store_true", help="remix the sound onto the last picture")
    a = ap.parse_args()
    if a.stills:
        stills([float(x) for x in a.stills.split(",")])
        return
    pic, snd, out = WORK / "picture.mp4", WORK / "sound.wav", WORK / "sad-link.mp4"
    if not a.sound_only:
        picture(pic)
    sound(snd)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(pic), "-i", str(snd), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    print(out)


if __name__ == "__main__":
    main()
