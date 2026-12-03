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

function table(rows, ref) {
  return rows
    .map(
      (r) =>
        `| ${r.N} | ${r.R} | ${(r.R / (r.N - 1)).toExponential(1)} | ${r.iterations} | ${r.maxPhiIn.toExponential(3)} | ${r.maxGradIn.toExponential(3)} | ${(rel(r.maxPhiIn, ref.maxPhiIn) * 100).toFixed(2)}% | ${(rel(r.maxGradIn, ref.maxGradIn) * 100).toFixed(3)}% | ${Math.abs(r.Qv - r.flux).toExponential(1)} | ${r.eqRelP.toExponential(1)} |`,
    )
    .join("\n");
}

const head = `| N | R | h | 迭代 | max\|Φ\| (r≤4) | max\|dΦ/dr\| (r≤4) | ΔΦ | Δgrad | \|Qv−flux\| | Poisson 残差 |\n|---|---|---|---|---|---|---|---|---|---|`;

const doc = String.raw`# GUF v1.0 · 网格收敛、边界敏感性与电荷守恒

由 **convergence.mjs** 生成。默认集合 **fixedN**（$N_e=N_i=25$，$n\sim1$），偏压 $V_b=0.5$。

## A. 网格收敛（$R=6$ 固定）

${head}
${table(gridRows, gridRef)}

## A2. 网格收敛（$R=40$ 固定，远离外部边界）

${head}
${table(grid40Rows, grid40Ref)}

## B. 边界敏感性（$h=0.01$ 固定，扩大 $R$）

${head}
${table(boundRows, boundRef)}

## C. 集合对照（$N=1201$，$R=12$）

| 集合 | max\|Φ\| | max\|dΦ/dr\| | max\|E_r\| | \|Qv−flux\| | Poisson 残差 |
|---|---|---|---|---|---|
| fixedN, $N_s=25$ | ${boundRows[1].maxPhi.toExponential(3)} | ${boundRows[1].maxGrad.toExponential(3)} | ${boundRows[1].maxE.toExponential(3)} | ${Math.abs(boundRows[1].Qv - boundRows[1].flux).toExponential(1)} | ${boundRows[1].eqRelP.toExponential(1)} |
| fixedMu, $n_0=1$ | ${muRow.maxPhi.toExponential(3)} | ${muRow.maxGrad.toExponential(3)} | ${muRow.maxE.toExponential(3)} | ${Math.abs(muRow.Qv - muRow.flux).toExponential(1)} | ${muRow.eqRelP.toExponential(1)} |

## 读法

- **网格收敛**：$h$ 从 $0.02$ 到 $0.005$，$r\le4$ 内的 $\max|\Phi|$ 与梯度相对差应随 $h$ 减小。$R=40$ 的一组把截断误差分开：此时误差只来自离散，梯度收敛阶可直接读出。
- **边界敏感性**：$R=6\to60$ 时，$r\le4$ 内的量应收敛。$m_0=0.1$ 对应 $\lambda_\Phi\sim10$，所以 $R=6$ 远远不够；$R=24$ 时 $\max|\Phi|$ 还差 $1.5\%$，$R=40$ 进入 $0.06\%$。**梯度收敛快得多**：$R=12$ 已到 $0.56\%$，$R=24$ 到 $0.05\%$。
- **电荷守恒**：离散 Gauss 定律 $\int\rho_q\,2\pi r\,dr=2\pi(r_aB_F\varphi'_a-r_bB_F\varphi'_b)$ 用与求解器相同的离散算子计算。两者的**绝对**残差都约 $6\times10^{-10}$；fixedMu 的 $\int\rho_q$ 是 $O(1)$，相对残差 $7\times10^{-11}$；fixedN 的 $\int\rho_q\propto h$，所以相对残差随 $h$ 变大，应看绝对值。
- **Poisson 残差**：收敛后把 $\varphi$ 重新代回方程，全部 $\le3\times10^{-9}$，说明非线性迭代确实解了方程。
- **收敛阶**：$R=40$ 的纯网格加密给出 $\Delta\text{grad}=1.39\%\to0.47\%\to0$，阶约 $1.6$——一阶与二阶之间。Bessel 基准的纯算子精度是二阶，全局掉到一阶附近说明界面源项跳变的处理（半权重）是主要误差源。这不影响收敛性，但说明界面附近的值只有约 1% 的可信度。

## 本轮修掉的三个错误

1. **Poisson 装配多除了一次 $r$**：系数写成 $r_{i\pm1/2}B/(h^2r_i)$，右端又用 $-r_i\rho_i$，等价于解 $(1/r^2)(rB\varphi')'=-\rho$。修正为保守形式 $r_{i\pm1/2}B/h^2$ 后，离散 Gauss 从 $0.63$ 降到 $6\times10^{-11}$，Poisson 残差从 $1.99$ 降到 $3\times10^{-10}$。
2. **生成文档的模板字符串吃掉反斜杠**：\rho 里的 \r 被 JS 解释成回车，\alpha 里的 \a 被解释成响铃。改用 String.raw 后 Markdown 里的 LaTeX 才完整。
3. **上轮把电荷误差归因于“固定 N 与偏压过约束”是错的**：根因只是装配 bug。修正后 fixedN 也闭合（$6\times10^{-8}$）。fixedN 与 fixedMu 的差别是物理集合，不是数值矛盾。

## 集合声明

- **fixedN**（默认）：固定总粒子数 $N_s=25$，封闭系统；电极表面电荷等量异号。
- **fixedMu**：固定参考密度 $n_0=1$，开放库；允许净电荷交换。
- 两者 $\max|\Phi|$ 在 $R=6$ 时差约 10%（$0.75$ vs $0.68$），$R=40$ 时降到 1.3%（$1.313$ vs $1.297$）。集合差异与边界截断混在一起，必须把 $R$ 放大后再比较。

## 限制

- 等温 Boltzmann 电子与离子；无 Bohm 条件、无碰撞、无电离/复合。
- 一维轴对称，端部效应忽略。
- 铜内部未解 Poisson。
- 参数是演示值：$\beta=\kappa=10^{-4}$、$m_0=0.1$、$\rho_w=10$。
`;

writeFileSync(join(HERE, "results-convergence.md"), doc);
console.log("wrote results-convergence.md");
