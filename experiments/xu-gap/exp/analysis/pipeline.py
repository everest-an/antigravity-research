#!/usr/bin/env python3
"""
Stage-2/3 data pipeline for real records.

Expected input
--------------
A folder containing:
  config.json
  *.csv  with columns: t_s, x_um        (one file per run, 60 s, 30 fps)
  file name:  <material>__<current_A>__<rep>.csv

config.json
-----------
{
  "L_m": 0.30, "Q": 1500, "t_on": 10.0, "t_off": 40.0, "sigma_um": 5.0,
  "K2_per_A2": 14600.0,                  # U(I) = K2 * I^2  [a = (chi/rho) * U]
  "materials": [{"name": "PMMA", "chi": -9.0e-6, "rho": 1180}, ...]
}

Outputs (in the input folder or --out)
--------------------------------------
report.md       per-material slopes vs handbook, chi2, Z0, decision
summary.json    machine-readable numbers
fig_decision.png
"""
import argparse
import json
import re
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import stats

import common

plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False
NAME_RE = re.compile(r"^(?P<name>.+)__(?P<I>[0-9.]+)__r(?P<rep>[0-9]+)\.csv$")


def load_trace(path):
    arr = np.genfromtxt(path, delimiter=",", names=True)
    cols = arr.dtype.names
    t = np.asarray(arr["t_s"], float)
    x = np.asarray(arr["x_um"], float)
    ok = np.isfinite(t) & np.isfinite(x)
    return t[ok], x[ok]


def run_file(exp_dir, fname, cfg):
    m = NAME_RE.match(fname)
    if not m:
        return None
    t, x = load_trace(exp_dir / fname)
    # CSV rounding can make t slightly non-uniform; rebuild the uniform grid (lsim requires it)
    if len(t) > 3:
        t = np.linspace(t[0], t[-1], len(t))
    fit = common.fit_trace(t, x, sigma_um=cfg.get("sigma_um", 5.0),
                           L=cfg.get("L_m", 0.30), Q=cfg.get("Q", 1500.0),
                           t_on=cfg.get("t_on", 10.0), t_off=cfg.get("t_off", 40.0))
    return {"material": m.group("name"), "I": float(m.group("I")), "rep": int(m.group("rep")),
            "a": fit["a"], "sigma": fit["sigma"]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("exp_dir", type=Path)
    ap.add_argument("--out", type=Path, default=None)
    args = ap.parse_args()
    exp_dir = args.exp_dir
    out = args.out or exp_dir
    out.mkdir(parents=True, exist_ok=True)
    cfg = json.loads((exp_dir / "config.json").read_text(encoding="utf-8"))
    mat_cfg = {m["name"]: m for m in cfg["materials"]}
    K2 = float(cfg["K2_per_A2"])
    runs = [r for r in (run_file(exp_dir, p.name, cfg) for p in sorted(exp_dir.glob("*.csv"))) if r]
    if not runs:
        raise SystemExit("no matching CSV runs found")

    # group by material, current -> weighted mean
    mats = sorted(set(r["material"] for r in runs))
    summary = {"K2_per_A2": K2, "materials": {}, "runs": len(runs)}
    rows = []
    for name in mats:
        rs = [r for r in runs if r["material"] == name]
        Is = sorted(set(r["I"] for r in rs))
        a_bar, a_sem = [], []
        for I in Is:
            rr = [r for r in rs if r["I"] == I]
            w = np.array([1.0 / r["sigma"] ** 2 for r in rr])
            a_bar.append(float(np.sum(w * np.array([r["a"] for r in rr])) / np.sum(w)))
            a_sem.append(float(1.0 / np.sqrt(np.sum(w))))
        a_bar = np.array(a_bar); a_sem = np.array(a_sem)
        U = K2 * np.array(Is) ** 2
        A = np.column_stack([np.ones_like(U), U])
        W = np.diag(1.0 / a_sem ** 2)
        cov = np.linalg.inv(A.T @ W @ A)
        p = cov @ (A.T @ W @ a_bar)
        a0, S = float(p[0]), float(p[1])
        s_a0, s_S = float(np.sqrt(cov[0, 0])), float(np.sqrt(cov[1, 1]))
        S_hb = mat_cfg[name]["chi"] / mat_cfg[name]["rho"] if name in mat_cfg else np.nan
        sig_tot = float(np.sqrt(s_S ** 2 + (0.05 * abs(S_hb)) ** 2)) if np.isfinite(S_hb) else s_S
        z = (S - S_hb) / sig_tot if np.isfinite(S_hb) else np.nan
        summary["materials"][name] = {"I": Is, "a_mean": a_bar.tolist(), "a_sem": a_sem.tolist(),
                                      "S": S, "s_S": s_S, "S_hb": float(S_hb), "z": float(z),
                                      "a0": a0, "s_a0": s_a0,
                                      "sign_ok": bool(np.sign(S) == np.sign(S_hb)) if np.isfinite(S_hb) else None}
        rows.append((name, S_hb, S, s_S, z, a0, s_a0))

    # decision statistics
    zs = np.array([m["z"] for m in summary["materials"].values() if np.isfinite(m["z"])])
    chi2 = float(np.sum(zs ** 2)); dof = len(zs)
    p_chi2 = float(stats.chi2.sf(chi2, dof)) if dof else np.nan
    a0s = np.array([m["a0"] for m in summary["materials"].values()])
    sa0 = np.array([m["s_a0"] for m in summary["materials"].values()])
    w0 = 1.0 / sa0 ** 2
    Z0 = float(np.sum(w0 * a0s) / np.sqrt(np.sum(w0)))
    signs_ok = sum(m["sign_ok"] for m in summary["materials"].values() if m["sign_ok"] is not None)
    n_sign = sum(m["sign_ok"] is not None for m in summary["materials"].values())
    decision = "conventional" if (p_chi2 > 0.01 and abs(Z0) < 5 and signs_ok == n_sign) else "ANOMALY / check"
    summary.update({"chi2": chi2, "dof": dof, "p_chi2": p_chi2, "Z0": Z0,
                    "signs_ok": signs_ok, "n_sign": n_sign, "decision": decision})

    md = ["# 实测数据管线报告", "",
          f"输入目录：`{exp_dir}`；记录数：{len(runs)}；U(I) = K2·I²，K2 = {K2:.4e}", "",
          "| 材料 | χ/ρ 手册 (10⁻⁹ m³/kg) | S 拟合 (10⁻⁹) | σ_S (10⁻⁹) | z | a₀ (10⁻⁶ m/s²) | σ_a₀ | 符号 |",
          "|---|---|---|---|---|---|---|---|"]
    for name, Shb, S, sS, z, a0, sa0 in rows:
        md.append(f"| {name} | {Shb*1e9:+.2f} | {S*1e9:+.2f} | {sS*1e9:.3f} | {z:+.2f} | {a0*1e6:+.2f} | {sa0*1e6:.2f} | {'✓' if np.sign(S)==np.sign(Shb) else '✗'} |")
    md += ["", f"- χ² = {chi2:.1f}（dof = {dof}，p = {p_chi2:.3f}）；Z₀ = {Z0:+.2f}；符号正确 {signs_ok}/{n_sign}。",
           f"- 判定：**{decision}**（常规需要 p>0.01、|Z₀|<5、符号全对；见 `../PROTOCOL.md` 阶段 3）。", ""]
    (out / "report.md").write_text("\n".join(md), encoding="utf-8")
    (out / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")

    fig, ax = plt.subplots(figsize=(7.5, 4.6))
    xpos = np.arange(len(rows))
    ax.errorbar(xpos - 0.15, [r[2] * 1e9 for r in rows], yerr=[r[3] * 1e9 for r in rows], fmt="o", color="#2471a3", label="拟合 S")
    ax.plot(xpos + 0.15, [r[1] * 1e9 for r in rows], "k_", ms=14, mew=2, label="手册 χ/ρ")
    ax.set_xticks(xpos); ax.set_xticklabels([r[0] for r in rows], rotation=20, ha="right")
    ax.set_yscale("symlog", linthresh=1); ax.set_ylabel(r"$\chi/\rho$ ($10^{-9}$ m$^3$/kg)")
    ax.set_title(f"实测斜率与手册值（{decision}）"); ax.grid(alpha=0.3); ax.legend(fontsize=8)
    fig.tight_layout(); fig.savefig(out / "fig_decision.png", dpi=150); plt.close(fig)
    print(json.dumps({k: summary[k] for k in ("chi2", "p_chi2", "Z0", "signs_ok", "n_sign", "decision")}, ensure_ascii=False))
    print("wrote", out / "report.md")


if __name__ == "__main__":
    main()
