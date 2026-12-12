"""Render the 36-second Canvas timeline with Chromium and FFmpeg."""

import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright


PROJECT = Path(__file__).resolve().parent
ROOT = PROJECT.parent
CACHE = ROOT / ".cache"
STAGE = CACHE / "render"
MASTER = ROOT / "outputs" / "ascii-eye.mp4"
MIX = PROJECT / "local" / "mix.wav"
PLATES = PROJECT / "local" / "plates.js"
FPS = 30
TIMESCALE = 15360
END = 36 * FPS
CUTS = (0, 129, 257, 370, 514, 691, 836, 932, END)
SMOKE = ((329, 333), (738, 742), (1044, 1048))


def configure():
    STAGE.mkdir(parents=True, exist_ok=True)
    temp = CACHE / "tmp"
    temp.mkdir(exist_ok=True)
    for key in ("TEMP", "TMP", "TMPDIR"):
        os.environ[key] = str(temp)
    # Preserve the Linux browser installation when relocating runtime caches.
    if sys.platform.startswith("linux"):
        old = Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache"))
        os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH", str(old / "ms-playwright"))
    os.environ["XDG_CACHE_HOME"] = str(CACHE)
    for name in ("ffmpeg", "ffprobe"):
        if not shutil.which(name):
            raise SystemExit(f"Install {name} and add it to PATH before rendering.")


def signature():
    """Audio is muxed last, so changing the mix never invalidates video frames."""
    digest = hashlib.sha256(Path(__file__).read_bytes())
    extensions = {".html", ".js", ".mjs", ".css", ".json", ".svg", ".png", ".jpg",
                  ".jpeg", ".webp", ".woff", ".woff2", ".ttf", ".otf"}
    files = list(PROJECT.glob("*"))
    for subdir in ("assets", "local"):
        files.extend((PROJECT / subdir).rglob("*"))
    for path in sorted(files):
        if path.suffix.lower() not in extensions or not path.is_file():
            continue
        digest.update(path.relative_to(PROJECT).as_posix().encode("utf-8"))
        with path.open("rb") as src:
            for block in iter(lambda: src.read(1024 * 1024), b""):
                digest.update(block)
    return digest.hexdigest()


def probe(path, *args):
    command = ["ffprobe", "-v", "error", *args, "-of", "json", str(path)]
    return json.loads(subprocess.check_output(command))


def verify(path, count, audio=False):
    info = probe(path, "-select_streams", "v:0", "-show_packets", "-show_streams",
                 "-show_entries", "packet=pts,duration,flags:stream=codec_name,width,height,time_base,pix_fmt")
    stream = info["streams"][0]
    params = tuple(stream[k] for k in ("codec_name", "width", "height", "time_base", "pix_fmt"))
    if params != ("h264", 1920, 1080, f"1/{TIMESCALE}", "yuv420p"):
        raise ValueError(f"Unexpected video parameters in {path.name}: {params}")
    frames = info["packets"]
    if len(frames) != count or "K" not in frames[0]["flags"]:
        raise ValueError(f"{path.name}: expected {count} frames starting on a keyframe")
    step = TIMESCALE // FPS
    for n, frame in enumerate(frames):
        if frame["pts"] != n * step or frame["duration"] != step:
            raise ValueError(f"{path.name}: bad timing at frame {n}")
    tracks = probe(path, "-select_streams", "a", "-show_streams")["streams"]
    if len(tracks) != int(audio):
        raise ValueError(f"{path.name}: unexpected number of audio tracks")
    if audio:
        track = tracks[0]
        if (track["codec_name"], track["sample_rate"], track["channels"]) != ("aac", "48000", 2):
            raise ValueError(f"{path.name}: unexpected audio properties")
        if abs(float(track["duration"]) - count / FPS) > .002 or abs(float(track["start_time"])) > .001:
            raise ValueError(f"{path.name}: audio and video boundaries differ")


@dataclass(frozen=True)
class Segment:
    first: int
    stop: int

    @property
    def count(self):
        return self.stop - self.first

    @property
    def key(self):
        return f"{self.first:04d}-{self.stop:04d}"

    @property
    def file(self):
        return STAGE / f"{self.key}.mp4"


def encode(page, segment, path, errors):
    command = [
        "ffmpeg", "-nostdin", "-v", "error", "-xerror", "-y", "-filter_threads", "2",
        "-f", "image2pipe", "-framerate", str(FPS), "-threads", "1", "-c:v", "png", "-i", "pipe:0",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd,format=yuv420p",
        "-an", "-c:v", "libx264", "-threads", "4", "-profile:v", "high", "-level:v", "4.0",
        "-bf", "0", "-preset", "fast", "-crf", "14", "-color_primaries", "bt709",
        "-color_trc", "bt709", "-colorspace", "bt709", "-video_track_timescale", str(TIMESCALE),
        str(path),
    ]
    capture = """seconds => {
        window.__timelines.sasuke.seek(seconds);
        return document.querySelector('#film').toDataURL('image/png').split(',')[1];
    }"""
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for frame in range(segment.first, segment.stop):
            image = page.evaluate(capture, frame / FPS)
            if errors:
                raise RuntimeError("\n".join(errors))
            encoder.stdin.write(base64.b64decode(image))
            done = frame - segment.first + 1
            if done % 60 == 0:
                print(f"{segment.key}: {done}/{segment.count}", flush=True)
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, command)


def render(segment, digest, url):
    stamp = segment.file.with_suffix(".sha256")
    if segment.file.is_file() and stamp.is_file() and stamp.read_text() == digest:
        try:
            verify(segment.file, segment.count)
            print("Reusing", segment.key, flush=True)
            return
        except (ValueError, KeyError, IndexError, subprocess.CalledProcessError):
            print("Rebuilding incomplete segment", segment.key, flush=True)
    partial = segment.file.with_suffix(".partial.mp4")
    started = time.monotonic()
    print("Rendering", segment.key, flush=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, args=[
            "--disable-gpu", "--disable-breakpad", "--disable-background-networking",
            f"--disk-cache-dir={CACHE / 'browser' / segment.key}",
        ])
        try:
            page = browser.new_page(viewport={"width": 1920, "height": 1080})
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(url)
            page.evaluate("window.readyFilm")
            page.evaluate("document.fonts.ready.then(() => true)")
            if errors:
                raise RuntimeError("\n".join(errors))
            encode(page, segment, partial, errors)
        finally:
            browser.close()
    verify(partial, segment.count)
    partial.replace(segment.file)
    stamp.write_text(digest, encoding="ascii")
    print(f"Verified {segment.key} in {time.monotonic() - started:.1f}s", flush=True)


def assemble(segments, smoke):
    count = sum(segment.count for segment in segments)
    playlist = STAGE / "join.txt"
    playlist.write_text("".join(
        f"file '{s.file.name}'\nduration {s.count / FPS:.9f}\n" for s in segments
    ), encoding="ascii")
    partial = STAGE / "joined.partial.mp4"
    command = ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-y",
               "-f", "concat", "-safe", "1", "-i", str(playlist)]
    with_audio = MIX.is_file() and not smoke
    if with_audio:
        samples = count * 48000 // FPS
        command += ["-i", str(MIX), "-map", "0:v:0", "-map", "1:a:0",
                    "-af", f"aresample=48000,apad=whole_len={samples},atrim=end_sample={samples},asetpts=PTS-STARTPTS",
                    "-ac", "2", "-c:a", "aac", "-b:a", "288k"]
    else:
        command += ["-map", "0:v:0", "-an"]
    command += ["-c:v", "copy", "-video_track_timescale", str(TIMESCALE),
                "-movflags", "+faststart", str(partial)]
    subprocess.run(command, check=True)
    verify(partial, count, with_audio)
    target = STAGE / "smoke.mp4" if smoke else MASTER
    target.parent.mkdir(parents=True, exist_ok=True)
    partial.replace(target)
    print(f"{target} ({count} frames, {'AAC' if with_audio else 'silent'})", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jobs", type=int, choices=(1, 2, 3), default=1, help="Concurrent Chromium instances")
    parser.add_argument("--smoke", action="store_true", help="Only render 12 silent test frames in .cache/render")
    args = parser.parse_args()
    configure()
    digest = signature()
    url = (PROJECT / "index.html").as_uri()
    if PLATES.is_file():
        url += "?media=1"
    ranges = SMOKE if args.smoke else zip(CUTS, CUTS[1:])
    segments = [Segment(a, b) for a, b in ranges]
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        futures = [pool.submit(render, s, digest, url) for s in segments]
        try:
            for future in futures:
                future.result()
        except BaseException:
            for future in futures:
                future.cancel()
            raise
    if digest != signature():
        raise RuntimeError("Visual sources changed during render. Run the command again.")
    assemble(segments, args.smoke)


if __name__ == "__main__":
    main()
