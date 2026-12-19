// e+e- temperature scan: trace sign flip vs total-field sign flip
// Calls radial.mjs --comp ee for a list of T (Te=Ti=T, m_e=1).
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const Ts = [0.1, 0.25, 0.5, 0.6667, 1.0, 1.5, 2.0, 2.5, 3.0, 3.25, 3.4, 3.44, 3.45, 3.46, 3.47, 3.5, 4.0, 5.0, 6.0];

function run(T) {
  const out = execFileSync(
    process.execPath,
    [join(HERE, "radial.mjs"), "--N", "2001", "--R", "20", "--comp", "ee", "--Te", String(T), "--Ti", String(T), "--json"],
    { encoding: "utf8", maxBuffer: 1 << 24 },
  );
  const line = out.trim().split("\n").filter((l) => l.startsWith("JSON:")).pop();
  return JSON.parse(line.slice(5));
}

const rows = Ts.map((T) => ({ T, ...run(T) }));

let Tc = NaN;
for (let i = 1; i < rows.length; i++) {
  if (rows[i - 1].Phi0 < 0 && rows[i].Phi0 >= 0) {
    const a = rows[i - 1];
    const b = rows[i];
    Tc = a.T + (b.T - a.T) * (-a.Phi0) / (b.Phi0 - a.Phi0);
    break;
  }
}

const table = rows
  .map(
    (r) =>
      `| ${r.T} | ${(1 - 1.5 * r.T).toExponential(2)} | ${r.maxPhi.toExponential(3)} | ${r.Phi0.toExponential(3)} | ${r.Phi0 < 0 ? "−" : "+"} | ${r.maxGrad.toExponential(3)} |`,
  )
  .join("\n");

const doc = String.raw`# e⁺e⁻ 温度扫描：迹的零点 vs 场的零点

由 ee-scan.mjs 生成。参数：$N=2001$，$R=20$ m，fixedN（$N_e=N_i=25$），$V_b=0.5$，$\beta=\kappa=10^{-4}$，$m_e=1$，$T_e=T_i=T$。

迹的解析式（每个物种）：$T_{\rm pl}=-n(m-\tfrac32T)$，零点是 $T=\tfrac23m_e=0.6667$。

| $T$ | $m-\tfrac32T$ | $\max|\Phi|$ | $\Phi(0)$ | sign | $\max|d\Phi/dr|$ |
|---|---|---|---|---|---|
${table}

## 读法

- $T<\tfrac23$：$m-\tfrac32T>0$，等离子体源为正；
- $T=\tfrac23$：迹的解析零点；
- $T>\tfrac23$：等离子体源变负；
- 但**总场 $\Phi(0)$ 的零点在 $T\approx${Tc.toFixed(3)}$**（线性插值于最后负点与首个正点之间），不是 $0.667$。原因是铜壁的源（正）给了一个正偏置；总场是“壁 + 等离子体”的和，零点被推到更高的 $T$。

所以：

- “电荷对称 ≠ 源为零”仍然成立；
- 但“$T=2m/3$ 时总场变号”是错的：那是**迹**的零点，不是器件里**场**的零点；
- 只有把铜壁去掉（用等离子体自身作边界）才能看到 $T=2m/3$ 的场零点。
`;

writeFileSync(join(HERE, "results-ee-scan.md"), doc);
console.log(`Tc=${Tc.toFixed(3)}`);
console.log(table);
console.log("wrote results-ee-scan.md");
