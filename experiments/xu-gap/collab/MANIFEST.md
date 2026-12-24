# 资料包清单（xu-gap-collab.zip）

发起方：ANMUNING · Everest Holdings Group Co., Limited · ORCID 0009-0004-1098-8494 · everest9812@gmail.com  
仓库（公开）：https://github.com/everest-an/antigravity-research/tree/main/experiments/xu-gap

本包是一套**可复现实验合作资料**：两篇负结果/约束审计论文草稿、徐氏试验的理论审计与三维模拟、桌面版（¥80–150）与线圈版（¥2000–3500）实验方案、全部采集与分析代码、文献扫描，以及合作与署名约定。

## 目录

| 路径 | 内容 |
|---|---|
| `collab/BRIEF-zh.pdf` / `BRIEF-en.pdf` | 两页项目说明（中/英） |
| `collab/CALL-zh.md` / `CALL-en.md` | 项目邀请全文（BRIEF 源文） |
| `collab/AGREEMENT.md` | 合作与署名约定：数据 CC-BY-4.0、代码 MIT、CRediT、安全、发表规则 |
| `collab/TARGETS.md` | 公开联系渠道清单与发送节奏 |
| `collab/README.md` | 外联包使用说明 |
| `paper/draft.pdf` | 论文一（英文，17 页）：GUF 标量场—等离子体第五力——数值审计与实验约束（负结果） |
| `paper/draft-advanced-propulsion.pdf` | 论文二（英文）：37 份 AAWSAP DIRD 审计与先进推进的负能量约束 |
| `PAPERS.md` | 两篇论文的标题、状态与导出文件清单 |
| `PROTOCOL.md` | 徐氏试验复现方案：背景、测量量、对照与判据 |
| `THEORY-AUDIT.md` | 对张祥前“统一场论/变化电磁场产生引力场”推导的逐条审计（10 条问题 + Hertz 偶极子反例） |
| `LITERATURE-2026.md` | 2025–2026 文献扫描（第五力约束、量子“斥力”提案、负质量/曲速等） |
| `NO-GO.md` | GUF 等离子体第五力的闭合定理：13 类机制穷举与排除 |
| `PATHS-FORWARD.md` | 尚未关闭的路径与定量闸门（若要做新物理，先过这些界） |
| `STEELMAN.md` | 把张祥前式猜想“钢人化”后的麦克斯韦/爱因斯坦—以太模拟与约束 |
| `results-predict.md` / `predict.mjs` | 气隙场与受力/偏转的解析与数值预言 |
| `home/README.md` | **桌面版**：两块 N52 磁铁 + 线 + 手机，¥80–150，约 1 小时 |
| `home/magnet_pair.py` / `home/out/` | 桌面版磁铁对的精确磁场/力计算、结果与图 |
| `exp/README.md`、`exp/BOM.md`、`exp/SAFETY.md`、`exp/RUN-SHEET.md` | **线圈版**：采购单、安全说明、阶段 0/1/2 操作单与判定门（≤30 V / ≤10 A） |
| `exp/acquire/track_frames.py` | 手机视频帧跟踪（PIL+numpy） |
| `exp/analysis/calibration.py`、`common.py`、`pipeline.py`、`dry_run.py` | 标定校验、拟合、跨电流回归、判定管线与 dry-run 自检 |
| `sim/xu_bem.py`、`xu_forces.py`、`xu_pendulum.py`、`xu_fit.py` | 三维边界元磁场、受力/涡流/对流、摆偏转、拟合统计量 |
| `sim/out/*.md`、`*.json`、`*.png`、`*.npz` | 模拟结果、拟合报告与图 1–7 |

## 核心数字（桌面版：两块 20×20×10 mm N52，气隙 20 mm）

- 中平面中心 B = 0.287 T；热点 |∇B²| = 8.1 T²/m（x ≈ +7.8 mm）。
- 30 cm 摆偏转预言：PMMA +0.75 mm、水 +0.89 mm、铋 +1.7 mm、石墨 +20 mm（离开中心）；铝 −0.80 mm、MnSO₄ −8.4 mm（向中心）。**正负号相反，翻磁极不变号。**

## 核心数字（线圈版：400 匝、15 mm 气隙）

- 阶段 0 标定后，阶段 1 空气定性，可选阶段 2 真空定量；判定用 `exp/analysis/pipeline.py`。
- 阶段 0–1 预算约 ¥2000–3500；完整约 ¥5000–9000。只使用 ≤30 V / ≤10 A 低压。

## 安全与口径

- 不进行 20–100 kV 高压试验；N52 磁铁戴手套、用垫块，远离银行卡/手表/心脏起搏器。
- 本项目是验证/否证实验，不预设结论，不使用 UAP/外星人叙事。
- 数据 CC-BY-4.0，代码 MIT；贡献者按 CRediT 署名；结果正负均公开。
