# 实验包（exp/）——可执行的阶段 0–2

配套 `../PROTOCOL.md`（为什么做、判据）与 `../sim/`（模拟预言）。本目录是真正能拿去做的部分：清单、步骤、采集与分析代码，外加一个端到端 dry run。

## 目录

```
exp/
  BOM.md                 采购清单（规格 + 价格区间 + 替代）
  SAFETY.md              安全
  RUN-SHEET.md           逐步操作单（阶段 0 标定 / 1 空气定性 / 2 真空定量）
  acquire/
    track_frames.py      从 PNG/JPG 帧序列跟踪亮点（PIL+numpy，无需 OpenCV）
  analysis/
    common.py            拟合基函数（与 sim/xu_fit.py 相同）
    calibration.py       高斯计扫描 → K2；B(I) 线性/饱和检查
    pipeline.py          文件夹一批 CSV → 每材料 S、χ²、Z₀、判定、图
    dry_run.py           合成原始数据 → 跑 pipeline（自检）
  .gitignore             忽略生成的 dryrun 数据与缓存
```

## 快速自检

```sh
cd experiments/xu-gap/exp/analysis
python dry_run.py                              # 零假设：应输出 conventional
python dry_run.py --anomaly 1e-4 --out dryrun_anom   # 普适常力 1e-4：应输出 ANOMALY（Z0≈61）
python ../acquire/track_frames.py --demo       # 帧跟踪自检：300 um/s 运动应被恢复
```

`calibration.py` 的输入输出见 `RUN-SHEET.md` 阶段 0。

## 数据格式

- 每条记录一个 CSV：`t_s,x_um`（60 s，30 fps，触发时刻见 config 的 t_on/t_off），文件名 `<材料>__<电流A>__r<重复号>.csv`，例如 `PMMA__6.0__r1.csv`。
- 同一个文件夹放 `config.json`（`L_m`, `Q`, `t_on`, `t_off`, `sigma_um`, `K2_per_A2`, `materials:[{name,chi,rho}]`）。
- 相机采集：把视频拆成帧（手机/相机自带"连拍"或 ffmpeg），`track_frames.py frames/ --px-um <每像素微米> --fps 30 --out trace.csv`；再手工/脚本改名进数据文件夹。
- 激光+PSD：PSD 读数（一般由厂家软件导出 CSV）整理成 `t_s,x_um` 即可。

## dry run 结果（合成数据，5 µm/帧、±0.5 µm/s 漂移、20 µm 摆动）

- 零假设（PMMA、MnSO₄、Al）：S 恢复误差 ≤0.01σ，χ² p≈1，Z₀=0.28，判定 conventional。
- 叠加普适常力 a₀=10⁻⁴ m/s²：Z₀=61.5，判定 ANOMALY（斜率不变，a₀≈100×10⁻⁶ m/s²）。

这验证了"采集格式 → 拟合 → 回归 → 判定"整条链是通的；真实数据的系统误差（漂移、温度、对准）会比合成数据大，按 `RUN-SHEET.md` 的对照项处理。
