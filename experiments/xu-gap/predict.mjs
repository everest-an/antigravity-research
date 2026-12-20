// Conventional-force predictions for the "Xu experiment" (amorphous toroidal core with an
// air gap, 400 turns, 30-300 A) and for the two high-voltage experiments described in the
// same source document. Everything here is textbook physics: magnetic-circuit reluctance,
// diamagnetism, eddy currents in a conducting sphere, natural-convection plumes, electrostatics.
//
// Usage: node predict.mjs [--B 0.2] [--gradB 10] [--f 50]
// Output: results-predict.md (written next to this file)

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 ? Number(process.argv[at + 1]) : fallback;
};

const MU0 = 4 * Math.PI * 1e-7;
const G = 9.81;
const RHO_CU = 1.7e-8;
const SIGMA_CU = 5.96e7;

const B = arg("B", 0.2); // peak gap field, T
const GRADB = arg("gradB", 10); // transverse field gradient at the gap, T/m
const FREQ = arg("f", 50);
const OMEGA = 2 * Math.PI * FREQ;

// ---------------------------------------------------------------- core / coil
const core = {
  rIn: 0.065, // inner radius, m (130 mm ID)
  rOut: 0.095, // outer radius, m (190 mm OD)
  thick: 0.03, // axial thickness, m
  gap: 0.015, // air gap, m
  mur: 1e5, // claimed relative permeability
  N: 400, // turns
  wireD: 2e-3, // wire diameter, m
};
core.area = (core.rOut - core.rIn) * core.thick;
core.path = 2 * Math.PI * ((core.rIn + core.rOut) / 2); // mean circumference
core.turnLen = 2 * Math.PI * ((core.rIn + core.rOut) / 2) + 2 * core.thick + 0.02;

const relCore = core.path / (MU0 * core.mur * core.area);
const relGap = core.gap / (MU0 * core.area);
const fringing = 1 + core.gap / Math.sqrt(core.area); // effective gap area / face area
const relGapFringe = core.gap / (MU0 * core.area * fringing);
const relTot = relCore + relGapFringe;
const Lcoil = core.N ** 2 / relTot;
const Rcoil = RHO_CU * (core.N * core.turnLen) / (Math.PI * (core.wireD / 2) ** 2);
const XL = OMEGA * Lcoil;
const Zmag = Math.hypot(Rcoil, XL);
const wireMass = core.N * core.turnLen * (Math.PI * (core.wireD / 2) ** 2) * 8960;
const heatCap = wireMass * 385;

function gapField(I) {
  return (core.N * I) / (relTot * core.area);
}
function currentFor(Btarget) {
  return (Btarget * relTot * core.area) / core.N;
}
function powerAt(I) {
  return I * I * Rcoil;
}
function currentDensity(I) {
  return I / (Math.PI * (core.wireD / 2) ** 2 * 1e6); // A/mm^2
}

// ---------------------------------------------------------------- plume
// Point-source buoyant plume, centreline velocity w ~ 3.5 (g alpha Q / (rho cp z))^(1/3)
function plumeVelocity(Q, z = 0.1) {
  const alpha = 1 / 300;
  const rhoCp = 1.2 * 1005;
  return 3.5 * Math.cbrt((G * alpha * Q) / (rhoCp * z));
}

// ---------------------------------------------------------------- diamagnetism
// a = (chi/rho) B gradB / mu0 ; chi = SI volume susceptibility
const materials = [
  // name, chi (SI, volume), rho (kg/m^3), note
  ["water", -9.05e-6, 1000, "also leaf, pork, wet paper"],
  ["polyethylene", -9.1e-6, 930, "the author's first test film"],
  ["PMMA (organic glass)", -9.0e-6, 1180, ""],
  ["epoxy", -9.0e-6, 1200, ""],
  ["rubber", -9.0e-6, 1100, ""],
  ["paper (cellulose)", -9.0e-6, 800, ""],
  ["fused silica glass", -1.13e-5, 2200, ""],
  ["alumina ceramic", -1.9e-5, 3950, ""],
  ["copper", -9.6e-6, 8960, ""],
  ["aluminium", +2.2e-5, 2700, "paramagnetic"],
  ["bismuth", -1.66e-4, 9780, "strongest ordinary diamagnet"],
  ["pyrolytic graphite", -4.5e-4, 2200, "anisotropic; use ⊥ value"],
  ["gadolinium", +3.0e-2, 7900, "T_C = 293 K: near Curie point, χ is 1e-2…5e-2, field- and T-dependent; qualitative control only"],
  ["MnSO4·H2O", +2.5e-4, 2950, "paramagnetic salt, Curie law; quantitative control"],
  ["304 stainless (as received)", +3.0e-3, 8000, "paramagnetic, range 1e-3…1e-2 depending on cold work"],
  ["liquid oxygen", +3.5e-3, 1141, "paramagnetic, 90 K"],
  ["YBCO (superconducting)", -1.0, 6300, "77 K, low-field limit"],
  ["air (O2, paramagnetic)", +3.6e-7, 1.2, "smoke, bubbles in air; magnetic wind"],
];

function diaAccel(chi, rho) {
  return ((chi / rho) * B * GRADB) / MU0;
}

// ---------------------------------------------------------------- eddy currents
// Conducting sphere, radius a, in a uniform AC field. Quasistatic solution with
// A_phi = C j1s(x) sin(theta), j1s = spherical Bessel function, x = (1 - i) a / delta:
//   chi_eff = 3 (v - 1) / (v + 2),  v = 2 j1s(x) / (x j1s'(x) + j1s(x))
// Low-frequency limit: chi_eff = x^2 / 10 + x^4 / 105, x^2 = -i mu0 sigma omega a^2
//   -> Im chi = -(a/delta)^2 / 5 (quadrature, no cycle-averaged force)
//   -> Re chi = -4 (a/delta)^4 / 105  (cycle-averaged force is diamagnetic)
// High-frequency limit (a >> delta): chi_eff -> -3/2 (flux exclusion).
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a, b) => {
  const d = b[0] * b[0] + b[1] * b[1];
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const cscale = (a, s) => [a[0] * s, a[1] * s];
const cabs = (a) => Math.hypot(a[0], a[1]);

function csin(z) {
  const [x, y] = z;
  return [Math.sin(x) * Math.cosh(y), Math.cos(x) * Math.sinh(y)];
}
function ccos(z) {
  const [x, y] = z;
  return [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)];
}

// v(x) = 2 j1(x) / (x j1'(x) + j1(x)) = 2 x^2 j1 / (x^2 sin x - sin x + x cos x)
// because d(x j1)/dx = sin x - j1. Series: j1 = sum t_k, t_0 = x/3, t_k = -t_{k-1} x^2 / (2k (2k+3))
function vSeries(x, terms = 80) {
  const x2 = cmul(x, x);
  let t = cscale(x, 1 / 3);
  let num = [t[0], t[1]];
  let den = [t[0], t[1]];
  for (let k = 1; k <= terms; k++) {
    t = cscale(cmul(t, x2), -1 / (2 * k * (2 * k + 3)));
    num = cadd(num, t);
    den = cadd(den, cscale(t, k + 1));
  }
  return cdiv(num, den);
}
function vClosed(x) {
  const sx = csin(x);
  const cx = ccos(x);
  const xc = cmul(x, cx);
  const num = cscale(csub(sx, xc), 2);
  // (x^2 sin x - sin x) + x cos x
  const den = cadd(csub(cmul(cmul(x, x), sx), sx), xc);
  return cdiv(num, den);
}

function chiEddy(sigma, a, omega) {
  const delta = Math.sqrt(2 / (MU0 * sigma * omega));
  const x = [a / delta, -a / delta];
  const v = cabs(x) < 3 ? vSeries(x) : vClosed(x);
  const chi = cdiv(cscale(csub(v, [1, 0]), 3), cadd(v, [2, 0]));
  const lf = (MU0 * sigma * omega * a * a) / 10; // |Im chi| in the low-frequency limit
  const lfRe = -(4 * (a / delta) ** 4) / 105; // Re chi in the low-frequency limit
  return { delta, chi, lf, lfRe };
}

// ---------------------------------------------------------------- self-test of the eddy solution
const eddyChecks = (() => {
  const rows = [];
  const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-300);
  for (const s of [0.05, 0.3, 1, 2.5, 2.99, 3.01, 5]) {
    const x = [s, -s];
    const vs = vSeries(x);
    const vc = vClosed(x);
    rows.push({ what: `v(x), a/δ = ${s}`, series: vs, closed: vc, err: Math.max(rel(vs[0], vc[0]), rel(vs[1], vc[1])) });
  }
  // low-frequency limits, a/delta = 0.1
  const x = [0.1, -0.1];
  const v = vSeries(x);
  const chi = cdiv(cscale(csub(v, [1, 0]), 3), cadd(v, [2, 0]));
  const lfReRef = -(4 * 0.1 ** 4) / 105;
  const lfImRef = -(0.1 ** 2) / 5;
  rows.push({ what: "Re χ, a/δ = 0.1 vs −4(a/δ)⁴/105", series: [chi[0], 0], closed: [lfReRef, 0], err: rel(chi[0], lfReRef) });
  rows.push({ what: "Im χ, a/δ = 0.1 vs −(a/δ)²/5", series: [0, chi[1]], closed: [0, lfImRef], err: rel(chi[1], lfImRef) });
  // high-frequency limit
  const xh = [40, -40];
  const vh = vClosed(xh);
  const chih = cdiv(cscale(csub(vh, [1, 0]), 3), cadd(vh, [2, 0]));
  rows.push({ what: "χ, a/δ = 40 vs −3/2", series: chih, closed: [-1.5, 0], err: rel(chih[0], -1.5) });
  return rows;
})();

// ---------------------------------------------------------------- described device: internal consistency
const BS = 1.25; // saturation flux density of the core, T
const device = (() => {
  const I80ac = 80 / Zmag; // rms current at 80 V, 50 Hz, unsaturated
  const B80ac = gapField(I80ac);
  const Isat = (BS * relTot * core.area) / core.N; // current at which the core reaches Bs
  const B30 = Math.min(gapField(30), BS);
  const Idc12 = 12 / Rcoil;
  const Vdc30 = 30 * Rcoil;
  const Idc80 = 80 / Rcoil;
  const Pdc80 = 80 * Idc80;
  const P4 = powerAt(currentFor(B)); // power at the claimed field B
  const wireArea = Math.PI * (core.wireD / 2) ** 2;
  const J4 = currentFor(B) / wireArea;
  const nCu = 8.49e28;
  const vd = J4 / (nCu * 1.602e-19);
  const ad = OMEGA * vd;
  return { I80ac, B80ac, Isat, B30, Idc12, Vdc30, Idc80, Pdc80, P4, J4, vd, ad };
})();

// ---------------------------------------------------------------- counterexample to dB/dt = -A x E / c^2
// Hertzian dipole p(t) = p0 cos(wt) z-hat. Exact far-zone fields:
//   E_theta = p0 w^2 sin(theta) cos(w (t - r/c)) / (4 pi eps0 c^2 r),  B_phi = E_theta / c
// The claim sets the "gravity field" equal to the charge acceleration (uniform in space):
//   A = -w^2 z0 cos(wt) z-hat.  Then |dB/dt| / |A x E / c^2| = (c / (w z0)) |tan(w (t - r/c))|.
const hertz = (() => {
  const eps0 = 8.854e-12;
  const w = 2 * Math.PI * 1e6; // 1 MHz
  const z0 = 1e-3;
  const p0 = 1.602e-19 * z0;
  const r = 10; // m
  const theta = Math.PI / 2;
  const rows = [];
  for (let k = 0; k < 8; k++) {
    const ph = (k * Math.PI) / 8; // w (t - r/c)
    const E = (p0 * w * w * Math.sin(theta) * Math.cos(ph)) / (4 * Math.PI * eps0 * 299792458 ** 2 * r);
    const B = E / 299792458;
    const lhs = -(p0 * w ** 3 * Math.sin(theta) * Math.sin(ph)) / (4 * Math.PI * eps0 * 299792458 ** 3 * r); // dB/dt
    const a = -w * w * z0 * Math.cos(w * (ph / w + r / 299792458)); // acceleration at the same lab time
    const rhs = (a * E) / 299792458 ** 2;
    rows.push({ ph, E, lhs, rhs, ratio: rhs === 0 ? NaN : lhs / rhs });
  }
  return { w, z0, r, rows, cOverWz0: 299792458 / (w * z0) };
})();
function csub(a, b) {
  return [a[0] - b[0], a[1] - b[1]];
}

const conductors = [
  ["copper", 5.96e7, 8960],
  ["aluminium", 3.5e7, 2700],
  ["304 stainless", 1.4e6, 8000],
];
const radii = [1e-3, 2e-3, 5e-3, 10e-3];

// ---------------------------------------------------------------- experiment 1 (HV foil)
const exp1 = (() => {
  const V = 20e3; // measured output of the "2000 kV" module
  const d = 0.05; // electrode gap
  const E = V / d;
  const foil = { w: 0.04, h: 0.11, t: 0.15e-3, rho: 930 };
  const mass = foil.w * foil.h * foil.t * foil.rho;
  const thread = 0.2;
  const deflect = 0.005;
  const Fneed = mass * G * (deflect / thread);
  const qNeed = Fneed / E;
  const Cfoil = 8.85e-12 * 4 * Math.sqrt(foil.w * foil.h) * 1.2; // rough self-capacitance
  const qFull = Cfoil * V;
  const wireR = 0.4e-3;
  const Etip = V / (wireR * Math.log(d / wireR));
  return { V, d, E, mass, Fneed, qNeed, Cfoil, qFull, Etip };
})();

// ---------------------------------------------------------------- experiment 2 (ball in vacuum jar)
const exp2 = (() => {
  const m = 0.35e-3;
  const rho = 930;
  const r = Math.cbrt((3 * m) / (4 * Math.PI * rho));
  const inertia = 0.4 * m * r * r;
  const N = 500; // "many turns", not specified in the source
  const I = 50e-6; // 20 kV, 1/20000 A
  const coilL = 0.12;
  const coilR = 0.04;
  const Bcoil = (MU0 * N * I) / Math.hypot(coilL, 2 * coilR);
  const rise = 1e-6; // pulse rise time
  const dBdt = Bcoil / rise;
  const Ephi = (r / 2) * dBdt; // induced azimuthal field at the ball surface
  const Cball = 4 * Math.PI * 8.85e-12 * r;
  const qBall = Cball * 20e3;
  const torque = qBall * Ephi * r;
  const alpha = torque / inertia;
  const threadL = 0.05;
  const threadD = 0.2e-3;
  const torsion = [];
  for (const Gthread of [1e7, 1e8]) {
    // cotton yarn, effective shear modulus (order of magnitude)
    const kappa = (Gthread * Math.PI * threadD ** 4) / (32 * threadL);
    const period = 2 * Math.PI * Math.sqrt(inertia / kappa);
    torsion.push({ Gthread, kappa, period, torquePerRad: kappa });
  }
  // electrostatic torque on the polarised ball (upper bound, 20 kV across ~0.2 m)
  const polarisability = 4 * Math.PI * 8.85e-12 * r ** 3;
  const Eext = 20e3 / 0.2;
  const pInduced = polarisability * Eext;
  const torqueES = pInduced * Eext;
  return { m, r, inertia, Bcoil, dBdt, Ephi, Cball, qBall, torque, alpha, torqueES, torsion };
})();

// ---------------------------------------------------------------- torsion balance
const balance = (() => {
  const m = 1e-3; // 1 g sample
  const aMin = 1e-4; // m/s^2, conservative
  const Fmin = m * aMin;
  const threadL = 0.3;
  const threadD = 25e-6; // 25 um tungsten
  const Gthread = 1.6e11;
  const kappa = (Gthread * Math.PI * threadD ** 4) / (32 * threadL);
  const period = 2 * Math.PI * Math.sqrt((m * (5e-3) ** 2) / kappa);
  const FperRad = kappa / 0.05; // 5 cm lever
  const thetaMin = Fmin / FperRad;
  return { m, aMin, Fmin, kappa, period, FperRad, thetaMin };
})();

// ---------------------------------------------------------------- report
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : "n/a");
const sci = (x, d = 2) => (Number.isFinite(x) ? x.toExponential(d) : "n/a");
const cstr = (z, d = 3) => `${sci(z[0], d)}${z[1] < 0 ? " − " : " + "}${sci(Math.abs(z[1]), d)}i`;
const lines = [];
const out = (s = "") => lines.push(s);

out("# 常规力预算：徐氏试验与两个高压试验");
out();
out(`参数：气隙峰值场 B = ${B} T，横向梯度 ∇B = ${GRADB} T/m，频率 f = ${FREQ} Hz。`);
out("所有数字由 `predict.mjs` 计算，材料磁化率取常用手册近似值（SI 体积磁化率），正式使用前需核对。");
out();
out("## 0. 资料自洽性检查：所述装置能否产生所述磁场");
out();
out("| 量 | 数值 |");
out("|---|---|");
out(`| 达到 B = ${B} T 所需安匝 | ${f(currentFor(B) * core.N, 0)} A·匝 |`);
out(`| 达到 B = ${B} T 所需电流 | ${f(currentFor(B), 1)} A |`);
out(`| 达到 B = ${B} T 时的耗散功率（直流） | ${f(device.P4, 0)} W |`);
out(`| 80 V、${FREQ} Hz 时的电流（未饱和估计） | ${f(device.I80ac, 1)} A |`);
out(`| 80 V、${FREQ} Hz 时的气隙场（未饱和估计） | ${f(device.B80ac, 2)} T |`);
out(`| 铁芯达到饱和 B_s = ${BS} T 的电流 | ${f(device.Isat, 1)} A |`);
out(`| 30 A 时的气隙场（受饱和限制） | ${f(device.B30, 2)} T |`);
out(`| 12 V 直流稳态电流 | ${f(device.Idc12, 1)} A |`);
out(`| 30 A 直流所需电压 | ${f(device.Vdc30, 0)} V |`);
out(`| 80 V 直流稳态电流 / 功率 | ${f(device.Idc80, 0)} A / ${f(device.Pdc80 / 1000, 1)} kW |`);
out(`| B = ${B} T 时铜线电流密度 | ${f(device.J4 / 1e6, 2)} A/mm² |`);
out(`| B = ${B} T 时电子漂移速度 | ${sci(device.vd, 2)} m/s |`);
out(`| ${FREQ} Hz 下电子漂移加速度幅值 | ${sci(device.ad, 2)} m/s² |`);
out();
out("资料给出的参数互相矛盾，不能同时成立：");
out();
out(`1. 400 匝、15 mm 气隙时，30 A 对应气隙场 ${f(Math.min(gapField(30), BS), 2)} T（铁芯已饱和），是资料所说“0.1 至 0.3 T”的 4–12 倍。`);
out(`   要得到 0.1–0.3 T 只需 ${f(currentFor(0.1), 1)}–${f(currentFor(0.3), 1)} A。“30 A”更可能是电源额定电流，不是实际电流。`);
out(`2. 绕组电阻约 ${f(Rcoil, 2)} Ω。80 V 直流稳态电流上限约 ${f(device.Idc80, 0)} A、${f(device.Pdc80 / 1000, 1)} kW，“12–80 V、30–300 A 直流”在这套绕组上不可能实现。`);
out("3. 直流稳态时 dB/dt = 0。按资料自己的理论（“变化的磁场产生引力场”），直流稳态不应有效应；");
out("   资料却说直流与交流“情况类似”。这一条与理论自相矛盾，而与静态磁化率的解释一致。");
out();
out("复现时必须实测电流和气隙场，不能沿用资料里的“30 A”“0.1–0.3 T”。");
out();
out("## 1. 磁路与线圈");
out();
out("| 量 | 数值 |");
out("|---|---|");
out(`| 铁芯截面积 | ${sci(core.area)} m² |`);
out(`| 平均磁路长 | ${f(core.path, 3)} m |`);
out(`| 铁芯磁阻 | ${sci(relCore)} H⁻¹ |`);
out(`| 气隙磁阻（无边缘效应） | ${sci(relGap)} H⁻¹ |`);
out(`| 气隙磁阻（含边缘效应 ×${f(fringing)}） | ${sci(relGapFringe)} H⁻¹ |`);
out(`| 铁芯磁阻占比 | ${f((100 * relCore) / relTot, 3)} % |`);
out(`| 线圈电感 | ${f(Lcoil * 1e3, 1)} mH |`);
out(`| 线圈电阻 | ${f(Rcoil, 2)} Ω |`);
out(`| ${FREQ} Hz 感抗 | ${f(XL, 2)} Ω |`);
out(`| 阻抗 | ${f(Zmag, 2)} Ω |`);
out(`| 20 A 时电流密度 | ${f(currentDensity(20), 1)} A/mm² |`);
out(`| 30 A 时电流密度 | ${f(currentDensity(30), 1)} A/mm² |`);
out(`| 铜线质量 | ${f(wireMass, 1)} kg |`);
out(`| 20 A 时耗散功率 | ${f(powerAt(20), 0)} W |`);
out(`| 30 A 时耗散功率 | ${f(powerAt(30), 0)} W |`);
out(`| 升温速率（20 A，忽略散热） | ${f((powerAt(20) / heatCap) * 60, 1)} K/min |`);
out();
out(`气隙磁阻占 ${f((100 * relGapFringe) / relTot, 2)}%，所以气隙场就是 B ≈ μ₀NI/g_eff，与铁芯材料几乎无关——换普通铁氧体或硅钢环形铁芯结果相同。`);
out();
out("## 2. 热对流");
out();
out("| 耗散功率 | 羽流中心速度（z = 10 cm） | 1 g、1 cm 小球所受阻力加速度 |");
out("|---|---|---|");
for (const Q of [20, 100, 500, 1000]) {
  const w = plumeVelocity(Q);
  const drag = (0.5 * 1.2 * 0.47 * Math.PI * 0.005 ** 2 * w * w) / 1e-3;
  out(`| ${Q} W | ${f(w, 2)} m/s | ${sci(drag, 1)} m/s² |`);
}
out();
out("在资料声称的场强下，线圈只需 20–45 W，对流已经和抗磁力同量级；");
out("若真达到 30 A（1.1 kW），对流比抗磁力大一个数量级以上。定量测量必须在真空里做。");
out();
out("## 3. 抗磁 / 顺磁加速度（直流或交流均适用）");
out();
out("a = (χ/ρ)·B·∇B/μ₀，方向：χ<0 指向弱场（气隙中心），χ>0 指向强场（气隙边缘，反向）。");
out();
out("| 材料 | χ (SI) | ρ (kg/m³) | a (m/s²) | a/g | 方向 |");
out("|---|---|---|---|---|---|");
for (const [name, chi, rho, note] of materials) {
  const a = diaAccel(chi, rho);
  out(`| ${name} | ${sci(chi, 1)} | ${rho} | ${f(a, 4)} | ${sci(a / G, 1)} | ${chi < 0 ? "→ 中心" : "→ 强场（反向）"} |`);
}
out();
out("梯度按 ∇B 线性缩放。∇B = 3 T/m 时所有数值除以 3.3，∇B = 30 T/m 时乘以 3。");
out("普通材料的 χ/ρ 都落在 −1…−5×10⁻⁹ m³/kg，“所有材料同样运动”正是抗磁性的预期。");
out("空气（氧）是顺磁的，χ/ρ 比水大 30 倍，会被吸向强场——烟雾、火焰被吸进气隙是已知的“磁风”效应。");
out("水中的气泡相对于水是“更抗磁”的，被推向弱场，与抗磁一致。");
out();
out("## 4. 涡流（交流，导电小球精确解）");
out();
out("χ_eff = 3(v−1)/(v+2)，v = 2j₁ˢ(x)/(x·j₁ˢ′(x)+j₁ˢ(x))，j₁ˢ 为球贝塞尔函数，x = (1−i)a/δ。");
out("时间平均力只取决于 Re χ_eff。");
out();
out("| 材料 | 半径 (mm) | δ (mm) | a/δ | Re χ_eff | Im χ_eff | 低频 Re χ | 低频 |Im χ| | a (m/s²) | a/g |");
out("|---|---|---|---|---|---|---|---|---|---|");
for (const [name, sigma, rho] of conductors) {
  for (const a of radii) {
    const r = chiEddy(sigma, a, OMEGA);
    const acc = ((r.chi[0] / rho) * B * GRADB) / MU0;
    out(`| ${name} | ${f(a * 1e3, 0)} | ${f(r.delta * 1e3, 2)} | ${f(a / r.delta, 2)} | ${sci(r.chi[0], 2)} | ${sci(r.chi[1], 2)} | ${sci(r.lfRe, 2)} | ${sci(r.lf, 2)} | ${sci(acc, 1)} | ${sci(acc / G, 1)} |`);
  }
}
out();
out("低频极限下感生磁矩与外场相位差 90°，时间平均力为零；Re χ_eff = −4(a/δ)⁴/105 ∝ (a/δ)⁴。");
out("厘米大小的铜、铝样品在 50 Hz 下 Re χ_eff ~ 10⁻³…10⁻²，比抗磁 χ ≈ 10⁻⁵ 大 2–3 个数量级。");
out("毫米大小的铜球在 50 Hz 下涡流项与抗磁项同量级；换直流后涡流项消失。");
out();
out("### 4.1 涡流解的自检");
out();
out("| 检查 | 数值解 | 参考值 | 相对误差 |");
out("|---|---|---|---|");
for (const c of eddyChecks) {
  out(`| ${c.what} | ${cstr(c.series)} | ${cstr(c.closed)} | ${sci(c.err, 1)} |`);
}
out();
out("级数解与闭合解在 |x| = 3 两侧衔接；低频极限和高频极限（χ → −3/2）均满足。");
out();
out("## 5. 试验一：高压薄片");
out();
out("| 量 | 数值 |");
out("|---|---|");
out(`| 极间电压（实测） | ${exp1.V / 1e3} kV |`);
out(`| 间隙 | ${exp1.d * 100} cm |`);
out(`| 平均场强 | ${sci(exp1.E, 1)} V/m |`);
out(`| 薄片质量（4×11 cm，0.15 mm PE） | ${f(exp1.mass * 1e3, 1)} g |`);
out(`| 20 cm 悬线偏 5 mm 所需力 | ${sci(exp1.Fneed, 2)} N |`);
out(`| 所需净电荷 | ${sci(exp1.qNeed, 2)} C（${f(exp1.qNeed * 1e9, 1)} nC） |`);
out(`| 薄片自电容（估算） | ${sci(exp1.Cfoil, 1)} F |`);
out(`| 薄片达到电极电位时的电荷 | ${sci(exp1.qFull, 1)} C |`);
out(`| 所需电荷占满带电的比例 | ${sci(exp1.qNeed / exp1.qFull, 1)} |`);
out(`| 导线端部场强（r = 0.4 mm） | ${sci(exp1.Etip, 1)} V/m |`);
out();
out("只需约 0.4 nC 净电荷。电晕、场致发射、悬线摩擦都能提供，远小于薄片在电极电位下的电荷。");
out();
out("## 6. 试验二：真空罐内小球");
out();
out("| 量 | 数值 |");
out("|---|---|");
out(`| 小球半径（0.35 g PE） | ${f(exp2.r * 1e3, 1)} mm |`);
out(`| 转动惯量 | ${sci(exp2.inertia, 2)} kg·m² |`);
out(`| 线圈场（500 匝，50 µA） | ${sci(exp2.Bcoil, 2)} T |`);
out(`| dB/dt（1 µs 上升沿） | ${sci(exp2.dBdt, 2)} T/s |`);
out(`| 感生方位电场 | ${sci(exp2.Ephi, 2)} V/m |`);
out(`| 小球电容 | ${sci(exp2.Cball, 2)} F |`);
out(`| 小球在 20 kV 时的电荷 | ${sci(exp2.qBall, 2)} C |`);
out(`| 电磁感应力矩 | ${sci(exp2.torque, 2)} N·m |`);
out(`| 角加速度 | ${sci(exp2.alpha, 2)} rad/s² |`);
out(`| 极化静电力矩上限 | ${sci(exp2.torqueES, 2)} N·m |`);
for (const t of exp2.torsion) {
  out(`| 悬线扭转刚度（G = ${sci(t.Gthread, 0)} Pa） | ${sci(t.kappa, 2)} N·m/rad，周期 ${f(t.period, 2)} s |`);
}
out();
out("电磁感应力矩太小，不足以解释旋转。极化静电力矩比悬线扭转刚度大一个数量级以上：");
out("通电时把悬线拧紧，断电后悬线回弹，小球就\"持续旋转\"。");
out();
out("## 7. 扭秤灵敏度");
out();
out("| 量 | 数值 |");
out("|---|---|");
out(`| 样品质量 | ${balance.m * 1e3} g |`);
out(`| 保守可测最小加速度 | ${sci(balance.aMin, 0)} m/s² |`);
out(`| 可测最小力 | ${sci(balance.Fmin, 1)} N |`);
out(`| 钨丝（25 µm，30 cm）扭转刚度 | ${sci(balance.kappa, 2)} N·m/rad |`);
out(`| 周期 | ${f(balance.period, 1)} s |`);
out(`| 5 cm 力臂上的力/弧度 | ${sci(balance.FperRad, 2)} N/rad |`);
out(`| 对应偏转角 | ${sci(balance.thetaMin, 1)} rad |`);
out();
out(`抗磁加速度（${sci(diaAccel(-9.05e-6, 1000), 1)} m/s²）比保守下限高 ${sci(Math.abs(diaAccel(-9.05e-6, 1000)) / balance.aMin, 0)} 倍，1 mrad 偏转对应 ${sci((1e-3 * balance.FperRad) / balance.m, 0)} m/s²，可以直接测。`);
out();
out("## 8. 核心方程 dB/dt = −A×E/c² 的反例：赫兹偶极子");
out();
out("取精确已知的解：电偶极矩 p(t) = p₀cos(ωt)，电荷振幅 z₀ = 1 mm，频率 1 MHz，观测点 r = 10 m、θ = 90°。");
out("远区场 E_θ = p₀ω²sinθ·cos(ω(t−r/c))/(4πε₀c²r)，B_φ = E_θ/c。");
out("按资料的定义，引力场 A 等于电荷的加速度（空间均匀），A = −ω²z₀cos(ωt)。");
out();
out("| 相位 ω(t−r/c) | |∂B/∂t| (T/s) | |A×E|/c² (m/s⁴) | 比值 |");
out("|---|---|---|---|");
for (const r of hertz.rows) {
  out(`| ${f(r.ph, 3)} | ${sci(Math.abs(r.lhs), 2)} | ${sci(Math.abs(r.rhs), 2)} | ${sci(Math.abs(r.ratio), 1)} |`);
}
out();
out(`比值不是 1，而是 ~c/(ωz₀) = ${sci(hertz.cOverWz0, 1)} 量级并随相位变化。`);
out("一般地，对任何非相对论振荡电荷，|∂B/∂t| ~ ωE/c，而 |A×E|/c² ~ ωvE/c²，两者之比 ~ c/v ≫ 1。");
out("所以 dB/dt = −A×E/c² 不是辐射场的场方程。");

writeFileSync(join(HERE, "results-predict.md"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
