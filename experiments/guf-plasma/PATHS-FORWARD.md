# 负结果之后：三条剩余路径的定量评估

本文件是对 `ROADMAP.md` 的更新与收口。主论文 v0.9（`paper/draft.md`）已经排除了 GUF 类的普适标量—等离子体第五力；`ROADMAP.md` 把剩余的开口归为三条：新势函数、非普适/暗部门耦合、换观测量。自那以后新增了四项结果：

- 三种标准屏蔽机制（chameleon / dilaton / symmetron）的判据对比：`results-screening-models.md`
- KK 统一关系 $\kappa/\beta=-3$ 的排除：`KK-UNIFICATION.md`
- 选择性耦合（只耦合电子 / 只耦合离子 / 混合）的数值对照：`selective.mjs`、`results-selective.md`
- 徐氏试验的复现审计与三维模拟：`../xu-gap/`

本文把每条路径写成“要成立必须满足什么、现在卡在哪、还差什么”，并给出暗部门模型在作用量层面的定义与量级估计。

---

## 0. 已关闭的通道

| 通道 | 排除依据 | 文件 |
|---|---|---|
| 未屏蔽普适耦合（基准 $\beta=10^{-4}$） | MICROSCOPE：$2\beta^2=2\times10^{-8}$ 对 $\eta\lesssim5\times10^{-15}$，高 $4\times10^6$ 倍 | `paper/draft.md` §5.1 |
| 未屏蔽普适耦合（等离子体 vs 电极） | 标度 no-go：同体积等离子体比铜弱 11 个数量级，被自身电极压过 | `paper/draft.md` §6.1 |
| 余弦势 + 指数耦合的密度屏蔽 | 铜中密度项比裸质量小 28 个数量级；要屏蔽需 $\beta\approx7.7\times10^9$ | §5.2 |
| chameleon $n=1$（$\beta=10$，$M_c=0.1M_{\rm Pl}$） | 唯一超轻窗口 $\Lambda\sim10^{-6}$ eV 落在量子 Casimir 压力排除区 | `CONSTRAINTS.md`、`results-casimir.md` |
| dilaton | 非对称带存在，但真空范围 $10^3$–$10^7$ m 且需 $\beta>2.5$，被扭转天平/Eöt–Wash 排除约 14 阶 | `results-screening-models.md` |
| symmetron | 固定 $\lambda=1$ 时无自洽点；放开 $\lambda$ 后有窄窗口（$M_s\gtrsim46$ GeV，$\lambda\lesssim0.03$，$\mu\lesssim4.65\times10^{-16}$ GeV：$a_{\rm pl}\approx1.1\times10^{-15}$，$a_{\rm el}\approx2.5\times10^{-18}$），但被量子 Casimir 压力排除（壁内 $\phi=0$ 的 Dirichlet 标量加 $\tfrac12$ 电磁 Casimir 压力） | `results-screening-models.md`, **`results-symmetron-general.md`** |
| 动力学屏蔽（Vainshtein / K-mouflage / Phaedrus；luminal Horndeski 分类） | 非对称屏蔽要求 $nq>1$（$F_5/F_N\propto(r/r_\star)^n$，$r_\star\propto M^q$）；已知机制 $nq\le1$（Vainshtein 0.5、K-mouflage 2/3、Phaedrus $\le1$）→ $a_{\rm pl}\le a_{\rm el}$，等离子体永远比电极弱 | **`results-screening-asymmetry.md`** |
| 选择性标准模型耦合（只耦合电子/离子） | 数值对照：相对基准最多 2.2 倍（冷电子），与 $10^{11}$ 密度差无关 | **`results-selective.md`** |
| $\kappa$ 通道（$\beta$ 取 MICROSCOPE 上限、$\kappa$ 自由） | 同一标量场同时移动 $\alpha_{\rm em}$；原子钟限制 $\Delta\alpha/\alpha$：$a_\kappa\le \beta E\sqrt{\Delta\alpha/\alpha}/(3M_{\rm Pl})$。$E=2\times10^6$ V/m、$\Delta\alpha<10^{-12}$ 时 $a\le4\times10^{-18}$ m/s²（10 eV 热辐射源 $3.6\times10^{-16}$） | **`results-kappa-channel.md`** |
| KK 统一（$\kappa/\beta=-3$） | MICROSCOPE 高 14 阶、PPN 高 4 阶、原子钟高 6 阶 | `KK-UNIFICATION.md` |
| 宏观负能量 / 曲速 / 虫洞 | 量子不等式；Casimir 上限与需求差 17–35 个数量级 | `../advanced-propulsion/` |

---

## 1. 路径 A：新势函数（非对称屏蔽）

### 1.1 三个必须同时满足的条件

1. **电极外场被压住**：$a_5^{\rm el}\lesssim10^{-15}$ m/s²。10 kg、0.3 m 电极对应薄壳因子 $s_{\rm el}\lesssim10^{-9}$（$\beta=10$ 时 $s_{\rm el}=2\times10^{-10}$ 已达标）。
2. **等离子体不被屏蔽且信号可见**：$s_{\rm pl}\sim1$，$a_5^{\rm pl}\gtrsim10^{-15}$ m/s²（1 m³ 铜等离子体，$n_e=10^{18}$ m⁻³）。
3. **不落入已有约束**：量子 Casimir 压力、原子/中子干涉、qBounce、扭转天平。

### 1.2 现状

只有 chameleon $n=1$ 在候选点同时满足 1、2（$M_c=0.1M_{\rm Pl}$、$\Lambda=10^{-6}$ eV、$\beta=10$）。该点在 Fischer–Käding–Pitschmann（arXiv:2405.14638）Fig. 1b 的 **Quantum Casimir pressure** 排除区内（`CONSTRAINTS.md`）。dilaton 在第 3 条上被长程第五力排除；symmetron 在内部量纲上就矛盾。**没有一种标准势能同时过三条。**

### 1.3 想救活需要什么

薄壳因子 $s=(\phi_{\rm bg}-\phi_{\rm c})/(6\beta M_{\rm Pl}\Phi_N)$。要让电极 $s_{\rm el}\le10^{-9}$ 而等离子体 $s_{\rm pl}\ge1$（$\Phi_N^{\rm el}=2.48\times10^{-26}$，$\Phi_N^{\rm pl}=2.61\times10^{-34}$），要求同一个势在两种密度下给出：

- 电极处场偏移 $\Delta\phi_{\rm el}\lesssim3.6\times10^{-15}$ GeV；
- 等离子体处场偏移 $\Delta\phi_{\rm pl}\gtrsim3.8\times10^{-14}$ GeV（$\beta=10$）。

也就是：**场在等离子体密度下必须离背景值远，在固体密度下必须贴紧密度极小值**，而且真空（$\rho_{\rm vac}=4.3\times10^{-36}$ GeV⁴）里的势能密度差不能被微米级 Casimir 实验看到。chameleon 的前两条做到了，第三条被 Casimir 杀掉。

新势函数必须改变的是**真空与固体两个极小值之间的真空能差**，或者让场在微米间隙内根本不受边界影响。这不是调参数能解决的：需要一个明确的 $V(\phi)$ 候选，并逐点对照 Fischer et al. 2024 的三张排除图（chameleon、symmetron、dilaton）。目前**没有已知候选**通过。这一条是模型构造问题，不是数值问题。

### 1.4 动力学屏蔽的指数界限（2026 新分类的直接推论）

把 2026 年 luminal Horndeski 屏蔽分类（Sirera 等，PRD 114, 064028 (2026)）用到非对称屏蔽上：屏蔽半径内 $F_5/F_N\sim(r/r_\star)^n$，$r_\star\propto M^q$。对同一距离的电极（10 kg）与等离子体（$1.06\times10^{-7}$ kg）：

$$\frac{a_{\rm pl}}{a_{\rm el}}=\left(\frac{M_{\rm pl}}{M_{\rm el}}\right)^{1-nq}.$$

要 $a_{\rm el}\le10^{-15}\le a_{\rm pl}$ 需要 $a_{\rm pl}>a_{\rm el}$，即 **$nq>1$**。所有已知机制：立方 Vainshtein（$n=3/2$，$q=1/3$）→ $nq=0.5$，比值 $1.0\times10^{-4}$；K-mouflage（$n=4/3$，$q=1/2$）→ $2/3$，比值 $2.2\times10^{-3}$（$m\to\infty$ 才趋近 1）；四/五阶 Galileon → $0.67/0.75$；Phaedrus（$q=1$，$n\le1$）→ $nq\le1$，最大效率时 $a_{\rm pl}=a_{\rm el}$ 边界。**没有一个过线。** 只有势屏蔽能做非对称：chameleon 薄壳（比值 53）与放开 $\lambda$ 的 symmetron（$a_{\rm pl}/a_{\rm el}\approx 4\times10^{2}$）都能过，但两者都因真空中的轻标量被致密壁钉住（Dirichlet）而贡献量子 Casimir 压力，被排除。完全等价于“能过非对称的都过不了 Casimir，过了 Casimir 的都过不了非对称”。

构造要求：新机制必须 $nq>1$（例如 $q=1/3$ 时 $n>3$），同时真空传递模不能被壁钉住（避开 Casimir）又不能重到力程 $<\mu$m。目前没有显式模型。

---

## 2. 路径 B：非普适耦合

### 2.1 标准模型内的选择性耦合（已关闭）

把标量源拆成 $\beta_e n_e(m_e-\tfrac32T_e)+\beta_i n_i(m_i-\tfrac32T_i)$，壁源按质量分数拆分（铜：$\varepsilon_e=Z m_e/(Am_N+Zm_e)=2.49\times10^{-4}$，$\varepsilon_i=0.99975$）。`selective.mjs` 在同轴四区求解器里跑了四种组合：

| 工况 | 相对基准的 $S_{\rm pl}/S_{\rm wall}$ |
|---|---|
| 全耦合（基准） | 1.00 |
| 只耦合离子 | 1.00 |
| 只耦合电子 | 1.10（$T_e=m_e$ 时；冷电子上限 2.19） |
| 0.5β 电子 + 0.5β 离子 | 1.00 |

**换耦合对象最多 2.2 倍**。原因：铜壁含有全部标准模型物种，每电子对应的壁质量 $Am_N/Z=4020\,m_e$ 与等离子体每电子质量同量级；真正的压制来自密度比 $\rho_{\rm Cu}/\rho_{\rm pl}\approx8.5\times10^{10}$。路径 B 在标准模型内不成立。

### 2.1b $\kappa$ 通道（已关闭）

一个看似能绕过“墙源”的角落：把物质耦合 $\beta$ 压到 MICROSCOPE 上限（$\beta\le5\times10^{-8}$），让电磁耦合 $\kappa$ 任意大；等离子体里的电场通过 $\tfrac14B_{F,\phi}F^2=-\tfrac{\kappa}{2M_{\rm Pl}}E^2$ 源出标量场，墙内 $E=0$ 不源出。对半径 $L$、内部电场 $E$ 的等离子体：

$$a_\Phi=\frac{\beta\kappa E^2L}{6M_{\rm Pl}^2},\qquad \frac{\Delta\alpha}{\alpha}\simeq\frac{\kappa^2E^2L^2}{4M_{\rm Pl}^2}\quad\Rightarrow\quad \frac{\Delta\alpha}{\alpha}=\frac{9M_{\rm Pl}^2a^2}{\beta^2E^2},\quad a\le\frac{\beta E}{3M_{\rm Pl}}\sqrt{\frac{\Delta\alpha}{\alpha}}.$$

同一个标量场必然同时移动 $\alpha_{\rm em}$。取 $E=2\times10^6$ V/m、$\beta=5\times10^{-8}$：若要求 $a=10^{-15}$ m/s²，需要 $\kappa=6\times10^{17}$，伴随 $\Delta\alpha/\alpha=6\times10^{-8}$——比原子钟比较（$\sim10^{-18}$，保守 $10^{-12}$）高 4–10 个量级。反过来，在 $\Delta\alpha/\alpha<10^{-12}$ 下 $a_\kappa\le4\times10^{-18}$ m/s²；用 $10^{-18}$ 则 $\le4\times10^{-21}$ m/s²。即使把源换成 10 eV 等离子体的热辐射（$E_{\rm eff}=\sqrt{2u}$），上限也只有 $4\times10^{-16}$ m/s²。**这条角落也关闭**（`results-kappa-channel.md`；假设标量足够轻，力程 $\gtrsim0.3$ m）。

### 2.2 暗部门：作用量层面的定义

要把耦合对象从壁中拿掉，只能引入新粒子。最小模型：

$$S=\int d^4x\sqrt{-g}\Big[\frac{M_{\rm Pl}^2}{2}R-\frac12(\partial\phi)^2-V(\phi)-\frac14B_F(\phi)F_{\mu\nu}F^{\mu\nu}-\frac14B_D(\phi)X_{\mu\nu}X^{\mu\nu}-\frac{\varepsilon}{2}F_{\mu\nu}X^{\mu\nu}\Big]+S_{\rm SM}+S_{\rm dark},$$

$$S_{\rm dark}=-\sum_D\int m_{D,0}A_D(\phi)\,ds+\sum_D q_D\int X_\mu\,dx^\mu,\qquad \alpha_D=\frac{d\ln A_D}{d\phi},\quad \beta_{\rm SM}\equiv\alpha_{\rm SM}.$$

标量方程：

$$\Box\phi=V_{,\phi}+\frac14B_{F,\phi}F^2+\frac14B_{D,\phi}X^2-\alpha_{\rm SM}T_{\rm SM}-\sum_D\alpha_D T_D.$$

两个树级事实：

1. **若 $\alpha_{\rm SM}=0$**：标准模型物质感受不到 $\phi$，$a_{\rm SM}=0$。暗等离子体可以源出 $\phi$，但没有任何力作用到飞行器上。树级无推进。
2. **若 $\alpha_{\rm SM}\neq0$**：暗源 $M_D$ 与标准模型检验质量之间的力
   $$a_{\rm SM}=2\beta_{\rm SM}\beta_D\,G\,\frac{M_D}{r^2}.$$
   要 $a=1$ m/s²、$r=0.3$ m：$M_D=6.7\times10^{8}/(\beta_{\rm SM}\beta_D)$ kg。
   - 长程标量被 MICROSCOPE 限制 $\beta_{\rm SM}\lesssim5\times10^{-8}$；取 $\beta_D=5\times10^{-8}$ 需 $M_D=2.7\times10^{23}$ kg（约 0.05 个地球质量）；即使 $\beta_D=1$ 也需 $1.4\times10^{16}$ kg。
   - 若让力程短于毫米（$m\gtrsim10^{-3}$ eV）来放松 $\beta_{\rm SM}$，则力程 $<0.2$ mm，宏观推进无从谈起。

另外两条结构性障碍与耦合大小无关：

- **暗电荷不能被标准模型器壁约束**：暗等离子体会穿壁而走，做不成“暗等离子体推力器”。
- **动量守恒**：孤立系统的净推力必须由辐射场或外部锚点带走反冲动量；静态标量场配置本身不产生净推力。

**结论**：暗部门是合法的粒子物理/宇宙学模型（暗第五力、暗物质自相互作用、超轻暗物质探测），但不是反重力/推进机制。它在树级就与标准模型物质解耦；重新接上标准模型耦合又会立刻受到 MICROSCOPE 约束。

---

## 3. 路径 C：换观测量

| 观测量 | 现有约束 | 能否推进 |
|---|---|---|
| 组份依赖力（Eötvös 参数） | MICROSCOPE $\eta\lesssim10^{-15}$ | 否；仅作为新物理探针 |
| 常量漂移（$\alpha_{\rm em}$、$m_e/m_p$） | 原子钟（Dzuba–Flambaum–Mansour 2024）；κ 通道 | 否 |
| 不随梯度变化的常力 $a_0$ | 尚无专门实验；徐氏试验复现方案可达 $1.4\times10^{-5}$ m/s²（5σ） | 可作为“零检验”，但模型不预言它 |
| 标量场作为探针（暗物质波、等离子体诊断） | 超轻暗物质搜索 | 是基础物理，不是推进 |

路径 C 的意义是把“新物理”从“产生力”换成“被探测到”。本仓库的徐氏试验复现方案（`../xu-gap/PROTOCOL.md`）就是一个 $a_0$ 的实验室上限装置：用 400 匝气隙铁芯、真空摆、加热对照，把 $a_0$ 压到 $1.4\times10^{-5}$ m/s²，同时用符号模式区分抗磁/顺磁。

---

## 4. 结论与闸门

**作为“反重力飞行器”的工程路线，目前没有任何存活机制。** 三条原因彼此独立：

1. 普适标量—物质耦合被 MICROSCOPE 和标度 no-go 压死；
2. 屏蔽机制被 Casimir（chameleon）、长程第五力（dilaton）或量纲（symmetron）压死；换耦合对象最多 2.2 倍；
3. 暗部门与标准模型树级解耦（或受同一 MICROSCOPE 约束），且暗电荷无法被器壁约束、动量守恒禁止孤立系统的净推力。

**能重新打开问题的闸门（任一）**：

- **G-A**：一个给出显式 $V(\phi)$ 并同时满足 §1.1 三条、且逐点对照 Fischer et al. 2024 三张排除图仍存活的模型。目前没有。
- **G-B**：一个暗部门模型，给出实验室可产生的暗源 $M_D\gtrsim10^{16}$ kg（或等效通量）与标准模型耦合的方案。目前没有。
- **G-C**：实验室在 $\ge5\sigma$ 上测到 $a_0>1.4\times10^{-5}$ m/s² 的常力（徐氏试验复现方案即可检验），或测到抗磁/顺磁同向。目前没有。

在闸门打开之前，继续在 GUF 类模型里调参数、改屏蔽势或改离子/电子耦合，没有可计算的收益。下一步应做的是把负结果写完（主论文 v0.9 与 `../xu-gap/` 的审计），并把 `../xu-gap/` 的阶段 0–1 作为公开的定量零检验。

---

## 复算

```sh
node experiments/guf-plasma/selective.mjs            # 选择性耦合对照
node experiments/guf-plasma/screening-models.mjs     # 三种屏蔽机制
node experiments/guf-plasma/parameter-space.mjs      # (M_c, Λ) 参数图
node experiments/guf-plasma/radial.mjs               # 同轴基准
```
