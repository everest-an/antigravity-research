#!/usr/bin/env python3
"""
End-to-end dry run: generate synthetic raw traces in the real-data format, then run
pipeline.py on them.  Verifies that the field pipeline recovers the handbook slopes
(and detects a universal a0 anomaly if asked).

Usage:
    python dry_run.py                 # null scenario (conventional physics)
    python dry_run.py --anomaly 1e-4  # add a universal constant acceleration
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import lsim

HERE = Path(__file__).resolve().parent
G = 9.81
MATERIALS = [
    {"name": "PMMA", "chi": -9.0e-6, "rho": 1180},
    {"name": "MnSO4", "chi": 2.5e-4, "rho": 2950},
    {"name": "Al", "chi": 2.2e-5, "rho": 2700},
]
K2 = 14600.0  # U(I) = K2 I^2, from the BEM hot spot (sim/out/forces.json)
CURRENTS = [2.0, 4.0, 6.0, 8.0]
REPS = 3
FS = 30.0
T_TOT = 60.0
T_ON, T_OFF = 10.0, 40.0
L = 0.30
Q = 1500.0
SIGMA_UM = 5.0
DRIFT_UM_S = 0.5
SWING_UM = 20.0


def phi_unit(t):
    w0 = np.sqrt(G / L)
    gamma = w0 / (2 * Q)
    u = ((t >= T_ON) & (t < T_OFF)).astype(float)
    _, y, _ = lsim(([1.0], [1.0, 2 * gamma, w0 * w0]), U=u, T=t)
    return np.ravel(y)


def make_scenario(out_dir, anomaly):
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True)
    cfg = {"L_m": L, "Q": Q, "t_on": T_ON, "t_off": T_OFF, "sigma_um": SIGMA_UM,
           "K2_per_A2": K2, "materials": MATERIALS}
    (out_dir / "config.json").write_text(json.dumps(cfg, indent=2))
    rng = np.random.default_rng(20261221)
    t = np.arange(0.0, T_TOT, 1.0 / FS)
    phi = phi_unit(t) * 1e6  # um per m/s^2
    for m in MATERIALS:
        S = m["chi"] / m["rho"]
        for I in CURRENTS:
            a_true = S * K2 * I * I + anomaly
            for rep in range(1, REPS + 1):
                x = a_true * phi
                x += rng.normal(0, DRIFT_UM_S) * (t - 30.0)
                x += SWING_UM * rng.normal(0, 1) * np.exp(-(np.sqrt(G / L) / (2 * Q)) * t) * np.cos(np.sqrt(G / L) * t + rng.uniform(0, 2 * np.pi))
                x += rng.normal(0, SIGMA_UM, len(t))
                fn = out_dir / f"{m['name']}__{I:.1f}__r{rep}.csv"
                np.savetxt(fn, np.column_stack([t, x]), delimiter=",", header="t_s,x_um", comments="", fmt="%.9f")
    return out_dir


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--anomaly", type=float, default=0.0)
    ap.add_argument("--out", type=Path, default=HERE / "dryrun_data")
    args = ap.parse_args()
    d = make_scenario(args.out, args.anomaly)
    print(f"generated {len(list(d.glob('*.csv')))} traces in {d}  (anomaly a0 = {args.anomaly:g} m/s^2)")
    subprocess.run([sys.executable, str(HERE / "pipeline.py"), str(d)], check=True)
    summ = json.loads((d / "summary.json").read_text(encoding="utf-8"))
    print("decision:", summ["decision"], "| chi2 p =", round(summ["p_chi2"], 3), "| Z0 =", round(summ["Z0"], 2))
    for k, v in summ["materials"].items():
        print(f"  {k:6s} S_fit={v['S']*1e9:+.2f}  S_hb={v['S_hb']*1e9:+.2f}  z={v['z']:+.2f}  a0={v['a0']*1e6:+.2f}e-6")


if __name__ == "__main__":
    main()
