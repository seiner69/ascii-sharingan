"""Build private ASCII source frames from one or more local clips.

Examples:
    python video/prepare.py --shot hand=hand.mp4 --shot pair=portrait.mp4
    python video/prepare.py --reel-a first.mp4 --reel-b second.mp4
"""
import argparse
import base64
import json
from pathlib import Path

import cv2

LOCAL = Path(__file__).resolve().parent / "local"
# Source frame ranges in the two-reel edit (1920x1080, 30 fps), inclusive.
# The last column caps the number of source images held in browser memory.
SHOTS = {
    "shore":     ("a", 3, 13, 11),
    "hand":      ("a", 15, 28, 14),
    "sweep":     ("a", 73, 89, 24),
    "seal":      ("a", 31, 40, 10),
    "close":     ("b", 123, 237, 62),
    "ms":        ("b", 241, 259, 19),
    "fist":      ("b", 283, 295, 13),
    "spirit":    ("b", 299, 334, 30),
    "aura":      ("b", 652, 677, 26),
    "amaterasu": ("b", 1765, 1801, 31),
    "left":      ("a", 44, 55, 12),
    "pair":      ("a", 224, 234, 11),
}


def sample(key, path, use_range):
    if not path.is_file():
        raise ValueError(f"Missing clip: {path}")
    cap = cv2.VideoCapture(str(path))
    try:
        if not cap.isOpened():
            raise ValueError(f"Cannot decode {path}")
        _, start, end, limit = SHOTS[key]
        if use_range:
            if abs(cap.get(cv2.CAP_PROP_FPS) - 30) > .01:
                raise ValueError("The two-reel preset expects 30 fps. Use --shot for other clips.")
        else:
            start, end = 0, int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) - 1
        if end < start:
            raise ValueError(f"Missing frame count for {key}")
        count = min(limit, end - start + 1)
        ids = [start + round(n * (end-start) / max(count-1, 1)) for n in range(count)]
        width = 944 if key in ("ms", "left", "pair", "close") else 768
        images, cursor = [], 0
        for frame in ids:
            if cursor != frame:
                cap.set(cv2.CAP_PROP_POS_FRAMES, frame)
            ok, img = cap.read()
            if not ok:
                raise ValueError(f"{key}: cannot read frame {frame} from {path}")
            cursor = frame + 1
            if use_range:
                if img.shape[:2] != (1080, 1920):
                    raise ValueError("The two-reel preset expects 1920x1080. Use --shot for other clips.")
                img = img[18:954, :]  # Exclude the original reels' burned-in captions.
            else:
                # Centre crop arbitrary footage to the aspect ratio of the active picture.
                h, w = img.shape[:2]
                cw, ch = min(w, round(h*1920/936)), min(h, round(w*936/1920))
                x, y = (w-cw)//2, (h-ch)//2
                img = img[y:y+ch, x:x+cw]
            img = cv2.resize(img, (width, round(width*936/1920)), interpolation=cv2.INTER_AREA)
            ok, encoded = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 95])
            if not ok:
                raise ValueError(f"{key}: JPEG encoding failed")
            images.append(base64.b64encode(encoded).decode("ascii"))
        return images
    finally:
        cap.release()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reel-a", type=Path)
    parser.add_argument("--reel-b", type=Path)
    parser.add_argument("--shot", action="append", default=[], metavar="NAME=FILE",
                        help="Override any of: " + ", ".join(SHOTS))
    args = parser.parse_args()
    reels = {"a": args.reel_a, "b": args.reel_b}
    jobs = {key: (reels[reel], True) for key, (reel, *_) in SHOTS.items() if reels[reel]}
    for spec in args.shot:
        key, _, name = spec.partition("=")
        if key not in SHOTS or not name:
            parser.error(f"Expected NAME=FILE for one of {', '.join(SHOTS)}")
        jobs[key] = (Path(name), False)
    if not jobs:
        parser.error("Provide --shot, --reel-a or --reel-b")
    frames = {}
    for key, (path, use_range) in jobs.items():
        frames[key] = sample(key, path, use_range)
        print(key, len(frames[key]), "frames")
    LOCAL.mkdir(exist_ok=True)
    partial = LOCAL / "plates.js.tmp"
    partial.write_text("window.localPlates=" + json.dumps(frames, separators=(",", ":")) + ";\n",
                       encoding="ascii")
    partial.replace(LOCAL / "plates.js")
    print("Prepared local/plates.js. Existing unlisted inserts use the built-in animation.")


if __name__ == "__main__":
    main()
