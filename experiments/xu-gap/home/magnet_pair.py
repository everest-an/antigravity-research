#!/usr/bin/env python3
"""
Two-magnet kitchen-table version of the Xu direction test.

Geometry: two square NdFeB magnets (side a, thickness t) facing each other with a
gap g; magnetisation along the gap axis y.  Field in the mid-plane y = 0 is computed
exactly from the four charged pole faces (front/back of each magnet, surface charge
M = Br/mu0).  The mid-plane is the plane perpendicular to the field lines - the same
geometry as the slot of the Xu experiment, but with permanent magnets (no coil, no
AC, no heating).

Outputs (home/out/):
    results-magnetpair.md   predicted B, grad(B^2), accelerations and thread deflections
    fig_magnetpair.png      field map and sample-material deflection table
"""
import sys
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

MU0 = 4e-7 * np.pi
G = 9.81
A_SIDE = 0.020   # magnet side, m
T_THICK = 0.010  # magnet thickness, m
GAP = 0.020      # gap between facing faces, m
BR = 1.40        # remanence, T (N52)

# faces: (centre, u, v, charge_sign * Br/mu0)
faces = []
h = A_SIDE / 2
ag = GAP / 2
for sgn_front in (-1.0, +1.0):  # +y magnet south-facing (-), -y magnet north-facing (+)
    yf = sgn_front * ag
    yb = sgn_front * (ag + T_THICK)
    faces.append((np.array([0.0, yf, 0.0]), np.array([h, 0, 0]), np.array([0, 0, h]), sgn_front))
    faces.append((np.array([0.0, yb, 0.0]), np.array([h, 0, 0]), np.array([0, 0, h]), -sgn_front))


def rect_field(P, c, u, v):
    """Vector integral I = int_rect (P-r')/|P-r'|^3 dS' (uniform unit charge)."""
    hu = np.linalg.norm(u); hv = np.linalg.norm(v)
    uh = u / hu; vh = v / hv; nh = np.cross(uh, vh)
    d = P - c
    a = d @ uh; b = d @ vh; w = d @ nh
    wa = np.maximum(np.abs(w), 1e-12); w2 = wa * wa
    U1 = a - hu; U2 = a + hu; V1 = b - hv; V2 = b + hv
    R1 = np.sqrt(U1 * U1 + w2); R2 = np.sqrt(U2 * U2 + w2)
    Ia = (np.arcsinh(V2 / R1) - np.arcsinh(V2 / R2)) - (np.arcsinh(V1 / R1) - np.arcsinh(V1 / R2))
    Rv1 = np.sqrt(V1 * V1 + w2); Rv2 = np.sqrt(V2 * V2 + w2)
    Ib = (np.arcsinh(U2 / Rv1) - np.arcsinh(U2 / Rv2)) - (np.arcsinh(U1 / Rv1) - np.arcsinh(U1 / Rv2))
    ws = np.where(np.abs(w) > 1e-9, w, 1e-9)
    Iw = np.zeros(len(P))
    for U, su in ((U1, -1.0), (U2, +1.0)):
        for V, sv in ((V1, -1.0), (V2, +1.0)):
            R = np.sqrt(U * U + V * V + w2)
            Iw += su * sv * np.arctan((U * V) / (ws * R))
    return Ia[:, None] * uh[None, :] + Ib[:, None] * vh[None, :] + Iw[:, None] * nh[None, :]


def field(P):
    P = np.atleast_2d(P)
    B = np.zeros((len(P), 3))
    for c, u, v, sgn in faces:
        B += sgn * (BR / (4 * np.pi)) * rect_field(P, c, u, v)
    return B


# ---- mid-plane map
n = 161
xs = np.linspace(-0.02, 0.02, n)
zs = np.linspace(-0.02, 0.02, n)
XX, ZZ = np.meshgrid(xs, zs, indexing="ij")
P = np.column_stack([XX.ravel(), np.zeros(XX.size), ZZ.ravel()])
Bv = field(P).reshape(n, n, 3)
Bm = np.linalg.norm(Bv, axis=2)
B2 = Bm ** 2
gx, gz = np.gradient(B2, xs, zs, edge_order=2)  # T^2/m
gmag = np.hypot(gx, gz)

# accessible region for a 4 mm sample inside the face outline: |x|,|z| <= 8 mm
mask = (np.abs(XX) <= 0.008) & (np.abs(ZZ) <= 0.008)
gm = np.where(mask, gmag, 0.0)
i, k = np.unravel_index(gm.argmax(), gm.shape)
hot = (xs[i], zs[k])
ghx, ghz = gx[i, k], gz[i, k]
gmag_hot = float(gm[i, k])

MATS = [
    ("热解石墨", -4.5e-4, 2200, "抗磁，最强"),
    ("铋", -1.66e-4, 9780, "抗磁"),
    ("PMMA", -9.0e-6, 1180, "抗磁"),
    ("水", -9.05e-6, 1000, "抗磁"),
    ("铝", +2.2e-5, 2700, "顺磁（弱）"),
    ("硫酸锰 MnSO4·H2O", +2.5e-4, 2950, "顺磁盐（强）"),
    ("钆", +3.0e-2, 7900, "顺磁（铁磁近居里点，仅定性）"),
]

md = []
md.append("# 两磁铁“桌面版”方向检验（不需要线圈）\n")
md.append("由 `magnet_pair.py` 计算。几何：两块边长 20 mm、厚 10 mm 的 NdFeB 方磁铁，气隙 20 mm，剩磁取 1.40 T；磁化沿气隙轴 y，中平面 y=0 即“垂直磁力线的截面”。\n")
md.append(f"- 中平面中心 B = {Bm[n // 2, n // 2]:.3f} T；")
md.append(f"- 样品可取区域（|x|,|z| ≤ 8 mm，4 mm 样品）内最大 |∇B²| = {gmag_hot:.1f} T²/m，位于 x = {hot[0]*1e3:+.1f} mm, z = {hot[1]*1e3:+.1f} mm；")
sx = "+" if ghx > 0 else "-"
sz = "+" if ghz > 0 else "-"
md.append(f"- 该点 ∇B² 方向：({sx}x, {sz}z)。\n")
md.append("| 材料 | χ (SI) | ρ (kg/m³) | a = (χ/ρ)∇B²/(2μ₀) (m/s²) | 30 cm 摆偏转 (mm) | 方向 |")
md.append("|---|---|---|---|---|---|")
L = 0.30
for name, chi, rho, note in MATS:
    a = (chi / rho) * gmag_hot / (2 * MU0)
    # horizontal (x) component along the pendulum thread of length L: deflection = L * a_x / g
    ax = (chi / rho) * ghx / (2 * MU0)
    x_def = L * ax / G * 1e3
    md.append(f"| {name} | {chi:+.1e} | {rho} | {abs(a):.3f} | {x_def:+.2f} | {'向强场（气隙中心）' if chi > 0 else '向弱场（离开中心）'} |")
md.append("")
md.append("读法：在气隙中平面，磁场在中心最强、向外减弱。所以顺磁（MnSO₄、铝）向中心（径向向内）偏，抗磁（石墨、铋、PMMA）向外偏——**方向相反**。")
md.append("这与徐氏试验所说的“一切材料都向中心”相反；一个 ~¥100 的桌面实验就能检验。\n")

(OUT / "results-magnetpair.md").write_text("\n".join(md) + "\n", encoding="utf-8")
print("\n".join(md))

# ---- figure
fig, axes = plt.subplots(1, 2, figsize=(12, 4.8))
ax = axes[0]
im = ax.pcolormesh(XX * 1e3, ZZ * 1e3, Bm * 1e3, shading="auto", cmap="inferno")
ax.contour(XX * 1e3, ZZ * 1e3, Bm * 1e3, levels=[50, 100, 150, 200, 250], colors="w", linewidths=0.6)
ax.plot(hot[0] * 1e3, hot[1] * 1e3, "c*", ms=12, label="样品位置")
ax.add_patch(plt.Rectangle((-10, -10), 20, 20, fill=False, ec="cyan", ls="--", lw=1))
ax.set_xlabel("x (mm)"); ax.set_ylabel("z (mm)")
ax.set_title(f"中平面 |B| (mT)，气隙 {GAP*1e3:.0f} mm，Br={BR} T")
plt.colorbar(im, ax=ax, label="|B| (mT)")
ax.legend(fontsize=8)
ax = axes[1]
mats_plot = [m for m in MATS if m[0] != "钆"]
names = [m[0] for m in mats_plot]
vals = [L * ((m[1] / m[2]) * ghx / (2 * MU0)) / G * 1e3 for m in mats_plot]
cols = ["#2471a3" if v > 0 else "#c0392b" for v in vals]  # +x = away from centre (diamagnetic)
ax.barh(range(len(mats_plot)), vals, color=cols)
ax.axvline(0, color="k", lw=0.8)
ax.set_yticks(range(len(mats_plot))); ax.set_yticklabels(names, fontsize=8)
ax.set_xlabel("30 cm 摆的 x 向静态偏转 (mm)；+ = 离开中心")
ax.set_title("蓝 = 抗磁（离开中心，+），红 = 顺磁（向中心，−）；钆 −375 mm 未画出")
ax.grid(alpha=0.3, axis="x")
fig.tight_layout(); fig.savefig(OUT / "fig_magnetpair.png", dpi=150); plt.close(fig)
print("wrote", OUT / "results-magnetpair.md")
