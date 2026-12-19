# Kaluza–Klein 里的引力↔电力关系：κ/β 固定、且已被排除

> 配套 `GRAVITY-EM.md`。回答：唯一能给出“引力与电力固定关系”的标准框架是 Kaluza–Klein 紧致化。它预言了 β（物质耦合）与 κ（电磁耦合）的**固定比值**；本文把它写出来，并验证这个预言已被 MICROSCOPE、PPN 和原子钟排除。

## 1. KK 约化：κ/β = −3

5 维度规（第 5 维 y 紧致化，半径 R）：

$$g_5=\begin{pmatrix}g_{\mu\nu}+\phi^2A_\mu A_\nu & \phi^2A_\mu\\ \phi^2A_\nu & \phi^2\end{pmatrix},$$

其中 $\phi^2=g_{55}$（体模量/胀子），$A_\mu$（引力光子）。把 5D Einstein–Hilbert 约化到 4D Einstein 框架、并把胀子正则归一化后：

$$S_4=\int d^4x\sqrt{-g}\left[\frac{M_{\rm Pl}^2}{2}R-\frac12(\partial\sigma)^2-\frac14 e^{-\sqrt3\,\sigma/M_{\rm Pl}}F_{\mu\nu}F^{\mu\nu}\right]+S_{\rm m}(\sigma).$$

对照本模型的作用量（`paper/draft.md` §2.1，$B_F=e^{\kappa\Phi/M_{\rm Pl}}$，$A_s=e^{\beta\Phi/M_{\rm Pl}}$）：

$$\boxed{\;\kappa=-\sqrt3,\qquad \beta=\frac{1}{\sqrt3},\qquad \frac{\kappa}{\beta}=-3.\;}$$

即 **KK 把 κ/β 钉死在 −3**：电磁耦合是物质耦合的 3 倍（反向号）。这是标准物理里“引力与电力的关系”最具体、最可证伪的形式。

## 2. 这个关系已被三个独立实验排除

| 约束 | KK 预言 | 实验上限 | 排除倍数 |
|---|---|---|---|
| 第五力 $2\beta^2$（MICROSCOPE） | $2/3=6.7\times10^{-1}$ | $5\times10^{-15}$ | $1.3\times10^{14}$ |
| PPN $\gamma-1$（Cassini，$\gamma=\frac{1-\beta^2}{1+\beta^2}=\frac12$） | $-\frac12$ | $2.3\times10^{-5}$ | $2.2\times10^{4}$ |
| $\Delta\alpha/\alpha$（原子钟，$\kappa\Rightarrow d_e\sim O(1)$） | $O(1)$ | $\lesssim10^{-6}$ | $\gtrsim10^{6}$ |

- **MICROSCOPE**：未屏蔽时 $F_5/F_N=2\beta^2=2/3$，比 $5\times10^{-15}$ 高 14 个数量级。
- **PPN/Cassini**：纯 KK 的胀子是零质量标量–张量理论，$\gamma=1/2$，比 $|\gamma-1|<2.3\times10^{-5}$ 差 4 个数量级。
- **原子钟**：$\kappa=\sqrt3$ 给出 $O(1)$ 的精细结构常数变化耦合，比现代原子钟 $10^{-6}$（时间稳定性）到 $10^{-18}$（钟频率比）的界限差 6–18 个数量级。

三者任一都足以排除；合起来是**决定性**的。

## 3. 逃逸不成立

- **给胀子质量（稳定化半径）**：耦合仍 $O(1)$，长程力被 EP 排除；除非质量 ≫ 实验室尺度倒数（此时第五力被 Yukawa 压掉 → 没有力）。
- **调 κ/β 远离 −3**：那就放弃了 KK 的几何来源，回到“β、κ 独立自由参数”的原模型，重新落回 §4.2/§5.4/§6.1 的排除。

## 4. 结论

“引力与电力之间是否存在一个可被利用的固定关系”这一问题的可检验答案是：

1. 标准物理里二者的关系只有**无量纲力比** $F_e/F_g=\alpha\,m_{\rm Pl}^2/(m_1m_2)$（`GRAVITY-EM.md`），它不是可调参数、不是能量来源。
2. 唯一把 β 与 κ 联系起来的框架（KK）预言 $\kappa/\beta=-3$、二者皆 $O(1)$，**已被 MICROSCOPE、PPN、原子钟排除**。
3. 因此：不存在一条“把引力与电力统一起来从而制造反重力/第五力”的标准路径；要打开它，需要一个预言 $\beta\lesssim5\times10^{-8}$ 且 $\kappa\lesssim10^{-6}$ 的新机制——目前没有任何已知理论给出这样的预言。

（这正对应 `ROADMAP.md` 的结论：出路不在标准屏蔽势或标准统一，而在新粒子/暗部门，或换观测量。）
