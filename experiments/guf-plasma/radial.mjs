import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const R = 6;
const N = 601;
const H = R / (N - 1);
const A = 1;
const B = 3;
const C = 4;
const IA = Math.round(A / H);
const IB = Math.round(B / H);
const IC = Math.round(C / H);

const ME = 1;
const MI = 1836;
const BETA = 1e-4;
const KAPPA = 1e-4;
const M0 = 0.1;
const RHO_W = 10;
const TE = 1;
const TI = 1;
const NE = 1;
const NI = 1;
const VB = 0.5;
const OMEGA = 0.2;
const MAXIT = 3000;
const TOL = 1e-9;

const zeros = () => new Float64Array(N);

function i0(x) {
  let sum = 1;
  let term = 1;
  const y = (x * x) / 4;
  for (let k = 1; k < 40; k++) {
    term *= y / (k * k);
    sum += term;
    if (term < 1e-16 * sum) break;
  }
  return sum;
}

function solve(a, b, c, r) {
  const n = b.length;
  const cp = new Float64Array(n);
  const dp = new Float64Array(n);
  const x = new Float64Array(n);
  cp[0] = c[0] / b[0];
  dp[0] = r[0] / b[0];
  for (let i = 1; i < n; i++) {
    const den = b[i] - a[i] * cp[i - 1];
    cp[i] = c[i] / den;
    dp[i] = (r[i] - a[i] * dp[i - 1]) / den;
  }
  x[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) x[i] = dp[i] - cp[i] * x[i + 1];
  return x;
}

function benchmark() {
  const m = 0.5;
  const S = 1;
  const a = zeros();
  const b = zeros();
  const c = zeros();
  const r = zeros();
  const rHalf = (i) => (i + 0.5) * H;
  a[0] = 0;
  b[0] = -4 / (H * H) - m * m;
  c[0] = 4 / (H * H);
  r[0] = S;
  for (let i = 1; i < N - 1; i++) {
    const rm = (i - 0.5) * H;
    const rp = (i + 0.5) * H;
    a[i] = rm / (H * H * (i * H));
    b[i] = -(rp + rm) / (H * H * (i * H)) - m * m;
    c[i] = rp / (H * H * (i * H));
    r[i] = S;
  }
  a[N - 1] = 0;
  b[N - 1] = 1;
  c[N - 1] = 0;
  r[N - 1] = 0;
  const u = solve(a, b, c, r);
  let err = 0;
  for (let i = 0; i < N; i++) {
    const exact = (S / (m * m)) * (i0(m * i * H) / i0(m * R) - 1);
    err = Math.max(err, Math.abs(u[i] - exact));
  }
  console.log(`benchmark: max|FD - Bessel| = ${err.toExponential(2)}`);
  return err;
}

function coupling(phi) {
  const A_ = Math.exp(BETA * phi);
  const BF = Math.exp(KAPPA * phi);
  return { A: A_, alpha: BETA, Vp: M0 * M0 * phi, BF, BFp: KAPPA * BF };
}

function run() {
  const r = Array.from({ length: N }, (_, i) => i * H);
  let phi = zeros();
  let Phi = zeros();
  for (let i = IA; i <= IB; i++) phi[i] = (VB * (r[i] - A)) / (B - A);

  let iterations = 0;
  let residual = 0;

  for (let it = 0; it < MAXIT; it++) {
    const mE = zeros();
    const mI = zeros();
    const nE = zeros();
    const nI = zeros();
    const rhoQ = zeros();

    const shapeE = zeros();
    const shapeI = zeros();
    for (let i = IA; i <= IB; i++) {
      const c = coupling(Phi[i]);
      const me = ME * c.A;
      const mi = MI * c.A;
      mE[i] = me;
      mI[i] = mi;
      shapeE[i] = Math.pow(me / ME, 1.5) * Math.exp(-(me - ME) / TE + phi[i] / TE);
      shapeI[i] = Math.pow(mi / MI, 1.5) * Math.exp(-(mi - MI) / TI - phi[i] / TI);
    }
    const intE = 2 * Math.PI * shapeE.reduce((s, v, i) => s + (i > 0 ? 0.5 * (v + shapeE[i - 1]) * H * r[i] : 0), 0);
    const intI = 2 * Math.PI * shapeI.reduce((s, v, i) => s + (i > 0 ? 0.5 * (v + shapeI[i - 1]) * H * r[i] : 0), 0);
    for (let i = IA; i <= IB; i++) {
      nE[i] = (NE / Math.max(1e-300, intE)) * shapeE[i];
      nI[i] = (NI / Math.max(1e-300, intI)) * shapeI[i];
      rhoQ[i] = nI[i] - nE[i];
    }

    const aP = zeros();
    const bP = zeros();
    const cP = zeros();
    const rP = zeros();
    for (let i = 0; i < N; i++) {
      if (i === IA) {
        aP[i] = 0;
        bP[i] = 1;
        cP[i] = 0;
        rP[i] = 0;
      } else if (i === IB) {
        aP[i] = 0;
        bP[i] = 1;
        cP[i] = 0;
        rP[i] = VB;
      } else if (i > IA && i < IB) {
        const Bm = 0.5 * (coupling(Phi[i]).BF + coupling(Phi[i - 1]).BF);
        const Bp = 0.5 * (coupling(Phi[i]).BF + coupling(Phi[i + 1]).BF);
        const rm = (i - 0.5) * H;
        const rp = (i + 0.5) * H;
        aP[i] = (rm * Bm) / (H * H * r[i]);
        cP[i] = (rp * Bp) / (H * H * r[i]);
        bP[i] = -(aP[i] + cP[i]);
        rP[i] = -r[i] * rhoQ[i];
      } else {
        aP[i] = 0;
        bP[i] = 1;
        cP[i] = 0;
        rP[i] = i < IA ? 0 : VB;
      }
    }
    const phiNew = solve(aP, bP, cP, rP);

    const aS = zeros();
    const bS = zeros();
    const cS = zeros();
    const rS = zeros();
    for (let i = 0; i < N; i++) {
      const rm = (i - 0.5) * H;
      const rp = (i + 0.5) * H;
      if (i === 0) {
        aS[0] = 0;
        bS[0] = -4 / (H * H);
        cS[0] = 4 / (H * H);
      } else if (i === N - 1) {
        aS[i] = 0;
        bS[i] = 1;
        cS[i] = 0;
      } else {
        aS[i] = rm / (H * H * r[i]);
        bS[i] = -(rp + rm) / (H * H * r[i]);
        cS[i] = rp / (H * H * r[i]);
      }
      const c = coupling(Phi[i]);
      let source = c.Vp;
      if (i > IA && i < IB) {
        const dphi = (phiNew[i + 1] - phiNew[i - 1]) / (2 * H);
        source -= 0.5 * KAPPA * c.BF * dphi * dphi;
        source += c.alpha * nE[i] * (mE[i] - 1.5 * TE);
        source += c.alpha * nI[i] * (mI[i] - 1.5 * TI);
      } else if (i < IA || (i > IB && i < IC)) {
        source += c.alpha * RHO_W;
      }
      rS[i] = source;
    }
    const PhiNew = solve(aS, bS, cS, rS);

    let dPhi = 0;
    let dphi = 0;
    for (let i = 0; i < N; i++) {
      dPhi = Math.max(dPhi, Math.abs(PhiNew[i] - Phi[i]));
      dphi = Math.max(dphi, Math.abs(phiNew[i] - phi[i]));
      Phi[i] += OMEGA * (PhiNew[i] - Phi[i]);
      phi[i] += OMEGA * (phiNew[i] - phi[i]);
    }
    iterations = it + 1;
    residual = Math.max(dPhi, dphi);
    if (residual < TOL) break;
  }

  let maxPhi = 0;
  let maxGrad = 0;
  let maxA = 0;
  for (let i = 1; i < N - 1; i++) {
    maxPhi = Math.max(maxPhi, Math.abs(Phi[i]));
    const grad = Math.abs((Phi[i + 1] - Phi[i - 1]) / (2 * H));
    maxGrad = Math.max(maxGrad, grad);
    maxA = Math.max(maxA, Math.abs(BETA * grad));
  }
  console.log(`coaxial: it=${iterations} res=${residual.toExponential(1)} max|Phi|=${maxPhi.toExponential(2)} max|dPhi/dr|=${maxGrad.toExponential(2)} max|aPhi|=${maxA.toExponential(2)}`);
  return { iterations, residual, maxPhi, maxGrad, maxA, phi: Array.from(phi), Phi: Array.from(Phi) };
}

const err = benchmark();
const out = run();
const doc = `# GUF v1.0 · 同轴径向模型

由 \`radial.mjs\` 生成。四区：中心铜电极（$0<r<1$）、等离子体（$1<r<3$）、外部铜壁（$3<r<4$）、真空（$4<r<6$）。

## 解析基准

常源、常质量的径向方程

$$\\frac1r\\frac{d}{dr}\\left(r\\frac{d\\Phi}{dr}\\right)-m^2\\Phi=S$$

的解析解为 $\\Phi=(S/m^2)(I_0(mr)/I_0(mR)-1)$。有限差分解与 Bessel 解的最大偏差：

**${err.toExponential(2)}**

## 联立结果

| 量 | 值 |
|---|---|
| 迭代 | ${out.iterations} |
| 残差 | ${out.residual.toExponential(1)} |
| max\\|Φ\\| | ${out.maxPhi.toExponential(2)} |
| max\\|dΦ/dr\\| | ${out.maxGrad.toExponential(2)} |
| max\\|a_Φ\\| | ${out.maxA.toExponential(2)} |

## 模型说明

- 标量场在四个区域连续求解：铜区用 $\\alpha\\rho_w$，等离子体用 $\\sum\\alpha n_s(m_s-\\tfrac32T_s)$，真空为 0。
- 电势只在等离子体区解，内外电极是 Dirichlet 边界（$0$ 与 $${VB}$）。
- 密度固定粒子数：$\\int n_s\\,2\\pi r\\,dr=N_s$。
- 未包含：离子流体/Bohm 条件、碰撞、鞘层动力学、轴向磁场。

## 限制

- 一维轴对称、等温；端部效应忽略。
- 电解质的导体内部电势设为常数（未解内部 Poisson）。
- 参数（$\\alpha=10^{-4}$、$\\rho_w=10$）是演示值，不是实验约束。
`;
writeFileSync(join(HERE, "results-v10.md"), doc);
console.log("wrote results-v10.md");
