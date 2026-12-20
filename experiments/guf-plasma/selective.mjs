import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 ? process.argv[at + 1] : fallback;
};
const R = Number(arg("R", 6));
const N = Number(arg("N", 601));
const H = R / (N - 1);
const A = 1;
const B = 3;
const C = 4;
const IA = Math.round(A / H);
const IB = Math.round(B / H);
const IC = Math.round(C / H);

const ME = 1;
const COMP = arg("comp", "ei");
const MI = COMP === "ee" ? ME : Number(arg("mi", 1836));
const BETA = Number(arg("beta", 1e-4));
let AE = Number(arg("ae", BETA));
let AI = Number(arg("ai", BETA));
const ZWALL = 29;      // copper: Z
const AWALL = 63.5;    // copper: A
const MWALL = AWALL * 1836 * ME;
const EPS_E = (ZWALL * ME) / (MWALL + ZWALL * ME); // electron mass fraction of the wall
const EPS_I = MWALL / (MWALL + ZWALL * ME);        // ion mass fraction of the wall
const KAPPA = Number(arg("kappa", 1e-4));
const M0 = Number(arg("m0", 0.1));
const RHO_W = Number(arg("rhoW", 10));
const TE = Number(arg("Te", 1));
const TI = Number(arg("Ti", 1));
const ENSEMBLE = arg("ensemble", "fixedN");
const NE = Number(arg("Ne", ENSEMBLE === "fixedN" ? 25 : 1));
const NI = Number(arg("Ni", ENSEMBLE === "fixedN" ? 25 : 1));
const VB = Number(arg("Vb", 0.5));
const OMEGA = 0.2;
const MAXIT = 5000;
const TOL = Number(arg("tol", 1e-10));

const zeros = () => new Float64Array(N);

function i0(x) {
  let sum = 1;
  let term = 1;
  const y = (x * x) / 4;
  for (let k = 1; k < 60; k++) {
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

// 常源、常质量的径向方程 (1/r)(r u')' - m^2 u = S
// 解析解 u = (S/m^2)(I0(mr)/I0(mR) - 1)
function benchmark() {
  const m = 0.5;
  const S = 1;
  const a = zeros();
  const b = zeros();
  const c = zeros();
  const r = zeros();
  a[0] = 0;
  b[0] = -4 / (H * H) - m * m;
  c[0] = 4 / (H * H);
  r[0] = S;
  for (let i = 1; i < N - 1; i++) {
    const rm = (i - 0.5) * H;
    const rp = (i + 0.5) * H;
    const ri = i * H;
    a[i] = rm / (H * H * ri);
    b[i] = -(rp + rm) / (H * H * ri) - m * m;
    c[i] = rp / (H * H * ri);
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
  return { A: A_, alpha: BETA, Vp: M0 * M0 * Math.sin(phi), BF, BFp: KAPPA * BF };
}

function run() {
  const r = Array.from({ length: N }, (_, i) => i * H);
  let phi = zeros();
  let Phi = zeros();
  for (let i = IA; i <= IB; i++) phi[i] = (VB * (r[i] - A)) / (B - A);

  const density = (Phi, phi) => {
    const mE = zeros();
    const mI = zeros();
    const nE = zeros();
    const nI = zeros();
    const shapeE = zeros();
    const shapeI = zeros();
    for (let i = IA; i <= IB; i++) {
      const c = coupling(Phi[i]);
      const me = ME * c.A; // mass couples through the same A(Phi); AE/AI only enter the source
      const mi = MI * c.A;
      mE[i] = me;
      mI[i] = mi;
      shapeE[i] = Math.pow(me / ME, 1.5) * Math.exp(-(me - ME) / TE + phi[i] / TE);
      shapeI[i] = Math.pow(mi / MI, 1.5) * Math.exp(-(mi - MI) / TI - phi[i] / TI);
    }
    if (ENSEMBLE === "fixedMu") {
      for (let i = IA; i <= IB; i++) {
        nE[i] = NE * shapeE[i];
        nI[i] = NI * shapeI[i];
      }
    } else {
      const area = (arr) => {
        let s = 0;
        for (let i = IA + 1; i <= IB; i++) {
          s += 0.5 * (arr[i] + arr[i - 1]) * H * 2 * Math.PI * ((i - 0.5) * H);
        }
        return s;
      };
      const intE = Math.max(1e-300, area(shapeE));
      const intI = Math.max(1e-300, area(shapeI));
      for (let i = IA; i <= IB; i++) {
        nE[i] = (NE / intE) * shapeE[i];
        nI[i] = (NI / intI) * shapeI[i];
      }
    }
    return { mE, mI, nE, nI };
  };

  const plasmaSource = (i, phi, d) => {
    const c = coupling(Phi[i]);
    let dphi = 0;
    if (i > IA && i < IB) {
      dphi = (phi[i + 1] - phi[i - 1]) / (2 * H);
    } else if (i === IA) {
      dphi = (-3 * phi[IA] + 4 * phi[IA + 1] - phi[IA + 2]) / (2 * H);
    } else if (i === IB) {
      dphi = (3 * phi[IB] - 4 * phi[IB - 1] + phi[IB - 2]) / (2 * H);
    }
    return (
      -0.5 * KAPPA * c.BF * dphi * dphi +
      AE * d.nE[i] * (d.mE[i] - 1.5 * TE) +
      AI * d.nI[i] * (d.mI[i] - 1.5 * TI)
    );
  };
  const wallSource = (i) => (AE * EPS_E + AI * EPS_I) * RHO_W * coupling(Phi[i]).A;
  const source = (i, phi, d) => {
    const s = coupling(Phi[i]).Vp;
    if (i > IA && i < IB) return s + plasmaSource(i, phi, d);
    if (i < IA || (i > IB && i < IC)) return s + wallSource(i);
    const wL = 0.5 - H / (8 * r[i]);
    const wR = 0.5 + H / (8 * r[i]);
    if (i === IA) return s + wL * wallSource(i) + wR * plasmaSource(i, phi, d);
    if (i === IB) return s + wL * plasmaSource(i, phi, d) + wR * wallSource(i);
    if (i === IC) return s + wL * wallSource(i);
    return s;
  };

  let iterations = 0;
  let residual = 0;

  for (let it = 0; it < MAXIT; it++) {
    const d = density(Phi, phi);
    const rhoQ = zeros();
    for (let i = IA; i <= IB; i++) rhoQ[i] = d.nI[i] - d.nE[i];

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
        aP[i] = (rm * Bm) / (H * H);
        cP[i] = (rp * Bp) / (H * H);
        bP[i] = -(aP[i] + cP[i]);
        rP[i] = -r[i] * rhoQ[i];
      } else {
        aP[i] = 0;
        bP[i] = 1;
        cP[i] = 0;
        rP[i] = 0;
      }
    }
    const phiNew = solve(aP, bP, cP, rP);

    const aS = zeros();
    const bS = zeros();
    const cS = zeros();
    const rS = zeros();
    for (let i = 0; i < N; i++) {
      if (i === 0) {
        aS[0] = 0;
        bS[0] = -4 / (H * H);
        cS[0] = 4 / (H * H);
      } else if (i === N - 1) {
        aS[i] = 0;
        bS[i] = 1;
        cS[i] = 0;
      } else {
        const rm = (i - 0.5) * H;
        const rp = (i + 0.5) * H;
        aS[i] = rm / (H * H * r[i]);
        bS[i] = -(rp + rm) / (H * H * r[i]);
        cS[i] = rp / (H * H * r[i]);
      }
      rS[i] = source(i, phiNew, d);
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
  let maxE = 0;
  let maxPhiIn = 0;
  let maxGradIn = 0;
  let iMaxPhi = 0;
  let iMaxGrad = 0;
  const gradPhi = zeros();
  for (let i = 1; i < N - 1; i++) {
    if ((i === IA || i === IB || i === IC) && i >= 2 && i <= N - 3) {
      const gl = (3 * Phi[i] - 4 * Phi[i - 1] + Phi[i - 2]) / (2 * H);
      const gr = (-3 * Phi[i] + 4 * Phi[i + 1] - Phi[i + 2]) / (2 * H);
      gradPhi[i] = 0.5 * (gl + gr);
    } else {
      gradPhi[i] = (Phi[i + 1] - Phi[i - 1]) / (2 * H);
    }
  }
  for (let i = 1; i < N - 1; i++) {
    if (Math.abs(Phi[i]) > maxPhi) { maxPhi = Math.abs(Phi[i]); iMaxPhi = i; }
    const grad = Math.abs(gradPhi[i]);
    if (grad > maxGrad) { maxGrad = grad; iMaxGrad = i; }
    maxA = Math.max(maxA, Math.abs(BETA * grad));
    if (i > IA && i < IB) maxE = Math.max(maxE, Math.abs((phi[i + 1] - phi[i - 1]) / (2 * H)));
    if (r[i] <= C) {
      maxPhiIn = Math.max(maxPhiIn, Math.abs(Phi[i]));
      maxGradIn = Math.max(maxGradIn, grad);
    }
  }

  // 独立检查 1：离散 Gauss 定律（与求解器完全相同的离散算子）
  const d = density(Phi, phi);
  const BFa = 0.5 * (coupling(Phi[IA]).BF + coupling(Phi[IA + 1]).BF);
  const BFb = 0.5 * (coupling(Phi[IB]).BF + coupling(Phi[IB - 1]).BF);
  const rA = (IA + 0.5) * H;
  const rB = (IB - 0.5) * H;
  const flux = 2 * Math.PI * (rA * BFa * (phi[IA + 1] - phi[IA]) / H - rB * BFb * (phi[IB] - phi[IB - 1]) / H);
  let Qv = 0;
  for (let i = IA + 1; i <= IB - 1; i++) Qv += 2 * Math.PI * r[i] * (d.nI[i] - d.nE[i]) * H;
  const chargeRel = Math.abs(Qv - flux) / Math.max(Math.abs(Qv), Math.abs(flux), 1e-30);

  // 独立检查 2：收敛后重新代入方程，量非线性残差
  let resS = 0;
  let scaleS = 0;
  for (let i = 1; i < N - 1; i++) {
    const rm = (i - 0.5) * H;
    const rp = (i + 0.5) * H;
    const lhs = (rp * (Phi[i + 1] - Phi[i]) - rm * (Phi[i] - Phi[i - 1])) / (H * H * r[i]);
    const s = source(i, phi, d);
    resS = Math.max(resS, Math.abs(lhs - s));
    scaleS = Math.max(scaleS, Math.abs(s));
  }
  let resP = 0;
  let scaleP = 0;
  let iP = 0;
  for (let i = IA + 1; i <= IB - 1; i++) {
    const Bm = 0.5 * (coupling(Phi[i]).BF + coupling(Phi[i - 1]).BF);
    const Bp = 0.5 * (coupling(Phi[i]).BF + coupling(Phi[i + 1]).BF);
    const rm = (i - 0.5) * H;
    const rp = (i + 0.5) * H;
    const lhs = (rp * Bp * (phi[i + 1] - phi[i]) - rm * Bm * (phi[i] - phi[i - 1])) / (H * H * r[i]);
    const rhs = -(d.nI[i] - d.nE[i]);
    if (Math.abs(lhs-rhs) > resP) iP = i;
    resP = Math.max(resP, Math.abs(lhs - rhs));
    scaleP = Math.max(scaleP, Math.abs(rhs));
  }

  // 诊断用能量积分（静态驱动系统，不是守恒量）
  let ePhi = 0;
  let eEm = 0;
  for (let i = 0; i < N - 1; i++) {
    const g = (Phi[i + 1] - Phi[i]) / H;
    const gp = (phi[i + 1] - phi[i]) / H;
    const V = M0 * M0 * (1 - Math.cos(Phi[i]));
    ePhi += 2 * Math.PI * r[i] * H * (0.5 * g * g + V);
    eEm += 2 * Math.PI * r[i] * H * (0.5 * coupling(Phi[i]).BF * gp * gp);
  }

  let S_pl = 0, S_pl_e = 0, S_pl_i = 0, S_wall = 0;
  for (let i = 0; i < N; i++) {
    const w = 2 * Math.PI * r[i] * H;
    if (i > IA && i < IB) {
      S_pl_e += w * AE * d.nE[i] * (d.mE[i] - 1.5 * TE);
      S_pl_i += w * AI * d.nI[i] * (d.mI[i] - 1.5 * TI);
    } else if (i < IA || (i > IB && i < IC)) {
      S_wall += w * wallSource(i);
    }
  }
  S_pl = S_pl_e + S_pl_i;
  const i5 = Math.round(5 / H);
  const aExt = BETA * Math.abs((Phi[i5 + 1] - Phi[i5 - 1]) / (2 * H));
  const at = (radius) => Phi[Math.round(radius / H)];
  const out = {
    N, R, ensemble: ENSEMBLE, comp: COMP, Vb: VB,
    iterations, residual,
    maxPhi, maxGrad, maxA, maxE, maxPhiIn, maxGradIn,
    rMaxPhi: r[iMaxPhi], rMaxGrad: r[iMaxGrad],
    Qv, flux, chargeRel,    resS, scaleS, eqRelS: resS / Math.max(scaleS, 1e-30),
    resP, scaleP, eqRelP: resP / Math.max(scaleP, 1e-30),
    ePhi, eEm, S_pl, S_pl_e, S_pl_i, S_wall, aExt,
    Phi0: at(0), Phi1: at(1), Phi2: at(2), Phi3: at(3), Phi4: at(4), Phi6: at(Math.min(6, R)),
  };

  console.log(`coaxial[${ENSEMBLE},${COMP}]: it=${iterations} res=${residual.toExponential(1)} max|Phi|=${maxPhi.toExponential(2)} max|dPhi/dr|=${maxGrad.toExponential(2)} max|aPhi|=${maxA.toExponential(2)} max|E|=${maxE.toExponential(2)}`);
  console.log(`charge: Qv=${Qv.toExponential(3)} flux=${flux.toExponential(3)} rel=${chargeRel.toExponential(2)}`);
  console.log(`eq: scalar rel=${(resS / Math.max(scaleS, 1e-30)).toExponential(2)}  poisson rel=${(resP / Math.max(scaleP, 1e-30)).toExponential(2)}`);
  if (process.argv.includes("--profile")) {
    for (let rad = 0; rad <= Math.min(6, R - 0.2); rad += 0.25) {
      const i = Math.round(rad / H);
      const d = i > 0 && i < N - 1 ? (phi[i + 1] - phi[i - 1]) / (2 * H) : 0;
      console.log(`  r=${rad.toFixed(2)}  phi=${phi[i].toExponential(3)}  Phi=${Phi[i].toExponential(3)}  dphi=${d.toExponential(3)}`);
    }
  }
  if (process.argv.includes("--json")) console.log(`JSON:${JSON.stringify(out)}`);
  return out;
}

benchmark();

const dim = (x) => x.toExponential(2);
const cases = [
  { name: "基准 β_e = β_i = β", ae: BETA, ai: BETA },
  { name: "只耦合离子 β_e = 0", ae: 0, ai: BETA },
  { name: "只耦合电子 β_i = 0", ae: BETA, ai: 0 },
  { name: "半电子半离子 0.5β / 0.5β", ae: 0.5 * BETA, ai: 0.5 * BETA },
];
const rows = [];
for (const cs of cases) {
  AE = cs.ae; AI = cs.ai;
  const out = run();
  rows.push({ name: cs.name, ...out });
}
const base = rows[0];
const md = [];
md.push("# 选择性耦合对照：把 α_e 与 α_i 拆开");
md.push("");
md.push("由 **selective.mjs** 生成（`radial.mjs` 的扩展）。问题：只耦合电子、只耦合离子、或任意混合，能否让等离子体的标量源相对铜壁占优？");
md.push("");
md.push("设定：等离子体为氢（m_i = 1836 m_e，N_e = N_i = 25，fixedN，T_e = T_i = 1）；铜壁（Z = 29，A = 63.5）的源按质量分数拆分：");
md.push("");
md.push(`- 壁中电子质量分数 ε_e = Z m_e/(A m_N + Z m_e) = ${EPS_E.toExponential(3)}，离子质量分数 ε_i = ${EPS_I.toFixed(5)}。`);
md.push("- 壁源 = (β_e ε_e + β_i ε_i) ρ_w A(Φ)；等离子体源 = β_e n_e (m_e − 3T_e/2) + β_i n_i (m_i − 3T_i/2)。");
md.push("- 全部工况都用同一个 SM 测试体耦合 β = 10⁻⁴ 计算外场 a_Φ(r=5) = β|∂Φ/∂r|。");
md.push("");
md.push("| 工况 | 等离子体源 S_pl | 壁源 S_wall | S_pl/S_wall | 相对基准 | max\|a_Φ\| | a_Φ(r=5) |");
md.push("|---|---|---|---|---|---|---|");
for (const r of rows) {
  const ratio = Math.abs(r.S_pl / r.S_wall);
  const rel = ratio / Math.abs(base.S_pl / base.S_wall);
  md.push(`| ${r.name} | ${dim(r.S_pl)} | ${dim(r.S_wall)} | ${dim(ratio)} | ${rel.toFixed(2)} | ${dim(r.maxA)} | ${dim(r.aExt)} |`);
}
md.push("");
md.push("## 读法");
md.push("");
md.push("1. **只耦合离子 = 基准**（相对 1.00）。等离子体源由离子主导（m_i − 3T_i/2 ≈ m_i），壁源也由离子质量主导（ε_i = 0.99975），比值与全耦合相同。");
md.push("2. **只耦合电子**：相对基准 = (A_W m_N / (Z_W m_i)) (1 − 3T_e/(2m_e))。这里 T_e = m_e 给出因子 0.5，m_i = 1836（氢），铜壁 A_W = 63.5、Z_W = 29，所以 2.19 × 0.5 = 1.10。若 T_e ≪ m_e（真实等离子体），上限为 2.19。来源是“每电子对应的壁质量” A_W m_N/Z_W = 4020 m_e 大于氢等离子体每电子的质量 1836 m_e。");
md.push("3. 任意混合 (β_e, β_i) 的比值都落在两者之间：本演示 1.00–1.10（冷电子时 1.00–2.19）。**换耦合对象最多带来 2.2 倍增益，与 10¹¹ 的密度差无关。**");
md.push("4. 第 4 列“绝对比值”在代码单位下没有物理意义：演示值 ρ_w = 10 比等离子体质量密度（~1836）还小，所以 S_pl > S_wall。真实参数下 ρ_Cu/ρ_pl ≈ 8.5×10¹⁰，把 ρ_w 换成真实值后 S_pl/S_wall 再降约 10 个量级；看“相对基准”列即可。");
md.push("5. 换 β_e、β_i 的大小（整体缩放）不改变比值；只有换到壁中不存在的物种（暗部门）才能改变数量级。");
md.push("");
md.push("## 复算");
md.push("");
md.push("```sh");
md.push("node experiments/guf-plasma/selective.mjs");
md.push("```");
writeFileSync(join(HERE, "results-selective.md"), md.join("\n") + "\n");
console.log("wrote results-selective.md");
