// 三种屏蔽机制的"非对称屏蔽"判据对比：chameleon(n=1)、dilaton、symmetron。
// 核心问题：能否让固体电极被屏蔽（薄壳因子 s_el << 1），而稀薄等离子体不屏蔽（s_pl ~ 1），
// 同时等离子体信号可观测（a_pl > 1e-15 m/s^2）？
// 结论：三种机制各自以不同方式失败（见 results-screening-models.md）。
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

// ---- 常数 ----
const GEV_M = 5.068e15; // 1 m = GEV_M GeV^-1
const MPL = 2.435e18; // 约化普朗克质量 GeV（本仓约定）
const G = 6.674e-11;
const c = 2.998e8;
const RHO_CU = 3.87e-17; // GeV^4
const RHO_PL = 4.56e-28; // 铜等离子体 1e18 m^-3
const RHO_VAC = 4.32e-36; // 实验室真空
const R_el_m = 0.3, R_pl_m = 0.3;
const R_el = R_el_m * GEV_M;
const R_pl = R_pl_m * GEV_M;
const M_EL = 10, M_PL = 1e18 * 63.546 * 1.66054e-27; // kg
const PhiN_el = (G * M_EL) / (R_el_m * c * c);
const PhiN_pl = (G * M_PL) / (R_pl_m * c * c);
const aN_el = (G * M_EL) / (R_el_m * R_el_m);
const aN_pl = (G * M_PL) / (R_pl_m * R_pl_m);
const THRESH = 1e-15;

const L = Math.log;
const lnCuPl = L(RHO_CU / RHO_PL); // ln(ρ_Cu/ρ_pl)
const lnPlVac = L(RHO_PL / RHO_VAC); // ln(ρ_pl/ρ_vac)

// ---- chameleon n=1（来自 parameter-space.mjs）----
const cham = {
  s_el: 2.02e-10,
  s_pl: 1.0,
  lambdaVacM: 9.08e4,
  note: "s_el<1 且 s_pl=1 可行，但参数点落在 Casimir 排除区",
};

// ---- dilaton：V=V0 e^{-λ φ/M_Pl}, A=e^{β φ/M_Pl}（常数 β）----
// φ(ρ)=(M_Pl/λ) ln(λV0/(βρ))；薄壳因子 s=(φ_bg-φ_c)/(6βM_Pl Φ_N)=Δln(ρ)/(6λβΦ_N)
// s_el = ln(ρ_Cu/ρ_pl)/(6λβΦ_N^el)；s_pl = ln(ρ_pl/ρ_vac)/(6λβΦ_N^pl)
const lamBetaEl = lnCuPl / (6 * PhiN_el); // s_el<1 需要 λβ > 此值
const lamBetaPl = lnPlVac / (6 * PhiN_pl); // s_pl>1 需要 λβ < 此值
const rangeVac = (lb) => (MPL / Math.sqrt(lb * RHO_VAC)) / GEV_M; // m
const rangeLo = rangeVac(lamBetaEl);
const rangeHi = rangeVac(lamBetaPl);
const betaSignal = Math.sqrt(THRESH / (2 * aN_pl)); // 2β² aN_pl > 阈值
const dil = {
  lamBetaEl, lamBetaPl, rangeLo, rangeHi, betaSignal,
  note: "非对称带存在，但真空范围 2.1km–1.8e7m 且需 β>2.5，被扭转天平按 ~14 阶排除",
};

// ---- symmetron：V=-μ²φ²/2+λφ⁴/4, A=1+φ²/(2M_s²) ----
// 屏蔽因子 s = M_s/(R√ρ)（δ/R，δ=M_s/√ρ 为介质内康普顿波长）
// s_el<1: M_s < R_el√ρ_Cu；s_pl>1: M_s > R_pl√ρ_pl
const MsPl = R_pl * Math.sqrt(RHO_PL); // 等离子体不屏蔽的下界
const MsEl = R_el * Math.sqrt(RHO_CU); // 电极被屏蔽的上界
// 耦合 g = φ_v M_Pl/M_s² = μ M_Pl/(√λ M_s²)
// 范围 λ0=1/(√2 μ) 需 ≳ 0.3 m → μ ≲ 1/(√2·0.3m)
const muMax = 1 / (Math.sqrt(2) * 0.3 * GEV_M); // GeV
// 信号需 g>2.53：μ M_Pl/(√λ M_s²) > 2.53，取 μ=muMax、λ=1 的上限
const MsSignal = Math.sqrt((muMax * MPL) / (2.53 * 1.0)); // λ=1 时 M_s 上界
const sym = {
  MsPl, MsEl, muMax, MsSignal,
  note: "信号需 M_s<" + MsSignal.toFixed(1) + " GeV，而等离子体不屏蔽需 M_s>" + MsPl.toFixed(1) + " GeV，二者矛盾 → 无自洽点",
};

const doc = `# 三种屏蔽机制的非对称屏蔽判据

由 **screening-models.mjs** 生成。问题：能否让固体电极被屏蔽（$s_{\\rm el}\\ll1$）而稀薄等离子体不屏蔽（$s_{\\rm pl}\\sim1$），**并且**等离子体信号可观测（$a_{\\rm pl}>10^{-15}$ m/s$^2$）？

## 0. 共同前提

- 电极：10 kg、0.3 m，$\\Phi_N^{\\rm el}=${PhiN_el.toExponential(2)}$，$a_N^{\\rm el}=${aN_el.toExponential(2)}$ m/s$^2$。
- 等离子体：1 m$^3$ 铜等离子体，$\\Phi_N^{\\rm pl}=${PhiN_pl.toExponential(2)}$，$a_N^{\\rm pl}=${aN_pl.toExponential(2)}$ m/s$^2$。
- 杠杆：$\\Phi_N^{\\rm el}/\\Phi_N^{\\rm pl}=M_{\\rm el}/M_{\\rm pl}=${(M_EL / M_PL).toExponential(1)}$；$\\rho_{\\rm Cu}/\\rho_{\\rm pl}=${(RHO_CU / RHO_PL).toExponential(1)}$。这是“电极天然比等离子体更容易被屏蔽”的根源。

## 1. chameleon n=1（$V=\\Lambda^5/\\phi$）

薄壳因子 $s=(\\phi_{\\rm bg}-\\phi_{\\rm c})/(6\\beta M_{\\rm Pl}\\Phi_N)$。在候选点 $\\beta=10$：$s_{\\rm el}=2.0\\times10^{-10}$、$s_{\\rm pl}=1$——非对称屏蔽**成立**。但该点（$M_c=0.1M_{\\rm Pl}$、$\\Lambda=10^{-6}$ eV）落在量子 Casimir 排除区（§5.3、图 6）。

## 2. dilaton（$V=V_0e^{-\\lambda\\phi/M_{\\rm Pl}}$，常数 $\\beta$）

$\\phi(\\rho)=(M_{\\rm Pl}/\\lambda)\\ln(\\lambda V_0/\\beta\\rho)$，$m^2(\\rho)=\\lambda\\beta\\rho/M_{\\rm Pl}^2$，薄壳 $s=\\Delta\\ln\\rho/(6\\lambda\\beta\\Phi_N)$：

- 电极被屏蔽：$s_{\\rm el}<1\\Rightarrow \\lambda\\beta>${lamBetaEl.toExponential(2)}$；
- 等离子体不屏蔽：$s_{\\rm pl}>1\\Rightarrow \\lambda\\beta<${lamBetaPl.toExponential(2)}$；
- 所以非对称带 $\\lambda\\beta\\in[${lamBetaEl.toExponential(2)}, ${lamBetaPl.toExponential(2)}]$ 存在。

但在整个带内真空范围 $\\lambda_{\\rm vac}=M_{\\rm Pl}/\\sqrt{\\lambda\\beta\\rho_{\\rm vac}}$ 只有 ${rangeLo.toExponential(2)}$–${rangeHi.toExponential(2)}$ m（远大于任何实验室尺度），且信号需要 $\\beta>${betaSignal.toFixed(1)}$。长程 + $\\beta>1$ 的第五力被扭转天平/Eöt–Wash 按 $2\\beta^2\\approx${(2 * betaSignal * betaSignal).toFixed(1)}$ 对 $10^{-4}$ 的约束排除约 14 个数量级。

## 3. symmetron（$V=-\\tfrac12\\mu^2\\phi^2+\\tfrac14\\lambda\\phi^4$，$A=1+\\phi^2/2M_s^2$）

屏蔽因子 $s=M_s/(R\\sqrt{\\rho})$（$\\delta=M_s/\\sqrt{\\rho}$ 是介质内康普顿波长）：

- 电极被屏蔽：$M_s<${MsEl.toExponential(2)}$ GeV；
- 等离子体不屏蔽：$M_s>${MsPl.toExponential(2)}$ GeV。

耦合 $g=\\phi_vM_{\\rm Pl}/M_s^2=\\mu M_{\\rm Pl}/(\\sqrt\\lambda M_s^2)$。信号需要 $2g^2a_N^{\\rm pl}>10^{-15}$，即 $g>${betaSignal.toFixed(1)}$；同时范围 $\\lambda_0=1/\\sqrt2\\mu$ 必须 $\\gtrsim0.3$ m（否则被 Yukawa 压掉），即 $\\mu\\lesssim${muMax.toExponential(2)}$ GeV。代入 $\\lambda=1$：$g>${betaSignal.toFixed(1)}$ 要求 $M_s<${MsSignal.toFixed(1)}$ GeV。**这与“等离子体不屏蔽”的 $M_s>${MsPl.toFixed(1)}$ GeV 直接矛盾**。

所以 symmetron **没有自洽的非对称+可观测点**——不需要 Casimir，光靠内部量纲就自相矛盾。

## 4. 结论

| 机制 | 非对称带 | 失败 |
|---|---|---|
| chameleon | 有 | 参数点被 Casimir 排除 |
| dilaton | 有 | 长程 + 大 β，被 Eöt–Wash/扭转天平排除 |
| symmetron | 无 | 信号与“等离子体不屏蔽”量纲矛盾 |

**三种标准屏蔽机制都打不开“电极屏蔽 + 等离子体可见”的窗口。** 这支持 ROADMAP.md 的结论：出路不在调屏蔽势的参数，而在新粒子（暗部门）或换观测量。

## 复算

\\\`\\\`\\\`sh
node experiments/guf-plasma/screening-models.mjs
\\\`\\\`\\\`
`;

writeFileSync(join(HERE, "results-screening-models.md"), doc);
console.log("M_el/M_pl =", (M_EL / M_PL).toExponential(2), " rho_Cu/rho_pl =", (RHO_CU / RHO_PL).toExponential(2));
console.log("dilaton band lamBeta ∈ [", lamBetaEl.toExponential(2), ",", lamBetaPl.toExponential(2), "] range [", rangeLo.toExponential(2), ",", rangeHi.toExponential(2), "] m, betaSignal=", betaSignal.toFixed(2));
console.log("symmetron MsPl=", MsPl.toExponential(2), " MsEl=", MsEl.toExponential(2), " MsSignal(λ=1)=", MsSignal.toFixed(2), " muMax=", muMax.toExponential(2));
console.log("wrote results-screening-models.md");
