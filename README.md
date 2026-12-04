# Antigravity Research

把"反重力"的每一条宣称，变成一个能跑、能读、能被证伪的实验。

给出机制、给出数字、给出判据。没有"未解之谜"，只有"还没算"。

![Searl SEG 模型](assets/searl-seg-light.png)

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
- 论文大纲：[`paper/OUTLINE.md`](experiments/guf-plasma/paper/OUTLINE.md)（负结果：数值审计 + 实验排除；投稿前缺口）
- e–i vs e⁺e⁻：[`results-ee.md`](experiments/guf-plasma/results-ee.md)（e⁺e⁻ 场小 260 倍；电荷对称 ≠ 源为零）
- chameleon 线性化：[`results-chameleon.md`](experiments/guf-plasma/results-chameleon.md)（$M=10^{-15}$ GeV：范围 9.1 cm、中心场 0.65；全非线性待做）
- 论文初稿：[`paper/draft.md`](experiments/guf-plasma/paper/draft.md)（英文全文 v0.3，作者 ANMUNING；5 张 SVG 图在 `paper/figs/`）
- arXiv 元数据：[`paper/ARXIV.md`](experiments/guf-plasma/paper/ARXIV.md)（标题/摘要/分类/投稿包清单）
- 论文导出：[`draft.docx`](experiments/guf-plasma/paper/draft.docx)、[`draft.tex`](experiments/guf-plasma/paper/draft.tex)、[`draft.html`](experiments/guf-plasma/paper/draft.html)

### `experiments/ufo-reports` — 公开报告的技术审计

对公开运动学与 AAWSAP 文件做约束分析；只记录可复算的量，不作来源判断。

- 审计：[`AUDIT.md`](experiments/ufo-reports/AUDIT.md)（证据分级、~1100 GW 功率、Mach 60 热/音爆约束）
- DIRD 审计：[`DIRD-AUDIT.md`](experiments/ufo-reports/DIRD-AUDIT.md)（37 份 AAWSAP 理论综述：曲速/虫洞/反重力/负质量都卡在负能量）
- 37 份矩阵：[`DIRD-MATRIX.md`](experiments/ufo-reports/DIRD-MATRIX.md)（8 份高相关、7 份常规推进、22 份材料/传感/人因；五步工程链第一步断）
- 负能量账本：[`NEGATIVE-ENERGY.md`](experiments/ufo-reports/NEGATIVE-ENERGY.md)（Casimir 上限 ~$10^8$ J vs 目标 $10^{26}$–$10^{44}$ J；差 17–35 个数量级）
- 负能量数值：[`results-negative-energy.md`](experiments/ufo-reports/results-negative-energy.md)（Casimir 压力/层叠、tanh 壁面曲速积分、差距表；`negative-energy.mjs`）
- 曲速扫描：[`results-warp-sweep.md`](experiments/ufo-reports/results-warp-sweep.md)（$R=1$ mm、$v=1$ m/s 仍差 $10^{14}$；只有 $R\sim10^{-17}$ m 才接近实验室上限）

### `experiments/advanced-propulsion` — 先进推进的负能量约束

纯技术审计：37 份 AAWSAP DIRD 的分类与负能量需求；不涉及 UAP/外星叙事。

- 论文：[`paper/draft.md`](experiments/advanced-propulsion/paper/draft.md)（英文初稿，作者 ANMUNING）
- arXiv 元数据：[`paper/ARXIV.md`](experiments/advanced-propulsion/paper/ARXIV.md)（gr-qc + physics.pop-ph；投稿包 `paper/arxiv-submission.zip`）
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
│   ├── ufo-reports/        公开报告的技术审计（只记录可复算的量）
│   └── advanced-propulsion/ 先进推进的负能量约束（论文）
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
