// 负能量工程账本的数值计算
// 1) Casimir 层叠：能量面密度、压力、1 m 高堆的总能量、屈服强度检查
// 2) Alcubierre 泡：tanh 壁面，数值积分能量
// 3) 虫洞/反重力目标值
// 输出 results-negative-energy.md

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const hbar = 1.054571817e-34;
const c = 299792458;
const G = 6.6743e-11;
const PI = Math.PI;
const C4_G = Math.pow(c, 4) / G; // J/m

// ---------- Casimir ----------
function casimir(d) {
  const E_A = -(PI * PI * hbar * c) / (720 * Math.pow(d, 3)); // J/m^2
  const P = -(PI * PI * hbar * c) / (240 * Math.pow(d, 4)); // Pa
  return { E_A, P };
}

const spacings = [1e-9, 3e-9, 1e-8, 1e-7];
const H = 1; // m
const casimirRows = spacings.map((d) => {
  const { E_A, P } = casimir(d);
  const layers = H / d;
  const E_stack = E_A * layers; // J for 1 m^2 area
  return { d, E_A, P, layers, E_stack };
});

// ---------- Alcubierre warp bubble ----------
// f(r) = 0.5 (1 - tanh((r-R)/delta))
// f'(r) = -1/(2 delta) sech^2((r-R)/delta)
// E = -(v^2/12) ∫ f'^2 r^2 dr  (G=c=1), then × c^4/G
function warpEnergy(R, delta, v) {
  const beta = v / c;
  const N = 400000;
  const rmax = R + 25 * delta;
  const dr = rmax / N;
  let I = 0;
  for (let i = 0; i < N; i++) {
    const r = (i + 0.5) * dr;
    const x = (r - R) / delta;
    const sech2 = 1 / Math.pow(Math.cosh(x), 2);
    const fp = -0.5 / delta * sech2;
    I += fp * fp * r * r * dr;
  }
  const Egeom = -(beta * beta / 12) * I; // m
  return { E: Egeom * C4_G, I, beta };
}

const R = 10;
const deltas = [0.1, 1, 10, 100]; // m
const speeds = [2e4, 0.01 * c, 0.1 * c];
const warpRows = [];
for (const delta of deltas) {
  for (const v of speeds) {
    const w = warpEnergy(R, delta, v);
    warpRows.push({ delta, v, E: w.E });
  }
}

// ---------- 目标值 ----------
const wormhole = (b) => -C4_G * b; // J
const antigravity = (rho) => -rho * c * c * 1; // 1 m^3, J
const rhoWD = 1e9; // kg/m^3
const rhoNS = 1e17; // kg/m^3

// ---------- 输出 ----------
const fmt = (x) => {
  if (x === 0) return "0";
  const s = x < 0 ? "-" : "";
  const a = Math.abs(x);
  const e = Math.floor(Math.log10(a));
  const m = a / Math.pow(10, e);
  return `${s}${m.toFixed(2)}\\times10^{${e}}`;
};

const casimirTable = casimirRows
  .map(
    (r) =>
      `| ${(r.d * 1e9).toFixed(0)} nm | $${fmt(r.E_A)}$ | $${fmt(r.P)}$ | $${fmt(r.P / 1e9)}$ | $${fmt(r.layers)}$ | $${fmt(r.E_stack)}$ |`,
  )
  .join("\n");

const warpTable = warpRows
  .map(
    (r) =>
      `| ${r.delta} | ${(r.v / 1000).toFixed(0)} km/s (${(r.v / c).toExponential(1)}c) | $${fmt(r.E)}$ |`,
  )
  .join("\n");

const E_cas = casimirRows[0].E_stack;
const gap = (target) => Math.abs(target) / Math.abs(E_cas);

const doc = String.raw`# 负能量账本：数值结果

由 **negative-energy.mjs** 生成。Casimir 用理想平行板公式；曲速用 tanh 壁面的 Alcubierre 能量积分。所有数都是量级，不含材料响应、粗糙度、量子不等式的时间限制。

## 1. Casimir 层叠

1 m² 面积、1 m 高的层叠（层数 $=1/d$）：

| 间距 $d$ | $E/A$ (J/m²) | 压力 (Pa) | 压力 (GPa) | 层数 | 总能量 (J) |
|---|---|---|---|---|---|
${casimirTable}

读法：

- 1 nm 时压力 $1.3$ GPa，已超过普通钢的屈服强度（~0.5 GPa）；层叠会被压垮。
- 10 nm 时压力 0.13 MPa，结构可支撑，但 1 m 高堆的总能量只有 $4\times10^4$ J。
- 所以“实验室上限”取 $10^8$ J 已经是乐观的纸面值（1 nm、理想板、无粗糙度）。

## 2. Alcubierre 泡（$R=10$ m）

$$E=-\frac{v^2}{12}\int (f')^2 r^2\,dr\;\times\;\frac{c^4}{G}.$$

| 壁厚 $\delta$ (m) | 速度 | 总负能量 (J) |
|---|---|---|
${warpTable}

读法：

- 能量随 $1/\delta$ 增长：壁越薄，梯度越陡，负能量越大。
- 即使 $\delta=100$ m（极厚壁），20 km/s 仍需要 $10^{34}$ J 量级。
- 薄壳把系数降 $10^8$，但基准是 $10^{36}$–$10^{37}$ J；降完仍是 $10^{28}$–$10^{29}$ J。

## 3. 目标值

| 目标 | 公式 | 数值 (J) |
|---|---|---|
| 虫洞，$b=1$ m | $c^4b/G$ | $${fmt(wormhole(1))}$ |
| 虫洞，$b=10$ m | $c^4b/G$ | $${fmt(wormhole(10))}$ |
| 反重力，白矮星密度，1 m³ | $\rho c^2 V$ | $${fmt(antigravity(rhoWD))}$ |
| 反重力，中子星密度，1 m³ | $\rho c^2 V$ | $${fmt(antigravity(rhoNS))}$ |

## 4. 差距（以 Casimir 1 nm 堆的 $10^8$ J 为上限）

| 目标 | 差距 |
|---|---|
| 反重力（白矮星） | $${fmt(gap(antigravity(rhoWD)))}$ |
| 反重力（中子星） | $${fmt(gap(antigravity(rhoNS)))}$ |
| 曲速（20 km/s，$\delta=1$ m） | $${fmt(gap(warpEnergy(10, 1, 2e4).E))}$ |
| 曲速（$0.1c$，$\delta=1$ m） | $${fmt(gap(warpEnergy(10, 1, 0.1 * c).E))}$ |
| 虫洞（1 m） | $${fmt(gap(wormhole(1)))}$ |

## 5. 结论

数值积分确认了解析量级：

1. Casimir 层叠的**稳定**上限约 $10^4$–$10^8$ J（取决于间距与材料强度）。
2. 曲速/虫洞/反重力需要 $10^{26}$–$10^{44}$ J。
3. 差距 $10^{17}$–$10^{35}$ 个数量级；按单器件算是 $10^{26}$–$10^{44}$。
4. 这不是“优化壁厚”能解决的：$1/\delta$ 只改变系数，不改变指数。

## 6. 复算

${"```"}sh
node negative-energy.mjs
${"```"}
`;

writeFileSync(join(HERE, "results-negative-energy.md"), doc);
console.log(casimirTable);
console.log(warpTable);
console.log("wrote results-negative-energy.md");
