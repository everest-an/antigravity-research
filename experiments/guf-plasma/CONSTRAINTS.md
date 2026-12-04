# GUF v1.0 · 屏蔽窗口与现有 chameleon 约束

## 0. 结论先说

把窗口映射到标准的 Ratra–Peebles chameleon 参数化后：

- **暗能量尺度 $\Lambda=2.4$ meV 不可行**：电极只屏蔽 5.7%，残余 $8.4\times10^{-8}\,\mathrm{m/s^2}$，比等离子体信号大 6 个数量级。
- **可行窗口在 $\Lambda\sim10^{-15}$–$3\times10^{-15}$ GeV（$10^{-6}$ eV）**：范围 9–34 cm，电极残余 $3\times10^{-16}$–$5\times10^{-15}$，等离子体信号 $1.2$–$1.4\times10^{-14}$。要求探测器距源 $\lesssim10$ cm。
- 这不是暗能量 chameleon，而是**超轻标量**。arXiv:2405.14638 的暗能量尺度约束图不直接覆盖它；低 $\Lambda$ 端是否已排除，需要单独叠图。

## 1. 参数化对接

Fischer, Käding & Pitschmann 2024（arXiv:2405.14638）用的 chameleon 是

$$V(\phi)=\frac{\Lambda^{n+4}}{\phi^n},\qquad A(\phi)=e^{\phi/M_c},\qquad \beta=\frac{M_{\rm Pl}}{M_c}.$$

本文的指数势 $V=M^4e^{M/\phi}$ 与它不是同一个模型。为了和约束图对接，改用 $n=1$ 的 Ratra–Peebles：

$$V(\phi)=\frac{\Lambda^5}{\phi}.$$

极小值：

$$\phi(\rho)=\sqrt{\frac{\Lambda^5M_{\rm Pl}}{\beta\rho}},\qquad m^2=\frac{2\beta\rho}{M_{\rm Pl}\phi}+\frac{\beta^2\rho}{M_{\rm Pl}^2}.$$

薄壳因子仍用

$$\frac{\Delta R}{R}\sim\frac{\phi_\infty-\phi_c}{6\beta M_{\rm Pl}\Phi_N}.$$

## 2. 数值（$n=1$，$\beta=10$，$M_c=0.1M_{\rm Pl}$，铜等离子体）

| $\Lambda$ (GeV) | $\Lambda$ (eV) | $\Delta R/R$ | 范围 (m) | 电极残余 (m/s²) | 等离子体信号 @ $r$ | 占优比 |
|---|---|---|---|---|---|---|
| $2.4\times10^{-12}$ | $2.4\times10^{-3}$ | $5.7\times10^{-2}$ | $1.5\times10^{3}$ | $8.4\times10^{-8}$ | — | 电极大 $10^{6}$ |
| $10^{-14}$ | $10^{-5}$ | $6.4\times10^{-8}$ | $1.55$ | $9.5\times10^{-14}$ | $1.3\times10^{-14}$ @ 0.3 m | 电极大 7 倍 |
| $3\times10^{-15}$ | $3\times10^{-6}$ | $3.2\times10^{-9}$ | $0.34$ | $4.7\times10^{-15}$ | $1.2\times10^{-14}$ @ 0.1 m | 等离子体大 2.5 倍 |
| $10^{-15}$ | $10^{-6}$ | $2.0\times10^{-10}$ | $0.087$ | $3.0\times10^{-16}$ | $8.8\times10^{-15}$ @ 0.05 m | 等离子体大 29 倍 |
| $3\times10^{-16}$ | $3\times10^{-7}$ | $1.0\times10^{-11}$ | $0.019$ | $1.5\times10^{-17}$ | $5.6\times10^{-15}$ @ 0.02 m | 等离子体大 370 倍 |

**两个条件打架：**

- 范围要够长，否则 0.3 m 处信号被 Yukawa 压死 → 需要 $\Lambda\gtrsim10^{-14}$ GeV。
- 电极要够屏蔽，否则电极主导 → 需要 $\Lambda\lesssim3\times10^{-15}$ GeV。

**在 0.3 m 几何里没有交点；把探测器放到 5–10 cm，窗口出现在 $\Lambda\sim10^{-15}$–$3\times10^{-15}$ GeV。**

最优点：$\Lambda=10^{-15}$ GeV、$r=5$ cm、范围 8.7 cm——等离子体信号 $8.8\times10^{-15}$，电极残余 $3\times10^{-16}$，占优 29 倍，信号在 $10^{-15}$ 阈值以上 9 倍。

## 3. 与现有约束的关系

arXiv:2405.14638：

- Fig. 1a：$\Lambda=2.4$ meV，$(n,M_c)$ 平面。
- Fig. 1b：$n=1$，$(\Lambda,M_c)$ 平面。

我们的窗口在 $\Lambda\sim10^{-15}$ GeV、$M_c=0.1M_{\rm Pl}$。这位于 Fig. 1b 的低 $\Lambda$、高 $M_c$ 角。该图从什么 $\Lambda$ 起、是否覆盖 $10^{-6}$ eV，从 HTML 文本读不出来；需要原始图或数据。

**所以不能说“窗口未被排除”。** 只能说：

- 它不在暗能量尺度的约束区内（那里电极大 6 个数量级）。
- 低 $\Lambda$ 端的现有约束需要单独查；如果 Fig. 1b 的下边界高于 $10^{-15}$ GeV，窗口就是尚未被覆盖的新参数区。

## 4. 结论

| 问题 | 答案 |
|---|---|
| 暗能量 chameleon（$\Lambda=2.4$ meV）有等离子体窗口吗？ | 没有；电极残余大 6 个数量级 |
| 超轻 chameleon（$\Lambda\sim10^{-15}$ GeV）有窗口吗？ | 有，但要求探测器距源 5–10 cm |
| 这个窗口被现有约束排除了吗？ | 未知；需要 Fig. 1b 的低 $\Lambda$ 数据 |
| 是重大发现吗？ | 不是；是一个窄的实验提案，且尚未确认与约束相容 |

## 5. 下一步

1. 取 arXiv:2405.14638 的 Fig. 1b 数据（或 Burrage–Sakstein 2016 compendium），数字化低 $\Lambda$ 边界。
2. 在 $(r,\Lambda,\beta)$ 三维里找“信号 > 10× 电极残余且 > 阈值”的区域。
3. 如果区域为空，关闭；如果非空，写成一页实验提案。

## 6. 复算

```sh
node screening.mjs
```

脚本含指数势与 Ratra–Peebles $n=1$ 两组扫描；薄壳因子是数量级估计，不含完整场方程解。
