# 项目拆分

Antigravity Research 现在有三个实验，拆成 7 个可以独立推进的子项目。每个子项目单独看：输入是什么、现在有什么、能产出什么。

## E1 · `experiments/searl-seg`

Searl 效应发电机：模型 + 审计。

| # | 子项目 | 现有文件 | 状态 | 产出形态 |
|---|---|---|---|---|
| **E1.1** | 交互模型 | `build.mjs`、`searl-seg*.html`、`shots/` | 完成 | 作品/演示，不是论文 |
| **E1.2** | 定量审计 | `model.mjs`、`sim.mjs`、`paper/audit.md` | 初稿完成 | **负结果论文**（本仓最强可发项） |
| **E1.3** | 时域模拟 | `dyn.mjs` | 完成 | E1.2 的方法节（180 s / 10 ms） |
| **E1.4** | 史料重建 | **原先缺失 → 现补 `DOSSIER.md`** | 完成 | 科学史短文 / 审计的出处 |
| **E1.5** | 审计方法 | `METHOD.md` | 完成 | 可复用方法文档 |
| **E1.6** | 形式化与证书 | `proofs/Searl.lean`、`proofs/THEOREMS.md`、`proofs/certify.mjs` | 完成 | 9 条定理 + Lean 4 + 数值证书 |

### E1.2 的论文骨架（初稿：`paper/audit.md`）

- **标题方向**：一次对 Searl 效应发电机的定量审计（force and energy budget, 1946–2025）
- **主张**：宣称的 35% 失重需要 1201 N；该几何下离子风给 0.6 N、静电力 1.4 N；悬停需 57.2 A @ 20 kV ≈ 1.14 MW；总储能 14.4 kJ，15 kW 只够 1 秒
- **判据**：真空 + 屏蔽称重 + 扭矩计 + 量热，四项全做
- **定位**：科学史 / 物理教育 /  skeptics 方向，不是物理主刊

## E2 · `experiments/gravity-controller`

交互式重力/曲速实验台。

| # | 子项目 | 现有文件 | 状态 | 产出形态 |
|---|---|---|---|---|
| **E2.1** | 重力沙盒 | `index.html`、`app.js` | 完成 | 教学演示 |
| **E2.2** | 曲速实验台 | `warp-lab.html`、`warp-lab.js`、`NOTE.md` | 完成（注记） | 定量"要多少能量"计算器 + 一页注记 |
| **E2.3** | 共享视觉层 | `style.css`、`warp-lab.css` | 完成 | 组件，不是项目 |

### E2.2 的论文/注记骨架

- **主张**：Alcubierre 型度规的能量账单，与 Michelson 判决为 NULL 的含义
- **可复现**：`warp-lab.js` 里的 `C²/G`、`C⁴/G` 常数与能量密度
- **定位**：教学注记 / 科普文章；不是新结果

## E3 · `experiments/guf-plasma`

GUF 标量场—等离子体：v0.2 / v0.9 的模型闭合与一维求解器。

| # | 子项目 | 现有文件 | 状态 | 产出形态 |
|---|---|---|---|---|
| **E3.1** | 模型闭合 | `MODEL.md` | 完成 | 作用量、场方程、$m^{3/2}$ 修正、P/D 两分支 |
| **E3.2** | 一维求解器 | `solver.mjs` | 完成 | 固定 $N$，P/D × e–i/e⁺e⁻ |
| **E3.3** | 结果与限制 | `results.md`、`README.md` | 完成 | 数值对照与边界条件 |
| **E3.4** | 材料模块 | `MATERIALS.md` | 完成 | 铜的三种角色、导体标量边界、Cu/Al/石墨对照 |
| **E3.5** | 同轴径向 | `radial.mjs`、`RADIAL.md`、`results-v10.md`、`results-convergence.md` | 完成 | Bessel 基准 + 四区联立；验收 4/6；第五力排除 |
| **E3.6** | 屏蔽 go/no-go | `screening.mjs`、`SCREENING.md` | 完成 | 等离子体源可探测；$M\sim10^{-15}$ GeV 窗口内电极屏蔽 $10^{-9}$、等离子体占优 5 倍 |
| **E3.7** | 约束叠图 | `CONSTRAINTS.md` | 完成 | 暗能量尺度不可行；超轻窗口被量子 Casimir 压力排除；$n=1$ 线路关闭 |
| **E3.8** | 论文大纲 | `paper/OUTLINE.md` | 完成 | 负结果论文：数值审计 + 实验排除；摘要/章节/图表/缺口 |
| **E3.9** | 同轴 e⁺e⁻ | `results-ee.md`、`results-ee-scan.md`、`results-zero-offset.md` | 完成 | e⁺e⁻ 场小 262 倍；源非零，迹在 $T=2m/3$ 变号，总场在 $T\approx3.46\,m_e$ 变号；零点偏移 $T^*-2m/3=0.278\rho_w$ 随壁源线性移动 |
| **E3.10** | chameleon 全解 | `chameleon.mjs`、`results-chameleon.md` | 完成 | 线性化 + 全非线性平板（RK45 校验）；$M=10^{-15}$ GeV：范围 9.1 cm、$\chi_{\rm mid}=0.648/0.854$（线性/非线性）、壁层 $\sim10^{-7}$ m |
| **E3.11** | 论文初稿 | `paper/draft.md`、`paper/ARXIV.md`、`paper/figs/*.svg`、`draft.docx`、`draft.tex`、`draft.html`、`draft.pdf` | 完成 | v0.9：作者 ANMUNING、二阶收敛验收、标度 no-go（§6.1）、arXiv 元数据；Pandoc 重生成 |

### E3 的下一个可发表点

把 $\alpha$、$m_0$、$f$、$m_\Phi$ 的参数扫描叠到 MICROSCOPE / 原子钟 / 长基线干涉仪的排除区上，给出**两条分支各自的允许窗口**。这是目前最接近"可检验预言"的一步。

**E3.7 关闭了 E3.6 的窗口：** 超轻 chameleon 的候选点落在 arXiv:2405.14638 Fig. 1b 的量子 Casimir 排除区。等离子体第五力路线在标准 chameleon 里没有窗口；剩下的只有非普适耦合或换模型（见 `experiments/guf-plasma/ROADMAP.md`）。

**v0.9 新增两条结构性结果：** §6.1 的标度 no-go（$a_5/a_N=2\beta^2(1+mr)e^{-mr}$，等离子体每立方米比铜弱 11 个数量级、被自己的电极压过）；以及壁源偏移律 $T^*-2m_e/3=0.278\rho_w$（$\rho_w\to0$ 回到 $2m_e/3$）。

## E4 · `experiments/advanced-propulsion`

| # | 子项目 | 现有文件 | 状态 | 产出形态 |
|---|---|---|---|---|
| **E4.1** | 负能量账本 | `NEGATIVE-ENERGY.md` | 完成 | Casimir 上限 ~$10^8$ J；目标 $10^{26}$–$10^{44}$ J；差 17–35 个数量级 |
| **E4.2** | 负能量数值 | `negative-energy.mjs`、`results-negative-energy.md` | 完成 | Casimir 压力/层叠、tanh 壁面曲速积分 |
| **E4.3** | 曲速参数扫描 | `warp-sweep.mjs`、`results-warp-sweep.md` | 完成 | $R=1$ mm、$v=1$ m/s 仍差 $10^{14}$；$R\sim10^{-17}$ m 才到实验室上限 |
| **E4.4** | 推进技术审计论文 | `paper/draft.md`、`paper/ARXIV.md`、`paper/arxiv-submission.zip` | 完成 | 英文初稿：37 份 AAWSAP DIRD、负能量约束、量子不等式 |

这是对 AAWSAP 技术文献的约束审计：37 份 DIRD 里 8 份涉及 exotic 推进，全部卡在宏观负能量；公开来源没有可用蓝图。

## 优先级

1. **E1.2 + E1.3** —— 唯一有"可发表负结果"的（初稿完成）
2. **E1.4** —— 补齐出处，否则审计没有史料支撑（完成）
3. **E2.2** —— 把能量数字整理成一页可读的注记（完成，见 `NOTE.md`）
4. **E1.5** —— 把七步审计方法沉淀成模板（完成，见 `METHOD.md`）
5. **E1.1 / E2.1** —— 作品与演示，不产论文

## 明确不能产出的

- E1.1：交互作品
- E2.1：教学演示
- 整个仓库：**没有"新物理"**。这里能做的是否证、量化与史料，不是发现。
