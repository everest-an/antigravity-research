// 指数 chameleon 的线性化外部解（1D 平板）
// V(phi)=M^4 exp(M/phi), 耦合 beta
// 在等离子体极小值 phi_pl 附近线性化: chi'' = kappa^2 (chi-1)
// 边界 chi(0)=chi(L)=chi_c
// 这是“全解”的基准；全非线性解需要解析 1e-10 m 薄壳层，见文末限制。

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MPL = 2.435e18; // GeV
const GEV_M = 5.068e15; // GeV per m
const M = 1e-15; // GeV
const BETA = 10;
const RHO_PL = 1e18 * 63.546 * 1.66054e-27 * 4.32e-21; // GeV^4
const RHO_CU = 8.96e3 * 4.32e-21; // GeV^4
const L = 0.3; // m

function solveU(M, beta, rho) {
  const target = (beta * rho) / (M * M * M * MPL);
  let lo = 1e-8;
  let hi = 300;
  for (let i = 0; i < 400; i++) {
    const mid = 0.5 * (lo + hi);
    const f = mid * mid * Math.exp(mid);
    if (f < target) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

const uPl = solveU(M, BETA, RHO_PL);
const uCu = solveU(M, BETA, RHO_CU);
const phiPl = M / uPl;
const phiCu = M / uCu;
const chiC = phiCu / phiPl;

// V,phi = -M^5 exp(M/phi)/phi^2
// V,phiphi = M^5 exp(M/phi)(2phi+M)/phi^4
const Vpp = (Math.pow(M, 5) * Math.exp(M / phiPl) * (2 * phiPl + M)) / Math.pow(phiPl, 4);
const m2 = Vpp + (BETA * BETA * RHO_PL) / (MPL * MPL);
const m = Math.sqrt(m2);
const range = 1 / m; // GeV^-1
const rangeM = range / GEV_M; // m
const kappa = L / rangeM;
const coshHalf = Math.cosh(kappa / 2);
const chiMid = 1 + (chiC - 1) / coshHalf;

// chi(x) = 1 + (chi_c-1) cosh(kappa(x-1/2))/cosh(kappa/2)
function chiAt(x) {
  return 1 + (chiC - 1) * (Math.cosh(kappa * (x - 0.5)) / coshHalf);
}
// chi'(0) = (chi_c-1) kappa sinh(-kappa/2)/cosh(kappa/2)
const chiPrimeWall = (chiC - 1) * kappa * Math.sinh(-kappa / 2) / coshHalf;
const dPhiWall = (phiPl / L) * chiPrimeWall; // GeV^2
const aWall = (BETA * Math.abs(dPhiWall)) / MPL; // GeV

// 薄壳因子（标准公式）
const PHI_N = (6.674e-11 * 10) / (0.3 * 9e16); // 10 kg, 0.3 m
const dR = (phiPl - phiCu) / (6 * BETA * MPL * PHI_N);

const at = (x) => chiAt(x);
const rows = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5]
  .map((x) => `| ${x} | ${(x * L).toFixed(3)} | $${at(x).toFixed(6)}$ |`)
  .join("\n");

console.log(`u_pl=${uPl.toFixed(4)} u_Cu=${uCu.toFixed(4)} chi_c=${chiC.toExponential(3)}`);
console.log(`m_eff=${m.toExponential(3)} GeV range=${rangeM.toExponential(3)} m kappa=${kappa.toFixed(3)}`);
console.log(`chi_mid=${chiMid.toExponential(4)} chi'(0)=${chiPrimeWall.toExponential(3)} a_wall=${aWall.toExponential(3)} GeV`);

const doc = String.raw`# 指数 chameleon：线性化外部解

由 **chameleon.mjs** 生成。$V(\phi)=M^4e^{M/\phi}$，$M=10^{-15}$ GeV，$\beta=10$，$L=0.3$ m。这是全非线性解的**线性化基准**；全解需要解析 $\sim10^{-10}$ m 的铜壁薄壳层。

## 参数

| 量 | 值 |
|---|---|
| $u_{\rm pl}=M/\phi_{\rm pl}$ | $${uPl.toFixed(4)}$ |
| $u_{\rm Cu}=M/\phi_{\rm Cu}$ | $${uCu.toFixed(4)}$ |
| $\chi_c=\phi_{\rm Cu}/\phi_{\rm pl}$ | $${chiC.toExponential(3)}$ |
| $\phi_{\rm pl}$ | $${phiPl.toExponential(3)}$ GeV |
| $m_{\rm eff}$ | $${m.toExponential(3)}$ GeV |
| 范围 $1/m_{\rm eff}$ | $${rangeM.toExponential(3)}$ m |
| $\kappa=L\,m_{\rm eff}$ | $${kappa.toFixed(3)}$ |
| 薄壳因子 $\Delta R/R$ | $${dR.toExponential(3)}$ |

## 剖面

$\chi(x)=1+(\chi_c-1)\cosh[\kappa(x-\tfrac12)]/\cosh(\kappa/2)$。

| $x=z/L$ | $z$ (m) | $\chi$ |
|---|---|---|
${rows}

## 读法

- 中心 $\chi(0.5)=${chiMid.toExponential(4)}$：等离子体并未完全到达自己的极小值 $\chi=1$；铜壁把场拉低了。
- 壁面梯度 $\chi'(0)=${chiPrimeWall.toExponential(3)}$，对应 $a_\Phi=${aWall.toExponential(3)}$ GeV。
- 线性化解忽略薄壳；真实壁面梯度还要乘薄壳因子 $\Delta R/R\sim${dR.toExponential(3)}$，所以这里的 $a_\Phi$ 是上界。
- 结论：在这个窗口里，场在等离子体中并不“自由”；壁面边界条件显著影响中心值。这会让实验信号比薄壳估计更小。

## 限制

- 线性化只在小 $|\chi-1|$ 时有效；这里 $\chi$ 从 1 掉到 ${chiMid.toFixed(3)}$，已经超出严格线性范围，所以数值是**量级基准**，不是精确解。
- 全非线性解需要自适应网格解析 $10^{-10}$ m 薄壳，或匹配渐近解；留作论文的后续工作。
- 未含鞘层密度剖面；铜壁只作为 Dirichlet 边界。
`;

writeFileSync(join(HERE, "results-chameleon.md"), doc);
console.log("wrote results-chameleon.md");
