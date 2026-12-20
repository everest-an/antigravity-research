// Asymmetry test for kinetic screening mechanisms, using the 2026 classification of
// Sirera, Baker, Hallam & Naidoo (PRD 114, 064028 (2026), arXiv:2605.04154):
//   F5/FN ~ (r/r_star)^n  inside the screening radius r_star ~ M^q.
// For two sources (electrode mass M_el, plasma mass M_pl) at the same distance:
//   a_pl / a_el = (M_pl/M_el)^(1 - n q)   (both in the screened regime; same bound if the
//                                          plasma is outside its own radius).
// The GUF requirements a_el <= 1e-15 <= a_pl need a_pl > a_el strictly, i.e. n q > 1.
// Writes results-screening-asymmetry.md

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const M_EL = 10; // kg
const M_PL = 1e18 * 63.546 * 1.66054e-27; // 1 m^3 copper plasma, kg
const RATIO = M_PL / M_EL;

const rows = [
  ["无屏蔽 (unscreened)", 0, 0, "–"],
  ["Vainshtein（立方 Galileon）", 1.5, 1 / 3, "∝ μ^{1/3}"],
  ["K-mouflage, m = 2", 4 / 3, 1 / 2, "∝ μ^{1/2}"],
  ["K-mouflage, m = 10", 4 * 9 / 19, 1 / 2, "∝ μ^{1/2}"],
  ["K-mouflage, m → ∞", 2, 1 / 2, "∝ μ^{1/2}"],
  ["四阶 Galileon（非 luminal）", 2, 1 / 3, "∝ μ^{1/3}"],
  ["五阶 Galileon（非 luminal）", 2.25, 1 / 3, "∝ μ^{1/3}"],
  ["Phaedrus, n = 0.5", 0.5, 1, "∝ μ"],
  ["Phaedrus, n = 1（最大效率）", 1, 1, "∝ μ"],
];

const out = [];
const p = (s = "") => out.push(s);
p("# 动力学屏蔽能否做出“电极隐藏、等离子体可见”？");
p("");
p("由 **screening-asymmetry.mjs** 生成。用 2026 年 luminal Horndeski 屏蔽分类（Sirera, Baker, Hallam & Naidoo, PRD 114, 064028 (2026), arXiv:2605.04154, Table II）：");
p("在屏蔽半径内 $F_5/F_N \\sim (r/r_\\star)^n$，$r_\\star\\propto M^q$。");
p("对同一距离上的电极（$M_{\\rm el}=10$ kg）和等离子体（1 m$^3$，$M_{\\rm pl}=1.06\\times10^{-7}$ kg）：");
p("$$\\frac{a_{\\rm pl}}{a_{\\rm el}}=\\left(\\frac{M_{\\rm pl}}{M_{\\rm el}}\\right)^{1-nq},$$");
p("要求 $a_{\\rm el}\\le10^{-15}\\le a_{\\rm pl}$ 需要 $a_{\\rm pl}>a_{\\rm el}$，即 **$nq>1$**。");
p("");
p("| 机制 | 效率 n | q（$r_\\star\\propto M^q$） | nq | $a_{\\rm pl}/a_{\\rm el}$ | 过线？ |");
p("|---|---|---|---|---|---|");
for (const [name, n, q, r] of rows) {
  const nq = n * q;
  const ratio = Math.pow(RATIO, 1 - nq);
  const ok = nq > 1 ? "是" : "否";
  p(`| ${name} | ${n.toFixed(3)} | ${q.toFixed(3)} | ${nq.toFixed(3)} | ${ratio.toExponential(2)} | ${ok} |`);
}
p("");
p("## 读法");
p("");
p("- 立方 Vainshtein 给出 $a_{\\rm pl}/a_{\\rm el}=1.0\\times10^{-4}$：等离子体比电极弱 4 个量级。");
p("- K-mouflage（m=2）给 $2.2\\times10^{-3}$；m 越大越接近 1，但有限 m 永远 <1，只在 m→∞ 时趋近 1⁻。");
p("- Phaedrus（q = 1）在最大效率 n = 1 时 $a_{\\rm pl}=a_{\\rm el}$，边界相等；n<1 时 <1。**没有任何已知动力学屏蔽机制满足 $nq>1$。**");
p("- 只有势屏蔽（chameleon 型薄壳，指数压低，有效 n→∞）能做到非对称屏蔽（$a_{\\rm pl}/a_{\\rm el}\\approx53$），但它要求标量在真空中轻、在壁内被钉住，于是壁间真空涨落产生量子 Casimir 压力（Brax–Fichet），窗口被排除。");
p("");
p("## 构造上的要求");
p("");
p("- 要让“电极隐藏 + 等离子体可见”成立，新机制必须满足 $nq>1$（例如 q=1/3 时 n>3，强于五阶 Galileon 的 2.25；或 q>2/3 且 n=3/2）。");
p("- 同时必须避开 Casimir 压力：真空中传递第五力的模不能在壁面被钉住（否则贡献 O(1) 的 EM Casimir 压力），又不能在真空中重到力程 < μm。——这两条互相拉扯：钉住才能屏蔽致密壁，不钉住才有非对称？");
p("- 目前**没有**同时满足 $nq>1$ 与 Casimir 安全的显式模型。");

writeFileSync(join(HERE, "results-screening-asymmetry.md"), out.join("\n") + "\n");
console.log(out.join("\n"));
