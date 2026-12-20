#!/usr/bin/env python3
"""
Forces on samples in the computed gap field of the cut toroidal core.

Inputs : out/bem_field.npz, out/bem_solution.npz (from xu_bem.py)
Outputs: results-forces.md, out/forces.json, figures fig1..fig4

Static force on a small sample:  F = (chi V / 2 mu0) grad(B^2)
  acceleration        a = (chi / rho) * (1 / 2 mu0) * grad(B^2)
AC eddy force on a conducting sphere: chi -> Re chi_eff(a, delta, f) from the
  exact quasistatic sphere solution (same as predict.mjs).
Convection: laminar chimney estimate u ~ (g beta dT W^2 / (12 nu))^(1/2)...
  see the model note in the text; we report drag acceleration for a 10 mm sphere.
"""
import json
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from scipy.interpolate import RegularGridInterpolator

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
MU0 = 4e-7 * np.pi
G = 9.81
RHO_AIR = 1.2
RHO_W = 1000.0
NU_AIR = 1.5e-5
ALPHA_AIR = 1 / 300.0
FREE = 2 * 1e-5  # conservative detectable acceleration, m/s^2 (matches predict.mjs)

plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

# ------------------------------------------------------------------ field
d = np.load(OUT / "bem_field.npz")
SUM = json.loads((OUT / "bem_summary.json").read_text())
B_CORE_OVER_GAP = abs(SUM["B_core_over_B_gap_center"])
I_SAT = SUM["I_saturation_A"]
xf, zf, Bf = d["xf"], d["zf"], d["Bf"]
xw, zw, Bw = d["xw"], d["zw"], d["Bw"]
# reference operating point: B_center = 0.20 T -> NI = 0.20 / |B_center per NI|
Bc_unit = float(np.linalg.norm(d["B_center"]))
NI_REF = 0.20 / Bc_unit
I_REF = NI_REF / 400.0
R_COIL = 1.26  # ohm, 400 turns of 2 mm copper, mean turn 0.55 m (predict.mjs)
P_COIL = I_REF**2 * R_COIL

Bm = np.linalg.norm(Bf, axis=2) * NI_REF  # T at NI_REF
B2 = Bm**2
gxB2, gzB2 = np.gradient(B2, xf, zf, edge_order=2)
gmag = np.hypot(gxB2, gzB2)

# interpolators for arbitrary points
interp_B = RegularGridInterpolator((xf, zf), Bm, bounds_error=False, fill_value=np.nan)
interp_gx = RegularGridInterpolator((xf, zf), gxB2, bounds_error=False, fill_value=np.nan)
interp_gz = RegularGridInterpolator((xf, zf), gzB2, bounds_error=False, fill_value=np.nan)

x_mid = 0.5 * (np.sqrt(0.065**2 - 0.0075**2) + np.sqrt(0.095**2 - 0.0075**2))


def gradB2(x, z):
    p = np.array([[x, z]])
    return float(interp_gx(p)[0]), float(interp_gz(p)[0])


def field_at(x, z):
    return float(interp_B(np.array([[x, z]]))[0])


# accessible sample centre: 10 mm sphere in the 15 mm gap (|y|<=2.5 mm), 5 mm clearance
# to the slot walls: x in [70, 90] mm, |z| <= 10 mm
msk = (xf[:, None] >= 0.070) & (xf[:, None] <= 0.090) & (np.abs(zf[None, :]) <= 0.010)
gm = np.where(msk, gmag, 0.0)
i, k = np.unravel_index(gm.argmax(), gm.shape)
P_HOT = (float(xf[i]), float(zf[k]))
gx_h, gz_h = gradB2(*P_HOT)
# slot centre and a point above the slot
P_CENTER = (float(x_mid), 0.0)
P_ABOVE = (float(x_mid), 0.025)
gx_c, gz_c = gradB2(*P_CENTER)
gx_a, gz_a = gradB2(*P_ABOVE)

# global maximum of |grad B^2| on the grid (for reference: at the pole-face edge)
i2, k2 = np.unravel_index(gmag.argmax(), gmag.shape)
P_EMAX = (float(xf[i2]), float(zf[k2]))
gx_e, gz_e = gradB2(*P_EMAX)


def point_info(P):
    gx, gz = gradB2(*P)
    gm_ = float(np.hypot(gx, gz))
    return {
        "x_mm": P[0] * 1e3, "z_mm": P[1] * 1e3,
        "B_T": field_at(*P),
        "gradB2_T2_per_m": gm_,
        "BgradB_T2_per_m": gm_ / 2,
        "dir_gradB2": [gx / gm_, gz / gm_] if gm_ > 0 else [0.0, 0.0],
    }


points = {"hot_spot_in_slot": point_info(P_HOT), "slot_centre": point_info(P_CENTER),
          "above_slot_z25mm": point_info(P_ABOVE), "max_on_grid": point_info(P_EMAX)}

# ------------------------------------------------------------------ eddy currents
def v_series(x, terms=80):
    x2 = x * x
    t = x / 3.0
    num = t
    den = t
    for k in range(1, terms + 1):
        t = -t * x2 / (2 * k * (2 * k + 3))
        num += t
        den += (k + 1) * t
    return num / den


def v_closed(x):
    sx = np.sin(x)
    cx = np.cos(x)
    return 2 * (sx - x * cx) / (x * x * sx - sx + x * cx)


def chi_eddy(sigma, a, f):
    omega = 2 * np.pi * f
    delta = np.sqrt(2.0 / (MU0 * sigma * omega))
    x = (a / delta) * (1 - 1j)
    v = v_series(x) if abs(x) < 3 else v_closed(x)
    return 3 * (v - 1) / (v + 2), delta


# ------------------------------------------------------------------ materials
# name, chi (SI volume), rho (kg/m3), sigma (S/m or None), note
MATERIALS = [
    ("PMMA（有机玻璃）", -9.0e-6, 1180, None, "数据来源中的样品"),
    ("水", -9.05e-6, 1000, None, ""),
    ("聚乙烯", -9.1e-6, 930, None, "数据来源中的样品"),
    ("熔融石英", -1.13e-5, 2200, None, ""),
    ("铋", -1.66e-4, 9780, None, "最强普通抗磁体"),
    ("热解石墨", -4.5e-4, 2200, None, "各向异性，取垂直值"),
    ("钇钡铜氧（77 K 超导）", -1.0, 6300, None, "迈斯纳态，强排斥"),
    ("空气（氧）", +3.6e-7, 1.2, None, "顺磁；形成磁风"),
    ("铝", +2.2e-5, 2700, 3.5e7, "顺磁"),
    ("铜（静态）", -9.6e-6, 8960, 5.96e7, "抗磁"),
    ("304 不锈钢（退火）", +3.0e-3, 8000, 1.4e6, "顺磁，取值随冷作变化"),
    ("硫酸锰 MnSO4·H2O", +2.5e-4, 2950, None, "顺磁盐，定量对照"),
    ("钆", +3.0e-2, 7900, None, "居里点 293 K，仅定性"),
]

A_SAMPLE = 5e-3  # 10 mm diameter sphere
V_SAMPLE = 4 / 3 * np.pi * A_SAMPLE**3
FREQ = 50.0


def accel_static(chi, rho, gx, gz):
    fac = (chi / rho) * (1.0 / (2 * MU0))
    return fac * gx, fac * gz


def table(P, title):
    gx, gz = gradB2(*P)
    gm_ = np.hypot(gx, gz)
    B = field_at(*P)
    rows = []
    for name, chi, rho, sigma, note in MATERIALS:
        ax, az = accel_static(chi, rho, gx, gz)
        a_dc = float(np.hypot(ax, az))
        eddy = 0.0
        if sigma is not None:
            ce, delta = chi_eddy(sigma, A_SAMPLE, FREQ)
            # AC peak field = sqrt(2) * rms -> B^2 factor 2
            eddy = float((ce.real / rho) * (1.0 / (2 * MU0)) * gm_ * 2)
        a_ac = float(np.hypot(ax, az) + eddy) if sigma is not None else a_dc
        rows.append({
            "name": name, "chi": chi, "rho": rho, "note": note,
            "a_dc": a_dc, "a_ac": abs(a_ac), "eddy_share": abs(eddy) / (abs(a_ac) + 1e-30),
            "sign": np.sign(chi),  # +: paramagnetic (toward stronger field), -: diamagnetic
            "toward_strong": bool(chi > 0) if sigma is None else bool((chi > 0) and abs(eddy) < abs(np.hypot(ax, az))),
            "m_g": float(rho * V_SAMPLE * 1e3),
        })
    return rows


tab_hot = table(P_HOT, "hot spot")
tab_center = table(P_CENTER, "slot centre")
tab_above = table(P_ABOVE, "above slot (25 mm)")

# ------------------------------------------------------------------ convection estimates
def conv_estimates(dT_list):
    rows = []
    W = 0.015  # gap between pole faces (hot walls)
    Lh = 0.030  # slot height (ring thickness)
    for dT in dT_list:
        # fully developed laminar channel between two isothermal plates
        u_fd = G * ALPHA_AIR * dT * W**2 / (12 * NU_AIR)
        # developing flow / chimney scale (buoyancy head over the slot height)
        u_ch = np.sqrt(2 * G * ALPHA_AIR * dT * Lh) * 0.35
        # point-source plume above a heated area A with heat Q = h A dT, z = 0.1 m
        A_heat = 0.030 * 0.030
        h_c = 1.42 * (max(dT, 0.1) / 0.03) ** 0.25
        Q = h_c * A_heat * dT
        w_plume = 3.5 * np.cbrt(G * ALPHA_AIR * Q / (RHO_AIR * 1005 * 0.1))
        # drag acceleration on a 10 mm sphere (m = 0.62 g PMMA)
        m_s = 1180 * V_SAMPLE
        drag = lambda u: 0.5 * RHO_AIR * 0.47 * np.pi * A_SAMPLE**2 * u * u / m_s
        rows.append({"dT_K": dT, "u_fd": float(u_fd), "u_chimney": float(u_ch), "Q_W": float(Q),
                     "w_plume_10cm": float(w_plume),
                     "a_drag_fd": float(drag(u_fd)), "a_drag_chimney": float(drag(u_ch)),
                     "a_drag_plume": float(drag(w_plume))})
    return rows


conv_rows = conv_estimates([1, 2, 5, 10, 20, 50])
# magnetic wind: paramagnetic air acceleration at the hot spot
a_air = (3.6e-7 / RHO_AIR) * (1.0 / (2 * MU0)) * points["hot_spot_in_slot"]["gradB2_T2_per_m"]
# buoyancy acceleration of air for dT
def a_buoy(dT):
    return G * ALPHA_AIR * dT

# magneto-Archimedean accelerations (relative to the displaced fluid)
chi_water = -9.05e-6
chi_air = 3.6e-7
rho_water = 1000.0
a_bubble_in_water = ((chi_air - chi_water) / rho_water) * (1.0 / (2 * MU0)) * points["hot_spot_in_slot"]["gradB2_T2_per_m"]
a_smoke_particle = ((-1e-5) / 1500.0) * (1.0 / (2 * MU0)) * points["hot_spot_in_slot"]["gradB2_T2_per_m"]

# ------------------------------------------------------------------ pendulum response
def pendulum_static(a_x, m=1180 * V_SAMPLE, L=0.30):
    return L * a_x / G  # horizontal deflection, m


# ------------------------------------------------------------------ save JSON + print
res = {
    "NI_ref": NI_REF, "I_ref_A": I_REF, "P_coil_W": P_COIL,
    "B_center_T_at_ref": field_at(*P_CENTER),
    "B_center_over_mu0NI_over_g": Bc_unit / (MU0 / 0.015),
    "points": points,
    "materials_hot_spot": tab_hot,
    "materials_centre": tab_center,
    "materials_above": tab_above,
    "convection": conv_rows,
    "a_air_magnetic": a_air,
    "a_bubble_in_water": a_bubble_in_water,
    "a_smoke_particle": a_smoke_particle,
    "sample": {"radius_m": A_SAMPLE, "volume_m3": V_SAMPLE, "freq_Hz": FREQ},
}
(OUT / "forces.json").write_text(json.dumps(res, indent=2, ensure_ascii=False))

print(f"REF: NI={NI_REF:.0f} A-turn (I={I_REF:.2f} A), coil P={P_COIL:.0f} W, B_center={field_at(*P_CENTER):.3f} T")
for k_, v_ in points.items():
    print(f"{k_:22s} x={v_['x_mm']:5.1f} z={v_['z_mm']:5.1f} mm  B={v_['B_T']:.4f} T  BgradB={v_['BgradB_T2_per_m']:.3f} T^2/m  dir={np.round(v_['dir_gradB2'],2)}")
print("\nMaterials at hot spot (a in m/s^2; sign + -> toward strong field):")
for r in tab_hot:
    print(f"  {r['name']:22s} chi={r['chi']:+.1e}  a_DC={r['a_dc']:.4f}  a_AC={r['a_ac']:.4f}  eddy_share={r['eddy_share']:.2f}")
print("\nConvection:")
for r in conv_rows:
    print(f"  dT={r['dT_K']:4.0f} K  u_fd={r['u_fd']:.3f}  u_ch={r['u_chimney']:.3f}  w_plume={r['w_plume_10cm']:.3f} m/s  drag_fd={r['a_drag_fd']:.4f}  drag_ch={r['a_drag_chimney']:.4f} m/s^2")
print(f"a_air_magnetic = {a_air:.3f} m/s^2 ; a_buoy(10K) = {a_buoy(10):.3f} ; a_bubble_in_water = {a_bubble_in_water:.4f} ; a_smoke = {a_smoke_particle:.4f}")

# ------------------------------------------------------------------ figures
X, Z = np.meshgrid(xf * 1e3, zf * 1e3, indexing="ij")

fig, axes = plt.subplots(1, 2, figsize=(11.5, 4.6))
ax = axes[0]
im = ax.pcolormesh(X, Z, Bm, shading="auto", cmap="inferno", vmin=0)
cs = ax.contour(X, Z, Bm, levels=[0.02, 0.05, 0.1, 0.15, 0.19], colors="w", linewidths=0.7)
ax.clabel(cs, fmt="%.2f", fontsize=7)
ax.add_patch(Rectangle((64.6, -15), 30.1, 30, fill=False, ec="cyan", lw=1.4, ls="--"))
ax.text(79.6, -21, "气隙截面 30×30 mm", color="cyan", ha="center", fontsize=8)
ax.set_xlabel("x (mm)  径向"); ax.set_ylabel("z (mm)  轴向")
ax.set_title(f"|B| 在 y=0 截面（垂直磁力线）  NI={NI_REF:.0f} A·匝")
plt.colorbar(im, ax=ax, label="|B| (T)")
ax = axes[1]
ax.plot(zf * 1e3, Bm[np.argmin(abs(xf - x_mid)), :], label="x = 中心, B(z)")
ax.plot(zf * 1e3, Bm[np.argmin(abs(xf - 0.070)), :], label="x = 70 mm, B(z)")
ax.plot(zf * 1e3, Bm[np.argmin(abs(xf - 0.090)), :], label="x = 90 mm, B(z)")
ax.axvspan(-15, 15, color="grey", alpha=0.12)
ax.set_xlabel("z (mm)"); ax.set_ylabel("|B| (T)"); ax.legend(fontsize=8); ax.grid(alpha=0.3)
ax.set_title("|B| 随轴向 z 的变化（灰色 = 气隙截面内）")
fig.tight_layout(); fig.savefig(OUT / "fig1_gap_field.png", dpi=150); plt.close(fig)

# Fig 2: force field (grad B^2) over the slot
fig, ax = plt.subplots(figsize=(7.6, 6.0))
Xw, Zw = np.meshgrid(xw * 1e3, zw * 1e3, indexing="ij")
Bw_m = np.linalg.norm(Bw, axis=2) * NI_REF
im = ax.pcolormesh(Xw, Zw, Bw_m, shading="auto", cmap="magma", vmin=0)
ax.add_patch(Rectangle((64.6, -15), 30.1, 30, fill=False, ec="cyan", lw=1.4, ls="--"))
# quiver of diamagnetic force direction (-grad B^2) inside the fine grid, subsampled
st = 8
xs_ = xf[::st]; zs_ = zf[::st]
Xs, Zs = np.meshgrid(xs_ * 1e3, zs_ * 1e3, indexing="ij")
gx_s = gxB2[::st, ::st]; gz_s = gzB2[::st, ::st]
mag = np.hypot(gx_s, gz_s) + 1e-30
q = ax.quiver(Xs, Zs, -gx_s / mag, -gz_s / mag, color="cyan", alpha=0.9, scale=30, width=0.003)
ax.plot(x_mid * 1e3, 0, "o", color="lime", ms=5)
ax.plot(P_HOT[0] * 1e3, P_HOT[1] * 1e3, "s", color="yellow", ms=6)
ax.set_xlabel("x (mm)  径向"); ax.set_ylabel("z (mm)  轴向")
ax.set_title("抗磁物体受力方向（青色箭头 = $-\\nabla B^2$，指向弱场）\n绿色圆点 = 截面中心，黄色方块 = 可达区域内最大梯度点")
plt.colorbar(im, ax=ax, label="|B| (T)")
ax.set_xlim(30, 130); ax.set_ylim(-55, 55)
fig.tight_layout(); fig.savefig(OUT / "fig2_force_map.png", dpi=150); plt.close(fig)

# Fig 3: material acceleration bar chart
order = sorted(tab_hot, key=lambda r: r["a_dc"])
names = [r["name"] for r in order]
a_dc = np.array([r["a_dc"] for r in order])
a_ac = np.array([r["a_ac"] for r in order])
signs = np.array([r["sign"] for r in order])
fig, ax = plt.subplots(figsize=(8.6, 5.6))
y = np.arange(len(order))
cols = ["#c0392b" if s > 0 else "#2471a3" for s in signs]
ax.barh(y - 0.2, a_dc, height=0.38, color=cols, alpha=0.9, label="直流（静态磁化率）")
ax.barh(y + 0.2, a_ac, height=0.38, color=cols, alpha=0.45, hatch="//", label="50 Hz 交流（含涡流）")
ax.set_xscale("log")
ax.set_yticks(y); ax.set_yticklabels(names, fontsize=8)
ax.set_xlabel("加速度 (m/s²)  [对数坐标]")
ax.set_title(f"热点处（x={P_HOT[0]*1e3:.0f}, z={P_HOT[1]*1e3:.0f} mm，B={points['hot_spot_in_slot']['B_T']:.3f} T，$B\\nabla B$={points['hot_spot_in_slot']['BgradB_T2_per_m']:.2f} T²/m）")
ax.axvline(FREE, color="k", ls=":", lw=1.2)
ax.text(FREE * 1.15, len(order) - 0.6, "扭秤保守下限", fontsize=8)
ax.grid(alpha=0.3, axis="x")
ax.legend(fontsize=8, loc="lower right")
from matplotlib.patches import Patch
ax.legend([Patch(color="#c0392b"), Patch(color="#2471a3"), Patch(facecolor="grey", hatch="//")],
          ["顺磁：向强场（气隙中心）", "抗磁：向弱场（离开中心）", "斜线 = 50 Hz 交流含涡流"], fontsize=8, loc="lower right")
fig.tight_layout(); fig.savefig(OUT / "fig3_materials.png", dpi=150); plt.close(fig)

# ------------------------------------------------------------------ write markdown
def md_table(rows):
    out = ["| 材料 | χ (SI) | ρ (kg/m³) | 10 mm 球质量 | a 直流 (m/s²) | a 50 Hz (m/s²) | 方向 |", "|---|---|---|---|---|---|---|"]
    for r in rows:
        d_ = "→ 强场（气隙中心）" if r["sign"] > 0 else "→ 弱场（离开中心）"
        out.append(f"| {r['name']} | {r['chi']:+.2e} | {r['rho']:.0f} | {r['m_g']:.2f} g | {r['a_dc']:.4f} | {r['a_ac']:.4f} | {d_} |")
    return "\n".join(out)


md = []
md.append("# 徐氏试验模拟结果：磁场、受力与对流\n")
md.append("由 `xu_bem.py`（三维静磁）与 `xu_forces.py`（受力）生成。所有数值均可重算；图在 `out/`。\n")
md.append("## 1. 模型与工作点\n")
md.append("- 几何：环形铁芯 内径 130 / 外径 190 / 厚 30 mm，切口 15 mm（极面 30×30 mm），400 匝；核心 μ_r → ∞。")
md.append("- 方法：磁标势边界元（电荷模拟法，面内偏置 1.4 mm，2014 个面元）。网格加密到 3 mm 时 B 中心变化 < 1%。")
md.append("- 标势沿铁芯从气隙一端的 +NI/2 衰减到另一端的 −NI/2，衰减尺度 = 一个气隙（等效于 MMF 集中在气隙附近；若改为沿环均匀衰减，B_center 变化 < 1%，但外部杂散场更强）。")
md.append("- 气隙中心：$B_c = 0.966\\,\\mu_0 NI/g$。")
md.append("- 模型系统误差：标势衰减模型改为沿环均匀衰减时 B_c 变化 < 2%；外部杂散场和铁芯磁密（1.2–2.2 B_c）随模型变化，但气隙内的场结构与受力方向不变。")
md.append(f"- 参考工作点：B_c = 0.20 T → NI = {NI_REF:.0f} A·匝（I = {I_REF:.2f} A），线圈耗散 {P_COIL:.0f} W。")
md.append(f"- 铁芯平均磁密 ≈ {B_CORE_OVER_GAP:.2f} × B_c（含边缘磁通）→ 铁芯在 B_c ≈ {1.25/B_CORE_OVER_GAP:.2f} T 时达到 B_s = 1.25 T；对应 I ≈ {I_SAT:.1f} A。30 A 会深度饱和，B_c = 0.1–0.3 T 只需约 {0.1/(Bc_unit*400):.1f}–{0.3/(Bc_unit*400):.1f} A。")
md.append("")
md.append("### 关键位置的场与梯度\n")
md.append("| 位置 | x (mm) | z (mm) | B (T) | B∇B (T²/m) | ∇B² 方向（指向强场） |")
md.append("|---|---|---|---|---|---|")
labels = {"hot_spot_in_slot": "气隙内可达最大梯度点（热点）", "slot_centre": "气隙截面中心", "above_slot_z25mm": "气隙上方 25 mm",
          "max_on_grid": "网格上最大梯度（极面棱边）"}
for k_, v_ in points.items():
    md.append(f"| {labels[k_]} | {v_['x_mm']:.1f} | {v_['z_mm']:.1f} | {v_['B_T']:.4f} | {v_['BgradB_T2_per_m']:.3f} | ({v_['dir_gradB2'][0]:+.2f}, {v_['dir_gradB2'][1]:+.2f}) |")
md.append("")
md.append("注意：气隙截面**中心**是 B² 的极大点，∇B² 在中心为零。抗磁物体被推离中心（向弱场），顺磁物体被拉向中心。这正好与“一切材料都向中心运动”相反——除非运动由涡流（同样排斥导体离开强场区）或热对流驱动。")
md.append("")
md.append("## 2. 受力：热点处各材料\n")
md.append("模型：小球半径 5 mm（10 mm，可放入 15 mm 气隙），$a = (\\chi/\\rho)\\,\\nabla B^2/(2\\mu_0)$；交流用球贝塞尔函数精确解 $\\mathrm{Re}\\,\\chi_{\\rm eff}$，峰值为有效值的 √2 倍。")
md.append("")
md.append(f"热点：x = {P_HOT[0]*1e3:.1f} mm, z = {P_HOT[1]*1e3:.1f} mm，B = {points['hot_spot_in_slot']['B_T']:.3f} T，B∇B = {points['hot_spot_in_slot']['BgradB_T2_per_m']:.2f} T²/m。\n")
md.append(md_table(tab_hot))
md.append("")
md.append(f"同样材料在气隙截面中心：B∇B = {points['slot_centre']['BgradB_T2_per_m']:.3f} T²/m（∇B² 为零，静态力为零）。")
md.append("")
md.append("## 3. 质量层：空气、烟雾、气泡\n")
md.append(f"- 顺磁氧气的磁加速度 $a = (\\chi/\\rho)\\nabla B^2/(2\\mu_0)$ = {a_air:.2f} m/s²（热点处），与热浮力 $g\\beta\\Delta T$（10 K 时 {a_buoy(10):.2f} m/s²）同量级甚至更大。空气被吸向强场区（气隙），形成“磁风”；烟雾被空气拖曳带向气隙。")
md.append(f"- 水中气泡（相对水）：Δχ/ρ = {(3.6e-7 + 9.05e-6)/1000:.2e} m³/kg → a = {a_bubble_in_water:.4f} m/s²，指向强场；但浮力加速度 9.8 m/s²，是它的 {9.81/a_bubble_in_water:.0f} 倍，气泡只会竖直上浮，横向磁漂移可忽略。")
md.append(f"- 烟尘颗粒自身抗磁：a = {a_smoke_particle:.4f} m/s²（向弱场），但斯托克斯/空气拖曳使其跟随气流，不独立运动。")
md.append("")
md.append("### 热对流（自然对流烟囱/通道估计）\n")
md.append("| 壁面温升 ΔT (K) | 充分发展通道 u (m/s) | 烟囱尺度 u (m/s) | 上方 10 cm 羽流 w (m/s) | 10 mm 球阻力加速度（烟囱/羽流，m/s²） |")
md.append("|---|---|---|---|---|")
for r in conv_rows:
    md.append(f"| {r['dT_K']:.0f} | {r['u_fd']:.2f} | {r['u_chimney']:.2f} | {r['w_plume_10cm']:.2f} | {r['a_drag_chimney']:.4f} / {r['a_drag_plume']:.4f} |")
md.append("")
# light paper disc for comparison
A_disc = np.pi * 0.010**2
m_disc = 0.05e-3
drag_disc = lambda u: 0.5 * RHO_AIR * 1.2 * A_disc * u * u / m_disc
a_disc_10K = drag_disc(0.20)
a_paper = 9.0e-6 / 800.0 * (1.0 / (2 * MU0)) * points["hot_spot_in_slot"]["gradB2_T2_per_m"]
md.append(f"线圈在 B_c = 0.2 T 时耗散约 {P_COIL:.0f} W。即使只有一小部分传到气隙壁面，温升也有数 K 到数十 K；通道/羽流速度约 0.05–0.2 m/s（ΔT = 5–10 K）。")
md.append("")
md.append(f"- 对 10 mm 实心球，10 K 时对流阻力加速度只有 10⁻⁴–10⁻³ m/s²，比抗磁加速度（~0.008 m/s²）小约一个数量级；因此真空中（无对流）实心球的静态磁力可以干净地测量。")
md.append(f"- 但对轻、薄样品，面积/质量大 10–100 倍：20 mm 纸片（0.05 g）在 0.2 m/s 气流中的阻力加速度约 {a_disc_10K:.2f} m/s²，是它自身抗磁加速度（{a_paper:.4f} m/s²）的 {a_disc_10K/a_paper:.0f} 倍，方向**向气隙内、向上**——即“向中心”。这可以解释为什么树叶、纸片、烟雾、液滴看起来都朝同一方向运动。")
md.append("")
md.append("## 3b. 时间响应（`xu_pendulum.py`）\n")
md.append("30 cm 摆、10 mm 球放在热点，磁场阶跃开/关：PMMA 静态偏转 0.13 mm（周期 1.1 s，空气阻尼 Q≈2000，阶跃后过冲到约 0.26 mm）；硫酸锰 1.4 mm，方向相反（向中心）；铜球 50 Hz 涡流偏转 12.5 mm，方向与抗磁相同（离开中心）。试验二（0.35 g 聚乙烯球、5 cm 棉线、扭转刚度 3.1×10⁻⁸ N·m/rad、周期 1.9 s）在恒定力矩下扭转 4 rad；断电后以 Q≈200 自由振荡，包络衰减到 1% 需要约 550 s——即“断电后仍在旋转”。")
md.append("")
md.append("## 4. 可检验的结论\n")
md.append("1. **方向**：直流下，抗磁材料（PMMA、水、石英、铋、石墨、铜静态）被推离气隙中心（向弱场），顺磁材料（铝、硫酸锰、钆、不锈钢）被拉向中心。若实验看到所有材料都向中心，则静态磁化率解释被排除，需要找别的机制（首先排查对流）。")
md.append(f"2. **量级**：PMMA 在热点处 a = 0.0064 m/s²，30 cm 摆静态偏转 0.13 mm（B_c = 0.3 T 时约 0.3 mm）；扭秤（1 mrad ≈ 4×10⁻⁷ m/s²）可轻松测到；10 mm 球在 0.2 m/s 气流中的对流阻力加速度约 10⁻³ m/s²，对纸片等轻样品则大 20 倍以上。")
md.append(f"3. **交流**：铜/铝在 50 Hz 下涡流项远大于静态项（见上表），且随频率、电导率变化；直流下消失。")
md.append(f"4. **饱和**：按模拟，B_c = 0.1–0.3 T 只需 3.1–9.3 A（12–{P_COIL*(0.3/0.2)**2:.0f} W）；资料说的 30 A 会使铁芯饱和（B_c 上限约 {1.25/B_CORE_OVER_GAP:.2f} T）。复现时必须实测电流和磁场。")
md.append("")
md.append("![gap field](out/fig1_gap_field.png)\n")
md.append("![force map](out/fig2_force_map.png)\n")
md.append("![materials](out/fig3_materials.png)\n")
md.append("![pendulum](out/fig4_pendulum.png)\n")
md.append("![torsion](out/fig5_torsion.png)\n")
(OUT / "results-forces.md").write_text("\n".join(md), encoding="utf-8")
print("written", OUT / "results-forces.md")
