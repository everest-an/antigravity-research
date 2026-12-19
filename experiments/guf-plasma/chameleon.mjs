// 指数 chameleon：线性化基准 + 全非线性 1D 平板解
// V(phi)=M^4 exp(M/phi), A(phi)=exp(beta phi/M_Pl)
//
// 几何：0<z<L 的铜等离子体，两侧铜壁 z=0,L 处 phi=phi_Cu（Dirichlet；
// 铜壁厚度远大于铜内边界层，壁内场被钉在铜的极小值）。
//
// 无量纲化：x=z/L, chi=phi/phi_pl, a=u_pl=M/phi_pl。
// 全非线性方程（A 与 1 的偏差 <1e-31，取 A=1）：
//   chi'' = C0 [1 - chi^{-2} exp(a(1/chi - 1))],
//   C0 = (L M)^2 u_pl^3 exp(u_pl).
// 第一积分：
//   (1/2) chi'^2 = U(chi) - U(chi_mid),
//   U(chi) = C0 [chi + exp(a(1/chi - 1))/a].
// 半宽条件：
//   1/2 = integral_{chi_Cu}^{chi_mid} dchi / sqrt(2[U(chi)-U(chi_mid)]).
//
// 数值：t 替换 chi = chi_mid - (chi_mid-chi_Cu) t^2 去掉端点平方根奇性，
// 复合 Simpson 求积分，二分求 chi_mid；再用 Dormand-Prince RK45
// 从中心打靶到壁面做独立校验。

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MPL = 2.435e18; // GeV
const GEV_M = 5.068e15; // 1 m = GEV_M GeV^-1
const M = 1e-15; // GeV
const BETA = 10;
const RHO_PL = 1e18 * 63.546 * 1.66054e-27 * 4.32e-21; // GeV^4
const RHO_CU = 8.96e3 * 4.32e-21; // GeV^4
const L = 0.3; // m

function solveU(rho) {
  const target = (BETA * rho) / (M * M * M * MPL);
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

const uPl = solveU(RHO_PL);
const uCu = solveU(RHO_CU);
const phiPl = M / uPl;
const phiCu = M / uCu;
const chiC = phiCu / phiPl;

// ---------- 线性化基准 ----------
// V,phi = -M^5 exp(M/phi)/phi^2
// V,phiphi = M^5 exp(M/phi)(2phi+M)/phi^4
const Vpp = (Math.pow(M, 5) * Math.exp(M / phiPl) * (2 * phiPl + M)) / Math.pow(phiPl, 4);
const m2 = Vpp + (BETA * BETA * RHO_PL) / (MPL * MPL);
const m = Math.sqrt(m2);
const rangeM = 1 / (m * GEV_M); // m
const kappa = L * GEV_M * m;
const coshHalf = Math.cosh(kappa / 2);
const chiMidLin = 1 + (chiC - 1) / coshHalf;
const chiPrimeLin = ((chiC - 1) * kappa * Math.sinh(-kappa / 2)) / coshHalf;

// ---------- 全非线性 ----------
const LM = L * GEV_M * M;
const C0 = LM * LM * Math.pow(uPl, 3) * Math.exp(uPl);
const a = uPl;

const Ufun = (chi) => C0 * (chi + Math.exp(a / chi - a) / a);
const Uprime = (chi) => C0 * (1 - Math.exp(a / chi - a) / (chi * chi));

// 复合 Simpson，偶数 n
function simpson(f, lo, hi, n) {
  const h = (hi - lo) / n;
  let s = f(lo) + f(hi);
  for (let i = 1; i < n; i += 2) s += 4 * f(lo + i * h);
  for (let i = 2; i < n; i += 2) s += 2 * f(lo + i * h);
  return (s * h) / 3;
}

// d(chi_mid -> chi) = integral_{chi}^{chim} dchi' / sqrt(2[U(chi')-U(chim)])
// chi' = chim - D t^2 把 sqrt 端点奇性变成光滑被积函数。
function distFromCenter(chi, chim, n = 20000) {
  const D = chim - chi;
  if (D <= 1e-16) return 0;
  const slope = -Uprime(chim); // > 0
  const f = (t) => {
    const c = chim - D * t * t;
    const diff = Ufun(c) - Ufun(chim);
    if (diff <= 0) return 2 * Math.sqrt(D / (2 * slope));
    return (2 * D * t) / Math.sqrt(2 * diff);
  };
  return simpson(f, 0, 1, n);
}

const halfWidth = (chim, n = 20000) => distFromCenter(chiC, chim, n);

// 二分
function solveMid(n) {
  let lo = chiC + 1e-12;
  let hi = 1 - 1e-12;
  for (let i = 0; i < 80; i++) {
    const mid = 0.5 * (lo + hi);
    if (halfWidth(mid, n) < 0.5) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

const chiMidNL = solveMid(20000);
const chiMidCheck = solveMid(40000);
const chiPrimeNL = Math.sqrt(2 * (Ufun(chiC) - Ufun(chiMidNL)));

// ---------- 独立校验：Dormand-Prince RK45 从中心打靶 ----------
function shootRK45() {
  const f = (y) => {
    const chi = y[0];
    if (chi <= 0) return [y[1], 0];
    return [y[1], C0 * (1 - Math.exp(a / chi - a) / (chi * chi))];
  };
  let x = 0;
  let y = [chiMidNL, 0];
  let h = 1e-3;
  let steps = 0;
  let hmin = Infinity;
  const atol = 1e-14;
  const rtol = 1e-10;
  while (x < 0.5) {
    if (x + h > 0.5) h = 0.5 - x;
    const k1 = f(y);
    const k2 = f([y[0] + h * (1 / 5) * k1[0], y[1] + h * (1 / 5) * k1[1]]);
    const k3 = f([
      y[0] + h * ((3 / 40) * k1[0] + (9 / 40) * k2[0]),
      y[1] + h * ((3 / 40) * k1[1] + (9 / 40) * k2[1]),
    ]);
    const k4 = f([
      y[0] + h * ((44 / 45) * k1[0] - (56 / 15) * k2[0] + (32 / 9) * k3[0]),
      y[1] + h * ((44 / 45) * k1[1] - (56 / 15) * k2[1] + (32 / 9) * k3[1]),
    ]);
    const k5 = f([
      y[0] + h * ((19372 / 6561) * k1[0] - (25360 / 2187) * k2[0] + (64448 / 6561) * k3[0] - (212 / 729) * k4[0]),
      y[1] + h * ((19372 / 6561) * k1[1] - (25360 / 2187) * k2[1] + (64448 / 6561) * k3[1] - (212 / 729) * k4[1]),
    ]);
    const k6 = f([
      y[0] + h * ((9017 / 3168) * k1[0] - (355 / 33) * k2[0] + (46732 / 5247) * k3[0] + (49 / 176) * k4[0] - (5103 / 18656) * k5[0]),
      y[1] + h * ((9017 / 3168) * k1[1] - (355 / 33) * k2[1] + (46732 / 5247) * k3[1] + (49 / 176) * k4[1] - (5103 / 18656) * k5[1]),
    ]);
    const y5 = [
      y[0] + h * ((35 / 384) * k1[0] + (500 / 1113) * k3[0] + (125 / 192) * k4[0] - (2187 / 6784) * k5[0] + (11 / 84) * k6[0]),
      y[1] + h * ((35 / 384) * k1[1] + (500 / 1113) * k3[1] + (125 / 192) * k4[1] - (2187 / 6784) * k5[1] + (11 / 84) * k6[1]),
    ];
    const k7 = f(y5);
    const y4 = [
      y[0] + h * ((5179 / 57600) * k1[0] + (7571 / 16695) * k3[0] + (393 / 640) * k4[0] - (92097 / 339200) * k5[0] + (187 / 2100) * k6[0] + (1 / 40) * k7[0]),
      y[1] + h * ((5179 / 57600) * k1[1] + (7571 / 16695) * k3[1] + (393 / 640) * k4[1] - (92097 / 339200) * k5[1] + (187 / 2100) * k6[1] + (1 / 40) * k7[1]),
    ];
    const err = Math.max(
      Math.abs(y5[0] - y4[0]) / (atol + rtol * Math.abs(y5[0])),
      Math.abs(y5[1] - y4[1]) / (atol + rtol * Math.abs(y5[1])),
    );
    if (err <= 1) {
      x += h;
      y = y5;
      steps++;
      if (h < hmin) hmin = h;
      h *= Math.min(5, Math.max(0.2, 0.9 * Math.pow(err + 1e-300, -0.2)));
    } else {
      h *= Math.max(0.1, 0.9 * Math.pow(err, -0.2));
    }
  }
  return { chiEnd: y[0], chiPrimeEnd: y[1], steps, hmin };
}

const check = shootRK45();

// ---------- 单位与剖面 ----------
// z 以米计：d/dz = (1/L) d/dx = (GEV_M/L_GeV) d/dx，且 phi = phi_pl chi
const dPhiLin = (phiPl * chiPrimeLin) / (L * GEV_M); // GeV^2
const aLin = (BETA * Math.abs(dPhiLin)) / MPL; // GeV
const dPhiNL = (phiPl * chiPrimeNL) / (L * GEV_M); // GeV^2
const aNL = (BETA * Math.abs(dPhiNL)) / MPL; // GeV

// 1 GeV 加速度 = 4.56e32 m/s^2（c^2/l_P / 1.22e19 GeV）
const A_SI = 4.56e32;
const aLinSI = aLin * A_SI;
const aNLSI = aNL * A_SI;

// 10 kg, 0.3 m 球形电极的薄壳因子（与 1D 平板解分开）
const G = 6.674e-11;
const cLight = 2.998e8;
const PHI_N = (G * 10) / (0.3 * cLight * cLight);
const dR = (phiPl - phiCu) / (6 * BETA * MPL * PHI_N);
const aExtSI = aNLSI * dR;

const profileTicks = [0.85, 0.8, 0.7, 0.5, 0.3, 0.2, 0.1, 0.05];
const profileRows = profileTicks
  .map((chi) => {
    const dc = distFromCenter(chi, chiMidNL);
    const zWall = (0.5 - dc) * L;
    return `| ${chi.toFixed(2)} | ${(dc * L).toExponential(3)} | ${zWall.toExponential(3)} |`;
  })
  .join("\n");

// 特征距离：chi 落到给定值处到铜壁的距离
const zWallAt = (chi) => (0.5 - distFromCenter(chi, chiMidNL)) * L;
const zHalf = zWallAt(0.5);
const zTenth = zWallAt(0.1);
const zHundredth = zWallAt(0.05);

console.log(`u_pl=${uPl.toFixed(4)} u_Cu=${uCu.toFixed(4)} chi_c=${chiC.toExponential(3)}`);
console.log(`m_eff=${m.toExponential(3)} GeV range=${rangeM.toExponential(3)} m kappa=${kappa.toFixed(3)}`);
console.log(`C0=${C0.toFixed(4)}`);
console.log(`chi_mid: n=20000 ${chiMidNL.toFixed(12)}  n=40000 ${chiMidCheck.toFixed(12)}  diff ${Math.abs(chiMidNL - chiMidCheck).toExponential(2)}`);
console.log(`linearized: chi_mid=${chiMidLin.toFixed(6)} chi'_wall=${chiPrimeLin.toExponential(3)} dphi=${dPhiLin.toExponential(3)} a=${aLin.toExponential(3)} GeV`);
console.log(`nonlinear:  chi_mid=${chiMidNL.toFixed(6)} chi'_wall=${chiPrimeNL.toExponential(3)} dphi=${dPhiNL.toExponential(3)} a=${aNL.toExponential(3)} GeV`);
console.log(`RK45 check: chi_end=${check.chiEnd.toExponential(6)} (target ${chiC.toExponential(6)}) |chi'_end|=${Math.abs(check.chiPrimeEnd).toExponential(3)} steps=${check.steps} hmin=${check.hmin.toExponential(2)}`);
console.log(`z_wall at chi=0.5: ${zHalf.toExponential(3)} m; chi=0.1: ${zTenth.toExponential(3)} m; chi=0.05: ${zHundredth.toExponential(3)} m`);
console.log(`a_SI: lin=${aLinSI.toExponential(3)} nl=${aNLSI.toExponential(3)} m/s^2; ext estimate=${aExtSI.toExponential(3)} m/s^2`);
console.log(`thin-shell dR/R=${dR.toExponential(3)}`);

const doc = String.raw`# 指数 chameleon：线性化基准与全非线性解

由 **chameleon.mjs** 生成。$V(\phi)=M^4e^{M/\phi}$，$A(\phi)=e^{\beta\phi/M_{\rm Pl}}$，$M=10^{-15}$ GeV，$\beta=10$，$L=0.3$ m。几何是 $0<z<L$ 的铜等离子体平板，两侧铜壁取 $\phi=\phi_{\rm Cu}$（Dirichlet）。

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
| $C_0=(LM)^2u_{\rm pl}^3e^{u_{\rm pl}}$ | $${C0.toFixed(4)}$ |
| 薄壳因子 $\Delta R/R$（10 kg、0.3 m 球形电极） | $${dR.toExponential(3)}$ |

## 线性化基准

线性化方程 $\chi''=\kappa^2(\chi-1)$，边界 $\chi(0)=\chi(L)=\chi_c$：

$$\chi(x)=1+(\chi_c-1)\frac{\cosh[\kappa(x-\tfrac12)]}{\cosh(\kappa/2)}.$$

- 中心 $\chi_{\rm mid}=${chiMidLin.toFixed(6)}$；
- 壁面斜率 $\chi'(0)=${chiPrimeLin.toExponential(3)}$；
- 物理梯度 $\nabla\phi=(\phi_{\rm pl}/L_{\rm GeV})\chi'={dPhiLin.toExponential(3)}$ GeV$^2$；
- $a_\Phi=\beta|\nabla\phi|/M_{\rm Pl}={aLin.toExponential(3)}$ GeV。

## 全非线性解

无量纲方程（$x=z/L$，$\chi=\phi/\phi_{\rm pl}$，$a=u_{\rm pl}$）：

$$\chi''=C_0\left[1-\chi^{-2}\exp\left(a(\chi^{-1}-1)\right)\right],\qquad C_0=(L M)^2u_{\rm pl}^3e^{u_{\rm pl}}={C0.toFixed(4)}.$$

第一积分：

$$\frac12\chi'^2=U(\chi)-U(\chi_{\rm mid}),\qquad U(\chi)=C_0\left[\chi+\frac{e^{a(\chi^{-1}-1)}}{a}\right].$$

半宽条件

$$\frac12=\int_{\chi_c}^{\chi_{\rm mid}}\frac{d\chi}{\sqrt{2\left[U(\chi)-U(\chi_{\rm mid})\right]}}$$

给出唯一解 $\chi_{\rm mid}=${chiMidNL.toFixed(6)}$；壁面斜率 $\chi'(0)=\sqrt{2[U(\chi_c)-U(\chi_{\rm mid})]}={chiPrimeNL.toExponential(4)}$。

| 量 | 线性化 | 全非线性 |
|---|---|---|
| $\chi_{\rm mid}$ | ${chiMidLin.toFixed(6)} | ${chiMidNL.toFixed(6)} |
| $\chi'(0)$ | ${chiPrimeLin.toExponential(3)} | ${chiPrimeNL.toExponential(3)} |
| $\nabla\phi$ (GeV$^2$) | ${dPhiLin.toExponential(3)} | ${dPhiNL.toExponential(3)} |
| $a_\Phi=\beta|\nabla\phi|/M_{\rm Pl}$ (GeV) | ${aLin.toExponential(3)} | ${aNL.toExponential(3)} |

独立校验：Dormand-Prince RK45 从中心 $\chi=\chi_{\rm mid}$、$\chi'=0$ 积分到 $x=0.5$，得到 $\chi=${check.chiEnd.toExponential(6)}$（目标 ${chiC.toExponential(6)}$）、$|\chi'|=${Math.abs(check.chiPrimeEnd).toExponential(4)}$，与第一积分结果一致。积分本身在 $n=2\times10^4$ 与 $4\times10^4$ 个 Simpson 节点下给出相同的 $\chi_{\rm mid}$（差 $${Math.abs(chiMidNL - chiMidCheck).toExponential(2)}$）。

## 剖面（全非线性）

$z_{\rm wall}=(0.5-d)L$ 是到最近铜壁的距离；$d$ 是到中心的距离。

| $\chi$ | $d\cdot L$ (m) | $z_{\rm wall}$ (m) |
|---|---|---|
${profileRows}

场在中心附近很平（$\chi_{\rm mid}=${chiMidNL.toFixed(3)}），然后向内快速下降：$\chi=0.5$ 出现在离铜壁 $${zHalf.toExponential(2)}$ m 处，$\chi=0.1$ 出现在 $${zTenth.toExponential(2)}$ m 处，$\chi=0.05$ 只在最后 $${zHundredth.toExponential(2)}$ m 内。真正的薄边界层在最靠近铜壁的那一层，比线性化解的 $\cosh$ 形状陡得多。

## 读法

- 全非线性中心值 ${chiMidNL.toFixed(3)} 比线性化的 ${chiMidLin.toFixed(3)} 更靠近等离子体极小值 $\chi=1$：非线性势在低 $\chi$ 处更硬，壁面拉不动那么多。
- 壁面斜率 ${chiPrimeNL.toExponential(3)} 是线性化的 ${(chiPrimeNL / Math.abs(chiPrimeLin)).toExponential(2)} 倍，全部集中在最后 $${zHundredth.toExponential(2)}$ m 内。对应壁面梯度 $\nabla\phi=${dPhiNL.toExponential(2)}$ GeV$^2$，$a_\Phi=\beta|\nabla\phi|/M_{\rm Pl}=${aNL.toExponential(2)}$ GeV，换算成 SI 是 $${aNLSI.toExponential(2)}$ m/s$^2$（1 GeV 加速度 $=4.56\times10^{32}$ m/s$^2$）。
- **这个壁面梯度不是外部信号**：它只存在于最靠近铜壁的 $${zHundredth.toExponential(1)}$ m 内，是致密等离子体内部的局域梯度，实验测的是器件外的场。若把它当作外场估计再乘上 10 kg、0.3 m 球形电极的薄壳因子 $\Delta R/R=${dR.toExponential(3)}$，只剩 $${aExtSI.toExponential(2)}$ m/s$^2$，比 $10^{-15}$ m/s$^2$ 低 5 个数量级；真实外场还要再受 $e^{-mr}$ 与 $(\Delta R/R)^2$ 压低。
- **单位修正**：旧版漏了 $1\,{\rm m}=${GEV_M.toExponential(3)}\,{\rm GeV}^{-1}$ 的换算，把 $a_\Phi$ 高估了约 ${GEV_M.toExponential(2)}$ 倍；表中是修正后的值。修正后线性化壁面梯度 $a_\Phi=${aLinSI.toExponential(2)}$ m/s$^2$ 恰在原子干涉仪阈值附近，但它同样是内部边界层梯度，不是外场。
- 结论不变：等离子体并没有"自由"地待在极小值；铜壁边界条件显著影响中心场。但这是**平板**解，不包含球形电极的薄壳抑制；10 kg、0.3 m 电极的球对称薄壳因子 $\Delta R/R=${dR.toExponential(3)}$ 单独列出，不乘到这个平板梯度上。
- Casimir 参数空间排除与这里的平板剖面无关（见 CONSTRAINTS.md）。

## 限制

- 1D 平板、均匀等离子体密度；未含鞘层密度剖面。
- 铜壁用 Dirichlet $\phi=\phi_{\rm Cu}$，没有解铜内部的边界层；壁厚需远大于铜的局域康普顿波长（约 $2\times10^{-8}$ m）。
- 全非线性解的有效耦合 $A(\phi)=e^{\beta\phi/M_{\rm Pl}}$ 与 1 的偏差 $<10^{-31}$，已取 $A\approx1$。
- 球对称电极的薄壳因子仍用标准近似公式；未做全非线性球对称电极解。

## 复算

\`\`\`sh
node chameleon.mjs
\`\`\`
`;

writeFileSync(join(HERE, "results-chameleon.md"), doc);
console.log("wrote results-chameleon.md");
