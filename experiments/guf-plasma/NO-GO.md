# 闭合定理：GUF 类“等离子体第五力”在低能有效场论内没有可行窗口

本文件把所有已做的排除收口成一条定理。每条依据都指向可复算的结果文件。

## 0. 设定

考虑一个轻玻色自由度 $\phi$（自旋 0 或 1），在低能有效场论里与标准模型耦合：

- 物质通道：共形/迹耦合 $A(\phi)=e^{\beta\phi/M_{\rm Pl}}$（或对称性破缺型 $1+\phi^2/(2M_s^2)$），普适于所有物质；
- 电磁通道：$B_F(\phi)F^2$，强度 $\kappa$；
- 或更一般的导数/disformal/赝标量耦合。

装置判据（沿用 GUF benchmark）：

- 电极：10 kg、0.3 m 铜，$\Phi_N^{\rm el}=2.48\times10^{-26}$，$a_N^{\rm el}=7.4\times10^{-9}$ m/s²；
- 等离子体：1 m³ 铜等离子体 $n_e=10^{18}$ m⁻³，$M_{\rm pl}=1.06\times10^{-7}$ kg，$a_N^{\rm pl}=7.8\times10^{-17}$ m/s²；
- 要求 **(I)** $a_{\rm el}\le10^{-15}$ m/s²，**(II)** $a_{\rm pl}\ge10^{-15}$ m/s²，**(III)** 不违反已有实验（MICROSCOPE、Casimir、原子/中子干涉、扭转天平、GW170817、原子钟等）。

**定理**：在上述类里，(I)(II)(III) 无解。

## 1. 证明（按机制穷举）

| # | 机制 | 能否过 (I)+(II) | 被什么排除 |
|---|---|---|---|
| 1 | 无屏蔽 | 否：$a_{\rm pl}/a_{\rm el}=M_{\rm pl}/M_{\rm el}=1.06\times10^{-8}$ | 自身 |
| 2 | chameleon $n=1$ 薄壳 | 能（$a_{\rm pl}/a_{\rm el}\approx53$） | 量子 Casimir 压力（Brax–Fichet 2019；Fischer 等 2024 Fig. 1b 粉色区） |
| 3 | dilaton | 带存在 | 真空力程 $10^3$–$10^7$ m、$\beta>2.5$：扭转天平/Eöt–Wash 排除 ~14 阶 |
| 4 | symmetron，固定 $\lambda=1$ | 否：信号需 $M_s<21$ GeV，等离子体不屏蔽需 $M_s>32.5$ GeV | 自身 |
| 5 | symmetron，一般 $\lambda$ | 能（窄窗：$M_s\approx46$–$100$ GeV，$\lambda\lesssim0.03$，$\mu\lesssim4.65\times10^{-16}$ GeV；$a_{\rm el}\approx2.5\times10^{-18}$，$a_{\rm pl}\approx1.1\times10^{-15}$） | 量子 Casimir 压力（壁内 $\phi=0$，Dirichlet 轻模，$+\tfrac12$ 电磁 Casimir） |
| 6 | 动力学屏蔽：Vainshtein / K-mouflage / Phaedrus / 四·五阶 Galileon / DHOST 破缺 | 否：$a_{\rm pl}/a_{\rm el}=(M_{\rm pl}/M_{\rm el})^{1-nq}$，要求 $nq>1$；已知机制 $nq\le1$（0.5 / 2/3 / ≤1 / 0.67–0.75 / 0.5） | 自身 |
| 7 | 纯 $\kappa$ 通道（电/磁/热源） | 只能以 $\alpha_{\rm em}$ 偏移为代价：$a\le \beta B\sqrt{\Delta\alpha/\alpha}/(3M_{\rm Pl})$ | 原子钟/光谱；微扰极限内封顶 $10^{-10}$–$10^{-12}$ m/s² |
| 8 | 选择性耦合（只耦合 $e$ 或 $i$） | 最多 2.2 倍 | 铜壁含全部物种 |
| 9 | 导数耦合 $\partial_\mu\phi J^\mu$ | 全导数，恒等式 | 自身 |
| 10 | disformal 耦合 | 静态物质为零；热运动 $v^2/c^2\sim10^{-5}$ | 自身 |
| 11 | 赝标量（轴子型） | 自旋依赖，非极化物质无源 | 自身 |
| 12 | 暗部门 | 树级与标准模型解耦；或需 $M_D\sim10^{16}$–$10^{23}$ kg | 自身/动量守恒 |
| 13 | 负能量/曲速 | — | 量子不等式；Casimir 上限 $10^8$ J vs 需 $10^{26}$–$10^{44}$ J |

## 2. 为什么所有势屏蔽都撞上 Casimir

能过 (I)+(II) 的只有**指数型势屏蔽**（chameleon 薄壳、一般 $\lambda$ symmetron）。它们的共同结构是：

- 致密壁内场被钉在 $\phi=0$ 或极小值（薄壳/对称相）；
- 真空中场是轻的（力程 $\gtrsim0.3$ m），且在壁面被钉住 → 真空板间的标量涨落近似 Dirichlet；
- 一个 Dirichlet 轻标量贡献 $\tfrac12$ 的电磁 Casimir 压力（$-\pi^2\hbar c/1440d^3$ vs $-\pi^2\hbar c/720d^3$）；
- 微米级 Casimir 测量与电磁理论符合到 ~1% → 排除。

反过来，**不被壁钉住**的轻模不会贡献 Casimir 压力，但壁也就不屏蔽它：壁质量密度是等离子体的 $8.5\times10^{10}$ 倍，壁源重新主导 → 回到第 1 行。

## 3. 为什么所有动力学屏蔽都过不了非对称

$F_5/F_N\sim(r/r_\star)^n$，$r_\star\propto M^q$，两支源的场强比 $a_{\rm pl}/a_{\rm el}=(M_{\rm pl}/M_{\rm el})^{1-nq}$。非对称要求 $nq>1$，而 2026 年 luminal Horndeski 屏蔽分类里的所有机制 $nq\le1$；DHOST 只改变致密物体内部，外部仍是 $n=3/2,q=1/3$。

## 4. 定理依赖的假设（要突破必须破坏其中之一）

1. **洛伦兹不变 + 度规引力 + 光速引力波**：非最小耦合/洛伦兹破坏模型已被 GW170817（$|c_T/c-1|<10^{-15}$）、PPN 与原子钟压缩到极小；Hořava 类受同样限制。
2. **幺正、无鬼**：负动能标量/矢量可做任意屏蔽，但有鬼/梯度不稳定。
3. **普适物质耦合**：非普适已在标准模型内关闭（≤2.2 倍）；耦合到暗部门则与标准模型树级解耦。
4. **单一轻自由度 + 标准色散**：非标准色散（如小真空声速）在静态均匀背景 $X=0$ 下不激活（$c_s=1$）；滚动背景与时钟/第五力约束冲突。
5. **等离子体远稀于固体**（$10^{11}$ 倍）且电极质量 $\gg$ 等离子体质量（$10^8$ 倍）：这是整个不对称难题的根源，由装置本身决定。

## 5. 什么能作为反例

- 一个显式作用量，其屏蔽机制满足 $nq>1$（或等效的强非对称），且真空中传递力的轻模不被致密壁钉住；
- 或一个多场/多度规模型，同时通过 (I)(II)(III) 且给出定量预言；
- 或实验上测到 $a_0>10^{-15}$ m/s² 的常力/反常磁行为（徐氏复现方案可到 $1.4\times10^{-5}$ m/s² 的零检验）。

目前**没有**任何已知构造满足第 1、2 条；第 3 条还没有实验数据。

---

数据与脚本：`results-screening-models.md`、`results-screening-asymmetry.md`、`results-symmetron-general.md`、`results-kappa-channel.md`、`results-selective.md`、`results-paramspace.md`、`CONSTRAINTS.md`、`COUPLINGS.md`。
