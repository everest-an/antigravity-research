#!/usr/bin/env python3
"""
Track a bright (or dark) spot in a sequence of images (PNG/BMP/TIFF) with only
PIL + numpy; no OpenCV required.

Usage:
  python track_frames.py frames_dir --px-um 4.0 --fps 30 --out trace.csv
  python track_frames.py frames_dir --px-um 4.0 --fps 30 --mode dark --thresh 40 --roi 40,30,600,400
  python track_frames.py --demo              # self-test on synthetic frames

Each output row: t_s, x_um, y_um, area_px (centroid of pixels above/below threshold,
intensity-weighted).  Image x is column, y is row (downwards); convert to lab axes in
the run sheet.  For a 60 s record the frame count is ~1800; a phone camera produces
this easily (30 fps, 640x480 is enough for ~4-10 um/px with a macro lens).
"""
import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

EXT = (".png", ".bmp", ".tif", ".tiff", ".jpg", ".jpeg")


def load_gray(path):
    return np.asarray(Image.open(path).convert("L"), dtype=np.float64)


def centroid(img, thresh=None, mode="bright", roi=None):
    if roi is not None:
        x0, y0, x1, y1 = [int(v) for v in roi]
        sub = img[y0:y1, x0:x1]
    else:
        x0 = y0 = 0
        sub = img
    if thresh is None:
        med = np.median(sub)
        if mode == "bright":
            thresh = med + 0.5 * (sub.max() - med)
        else:
            thresh = med - 0.5 * (med - sub.min())
    if mode == "bright":
        w = np.where(sub > thresh, sub - thresh, 0.0)
    else:
        w = np.where(sub < thresh, thresh - sub, 0.0)
    tot = w.sum()
    if tot <= 0:
        return np.nan, np.nan, 0
    yy, xx = np.mgrid[0:sub.shape[0], 0:sub.shape[1]]
    return float((xx * w).sum() / tot + x0), float((yy * w).sum() / tot + y0), int((w > 0).sum())


def track(frames_dir, px_um, fps, thresh=None, mode="bright", roi=None, out="trace.csv"):
    files = sorted(p for p in Path(frames_dir).iterdir() if p.suffix.lower() in EXT)
    rows = []
    for k, p in enumerate(files):
        img = load_gray(p)
        x, y, area = centroid(img, thresh, mode, roi)
        rows.append((k / fps, x * px_um, y * px_um, area))
    arr = np.array(rows)
    np.savetxt(out, arr, delimiter=",", header="t_s,x_um,y_um,area_px", comments="", fmt="%.5f")
    ok = np.isfinite(arr[:, 1])
    print(f"tracked {len(files)} frames -> {out}; valid {ok.sum()}; "
          f"x range {np.nanmin(arr[:,1]):.1f}..{np.nanmax(arr[:,1]):.1f} um")
    return arr


def demo():
    d = Path(__file__).resolve().parent / "_demo_frames"
    d.mkdir(exist_ok=True)
    rng = np.random.default_rng(1)
    H, W = 120, 160
    yy, xx = np.mgrid[0:H, 0:W]
    for k in range(30):
        cx, cy = 60 + 2.0 * k, 50 + 0.3 * k
        img = 30 + 10 * rng.normal(size=(H, W))
        img += 180 * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * 3.0 ** 2))
        Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(d / f"f{k:04d}.png")
    arr = track(d, px_um=5.0, fps=30.0, out=str(d / "demo_trace.csv"))
    x = arr[:, 1]
    slope = np.polyfit(arr[:, 0], x, 1)[0]
    print(f"demo check: x moves {slope:.2f} um/s (expected 300 um/s); y drift {np.polyfit(arr[:,0], arr[:,2], 1)[0]:.1f} um/s (expected 45)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("frames_dir", nargs="?", default=None)
    ap.add_argument("--px-um", type=float, default=5.0, help="micrometres per pixel")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--thresh", type=float, default=None)
    ap.add_argument("--mode", choices=["bright", "dark"], default="bright")
    ap.add_argument("--roi", type=str, default=None, help="x0,y0,x1,y1 in pixels")
    ap.add_argument("--out", type=str, default="trace.csv")
    ap.add_argument("--demo", action="store_true")
    a = ap.parse_args()
    if a.demo:
        demo()
    else:
        roi = [int(v) for v in a.roi.split(",")] if a.roi else None
        track(a.frames_dir, a.px_um, a.fps, a.thresh, a.mode, roi, a.out)
