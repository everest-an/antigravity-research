# zhang-unified — 张祥前猜想的钢人化模拟

把张祥前的五个公理（矢量光速、质量=线数、引力=空间加速度、电磁→引力方程链、质量→0）各做**最小补全**成闭合模型，再数值检验。不是替他辩护，而是给他最好的版本。

- 正文：`STEELMAN.md`
- 模拟：`sim/steelman_sim.py`（B/C/D/E）、`sim/aether_gw.py`（A）
- 结果：`sim/out/steelman_results.md`、`sim/out/aether_results.md`、图 `sim/out/fig_steelman.png`、`sim/out/fig_aether.png`
- 原文审计：`../xu-gap/THEORY-AUDIT.md`；负结果背景：`../guf-plasma/PATHS-FORWARD.md`

## 运行

```sh
cd experiments/zhang-unified/sim
python steelman_sim.py
python aether_gw.py
```

## 结论

- “矢量光速” → Einstein–Aether：被 GW170817 压到 GR 的 $10^{-15}$ 带；
- “引力 = 空间点加速度” → 恒速流定理：纯旋转给 $c^2/r=1.4\times10^{10}$ m/s²（$10^9 g$），常速螺旋给零；唯一给出 $GM/r^2$ 的是 $v=\sqrt{2GM/r}$ 的 Painlevé–Gullstrand 河流（= GR 的坐标图像）；
- “质量 = 线数” → 只能回到 Gauss 的 $1/r^2$；
- 电磁 → 引力方程链 → Hertz 偶极子比值 $10^4$–$10^5$，不是 1；字面“电荷加速度 = 空间加速度”给电源线旁 0.115 m/s²，被 nN 级实验排除；
- $U=C-V$ 破坏 $\lvert U\rvert=c$。
