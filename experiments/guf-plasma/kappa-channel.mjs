// κ-channel bound: the scalar coupled to the EM field via B_F = exp(κ φ/M_Pl)
// and to matter via β.  A plasma with an electric field E sources φ through
//   ∇²φ = -(κ/2) B_F E²/M_Pl + β ρ/M_Pl + V'(φ)
// so the same scalar field also shifts α_em by Δα/α = -κ Δφ/M_Pl.
// For a uniform sphere of plasma (radius L, field E), outside:
//   |∇φ(L)| = κ E² L/(6 M_Pl),   a_Φ = β|∇φ|/M_Pl = β κ E² L/(6 M_Pl²)
//   Δα/α   = κ² E² L²/(4 M_Pl²)   (peak-to-surface value in the plasma)
// Eliminating κ:  Δα/α = 9 M_Pl² a²/(β² E²)  =>  a ≤ β E sqrt(Δα)/(3 M_Pl).
// Writes results-kappa-channel.md

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MPL = 2.435e18;          // GeV
const GEV_M = 5.068e15;        // 1 m in GeV^-1
const GEV_ACC = 4.56e32;       // 1 GeV (natural units) in m/s^2
const V_PER_M = 6.516e-25;     // 1 V/m in GeV^2
const BETA_MAX = 5e-8;         // MICROSCOPE: 2 beta^2 < 5e-15
const L = 0.3;                 // m
const Lg = L * GEV_M;          // GeV^-1

const aGeV = (a_ms2) => a_ms2 / GEV_ACC;

const out = [];
const p = (s = "") => out.push(s);

p("# κ 通道的联合限制：电磁耦合 + 微小物质耦合");
p("");
p("由 **kappa-channel.mjs** 生成。模型：$B_F=e^{\\kappa\\phi/M_{\\rm Pl}}$，$A=e^{\\beta\\phi/M_{\\rm Pl}}$。");
p("");
p("## 推导");
p("电场的标量源：$\\nabla^2\\phi=-(\\kappa/2)B_FE^2/M_{\\rm Pl}+\\beta\\rho/M_{\\rm Pl}+V'(\\phi)$。半径 $L$ 的均匀等离子体球（内部电场 $E$）在外部的场与加速度：");
p("$$|\\nabla\\phi(L)|=\\frac{\\kappa E^2L}{6M_{\\rm Pl}},\\qquad a_\\Phi=\\frac{\\beta|\\nabla\\phi|}{M_{\\rm Pl}}=\\frac{\\beta\\kappa E^2L}{6M_{\\rm Pl}^2}.$$");
p("同一个标量场造成的精细结构常数偏移（等离子体内部的量级）：");
p("$$\\frac{\\Delta\\alpha}{\\alpha}=\\frac{\\kappa\\Delta\\phi}{M_{\\rm Pl}}\\simeq\\frac{\\kappa^2E^2L^2}{4M_{\\rm Pl}^2}.$$");
p("消去 $\\kappa$：");
p("$$\\frac{\\Delta\\alpha}{\\alpha}=\\frac{9M_{\\rm Pl}^2a^2}{\\beta^2E^2}\\quad\\Rightarrow\\quad a\\le\\frac{\\beta E}{3M_{\\rm Pl}}\\sqrt{\\frac{\\Delta\\alpha}{\\alpha}}.$$");
p("");
p("## 数值（$\\beta=5\\times10^{-8}$ 取 MICROSCOPE 上限，$L=0.3$ m）");
p("");
p("| E (V/m) | Δα/α 上限 | a_max (m/s²) |");
p("|---|---|---|");
for (const E_v of [2e6, 2e7]) {
  const Eg = E_v * V_PER_M;
  for (const da of [1e-12, 1e-15, 1e-18]) {
    const a = (BETA_MAX * Eg * Math.sqrt(da)) / (3 * MPL) * GEV_ACC;
    p(`| ${E_v.toExponential(0)} | ${da.toExponential(0)} | ${a.toExponential(2)} |`);
  }
}
p("");
p("要达到 $a_\\Phi=10^{-15}$ m/s²（电极残余阈值）需要：");
p("");
p("| E (V/m) | 所需 κ | 伴随的 Δα/α |");
p("|---|---|---|");
for (const E_v of [2e6, 2e7]) {
  const Eg = E_v * V_PER_M;
  const a = aGeV(1e-15);
  const kappa = (6 * MPL * MPL * a) / (BETA_MAX * Eg * Eg * Lg);
  const da = (9 * MPL * MPL * a * a) / (BETA_MAX * BETA_MAX * Eg * Eg);
  p(`| ${E_v.toExponential(0)} | ${kappa.toExponential(1)} | ${da.toExponential(1)} |`);
}
p("");
p("### 变体：热辐射源");
p("");
p("若源不是静电场而是等离子体热辐射（能量密度 $u=\\pi^2T^4/15$，$B_F$ 源 $\\kappa u/M_{\\rm Pl}$ 相当于 $E_{\\rm eff}=\\sqrt{2u}$）：");
p("");
p("| 等离子体 T | u (GeV⁴) | E_eff (GeV²) | a_max, Δα<10⁻¹² (m/s²) | a_max, Δα<10⁻¹⁸ (m/s²) |");
p("|---|---|---|---|---|");
for (const T_eV of [10, 100, 1000]) {
  const Tg = T_eV * 1e-9;
  const u = (Math.PI * Math.PI / 15) * Tg ** 4;
  const Eeff = Math.sqrt(2 * u);
  const a12 = (BETA_MAX * Eeff * Math.sqrt(1e-12)) / (3 * MPL) * GEV_ACC;
  const a18 = (BETA_MAX * Eeff * Math.sqrt(1e-18)) / (3 * MPL) * GEV_ACC;
  p(`| ${T_eV} eV | ${u.toExponential(1)} | ${Eeff.toExponential(1)} | ${a12.toExponential(1)} | ${a18.toExponential(1)} |`);
}
p("");
p("10 eV 等离子体把上限放宽约 90 倍，仍低于 10⁻¹⁵；1 keV 才勉强触线，但需 10⁹ J 级辐射能（且等离子体光学薄，不处于热平衡）。");
p("");
p("## 读法");
p("");
p("- 即使把 β 压到 MICROSCOPE 允许的上限、让 κ 任意大，只要力由 $B_FF^2$ 通道产生，同一个标量场就同时产生静 $\\alpha_{\\rm em}$ 偏移。");
p("- 想要 $a_\\Phi=10^{-15}$ m/s²，$E=2\\times10^6$ V/m 时需要 $\\kappa\\sim$ 表列值，并伴随 $\\Delta\\alpha/\\alpha\\sim10^{-8}$——比原子钟比较（10⁻¹⁸，保守也 10⁻¹²）高 4–10 个量级。");
p("- 在保守的 $\\Delta\\alpha/\\alpha<10^{-12}$ 下，$\\kappa$ 通道的力上限是 $10^{-18}$ m/s²，比阈值低 3 个量级；用 10⁻¹⁸ 则低 6 个量级。");
p("- 因此「β 很小、κ 很大」这个角也关闭：**κ 通道不能绕开墙源问题。**");
p("");
p("## 直流静态场的注记");
p("");
p("- 上表的 Δα/α 限制对**交流驱动**（如 50 Hz 等离子体）是硬约束：原子钟/振荡器同步检测可以到 10⁻¹⁵–10⁻¹⁸。");
p("- 对**直流静态**的局部场，现有的时间变化时钟限制不直接适用；但两点仍然成立：(i) 要达到 a=10⁻¹⁵ m/s²（E=2×10⁶ V/m）已经需要局部 Δα/α ≈ 6×10⁻⁸，放在装置旁的任何原子钟/光谱都会立刻看到；(ii) 即使完全放弃时钟约束、只要求有效场论微扰成立（Δα/α ≤ 1），力也只有 4×10⁻¹² m/s²——比 1 m/s² 低约 11 个量级。");
p("");
p("## 假设");
p("");
p("- 标量是轻的（质量 $\\lesssim1/L$）；若重，力程被 Yukawa 压掉，更弱。");
p("- 球对称、均匀 E；O(1) 几何因子不改变量级。");
p("- $\\alpha_{\\rm em}$ 偏移是静的（直流偏压）或低频；高频驱动只会让原子钟/振荡器约束换成频率相关的上限，量级相同。");
p("");

writeFileSync(join(HERE, "results-kappa-channel.md"), out.join("\n"));
console.log(out.join("\n"));
