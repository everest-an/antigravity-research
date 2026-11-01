# 曲速实验台：能量账单与 2025–2026 文献

## 这个页面做什么

`gravity-controller` 有两个入口：

- `index.html` — 重力沙盒（质量、半径、锐度、粒子、涟漪；可切到 warp 模式）
- `warp-lab.html` — Alcubierre 度规实验台：能量密度、θ、Michelson 判决、IFO 历史

## Michelson 的 "NULL" 是什么意思

**它不判决曲速是否存在。** 一个静止的曲速泡在局部不产生可测的度规变化，桌面干涉仪本来就不该看到信号。页面上的 `NULL` 只表示"本地没有度量扰动"，不是"曲速被证伪"，也不是"曲速被证实"。这个页面是教学工具，不是探测器。

## 能量账单（2025–2026 文献）

Alcubierre 解需要**负能量密度**。近两年的工作没有取消这一点，只是把它量化得更清楚：

| 工作 | 结论 |
|---|---|
| Rodal 2025, *GRG* 58, 1 (2026)；arXiv:2512.18008 | 无旋（irrotational）解把峰值负能量降为 Alcubierre 的 1/38、Natário 的 1/2600；净固有能量在四位小数内为零；**但仍然局部违反 NEC** |
| Bolívar, Vasilev & Abellán 2026；arXiv:2609.36211 | Natário 型的最小 Euler 负能量有精确下界：随壁厚 Δ 以 `1/Δ³` 发散，比早先估计多两个 `R/Δ` 因子 |
| Celmaster & Rubin 2025；arXiv:2511.18251 | **Lentz 的"正能量等离子体"说法不成立**：WEC 仍被违反，且推导有多处错误 |
| Le 2026；arXiv:2602.18023 | 用观测者稳健的能量条件检验四个 warp 解，**所有泡壁都违反零能量条件** |
| Barzegar, Buchert & Vigneron 2026；arXiv:2602.16495 | 系统分类 + 若干**新 no-go 定理**；多数"物理可实现"的主张需要重估 |
| Idrissov 2026；arXiv:2610.17629 | 亚光速薄壳模型在临界半径以下**径向不稳定** |
| Buchert & Frackowiak 2026, *Universe* 12, 132 | warp 场存在**普遍不稳定性** |
| Fell & Loeb 2026；arXiv:2608.10800 | 以 >0.1c 穿过大气层的曲速泡会产生 **>TW 的辉光**——这是可观测约束 |
| Huey 2024, *CQG*；arXiv:2311.07193 | 用薄膜模型构造出**满足 WEC** 的亚/超光速 warp；但膜非紧致、未考虑稳定性，不能救一个紧致泡 |
| Clough, Dietrich & Khan 2024；arXiv:2406.02466 | warp 的 "containment failure" 会辐射**引力波**；动力学上不稳定 |

## 怎么读这个页面

- 能量条显示的是"**要多少负能量**"，不是"能产生多少"。
- 把 `v` 调大、把 `R` 调小，能量会按上面的标度迅速变坏。
- 页面里的 Michelson 判决固定为 `NULL`，因为静止泡本来就不会触发它。

## 参考

- Alcubierre, *Class. Quantum Grav.* 11, L73 (1994)
- Rodal, *Gen. Rel. Grav.* 58, 1 (2026)
- Celmaster & Rubin, arXiv:2511.18251 (2025)
- Le, arXiv:2602.18023 (2026)
- Barzegar, Buchert & Vigneron, arXiv:2602.16495 (2026)
- Huey, *Class. Quantum Grav.* 41 (2024); arXiv:2311.07193
- Clough, Dietrich & Khan, arXiv:2406.02466 (2024)
- Fell & Loeb, arXiv:2608.10800 (2026)
