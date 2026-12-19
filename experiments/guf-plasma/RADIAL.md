# GUF v1.0 · 同轴径向模型

## 几何

| 区域 | 半径 | 组成 |
|---|---|---|
| I | $0<r<1$ | 中心铜电极 |
| II | $1<r<3$ | 等离子体 + 鞘层 |
| III | $3<r<4$ | 外部铜壁 |
| IV | $4<r<R$ | 真空 |

轴对称、静态、忽略端部效应。器件本身到 $r=4$ 为止；计算域取 $R=40$（验收扫描发现 $R=6$ 会让内部场值偏小约 43%）。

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

**$2.35\times10^{-6}$**（$N=601$，$h=0.01$）。

这个基准先后抓出三个错误：漏掉 $1/r$ 归一化、轴心行应取 $4/h^2$、以及 Poisson 装配多除了一次 $r$。

## 联立求解与两套集合

`radial.mjs` 同时解标量场与 Poisson：

- 标量场四区连续：铜区源 $\alpha\rho_w A(\Phi)$，等离子体源 $\sum\alpha n_s(m_s-\tfrac32T_s)$，真空为 0。
- 电势只在等离子体区解，内外电极 Dirichlet（$0$ 与 $0.5$）。
- 密度用等温 Boltzmann；两套集合分开：

| 集合 | 约束 | 物理含义 |
|---|---|---|
| **fixedN**（默认） | $\int n_s\,2\pi r\,dr=N_s=25$ | 封闭系统，总粒子数固定；电极表面电荷等量异号 |
| **fixedMu** | $n_s=n_{s0}\exp(\mp\varphi/T_s)$，$n_{s0}=1$ | 开放库；电极可从等离子体吸/放电荷 |

两套集合在 $R=40$ 时差 **2.1%**（$\max|\Phi|=1.324$ vs $1.297$），在 $R=6$ 时差 10%——集合差异与边界截断混在一起，必须把 $R$ 放大后再比较。

## 结果（$R=40$，$N=4001$，$h=0.01$）

| 量 | fixedN | fixedMu |
|---|---|---|
| 迭代 | 101 | 112 |
| 更新残差 | $8.0\times10^{-11}$ | $8.6\times10^{-11}$ |
| $\max|\Phi|$ | 1.324 | 1.297 |
| $\max|d\Phi/dr|$ | 0.2294 | 0.2247 |
| $\max|a_\Phi|$ | $2.29\times10^{-5}$ | $2.25\times10^{-5}$ |
| $\max|E_r|$ | 0.6873 | 0.5287 |
| 离散 Gauss 绝对残差 | $4.9\times10^{-10}$ | $5.6\times10^{-10}$ |
| 标量方程残差 | $3.0\times10^{-10}$ | $2.0\times10^{-10}$ |
| Poisson 残差 | $5.8\times10^{-10}$ | $2.4\times10^{-10}$ |

演示参数：$\beta=\kappa=10^{-4}$，$m_0=0.1$，$\rho_w=10$，$T_e=T_i=1$，$m_i=1836$。

### e–i vs e⁺e⁻

同一组参数下换成正电子：

| 量 | e–i | e⁺e⁻ |
|---|---|---|
| $\max\|\Phi\|$ | 1.324 | $5.057\times10^{-3}$ |
| $\max\|a_\Phi\|$ | $2.29\times10^{-5}$ | $8.07\times10^{-8}$ |
| $\max\|E_r\|$ | 0.687 | 0.674 |

e⁺e⁻ 的场小约 262 倍，因为源 $\sum\alpha n(m-\tfrac32T)$ 在 e–i 里由离子质量 $1836$ 主导，而在 e⁺e⁻ 里两项都是 $1-1.5=-0.5$。但**它不是零**：$T_{\rm pl}=-2n(m-\tfrac32T)$ 在 $T=m$ 时为负、在 $T\ll m$ 时为正、在 $T=\tfrac23m$ 过零。电荷对称 ≠ 标量源为零。这是迹的零点；有铜壁时总场 $\Phi(0)$ 在 $T\approx3.46\,m_e$ 才过零（见 [`results-ee-scan.md`](results-ee-scan.md)）。详见 [`results-ee.md`](results-ee.md)。

## 数值验收（六项）

| 检验 | 状态 | 结果 |
|---|---|---|
| 解析验证（Bessel） | ✅ | $2.35\times10^{-6}$ |
| 网格收敛 | ✅ | $R=40$，$h=0.02/0.01/0.005$：固定半径 $\Phi(1)$ 的二阶收敛 $p=2.00$，梯度 $p=1.99$ |
| 边界敏感性（扩大 R） | ✅ | $R=24$：$\Delta\Phi=1.5\%$、$\Delta\text{grad}=0.05\%$；$R=40$：$0.065\%$、$0.002\%$ |
| 电荷守恒 | ✅ | 绝对残差都约 $5\times10^{-10}$；fixedMu 相对 $7\times10^{-11}$，fixedN 的 $\int\rho_q$ 本身 $\propto h$，只看绝对值 |
| 能量守恒 | ⚠️ 不适用 | 静态驱动系统没有能量守恒可检验；用方程残差（$\le7\times10^{-10}$）代替驻点检查 |
| 参数约束（第五力/WEP） | ❌ 未通过 | 见下节：演示参数被 MICROSCOPE 排除约 $4\times10^{6}$ 倍 |

**结论：求解器可信（前四项通过），但这个参数点不是物理的。**

## 第五力约束：演示参数被排除

无屏蔽轻标量的第五力与牛顿力之比为

$$\frac{F_5}{F_N}=2\beta^2 .$$

$\beta=10^{-4}$ 给出 $2\times10^{-8}$。MICROSCOPE（2022）的等效原理上限是 $|\eta|\lesssim5\times10^{-15}$，所以这个点被排除约

$$\frac{2\times10^{-8}}{5\times10^{-15}}\approx4\times10^{6}$$

倍。要存活，需要 $\beta\lesssim5\times10^{-8}$，或者一个真正的屏蔽机制。

**本模型没有屏蔽。** 密度项与裸质量项之比为

$$\frac{\beta^2\rho_{\rm Cu}/M_{\rm Pl}^2}{m_0^2}\approx1.7\times10^{-28}$$

（$\rho_{\rm Cu}=8.96$ g/cm³，$m_0=0.1$ m⁻¹，$M_{\rm Pl}=2.435\times10^{18}$ GeV）。铜的高密度在公式里能改 $m_{\rm eff}$，但数值上小了 28 个数量级。余弦势 + 指数耦合不是 chameleon。

因此 v1.0 的正确读法是：**一个通过全部数值验收的求解器 + 一个被实验排除的参数点**。这比声称"径向增强"有价值——它说明下一版必须引入 screening，或者把 $\beta$ 降到 $10^{-8}$ 量级。

## 本轮修掉的三个错误

1. **Poisson 装配多除了一次 $r$**：系数写成 $r_{i\pm1/2}B/(h^2r_i)$，右端又用 $-r_i\rho_i$，等价于解 $(1/r^2)(rB\varphi')'=-\rho$。改成保守形式 $r_{i\pm1/2}B/h^2$ 后，离散 Gauss 从 $0.63$ 降到 $7\times10^{-11}$，Poisson 残差从 $1.99$ 降到 $2\times10^{-10}$。
2. **生成文档的模板字符串吃掉反斜杠**：`\rho` 里的 `\r` 被 JS 解释成回车，`\alpha` 里的 `\a` 被解释成响铃。改用 `String.raw` 后 Markdown 的 LaTeX 才完整。
3. **上一版把电荷误差归因于"固定 N 与偏压过约束"是错的**：根因只是装配 bug。修正后 fixedN 也闭合（$5.7\times10^{-8}$）。fixedN 与 fixedMu 是物理集合差异，不是数值矛盾。

**v0.7 追记**：fixedN 归一化积分现在只覆盖 $[A,B]$（旧版多算边界外两个半格，带来 $O(h)$）；界面 $\nabla\varphi$ 改用等离子体侧二阶单侧差分；界面处 $\Phi'$ 改用左右二阶单侧差分平均。三项修完后固定半径场值与梯度均恢复二阶收敛（见 [`results-convergence.md`](results-convergence.md)）。

## 限制

- 一维轴对称、等温；无碰撞、电离、复合、粒子注入。
- 离子也是 Boltzmann；没有 Bohm 条件、没有真正的鞘层动力学。
- 导体内部未解 Poisson，电势设为常数。
- 参数是演示值，不是实验约束；第五力约束只是一阶估计，未做完整排除区扫描。

## 复算

```sh
node radial.mjs                            # R=6 快速演示
node radial.mjs --N 4001 --R 40            # 收敛结果
node radial.mjs --N 4001 --R 40 --ensemble fixedMu
node convergence.mjs                       # 网格/边界/电荷扫描
```
