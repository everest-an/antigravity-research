#!/usr/bin/env python3
"""
Field calibration from a gaussmeter scan.

  python calibration.py field fieldmap.csv --I0 6.18 --out calib.json
      CSV columns: x_mm, z_mm, B_T   (mid-plane scan, y=0, at coil current I0)

      Computes the midpoint gradient d(B^2)/dx, picks the maximum inside the sample-
      accessible mask (default |x - x_mid| ... see options, in mm), and writes
          K2 = [d(B^2)/dx / (2 mu0)] / I0^2       so that  U(I) = K2 * I^2.
      Also produces a quick check against the 3D BEM prediction B_c = 0.966 mu0 N I / g.

  python calibration.py bicoil bi.csv --out bi.json
      CSV columns: I_A, B_T   (field at the slot centre vs current)
      reports linearity, saturation current, and the measured/BEM slope ratio.
"""
import argparse
import json
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

MU0 = 4e-7 * np.pi
N_TURNS = 400
GAP = 0.015
BEM_SLOPE = 0.966 * MU0 * N_TURNS / GAP  # T per A at the slot centre


def field_mode(args):
    d = np.genfromtxt(args.csv, delimiter=",", names=True)
    x = np.asarray(d["x_mm"], float); z = np.asarray(d["z_mm"], float); B = np.asarray(d["B_T"], float)
    xs = np.unique(np.round(x, 4)); zs = np.unique(np.round(z, 4))
    if len(xs) * len(zs) != len(x):
        raise SystemExit("fieldmap is not a complete regular grid (unique x * unique z != rows)")
    Bg = B.reshape(len(xs), len(zs))
    B2 = Bg ** 2
    gx, gz = np.gradient(B2, xs * 1e-3, zs * 1e-3, edge_order=2)  # per metre
    gmag = np.hypot(gx, gz)
    mask = (xs[:, None] >= args.xmin) & (xs[:, None] <= args.xmax) & (np.abs(zs[None, :]) <= args.zmax)
    gm = np.where(mask, np.abs(gx), 0.0)  # readout along x (radial) by default
    i, j = np.unravel_index(gm.argmax(), gm.shape)
    grad = float(gm[i, j])
    K2 = grad / (2 * MU0) / (args.I0 ** 2)
    Bc = float(Bg[np.argmin(abs(xs - 0.5 * (xs.min() + xs.max()))), np.argmin(abs(zs))])
    res = {"mode": "field", "I0_A": args.I0, "hotspot_x_mm": float(xs[i]), "hotspot_z_mm": float(zs[j]),
           "hotspot_B_T": float(Bg[i, j]), "grad_B2_x_T2_per_m": grad, "K2_per_A2": K2,
           "B_center_T": Bc, "B_per_A_measured": Bc / args.I0, "B_per_A_BEM": BEM_SLOPE,
           "ratio_measured_to_BEM": (Bc / args.I0) / BEM_SLOPE}
    Path(args.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))

    fig, ax = plt.subplots(figsize=(6.4, 5.2))
    im = ax.pcolormesh(xs, zs, Bg.T, shading="auto", cmap="inferno")
    ax.plot(xs[i], zs[j], "c*", ms=12)
    ax.set_xlabel("x (mm)"); ax.set_ylabel("z (mm)"); ax.set_title("measured |B| in the mid-plane")
    plt.colorbar(im, ax=ax, label="B (T)")
    fig.tight_layout(); fig.savefig(str(Path(args.out).with_suffix(".png")), dpi=150); plt.close(fig)


def bicoil_mode(args):
    d = np.genfromtxt(args.csv, delimiter=",", names=True)
    I = np.asarray(d["I_A"], float); B = np.asarray(d["B_T"], float)
    p = np.polyfit(I, B, 1)  # B = slope*I + c
    pred = BEM_SLOPE * I
    res = {"mode": "bicoil", "slope_T_per_A": float(p[0]), "intercept_T": float(p[1]),
           "BEM_slope_T_per_A": BEM_SLOPE, "ratio": float(p[0] / BEM_SLOPE),
           "max_resid_T": float(np.max(np.abs(B - (p[0] * I + p[1])))),
           "I_for_0p2T_A": float((0.2 - p[1]) / p[0]) if p[0] else None,
           "deviation_from_linear_at_Imax": float(abs(B[-1] - (p[0] * I[-1] + p[1])) / max(abs(B[-1]), 1e-12))}
    Path(args.out).write_text(json.dumps(res, indent=2), encoding="utf-8")
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="kind", required=True)
    f = sub.add_parser("field")
    f.add_argument("csv"); f.add_argument("--I0", type=float, required=True)
    f.add_argument("--xmin", type=float, default=70.0); f.add_argument("--xmax", type=float, default=90.0)
    f.add_argument("--zmax", type=float, default=10.0); f.add_argument("--out", default="calib.json")
    b = sub.add_parser("bicoil")
    b.add_argument("csv"); b.add_argument("--out", default="bi.json")
    a = ap.parse_args()
    (field_mode if a.kind == "field" else bicoil_mode)(a)
