# 参数扫描：MICROSCOPE 与密度屏蔽没有交集

由 `param-scan.mjs` 生成。$ho_{m Cu}=3.87	imes10^{-17}$ GeV$^4$，$M_{m Pl}=2.435	imes10^{18}$ GeV，$m_0=0.1$ m$^{-1}$，$eta_{m MICROSCOPE}=5	imes10^{-15}$。

## 1. 两个条件

MICROSCOPE（无屏蔽轻标量）：

$$rac{F_5}{F_N}=2eta^2,qquad 2eta^2<eta ;Rightarrow; eta<sqrt{eta/2}=5.00e-8.$$

密度屏蔽（余弦 + 指数）：

$$R=rac{eta^2ho_{m Cu}}{M_{m Pl}^2m_0^2},qquad R>1 ;Rightarrow; eta>7.72e+9.$$

**两者相差 17.2 个数量级。**

## 2. 扫描表

| $eta$ | $2eta^2/eta$ | MICROSCOPE | $R$ | 遮挡 |
|---|---|---|---|---|
| 1.0e-8 | 4.00e-2 | allowed | 1.68e-36 | no screening |
| 5.0e-8 | 1.00e+0 | allowed | 4.19e-35 | no screening |
| 1.0e-4 | 4.00e+6 | excluded | 1.68e-28 | no screening |
| 1.0e+0 | 4.00e+14 | excluded | 1.68e-20 | no screening |
| 1.0e+1 | 4.00e+16 | excluded | 1.68e-18 | no screening |
| 1.0e+5 | 4.00e+24 | excluded | 1.68e-10 | no screening |
| 1.0e+9 | 4.00e+32 | excluded | 1.68e-2 | no screening |
| 7.7e+9 | 2.37e+34 | excluded | 9.94e-1 | no screening |
| 1.0e+10 | 4.00e+34 | excluded | 1.68e+0 | screened |
| 1.0e+12 | 4.00e+38 | excluded | 1.68e+4 | screened |

## 3. 读法

- $eta=10^{-4}$（benchmark）：MICROSCOPE 排除 $4	imes10^6$ 倍；$R=1.7	imes10^{-28}$，不屏蔽。
- $eta=10$（chameleon 分支）：$R=1.7	imes10^{-18}$，仍不屏蔽；若要靠密度屏蔽，$eta$ 要大到 $7.7	imes10^9$。
- 但 $eta>5	imes10^{-8}$ 已被 MICROSCOPE 排除；$eta>7.7	imes10^9$ 才能屏蔽。
- **没有 $eta$ 同时满足两者**：余弦 + 指数耦合在这个 $m_0$ 下不可能靠铜的密度屏蔽。

## 4. 对论文的含义

- 这不是“$eta=10^{-4}$ 这个点被排除”，而是“**这个模型类的两个要求本身不相容**”；
- 唯一活路不是调 $eta$，而是换势（runaway/chameleon）或换耦合（非普适/κ 通道）。
