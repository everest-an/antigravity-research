// 生成论文插图（SVG，无依赖）
// 数据来自 results-*.md / draft.md 的表格；脚本只负责画图。
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIR = join(HERE, "figs");
mkdirSync(DIR, { recursive: true });

const W = 760, H = 440, ML = 100, MR = 40, MT = 70, MB = 90;
const PW = W - ML - MR, PH = H - MT - MB;

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function barChart(file, title, labels, series, yLabel, yMin, yMax, note = "") {
  const y = (v) => {
    const t = (Math.log10(v) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin));
    return MT + PH * (1 - t);
  };
  const groupW = PW / labels.length;
  const barW = Math.min(46, groupW / (series.length + 1));
  const colors = ["#2f6f9f", "#c0504d", "#7f9f4f", "#8b6f9f"];
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  svg += `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
  svg += `<text x="${W / 2}" y="36" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#222">${esc(title)}</text>`;
  // axes
  svg += `<line x1="${ML}" y1="${MT}" x2="${ML}" y2="${MT + PH}" stroke="#333"/>`;
  svg += `<line x1="${ML}" y1="${MT + PH}" x2="${ML + PW}" y2="${MT + PH}" stroke="#333"/>`;
  // y ticks
  for (let e = Math.ceil(Math.log10(yMin)); e <= Math.floor(Math.log10(yMax)); e++) {
    const v = Math.pow(10, e);
    const yy = y(v);
    svg += `<line x1="${ML - 6}" y1="${yy}" x2="${ML}" y2="${yy}" stroke="#333"/>`;
    svg += `<line x1="${ML}" y1="${yy}" x2="${ML + PW}" y2="${yy}" stroke="#eee"/>`;
    svg += `<text x="${ML - 10}" y="${yy + 5}" text-anchor="end" font-family="Georgia, serif" font-size="13" fill="#333">10^${e}</text>`;
  }
  // bars
  labels.forEach((lab, i) => {
    const x0 = ML + i * groupW + groupW / 2 - (series.length * barW) / 2;
    series.forEach((s, j) => {
      const v = s.values[i];
      const x = x0 + j * barW;
      if (v > 0) {
        const yy = y(v);
        svg += `<rect x="${x}" y="${yy}" width="${barW - 4}" height="${MT + PH - yy}" fill="${colors[j % colors.length]}" opacity="0.85"/>`;
        svg += `<text x="${x + (barW - 4) / 2}" y="${yy - 6}" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#222">${v.toExponential(1)}</text>`;
      } else {
        svg += `<text x="${x + (barW - 4) / 2}" y="${MT + PH - 10}" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="#b00">0</text>`;
      }
    });
    svg += `<text x="${ML + i * groupW + groupW / 2}" y="${MT + PH + 28}" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#333">${esc(lab)}</text>`;
  });
  // legend
  series.forEach((s, j) => {
    const lx = ML + 10 + j * 220;
    svg += `<rect x="${lx}" y="${MT - 28}" width="14" height="14" fill="${colors[j % colors.length]}"/>`;
    svg += `<text x="${lx + 20}" y="${MT - 16}" font-family="Georgia, serif" font-size="13" fill="#333">${esc(s.name)}</text>`;
  });
  svg += `<text x="20" y="${MT + PH / 2}" transform="rotate(-90 20 ${MT + PH / 2})" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#333">${esc(yLabel)}</text>`;
  if (note) svg += `<text x="${ML}" y="${H - 22}" font-family="Georgia, serif" font-size="12" fill="#666">${esc(note)}</text>`;
  svg += `</svg>`;
  writeFileSync(join(DIR, file), svg);
}

// Fig 1: geometry
function geometry(file) {
  const cx = 300, cy = 230;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="440" viewBox="0 0 760 440">`;
  svg += `<rect width="760" height="440" fill="#fff"/>`;
  svg += `<text x="380" y="36" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#222">Coaxial geometry and field regions</text>`;
  const circles = [
    { r: 40, fill: "#b87333", label: "I  Cu" },
    { r: 110, fill: "#cfe3f0", label: "II  plasma" },
    { r: 150, fill: "#b87333", label: "III  Cu" },
    { r: 210, fill: "none", label: "IV  vacuum" },
  ];
  for (const c of circles) {
    svg += `<circle cx="${cx}" cy="${cy}" r="${c.r}" fill="${c.fill}" fill-opacity="${c.fill === "none" ? 0 : 0.55}" stroke="#333" stroke-width="1.2"/>`;
  }
  const labels = [
    ["I", cx, cy - 10],
    ["II", cx + 75, cy - 10],
    ["III", cx + 130, cy - 10],
    ["IV", cx + 190, cy - 10],
  ];
  for (const [t, x, y] of labels) svg += `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="13" fill="#222">${t}</text>`;
  svg += `<line x1="${cx}" y1="${cy}" x2="${cx + 230}" y2="${cy}" stroke="#666" stroke-dasharray="4 3"/>`;
  svg += `<text x="${cx + 120}" y="${cy + 22}" font-family="Georgia, serif" font-size="12" fill="#666">r</text>`;
  // right panel: sample profile
  const px = 560, py = 120, pw = 150, ph = 220;
  svg += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#fafafa" stroke="#ccc"/>`;
  const rs = [0, 1, 2, 3, 4, 6];
  const vals = [-1.3216, -1.3238, -1.2412, -1.0503, -0.8556, -0.5987];
  const vmin = -1.4, vmax = 0;
  const mapX = (r) => px + 10 + (r / 6) * (pw - 20);
  const mapY = (v) => py + 10 + ((v - vmax) / (vmin - vmax)) * (ph - 20);
  let d = "";
  rs.forEach((r, i) => { d += (i === 0 ? "M" : "L") + mapX(r) + "," + mapY(vals[i]) + " "; });
  svg += `<path d="${d}" fill="none" stroke="#2f6f9f" stroke-width="2"/>`;
  rs.forEach((r, i) => { svg += `<circle cx="${mapX(r)}" cy="${mapY(vals[i])}" r="3" fill="#2f6f9f"/>`; });
  svg += `<text x="${px + pw / 2}" y="${py - 10}" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#333">Φ(r) (e–i)</text>`;
  svg += `<text x="${px + pw / 2}" y="${py + ph + 20}" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="#666">r (m)</text>`;
  svg += `</svg>`;
  writeFileSync(join(DIR, file), svg);
}

geometry("fig1_geometry.svg");

barChart(
  "fig2_ei_ee.svg",
  "Electron–ion versus electron–positron",
  ["e–i", "e⁺e⁻"],
  [
    { name: "max |Φ|", values: [1.3238, 5.0569e-3] },
    { name: "max |aΦ|", values: [2.2937e-5, 8.0738e-8] },
  ],
  "value (log scale)",
  1e-9,
  1e1,
  "N=4001, R=40 m, fixed N, Vb=0.5; from results-ee.md",
);

barChart(
  "fig3_beta_kappa.svg",
  "Matter coupling β versus electromagnetic coupling κ",
  ["baseline", "A (κ only)", "B (β only)", "C (β+κ)"],
  [
    { name: "max |Φ|", values: [0, 8.66e-7, 2.08e-1, 2.08e-1] },
    { name: "max |aΦ|", values: [0, 0, 8.99e-6, 8.99e-6] },
  ],
  "value (log scale)",
  1e-9,
  1e0,
  "Planar suite, Vb=0.5; A has a field but zero fifth force",
);

barChart(
  "fig4_constraints.svg",
  "Exclusion factors at the benchmark point",
  ["MICROSCOPE", "atomic clock (order)", "density screening"],
  [
    { name: "factor", values: [4e6, 1e14, 1.7e28] },
  ],
  "excluded by factor (log scale)",
  1e0,
  1e30,
  "Casimir: the ultralight chameleon window lies inside the Quantum Casimir pressure region",
);

barChart(
  "fig5_negative_energy.svg",
  "Negative-energy ledger",
  ["Casimir 1 nm", "antigravity WD", "antigravity NS", "warp 20 km/s", "wormhole 1 m"],
  [
    { name: "|E| (J)", values: [4.33e8, 9e25, 9e33, 1.5e36, 1.2e44] },
  ],
  "|E| (J, log scale)",
  1e6,
  1e46,
  "Casimir: optimistic 1 m³ nanolaminate; warp: R=10 m, δ=1 m; from results-negative-energy.md",
);

console.log("wrote figures to", DIR);
