// 参数空间模拟：n=1 Ratra-Peebles chameleon 的 (M_c, Lambda) 排除图。
// 对每个 (M_c, Lambda) 计算：
//   1) 电极薄壳残余 a_el = 2 beta^2 (dR/R)_el a_N^el  (10 kg, 0.3 m)
//   2) 等离子体信号 a_pl = 2 beta^2 (dR/R)_pl a_N^pl  (1 m^3 Cu plasma, 0.3 m)
//   3) Yukawa 范围抑制 (1+m r)e^{-m r}，m 取真空质量。
// 再叠上已数字化的量子 Casimir 压力排除区（arXiv:2405.14638 Fig.1b）。
// 输出 results-paramspace.md + paper/figs/fig6_parameter_space.svg。

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

// ---- 常数（自然单位 GeV）----
const MPL = 2.435e18;
const GEV_M = 5.068e15; // 1 m = 5.068e15 GeV^-1
const RHO_CU = 3.87e-17; // 固体铜 GeV^4 (8.96 g/cm^3)
const RHO_PL = 1e18 * 63.546 * 1.66054e-27 * 4.32e-21; // 铜等离子体 1e18 m^-3
const RHO_VAC = 4.32e-36; // 实验室真空 ~1e-15 kg/m^3
const G = 6.674e-11;
const c = 2.998e8;
const R_EL = 0.3; // m
const R_PL = 0.3; // m
const M_EL = 10; // kg
const M_PL = 1e18 * 63.546 * 1.66054e-27; // kg (1 m^3)
const aN_el = (G * M_EL) / (R_EL * R_EL);
const aN_pl = (G * M_PL) / (R_PL * R_PL);
const PhiN_el = (G * M_EL) / (R_EL * c * c);
const PhiN_pl = (G * M_PL) / (R_PL * c * c);
const THRESH = 1e-15; // m/s^2

// ---- n=1 RP chameleon 物理 ----
function phiMin(Lam, Mc, rho) {
  // phi = sqrt(Lam^5 Mc / rho)  (GeV)
  return Math.sqrt((Lam ** 5 * Mc) / rho);
}
function mSq(beta, Lam, Mc, rho) {
  const p = phiMin(Lam, Mc, rho);
  return (2 * beta * rho) / (MPL * p) + (beta * beta * rho) / (MPL * MPL);
}
function evalPoint(x, y) {
  const Mc = Math.pow(10, x) * MPL; // GeV
  const Lam = Math.pow(10, y) * 1e-9; // eV -> GeV
  const beta = MPL / Mc;
  const pPl = phiMin(Lam, Mc, RHO_PL);
  const pCu = phiMin(Lam, Mc, RHO_CU);
  const pVac = phiMin(Lam, Mc, RHO_VAC);
  const dRel = Math.min(1, (pPl - pCu) / (6 * beta * MPL * PhiN_el));
  const dRpl = Math.min(1, (pVac - pPl) / (6 * beta * MPL * PhiN_pl));
  const m2 = mSq(beta, Lam, Mc, RHO_VAC);
  const m = Math.sqrt(Math.max(m2, 0));
  const mr = m * (R_EL * GEV_M); // dimensionless
  const yuk = (1 + mr) * Math.exp(-mr);
  const a_el = 2 * beta * beta * dRel * aN_el * yuk;
  const a_pl = 2 * beta * beta * dRpl * aN_pl * yuk;
  return { beta, Lam, Mc, dRel, dRpl, lambdaVacM: (1 / (m || Infinity)) / GEV_M, yuk, a_el, a_pl };
}

// ---- 网格与等值线（marching squares）----
const XMIN = -20, XMAX = 2, YMIN = -10, YMAX = 7;
const NX = 321, NY = 221;
const xs = Array.from({ length: NX }, (_, i) => XMIN + ((XMAX - XMIN) * i) / (NX - 1));
const ys = Array.from({ length: NY }, (_, j) => YMIN + ((YMAX - YMIN) * j) / (NY - 1));

const aEl = Array.from({ length: NX }, () => new Float64Array(NY));
const aPl = Array.from({ length: NX }, () => new Float64Array(NY));
const lamVac = Array.from({ length: NX }, () => new Float64Array(NY));
for (let i = 0; i < NX; i++) {
  for (let j = 0; j < NY; j++) {
    const p = evalPoint(xs[i], ys[j]);
    aEl[i][j] = p.a_el;
    aPl[i][j] = p.a_pl;
    lamVac[i][j] = p.lambdaVacM;
  }
}

// boolean 掩膜
const elOK = (i, j) => aEl[i][j] < THRESH; // 电极隐藏
const plOK = (i, j) => aPl[i][j] > THRESH; // 等离子体可探测
const viable = (i, j) => elOK(i, j) && plOK(i, j);

// 返回 (x,y) 数据坐标上的等值线段
function contour(mask) {
  const segs = [];
  for (let i = 0; i < NX - 1; i++) {
    for (let j = 0; j < NY - 1; j++) {
      const b = [mask(i, j), mask(i + 1, j), mask(i + 1, j + 1), mask(i, j + 1)];
      const s = b[0] * 8 + b[1] * 4 + b[2] * 2 + b[3];
      if (s === 0 || s === 15) continue;
      const P = [
        [xs[i], ys[j]],
        [xs[i + 1], ys[j]],
        [xs[i + 1], ys[j + 1]],
        [xs[i], ys[j + 1]],
      ];
      const mid = (A, B) => [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const edge = (a, b2) => {
        const pa = P[a], pb = P[b2];
        const va = mask(...cellIdx(a, i, j)) ? 1 : 0;
        const vb = mask(...cellIdx(b2, i, j)) ? 1 : 0;
        const t = (0.5 - va) / (vb - va);
        return [pa[0] + t * (pb[0] - pa[0]), pa[1] + t * (pb[1] - pa[1])];
      };
      // 16-case 简化：用边中点近似（网格密，视觉足够）
      const verts = [mid(P[0], P[1]), mid(P[1], P[2]), mid(P[2], P[3]), mid(P[3], P[0])];
      const pts = [];
      if (b[0] !== b[1]) pts.push(verts[0]);
      if (b[1] !== b[2]) pts.push(verts[1]);
      if (b[2] !== b[3]) pts.push(verts[2]);
      if (b[3] !== b[0]) pts.push(verts[3]);
      if (pts.length === 2) segs.push([pts[0], pts[1]]);
      void edge;
    }
  }
  return segs;
}
function cellIdx(k, i, j) {
  return [
    [i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1],
  ][k];
}

// ---- Casimir 数字化上边界 ----
const cas = [
  [-15, 3.890], [-10, 1.138], [-5, -1.614], [-2, -3.265],
  [-1, -3.816], [0, -4.366], [1, -4.916], [2, -5.467],
];

// ---- SVG ----
const W = 760, H = 620;
const ML = 74, MR = 20, MT = 26, MB = 58;
const sx = (x) => ML + ((x - XMIN) / (XMAX - XMIN)) * (W - ML - MR);
const sy = (y) => MT + ((YMAX - y) / (YMAX - YMIN)) * (H - MT - MB);

function path(segs) {
  return segs.map(([a, b]) => `M${sx(a[0]).toFixed(1)},${sy(a[1]).toFixed(1)}L${sx(b[0]).toFixed(1)},${sy(b[1]).toFixed(1)}`).join("");
}

const elSegs = contour(elOK);
const plSegs = contour(plOK);
const viSegs = contour(viable);

// 可行区与 Casimir 区的关系：统计可行格点中有多少落在 Casimir 边界以下。
function casUpper(x) {
  for (let k = 0; k < cas.length - 1; k++) {
    const [x0, y0] = cas[k], [x1, y1] = cas[k + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) * (y1 - y0)) / (x1 - x0);
  }
  if (x < cas[0][0]) return cas[0][1];
  return cas[cas.length - 1][1];
}
let nViable = 0, nViableInCas = 0;
for (let i = 0; i < NX; i++) {
  for (let j = 0; j < NY; j++) {
    if (!viable(i, j)) continue;
    nViable++;
    if (xs[i] <= 2 && xs[i] >= -15 && ys[j] <= casUpper(xs[i])) nViableInCas++;
  }
}

// Casimir 多边形（上边界 + 下沿 y=-10）
let casPoly = cas.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" ");
casPoly += ` ${sx(2).toFixed(1)},${sy(-10).toFixed(1)} ${sx(-15).toFixed(1)},${sy(-10).toFixed(1)}`;

// 轴刻度
function ticks(min, max, step) {
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(v);
  return out;
}
const xticks = ticks(XMIN, XMAX, 5);
const yticks = ticks(YMIN, YMAX, 5);

let xtickSvg = "";
for (const v of xticks) {
  if (v === 0) continue;
  xtickSvg += `<line x1="${sx(v)}" y1="${sy(YMIN)}" x2="${sx(v)}" y2="${sy(YMIN) + 5}" stroke="#333" stroke-width="1"/>`;
  xtickSvg += `<text x="${sx(v)}" y="${sy(YMIN) + 20}" font-size="13" text-anchor="middle" fill="#333">${v}</text>`;
}
let ytickSvg = "";
for (const v of yticks) {
  ytickSvg += `<line x1="${sx(XMIN)}" y1="${sy(v)}" x2="${sx(XMIN) - 5}" y2="${sy(v)}" stroke="#333" stroke-width="1"/>`;
  ytickSvg += `<text x="${sx(XMIN) - 9}" y="${sy(v) + 4}" font-size="13" text-anchor="end" fill="#333">${v}</text>`;
}

const candX = -1, candY = -6;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica,Arial,sans-serif">
<rect width="${W}" height="${H}" fill="#ffffff"/>
<rect x="${ML}" y="${MT}" width="${W - ML - MR}" height="${H - MT - MB}" fill="#f7f8fa" stroke="#999" stroke-width="1"/>
<!-- Casimir 排除区 -->
<polygon points="${casPoly}" fill="#f6a9c0" fill-opacity="0.85" stroke="#d6336c" stroke-width="1.2"/>
<!-- 网格线 -->
${xticks.filter((v) => v !== 0).map((v) => `<line x1="${sx(v)}" y1="${sy(YMAX)}" x2="${sx(v)}" y2="${sy(YMIN)}" stroke="#e5e7eb" stroke-width="1"/>`).join("")}
${yticks.map((v) => `<line x1="${sx(XMIN)}" y1="${sy(v)}" x2="${sx(XMAX)}" y2="${sy(v)}" stroke="#e5e7eb" stroke-width="1"/>`).join("")}
<!-- 电极隐藏线 (a_el = 1e-15) -->
<path d="${path(elSegs)}" fill="none" stroke="#1c7ed6" stroke-width="2.2"/>
<!-- 等离子体可探测线 (a_pl = 1e-15) -->
<path d="${path(plSegs)}" fill="none" stroke="#e8590c" stroke-width="2.2"/>
<!-- 可行区边界 -->
<path d="${path(viSegs)}" fill="none" stroke="#2f9e44" stroke-width="2.6" stroke-dasharray="6 4"/>
<!-- 候选点 -->
<circle cx="${sx(candX)}" cy="${sy(candY)}" r="5" fill="#000" stroke="#fff" stroke-width="1.5"/>
${xtickSvg}
${ytickSvg}
<text x="${ML + (W - ML - MR) / 2}" y="${H - 16}" font-size="15" text-anchor="middle" fill="#111">log₁₀(M_c / m_Pl)</text>
<text x="18" y="${MT + (H - MT - MB) / 2}" font-size="15" text-anchor="middle" fill="#111" transform="rotate(-90 18 ${MT + (H - MT - MB) / 2})">log₁₀(Λ / eV)</text>
<!-- 图例 -->
<g transform="translate(${ML + 14}, ${MT + 12})">
  <rect x="0" y="0" width="252" height="112" fill="#ffffff" fill-opacity="0.92" stroke="#ccc"/>
  <rect x="10" y="12" width="22" height="12" fill="#f6a9c0" stroke="#d6336c"/>
  <text x="40" y="22" font-size="13" fill="#222">Casimir exclusion (digitized)</text>
  <line x1="10" y1="42" x2="32" y2="42" stroke="#1c7ed6" stroke-width="2.5"/>
  <text x="40" y="46" font-size="13" fill="#222">electrode hidden: a_el = 10⁻¹⁵</text>
  <line x1="10" y1="66" x2="32" y2="66" stroke="#e8590c" stroke-width="2.5"/>
  <text x="40" y="70" font-size="13" fill="#222">plasma visible: a_pl = 10⁻¹⁵</text>
  <line x1="10" y1="90" x2="32" y2="90" stroke="#2f9e44" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="40" y="94" font-size="13" fill="#222">viable (both, outside Casimir)</text>
</g>
</svg>`;

mkdirSync(join(HERE, "paper", "figs"), { recursive: true });
writeFileSync(join(HERE, "paper", "figs", "fig6_parameter_space.svg"), svg);

// ---- 关键点校验 ----
const checks = [
  [-1, -6, "候选窗口 (M_c=0.1 m_Pl, Λ=1e-6 eV)"],
  [-1, -4, "Casimir 上边界附近"],
  [-1, -2, "暗能量尺度 Λ=2.4 meV"],
  [-3, -4, "更高 M_c 对照"],
];
const checkRows = checks
  .map(([x, y, name]) => {
    const p = evalPoint(x, y);
    return `| ${name} | ${x} | ${y} | ${p.dRel.toExponential(2)} | ${p.dRpl.toExponential(2)} | ${p.a_el.toExponential(2)} | ${p.a_pl.toExponential(2)} | ${p.lambdaVacM.toExponential(2)} |`;
  })
  .join("\n");

const doc = `# 参数空间模拟：n=1 chameleon 的 (M_c, Λ) 排除图

由 **parameter-space.mjs** 生成。势 $V=\\Lambda^5/\\phi$，$A=e^{\\beta\\phi/M_{\\rm Pl}}$，$\\beta=M_{\\rm Pl}/M_c$。对 $(M_c,\\Lambda)$ 平面逐点计算：

- **电极残余** $a_{\\rm el}=2\\beta^2(\\Delta R/R)_{\\rm el}\\,a_N^{\\rm el}$（10 kg、0.3 m 铜电极，$a_N=7.4\\times10^{-9}$ m/s$^2$）；
- **等离子体信号** $a_{\\rm pl}=2\\beta^2(\\Delta R/R)_{\\rm pl}\\,a_N^{\\rm pl}$（1 m$^3$ 铜等离子体，$a_N=7.8\\times10^{-17}$ m/s$^2$）；
- 两者都乘 Yukawa 范围抑制 $(1+m_{\\rm vac}r)e^{-m_{\\rm vac}r}$（$r=0.3$ m，$m_{\\rm vac}$ 为真空质量）。

薄壳因子 $(\\Delta R/R)=(\\phi_{\\rm bg}-\\phi_{\\rm c})/(6\\beta M_{\\rm Pl}\\Phi_N)$，饱和于 1。阈值 $10^{-15}$ m/s$^2$。

## 关键点

| 点 | $x$ | $y$ | $(\\Delta R/R)_{\\rm el}$ | $(\\Delta R/R)_{\\rm pl}$ | $a_{\\rm el}$ | $a_{\\rm pl}$ | $\\lambda_{\\rm vac}$ (m) |
|---|---|---|---|---|---|---|---|
${checkRows}

## 读法

- 蓝线 = 电极隐藏线（$a_{\\rm el}=10^{-15}$）：**左上方**电极残余低于阈值。
- 橙线 = 等离子体可探测线（$a_{\\rm pl}=10^{-15}$）：**下方**等离子体信号高于阈值（$\\Lambda$ 低 → 等离子体侧薄壳因子接近 1）。
- 两条线夹出的带 = “电极隐藏且等离子体可见”的可行业；绿色虚线是它的边界。
- 但这个可行业**整体落在粉色 Casimir 排除区内部**（已发表约束，数字化自 arXiv:2405.14638 Fig.1b）。在扫描网格上，可行业共 ${nViable} 个格点，其中 ${((100 * nViableInCas) / nViable).toFixed(1)}% 落在 Casimir 边界以下。候选点 $(x,y)=(-1,-6)$ 在带内、也在粉色区内。
- 结论：**n=1 chameleon 在标准模型耦合下没有可观测窗口**——不是调参能解决的，必须换势或换耦合（见 ROADMAP.md）。

## 复算

\\\`\\\`\\\`sh
node experiments/guf-plasma/parameter-space.mjs
\\\`\\\`\\\`
`;

writeFileSync(join(HERE, "results-paramspace.md"), doc);
console.log("aN_el=", aN_el.toExponential(2), "aN_pl=", aN_pl.toExponential(2));
console.log("electrode hidden contour segments:", elSegs.length);
console.log("plasma visible contour segments:", plSegs.length);
console.log("viable contour segments:", viSegs.length);
console.log(`viable cells: ${nViable} total, ${nViableInCas} inside Casimir region (${((100 * nViableInCas) / nViable).toFixed(1)}%)`);
console.log(checkRows);
console.log("wrote fig6_parameter_space.svg + results-paramspace.md");
