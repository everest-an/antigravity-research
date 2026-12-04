// 曲速负能量参数扫描：有没有任何 (R, v, δ) 组合能把差距压到实验室量级？
// 能量：E = -(v^2/12) ∫(f')^2 r^2 dr × c^4/G，f = 0.5(1 - tanh((r-R)/δ))
// 输出 results-warp-sweep.md

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const c = 299792458;
const G = 6.6743e-11;
const C4_G = Math.pow(c, 4) / G;

function warpEnergy(R, delta, v) {
  const beta = v / c;
  const N = 120000;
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
  return -(beta * beta / 12) * I * C4_G;
}

// 实验室上限：1 nm Casimir 堆（乐观纸面值）
const E_CAS = 4.33e8;

const Rs = [1e-3, 1e-2, 0.1, 1, 10, 100];
const RsSmall = [1e-3, 1e-6, 1e-9, 1e-12, 1e-15, 1e-17];
const vs = [1, 10, 100, 1e3, 1e4, 2e4]; // m/s
const fracs = [0.01, 0.03, 0.1, 0.3, 1]; // δ/R

const best = [];
for (const R of Rs) {
  let bestE = Infinity;
  let bestV = 0;
  let bestF = 0;
  for (const v of vs) {
    for (const f of fracs) {
      const E = Math.abs(warpEnergy(R, f * R, v));
      if (E < bestE) {
        bestE = E;
        bestV = v;
        bestF = f;
      }
    }
  }
  best.push({ R, v: bestV, f: bestF, E: bestE, gap: bestE / E_CAS });
}

const fmt = (x) => {
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  const m = x / Math.pow(10, e);
  return `${m.toFixed(2)}\\times10^{${e}}`;
};

const rows = best
  .map(
    (b) =>
      `| $${fmt(b.R)}$ | ${b.v} | ${b.f} | $${fmt(b.E)}$ | $${fmt(b.gap)}$ |`,
  )
  .join("\n");

// 固定 v=1 m/s、δ=R 的 R 扫描，展示“越小越好”的极限
const rRows = RsSmall.map((R) => {
  const E = Math.abs(warpEnergy(R, R, 1));
  return `| $${fmt(R)}$ | $${fmt(E)}$ | $${fmt(E / E_CAS)}$ |`;
}).join("\n");

const doc = String.raw`# 曲速负能量：参数扫描

由 **warp-sweep.mjs** 生成。问题：有没有任何 $(R,v,\delta)$ 组合，能把负能量需求压到 Casimir 层叠的 $4.3\times10^8$ J 量级？

## 1. 每个半径下的最优组合

扫 $R\in[10^{-3},10^2]$ m、$v\in[1,2\times10^4]$ m/s、$\delta/R\in[0.01,1]$，取每个 $R$ 下 $|E|$ 最小的点：

| $R$ (m) | 最优 $v$ (m/s) | 最优 $\delta/R$ | 最小 $|E|$ (J) | 差距 |
|---|---|---|---|---|
${rows}

**结论：** 最小差距仍在 $10^{14}$ 以上（$R=1$ mm、$v=1$ m/s、$\delta=R$）。扫描没有找到任何“工程角落”。

## 2. 固定 $v=1$ m/s、$\delta=R$ 的半径扫描

这是最省能量的配置（最慢、最厚壁）：

| $R$ (m) | $|E|$ (J) | 差距 |
|---|---|---|
${rRows}

能量随 $R$ 线性下降；要把 $|E|$ 降到 $10^8$ J，需要 $R\sim10^{-17}$ m（亚核尺度，约质子的百分之一）。那里经典广义相对论已经失效，不能拿来设计飞行器。

## 3. 读法

- 曲速能量 $E\propto v^2 R$（厚壁极限），所以降低 $v$ 和 $R$ 都有效；
- 但 $v$ 已经取到 1 m/s，$R$ 取到 1 mm，差距仍是 $10^{14}$；
- 继续降到 $R\sim10^{-17}$ m 才可能接近实验室上限，但那里广义相对论的经典描述已经失效；
- 所以问题不是“参数没调好”，是负能量的量级本身。

## 4. 复算

${"```"}sh
node warp-sweep.mjs
${"```"}
`;

writeFileSync(join(HERE, "results-warp-sweep.md"), doc);
console.log(rows);
console.log("wrote results-warp-sweep.md");
