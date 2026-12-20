// Symmetron with general self-coupling lambda: does a window exist, and does it survive?
//
// V = -mu^2 phi^2/2 + lambda phi^4/4,  A = 1 + phi^2/(2 M_s^2),  g = M_Pl mu/(sqrt(lambda) M_s^2).
// Range lambda_0 = 1/(sqrt(2) mu); critical density rho_crit = mu^2 M_s^2.
// Thin-shell (force) suppression for an object in the symmetric phase: (delta/R)^2,
//   delta = M_s/sqrt(rho).
// Electrode: a_el = 2 g^2 (delta_el/R_el)^2 a_N^el * Y(r)
// Plasma  : a_pl = 2 g^2 a_N^pl * Y(r)   if rho_pl < rho_crit and delta_pl/R_pl > 1
// Earlier screening-models.mjs fixed lambda = 1 and used only threshold criteria; here lambda is free.
// Writes results-symmetron-general.md

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MPL = 2.435e18;
const GEV_M = 5.068e15;
const GEV_ACC = 4.56e32;
const RHO_CU = 3.87e-17;   // GeV^4
const RHO_PL = 1e18 * 63.546 * 1.66054e-27 * 4.32e-21; // 4.56e-28 GeV^4
const RHO_VAC = 4.32e-36;
const R = 0.3;             // m
const Rg = R * GEV_M;
const G = 6.674e-11;
const c = 2.998e8;
const M_EL = 10;
const M_PL = 1e18 * 63.546 * 1.66054e-27;
const PhiN_el = (G * M_EL) / (R * c * c);
const PhiN_pl = (G * M_PL) / (R * c * c);
const aN_el = (G * M_EL) / (R * R);
const aN_pl = (G * M_PL) / (R * R);
const THRESH = 1e-15;

const muMax = 1 / (Math.sqrt(2) * Rg); // GeV, range = 0.3 m
const MsMin = Math.sqrt(RHO_PL) / muMax; // broken phase for the plasma

const out = [];
const p = (s = "") => out.push(s);
p("# Symmetron 的一般 λ 分析：一个小窗口，但被量子 Casimir 压力关闭");
p("");
p("由 **symmetron-general.mjs** 生成。$V=-\\mu^2\\phi^2/2+\\lambda\\phi^4/4$，$A=1+\\phi^2/(2M_s^2)$，范围 $\\lambda_0=1/(\\sqrt2\\mu)$，临界密度 $\\rho_{\\rm crit}=\\mu^2M_s^2$，真空耦合 $g=M_{\\rm Pl}\\mu/(\\sqrt\\lambda M_s^2)$。");
p("对称相（致密物体内）的薄壳把第五力压低 $(\\delta/R)^2$，$\\delta=M_s/\\sqrt\\rho$；等离子体若 $\\rho_{\\rm pl}<\\rho_{\\rm crit}$ 且 $\\delta_{\\rm pl}/R>1$ 则不屏蔽。");
p("");
p(`之前 screening-models.mjs 固定 $\\lambda=1$ 且只用“s<1”阈值判据，得到“无自洽点”。放开 $\\lambda$ 后：`);
p("");
p(`- 等离子体破缺相：$M_s>\\sqrt{\\rho_{\\rm pl}}/\\mu \\ge ${MsMin.toFixed(1)}$ GeV（取 $\\mu=\\mu_{\\max}=${muMax.toExponential(2)}$ GeV，范围 0.3 m）。`);
p(`- 等离子体不屏蔽：$\\delta_{\\rm pl}/R_{\\rm pl}=M_s/(R\\sqrt{\\rho_{\\rm pl}})=M_s/32.5\\,\\mathrm{GeV}>1$ 自动满足。`);
p(`- 信号 $a_{\\rm pl}=2g^2a_N^{\\rm pl}\\,Y(r)>10^{-15}$ 决定 $\\lambda$ 的上限；电极残余 $a_{\\rm el}=2g^2(\\delta_{\\rm el}/R)^2a_N^{\\rm el}Y(r)$ 决定下限。`);
p("");
p("| $M_s$ (GeV) | $\\mu$ (GeV) | $\\lambda$ | $g$ | $a_{\\rm pl}$ (m/s²) | $a_{\\rm el}$ (m/s²) | 结论 |");
p("|---|---|---|---|---|---|---|");
for (const Ms of [45.9, 46, 50, 60, 80, 100]) {
  const mu = muMax;
  const rhoCrit = mu * mu * Ms * Ms;
  const mr = Math.sqrt(2) * mu * Rg;
  const Y = (1 + mr) * Math.exp(-mr);
  // lambda_max from plasma signal = threshold
  const gNeed = Math.sqrt(THRESH / (2 * aN_pl * Y));
  const lamMax = Math.pow((MPL * mu) / (gNeed * Ms * Ms), 2);
  // pick lambda slightly below lambda_max (90% of it) to have a signal at ~ threshold*0.81
  const lam = 0.9 * lamMax;
  const g = (MPL * mu) / (Math.sqrt(lam) * Ms * Ms);
  const a_pl = 2 * g * g * aN_pl * Y;
  const deltaEl = Ms / Math.sqrt(RHO_CU);
  const sEl = deltaEl / Rg;
  const a_el = 2 * g * g * sEl * sEl * aN_el * Y;
  const ok = rhoCrit > RHO_PL && a_pl >= THRESH && a_el <= THRESH;
  p(`| ${Ms} | ${mu.toExponential(2)} | ${lam.toExponential(2)} | ${g.toFixed(2)} | ${a_pl.toExponential(2)} | ${a_el.toExponential(2)} | ${ok ? "**naive window**" : "否"} |`);
}
p("");
p("## 这个窗口被什么排除");
p("");
p("- 真空里标量质量 $m_0=\\sqrt2\\mu=6.6\\times10^{-7}$ eV，在微米间隙里等价于无质量标量；");
p("- 铜壁处于对称相（$\\rho_{\\rm Cu}\\gg\\rho_{\\rm crit}$），壁内 $\\phi=0$，且滑移长度 $\\delta_{\\rm el}=1.46\\,\\mu$m 很小（表面场 $\\phi_s/\\phi_v\\approx 1/(1+m_{\\rm in}/m_0)=5\\times10^{-6}$）→ 壁对真空中的标量涨落是近似 Dirichlet 边界；");
p("- 一个无质量实标量在 Dirichlet 板间贡献 $\\tfrac12$ 的电磁 Casimir 压力（$E/A=-\\pi^2\\hbar c/1440d^3$ vs 电磁 $-\\pi^2\\hbar c/720d^3$）→ 总压力比纯电磁大 50%；");
p("- 微米级 Casimir 实验与电磁理论符合到约 1% 量级 → 额外 50% 被排除（与 chameleon 的 Brax–Fichet 量子压力约束同源）。");
p("");
p("**结论：对称性破缺（symmetron）在放开 λ 后存在一个狭窄的“电极隐藏 + 等离子体可见”窗口（$M_s\\approx46$ GeV，$\\lambda\\lesssim0.03$，$\\mu\\lesssim4.65\\times10^{-16}$ GeV），但和 chameleon 一样被量子 Casimir 压力排除。**");
p("");
p("## 复算");
p("```sh");
p("node experiments/guf-plasma/symmetron-general.mjs");
p("```");

writeFileSync(join(HERE, "results-symmetron-general.md"), out.join("\n") + "\n");
console.log(out.join("\n"));
