#!/usr/bin/env python3
"""
Steelman simulations of Zhang Xiangqian's "unified field theory" postulates.

Four minimal formalizations are tested numerically:

  B. "Gravity = centripetal acceleration of space points"
     - constant-speed helical flow (|v| = c): theorem: steady, constant-speed flow has
       (v.grad)v . v = 0; if the azimuthal component vanishes, so does the radial one.
       Explicit checks: radial outflow at c gives a = 0; a force-free logarithmic spiral
       with sin(alpha) ~ 1/r gives a = 0; a pure rotation at c gives a = c^2/r
       (1.4e10 m/s^2 at Earth's surface, 1.4e9 x g, wrong 1/r scaling).
     - Newtonian ring flow v_phi = sqrt(GM/r) reproduces GM/r^2 exactly.
     - Painleve-Gullstrand "river": v_r = -sqrt(2GM/r) reproduces GM/r^2 exactly and
       reaches c at r_s = 2GM/c^2.  This is the unique steady radial flow with
       (v.grad)v = -GM/r^2 r-hat.
  C. "Mass = number of space lines": flux conservation gives 1/r^2 line density
     (Gauss law), but the space-point speed stays c, so no convective acceleration.
  D. EM -> gravity chain: Hertz dipole counterexample (dB/dt != -A x E / c^2) and
     the literal "A = charge acceleration" prediction for a mains wire.
  E. "Vector light speed" composition U = C - V: |U| varies between c(1-beta) and
     c(1+beta) instead of staying c.

Writes sim/out/steelman_results.md and sim/out/fig_steelman.png
"""
import json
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

C = 2.99792458e8
G = 6.67430e-11
M_E = 5.9722e24
R_E = 6.371e6
M_S = 1.9885e30
R_S = 6.957e8
J_E = 5.85e33  # Earth angular momentum, kg m^2/s
OMEGA_E = 7.292115e-5
I_E = J_E / OMEGA_E

MD = []


def out(s=""):
    MD.append(s)


out("# 张祥前猜想的“钢人化”模拟（最小补全）\n")
out("由 `steelman_sim.py` 生成。每个猜想先写成闭合方程，再数值检验。\n")

# ------------------------------------------------------------------ B. helical / river
out("## B. “引力 = 空间点的向心加速度”\n")
out("### B1 恒速螺旋流：一条定理与三个数值检验\n")
out("若空间点以恒定速率 |v| = c 稳态流动，则对流加速度与速度正交：")
out("$v\\cdot(v\\cdot\\nabla)v=\\tfrac12\\,v\\cdot\\nabla v^2=0$。")
out("因此只要方位向加速度为零，径向加速度也只能为零。逐例检验：\n")

r_test = np.array([R_E, 2.0 * R_E, 4.216e7, 3.844e8, 1.496e11])
names = ["地球表面", "2 R_E", "地球同步轨道", "月球轨道", "1 AU"]
g_N = G * M_E / r_test**2
a_rot_c = C**2 / r_test
v_circ = np.sqrt(G * M_E / r_test)
v_esc = np.sqrt(2 * G * M_E / r_test)
out("| 半径 | a = c²/r (m/s²) | g_N = GM/r² (m/s²) | c²/r ÷ g_N | v_circ = √(GM/r) | v_circ/c | v_esc = √(2GM/r) |")
out("|---|---|---|---|---|---|---|")
for nm, r, ac, gn, vc, ve in zip(names, r_test, a_rot_c, g_N, v_circ, v_esc):
    out(f"| {nm} | {ac:.3e} | {gn:.3e} | {ac/gn:.2e} | {vc/1e3:.1f} km/s | {vc/C:.2e} | {ve/1e3:.1f} km/s |")
out("")
out(f"- 纯旋转、|v| = c：在地球表面给出 {C**2 / R_E:.2e} m/s²，是 g 的 {C**2 / R_E / 9.81:.1e} 倍，且按 1/r 衰减而不是 1/r²。")
out(f"- 要在地球表面得到 g，切向速度应是 √(GM/R_E) = {np.sqrt(G*M_E/R_E)/1e3:.2f} km/s = {np.sqrt(G*M_E/R_E)/C:.2e} c，而不是 c。")
out("")

# analytic checks of convective acceleration for steady constant-speed helices
def accel_helix(r, alpha, dalpha):
    """(v.grad)v for v = c(cos a r-hat + sin a phi-hat), a = a(r)."""
    vr = C * np.cos(alpha)
    vp = C * np.sin(alpha)
    dvr = -C * np.sin(alpha) * dalpha
    dvp = C * np.cos(alpha) * dalpha
    ar = vr * dvr - vp * vp / r
    ap = vr * dvp + vr * vp / r
    return ar, ap

out(f"- 径向以 c 外流 v = c r̂：a_r = 0, a_φ = 0（恒为零）。")
K = 0.3
rr = 2.0
al = np.arcsin(K / rr)
dal = -(K / rr**2) / np.cos(al)  # d/dr arcsin(K/r)
ar, ap = accel_helix(rr, al, dal)
out(f"- 恒速对数螺旋 sin α = K/r（K = {K}，r = 2 m）：解析 a_r/(c²/r) = {ar/(C**2/rr):.1e}, a_φ/(c²/r) = {ap/(C**2/rr):.1e}（即机器精度零，验证定理）。")
al2 = 0.6 * (2.0 / rr) ** 0.3
dal2 = -0.3 * al2 / rr
ar2, ap2 = accel_helix(rr, al2, dal2)
out(f"- 任意恒速螺旋 α(r) = 0.6 (2/r)^0.3：a_r = {ar2:.2e}, a_φ = {ap2:.2e}（非零，但既不 ∝ 1/r² 也不只沿径向）。")
out("")

out("### B2 牛顿环流与 GP 河流\n")
out("- 牛顿环流 v_φ = √(GM/r)：a_r = −v_φ²/r = −GM/r²，精确。但这要求 |v| 随 r 变化，不是常数 c。")
out("- Painlevé–Gullstrand 河流 v_r = −√(2GM/r) r̂：")
out("  $$(v\\cdot\\nabla)v = v\\frac{dv}{dr}\\hat r = \\frac12\\frac{d(v^2)}{dr}\\hat r = \\frac12\\frac{d(2GM/r)}{dr}\\hat r = -\\frac{GM}{r^2}\\hat r.$$")
out("  它也是唯一稳态径向流给出 −GM/r² 的（解 v dv/dr = −GM/r² 得 v² = 2GM/r + const，取 v(∞)=0）。")
out(f"- 该流速达到 c 的半径：r_s = 2GM/c²；地球 {2*G*M_E/C**2*1e3:.2f} mm，太阳 {2*G*M_S/C**2/1e3:.2f} km。")
out("- 这正是 Schwarzschild 度规的 GP 坐标“空间流入”图像（River model）。")
v_earth_surface = np.sqrt(2 * G * M_E / R_E)
_vr = lambda rr_: -np.sqrt(2 * G * M_E / rr_)
_dv = (_vr(R_E + 1.0) - _vr(R_E - 1.0)) / 2.0
_a_river = _vr(R_E) * _dv  # v_r dv_r/dr, inward
out(f"- 数值验证：地球表面 v_r = {v_earth_surface/1e3:.2f} km/s，v_r dv_r/dr = {_a_river:.4f} m/s²（−g = {-(G*M_E/R_E**2):.4f}）。")
out("")
out("### B3 旋转（Kerr）与参考系拖曳\n")
r_gpb = R_E + 642e3
omega_lt = 0.5 * G * J_E / (C**2 * r_gpb**3)  # polar-orbit average of the Lense-Thirring precession
prec_mas_yr = omega_lt * 3.15576e7 * 206264.806e3
out(f"- Kerr–Schild 河流的参考系拖曳：极轨平均进动 Ω = GJ/(2c²r³)；GP-B 轨道 (r = {r_gpb/1e3:.0f} km)：Ω = {omega_lt:.2e} s⁻¹，进动 {prec_mas_yr:.1f} mas/yr（GP-B 理论 39.2，实测 37.2 ± 7.2 mas/yr）。")
out("- 所以“螺旋空间运动”的现代对应是 GP 河流 + 参考系拖曳：这是 GR 的坐标图像，不是新理论。\n")

# ------------------------------------------------------------------ C flux
out("## C. “质量 = 空间线条数”的通量图像\n")
out("通量守恒：穿过半径 r 球面的线数 N 固定 → 线密度 n(r) = N/(4πr²) ∝ 1/r²，这正是 Gauss 定律式反平方场。")
out(f"- 但若这些线以速度 c 径向运动（张的“空间点以光速发散”），对流加速度 = 0（见 B1）；要得到 GM/r²，流速必须是 √(2GM/r)（GP 河流）。")
out("- 两种图景不能同时成立：1/r² 的“线密度”是标量通量场；而“空间点的加速度”是流场运动学量。\n")

# ------------------------------------------------------------------ D Hertz
out("## D. 电磁 → 引力场方程链的数值检验\n")
out("张的核心方程：dB/dt = −A×E/c²（A = 电荷加速度，空间均匀）。取精确的 Hertz 偶极子解：")
out("p(t) = p₀ cos(ωt)，p₀ = e·z₀，z₀ = 1 mm，f = 1 MHz，观测点 r = 10 m、θ = 90°；A = −ω² z₀ cos(ωt)。\n")
eps0 = 8.8541878128e-12
w = 2 * np.pi * 1e6
z0 = 1e-3
p0 = 1.602176634e-19 * z0
r_obs = 10.0
theta = np.pi / 2
rows = []
for k in range(8):
    ph = k * np.pi / 8
    E = p0 * w * w * np.sin(theta) * np.cos(ph) / (4 * np.pi * eps0 * C**2 * r_obs)
    lhs = -(p0 * w**3 * np.sin(theta) * np.sin(ph)) / (4 * np.pi * eps0 * C**3 * r_obs)
    a = -w * w * z0 * np.cos(ph)
    rhs = a * E / C**2
    rows.append((ph, E, lhs, rhs, lhs / rhs if rhs != 0 else np.nan))
out("| 相位 ω(t−r/c) | |E| (V/m) | |∂B/∂t| (T/s) | |A×E|/c² | 比值 |")
out("|---|---|---|---|---|")
for ph, E, lhs, rhs, ratio in rows:
    out(f"| {ph:.3f} | {abs(E):.2e} | {abs(lhs):.2e} | {abs(rhs):.2e} | {abs(ratio):.1e} |")
out("")
out(f"- 比值是 c/v_max 量级（这里 c/(ω z₀) = {C/(w*z0):.1e}），并随相位变化；不是 1。dB/dt = −A×E/c² 不是辐射场方程。")
J = 5e6
n_cu = 8.49e28
e = 1.602176634e-19
vd = J / (n_cu * e)
a_e = 2 * np.pi * 50 * vd
out(f"- 字面推论：若“空间点的加速度 = 电荷的加速度”，50 Hz、5 A/mm² 的铜导线里电子漂移速度 {vd:.2e} m/s，加速度幅值 a = ωv_d = {a_e:.3f} m/s²。")
out(f"  即任何一根普通电源线附近都应有 ~{a_e:.2f} m/s² 的“引力场”（约 g 的 {a_e/9.81:.1%}）；扭秤/高真空天平（Tajmar 2024，nN 级）与日常经验都不支持。\n")

# ------------------------------------------------------------------ E composition
out("## E. “矢量光速”的合成 U = C − V\n")
out("若 |C′| = c，张用伽利略合成 U = C − V。取 C′ 与 V 夹角 θ（V 沿 x，β = V/c）：\n")
betas = [0.1, 0.5, 0.9]
out("| β | min |C−V|/c | max |C−V|/c | 相对论合成 |U|/c |")
out("|---|---|---|---|")
comp_rows = []
for b in betas:
    vals = [np.sqrt(1 + b * b - 2 * b * np.cos(th)) for th in np.linspace(0, np.pi, 361)]
    comp_rows.append((b, min(vals), max(vals)))
    out(f"| {b} | {min(vals):.3f} | {max(vals):.3f} | 1.000 |")
out("")
out("- 伽利略合成破坏 |U| = c（除非 V = 0）；这正是 U = C − V 那一步的错误。\n")

# ------------------------------------------------------------------ figure
fig, axes = plt.subplots(1, 2, figsize=(12.5, 4.6))
rr = np.logspace(np.log10(6.4e6), np.log10(1e12), 400)
ax = axes[0]
ax.loglog(rr / 1e3, C**2 / rr, label="常速旋转 c²/r", color="#c0392b", lw=1.6)
ax.loglog(rr / 1e3, G * M_E / rr**2, label="牛顿 GM/r²", color="k", lw=1.6)
ax.loglog(rr / 1e3, np.sqrt(G * M_E / rr) ** 2 / rr, "--", color="#2471a3", label="环流 v=√(GM/r)：同 GM/r²")
ax.axhline(9.81, color="grey", ls=":", lw=1)
ax.text(1.2e4, 12, "g = 9.81", color="grey", fontsize=8)
ax.set_xlabel("r (km)"); ax.set_ylabel("加速度 (m/s²)")
ax.set_title("B：引力作为空间流动加速度（地球）")
ax.legend(fontsize=7.5); ax.grid(alpha=0.3, which="both")
ax = axes[1]
for b in [0.1, 0.3, 0.5, 0.9]:
    th = np.linspace(0, np.pi, 361)
    ax.plot(th, np.sqrt(1 + b * b - 2 * b * np.cos(th)), label=f"β={b}")
ax.axhline(1.0, color="k", ls="--", lw=1, label="应为 1")
ax.set_xlabel("夹角 θ (rad)"); ax.set_ylabel("|C − V| / c")
ax.set_title("E：伽利略合成 U = C − V 破坏 |U| = c")
ax.legend(fontsize=8); ax.grid(alpha=0.3)
fig.tight_layout(); fig.savefig(OUT / "fig_steelman.png", dpi=150); plt.close(fig)

out("![figure](out/fig_steelman.png)")
(OUT / "steelman_results.md").write_text("\n".join(MD) + "\n", encoding="utf-8")
print("wrote", OUT / "steelman_results.md")

# numbers for the doc
res = {
    "a_rot_E": C**2 / R_E, "g_E": G * M_E / R_E**2, "ratio": C**2 / R_E / (G * M_E / R_E**2),
    "v_circ": np.sqrt(G * M_E / R_E), "v_esc": np.sqrt(2 * G * M_E / R_E),
    "rs_E_mm": 2 * G * M_E / C**2 * 1e3, "rs_Sun_km": 2 * G * M_S / C**2 / 1e3,
    "v_esc_sun": np.sqrt(2 * G * M_S / R_S), "omega_lt_gpb": omega_lt,
    "prec_mas_yr": prec_mas_yr, "vd": vd, "a_e": a_e, "c_over_wz0": C / (w * z0),
}
(OUT / "steelman_numbers.json").write_text(json.dumps(res, indent=2))
print(json.dumps(res, indent=2))
