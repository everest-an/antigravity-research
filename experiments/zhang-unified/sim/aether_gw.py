#!/usr/bin/env python3
"""
Einstein-Aether reading of Zhang's "vector light speed" (unit timelike vector field).

The most general generally covariant action for a unit timelike vector field
u_mu (u.u = -1) coupled to gravity is Einstein-Aether theory with four constants
c1..c4 (Jacobson & Mattingly 2004).  The speed of the spin-2 (gravitational-wave)
mode is

    c_T^2 = 1 / (1 - c1 - c3).

GW170817 + GRB 170817A: |c_T/c - 1| < 1e-15  ->  |c1 + c3| < 2e-15.

Writes sim/out/aether_results.md and sim/out/fig_aether.png
"""
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
OUT.mkdir(parents=True, exist_ok=True)
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

BOUND = 1e-15  # |c_T/c - 1| < 1e-15 (GW170817 + GRB 170817A)


def cT(c1, c3):
    s = c1 + c3
    if s >= 1.0:
        return np.inf
    return 1.0 / np.sqrt(1.0 - s)


rows = [(0.0, 0.0), (1e-6, 0.0), (1.0, 0.0), (0.5, 0.0), (0.5, -0.5), (-0.5, 0.0), (0.1, 0.1), (1e-15, 0.0), (-1e-15, 0.0)]
md = []
md.append("# “矢量光速”= 单位类时矢量场：Einstein–Aether 的约束\n")
md.append("由 `aether_gw.py` 生成。\n")
md.append("张的“矢量光速 C′，|C′| = c”若当作真实动力学场，最一般的协变写法是带四个常数 $c_1..c_4$ 的 Einstein–Aether 理论（$u_\\mu u^\\mu=-1$）。其自旋-2 引力波速度：\n")
md.append("$$c_T^2=\\frac{1}{1-c_1-c_3}.$$\n")
md.append(f"GW170817 + GRB 170817A 给出 $|c_T/c-1|<{BOUND}$，即 $|c_1+c_3|<{2*BOUND:.0e}$。\n")
md.append("| c1 | c3 | c1+c3 | c_T/c | 相对 c_T−1 |")
md.append("|---|---|---|---|---|")
for c1, c3 in rows:
    ct = cT(c1, c3)
    md.append(f"| {c1:g} | {c3:g} | {c1+c3:g} | {ct:.12g} | {abs(ct-1):.1e} |")
md.append("")
md.append("- 任何 O(0.1–1) 的 aether 参数给出 5%–40% 的引力波速度偏差（或直接无传播），被 GW170817 按 10¹⁴–10¹⁶ 个量级排除。")
md.append("- 允许的区域被压到 $c_1+c_3=0$ 的 10⁻¹⁵ 宽带上（图）。即使取 $c_1=-c_3$ 使 $c_T=c$，PPN 的 $\\alpha_1\\lesssim10^{-4}$、$\\alpha_2\\lesssim10^{-7}$，双脉冲星、宇宙学与物质扇洛伦兹破坏（$\\lesssim10^{-17}$）还会继续挤压剩下的组合。")
md.append("- 结论：把“矢量光速”形式化后，它就是一个被实验压到 GR 极限的以太理论；没有留下可模拟的新效应。\n")
md.append("![aether](out/fig_aether.png)")
(OUT / "aether_results.md").write_text("\n".join(md) + "\n", encoding="utf-8")

# figure: c_T vs s = c1+c3 (zoom around 0 + full)
fig, axes = plt.subplots(1, 2, figsize=(12, 4.4))
s = np.linspace(-2, 0.999, 4000)
ct = 1.0 / np.sqrt(1.0 - s)
axes[0].plot(s, ct, color="#2471a3", lw=1.4)
axes[0].axhline(1.0 + BOUND, color="#c0392b", ls="--", lw=0.8)
axes[0].axhline(1.0 - BOUND, color="#c0392b", ls="--", lw=0.8, label=r"GW170817: $|c_T-1|<10^{-15}$")
axes[0].set_yscale("log")
axes[0].set_xlabel("$c_1+c_3$"); axes[0].set_ylabel("$c_T/c$")
axes[0].set_title("Einstein–Aether 引力波速度 vs 参数和")
axes[0].set_xlim(-1.5, 0.99); axes[0].set_ylim(0.4, 20)
axes[0].legend(fontsize=8); axes[0].grid(alpha=0.3, which="both")
s2 = np.linspace(-2e-15, 2e-15, 400)
axes[1].plot(s2 * 1e15, 0.5 * s2 + 0.375 * s2 * s2, color="#2471a3", lw=1.6)  # expansion of 1/sqrt(1-s) - 1
axes[1].axhline(BOUND, color="#c0392b", ls="--", lw=1)
axes[1].axhline(-BOUND, color="#c0392b", ls="--", lw=1)
axes[1].set_xlabel("$(c_1+c_3)\\times10^{15}$"); axes[1].set_ylabel("$c_T/c-1$")
axes[1].set_title(r"放大后的允许带：宽 $2\times10^{-15}$")
axes[1].grid(alpha=0.3)
fig.tight_layout(); fig.savefig(OUT / "fig_aether.png", dpi=150); plt.close(fig)
print("wrote", OUT / "aether_results.md")
