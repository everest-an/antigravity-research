# κ 通道的联合限制：电磁耦合 + 微小物质耦合

由 **kappa-channel.mjs** 生成。模型：$B_F=e^{\kappa\phi/M_{\rm Pl}}$，$A=e^{\beta\phi/M_{\rm Pl}}$。

## 推导
电场的标量源：$\nabla^2\phi=-(\kappa/2)B_FE^2/M_{\rm Pl}+\beta\rho/M_{\rm Pl}+V'(\phi)$。半径 $L$ 的均匀等离子体球（内部电场 $E$）在外部的场与加速度：
$$|\nabla\phi(L)|=\frac{\kappa E^2L}{6M_{\rm Pl}},\qquad a_\Phi=\frac{\beta|\nabla\phi|}{M_{\rm Pl}}=\frac{\beta\kappa E^2L}{6M_{\rm Pl}^2}.$$
同一个标量场造成的精细结构常数偏移（等离子体内部的量级）：
$$\frac{\Delta\alpha}{\alpha}=\frac{\kappa\Delta\phi}{M_{\rm Pl}}\simeq\frac{\kappa^2E^2L^2}{4M_{\rm Pl}^2}.$$
消去 $\kappa$：
$$\frac{\Delta\alpha}{\alpha}=\frac{9M_{\rm Pl}^2a^2}{\beta^2E^2}\quad\Rightarrow\quad a\le\frac{\beta E}{3M_{\rm Pl}}\sqrt{\frac{\Delta\alpha}{\alpha}}.$$

## 数值（$\beta=5\times10^{-8}$ 取 MICROSCOPE 上限，$L=0.3$ m）

| E (V/m) | Δα/α 上限 | a_max (m/s²) |
|---|---|---|
| 2e+6 | 1e-12 | 4.07e-18 |
| 2e+6 | 1e-15 | 1.29e-19 |
| 2e+6 | 1e-18 | 4.07e-21 |
| 2e+7 | 1e-12 | 4.07e-17 |
| 2e+7 | 1e-15 | 1.29e-18 |
| 2e+7 | 1e-18 | 4.07e-20 |

要达到 $a_\Phi=10^{-15}$ m/s²（电极残余阈值）需要：

| E (V/m) | 所需 κ | 伴随的 Δα/α |
|---|---|---|
| 2e+6 | 6.0e+17 | 6.0e-8 |
| 2e+7 | 6.0e+15 | 6.0e-10 |

### 变体：热辐射源

若源不是静电场而是等离子体热辐射（能量密度 $u=\pi^2T^4/15$，$B_F$ 源 $\kappa u/M_{\rm Pl}$ 相当于 $E_{\rm eff}=\sqrt{2u}$）：

| 等离子体 T | u (GeV⁴) | E_eff (GeV²) | a_max, Δα<10⁻¹² (m/s²) | a_max, Δα<10⁻¹⁸ (m/s²) |
|---|---|---|---|---|
| 10 eV | 6.6e-33 | 1.1e-16 | 3.6e-16 | 3.6e-19 |
| 100 eV | 6.6e-29 | 1.1e-14 | 3.6e-14 | 3.6e-17 |
| 1000 eV | 6.6e-25 | 1.1e-12 | 3.6e-12 | 3.6e-15 |

10 eV 等离子体把上限放宽约 90 倍，仍低于 10⁻¹⁵；1 keV 才勉强触线，但需 10⁹ J 级辐射能（且等离子体光学薄，不处于热平衡）。

## 读法

- 即使把 β 压到 MICROSCOPE 允许的上限、让 κ 任意大，只要力由 $B_FF^2$ 通道产生，同一个标量场就同时产生静 $\alpha_{\rm em}$ 偏移。
- 想要 $a_\Phi=10^{-15}$ m/s²，$E=2\times10^6$ V/m 时需要 $\kappa\sim$ 表列值，并伴随 $\Delta\alpha/\alpha\sim10^{-8}$——比原子钟比较（10⁻¹⁸，保守也 10⁻¹²）高 4–10 个量级。
- 在保守的 $\Delta\alpha/\alpha<10^{-12}$ 下，$\kappa$ 通道的力上限是 $10^{-18}$ m/s²，比阈值低 3 个量级；用 10⁻¹⁸ 则低 6 个量级。
- 因此「β 很小、κ 很大」这个角也关闭：**κ 通道不能绕开墙源问题。**

## 假设

- 标量是轻的（质量 $\lesssim1/L$）；若重，力程被 Yukawa 压掉，更弱。
- 球对称、均匀 E；O(1) 几何因子不改变量级。
- $\alpha_{\rm em}$ 偏移是静的（直流偏压）或低频；高频驱动只会让原子钟/振荡器约束换成频率相关的上限，量级相同。
