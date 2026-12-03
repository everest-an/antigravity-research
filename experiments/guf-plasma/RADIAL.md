# GUF v1.0 · 同轴径向模型

## 几何

| 区域 | 半径 | 组成 |
|---|---|---|
| I | $0<r<1$ | 中心铜电极 |
| II | $1<r<3$ | 等离子体 + 鞘层 |
| III | $3<r<4$ | 外部铜壁 |
| IV | $4<r<6$ | 真空 |

轴对称、静态、忽略端部效应。

## 径向方程

$$\frac1r\frac{d}{dr}\left(r\frac{d\Phi}{dr}\right)=V_{,\Phi}+\frac14B_{F,\Phi}F_{\mu\nu}F^{\mu\nu}-\alpha T,$$

$$F^2=2(B_z^2-E_r^2),\qquad E_r=-\frac{d\varphi}{dr},$$

$$\frac1r\frac{d}{dr}\left(rB_F\frac{d\varphi}{dr}\right)=-\rho_q,\qquad \rho_q=e(n_i-n_e).$$

无量纲化 $x=r/a$，$\theta=\Phi/f$，$\mu_0=m_0a$：

$$\theta''+\frac1x\theta'=\mu_0^2\sin\theta+\frac{\kappa a^2}{2fM_{\rm Pl}}B_F(B_z^2-E_r^2)+\frac{\beta a^2}{fM_{\rm Pl}}\rho_*A .$$

## 解析基准

线性化后每个区域满足

$$\delta\Phi''+\frac1r\delta\Phi'-m_j^2\delta\Phi=0\;\Rightarrow\;\delta\Phi=C_jI_0(m_jr)+D_jK_0(m_jr).$$

常源、常质量的径向方程

$$\frac1r\frac{d}{dr}\left(r\frac{d\Phi}{dr}\right)-m^2\Phi=S$$

有解析解 $\Phi=(S/m^2)(I_0(mr)/I_0(mR)-1)$。有限差分解与 Bessel 解的最大偏差：

**$2.35\times10^{-6}$**（$N=601$）。

这个基准抓出了径向算子的两个错误：漏掉 $1/r$ 归一化，以及轴心行应取 $4/h^2$（而非 $r_{1/2}/h^2$）。修正后才通过。

## 联立求解

`radial.mjs` 同时解：

- 标量场：四区连续，铜区源 $\alpha\rho_w$，等离子体源 $\sum\alpha n_s(m_s-\tfrac32T_s)$，真空为 0。
- 电势：只在等离子体区解，内外电极 Dirichlet（$0$ 与 $0.5$）。
- 密度：固定粒子数 $\int n_s\,2\pi r\,dr=N_s$，Boltzmann 等温。

结果（演示参数：$\beta=\kappa=10^{-4}$，$m_0=0.1$，$\rho_w=10$，$T=1$，$m_e=1$，$m_i=1836$）：

| 量 | 值 |
|---|---|
| 迭代 | 91 |
| 残差 | $9.5\times10^{-10}$ |
| max\|Φ\| | $3.25\times10^{-2}$ |
| max\|dΦ/dr\| | $9.36\times10^{-3}$ |
| max\|a_Φ\| | $9.36\times10^{-7}$ |

## 验收状态

| 检验 | 状态 |
|---|---|
| 解析验证（Bessel） | ✅ $2.35\times10^{-6}$ |
| 网格收敛 | ⬜ 待做 |
| 边界敏感性（扩大 R） | ⬜ 待做 |
| 电荷守恒 | ⬜ 待做 |
| 能量守恒 | ⬜ 待做 |
| 参数约束（第五力/WEP） | ⬜ 待做 |

## 限制

- 一维轴对称、等温；无碰撞、电离、复合、粒子注入。
- 离子未用流体连续性 + Bohm 条件；鞘层是 Boltzmann 近似。
- 导体内部电势设为常数；未解铜内部的 Poisson。
- 参数是演示值，不是实验约束。

## 复算

```sh
node radial.mjs
```
