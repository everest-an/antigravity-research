# 动力学屏蔽能否做出“电极隐藏、等离子体可见”？

由 **screening-asymmetry.mjs** 生成。用 2026 年 luminal Horndeski 屏蔽分类（Sirera, Baker, Hallam & Naidoo, PRD 114, 064028 (2026), arXiv:2605.04154, Table II）：
在屏蔽半径内 $F_5/F_N \sim (r/r_\star)^n$，$r_\star\propto M^q$。
对同一距离上的电极（$M_{\rm el}=10$ kg）和等离子体（1 m$^3$，$M_{\rm pl}=1.06\times10^{-7}$ kg）：
$$\frac{a_{\rm pl}}{a_{\rm el}}=\left(\frac{M_{\rm pl}}{M_{\rm el}}\right)^{1-nq},$$
要求 $a_{\rm el}\le10^{-15}\le a_{\rm pl}$ 需要 $a_{\rm pl}>a_{\rm el}$，即 **$nq>1$**。

| 机制 | 效率 n | q（$r_\star\propto M^q$） | nq | $a_{\rm pl}/a_{\rm el}$ | 过线？ |
|---|---|---|---|---|---|
| 无屏蔽 (unscreened) | 0.000 | 0.000 | 0.000 | 1.06e-8 | 否 |
| Vainshtein（立方 Galileon） | 1.500 | 0.333 | 0.500 | 1.03e-4 | 否 |
| K-mouflage, m = 2 | 1.333 | 0.500 | 0.667 | 2.19e-3 | 否 |
| K-mouflage, m = 10 | 1.895 | 0.500 | 0.947 | 3.80e-1 | 否 |
| K-mouflage, m → ∞ | 2.000 | 0.500 | 1.000 | 1.00e+0 | 否 |
| 四阶 Galileon（非 luminal） | 2.000 | 0.333 | 0.667 | 2.19e-3 | 否 |
| 五阶 Galileon（非 luminal） | 2.250 | 0.333 | 0.750 | 1.01e-2 | 否 |
| Phaedrus, n = 0.5 | 0.500 | 1.000 | 0.500 | 1.03e-4 | 否 |
| Phaedrus, n = 1（最大效率） | 1.000 | 1.000 | 1.000 | 1.00e+0 | 否 |

## 读法

- 立方 Vainshtein 给出 $a_{\rm pl}/a_{\rm el}=1.0\times10^{-4}$：等离子体比电极弱 4 个量级。
- K-mouflage（m=2）给 $2.2\times10^{-3}$；m 越大越接近 1，但有限 m 永远 <1，只在 m→∞ 时趋近 1⁻。
- Phaedrus（q = 1）在最大效率 n = 1 时 $a_{\rm pl}=a_{\rm el}$，边界相等；n<1 时 <1。**没有任何已知动力学屏蔽机制满足 $nq>1$。**
- 只有势屏蔽（chameleon 型薄壳，指数压低，有效 n→∞）能做到非对称屏蔽（$a_{\rm pl}/a_{\rm el}\approx53$），但它要求标量在真空中轻、在壁内被钉住，于是壁间真空涨落产生量子 Casimir 压力（Brax–Fichet），窗口被排除。

## 构造上的要求

- 要让“电极隐藏 + 等离子体可见”成立，新机制必须满足 $nq>1$（例如 q=1/3 时 n>3，强于五阶 Galileon 的 2.25；或 q>2/3 且 n=3/2）。
- 同时必须避开 Casimir 压力：真空中传递第五力的模不能在壁面被钉住（否则贡献 O(1) 的 EM Casimir 压力），又不能在真空中重到力程 < μm。——这两条互相拉扯：钉住才能屏蔽致密壁，不钉住才有非对称？
- 目前**没有**同时满足 $nq>1$ 与 Casimir 安全的显式模型。
