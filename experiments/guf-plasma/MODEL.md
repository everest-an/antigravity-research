# GUF · 标量场—等离子体模型（v0.2 → v1.0）

本文件把两份报告整理成可计算的形式，并逐条核对推导。**只保留能复算的方程**；不能证的放在最后一节。

## 1. 作用量与场方程

自然单位 $c=\hbar=k_B=1$，度规 $(-,+,+,+)$：

$$S=\int d^4x\sqrt{-g}\left[\frac{M_{\rm Pl}^2}{2}R-\frac12(\nabla\Phi)^2-V(\Phi)-\frac14 B_F(\Phi)F_{\mu\nu}F^{\mu\nu}\right]+S_{\rm pl},$$

$$S_{\rm pl}=-\sum_s\int m_{s,0}A_s(\Phi)\,ds+\sum_s q_s\int A_\mu dx^\mu,$$

$$m_s(\Phi)=m_{s,0}A_s(\Phi),\qquad \alpha_s(\Phi)=\frac{d\ln A_s}{d\Phi}.$$

变分得

$$\Box\Phi=V_{,\Phi}+\frac14 B_{F,\Phi}F_{\mu\nu}F^{\mu\nu}-\sum_s\alpha_s T_s,$$

$$\nabla_\mu\left(B_FF^{\mu\nu}\right)=J^\nu,\qquad M_{\rm Pl}^2G_{\mu\nu}=T^{(\Phi)}_{\mu\nu}+T^{(F)}_{\mu\nu}+T^{(m)}_{\mu\nu}.$$

**符号核对.** 非相对论理想气体 $T_s=-\rho_s+3p_s=-n_s(m_s-\tfrac32T_s)<0$，故 $-\alpha_sT_s=+\alpha_sn_s(m_s-\tfrac32T_s)$，源项为正。两份报告的符号一致。

**量纲.** $[\Phi]=1$，$[M_{\rm Pl}]=1$，$[R]=2$，$[F_{\mu\nu}]=2$，$[V]=4$，$[A]=[B_F]=0$；每项质量维度均为 4。

## 2. 密度：必须带 $m^{3/2}$

$$f_s\propto\exp\!\left[-\frac{H_s-\mu_s}{T_s}\right],\qquad H_s=\sqrt{p^2+m_s^2(\Phi)}+q_s\varphi .$$

$$\boxed{\,n_s=g_s\left(\frac{m_sT_s}{2\pi}\right)^{3/2}\exp\!\left[\frac{\mu_s-m_s-q_s\varphi}{T_s}\right]\,}$$

**核对.** $\int d^3p\,e^{-p^2/(2mT)}=(2\pi mT)^{3/2}$。$\Phi$ 改变 $m_s$ 时，相空间体积按 $m_s^{3/2}$ 变化。v0.9 的修正是对的。

**两种热力学条件.**

- 开放：$\mu_s$ 固定（可与储库交换）。
- 封闭：$N_s=\int n_s\,dz$ 固定，$\mu_s$ 由积分约束反解。

求解器采用**封闭系统**，用参考密度 $n_{s0}$ 重写：

$$n_s(z)=n_{s0}\left(\frac{m_s}{m_{s,0}}\right)^{3/2}\exp\!\left[-\frac{m_s-m_{s,0}}{T_s}-\frac{q_s\varphi}{T_s}\right],\qquad n_{s0}=\frac{N_s}{\int S_s\,dz},$$

既避免 $\exp(-\mu/T)$ 溢出，又严格满足 $N_s$ 守恒。

相对论情形（未实现）：$n_s=\dfrac{g_sm_s^2T_s}{2\pi^2}K_2(m_s/T_s)e^{(\mu_s-q_s\varphi)/T_s}$。

## 3. 一维静电平衡

$$-\frac{d}{dz}\left[B_F(\Phi)\frac{d\varphi}{dz}\right]=\sum_sq_sn_s+\rho_{\rm ext},$$

$$\Phi''=V_{,\Phi}-\frac12B_{F,\Phi}\varphi'^2+\sum_s\alpha_sn_s\left(m_s-\frac32T_s\right).$$

## 4. 两条分支必须分开

**P（pNGB，周期）**

$$V=m_0^2f^2[1-\cos(\Phi/f)],\quad A_s=e^{\epsilon_s\sin(\Phi/f)},\quad B_F=e^{\epsilon_\gamma\sin(\Phi/f)},$$

$$\alpha_s=\frac{\epsilon_s}{f}\cos(\Phi/f),\qquad B_{F,\Phi}=\frac{\epsilon_\gamma}{f}B_F\cos(\Phi/f).$$

**D（dilaton-like，指数）**

$$A_s=e^{\beta_s\Phi/M_{\rm Pl}},\quad B_F=e^{\kappa\Phi/M_{\rm Pl}},\quad V=\frac12m_0^2\Phi^2,$$

$$\alpha_s=\beta_s/M_{\rm Pl},\qquad B_{F,\Phi}=\kappa B_F/M_{\rm Pl}.$$

**不能混用.** 指数耦合的结论不能当成 pNGB 的结论；两条分支的参数分别扫描。

## 5. 线性响应：e–i 与 e⁺e⁻ 不等价

$$\delta\ln n_s=\alpha\left(\frac32-\frac{m_s}{T_s}\right)\delta\Phi-\frac{q_s}{T_s}\delta\varphi .$$

局部准中性 $\delta n_e=\delta n_i$：

$$e\,\delta\varphi=\alpha\frac{m_e/T_e-m_i/T_i}{1/T_e+1/T_i}\delta\Phi .$$

$T_e=T_i$ 时 $e\delta\varphi=\alpha(m_e-m_i)\delta\Phi/2$；氢等离子体由离子质量主导。e⁺e⁻（同质量、同温、同耦合、等密度）：$\delta\varphi=0$。

**核对.** $3/2$ 项在 $T_e=T_i$ 时相消；温度不同时保留上式。这是线性、准中性、小扰动结果；鞘层、扩散电势、ambipolar 场必须先扣除。

## 6. Yukawa 第五种力（v0.2）

静态弱场、$V=\tfrac12m_\Phi^2\Phi^2$：

$$(\nabla^2-m_\Phi^2)\Phi=\frac{\beta}{M_{\rm Pl}}\rho,\qquad \Phi(r)=-\frac{\beta M_s}{4\pi M_{\rm Pl}}\frac{e^{-m_\Phi r}}{r}.$$

$$\frac{|a_\Phi|}{|a_N|}=2\beta^2(1+m_\Phi r)e^{-m_\Phi r},\qquad \lambda_\Phi=1/m_\Phi .$$

**核对.** 用 $M_{\rm Pl}=1/\sqrt{8\pi G}$：$a_\Phi=\beta^2M_s(1+mr)e^{-mr}/(4\pi M_{\rm Pl}^2r^2)$，$a_N=GM_s/r^2$，比值 $=2\beta^2(1+mr)e^{-mr}$。正确。

**电磁常数.** $\alpha_{\rm em}=e^2/(4\pi B_F)$，故 $\delta\ln\alpha_{\rm em}=-\delta\ln B_F$；对 $B_F=e^{-2\zeta\Phi/M_{\rm Pl}}$，$\Delta\ln\alpha_{\rm em}=2\zeta\Delta\Phi/M_{\rm Pl}$。

## 7. 自由能与稳定性

$$F=\int dz\left[\frac12\Phi'^2+V(\Phi)+\frac{D^2}{2B_F}+\sum_s\left\{m_sn_s+T_sn_s\left[\ln\left(\frac{n_s\lambda_s^3}{g_s}\right)-1\right]\right\}\right],$$

$$D=B_FE,\quad D'=\sum_sq_sn_s+\rho_{\rm ext},\quad \lambda_s=\sqrt{2\pi/(m_sT_s)}.$$

在固定 $N_s$ 与 Gauss 约束下要求 $\delta^2F\ge0$。求解器目前用残差、网格加密与参数敏感性作为数值检验；完整二阶变分是 v1.0 的后续工作。

## 8. 实验约束（v0.2）

- **MICROSCOPE 2022**：$\eta\sim10^{-15}$。对差分耦合是强限制。对**无屏蔽**的普适耦合，$F_5/F_N=2\beta^2$；$\beta=10^{-4}$ 给出 $2\times10^{-8}$，已被排除约 $4\times10^6$ 倍（见 §11）。
- **Banks et al., PRD 2026**：10 m 长基线原子干涉仪 + Q-flip，预言对 chameleon / symmetron 类屏蔽模型改善 1–1.5 个数量级。这是实验方案，不是发现。
- **Dzuba, Flambaum & Mansour, PRD 2024**：Al⁺/Hg⁺、Yb⁺/Cs 频率比约束光子、核子、电子的标量耦合；对应 $\Delta\ln\alpha_{\rm em}=2\zeta\Delta\Phi/M_{\rm Pl}$。
- 这些约束给出 $\beta,\zeta,m_\Phi$ 的允许空间；下一步是把求解器的参数扫描叠到这些排除区上。

## 9. 不能证的

- **NEC 与虫洞**：正则标量 $T_{\mu\nu}k^\mu k^\nu=(k^\mu\nabla_\mu\Phi)^2\ge0$，$B_F>0$ 的电磁场与普通物质同样满足 NEC；最小模型没有经典可穿越虫洞所需的负能量。
- **曲速**：2026 年的能量条件检验（Le 2026；Barzegar et al. 2026）在基准参数下四类泡壁均违反 NEC；找到度规不等于找到能产生它的物质。
- **反重力**：本模型没有引入引力屏蔽项。
- **新力**：本文件只做平衡态、线性响应与第五力参数化；没有声称观测到任何 GUF 信号。

## 10. 复算

```sh
node solver.mjs                 # 四个工况
node solver.mjs --case=P-ei     # 单工况
```

## 11. v1.0：耦合分离、电磁不变量与同轴验收

**两个耦合必须分开.** $\beta$ 只进物质扇区，$\kappa$ 只进电磁扇区：

$$a_\Phi=-\frac{\beta}{M_{\rm Pl}}\nabla\Phi,\qquad \delta\ln\alpha_{\rm em}=-\delta\ln B_F=-\frac{\kappa}{M_{\rm Pl}}\delta\Phi.$$

只开 $\kappa$ 时标量场可以非零（由 $F^2$ 驱动），但 $a_\Phi=0$——纯电磁耦合不产生第五种力。v0.8 的 A 组（$\kappa$ only）验证了这一点：$\max|\Phi|=8.7\times10^{-7}$，$a_\Phi=0$。

**两个电磁不变量.** $F_{\mu\nu}F^{\mu\nu}=2(B^2-E^2)$，$F_{\mu\nu}\tilde F^{\mu\nu}=-4\mathbf E\cdot\mathbf B$。作用量只含前者；$\mathbf E\cdot\mathbf B\neq0$ 不会额外驱动 $\Phi$。Maxwell 约束：

$$\nabla\cdot(B_F\mathbf E)=\rho_q,\qquad \nabla\cdot\mathbf B=0.$$

**同轴 v1.0.** 四区（铜电极—等离子体—铜壁—真空）联立求解，Bessel 基准 $2.35\times10^{-6}$；网格、边界、电荷、方程残差四项通过（详见 `RADIAL.md`、`results-convergence.md`）。fixedN 与 fixedMu 必须分开声明：前者固定总粒子数，后者固定参考密度。

**参数约束.** 无屏蔽时 $F_5/F_N=2\beta^2$；$\beta=10^{-4}$ 给出 $2\times10^{-8}$，被 MICROSCOPE 的 $|\eta|\lesssim5\times10^{-15}$ 排除约 $4\times10^6$ 倍。余弦势 + 指数耦合在本参数下没有密度屏蔽：铜的密度项比裸质量项小 28 个数量级。要存活，需要 $\beta\lesssim5\times10^{-8}$，或一个真正的 screening 机制。
