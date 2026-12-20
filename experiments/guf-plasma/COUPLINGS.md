# 非最小耦合与磁源：剩下几个角落的检查

接 `results-kappa-channel.md`（κ 通道）之后，检查了四个此前没有量化的角落：
(1) 导数耦合 $\partial_\mu\phi\,J^\mu$；(2) disformal 耦合 $B(\phi)\partial_\mu\phi\partial_\nu\phi$；
(3) 赝标量（轴子型）耦合；(4) $\kappa$ 通道的磁源 $B^2$ 与短程情形。

## 1. 导数耦合 $\partial_\mu\phi\,J^\mu/M$

若 $J^\mu$ 是守恒流（重子数、电子数、电荷流；等离子体稳态电流的 $\partial_\mu J^\mu=0$），则
$$\int d^4x\,\partial_\mu\phi\,J^\mu=-\int d^4x\,\phi\,\partial_\mu J^\mu+\text{边界项}=0.$$
这是全导数，**作用量层面的恒等式，不产生任何力或源**。对静质量密度 $\rho$ 的“$\partial_\mu\phi\,\partial^\mu\rho$”型耦合，分部积分后是 $\phi\,\Box\rho$，静态光滑密度下被高阶导数压制；没有任何可用的新窗口。

## 2. Disformal 耦合 $\tilde g_{\mu\nu}=A(\phi)g_{\mu\nu}+\frac{1}{M^4}\partial_\mu\phi\partial_\nu\phi$

对静止粒子（$\dot x^i=0$）：
$$d\tilde s^2=A\,dt^2+\frac{1}{M^4}(\partial_0\phi)^2dt^2,$$
静态标量场 $\partial_0\phi=0$ 时 disformal 项**恒为零**：墙不被耦合、静态检验质量也不受力。对热运动粒子，修正 $\propto v^2(\partial\phi)^2/M^4$，$v^2/c^2\sim3T/mc^2$：1 eV 等离子体电子 $v^2/c^2\sim6\times10^{-6}$，比同强度共形耦合小 5 个量级。时间依赖的 $\varphi(t)$ 会让 disformal 项进入 $T^{00}$ 加权源，而 $T^{00}_{\rm Cu}/T^{00}_{\rm pl}\sim10^{11}$，墙源重新占优。**结论：disformal 耦合既不能做出“墙中性”，也不能在静态下产生宏观力。**

## 3. 赝标量（轴子型）耦合 $g_{a}\,\phi\,\bar\psi i\gamma_5\psi$（或 $\partial_\mu\phi\,\bar\psi\gamma^\mu\gamma_5\psi$）

核子/电子的赝标量耦合在非相对论极限下给出**自旋依赖**的偶极相互作用，非极化物质（铜墙、热等离子体）的净源为零或极小（只来自自旋极化）。可观的力需要极化源，且是短程自旋—自旋力，不能对非极化飞行器产生宏观推力。另有 CASPEr 等对轴子-核子耦合的严格限制。**不构成窗口。**

## 4. $\kappa$ 通道的磁源 $B^2$ 与短程情形

磁场的 $\kappa$ 源为 $+\tfrac12\kappa B^2/M_{\rm Pl}$（与电场项反号，同量级），同样的消元给出
$$a\le\frac{\beta B}{3M_{\rm Pl}}\sqrt{\frac{\Delta\alpha}{\alpha}},\qquad B=0.2\ \mathrm T\equiv3.9\times10^{-17}\ \mathrm{GeV}^2,\quad 1\ \mathrm T\equiv1.95\times10^{-16}\ \mathrm{GeV}^2.$$

| 磁场 B | $a_{\max}$（Δα/α<10⁻¹²） | $a_{\max}$（Δα/α<10⁻¹⁸） | 达到 $10^{-15}$ m/s² 所需 Δα/α | 达到 Δα/α=1（微扰极限）时 $a_{\max}$ |
|---|---|---|---|---|
| 0.2 T | 1.2×10⁻¹⁶ | 1.2×10⁻¹⁹ | 6.9×10⁻¹¹ | 1.2×10⁻¹⁰ |
| 1 T | 6.1×10⁻¹⁶ | 6.1×10⁻¹⁹ | 2.7×10⁻¹² | 6.1×10⁻¹⁰ |

- **磁源没有“墙中性”优势**：静磁场穿透铜（正常导体对静磁透明），铜线圈和铜壁同样被 $B^2$ 源出标量场；线圈体积远大于等离子体，标量电荷由线圈主导。
- 即使完全不用原子钟约束、只要求有效场论微扰（$\Delta\alpha/\alpha\lesssim1$），$\kappa$ 通道的力上限也只有 $10^{-10}$–$10^{-9}$ m/s²（0.2–1 T），比“1 m/s² 级反重力”低 9–10 个量级。
- 短程情形（标量质量 $m\gtrsim1/L$，力程 $\lambda<0.3$ m）：要在 $\lambda$ 内产生可观的力，需要 $\beta$ 更大；而 $\beta\rho_{\rm Cu}$ 的墙源同时变大，电极残余 $2\beta^2a_N^{\rm el}$ 超过 $10^{-15}$ 阈值（$\beta\gtrsim10^{-4}$ 时 $\sim10^{-16}$–$10^{-12}$），或者需要 chameleon 式的墙屏蔽（又回到 Casimir 排除）。短程力本身也不满足“宏观推进”需要的长程作用；净推力仍受动量守恒限制（只能推周围 0.3 m 内的物质）。

## 5. 结论

- 导数、disformal、赝标量耦合：都不成立（恒等式、$v^2$ 抑制、自旋依赖）。
- 磁源 $B^2$ 与短程变体：要么墙源重新主导，要么在微扰极限内也到不了 1 m/s²；$\kappa$ 通道在 $10^{-10}$ m/s² 以下封顶。
- **仍然没有发现任何可用的新窗口。**
