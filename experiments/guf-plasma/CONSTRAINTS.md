# GUF v1.0 · 屏蔽窗口与现有 chameleon 约束

## 0. 结论：窗口被量子 Casimir 压力排除

从 arXiv:2405.14638 的 Fig. 1b（$n=1$，$\Lambda$–$M_c$ 平面，源文件 `Bilder/Chameleonn=1.pdf`）读出：

- 我们的窗口：$M_c/m_{\rm pl}=1/\beta=0.1$，即 $\log_{10}(M_c/m_{\rm pl})=-1$；$\Lambda=10^{-6}$ eV，即 $\log_{10}(\Lambda/{\rm eV})=-6$。
- 这个点落在 **Quantum Casimir pressure** 的粉色排除区内（该区在 $x=-1$ 处从 $y=-10$ 一直延伸到 $y\approx-4$）。
- 因此：**$n=1$、$\beta=10$ 的等离子体 chameleon 实验被现有 Casimir 约束排除。**

这不是“还需要更多模拟”，而是参数点已经被实验排除。**这条线关闭。**

## 1. 图读数

Fig. 1b 的坐标：

- 横轴 $\log_{10}(M_c/m_{\rm pl})$，从 $-28$ 到 $+2$。
- 纵轴 $\log_{10}(\Lambda/{\rm eV})$，从 $-10$ 到 $+7$。
- 阴影区是排除区；白色是允许区。

我们的两个候选点：

| 模型 | $M_c/m_{\rm pl}$ | $\Lambda$ | 图上位置 | 状态 |
|---|---|---|---|---|
| 暗能量 chameleon | $0.1$（$x=-1$） | $2.4$ meV（$y=-2.6$） | 在 Eöt–Wash / Atom Interferometry 附近 | 排除 |
| 超轻窗口 | $0.1$（$x=-1$） | $10^{-6}$ eV（$y=-6$） | 在 Quantum Casimir pressure 粉色区 | **排除** |

所以上一轮说的“窄窗口”确实存在过——但它在 Casimir 约束区内，不是新参数空间。

## 2. 数值窗口（为什么曾经看起来可行）

$n=1$ Ratra–Peebles，$\beta=10$：

| $\Lambda$ | $\Delta R/R$ | 范围 | 电极残余 | 等离子体信号 |
|---|---|---|---|---|
| $2.4$ meV | $5.7\times10^{-2}$ | $1.5\times10^{3}$ m | $8.4\times10^{-8}$ | $1.6\times10^{-14}$ |
| $10^{-14}$ GeV | $6.4\times10^{-8}$ | 1.55 m | $9.5\times10^{-14}$ | $1.3\times10^{-14}$ @ 0.3 m |
| $3\times10^{-15}$ GeV | $3.2\times10^{-9}$ | 0.34 m | $4.7\times10^{-15}$ | $1.2\times10^{-14}$ @ 0.1 m |
| $10^{-15}$ GeV | $2.0\times10^{-10}$ | 8.7 cm | $3.0\times10^{-16}$ | $8.8\times10^{-15}$ @ 5 cm |

薄壳计算本身没问题；问题在于**这些参数已经被 Casimir 实验排除**。数值上的“占优 29 倍”没有意义，因为模型本身不成立。

## 3. 还有什么能救

- **其他 $n$**：Fig. 1a 是 $\Lambda=2.4$ meV 的 $(n,M_c)$ 平面；图上大部分区域被 Atomic measurements、qBounce、Cannex 覆盖。要找一个没被覆盖的 $(n,M_c)$ 角，需要逐 $n$ 扫描；$n=1$ 已死。
- **其他模型**：symmetron、environment-dependent dilaton 的约束图不同（Fig. 2、Fig. 3），但那是另一个模型，不是 GUF 的余弦势 + 指数耦合。
- **非标准耦合**：如果标量只与等离子体耦合、不与真空/金属耦合，可以绕过 Casimir 约束；但那就不是 GUF 的普适迹耦合，需要新的作用量。

## 4. 对 GUF 的意义

这一轮把“等离子体第五力”从“可能有窄窗口”推进到**“标准 chameleon 里没有窗口”**：

1. 暗能量尺度：电极大 6 个数量级。
2. 超轻尺度：被量子 Casimir 压力排除。
3. 剩下能讨论的只有“非普适耦合”或“换模型”，两者都超出当前 GUF 的作用量。

**建议：** 停止在标准 chameleon 里找等离子体窗口。如果还要继续 GUF，应该转向：

- 把已有的负结果（第五力排除、无密度屏蔽、Casimir 排除）写成一篇完整的负结果论文；
- 或者明确改模型（非普适耦合 / symmetron），但那需要重新推导作用量，不是改参数。

## 5. 复算与出处

- 约束图：Fischer, Käding & Pitschmann, arXiv:2405.14638 (2024), Fig. 1b；源文件 `Bilder/Chameleonn=1.pdf`。
- 数值：`node screening.mjs`。
- 薄壳因子是数量级估计；图上的排除区是原文的 95% CL 结果。
