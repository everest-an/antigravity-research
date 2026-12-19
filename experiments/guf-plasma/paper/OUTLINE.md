# 论文大纲：GUF 等离子体第五力的数值审计与实验排除

## 0. 定位

- **类型**：负结果 / 数值方法 / 约束论文。不是“发现反重力”。
- **核心命题**：一类“标量场—等离子体”第五力模型（GUF）在数值上可以自洽求解，但其基准参数点被 MICROSCOPE、量子 Casimir 压力和原子钟约束排除；余弦势 + 指数耦合没有密度屏蔽；等离子体不是有效的标量源。
- **贡献**：
  1. 一个通过 Bessel/离散 Gauss/网格/边界验收的 1D 与同轴求解器；
  2. e–i 与 e⁺e⁻ 的定量对照，澄清“电荷对称 ≠ 标量源为零”；
  3. β（物质）与 κ（电磁）分离：纯 κ 有场但零第五力；
  4. 把模型映射到标准 chameleon 参数化，给出排除区；
  5. 负能量账本：Casimir 上限与曲速/虫洞/反重力目标的 14–37 个数量级差距。

## 1. 标题（暂定）

**English:** *A numerical audit and experimental exclusion of a scalar-field–plasma fifth force*

**中文：** 《标量场—等离子体第五力的数值审计与实验排除》

备选标题：
- *No plasma window for chameleon fifth forces: a numerical and observational audit*
- *Fixed-N versus fixed-μ in scalar–plasma solvers, and why the benchmark point is excluded*

## 2. 摘要（草案）

We revisit a class of models in which a light scalar field couples to the trace of the plasma stress-energy tensor and to the electromagnetic invariant $F_{\mu\nu}F^{\mu\nu}$, motivated by reports of anomalous plasma-based antigravity. We develop one-dimensional planar and coaxial solvers with both fixed-particle-number and fixed-chemical-potential ensembles, and validate them against analytic Bessel solutions ($2.35\times10^{-6}$), discrete Gauss law ($\sim6\times10^{-10}$), grid refinement, and domain-extension tests. We show that the electron–ion and electron–positron cases differ through the mass-weighted trace: charge symmetry does not imply a vanishing scalar source. Separating the matter coupling $\beta$ from the electromagnetic coupling $\kappa$, we find that the $\kappa$-only case produces a scalar field but no fifth force. Mapping the model to a standard chameleon parameterization, the benchmark point $\beta=\kappa=10^{-4}$ is excluded by MICROSCOPE by a factor $\sim4\times10^{6}$ in the unscreened limit; the cosine potential with exponential coupling exhibits no density screening (the copper density term is 28 orders of magnitude below the bare mass); and the only chameleon window consistent with a plasma source is excluded by the quantum Casimir pressure constraint. We conclude that the model, in its current form, is not a viable fifth-force candidate, and identify the conditions under which a screened model could evade the bounds.

## 3. 章节

1. **Introduction**
   - GUF/等离子体反重力的动机（引用用户报告/公开说法，标注为 claim）。
   - 本文要检验的三个问题：第五力、电磁耦合、负能量/曲速。
   - 贡献列表。

2. **Model**
   - 作用量、场方程、$A(\Phi)$、$B_F(\Phi)$、$V(\Phi)$。
   - P（pNGB）与 D（dilaton）分支，不混用。
   - 固定 $N$ 与固定 $\mu$ 的热力学区分。
   - e–i 与 e⁺e⁻ 的迹：$T=-\sum n_s(m_s-\tfrac32T_s)$。

3. **Numerical method**
   - 1D 平面：三对角 + Picard/阻尼。
   - 同轴：四区、Bessel 基准、$4/h^2$ 轴心行、$1/r$ 归一化。
   - 离散 Gauss：$\int\rho_q 2\pi r\,dr=2\pi(r_aB_F\varphi'_a-r_bB_F\varphi'_b)$。
   - 验收表：Bessel、网格、边界、电荷、方程残差。

4. **Results**
   - e–i vs e⁺e⁻：$\Phi$、$\varphi$、$\delta n/n$、$a_\Phi$。
   - A–D 对照：$\kappa$ only（有场无力）、$\beta$ only、$\beta+\kappa$、$T_e/T_i/N_e$ 扫描。
   - 同轴剖面：$\Phi(r)$、$\varphi(r)$、$m_{\rm eff}(r)$、$a_\Phi(r)$。
   - 二阶收敛（固定半径 $\Phi(1)$ 观测阶 2.00，界面梯度 1.99）。

5. **Constraints**
   - MICROSCOPE：$F_5/F_N=2\beta^2$；$\beta=10^{-4}$ → $2\times10^{-8}$ vs $5\times10^{-15}$。
   - 密度屏蔽：$\beta^2\rho_{\rm Cu}/M_{\rm Pl}^2$ vs $m_0^2$；$1.7\times10^{-28}$。
   - chameleon 映射：Ratra–Peebles $n=1$，暗能量尺度电极主导；超轻窗口被量子 Casimir 压力排除（arXiv:2405.14638 Fig. 1b）。
   - 原子钟：$\Delta\alpha/\alpha=-(\kappa/M_{\rm Pl})\Delta\Phi$ 的量级。

6. **Discussion**
   - 为什么“等离子体是特殊源”不成立：$\rho_{\rm pl}\sim10^{-9}$ kg/m³ vs 铜 $10^4$ kg/m³。
   - 热等离子体的迹更小（$T\to\tfrac23m$ 时趋零）。
   - 只有非普适耦合或 screened 模型还有空间。
   - 负能量账本：Casimir $10^6$–$10^8$ J vs 曲速/虫洞 $10^{26}$–$10^{44}$ J。

7. **Conclusion**
   - 模型类在当前形式下不可行。
   - 三个可检验的下一步：screened model、$\kappa$ 通道的原子钟约束、非普适耦合。

8. **Appendices**
   - A. 离散算子与边界条件。
   - B. 收敛表与 Bessel 基准。
   - C. 单位与参数映射。
   - D. 复算脚本。

## 4. 图表

| 编号 | 内容 | 数据来源 |
|---|---|---|
| Fig. 1 | 几何与场剖面（平面/同轴） | `results.md`、`results-v10.md` |
| Fig. 2 | Bessel 基准与网格/边界收敛 | `results-convergence.md` |
| Fig. 3 | e–i vs e⁺e⁻ 的 $\Phi,\varphi,\delta n$ | `solver.mjs` |
| Fig. 4 | A–D 对照（$\beta/\kappa$ 分离） | `results-v08.md` |
| Fig. 5 | chameleon 排除区（MICROSCOPE/Casimir） | `CONSTRAINTS.md` |
| Table 1 | 参数与单位 | `MODEL.md` |
| Table 2 | 验收表 | `RADIAL.md` |
| Table 3 | 约束汇总 | `CONSTRAINTS.md` |

图已生成：`figs/fig1_geometry.svg` … `figs/fig5_negative_energy.svg`；由 `figures.mjs` 从论文数字生成。

## 5. 还缺什么（投稿前）

1. **同轴的 e–i vs e⁺e⁻**：已完成。$N=4001$、$R=40$：$\max|\Phi|=1.324$（e–i）vs $5.057\times10^{-3}$（e⁺e⁻），小 262 倍；电荷对称 ≠ 源为零；迹零点 $T=2m/3$，同轴总场零点 $T\approx3.46\,m_e$，且零点偏移随壁源 $\rho_w$ 线性移动（`results-zero-offset.md`：$T^*-2m/3=0.278\,\rho_w$，$\rho_w\to0$ 回到 $2m/3$）。见 `results-ee.md`、`results-ee-scan.md`。
2. **收敛阶**：已修到二阶。根因是 fixedN 归一化积分的半格/右端点误差与界面处 $\nabla\varphi$、$\Phi'$ 的差分处理；现在固定半径场值 $p=2.00$、梯度 $p=1.99$（`results-convergence.md`）。
3. **chameleon 全解**：线性化外部解 + 全非线性平板解都已完成（`results-chameleon.md`：$M=10^{-15}$ GeV 时 $m_{\rm eff}=2.18\times10^{-15}$ GeV、范围 9.1 cm、线性化 $\chi_{\rm mid}=0.648$、全非线性 $\chi_{\rm mid}=0.854$、壁面边界层 $\sim10^{-7}$ m，RK45 打靶独立校验）。Casimir 排除仍具决定性。
3b. **标度 no-go**：§6.1 给出 $a_5/a_N=2\beta^2(1+mr)e^{-mr}$，证明未屏蔽时等离子体是房间里最弱的源、被自己的固体电极压过；屏蔽是唯一出路，而唯一窗口被 Casimir 排除。
4. **文献**：把 GUF 的原始报告/说法列成 claim 表，逐条对应本文的检验。
5. **英文写作**：目前是中文大纲；投稿需要英文全文。

## 6. 目标期刊 / 预印本

- **首选**：arXiv:gr-qc / physics.plasm-ph 预印本。
- **期刊**：*Classical and Quantum Gravity*、*Physical Review D*（若强调 no-go）、*Physics of Plasmas*（若强调求解器/等离子体）。
- **负结果/基础物理**：*Foundations of Physics*。
- **不建议**：Nature/Science——没有正信号，也没有普适的新定理。

## 7.  companion paper（已完成）

**《Negative-energy constraints on exotic aerospace propulsion: an audit of the AAWSAP reference documents》**

- 37 份 AAWSAP DIRD 的分类、负能量需求、量子不等式。
- 纯技术审计，不涉及来源判断；见 `experiments/advanced-propulsion/paper/`。
- 目标：arXiv gr-qc + physics.pop-ph。

## 8. 一句话

**能写，但要把标题里的“发现”改成“审计与排除”；这篇论文的价值在于把一条路线关掉，而不是打开一扇门。**
