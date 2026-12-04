// Companion paper figures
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

function frame(title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" fill="#fff"/>` +
    `<text x="${W / 2}" y="36" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#222">${esc(title)}</text>`;
}

function axes(yLabel, yTicks) {
  let s = `<line x1="${ML}" y1="${MT}" x2="${ML}" y2="${MT + PH}" stroke="#333"/>`;
  s += `<line x1="${ML}" y1="${MT + PH}" x2="${ML + PW}" y2="${MT + PH}" stroke="#333"/>`;
  for (const t of yTicks) {
    s += `<line x1="${ML - 6}" y1="${t.y}" x2="${ML}" y2="${t.y}" stroke="#333"/>`;
    s += `<line x1="${ML}" y1="${t.y}" x2="${ML + PW}" y2="${t.y}" stroke="#eee"/>`;
    s += `<text x="${ML - 10}" y="${t.y + 5}" text-anchor="end" font-family="Georgia, serif" font-size="13" fill="#333">${esc(t.label)}</text>`;
  }
  s += `<text x="20" y="${MT + PH / 2}" transform="rotate(-90 20 ${MT + PH / 2})" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#333">${esc(yLabel)}</text>`;
  return s;
}

// Fig 1: portfolio (linear)
function portfolio(file) {
  const labels = ["exotic spacetime", "advanced propulsion", "other"];
  const values = [8, 7, 22];
  const colors = ["#c0504d", "#2f6f9f", "#9aa7b0"];
  const yMax = 25;
  const y = (v) => MT + PH * (1 - v / yMax);
  const gw = PW / labels.length;
  let s = frame("Composition of the 37 AAWSAP DIRDs");
  const ticks = [];
  for (let v = 0; v <= 25; v += 5) ticks.push({ y: y(v), label: String(v) });
  s += axes("number of documents", ticks);
  labels.forEach((lab, i) => {
    const x = ML + i * gw + gw / 2 - 34;
    s += `<rect x="${x}" y="${y(values[i])}" width="68" height="${MT + PH - y(values[i])}" fill="${colors[i]}" opacity="0.9"/>`;
    s += `<text x="${x + 34}" y="${y(values[i]) - 8}" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#222">${values[i]}</text>`;
    s += `<text x="${ML + i * gw + gw / 2}" y="${MT + PH + 28}" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#333">${esc(lab)}</text>`;
  });
  s += `<text x="${ML}" y="${H - 22}" font-family="Georgia, serif" font-size="12" fill="#666">Only 8 of 37 address the exotic negative-energy channel; 22 are conventional aerospace research.</text>`;
  s += `</svg>`;
  writeFileSync(join(DIR, file), s);
}

// Fig 2: negative energy (log)
function ledger(file) {
  const labels = ["Casimir 1 nm", "antigravity WD", "antigravity NS", "warp 20 km/s", "wormhole 1 m"];
  const values = [4.33e8, 9e25, 9e33, 1.5e36, 1.2e44];
  const colors = ["#2f6f9f", "#c0504d", "#c0504d", "#8b6f9f", "#c0504d"];
  const yMin = 1e6, yMax = 1e46;
  const y = (v) => MT + PH * (1 - (Math.log10(v) - Math.log10(yMin)) / (Math.log10(yMax) - Math.log10(yMin)));
  const gw = PW / labels.length;
  let s = frame("Negative-energy ledger");
  const ticks = [];
  for (let e = 6; e <= 46; e += 5) ticks.push({ y: y(Math.pow(10, e)), label: `10^${e}` });
  s += axes("|E| (J, log scale)", ticks);
  labels.forEach((lab, i) => {
    const x = ML + i * gw + gw / 2 - 26;
    s += `<rect x="${x}" y="${y(values[i])}" width="52" height="${MT + PH - y(values[i])}" fill="${colors[i]}" opacity="0.9"/>`;
    s += `<text x="${x + 26}" y="${y(values[i]) - 8}" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#222">${values[i].toExponential(1)}</text>`;
    s += `<text x="${ML + i * gw + gw / 2}" y="${MT + PH + 28}" text-anchor="middle" font-family="Georgia, serif" font-size="11" fill="#333">${esc(lab)}</text>`;
  });
  s += `<text x="${ML}" y="${H - 22}" font-family="Georgia, serif" font-size="12" fill="#666">Casimir: optimistic 1 m³ nanolaminate; warp: R=10 m, δ=1 m; gap 17–35 orders.</text>`;
  s += `</svg>`;
  writeFileSync(join(DIR, file), s);
}

portfolio("fig1_portfolio.svg");
ledger("fig2_negative_energy.svg");
console.log("wrote figures to", DIR);
