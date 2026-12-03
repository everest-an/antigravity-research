import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const L = 10;
const M = 401;
const H = L / (M - 1);
const ME = 1;
const MI = 1836;
const BETA = 1e-4;
const KAPPA = 1e-4;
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

function coupling(branch, phi, beta, kappa) {
  if (branch === "P") {
    const s = Math.sin(phi / F0);
    const c = Math.cos(phi / F0);
    return {
      A: Math.exp(beta * s),
      alpha: (beta / F0) * c,
      Vp: M0 * M0 * F0 * s,
      BF: Math.exp(kappa * s),
      BFp: (kappa / F0) * Math.exp(kappa * s) * c,
    };
  }
  const a = Math.exp(beta * phi);
  const b = Math.exp(kappa * phi);
  return {
    A: a,
    alpha: beta,
    Vp: M0 * M0 * phi,
    BF: b,
    BFp: kappa * b,
  };
}

function run({ branch, comp, beta, kappa, Te, Ti, Ne = 1, Ni = 1, Vb = 0 }) {
  const isEI = comp === "ei";
  const species = [
    { m0: ME, q: -1, N: Ne, T: Te },
    isEI ? { m0: MI, q: 1, N: Ni, T: Ti } : { m0: ME, q: 1, N: Ni, T: Ti },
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
      const c = coupling(branch, Phi[i], beta, kappa);
      B[i] = c.BF;
      BFp[i] = c.BFp;
    }

    for (let s = 0; s < species.length; s++) {
      const sp = species[s];
      const shape = zeros();
      for (let i = 0; i < M; i++) {
        const c = coupling(branch, Phi[i], beta, kappa);
        const ms = sp.m0 * c.A;
        m[s][i] = ms;
        alpha[s][i] = c.alpha;
        const expo = -(ms - sp.m0) / sp.T - (sp.q * phi[i]) / sp.T;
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
    rP[M - 1] = Vb;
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
      let source = coupling(branch, Phi[i], beta, kappa).Vp;
      source -= 0.5 * BFp[i] * dphi * dphi;
      for (let s = 0; s < species.length; s++) {
        source += alpha[s][i] * n[s][i] * (m[s][i] - 1.5 * species[s].T);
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

  const nFinal = species.map(() => zeros());
  for (let s = 0; s < species.length; s++) {
    const sp = species[s];
    const shape = zeros();
    for (let i = 0; i < M; i++) {
      const c = coupling(branch, Phi[i], beta, kappa);
      const ms = sp.m0 * c.A;
      const expo = -(ms - sp.m0) / sp.T - (sp.q * phi[i]) / sp.T;
      shape[i] = Math.pow(ms / sp.m0, 1.5) * Math.exp(Math.max(-700, Math.min(700, expo)));
    }
    const n0 = sp.N / trapz(shape);
    for (let i = 0; i < M; i++) nFinal[s][i] = n0 * shape[i];
  }

  let maxPhi = 0;
  let maxphi = 0;
  let maxRel = 0;
  let maxA = 0;
  let maxN = 0;
  for (let i = 0; i < M; i++) maxN = Math.max(maxN, nFinal[0][i], nFinal[1][i]);
  for (let i = 0; i < M; i++) {
    maxPhi = Math.max(maxPhi, Math.abs(Phi[i]));
    maxphi = Math.max(maxphi, Math.abs(phi[i]));
    maxRel = Math.max(maxRel, Math.abs(nFinal[0][i] - nFinal[1][i]) / maxN);
    if (i > 0 && i < M - 1) {
      const alpha = coupling(branch, Phi[i], beta, kappa).alpha;
      const grad = (Phi[i + 1] - Phi[i - 1]) / (2 * H);
      maxA = Math.max(maxA, Math.abs(alpha * grad));
    }
  }

  return {
    branch,
    comp,
    beta,
    kappa,
    Te,
    Ti,
    Ne,
    Ni,
    iterations,
    residual,
    maxPhi,
    maxphi,
    maxRel,
    maxA,
    Phi: Array.from(Phi),
    phi: Array.from(phi),
  };
}

function maxDiff(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) d = Math.max(d, Math.abs(a[i] - b[i]));
  return d;
}

const cases = [];
for (const branch of ["P", "D"]) {
  for (const comp of ["ei", "ee"]) cases.push({ branch, comp, beta: BETA, kappa: KAPPA, Te: 1, Ti: 1 });
}

const only = process.argv.find((a) => a.startsWith("--case="));

if (process.argv.includes("--suite")) {
  const base = run({ branch: "D", comp: "ei", beta: 0, kappa: 0, Te: 1, Ti: 1, Vb: 0.5 });
  const suite = [
    { name: "baseline", beta: 0, kappa: 0, Te: 1, Ti: 1, Ne: 1, Ni: 1 },
    { name: "A (κ only)", beta: 0, kappa: KAPPA, Te: 1, Ti: 1, Ne: 1, Ni: 1 },
    { name: "B (β only)", beta: BETA, kappa: 0, Te: 1, Ti: 1, Ne: 1, Ni: 1 },
    { name: "C (β+κ)", beta: BETA, kappa: KAPPA, Te: 1, Ti: 1, Ne: 1, Ni: 1 },
    { name: "D1 (Te=2)", beta: BETA, kappa: KAPPA, Te: 2, Ti: 1, Ne: 1, Ni: 1 },
    { name: "D2 (Ti=2)", beta: BETA, kappa: KAPPA, Te: 1, Ti: 2, Ne: 1, Ni: 1 },
    { name: "D3 (Ne=0.8)", beta: BETA, kappa: KAPPA, Te: 1, Ti: 1, Ne: 0.8, Ni: 1 },
  ];
  const rows = [];
  for (const c of suite) {
    const r = run({ branch: "D", comp: "ei", ...c, Vb: 0.5 });
    const dPhi = maxDiff(r.Phi, base.Phi);
    const dphi = maxDiff(r.phi, base.phi);
    rows.push({ ...r, name: c.name, dPhi, dphi });
    console.log(
      `${c.name.padEnd(12)} max|Phi|=${r.maxPhi.toExponential(2)}  max|phi|=${r.maxphi.toExponential(2)}  dPhi=${dPhi.toExponential(2)}  dphi=${dphi.toExponential(2)}  max|aPhi|=${r.maxA.toExponential(2)}  max|dn|/n=${r.maxRel.toExponential(2)}  it=${r.iterations}`,
    );
  }
  const table = rows
    .map(
      (r) =>
        `| ${r.name} | ${r.beta} | ${r.kappa} | ${r.Te} | ${r.Ti} | ${r.maxPhi.toExponential(2)} | ${r.maxphi.toExponential(2)} | ${r.dPhi.toExponential(2)} | ${r.dphi.toExponential(2)} | ${r.maxA.toExponential(2)} | ${r.maxRel.toExponential(2)} |`,
    )
    .join("\n");
  const doc = `# GUF v0.8 · 四组数值对照

分支 D（指数耦合），e–i 等离子体，固定粒子数，Dirichlet 边界。基线 $\beta=\kappa=0$。

| 工况 | β | κ | T_e | T_i | max\|Φ\| | max\|φ\| | ΔΦ | Δφ | max\|a_Φ\| | max\|δn\|/n |
|---|---|---|---|---|---|---|---|---|---|---|
${table}

## 读法

- **A（只开 κ）**：物质耦合为零，标量场只由电磁项 $-\tfrac12B_{F,\Phi}E^2$ 驱动。
- **B（只开 β）**：标量场只由物质迹驱动；e–i 的离子质量主导。
- **C（两者都开）**：检验增强/抵消。
- **D1–D3**：改变 $T_e,T_i,n_e$，看响应是否随等离子体状态变化。
- $\Delta\Phi$ 是相对基线的逐点最大差；$a_\Phi=\alpha|\nabla\Phi|$ 是候选第五种力。

## 注意

- 这是**平衡态**计算，不含碰撞、电离、复合、粒子注入。
- e⁺e⁻ 的电荷对称不等于标量源为零：物质迹仍非零。用 \`node solver.mjs --case=D-ee\` 可直接看到 Φ 非零而 φ=0。
- 电磁场由电荷/电流自洽给出，不是任意指定的曲线。
`;
  writeFileSync(join(HERE, "results-v08.md"), doc);
  console.log("wrote results-v08.md");
} else {
  const selected = only ? cases.filter((c) => `${c.branch}-${c.comp}` === only.slice(7)) : cases;
  const results = selected.map((c) => run(c));
  for (const r of results) {
    console.log(
      `${r.branch}-${r.comp}  it=${r.iterations}  res=${r.residual.toExponential(1)}  max|Phi|=${r.maxPhi.toExponential(2)}  max|phi|=${r.maxphi.toExponential(2)}  max|dn|/n=${r.maxRel.toExponential(2)}  max|aPhi|=${r.maxA.toExponential(2)}`,
    );
  }
  if (!only) {
    const rows = results
      .map(
        (r) =>
          `| ${r.branch} | ${r.comp === "ei" ? "e–i" : "e⁺e⁻"} | ${r.iterations} | ${r.residual.toExponential(1)} | ${r.maxPhi.toExponential(2)} | ${r.maxphi.toExponential(2)} | ${r.maxRel.toExponential(2)} | ${r.maxA.toExponential(2)} |`,
      )
      .join("\n");
    const doc = `# GUF v1.0 · 一维求解器结果

由 \`solver.mjs\` 生成。固定粒子数、Dirichlet 边界（$\varphi=\Phi=0$ 在两极板）、等温非相对论。

参数：$T=1$，$m_e=1$，$m_i=1836$，$\beta=\kappa=10^{-4}$，$L=10$，$M=401$，$m_0=0.1$，$f=1$。

| 分支 | 组成 | 迭代 | 残差 | max\|Φ\| | max\|φ\| | max\|δn\|/n | max\|a_Φ\| |
|---|---|---|---|---|---|---|---|
${rows}

## 读法

- **e–i**：Φ 由离子质量项驱动，φ 出现非零的准中性调整。
- **e⁺e⁻**：同质量、同耦合、等密度，$\varphi\equiv0$；但 $\Phi\neq0$——电荷对称不等于标量源为零。
- 分支 P 与 D 的差别来自 $V_{,\Phi}$ 与 $\cos$ 因子。

## 限制

- 一维、等温、非相对论；没有鞘层、碰撞、磁场。
- Maxwell–Jüttner 相对论密度未实现。
- 自由能二阶变分未实现；当前只做残差与网格收敛。
`;
    writeFileSync(join(HERE, "results.md"), doc);
    console.log("wrote results.md");
  }
}
