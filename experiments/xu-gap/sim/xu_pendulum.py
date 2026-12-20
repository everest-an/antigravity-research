#!/usr/bin/env python3
"""
Time-domain simulations of the two qualitative experiments in the source document.

(a) Xu experiment: 10 mm PMMA / MnSO4 / copper (50 Hz) sphere hanging on a 30 cm
    thread with its centre at the hot spot of the gap field; the magnetic force
    is switched on at t = 2 s and off at t = 20 s.  Shows what a camera or PSD
    would record: a small static deflection of opposite sign for diamagnets and
    paramagnets, a large AC deflection for a conductor (eddy currents), and
    ring-down after switch-off.

(b) Experiment 2 (PE ball in a vacuum jar, ~2 kV, pA-mA): a torsion pendulum
    driven by a torque for 15 s and then released.  With vacuum damping the ball
    keeps turning for many periods after the drive is switched off - the
    "rotation after power-off" of the source document.
"""
import json
from pathlib import Path

import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
G = 9.81
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

F = json.loads((OUT / "forces.json").read_text())
gx_dir = F["points"]["hot_spot_in_slot"]["dir_gradB2"][0]  # x-component of +grad B^2
m_s = 1180 * F["sample"]["volume_m3"]  # PMMA 10 mm sphere mass
L = 0.30
r_s = 5e-3
eta = 1.8e-5
b_drag = 6 * np.pi * eta * r_s
w0 = np.sqrt(G / L)
zeta = b_drag / (2 * m_s * w0)


def run_pendulum(a_x, t_on=2.0, t_off=20.0, tmax=30.0, dt=1e-4):
    """Linear pendulum = driven damped harmonic oscillator; a_x is the external acceleration."""
    t = np.arange(0, tmax, dt)
    th = np.zeros_like(t)
    v = np.zeros_like(t)
    acc = 0.0
    for i in range(1, len(t)):
        a = a_x if (t[i] >= t_on and t[i] < t_off) else 0.0
        # small-angle: th'' + 2 zeta w0 th' + w0^2 th = a / L
        def f(tt, vv, aa):
            return -2 * zeta * w0 * vv - w0**2 * tt + aa / L
        k1t, k1v = v[i - 1], f(th[i - 1], v[i - 1], a)
        k2t, k2v = v[i - 1] + 0.5 * dt * k1v, f(th[i - 1] + 0.5 * dt * k1t, v[i - 1] + 0.5 * dt * k1v, a)
        k3t, k3v = v[i - 1] + 0.5 * dt * k2v, f(th[i - 1] + 0.5 * dt * k2t, v[i - 1] + 0.5 * dt * k2v, a)
        k4t, k4v = v[i - 1] + dt * k3v, f(th[i - 1] + dt * k3t, v[i - 1] + dt * k3v, a)
        th[i] = th[i - 1] + dt / 6 * (k1t + 2 * k2t + 2 * k3t + k4t)
        v[i] = v[i - 1] + dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
    return t, th * L  # displacement in m


rows = {r["name"]: r for r in F["materials_hot_spot"]}


def a_x_of(name, key="a_dc"):
    return rows[name][key] * gx_dir * (1 if rows[name]["sign"] > 0 else -1)


cases = [
    ("PMMA 直流（抗磁）", a_x_of("PMMA（有机玻璃）", "a_dc") * -1.0, "#2471a3"),
    # a_dc is an unsigned magnitude; diamagnetic means -grad B^2 -> along -x
    ("PMMA 直流（抗磁）", -rows["PMMA（有机玻璃）"]["a_dc"] * gx_dir, "#2471a3"),
    ("MnSO4 直流（顺磁）", +rows["硫酸锰 MnSO4·H2O"]["a_dc"] * gx_dir, "#c0392b"),
    ("铜 50 Hz（涡流）", -rows["铜（静态）"]["a_ac"] * gx_dir, "#7d3c98"),
]
# de-duplicate the first accidental entry
cases = cases[1:]

fig, axes = plt.subplots(1, 3, figsize=(15, 4.4))
small = cases[:2]
large = cases[2:]
for label, ax_, col in small:
    t, x = run_pendulum(ax_)
    axes[0].plot(t, x * 1e3, label=f"{label}\n(a_x={ax_:+.4f} m/s²)", color=col, lw=1.4)
for label, ax_, col in large:
    t, x = run_pendulum(ax_)
    axes[1].plot(t, x * 1e3, label=f"{label}\n(a_x={ax_:+.4f} m/s²)", color=col, lw=1.4)
axes[0].axvspan(2, 20, color="grey", alpha=0.10)
axes[1].axvspan(2, 20, color="grey", alpha=0.10)
axes[0].set_xlabel("时间 (s)"); axes[0].set_ylabel("水平位移 (mm)")
axes[0].set_title("徐氏试验：30 cm 摆、10 mm 球热点处阶跃响应\n（灰色 = 通电 2–20 s；抗磁 vs 顺磁）")
axes[0].legend(fontsize=7.5); axes[0].grid(alpha=0.3); axes[0].set_ylim(-3.5, 3.5)
axes[1].set_xlabel("时间 (s)"); axes[1].set_ylabel("水平位移 (mm)")
axes[1].set_title("铜球 50 Hz：涡流排斥（与抗磁同侧）")
axes[1].legend(fontsize=7.5); axes[1].grid(alpha=0.3); axes[1].set_ylim(-32, 32)
aa = np.logspace(-4, 1, 100)
axes[2].loglog(aa, L * aa / G * 1e3, color="k", lw=1.2)
for label, ax_, col in cases:
    axes[2].plot(abs(ax_), abs(L * ax_ / G) * 1e3, "o", color=col, ms=6)
    axes[2].annotate(label.split(" ")[0], (abs(ax_), abs(L * ax_ / G) * 1e3), textcoords="offset points", xytext=(5, 4), fontsize=7.5)
axes[2].axhline(0.05, color="grey", ls=":", lw=1)
axes[2].text(1.5e-4, 0.056, "肉眼可辨 ~0.05 mm", fontsize=7.5, color="grey")
axes[2].set_xlabel("磁加速度 (m/s²)"); axes[2].set_ylabel("静态偏转 (mm)")
axes[2].set_title("静态偏转 = L·a/g")
axes[2].grid(alpha=0.3, which="both")
fig.tight_layout(); fig.savefig(OUT / "fig4_pendulum.png", dpi=150); plt.close(fig)

# ---------------------------------------------------------------- torsion pendulum (experiment 2)
# 0.35 g PE ball r=4.5 mm on a 5 cm thread; kappa from predict.mjs (G_yarn 1e7..1e8 Pa -> 3.14e-8..3.14e-7)
m_b = 0.35e-3
r_b = 4.5e-3
I_b = 0.4 * m_b * r_b**2
kappa = 3.14e-8  # N m / rad, soft cotton yarn (G ~ 1e7 Pa), period 1.9 s
w_t = np.sqrt(kappa / I_b)
# vacuum: very light damping (residual gas + suspension); Q ~ 200
zeta_t = 1 / (2 * 200.0)
tau_drive = kappa * 2.0  # torque that twists the thread by 2 rad
t_on, t_off, tmax, dt = 5.0, 20.0, 60.0, 1e-4
t = np.arange(0, tmax, dt)
phi = np.zeros_like(t); om = np.zeros_like(t)
for i in range(1, len(t)):
    tau = tau_drive if (t[i] >= t_on and t[i] < t_off) else 0.0
    f = lambda p, o: -2 * zeta_t * w_t * o - w_t**2 * p + tau / I_b
    k1p, k1o = om[i - 1], f(phi[i - 1], om[i - 1])
    k2p, k2o = om[i - 1] + 0.5 * dt * k1o, f(phi[i - 1] + 0.5 * dt * k1p, om[i - 1] + 0.5 * dt * k1o)
    k3p, k3o = om[i - 1] + 0.5 * dt * k2o, f(phi[i - 1] + 0.5 * dt * k2p, om[i - 1] + 0.5 * dt * k2o)
    k4p, k4o = om[i - 1] + dt * k3o, f(phi[i - 1] + dt * k3p, om[i - 1] + dt * k3o)
    phi[i] = phi[i - 1] + dt / 6 * (k1p + 2 * k2p + 2 * k3p + k4p)
    om[i] = om[i - 1] + dt / 6 * (k1o + 2 * k2o + 2 * k3o + k4o)

fig, ax = plt.subplots(figsize=(9, 3.8))
ax.plot(t, phi, color="#b9770e", lw=1.0)
ax.axvspan(t_on, t_off, color="grey", alpha=0.10)
ax.set_xlabel("时间 (s)"); ax.set_ylabel("转角 (rad)")
ax.set_title("试验二：扭摆（0.35 g 聚乙烯球，5 cm 棉线）在恒定力矩下扭转，断电后自由振荡\n"
             "（灰色 = 通电 5–20 s；真空阻尼 Q≈200；周期 1.9 s）")
ax.grid(alpha=0.3)
fig.tight_layout(); fig.savefig(OUT / "fig5_torsion.png", dpi=150); plt.close(fig)

summary = {
    "pendulum": {"L_m": L, "mass_g": m_s * 1e3, "period_s": 2 * np.pi / w0, "zeta_air": zeta,
                 "static_deflection_mm": {lab: abs(L * ax_ / G) * 1e3 for lab, ax_, _ in cases},
                 "a_x": {lab: ax_ for lab, ax_, _ in cases}},
    "torsion": {"I_kgm2": I_b, "kappa_Nm": kappa, "period_s": 2 * np.pi / w_t, "zeta": zeta_t,
                "phi_max_rad": float(phi.max()), "phi_after_off_rad": float(phi[t > t_off].max()),
                "envelope_decay_1pct_s": float(np.log(100) / (zeta_t * w_t)),
                "max_twist_turns": float(phi.max() / (2 * np.pi))},
}
(OUT / "pendulum_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False))
print(json.dumps(summary, indent=2, ensure_ascii=False))
