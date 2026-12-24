# Antigravity Research

把"反重力"的每一条宣称，变成一个能跑、能读、能被证伪的实验。

给出机制、给出数字、给出判据。没有"未解之谜"，只有"还没算"。

## 论文

两篇独立的英文研究稿（作者 ANMUNING），均为负结果/约束审计：

- [GUF 等离子体第五力](experiments/guf-plasma/paper/draft.md) — 数值审计 + 实验排除；arXiv `gr-qc`。
- [先进推进的负能量约束](experiments/advanced-propulsion/paper/draft.md) — 37 份 AAWSAP DIRD 审计；arXiv `gr-qc`。

标题、状态、导出文件见 [`PAPERS.md`](PAPERS.md)。

![Searl SEG 模型](assets/searl-seg-light.png)

## 找合作：公开复现实验

[`experiments/xu-gap/collab/`](experiments/xu-gap/collab/README.md) — 一页邀请（[`BRIEF-zh.pdf`](experiments/xu-gap/collab/BRIEF-zh.pdf) / [`BRIEF-en.pdf`](experiments/xu-gap/collab/BRIEF-en.pdf)）、三类邮件模板、公开渠道清单、署名约定（[`AGREEMENT.md`](experiments/xu-gap/collab/AGREEMENT.md)）、打包 [`xu-gap-collab.zip`](experiments/xu-gap/collab/xu-gap-collab.zip)。

想找 2–4 位在校本科生/研究生，用两块 N52 磁铁（¥80–150，1 小时）或 400 匝开口气隙线圈（≤30 V/≤10 A，¥2000–3500）测磁梯度中材料运动方向，数据公开、按贡献署名。联系：ANMUNING，everest9812@gmail.com。

## 实验

### `experiments/searl-seg` — Searl 效应发电机

等距剖切模型 + 七步证据链 + 力/能量预算 + 时域模拟。所有读数由同一份 `model.mjs` 驱动。

```sh
# 直接看
start experiments/searl-seg/searl-seg-light.html

# 力与能量预算、缺口分析
node experiments/searl-seg/sim.mjs

# 时域模拟（180 s，10 ms 步长）
node experiments/searl-seg/dyn.mjs
```

也作为独立仓库发布：[everest-an/searl-seg](https://github.com/everest-an/searl-seg)

史料与出处：[`DOSSIER.md`](experiments/searl-seg/DOSSIER.md)（1946–2025，逐条标注"声称/已核实"）

论文初稿：[`paper/audit.md`](experiments/searl-seg/paper/audit.md)（力/能量预算、动力学、证伪协议）

定理与证书：[`proofs/THEOREMS.md`](experiments/searl-seg/proofs/THEOREMS.md)（9 条可证定理；`Searl.lean` 形式化；`certify.mjs` 数值证书）

守卫：`node experiments/searl-seg/proofs/certify.mjs --check`（<0.1 s）；穷举：`node .../enumerate.mjs --check`（约 17 s）；测试：`node --test .../certify.test.mjs`

审计方法：[`METHOD.md`](METHOD.md)（七步：可测量 → 几何 → 通道 → 量级 → 守恒 → 经验 → 证伪）

### `experiments/gravity-controller` — 交互式重力/曲速实验台

纯 HTML/CSS/JS，无依赖。两个入口：

- `index.html` — 重力控制器
- `warp-lab.html` — 曲速实验台

能量账单注记：[`NOTE.md`](experiments/gravity-controller/NOTE.md)（2025–2026 文献：负能量下界、no-go 定理、不稳定性）

### `experiments/guf-plasma` — 标量场—等离子体

GUF v0.2 / v0.9 的模型闭合与一维固定粒子数求解器。

```sh
node experiments/guf-plasma/solver.mjs
```

- 模型与核对：[`MODEL.md`](experiments/guf-plasma/MODEL.md)
- 数值结果：[`results.md`](experiments/guf-plasma/results.md)（e–i 非零 $\varphi$；e⁺e⁻ 为零）
- 四组对照：[`results-v08.md`](experiments/guf-plasma/results-v08.md)（A/B/C/D + 板间偏压）
- 材料模块：[`MATERIALS.md`](experiments/guf-plasma/MATERIALS.md)（铜的角色、导体边界、三材料对照）
- 同轴径向：[`RADIAL.md`](experiments/guf-plasma/RADIAL.md)（Bessel 基准 $2.35\times10^{-6}$；四区联立 `radial.mjs`）
- 验收扫描：[`results-convergence.md`](experiments/guf-plasma/results-convergence.md)（网格/边界/电荷；第五力排除）
- 屏蔽 go/no-go：[`SCREENING.md`](experiments/guf-plasma/SCREENING.md)（$M\sim10^{-15}$ GeV 窗口；电极屏蔽 $10^{-9}$，等离子体占优 5 倍）
- 约束叠图：[`CONSTRAINTS.md`](experiments/guf-plasma/CONSTRAINTS.md)（超轻窗口被量子 Casimir 压力排除；$n=1$ 线路关闭）
- 论文大纲：[`paper/OUTLINE.md`](experiments/guf-plasma/paper/OUTLINE.md)（负结果：数值审计 + 现有实验约束；投稿前缺口）
- e–i vs e⁺e⁻：[`results-ee.md`](experiments/guf-plasma/results-ee.md)（e⁺e⁻ 场小 262 倍；电荷对称 ≠ 源为零；迹零点 $T=2m/3$，同轴总场零点 $T\approx3.46\,m_e$）
- 零点偏移律：[`results-zero-offset.md`](experiments/guf-plasma/results-zero-offset.md)（改壁源 $\rho_w$：$T^*-2m_e/3=0.278\,\rho_w$，$\rho_w\to0$ 回到 $2m_e/3$）
- chameleon 全解：[`results-chameleon.md`](experiments/guf-plasma/results-chameleon.md)（$M=10^{-15}$ GeV：范围 9.1 cm、$\chi_{\rm mid}=0.648$（线性）/ $0.854$（全非线性）、壁层 $\sim10^{-7}$ m；RK45 校验）
- 论文初稿：[`paper/draft.md`](experiments/guf-plasma/paper/draft.md)（英文全文 v0.9，含 §6.1 标度 no-go，作者 ANMUNING；5 张 SVG 图在 `paper/figs/`）
- 下一步路线：[`ROADMAP.md`](experiments/guf-plasma/ROADMAP.md)（三条逃生路径的可行性、修正与近期计算）
- 引力 vs 电力：[`GRAVITY-EM.md`](experiments/guf-plasma/GRAVITY-EM.md)（基本力比 $10^{39}$–$10^{42}$、β–κ 独立、装置内电场/第五力实测比值）
- 屏蔽机制对照：[`results-screening-models.md`](experiments/guf-plasma/results-screening-models.md)（chameleon/dilaton/symmetron 三者的非对称屏蔽判据，均无自洽窗口）
- KK 统一：[`KK-UNIFICATION.md`](experiments/guf-plasma/KK-UNIFICATION.md)（κ/β=−3 固定关系，已被 MICROSCOPE/PPN/原子钟排除）
- 参数空间图：[`results-paramspace.md`](experiments/guf-plasma/results-paramspace.md)（$M_c$–$\Lambda$ 平面：可行业 97% 落在 Casimir 区）
- arXiv 元数据：[`paper/ARXIV.md`](experiments/guf-plasma/paper/ARXIV.md)（标题/摘要/分类/投稿包清单）
- 论文导出：[`draft.docx`](experiments/guf-plasma/paper/draft.docx)、[`draft.tex`](experiments/guf-plasma/paper/draft.tex)、[`draft.html`](experiments/guf-plasma/paper/draft.html)

### `experiments/xu-gap` — 徐氏试验复现包（¥80–150 起，可做）

- 桌面版（两块磁铁 + 手机，无需实验室）：[`home/README.md`](experiments/xu-gap/home/README.md)
- 线圈版实验包（BOM、安全、操作单、标定/跟踪/分析代码）：[`exp/README.md`](experiments/xu-gap/exp/README.md)
- 复现方案与判据：[`PROTOCOL.md`](experiments/xu-gap/PROTOCOL.md)；推导审计：[`THEORY-AUDIT.md`](experiments/xu-gap/THEORY-AUDIT.md)
- 三维 BEM 与受力/对流模拟：[`sim/README.md`](experiments/xu-gap/sim/README.md)
- 合作外联：[`collab/README.md`](experiments/xu-gap/collab/README.md)

### `experiments/advanced-propulsion` — 先进推进的负能量约束

纯技术审计：37 份 AAWSAP DIRD 的分类与负能量需求；只记录可复算的量。

- 论文：[`paper/draft.md`](experiments/advanced-propulsion/paper/draft.md)（英文初稿，作者 ANMUNING）
- arXiv 元数据：[`paper/ARXIV.md`](experiments/advanced-propulsion/paper/ARXIV.md)（gr-qc + physics.pop-ph；投稿包 `paper/arxiv-submission.zip`）
- 负能量账本：[`NEGATIVE-ENERGY.md`](experiments/advanced-propulsion/NEGATIVE-ENERGY.md)（Casimir 上限 ~$10^8$ J vs 目标 $10^{26}$–$10^{44}$ J；差 17–35 个数量级）
- 负能量数值：[`results-negative-energy.md`](experiments/advanced-propulsion/results-negative-energy.md)（Casimir 压力/层叠、tanh 壁面曲速积分；`negative-energy.mjs`）
- 曲速扫描：[`results-warp-sweep.md`](experiments/advanced-propulsion/results-warp-sweep.md)（$R=1$ mm、$v=1$ m/s 仍差 $10^{14}$；只有 $R\sim10^{-17}$ m 才接近实验室上限）
- 导出：`draft.docx`、`draft.tex`、`draft.html`

## 工具

等距绘图用的是 [anatomy](https://github.com/everest-an/anatomy) skill（fork of [wheresryan22/anatomy](https://github.com/wheresryan22/anatomy)）。安装：

```sh
npx skills add wheresryan22/anatomy -g
```

本仓不复制 kit（约 10 MB），只保留用它的实验。

## 目录

```text
antigravity-research/
├── experiments/
│   ├── searl-seg/          模型、构建、模拟、页面、史料、论文、定理与证书
│   ├── gravity-controller/ 交互实验台 + 能量账单注记
│   ├── guf-plasma/         标量场—等离子体模型 + 一维求解器
│   ├── xu-gap/             徐氏试验复现：桌面版、实验包、模拟、外联包
│   └── advanced-propulsion/ 先进推进的负能量约束（论文 + 数值）
├── assets/                 索引图
├── METHOD.md               七步审计法（可复用）
├── PROJECTS.md             两个实验拆成 5 个子项目
├── README.md
└── LICENSE
```

## 拆分

两个实验拆成 5 个可独立推进的子项目，各自的现有文件、状态与产出形态见 [`PROJECTS.md`](PROJECTS.md)。一句话：只有 `searl-seg` 的定量审计具备"可发表负结果"的形态；其余是作品、演示与方法。

## 三条硬边界

1. **动量** — 自包含装置不能推动自己的质心（牛顿第三定律）。要悬停，必须向外扔东西，或与地面/空气作用。
2. **耦合** — 电磁场到引力场的耦合是 `G/c⁴ ≈ 8.3×10⁻⁴⁵ m/J`。10 T 场给出 1.9×10⁻²⁰ g；要 1 g 需要 7.3×10¹⁰ T。
3. **负能量** — 屏蔽引力需要负能量密度。Casimir 在 10 nm 间隙只给 4.3×10⁴ J/m³，相差 22 个数量级。

## 入仓规范

- 一个实验一个目录；需要独立分发时再单开仓库
- 每个实验必须给出：可证伪的判据、可复现的命令、失败时的结论
- 不以"未解"收尾；算不出来就写清楚缺的是什么
- 区分**已知物理**、**有争议的实验**、**无证据的宣称**
- 不进仓：`node_modules/`、浏览器 profile、npm 缓存（如 `PhysicSimulation/v10`、`v11`）

## 许可

MIT © 2026 everest-an

各实验目录保留自己的 `LICENSE` 与第三方声明。
