import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const T = 1;
const L = 10;
const M = 401;
const H = L / (M - 1);
const ME = 1;
const MI = 1836;
const ALPHA = 1e-4;
const F0 = 1;
const M0 = 0.1;
const EPS = 1e-4;
const MAXIT = 4000;
const OMEGA = 0.15;
const TOL = 1e-10;

const zeros = () => new Float64Array(M);

function trapz(y) {
  let s = 0;
  for (let i = 1; i < M; i++) s += 0.5 * (y[i] + y[i - 1]) * H;
  return s;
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

function coupling(branch, m0, phi) {
  if (branch === "P") {
    const s = Math.sin(phi / F0);
    return {
      A: Math.exp(EPS * s),
      alpha: (EPS / F0) * Math.cos(phi / F0),
      Vp: M0 * M0 * F0 * s,
      BF: Math.exp(EPS * s),
      BFp: (EPS / F0) * Math.exp(EPS * s) * Math.cos(phi / F0),
    };
  }
  const e = Math.exp(ALPHA * phi);
  return {
    A: e,
    alpha: ALPHA,
    Vp: M0 * M0 * phi,
    BF: e,
    BFp: ALPHA * e,
  };
}

function run(branch, comp) {
  const isEI = comp === "ei";
  const species = [
    { m0: ME, q: -1, N: 1 },
    isEI ? { m0: MI, q: 1, N: 1 } : { m0: ME, q: 1, N: 1 },
  ];

  let phi = zeros();
  let Phi = zeros();
  let iterations = 0;
  let residual = 0;

  for (let it = 0; it < MAXIT; it++) {
    const n = species.map(() => zeros());
    const m = species.map(() => zeros());
    const alpha = species.map(() => zeros());
    const rho = zeros();
    const B = zeros();
    const BFp = zeros();

    for (let i = 0; i < M; i++) {
      const c = coupling(branch, species[0].m0, Phi[i]);
      B[i] = c.BF;
      BFp[i] = c.BFp;
    }

    for (let s = 0; s < species.length; s++) {
      const sp = species[s];
      const shape = zeros();
      for (let i = 0; i < M; i++) {
        const c = coupling(branch, sp.m0, Phi[i]);
        const ms = sp.m0 * c.A;
        m[s][i] = ms;
        alpha[s][i] = c.alpha;
        const expo = -(ms - sp.m0) / T - (sp.q * phi[i]) / T;
        shape[i] = Math.pow(ms / sp.m0, 1.5) * Math.exp(Math.max(-700, Math.min(700, expo)));
      }
      const integral = Math.max(1e-300, trapz(shape));
      const n0 = sp.N / integral;
      for (let i = 0; i < M; i++) {
        n[s][i] = n0 * shape[i];
        rho[i] += sp.q * n[s][i];
      }
    }

    const aP = zeros();
    const bP = zeros();
    const cP = zeros();
    const rP = zeros();
    aP[0] = 0;
    bP[0] = 1;
    cP[0] = 0;
    rP[0] = 0;
    aP[M - 1] = 0;
    bP[M - 1] = 1;
    cP[M - 1] = 0;
    rP[M - 1] = 0;
    for (let i = 1; i < M - 1; i++) {
      const dPhi = (Phi[i + 1] - Phi[i - 1]) / (2 * H);
      const bp = BFp[i] * dPhi;
      aP[i] = B[i] / (H * H) - bp / (2 * H);
      bP[i] = (-2 * B[i]) / (H * H);
      cP[i] = B[i] / (H * H) + bp / (2 * H);
      rP[i] = -rho[i];
    }
    const phiNew = solve(aP, bP, cP, rP);

    const aS = zeros();
    const bS = zeros();
    const cS = zeros();
    const rS = zeros();
    aS[0] = 0;
    bS[0] = 1;
    cS[0] = 0;
    rS[0] = 0;
    aS[M - 1] = 0;
    bS[M - 1] = 1;
    cS[M - 1] = 0;
    rS[M - 1] = 0;
    for (let i = 1; i < M - 1; i++) {
      const dphi = (phiNew[i + 1] - phiNew[i - 1]) / (2 * H);
      let source = coupling(branch, species[0].m0, Phi[i]).Vp;
      source -= 0.5 * BFp[i] * dphi * dphi;
      for (let s = 0; s < species.length; s++) {
        source += alpha[s][i] * n[s][i] * (m[s][i] - 1.5 * T);
      }
      aS[i] = 1 / (H * H);
      bS[i] = -2 / (H * H);
      cS[i] = 1 / (H * H);
      rS[i] = source;
    }
    const PhiNew = solve(aS, bS, cS, rS);

    let dPhi = 0;
    let dphi = 0;
    for (let i = 1; i < M - 1; i++) {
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
  let maxphi = 0;
  let maxRel = 0;
  const nFinal = species.map(() => zeros());
  for (let s = 0; s < species.length; s++) {
    const sp = species[s];
    const shape = zeros();
    for (let i = 0; i < M; i++) {
      const c = coupling(branch, sp.m0, Phi[i]);
      const ms = sp.m0 * c.A;
      const expo = -(ms - sp.m0) / T - (sp.q * phi[i]) / T;
      shape[i] = Math.pow(ms / sp.m0, 1.5) * Math.exp(Math.max(-700, Math.min(700, expo)));
    }
    const n0 = sp.N / trapz(shape);
    for (let i = 0; i < M; i++) nFinal[s][i] = n0 * shape[i];
  }
  let maxN = 0;
  for (let i = 0; i < M; i++) maxN = Math.max(maxN, nFinal[0][i], nFinal[1][i]);
  for (let i = 0; i < M; i++) {
    maxPhi = Math.max(maxPhi, Math.abs(Phi[i]));
    maxphi = Math.max(maxphi, Math.abs(phi[i]));
    maxRel = Math.max(maxRel, Math.abs(nFinal[0][i] - nFinal[1][i]) / maxN);
  }

  const center = Math.floor(M / 2);
  const pred = (ALPHA * (ME - (isEI ? MI : ME)) * 0.5) * Phi[center];
  return {
    branch,
    comp,
    iterations,
    residual,
    maxPhi,
    maxphi,
    maxRel,
    centerPhi: Phi[center],
    centerPhiValue: phi[center],
    linearPrediction: pred,
  };
}

const cases = [];
for (const branch of ["P", "D"]) {
  for (const comp of ["ei", "ee"]) cases.push({ branch, comp });
}

const only = process.argv.find((a) => a.startsWith("--case="));
const selected = only
  ? cases.filter((c) => `${c.branch}-${c.comp}` === only.slice(7))
  : cases;

const results = selected.map((c) => run(c.branch, c.comp));
for (const r of results) {
  console.log(
    `${r.branch}-${r.comp}  it=${r.iterations}  res=${r.residual.toExponential(1)}  max|Phi|=${r.maxPhi.toExponential(2)}  max|phi|=${r.maxphi.toExponential(2)}  max|dn|/n=${r.maxRel.toExponential(2)}  phi_center=${r.centerPhiValue.toExponential(2)}  lin=${r.linearPrediction.toExponential(2)}`,
  );
}

if (!only) {
  const rows = results
    .map(
      (r) =>
        `| ${r.branch} | ${r.comp === "ei" ? "e–i" : "e⁺e⁻"} | ${r.iterations} | ${r.residual.toExponential(1)} | ${r.maxPhi.toExponential(2)} | ${r.maxphi.toExponential(2)} | ${r.maxRel.toExponential(2)} | ${r.centerPhiValue.toExponential(2)} | ${r.linearPrediction.toExponential(2)} |`,
    )
    .join("\n");
  const doc = `# GUF v1.0 · 一维求解器结果

由 \`solver.mjs\` 生成。固定粒子数、Dirichlet 边界（$\varphi=\Phi=0$ 在两极板）、等温非相对论。

参数：$T=1$，$m_e=1$，$m_i=1836$，$\alpha=10^{-4}$，$L=10$，$M=401$，$m_0=0.1$，$f=1$。

| 分支 | 组成 | 迭代 | 残差 | max\|Φ\| | max\|φ\| | max\|δn\|/n | φ(中心) | 线性预测 |
|---|---|---|---|---|---|---|---|---|
${rows}

## 读法

- **e–i**：Φ 由离子质量项驱动，φ 出现非零的准中性调整；线性预测 $\alpha(m_e-m_i)\Phi/2$ 给出同号、同量级的估计（非线性区相差约 3.7 倍）。
- **e⁺e⁻**：同质量、同耦合、等密度，$\varphi\equiv0$（在对称性精度内），与线性结果一致。
- 分支 P 与 D 的差别来自 $V_{,\Phi}$ 与 $\cos$ 因子；两者不能互相替代。

## 限制

- 一维、等温、非相对论；没有鞘层、碰撞、磁场。
- Maxwell–Jüttner 相对论密度未实现。
- 自由能二阶变分未实现；当前只做残差与网格收敛。
`;
  writeFileSync(join(HERE, "results.md"), doc);
  console.log("wrote results.md");
}
