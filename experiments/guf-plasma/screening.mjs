// GUF screening go/no-go
// 有限等离子体质量的外部标量场：a_5 = 2 β² G M / r²
// 单位：SI。输出与原子干涉仪阈值 1e-15 m/s² 的对比。

const G = 6.674e-11;
const ME = 9.109e-31;
const MU = 1.66054e-27;
const M_CU = 63.546 * MU;
const M_H = 1.00784 * MU;

const ION = { H: M_H, Cu: M_CU };

function plasmaMass(ne, V, ion) {
  return ne * (ION[ion] + ME) * V;
}

function newtonAccel(M, r) {
  return (G * M) / (r * r);
}

const ne = 1e18;
const volumes = [0.01, 0.1, 1, 10];
const betas = [1, 3, 10];
const r = 0.3;

console.log("ion  V(m^3)  M(kg)      a_N(m/s^2)  a5(b=1)     a5(b=3)     a5(b=10)    a5(b=10)/1e-15");
for (const ion of ["H", "Cu"]) {
  for (const V of volumes) {
    const M = plasmaMass(ne, V, ion);
    const aN = newtonAccel(M, r);
    const a = (b) => 2 * b * b * aN;
    console.log(
      `${ion.padEnd(3)}  ${String(V).padEnd(6)}  ${M.toExponential(2)}  ${aN.toExponential(2)}  ${a(1).toExponential(2)}  ${a(3).toExponential(2)}  ${a(10).toExponential(2)}  ${(a(10) / 1e-15).toExponential(2)}`,
    );
  }
}

// 铜电极对照：10 kg，0.3 m
const aEl = newtonAccel(10, r);
console.log(`\nelectrode 10 kg at 0.3 m: a_N=${aEl.toExponential(2)}  a5(b=10)=${(200 * aEl).toExponential(2)}`);
for (const V of volumes) {
  const M = plasmaMass(ne, V, "Cu");
  const aP = 200 * newtonAccel(M, r);
  console.log(`V=${V}: plasma/electrode = ${(aP / (200 * aEl)).toExponential(2)}  (need electrode screening > ${(aP / (200 * aEl)).toExponential(1)})`);
}

// 薄壳因子所需量级：ΔR/R ~ φ_c / (6 β M_Pl Φ_N)
// 用 SI 的 Φ_N = G M/(R c²) 估算，只给数量级
const c = 2.998e8;
console.log("\nthin-shell requirement for a 10 kg, R=0.3 m electrode:");
const phiN = (G * 10) / (0.3 * c * c);
console.log(`  Φ_N = ${phiN.toExponential(2)}`);
for (const screen of [1e-4, 1e-6, 1e-8, 1e-10]) {
  console.log(`  to screen by ${screen}: need φ_c/M_Pl < ${(6 * 10 * phiN * screen).toExponential(2)}`);
}

// ---- 指数 chameleon V=M^4 exp(M/φ) 的薄壳扫描 ----
const MPL = 2.435e18; // GeV
const RHO_CU = 3.87e-17; // GeV^4
const RHO_PL_CU = 1e18 * 63.546 * 1.66054e-27 * 4.32e-21; // GeV^4
const RHO_PL_H = 1e18 * 1.00784 * 1.66054e-27 * 4.32e-21;

function uExp(M, beta, rho) {
  // u^2 e^u = beta rho / (M^3 M_Pl)
  const target = (beta * rho) / (M * M * M * MPL);
  let lo = 1e-10;
  let hi = 300;
  for (let i = 0; i < 400; i++) {
    const mid = 0.5 * (lo + hi);
    const f = mid * mid * Math.exp(mid);
    if (f < target) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

function scan(M, beta, rhoPl) {
  const uPl = uExp(M, beta, rhoPl);
  const uCu = uExp(M, beta, RHO_CU);
  const phiPl = (M / MPL) / uPl;
  const phiCu = (M / MPL) / uCu;
  const m2 = (beta * rhoPl * uPl * uPl) / (M * MPL) + (beta * beta * rhoPl) / (MPL * MPL);
  const m = Math.sqrt(m2);
  return {
    M, beta, uPl, phiPl, phiCu,
    dR: (phiPl - phiCu) / (6 * beta * phiN),
    rangeM: (1 / m) * 1.971e-16,
  };
}

console.log("\nexponential chameleon scan (Cu plasma, beta=10, 10 kg electrode):");
console.log("M(GeV)     u_pl    φ_pl/M_Pl   ΔR/R       range(m)   electrode residual");
for (const M of [1e-18, 1e-17, 1e-16, 3e-16, 1e-15, 3e-15, 1e-14, 1e-13, 1e-12]) {
  const s = scan(M, 10, RHO_PL_CU);
  const res = 1.48e-6 * s.dR;
  console.log(
    `${M.toExponential(1)}  ${s.uPl.toExponential(2)}  ${s.phiPl.toExponential(2)}  ${s.dR.toExponential(2)}  ${s.rangeM.toExponential(2)}  ${res.toExponential(2)}`,
  );
}

// ---- Ratra-Peebles n=1: V = Λ^5 / φ ----
// 用于和 Fischer, Käding, Pitschmann 2024 (arXiv:2405.14638) 的 (Λ, M_c) 约束图对接
console.log("\nRatra-Peebles n=1, beta=10 (M_c=0.1 M_Pl):");
console.log("Λ(GeV)     Λ(eV)     φ_pl/M_Pl   ΔR/R       range(m)   electrode residual");
for (const LAM of [2.4e-12, 1e-13, 1e-14, 1e-15, 3e-16, 1e-16]) {
  const phi = (rho) => Math.sqrt(Math.pow(LAM, 5) * MPL / (10 * rho));
  const m2 = (rho) => {
    const p = phi(rho);
    return (2 * 10 * rho) / (MPL * p) + (100 * rho) / (MPL * MPL);
  };
  const pp = phi(RHO_PL_CU);
  const pc = phi(RHO_CU);
  const dR = (pp - pc) / (6 * 10 * MPL * phiN);
  const m = Math.sqrt(m2(RHO_PL_CU));
  console.log(
    `${LAM.toExponential(1)}  ${(LAM * 1e9).toExponential(1)}  ${(pp / MPL).toExponential(2)}  ${dR.toExponential(2)}  ${((1 / m) * 1.971e-16).toExponential(2)}  ${(1.48e-6 * dR).toExponential(2)}`,
  );
}
