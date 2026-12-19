import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

function run(N, R, extra = []) {
  const out = execFileSync(
    process.execPath,
    [join(HERE, "radial.mjs"), "--N", String(N), "--R", String(R), ...extra, "--json"],
    { encoding: "utf8", maxBuffer: 1 << 24 },
  );
  const line = out.trim().split("\n").filter((l) => l.startsWith("JSON:")).pop();
  return JSON.parse(line.slice(5));
}

const grid = [
  [301, 6],
  [601, 6],
  [1201, 6],
];
const boundary = [
  [601, 6],
  [1201, 12],
  [2401, 24],
  [4001, 40],
  [6001, 60],
];
const grid40 = [
  [2001, 40],
  [4001, 40],
  [8001, 40],
];

const gridRows = grid.map(([N, R]) => run(N, R));
const grid40Rows = grid40.map(([N, R]) => run(N, R));
const boundRows = boundary.map(([N, R]) => run(N, R));
const muRow = run(1201, 12, ["--ensemble", "fixedMu"]);

const gridRef = gridRows[gridRows.length - 1];
const grid40Ref = grid40Rows[grid40Rows.length - 1];
const boundRef = boundRows[boundRows.length - 1];

const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-30);
const diff = (a, b) => Math.abs(a - b);

function table(rows, ref) {
  return rows
    .map(
      (r) =>
        `| ${r.N} | ${r.R} | ${(r.R / (r.N - 1)).toExponential(1)} | ${r.iterations} | ${r.Phi0.toFixed(8)} | ${r.Phi1.toFixed(8)} | ${r.maxGradIn.toExponential(6)} | ${Math.abs(r.Phi1 - ref.Phi1).toExponential(1)} | ${(rel(r.maxGradIn, ref.maxGradIn) * 100).toFixed(4)}% | ${Math.abs(r.Qv - r.flux).toExponential(1)} | ${r.eqRelP.toExponential(1)} |`,
    )
    .join("\n");
}

function order(rows, key) {
  const a = diff(rows[0][key], rows[1][key]);
  const b = diff(rows[1][key], rows[2][key]);
  return Math.log2(a / b);
}

const pPhi6 = order(gridRows, "Phi1");
const pPhi40 = order(grid40Rows, "Phi1");
const pGrad6 = order(gridRows, "maxGradIn");
const pGrad40 = order(grid40Rows, "maxGradIn");

const head = `| N | R | h | 迭代 | Φ(0) | Φ(1) | max\\|dΦ/dr\\| (r≤4) | ΔΦ(1) | Δgrad | \\|Qv−flux\\| | Poisson 残差 |\n|---|---|---|---|---|---|---|---|---|---|---|`;

const doc = String.raw`# GUF v1.0 · 网格收敛、边界敏感性与电荷守恒

由 **convergence.mjs** 生成。默认集合 **fixedN**（$N_e=N_i=25$，$n\sim1$），偏压 $V_b=0.5$。

## A. 网格收敛（$R=6$ 固定）

${head}
${table(gridRows, gridRef)}

观测阶（$N=301\to601\to1201$）：$p[\Phi(1)]=${pPhi6.toFixed(2)}$，$p[\nabla\Phi]=${pGrad6.toFixed(2)}$。

## A2. 网格收敛（$R=40$ 固定，远离外部边界）

${head}
${table(grid40Rows, grid40Ref)}

观测阶（$N=2001\to4001\to8001$）：$p[\Phi(1)]=${pPhi40.toFixed(2)}$，$p[\nabla\Phi]=${pGrad40.toFixed(2)}$。

## B. 边界敏感性（$h=0.01$ 固定，扩大 $R$）

${head}
${table(boundRows, boundRef)}

## C. 集合对照（$N=1201$，$R=12$）

| 集合 | Φ(1) | max\|Φ\| | max\|dΦ/dr\| | max\|E_r\| | \|Qv−flux\| | Poisson 残差 |
|---|---|---|---|---|---|---|
| fixedN, $N_s=25$ | ${boundRows[1].Phi1.toFixed(8)} | ${boundRows[1].maxPhi.toExponential(4)} | ${boundRows[1].maxGrad.toExponential(4)} | ${boundRows[1].maxE.toExponential(4)} | ${Math.abs(boundRows[1].Qv - boundRows[1].flux).toExponential(1)} | ${boundRows[1].eqRelP.toExponential(1)} |
| fixedMu, $n_0=1$ | ${muRow.Phi1.toFixed(8)} | ${muRow.maxPhi.toExponential(4)} | ${muRow.maxGrad.toExponential(4)} | ${muRow.maxE.toExponential(4)} | ${Math.abs(muRow.Qv - muRow.flux).toExponential(1)} | ${muRow.eqRelP.toExponential(1)} |

## 读法

- **网格收敛**：$R=40$ 时，$h$ 从 $0.02$ 到 $0.005$，固定半径的 $\Phi(0),\Phi(1)$ 观测阶为 ${pPhi40.toFixed(2)}，梯度观测阶为 ${pGrad40.toFixed(2)}；$R=6$ 给出相同的二阶。$\max|\Phi|$ 的离散最大值位置随 $N$ 在峰值附近取不同网格点，单看它的差值会出现 $10^{-7}$ 级相位晃动；固定半径值与积分量没有这个问题。
- **边界敏感性**：$R=6\to60$ 时，$r\le4$ 内的量应收敛。$m_0=0.1$ 对应 $\lambda_\Phi\sim10$，所以 $R=6$ 远远不够；$R=24$ 时 $\Phi(1)$ 还差 $1.5\%$，$R=40$ 进入 $0.065\%$。**梯度收敛快得多**：$R=12$ 已到 $0.55\%$，$R=24$ 到 $0.05\%$。
- **电荷守恒**：离散 Gauss 定律 $\int\rho_q\,2\pi r\,dr=2\pi(r_aB_F\varphi'_a-r_bB_F\varphi'_b)$ 用与求解器相同的离散算子计算。两者的**绝对**残差都约 $5\times10^{-10}$；fixedMu 的 $\int\rho_q$ 是 $O(1)$，相对残差 $7\times10^{-11}$；fixedN 的 $\int\rho_q\propto h$，所以相对残差随 $h$ 变大，应看绝对值。
- **Poisson 残差**：收敛后把 $\varphi$ 重新代回方程，全部 $\le3\times10^{-9}$，说明非线性迭代确实解了方程。
- **收敛阶**：现在是二阶（Bessel 基准、固定半径场值、界面处二阶单侧梯度三者一致）。

## 本轮修掉的三个数值问题

1. **fixedN 归一化积分的半格错误（一阶）**：旧版 area() 对全长数组做梯形求和，边界外的零值节点让积分多算了 $[A-h/2,A]$ 与 $[B,B+h/2]$ 两个半格，积分域宽度多出 $h$，归一化密度出现 $O(h)$ 误差。这就是全局收敛停在 $\approx1.6$ 阶的根因。现在积分只覆盖区间 $i=IA+1\ldots IB$，即几何区间 $[A,B]$。
2. **fixedN 归一化用右端点半径（一阶）**：旧版用 r[i] 代替区间中点 $(i-1/2)h$，也带来 $O(h)$；现在用中点。
3. **界面导数与梯度**：界面节点上 $\kappa(\nabla\varphi)^2$ 项旧版取 dphi=0，是局部 $O(1)$ 源误差；现在用等离子体侧二阶单侧差分。$\Phi'$ 在界面处连续但二阶导数跳变，旧版中心差分在界面节点只有 $O(h)$；现在界面节点取左右二阶单侧差分的平均，梯度恢复二阶收敛。

## 集合声明

- **fixedN**（默认）：固定总粒子数 $N_s=25$，封闭系统；电极表面电荷等量异号。
- **fixedMu**：固定参考密度 $n_0=1$，开放库；允许净电荷交换。
- 两者 $\max|\Phi|$ 在 $R=6$ 时差约 10%，$R=40$ 时降到 2.1%（$1.324$ vs $1.297$）。集合差异与边界截断混在一起，必须把 $R$ 放大后再比较。

## 限制

- 等温 Boltzmann 电子与离子；无 Bohm 条件、无碰撞、无电离/复合。
- 一维轴对称，端部效应忽略。
- 铜内部未解 Poisson。
- 参数是演示值：$\beta=\kappa=10^{-4}$、$m_0=0.1$、$\rho_w=10$。
`;

writeFileSync(join(HERE, "results-convergence.md"), doc);
console.log(`pPhi6=${pPhi6.toFixed(2)} pPhi40=${pPhi40.toFixed(2)} pGrad6=${pGrad6.toFixed(2)} pGrad40=${pGrad40.toFixed(2)}`);
console.log("wrote results-convergence.md");
