# Symmetron 的一般 λ 分析：一个小窗口，但被量子 Casimir 压力关闭

由 **symmetron-general.mjs** 生成。$V=-\mu^2\phi^2/2+\lambda\phi^4/4$，$A=1+\phi^2/(2M_s^2)$，范围 $\lambda_0=1/(\sqrt2\mu)$，临界密度 $\rho_{\rm crit}=\mu^2M_s^2$，真空耦合 $g=M_{\rm Pl}\mu/(\sqrt\lambda M_s^2)$。
对称相（致密物体内）的薄壳把第五力压低 $(\delta/R)^2$，$\delta=M_s/\sqrt\rho$；等离子体若 $\rho_{\rm pl}<\rho_{\rm crit}$ 且 $\delta_{\rm pl}/R>1$ 则不屏蔽。

之前 screening-models.mjs 固定 $\lambda=1$ 且只用“s<1”阈值判据，得到“无自洽点”。放开 $\lambda$ 后：

- 等离子体破缺相：$M_s>\sqrt{\rho_{\rm pl}}/\mu \ge 45.9$ GeV（取 $\mu=\mu_{\max}=4.65e-16$ GeV，范围 0.3 m）。
- 等离子体不屏蔽：$\delta_{\rm pl}/R_{\rm pl}=M_s/(R\sqrt{\rho_{\rm pl}})=M_s/32.5\,\mathrm{GeV}>1$ 自动满足。
- 信号 $a_{\rm pl}=2g^2a_N^{\rm pl}\,Y(r)>10^{-15}$ 决定 $\lambda$ 的上限；电极残余 $a_{\rm el}=2g^2(\delta_{\rm el}/R)^2a_N^{\rm el}Y(r)$ 决定下限。

| $M_s$ (GeV) | $\mu$ (GeV) | $\lambda$ | $g$ | $a_{\rm pl}$ (m/s²) | $a_{\rm el}$ (m/s²) | 结论 |
|---|---|---|---|---|---|---|
| 45.9 | 4.65e-16 | 2.99e-2 | 3.11 | 1.11e-15 | 2.48e-18 | 否 |
| 46 | 4.65e-16 | 2.97e-2 | 3.11 | 1.11e-15 | 2.49e-18 | **naive window** |
| 50 | 4.65e-16 | 2.13e-2 | 3.11 | 1.11e-15 | 2.94e-18 | **naive window** |
| 60 | 4.65e-16 | 1.03e-2 | 3.11 | 1.11e-15 | 4.24e-18 | **naive window** |
| 80 | 4.65e-16 | 3.24e-3 | 3.11 | 1.11e-15 | 7.53e-18 | **naive window** |
| 100 | 4.65e-16 | 1.33e-3 | 3.11 | 1.11e-15 | 1.18e-17 | **naive window** |

## 这个窗口被什么排除

- 真空里标量质量 $m_0=\sqrt2\mu=6.6\times10^{-7}$ eV，在微米间隙里等价于无质量标量；
- 铜壁处于对称相（$\rho_{\rm Cu}\gg\rho_{\rm crit}$），壁内 $\phi=0$，且滑移长度 $\delta_{\rm el}=1.46\,\mu$m 很小（表面场 $\phi_s/\phi_v\approx 1/(1+m_{\rm in}/m_0)=5\times10^{-6}$）→ 壁对真空中的标量涨落是近似 Dirichlet 边界；
- 一个无质量实标量在 Dirichlet 板间贡献 $\tfrac12$ 的电磁 Casimir 压力（$E/A=-\pi^2\hbar c/1440d^3$ vs 电磁 $-\pi^2\hbar c/720d^3$）→ 总压力比纯电磁大 50%；
- 微米级 Casimir 实验与电磁理论符合到约 1% 量级 → 额外 50% 被排除（与 chameleon 的 Brax–Fichet 量子压力约束同源）。

**结论：对称性破缺（symmetron）在放开 λ 后存在一个狭窄的“电极隐藏 + 等离子体可见”窗口（$M_s\approx46$ GeV，$\lambda\lesssim0.03$，$\mu\lesssim4.65\times10^{-16}$ GeV），但和 chameleon 一样被量子 Casimir 压力排除。**

## 复算
```sh
node experiments/guf-plasma/symmetron-general.mjs
```
