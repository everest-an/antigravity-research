# 三种屏蔽机制的非对称屏蔽判据

由 **screening-models.mjs** 生成。问题：能否让固体电极被屏蔽（$s_{\rm el}\ll1$）而稀薄等离子体不屏蔽（$s_{\rm pl}\sim1$），**并且**等离子体信号可观测（$a_{\rm pl}>10^{-15}$ m/s$^2$）？

## 0. 共同前提

- 电极：10 kg、0.3 m，$\Phi_N^{\rm el}=2.48e-26$，$a_N^{\rm el}=7.42e-9$ m/s$^2$。
- 等离子体：1 m$^3$ 铜等离子体，$\Phi_N^{\rm pl}=2.61e-34$，$a_N^{\rm pl}=7.82e-17$ m/s$^2$。
- 杠杆：$\Phi_N^{\rm el}/\Phi_N^{\rm pl}=M_{\rm el}/M_{\rm pl}=9.5e+7$；$\rho_{\rm Cu}/\rho_{\rm pl}=8.5e+10$。这是“电极天然比等离子体更容易被屏蔽”的根源。

## 1. chameleon n=1（$V=\Lambda^5/\phi$）

薄壳因子 $s=(\phi_{\rm bg}-\phi_{\rm c})/(6\beta M_{\rm Pl}\Phi_N)$。在候选点 $\beta=10$：$s_{\rm el}=2.0\times10^{-10}$、$s_{\rm pl}=1$——非对称屏蔽**成立**。但该点（$M_c=0.1M_{\rm Pl}$、$\Lambda=10^{-6}$ eV）落在量子 Casimir 排除区（§5.3、图 6）。

## 2. dilaton（$V=V_0e^{-\lambda\phi/M_{\rm Pl}}$，常数 $\beta$）

$\phi(\rho)=(M_{\rm Pl}/\lambda)\ln(\lambda V_0/\beta\rho)$，$m^2(\rho)=\lambda\beta\rho/M_{\rm Pl}^2$，薄壳 $s=\Delta\ln\rho/(6\lambda\beta\Phi_N)$：

- 电极被屏蔽：$s_{\rm el}<1\Rightarrow \lambda\beta>1.69e+26$；
- 等离子体不屏蔽：$s_{\rm pl}>1\Rightarrow \lambda\beta<1.18e+34$；
- 所以非对称带 $\lambda\beta\in[1.69e+26, 1.18e+34]$ 存在。

但在整个带内真空范围 $\lambda_{\rm vac}=M_{\rm Pl}/\sqrt{\lambda\beta\rho_{\rm vac}}$ 只有 1.78e+7$–2.13e+3$ m（远大于任何实验室尺度），且信号需要 $\beta>2.5$。长程 + $\beta>1$ 的第五力被扭转天平/Eöt–Wash 按 $2\beta^2\approx12.8$ 对 $10^{-4}$ 的约束排除约 14 个数量级。

> **更正（symmetron 一般 λ）**：上面第 3 节固定了 $\lambda=1$。放开 $\lambda$ 后，$M_s\approx46$–$100$ GeV、$\lambda\lesssim0.03$、$\mu\lesssim4.65\times10^{-16}$ GeV 存在一个满足 $a_{\rm el}<10^{-15}<a_{\rm pl}$ 的窄窗口；但它和 chameleon 一样被量子 Casimir 压力排除（壁内 $\phi=0$，近 Dirichlet 边界，附加 $\tfrac12$ 电磁 Casimir 压力）。详见 `results-symmetron-general.md`。

## 3. symmetron（$V=-\tfrac12\mu^2\phi^2+\tfrac14\lambda\phi^4$，$A=1+\phi^2/2M_s^2$）

屏蔽因子 $s=M_s/(R\sqrt{\rho})$（$\delta=M_s/\sqrt{\rho}$ 是介质内康普顿波长）：

- 电极被屏蔽：$M_s<9.46e+6$ GeV；
- 等离子体不屏蔽：$M_s>3.25e+1$ GeV。

耦合 $g=\phi_vM_{\rm Pl}/M_s^2=\mu M_{\rm Pl}/(\sqrt\lambda M_s^2)$。信号需要 $2g^2a_N^{\rm pl}>10^{-15}$，即 $g>2.5$；同时范围 $\lambda_0=1/\sqrt2\mu$ 必须 $\gtrsim0.3$ m（否则被 Yukawa 压掉），即 $\mu\lesssim4.65e-16$ GeV。代入 $\lambda=1$：$g>2.5$ 要求 $M_s<21.2$ GeV。**这与“等离子体不屏蔽”的 $M_s>32.5$ GeV 直接矛盾**。

所以 symmetron **没有自洽的非对称+可观测点**——不需要 Casimir，光靠内部量纲就自相矛盾。

## 4. 结论

| 机制 | 非对称带 | 失败 |
|---|---|---|
| chameleon | 有 | 参数点被 Casimir 排除 |
| dilaton | 有 | 长程 + 大 β，被 Eöt–Wash/扭转天平排除 |
| symmetron | 无 | 信号与“等离子体不屏蔽”量纲矛盾 |

**三种标准屏蔽机制都打不开“电极屏蔽 + 等离子体可见”的窗口。** 这支持 ROADMAP.md 的结论：出路不在调屏蔽势的参数，而在新粒子（暗部门）或换观测量。

## 复算

\`\`\`sh
node experiments/guf-plasma/screening-models.mjs
\`\`\`
