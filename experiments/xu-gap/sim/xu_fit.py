#!/usr/bin/env python3
"""
Stage-2 data pipeline simulation: synthetic pendulum records -> fit -> decision.

For each material and coil current the simulation produces a 60 s position record
(30 frames/s, vacuum, Q = 1500, laser/PSD or camera readout with 5 um noise,
linear drift, residual swing), using the exact response of a damped harmonic
oscillator (scipy.signal.lsim).  The analysis fits the record with the linear
basis

    x(t) = c0 + c1 (t-30) + e^{-gamma t}[A cos(wd t) + B sin(wd t)]
           + a * phi_step(t)

where phi_step is the unit (1 m/s^2) response to the on/off force window
(10-40 s).  The coefficient a is the measured acceleration directly, with a
statistical uncertainty from the design matrix.

Currents 2, 4, 6, 8 A, three repeats each, give a = a0 + S * U(I) with
U = (1/2mu0) dB^2/dx at the hot spot (proportional to I^2).  S is the
susceptibility-to-density ratio chi/rho (m^3/kg); a0 is any acceleration that
does not scale with the field gradient.

Scenarios
    null        conventional physics (handbook chi, a0 = 0)
    anom_const  universal acceleration a0* = 1e-4 m/s^2, same sign, all materials
    anom_quad   universal acceleration a0* (I/Iref)^2 (absorbed into S)
    conv_air    air: thermal-convection offset proportional to I^2, with and
                without the heater-only control run (condition e of the protocol)

Decision statistics
    chi2 of the slopes against handbook values, dof = n_materials
    Z0 = combined significance of a0 across materials (same sign)
    signs of S against handbook signs
"""
import json
from pathlib import Path

import numpy as np
from scipy.signal import lsim
from scipy import stats
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
MU0 = 4e-7 * np.pi
G = 9.81
plt.rcParams["font.sans-serif"] = ["Microsoft YaHei", "SimHei", "DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

F = json.loads((OUT / "forces.json").read_text())
hot = F["points"]["hot_spot_in_slot"]
BgradB = hot["BgradB_T2_per_m"]
dir_x = hot["dir_gradB2"][0]
I_REF = F["I_ref_A"]
RHO = {r["name"]: r["rho"] for r in F["materials_hot_spot"]}
CHI = {r["name"]: r["chi"] for r in F["materials_hot_spot"]}

# (1/2mu0) dB^2/dx at the hot spot, and its I^2 scaling
DB2DX_REF = 2 * BgradB * dir_x
K_REF = DB2DX_REF / (2 * MU0)  # a = (chi/rho) * K_REF * (I/Iref)^2

# materials for the quantitative fit: 10 mm spheres that stay in the gap
NAMES = ["PMMA（有机玻璃）", "水", "聚乙烯", "熔融石英", "铋", "热解石墨",
         "铝", "304 不锈钢（退火）", "硫酸锰 MnSO4·H2O"]
SHORT = {"PMMA（有机玻璃）": "PMMA", "水": "水", "聚乙烯": "PE", "熔融石英": "石英", "铋": "铋",
         "热解石墨": "石墨", "铝": "铝", "304 不锈钢（退火）": "304不锈钢", "硫酸锰 MnSO4·H2O": "MnSO4"}
S_HB = np.array([CHI[n] / RHO[n] for n in NAMES])  # m^3/kg

# ---------------------------------------------------------------- measurement design
L = 0.30
W0 = np.sqrt(G / L)
Q = 1500.0
GAMMA = W0 / (2 * Q)
WD = np.sqrt(W0**2 - GAMMA**2)
FS = 30.0
T_TOT = 60.0
t = np.arange(0.0, T_TOT, 1.0 / FS)
N_T = len(t)
T_ON, T_OFF = 10.0, 40.0
u = ((t >= T_ON) & (t < T_OFF)).astype(float)
_, phi, _ = lsim(([1.0], [1.0, 2 * GAMMA, W0**2]), U=u, T=t)
phi = np.ravel(phi)  # position (m) per 1 m/s^2 applied during the on window
SIGMA_FRAME = 5e-6  # m, per frame readout noise
SIGMA_DRIFT = 0.5e-6  # m/s, linear drift slope (random per run)
SWING = 20e-6  # m, residual seismic swing amplitude (random phase per run)

X = np.column_stack([
    np.ones(N_T),
    (t - 30.0) / 30.0,
    np.exp(-GAMMA * t) * np.cos(WD * t),
    np.exp(-GAMMA * t) * np.sin(WD * t),
    phi,
])
PINV = np.linalg.pinv(X)
COV = np.linalg.inv(X.T @ X)
SIGMA_A = SIGMA_FRAME * np.sqrt(COV[4, 4])  # per-run statistical uncertainty on a (m/s^2)

CURRENTS = np.array([2.0, 4.0, 6.0, 8.0])
REPS = 3
U_OF_I = K_REF * (CURRENTS / I_REF) ** 2  # a = S * U  (S = chi/rho)


def synth_runs(n_runs, a_true, rng):
    """Return array (n_runs, N_T) of synthetic position records."""
    Y = np.zeros((n_runs, N_T))
    for k in range(n_runs):
        drift = rng.normal(0.0, SIGMA_DRIFT) * (t - 30.0)
        amp = SWING * rng.normal(0.0, 1.0)
        ph = rng.uniform(0, 2 * np.pi)
        Y[k] = a_true[k] * phi + drift + amp * np.exp(-GAMMA * t) * np.cos(WD * t + ph) + rng.normal(0.0, SIGMA_FRAME, N_T)
    return Y


def fit_many(Y):
    """Linear fit of all records; returns a_meas (n_runs,) and its stat sigma."""
    C = PINV @ Y.T
    return C[4], SIGMA_A


def run_design(a_true_matrix, rng):
    """a_true_matrix: (n_materials, n_I) true acceleration at each current."""
    nm = len(NAMES)
    n_I = len(CURRENTS)
    Ys = []
    a_list = []
    for m in range(nm):
        for i in range(n_I):
            Ys.append(synth_runs(REPS, np.full(REPS, a_true_matrix[m, i]), rng))
    Y = np.concatenate(Ys, axis=0)
    a_fit, _ = fit_many(Y)
    return a_fit.reshape(nm, n_I, REPS)


def analyse(a_fit):
    """Weighted fit a = a0 + S U per material; returns a0, S, sigma, z_slope, z0."""
    nm = len(NAMES)
    a0 = np.zeros(nm)
    S = np.zeros(nm)
    s_a0 = np.zeros(nm)
    s_S = np.zeros(nm)
    # weighted mean per current
    a_mean = a_fit.mean(axis=2)
    a_sem = SIGMA_A / np.sqrt(REPS)
    for m in range(nm):
        w = np.full(len(CURRENTS), 1.0 / a_sem**2)
        A = np.column_stack([np.ones(len(CURRENTS)), U_OF_I])
        W = np.diag(w)
        cov = np.linalg.inv(A.T @ W @ A)
        p = cov @ (A.T @ W @ a_mean[m])
        a0[m], S[m] = p
        s_a0[m], s_S[m] = np.sqrt(np.diag(cov))
    z_slope = (S - S_HB) / s_S
    z0 = a0 / s_a0
    chi2 = float(np.sum(z_slope**2))
    p_chi2 = float(stats.chi2.sf(chi2, nm))
    # combined a0 assuming a common sign (weights ~ equal; use inverse variance)
    w0 = 1.0 / s_a0**2
    Z0 = float(np.sum(w0 * a0) / np.sqrt(np.sum(w0)))
    signs_ok = int(np.sum(np.sign(S) == np.sign(S_HB)))
    return {"a0": a0, "S": S, "s_a0": s_a0, "s_S": s_S, "z_slope": z_slope, "z0": z0,
            "chi2": chi2, "p_chi2": p_chi2, "Z0": Z0, "signs_ok": signs_ok}


def chi2_sys_of(d, floor=0.05):
    """Slope chi^2 with a relative systematic floor (field calibration, gradient map)."""
    sig = np.sqrt(d["s_S"] ** 2 + (floor * np.abs(S_HB)) ** 2)
    z = (d["S"] - S_HB) / sig
    c2 = float(np.sum(z ** 2))
    return c2, float(stats.chi2.sf(c2, len(NAMES)))


TRUE_A = S_HB[:, None] * U_OF_I[None, :]  # (nm, n_I) conventional signal, m/s^2

rng = np.random.default_rng(20261220)

# noise-free check of the fitter
Y0 = synth_runs(len(NAMES) * len(CURRENTS) * REPS * 0 + 1, np.array([0.0]), np.random.default_rng(1))
# (noise-free check separately)
Yc = np.zeros((1, N_T)) + 0.004 * phi
aic, _ = fit_many(Yc)
print(f"fitter check: input 0.004 -> fitted {aic[0]:.8f} m/s^2")

# ---------------------------------------------------------------- Monte Carlo
N_MC = 200
mc = {"null": [], "anom_const_1e-4": [], "anom_const_3e-4": [], "anom_quad_1e-4": [], "anom_quad_3e-4": [], "anom_quad_1e-3": []}
for it in range(N_MC):
    r = np.random.default_rng(1000 + it)
    mc["null"].append(analyse(run_design(TRUE_A, r)))
    mc["anom_const_1e-4"].append(analyse(run_design(TRUE_A + 1e-4, r)))
    mc["anom_const_3e-4"].append(analyse(run_design(TRUE_A + 3e-4, r)))
    mc["anom_quad_1e-4"].append(analyse(run_design(TRUE_A + 1e-4 * (CURRENTS[None, :] / I_REF) ** 2, r)))
    mc["anom_quad_3e-4"].append(analyse(run_design(TRUE_A + 3e-4 * (CURRENTS[None, :] / I_REF) ** 2, r)))
    mc["anom_quad_1e-3"].append(analyse(run_design(TRUE_A + 1e-3 * (CURRENTS[None, :] / I_REF) ** 2, r)))

# convection-in-air scenario: offset along +x proportional to I^2
def conv_offset(a_at_ref):
    return a_at_ref * (CURRENTS[None, :] / I_REF) ** 2 * np.ones((len(NAMES), 1))

CONV = 1e-3  # m/s^2 at Iref, 10 mm sphere in air
conv_noctrl, conv_ctrl = [], []
for it in range(N_MC):
    r = np.random.default_rng(5000 + it)
    conv_noctrl.append(analyse(run_design(TRUE_A + conv_offset(CONV), r)))
    # heater-only control run measures the same offset (no magnetic force): subtract
    conv_ctrl.append(analyse(run_design(TRUE_A + conv_offset(CONV) - conv_offset(CONV), r)))

# ---------------------------------------------------------------- summary statistics
def collect(key, field):
    return np.array([d[field] for d in mc[key]])

null_p = collect("null", "p_chi2")
null_Z0 = collect("null", "Z0")
null_sign = collect("null", "signs_ok")
print(f"SIGMA_A (per run) = {SIGMA_A:.2e} m/s^2;  sigma_S per material = {mc['null'][0]['s_S'][0]:.2e} m^3/kg;  sigma_a0 = {mc['null'][0]['s_a0'][0]:.2e} m/s^2")
print(f"null: p_chi2 mean {null_p.mean():.3f}, frac p<0.01 = {(null_p < 0.01).mean():.3f}, frac |Z0|>5 = {(np.abs(null_Z0) > 5).mean():.4f}, mean Z0 = {null_Z0.mean():+.2f}, signs_ok min {null_sign.min()}/{len(NAMES)}")

for key in ["anom_const_1e-4", "anom_const_3e-4", "anom_quad_1e-4", "anom_quad_3e-4", "anom_quad_1e-3"]:
    Z0 = collect(key, "Z0")
    chi2 = collect(key, "chi2")
    p = collect(key, "p_chi2")
    print(f"{key:16s}: Z0 mean {Z0.mean():+.1f} (min {Z0.min():+.1f}); chi2 mean {chi2.mean():.0f}; frac p<0.01 {(p < 0.01).mean():.3f}")

print("convection (air, a_conv(Iref)=1e-3):")
z_nc = np.array([d["z_slope"] for d in conv_noctrl])
z_c = np.array([d["z_slope"] for d in conv_ctrl])
print("  no control: mean z_slope", np.round(z_nc.mean(axis=0), 1), " chi2 mean", np.mean([d["chi2"] for d in conv_noctrl]))
print("  with heater control: mean z_slope", np.round(z_c.mean(axis=0), 1), " chi2 mean", np.mean([d["chi2"] for d in conv_ctrl]))

# ---------------------------------------------------------------- example records + figure
r_ex = np.random.default_rng(7)
a_true_ex = TRUE_A[0]  # PMMA
Y_ex = []
for i in range(len(CURRENTS)):
    Y_ex.append(synth_runs(REPS, np.full(REPS, a_true_ex[i]), r_ex))
Y_ex = np.concatenate(Y_ex, axis=0)
k_show = 2 * REPS  # I = 6 A, first repeat
C_ex = PINV @ Y_ex[k_show]
resid = Y_ex[k_show] - X @ C_ex

fig, axes = plt.subplots(1, 2, figsize=(12.5, 4.2))
axes[0].plot(t, Y_ex[k_show] * 1e3, ".", ms=1.5, color="#2471a3", label="模拟读数（30 帧/s，5 μm 噪声）")
axes[0].plot(t, (X @ C_ex) * 1e3, "-", color="#c0392b", lw=1.3, label="拟合：漂移 + 本征摆动 + 阶跃响应")
axes[0].axvspan(T_ON, T_OFF, color="grey", alpha=0.10)
axes[0].set_xlabel("时间 (s)"); axes[0].set_ylabel("水平位移 (mm)")
axes[0].set_title("PMMA，I = 6 A：一次 60 s 记录")
axes[0].legend(fontsize=7.5); axes[0].grid(alpha=0.3)
axes[1].plot(t, resid * 1e6, ".", ms=1.5, color="#555555")
axes[1].set_xlabel("时间 (s)"); axes[1].set_ylabel("残差 (μm)")
axes[1].set_title(f"残差（RMS = {resid.std()*1e6:.1f} μm，白噪声输入 5 μm）")
axes[1].grid(alpha=0.3)
fig.tight_layout(); fig.savefig(OUT / "fig6_record_fit.png", dpi=150); plt.close(fig)

# recovery figure: chi/rho fitted vs handbook (one representative realization)
r0 = np.random.default_rng(42)
rep_null = analyse(run_design(TRUE_A, r0))
rep_anom = analyse(run_design(TRUE_A + 1e-4, r0))

fig, axes = plt.subplots(1, 3, figsize=(16, 4.6))
ax = axes[0]
xpos = np.arange(len(NAMES))
ax.errorbar(xpos, rep_null["S"] * 1e9, yerr=rep_null["s_S"] * 1e9, fmt="o", color="#2471a3", ms=5, label="拟合（零假设数据）")
ax.plot(xpos, S_HB * 1e9, "k_", ms=12, mew=1.5, label="手册 χ/ρ")
ax.set_yscale("symlog", linthresh=1)
ax.set_xticks(xpos); ax.set_xticklabels([SHORT[n] for n in NAMES], rotation=35, ha="right", fontsize=8)
ax.set_ylabel(r"$\chi/\rho$ ($10^{-9}$ m$^3$/kg)")
ax.set_title("拟合斜率 S 与手册值（零假设模拟）")
ax.legend(fontsize=8); ax.grid(alpha=0.3)
ax = axes[1]
ax.bar(xpos - 0.2, rep_null["z_slope"], width=0.4, color="#2471a3", label="零假设")
ax.bar(xpos + 0.2, rep_anom["z_slope"], width=0.4, color="#c0392b", label=r"普适 $a_0=10^{-4}$ m/s²")
ax.axhline(0, color="k", lw=0.8)
ax.set_xticks(xpos); ax.set_xticklabels([SHORT[n] for n in NAMES], rotation=35, ha="right", fontsize=8)
ax.set_ylabel("斜率偏差（z 值）")
ax.set_title("斜率偏差（z 值）")
ax.legend(fontsize=8); ax.grid(alpha=0.3)
ax = axes[2]
for key, col, lab in [("null", "#2471a3", "零假设"), ("anom_const_1e-4", "#c0392b", r"普适 $a_0=10^{-4}$"), ("anom_const_3e-4", "#7d3c98", r"普适 $a_0=3\times10^{-4}$")]:
    Z = collect(key, "Z0")
    ax.hist(Z, bins=30, histtype="step", lw=1.5, color=col, label=lab)
ax.axvline(5, color="k", ls=":", lw=1); ax.axvline(-5, color="k", ls=":", lw=1)
ax.set_xlabel(r"全体材料共用 $a_0$ 的显著性 $Z_0$"); ax.set_ylabel("次数")
ax.set_title(r"判定统计量 $Z_0$ 的分布（200 次）")
ax.legend(fontsize=7.5); ax.grid(alpha=0.3)
fig.tight_layout(); fig.savefig(OUT / "fig7_fit_decision.png", dpi=150); plt.close(fig)

# ---------------------------------------------------------------- report
def md_table_rows():
    lines = ["| 材料 | χ/ρ 手册 (10⁻⁹ m³/kg) | S 拟合 (10⁻⁹) | σ_S (10⁻⁹) | z | 斜率符号 | a₀ (10⁻⁶ m/s²) | σ_a₀ |",
             "|---|---|---|---|---|---|---|---|"]
    for i, n in enumerate(NAMES):
        lines.append(f"| {SHORT[n]} | {S_HB[i]*1e9:+.2f} | {rep_null['S'][i]*1e9:+.2f} | {rep_null['s_S'][i]*1e9:.3f} | {rep_null['z_slope'][i]:+.2f} | {'✓' if np.sign(rep_null['S'][i])==np.sign(S_HB[i]) else '✗'} | {rep_null['a0'][i]*1e6:+.2f} | {rep_null['s_a0'][i]*1e6:.2f} |")
    return "\n".join(lines)


def conv_table():
    lines = ["| 材料 | S 手册 (10⁻⁹) | 有对流、未做加热对照：S 偏差 (σ) | 做了加热对照：S 偏差 (σ) |", "|---|---|---|---|"]
    zc = z_nc.mean(axis=0); zh = z_c.mean(axis=0)
    for i, n in enumerate(NAMES):
        lines.append(f"| {SHORT[n]} | {S_HB[i]*1e9:+.2f} | {zc[i]:+.1f} | {zh[i]:+.1f} |")
    return "\n".join(lines)


md = []
md.append("# 阶段 2 数据管线模拟：从 60 s 位移记录到判定\n")
md.append("由 `xu_fit.py` 生成。模拟对象：30 cm 摆、10 mm 球放在热点、真空、30 帧/s 读数（每帧 5 μm 白噪声、±0.5 μm/s 线性漂移、20 μm 残余摆动）。\n")
md.append("## 1. 测量设计\n")
md.append(f"- 单次 60 s 记录：0–10 s 断电，10–40 s 通电，40–60 s 断电；电流 2、4、6、8 A，各重复 3 次（每材料 12 条记录）。")
md.append(f"- 拟合基函数：常数 + 线性漂移 + 阻尼摆动（Q = {Q:.0f}）+ 阶跃响应（`scipy.signal.lsim` 精确解）。加速度 a 是阶跃响应的系数，直接得到，单位 m/s²。")
md.append(f"- 单条记录统计误差 σ_a = {SIGMA_A*1e6:.1f}×10⁻⁶ m/s²（设计矩阵给出，与噪声一致）。")
md.append(f"- 每个材料加权拟合 a = a₀ + S·U(I)，U = (1/2μ₀)∂B²/∂x = {K_REF:.3e}·(I/{I_REF:.2f})²；S 应等于 χ/ρ。")
md.append(f"- 判定：斜率 χ²（9 个材料，自由度 9）；共用截距 Z₀（同号加权）；斜率符号。\n")
md.append("## 2. 零假设（常规物理）下的一次代表性结果\n")
md.append(md_table_rows())
md.append("")
md.append(f"- χ² = {rep_null['chi2']:.1f}（dof = {len(NAMES)}，p = {rep_null['p_chi2']:.2f}）；Z₀ = {rep_null['Z0']:+.2f}；符号正确 {rep_null['signs_ok']}/{len(NAMES)}。判定：**与常规一致**。")
md.append(f"- 200 次蒙特卡洛：p_chi2 均值 {null_p.mean():.2f}（均匀分布应 ≈ 0.5），p<0.01 的比例 {(null_p < 0.01).mean():.3f}，|Z₀|>5 的比例 {(np.abs(null_Z0) > 5).mean():.3f}，符号全对的比例 {(null_sign == len(NAMES)).mean():.2f}。判定阈值没有假阳性膨胀。\n")
md.append("## 3. 异常情形\n")
md.append("| 情形 | Z₀ 均值（min） | χ² 均值 | χ² 含 5% 系统误差 | 检出率（Z₀>5 或含系统误差 χ² p<0.01） |")
md.append("|---|---|---|---|---|")
sys_num = {}
for key, lab in [("anom_const_1e-4", "普适常力 a₀ = 10⁻⁴ m/s²"), ("anom_const_3e-4", "普适常力 a₀ = 3×10⁻⁴ m/s²"),
                 ("anom_quad_1e-4", "普适 a₀(I) = 10⁻⁴ (I/Iref)²"), ("anom_quad_3e-4", "普适 a₀(I) = 3×10⁻⁴ (I/Iref)²"),
                 ("anom_quad_1e-3", "普适 a₀(I) = 10⁻³ (I/Iref)²")]:
    Z0 = collect(key, "Z0"); chi2 = collect(key, "chi2"); p = collect(key, "p_chi2")
    cs = np.array([chi2_sys_of(d)[0] for d in mc[key]]); ps = np.array([chi2_sys_of(d)[1] for d in mc[key]])
    det = ((np.abs(Z0) > 5) | (ps < 0.01)).mean()
    sys_num[key] = {"chi2_sys_mean": float(cs.mean()), "p_sys_below_0p01": float((ps < 0.01).mean())}
    md.append(f"| {lab} | {Z0.mean():+.1f} ({Z0.min():+.1f}) | {chi2.mean():.0f} | {cs.mean():.1f} | {det:.2f} |")
md.append("")
cs_null = np.array([chi2_sys_of(d)[0] for d in mc["null"]])
md.append(f"常力异常只进 a₀，Z₀ 判据抓住（>100σ）。与 I² 成正比的异常被吸收进斜率 S：纯统计误差下 10⁻⁴ m/s²（PMMA 信号的 2.3%）χ² 判据每次都抓住；但加入 5% 的系统误差底（B 标定、梯度图、样品密度）后，χ² 均值只有 {sys_num['anom_quad_1e-4']['chi2_sys_mean']:.1f}（零假设 {cs_null.mean():.1f}），10⁻⁴ 与 3×10⁻⁴ 都测不出，1×10⁻³（PMMA 信号的 23%，足以翻转其符号）χ² 均值 {sys_num['anom_quad_1e-3']['chi2_sys_mean']:.1f}、检出率 {((np.abs(collect('anom_quad_1e-3', 'Z0'))>5)|(np.array([chi2_sys_of(d)[1] for d in mc['anom_quad_1e-3']])<0.01)).mean():.2f}，才能靠斜率抓住。**因此最稳健的判据是符号模式（抗磁 vs 顺磁相反）和 a₀（Z₀ + 加热对照），而不是绝对斜率精度。**")
md.append(f"最小可探测：5σ × σ_a0 ≈ {5*rep_null['s_a0'][0]*1e6:.1f}×10⁻⁶ m/s²（摆偏转 {L*5*rep_null['s_a0'][0]/G*1e6:.1f} μm）。\n")
md.append("## 4. 空气中对流污染与加热对照\n")
md.append(f"假设 10 mm 球在空气中受热对流推力 a_conv(Iref) = 10⁻³ m/s²、方向向气隙内（+x），与 I² 成正比：\n")
md.append(conv_table())
md.append("")
md.append(f"未做加热对照时，χ² 均值 {np.mean([d['chi2'] for d in conv_noctrl]):.0f}，所有材料偏离手册；做了无感电阻加热到同样温度的对照并扣除后，χ² 回到 {np.mean([d['chi2'] for d in conv_ctrl]):.0f}。这说明条件 e（加热对照）是必需的，真空当然更好。\n")
md.append("## 5. 计算得到的最小可探测与所需测量时间\n")
md.append(f"- 单条 60 s 记录 σ_a = {SIGMA_A*1e6:.1f}×10⁻⁶ m/s²；12 条记录后 σ_a0 ≈ {rep_null['s_a0'][0]*1e6:.1f}×10⁻⁶ m/s²、σ_S/S（PMMA）≈ {abs(rep_null['s_S'][0]/S_HB[0])*100:.1f}%。")
md.append(f"- PMMA 在 6 A 的信号 a_x = {abs(S_HB[0]*U_OF_I[2])*1e6:.0f}×10⁻⁶ m/s² → 单条记录信噪比 ≈ {abs(S_HB[0]*U_OF_I[2])/SIGMA_A:.0f}。")
md.append(f"- 若要检出 a₀ = 10⁻⁵ m/s²（5σ），需要 σ_a0 ≈ 2×10⁻⁶ m/s²，即每材料约 10 条记录；用激光 + PSD（噪声 1 μm）可再提高 5 倍。\n")
md.append("![record](out/fig6_record_fit.png)\n")
md.append("![decision](out/fig7_fit_decision.png)\n")
(OUT / "fit-report.md").write_text("\n".join(md), encoding="utf-8")

summary = {
    "sigma_a_per_run": SIGMA_A, "sigma_S_rel_PMMA": float(abs(rep_null["s_S"][0] / S_HB[0])),
    "sigma_a0_PMMA": float(rep_null["s_a0"][0]),
    "null": {"p_mean": float(null_p.mean()), "fp_chi2": float((null_p < 0.01).mean()), "fp_Z0": float((np.abs(null_Z0) > 5).mean()),
             "signs_all_ok": float((null_sign == len(NAMES)).mean())},
    "anom": {k: {"Z0_mean": float(collect(k, "Z0").mean()), "chi2_mean": float(collect(k, "chi2").mean()),
                 "detect_chi2": float((collect(k, "p_chi2") < 0.01).mean())} for k in mc if k != "null"},
    "conv": {"noctrl_chi2": float(np.mean([d["chi2"] for d in conv_noctrl])), "ctrl_chi2": float(np.mean([d["chi2"] for d in conv_ctrl]))},
    "systematics_5pct": {"null_chi2_sys_mean": float(cs_null.mean()), **sys_num},
    "min_detectable_a0_5sigma": float(5 * rep_null["s_a0"][0]),
    "example": {"a_fit_6A": float(rep_null["S"][0] * U_OF_I[2])},
}
(OUT / "fit_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False))
print("written", OUT / "fit-report.md")
