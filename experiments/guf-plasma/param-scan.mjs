// Parameter scan: MICROSCOPE bound vs density-screening requirement.
// Pure analytic scaling; no solver calls.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

// Natural units
const MPL = 2.435e18; // GeV
const RHO_CU = 3.87e-17; // GeV^4 (8.96 g/cm^3)
const M0 = 0.1 * 1.9732698e-16; // 0.1 m^-1 in GeV
const ETA = 5e-15; // MICROSCOPE 2022 bound on eta

// MICROSCOPE: F5/FN = 2 beta^2; excluded when 2 beta^2 > ETA.
const betaMax = Math.sqrt(ETA / 2);

// Density screening ratio R = beta^2 rho / (M_Pl^2 m0^2).
const R = (beta) => (beta * beta * RHO_CU) / (MPL * MPL * M0 * M0);
const betaScreen = Math.sqrt(1 / ((RHO_CU) / (MPL * MPL * M0 * M0)));

const betas = [1e-8, 5e-8, 1e-4, 1, 10, 1e5, 1e9, 7.7e9, 1e10, 1e12];
const rows = betas
  .map((b) => {
    const fac = (2 * b * b) / ETA;
    const r = R(b);
    const micro = fac > 1 ? "excluded" : "allowed";
    const screen = r > 1 ? "screened" : "no screening";
    return `| ${b.toExponential(1)} | ${fac.toExponential(2)} | ${micro} | ${r.toExponential(2)} | ${screen} |`;
  })
  .join("\n");

const doc = `# 参数扫描：MICROSCOPE 与密度屏蔽没有交集

由 \`param-scan.mjs\` 生成。$\rho_{\rm Cu}=3.87\times10^{-17}$ GeV$^4$，$M_{\rm Pl}=2.435\times10^{18}$ GeV，$m_0=0.1$ m$^{-1}$，$\eta_{\rm MICROSCOPE}=5\times10^{-15}$。

## 1. 两个条件

MICROSCOPE（无屏蔽轻标量）：

$$\frac{F_5}{F_N}=2\beta^2,\qquad 2\beta^2<\eta \;\Rightarrow\; \beta<\sqrt{\eta/2}=${betaMax.toExponential(2)}.$$

密度屏蔽（余弦 + 指数）：

$$R=\frac{\beta^2\rho_{\rm Cu}}{M_{\rm Pl}^2m_0^2},\qquad R>1 \;\Rightarrow\; \beta>${betaScreen.toExponential(2)}.$$

**两者相差 ${(Math.log10(betaScreen / betaMax)).toFixed(1)} 个数量级。**

## 2. 扫描表

| $\beta$ | $2\beta^2/\eta$ | MICROSCOPE | $R$ | 遮挡 |
|---|---|---|---|---|
${rows}

## 3. 读法

- $\beta=10^{-4}$（benchmark）：MICROSCOPE 排除 $4\times10^6$ 倍；$R=1.7\times10^{-28}$，不屏蔽。
- $\beta=10$（chameleon 分支）：$R=1.7\times10^{-18}$，仍不屏蔽；若要靠密度屏蔽，$\beta$ 要大到 $7.7\times10^9$。
- 但 $\beta>5\times10^{-8}$ 已被 MICROSCOPE 排除；$\beta>7.7\times10^9$ 才能屏蔽。
- **没有 $\beta$ 同时满足两者**：余弦 + 指数耦合在这个 $m_0$ 下不可能靠铜的密度屏蔽。

## 4. 对论文的含义

- 这不是“$\beta=10^{-4}$ 这个点被排除”，而是“**这个模型类的两个要求本身不相容**”；
- 唯一活路不是调 $\beta$，而是换势（runaway/chameleon）或换耦合（非普适/κ 通道）。
`;

writeFileSync(join(HERE, "results-param-scan.md"), doc);
console.log(`betaMax=${betaMax.toExponential(2)} betaScreen=${betaScreen.toExponential(2)} gap=${Math.log10(betaScreen / betaMax).toFixed(1)}`);
console.log(rows);
console.log("wrote results-param-scan.md");
