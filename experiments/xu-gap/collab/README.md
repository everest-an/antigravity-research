# 合作外联包（collab/）

用来找**在校学生**（物理/材料/电子/机械的本科生或研究生）做 `../home/` 的桌面版或 `../exp/` 的线圈版实验；结果一起写、一起署名、数据公开。发起方：ANMUNING（Everest Holdings Group Co., Limited，ORCID 0009-0004-1098-8494，everest9812@gmail.com）。

## 文件

| 文件 | 用途 |
|---|---|
| `CALL-zh.md` / `CALL-en.md` | 一页项目邀请（正文；也是 BRIEF 的源文件） |
| `BRIEF-zh.pdf` / `BRIEF-en.pdf` | 邮件附件用的一页 PDF 说明 |
| `EMAIL-zh.md` / `EMAIL-en.md` | 三种邮件模板：学生社团 / 老师或实验中心 / 个人学生 |
| `POST-zh.md` | 论坛、QQ/微信群转发用的短帖（先看版规，只发一次） |
| `TARGETS.md` | 公开渠道清单（CUPT 生态、大学物理实验中心、等离子体方向、国际），以及发送节奏 |
| `SEND-LIST.csv` | 外联跟踪表（渠道、发送日期、是否回复、备注） |
| `AGREEMENT.md` | 合作与署名约定（数据 CC-BY-4.0、代码 MIT、CRediT、安全、发表） |
| `xu-gap-collab.zip` | 打包：BRIEF PDF、CALL、协议、`PROTOCOL.md`、`THEORY-AUDIT.md`、`exp/`、`home/`、`sim/` 代码与结果、主论文 `draft.pdf` |

## 怎么用（10 分钟开始）

1. 打开 `SEND-LIST.csv`，挑前 4 个渠道。
2. 按 `EMAIL-zh.md` 的模板 A（学生社团）或 B（老师/实验中心）填学校名，**每校只发一封**。
3. 附件：`BRIEF-zh.pdf` + `draft.pdf`（如需可加 `xu-gap-collab.zip` 或只给 GitHub 链接）。
4. 在 `SEND-LIST.csv` 记下发送日期；一周未回复不追，换下一批。
5. 有回复 → 发 `AGREEMENT.md`，约 15 分钟线上沟通：确定做桌面版（¥100、1 小时）还是线圈版（¥2000–3500）；把 `home/README.md` 或 `exp/RUN-SHEET.md` 发给对方；建共享文件夹收原始视频/数据；用 `exp/analysis/pipeline.py` 复算。

## 不要做的

- 不群发、不 BCC 大批收件人；不重复骚扰同一渠道。
- 不用通知里的个人手机号、个人 QQ 作为公开联系方式；不要发到不允许招募的群/版。
- 不夸大（“反重力”“外星科技”“重大突破”）；一律说是**验证/否证实验**；不承诺结果。
- 不向学生收钱；材料费实报实销，事先说好上限。
- 不在公开材料里写 UAP/外星人叙事。

## 如果仓库不是公开的

把 GitHub 仓库设为 public（推荐），或在邮件里加 `xu-gap-collab.zip` 作为附件；两者至少有一个，否则学生看不到代码。

## 当前状态

- 论文：`../../guf-plasma/paper/draft.pdf`（v0.9，17 页负结果论文，英文）；`../THEORY-AUDIT.md`（中文推导审计）；`../PROTOCOL.md`（复现方案）；`../home/README.md`（桌面版）；`../exp/`（线圈版完整实验包）。
- 还没发出的原因：本机没有可直接发信的邮箱账号/API；需要你用 `everest9812@gmail.com` 发，或把授权/应用专用密码给我来发。
