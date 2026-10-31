const $ = (id) => document.getElementById(id);
const scene = $("scene");
const ctx = scene.getContext("2d");
const scope = $("scope");
const sctx = scope.getContext("2d");
const DPR = Math.min(window.devicePixelRatio || 1, 2);

const C = {
  cyan: "103,232,249",
  teal: "94,234,212",
  magenta: "244,114,182",
  rose: "251,113,133",
  amber: "251,191,36",
  blue: "56,189,248"
};

const C_LIGHT = 2.99792458e8;
const C2_OVER_G = 1.3466e27;
const C4_OVER_G = 1.2103e44;
const M_SUN = 1.989e30;
const LY = 9.4607e15;

let W = 0;
let H = 0;
let SW = 0;
let SH = 0;
let CX = 0;
let CY = 0;
let Rvis = 140;
let time = 0;
let paused = false;
let last = performance.now();
let lastIfo = 0;
let resizeTimer = 0;
let stars = [];
let ifoState = null;
let energyState = null;
let ifoHistory = [];

const state = {
  geo: "sphere",
  v: 3,
  R: 100,
  wall: 0.15,
  oscF: 1.2,
  oscA: 0.35,
  station: 0,
  arm: 1,
  lambda: 633,
  noise: 1e-18,
  showEnergy: true,
  showGrid: true,
  showIfo: true
};

const SUP = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-": "⁻"
};

function sup(n) {
  return String(n)
    .split("")
    .map((ch) => SUP[ch] || ch)
    .join("");
}

function fmt(x, digits = 2) {
  if (!isFinite(x)) return "—";
  if (x === 0) return "0";
  const negative = x < 0;
  const a = Math.abs(x);
  let out;
  if (a >= 1e4 || a < 1e-3) {
    const e = Math.floor(Math.log10(a));
    const m = a / Math.pow(10, e);
    out = `${m.toFixed(digits)}×10${sup(e)}`;
  } else {
    out = a.toLocaleString("zh-CN", { maximumFractionDigits: digits });
  }
  return `${negative ? "−" : ""}${out}`;
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function row(label, value, tone = "") {
  return `<div class="readout"><span>${label}</span><strong class="${tone}">${value}</strong></div>`;
}

function smooth01(x) {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}

function shaping(s, sigma) {
  const denom = 2 * Math.tanh(sigma);
  return (Math.tanh(sigma * (s + 1)) - Math.tanh(sigma * (s - 1))) / denom;
}

function shapingDeriv(s, sigma) {
  const denom = 2 * Math.tanh(sigma);
  const a = Math.cosh(sigma * (s + 1));
  const b = Math.cosh(sigma * (s - 1));
  return (sigma * (1 / (a * a) - 1 / (b * b))) / denom;
}

function wallAt(t) {
  if (state.geo === "shell") return state.wall;
  const osc = state.oscA * Math.sin(2 * Math.PI * state.oscF * t);
  return clamp(state.wall * (1 + osc), 0.02, 0.9);
}

function maskAt(x, y, z, wallValue) {
  const R = state.R;
  const a = Math.max(wallValue * R, 1e-6);
  const w = Math.max(a * 0.55, 1e-6);
  const rho = Math.hypot(x, y);

  if (state.geo === "tube") {
    return smooth01((R - Math.abs(y)) / w + 0.5);
  }

  if (state.geo === "torus") {
    const d = Math.abs(rho - R);
    return smooth01((a - d) / w + 0.5);
  }

  if (state.geo === "shell") {
    const d = Math.abs(Math.hypot(x, y, z) - R);
    return smooth01((a - d) / w + 0.5);
  }

  const sphere = shaping(Math.hypot(x, y, z) / R, 1 / wallValue);

  if (state.geo === "sphere") return sphere;

  const d = Math.abs(rho - R);
  const torus = smooth01((a - d) / w + 0.5);
  const tube = smooth01((R - Math.abs(y)) / w + 0.5);
  return Math.max(sphere, torus, tube);
}

function computeEnergy() {
  const v = state.v;
  const R = state.R;
  const wall = state.wall;
  const sigma = 1 / wall;
  const NX = 220;
  const NW = 110;
  const span = 3;
  const du = (2 * span) / NX;
  const dw = span / NW;
  let integral = 0;
  let peak = 0;

  for (let i = 0; i < NX; i++) {
    const u = -span + (i + 0.5) * du;
    for (let j = 0; j < NW; j++) {
      const w = (j + 0.5) * dw;
      const s = Math.hypot(u, w);
      if (s < 1e-6 || s > span) continue;
      const d = shapingDeriv(s, sigma);
      if (!d) continue;
      const t = d * d * ((w * w) / (s * s));
      integral += t * w * du * dw;
      if (t > peak) peak = t;
    }
  }

  const eGeo = (v * v * R * integral) / 16;
  const sphereMass = eGeo * C2_OVER_G;
  const spherePeak = (v * v * peak * C4_OVER_G) / (32 * Math.PI * R * R);

  const torusRatio = Math.min(0.8, (Math.PI / 4) * wall);
  const torusMass = sphereMass * torusRatio;

  const a = wall * R;
  const w = Math.max(a * 0.55, 1e-6);
  const NR = 500;
  const rmax = 2.5 * R;
  let intRho = 0;
  let dmax = 0;
  for (let j = 0; j < NR; j++) {
    const rho = (j + 0.5) * (rmax / NR);
    const u = (R - rho) / w + 0.5;
    let dT = 0;
    if (u > 0 && u < 1) dT = (6 * u * (1 - u)) / w;
    intRho += dT * dT * rho * (rmax / NR);
    if (dT > dmax) dmax = dT;
  }

  const tubePerM = ((v * v) / (32 * Math.PI)) * 2 * Math.PI * intRho * C2_OVER_G;
  const tubeMass = tubePerM * LY;
  const tubePeak = ((v * v) / (32 * Math.PI)) * dmax * dmax * C4_OVER_G;

  let mass = sphereMass;
  let peakDensity = spherePeak;
  if (state.geo === "torus") {
    mass = torusMass;
  } else if (state.geo === "tube") {
    mass = tubeMass;
    peakDensity = tubePeak;
  } else if (state.geo === "all") {
    mass = sphereMass + torusMass + tubeMass;
    peakDensity = Math.max(spherePeak, tubePeak);
  } else if (state.geo === "shell") {
    mass = 0;
    peakDensity = 0;
  }

  energyState = {
    mass,
    peakDensity,
    sphereMass,
    torusMass,
    tubeMass,
    tubePerM,
    torusRatio,
    spherePeak,
    tubePeak,
    positiveShell: state.geo === "shell"
  };
}

function computeIfo(t) {
  const wallValue = wallAt(t);
  const v = state.v;
  const L = state.arm;
  const x0 = state.station * state.R;
  const N = 170;
  const ds = L / N;
  let tx = 0;
  let ty = 0;
  let horizon = false;
  let wallX = false;
  let wallY = false;
  let maxBeta = 0;

  for (let i = 0; i < N; i++) {
    const s = (i + 0.5) * ds;

    const Tx = maskAt(x0 + s, 0, 0, wallValue);
    if (Tx > 0.005 && Tx < 0.995) wallX = true;
    const bx = Tx > 0.995 ? 0 : -v * Tx;
    maxBeta = Math.max(maxBeta, Math.abs(bx));
    const gx = 1 - bx * bx;
    if (gx <= 1e-9) horizon = true;
    else tx += (2 * ds) / gx;

    const Ty = maskAt(x0, s, 0, wallValue);
    if (Ty > 0.005 && Ty < 0.995) wallY = true;
    const by = Ty > 0.995 ? 0 : -v * Ty;
    maxBeta = Math.max(maxBeta, Math.abs(by));
    const gy = 1 - by * by;
    if (gy <= 1e-9) horizon = true;
    else ty += (2 * ds) / Math.sqrt(gy);
  }

  const flat = !wallX && !wallY && !horizon;
  let dL = horizon ? Infinity : (tx - ty) / 2;
  if (flat) dL = 0;
  const lambdaMeters = state.lambda * 1e-9;
  const phase = horizon ? Infinity : (2 * Math.PI * dL) / lambdaMeters;
  const snr = horizon ? Infinity : Math.abs(dL) / state.noise;

  return {
    wallValue,
    tx,
    ty,
    dL,
    phase,
    snr,
    horizon,
    flat,
    wallX,
    wallY,
    maxBeta
  };
}

function verdictOf(ifo) {
  if (!ifo) return { text: "—", tone: "" };
  if (ifo.horizon) return { text: "HORIZON", tone: "bad" };
  if (ifo.flat) return { text: "NULL / FLAT", tone: "ok" };
  if (Math.abs(ifo.dL) < state.noise) return { text: "NULL / NOISE", tone: "ok" };
  return { text: "SIGNAL", tone: "warn" };
}

function updateVerdict() {
  const verdict = verdictOf(ifoState);
  const el = $("verdict");
  el.textContent = verdict.text;
  el.className = verdict.tone;
}

function updateScopeInfo() {
  const el = $("scope-info");
  if (!ifoState) {
    el.textContent = "等待光路计算";
    return;
  }
  if (ifoState.horizon) {
    el.textContent = "1 − β² ≤ 0：光路撞上视界，外部干涉仪无法穿入";
    return;
  }
  if (ifoState.flat) {
    el.textContent = "完全位于平坦区：ΔL = 0，条纹不动";
    return;
  }
  el.textContent = `ΔL = ${fmt(ifoState.dL)} m · Δφ = ${fmt(ifoState.phase)} rad · SNR = ${fmt(ifoState.snr)}`;
}

function updateHud() {
  const data = {
    sphere: ["球泡 · 奇异物质", "Alcubierre 度规 · 负能量壁"],
    torus: ["怀特甜甜圈", "环形负能量 · 振荡壁"],
    tube: ["克拉斯尼科夫管", "预制管道 · 平坦内部"],
    shell: ["亚光速壳 · 正质量", "Bobrick–Martire / Fuchs 构型"],
    all: ["综合几何", "三种概念叠加 · 非精确解"]
  }[state.geo];
  $("hud-title").textContent = data[0];
  $("hud-sub").textContent = data[1];

  $("legend").innerHTML =
    state.geo === "shell"
      ? `<div class="legend-row"><i class="swatch cyan"></i><span>平坦内部 γ = δ</span></div>
         <div class="legend-row"><i class="swatch teal"></i><span>正质量壳 / 能量条件满足</span></div>
         <div class="legend-row"><i class="swatch amber"></i><span>需外部推进 / 形成未解</span></div>`
      : `<div class="legend-row"><i class="swatch cyan"></i><span>平坦内部 γ = δ</span></div>
         <div class="legend-row"><i class="swatch rose"></i><span>压缩 / 膨胀壁</span></div>
         <div class="legend-row"><i class="swatch magenta"></i><span>负能量 / 奇异物质</span></div>`;
}

function updateReadouts() {
  if (!energyState || !ifoState) return;
  const isShell = state.geo === "shell";
  const geoName = {
    sphere: "球泡",
    torus: "甜甜圈",
    tube: "管（1 ly）",
    shell: "亚光速壳",
    all: "叠加"
  }[state.geo];
  const mass = energyState.mass;
  const verdict = verdictOf(ifoState);
  const tone =
    verdict.tone === "bad" ? "red" : verdict.tone === "warn" ? "amber" : "green";
  const massText = isShell ? "0（正质量壳）" : mass > 0 ? `−${fmt(mass)} kg` : "—";
  const sunText = isShell ? "ADM 质量 > 0" : mass > 0 ? `≈ ${fmt(mass / M_SUN)} M☉` : "—";
  const peakText = isShell ? "0" : energyState.peakDensity > 0 ? `−${fmt(energyState.peakDensity)} J/m³` : "—";
  const dLText = ifoState.horizon
    ? "∞ / 视界"
    : ifoState.flat
      ? "0"
      : `${fmt(ifoState.dL)} m`;
  const phaseText = ifoState.horizon
    ? "∞"
    : ifoState.flat
      ? "0"
      : `${fmt(ifoState.phase)} rad`;
  const snrText = ifoState.horizon ? "∞" : fmt(ifoState.snr);

  const ratioRow =
    state.geo === "torus" || state.geo === "all"
      ? row("甜甜圈 / 球泡", `${(energyState.torusRatio * 100).toFixed(1)} %`, "magenta")
      : row("甜甜圈 / 球泡", "—");

  $("quick-mass").textContent = isShell ? "0" : mass > 0 ? `−${fmt(mass)}` : "—";
  $("quick-mass").className = isShell ? "green" : "magenta";
  $("quick-dl").textContent = dLText;
  const qv = $("quick-verdict");
  qv.textContent = verdict.text.replace(" / ", "/");
  qv.className = tone;

  const conditionRow = isShell
    ? row("能量条件", state.v < 1 ? "满足（v&lt;c）" : "仅 v&lt;c 适用", state.v < 1 ? "green" : "amber")
    : row("能量条件", "违反 NEC", "amber");
  const validityRow =
    isShell && state.v >= 1
      ? row("有效范围", "v ≥ c：超出亚光速解", "red")
      : row("有效范围", isShell ? "常速 v&lt;c · 需外部推进" : "—", isShell ? "amber" : "");

  $("readouts").innerHTML = [
    row("几何", geoName, "green"),
    row("负能量总量", massText, isShell ? "green" : "magenta"),
    row("质量当量", sunText, isShell ? "green" : ""),
    ratioRow,
    row("峰值负能量密度", peakText, isShell ? "green" : "magenta"),
    conditionRow,
    validityRow,
    row("当前壁厚 Δ/R", wallAt(time).toFixed(3)),
    row("振荡", isShell ? "—（常速解）" : `${state.oscF.toFixed(1)} Hz · A=${state.oscA.toFixed(2)}`),
    row("局部重力（内部）", "0.00 m/s²", "green"),
    row("3D 空间曲率", "γ = δ → 0", "green"),
    row("4D 曲率", isShell ? "壳内非零" : "壁内非零", "amber"),
    row("干涉仪", `${state.arm} m · ${state.lambda} nm`),
    row("ΔL", dLText),
    row("Δφ", phaseText),
    row("SNR", snrText),
    row("判定", verdict.text, tone)
  ].join("");
}

function syncLabels() {
  $("out-v").textContent = `${state.v.toFixed(1)} c`;
  $("out-R").textContent = `${state.R} m`;
  $("out-wall").textContent = state.wall.toFixed(2);
  $("out-osc").textContent = `${state.oscF.toFixed(1)} Hz`;
  $("out-amp").textContent = state.oscA.toFixed(2);
  $("out-station").textContent = state.station.toFixed(2);
  $("out-arm").textContent = `${state.arm} m`;
  $("out-lambda").textContent = `${state.lambda} nm`;
  $("out-noise").textContent = `${fmt(state.noise)} m`;
}

function refresh() {
  computeEnergy();
  ifoState = computeIfo(time);
  if (!ifoState.horizon) {
    ifoHistory.push(ifoState.dL);
    if (ifoHistory.length > 90) ifoHistory.shift();
  }
  syncLabels();
  updateHud();
  updateReadouts();
  updateVerdict();
  updateScopeInfo();
}

function buildStars() {
  stars = [];
  const count = Math.max(100, Math.floor((W * H) / 6500));
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      a: 0.12 + Math.random() * 0.5,
      z: 0.3 + Math.random() * 0.7,
      tw: Math.random() * Math.PI * 2
    });
  }
}

function computeRvis() {
  const wide = window.innerWidth > 980;
  const reserve = wide ? 400 : 0;
  const availW = Math.max(320, W - reserve);
  const availH = wide ? H : H * 0.55;
  const maxR = Math.max(70, Math.min(availW, availH) * 0.29);
  Rvis = 70 + ((state.R - 20) / 180) * (maxR - 70);
  Rvis = clamp(Rvis, 60, maxR);
}

function resize() {
  const rect = scene.getBoundingClientRect();
  W = Math.max(320, rect.width);
  H = Math.max(320, rect.height);
  scene.width = Math.floor(W * DPR);
  scene.height = Math.floor(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const scopeRect = scope.getBoundingClientRect();
  SW = Math.max(100, scopeRect.width);
  SH = Math.max(60, scopeRect.height);
  scope.width = Math.floor(SW * DPR);
  scope.height = Math.floor(SH * DPR);
  sctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const wide = window.innerWidth > 980;
  const reserve = wide ? 400 : 0;
  CX = (W - reserve) / 2;
  CY = wide ? H * 0.5 : H * 0.32;

  computeRvis();
  buildStars();
  refresh();
}

function drawSpace() {
  ctx.fillStyle = "#03050a";
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.78);
  g.addColorStop(0, "rgba(30,10,38,0.34)");
  g.addColorStop(0.5, "rgba(8,10,24,0.28)");
  g.addColorStop(1, "rgba(2,4,8,1)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawStars() {
  for (const s of stars) {
    const tw = 0.72 + 0.28 * Math.sin(time * 1.4 + s.tw);
    ctx.fillStyle = `rgba(190,220,255,${s.a * 0.5 * tw})`;
    ctx.fillRect(s.x, s.y, 1 + s.z, 1 + s.z);
  }
}

function drawGrid(wallValue) {
  const step = 34;
  for (let gx = step * 0.5; gx < W; gx += step) {
    for (let gy = step * 0.5; gy < H; gy += step) {
      const x = ((gx - CX) / Rvis) * state.R;
      const y = ((gy - CY) / Rvis) * state.R;
      const T = maskAt(x, y, 0, wallValue);
      let color = "190,220,255";
      let alpha = 0.045;
      let size = 1.25;
      if (T > 0.995) {
        color = C.cyan;
        alpha = 0.08;
      } else if (T > 0.005) {
        color = state.geo === "shell" ? C.teal : C.rose;
        alpha = 0.24;
        size = 1.65;
      }
      ctx.fillStyle = `rgba(${color},${alpha})`;
      ctx.fillRect(gx - size / 2, gy - size / 2, size, size);
    }
  }
}

function drawTube(wallValue) {
  const R = Rvis;
  const a = Math.min(R * 0.55, Math.max(7, wallValue * R * 1.15));
  const top = CY - R;
  const bottom = CY + R;

  ctx.fillStyle = "rgba(8,20,34,0.2)";
  ctx.fillRect(0, top, W, bottom - top);

  for (const y of [top, bottom]) {
    const grad = ctx.createLinearGradient(0, y - a, 0, y + a);
    grad.addColorStop(0, "rgba(244,114,182,0)");
    grad.addColorStop(0.5, "rgba(244,114,182,0.3)");
    grad.addColorStop(1, "rgba(244,114,182,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, y - a, W, 2 * a);

    ctx.strokeStyle = "rgba(244,114,182,0.34)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(103,232,249,0.05)";
  ctx.lineWidth = 1;
  for (let x = 30; x < W; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
  }

  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.fillStyle = "rgba(244,114,182,0.55)";
  ctx.textAlign = "left";
  ctx.fillText("KRASNIKOV TUBE / 1 ly（示意）", 24, top - 14);
}

function drawTorus(wallValue) {
  const R = Rvis;
  const a = Math.min(R * 0.58, Math.max(8, wallValue * R * 1.15));
  const inner = Math.max(1, R - a);
  const outer = R + a;
  const grad = ctx.createRadialGradient(CX, CY, inner, CX, CY, outer);
  grad.addColorStop(0, "rgba(244,114,182,0)");
  grad.addColorStop(0.42, "rgba(192,132,252,0.12)");
  grad.addColorStop(0.62, "rgba(244,114,182,0.3)");
  grad.addColorStop(0.8, "rgba(192,132,252,0.12)");
  grad.addColorStop(1, "rgba(244,114,182,0)");

  ctx.save();
  ctx.beginPath();
  ctx.arc(CX, CY, outer, 0, Math.PI * 2);
  ctx.arc(CX, CY, inner, 0, Math.PI * 2, true);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(CX, CY);
  ctx.rotate(time * 0.04);
  ctx.strokeStyle = "rgba(244,114,182,0.22)";
  ctx.setLineDash([2, 8]);
  ctx.lineWidth = 1;
  for (const rr of [R - a * 0.35, R + a * 0.35]) {
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();

  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.fillStyle = "rgba(244,114,182,0.6)";
  ctx.textAlign = "center";
  ctx.fillText("WHITE TORUS / OSC", CX, CY - outer - 12);
}

function drawSphere(wallValue) {
  const R = Rvis;
  const a = Math.min(R * 0.55, Math.max(7, wallValue * R * 1.15));
  const grad = ctx.createRadialGradient(CX, CY, Math.max(1, R - a), CX, CY, R + a);
  grad.addColorStop(0, "rgba(244,114,182,0)");
  grad.addColorStop(0.48, "rgba(244,114,182,0.22)");
  grad.addColorStop(0.7, "rgba(251,113,133,0.28)");
  grad.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(CX, CY, R + a, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = "rgba(223,252,255,0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.lineWidth = 2.2;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = "rgba(251,113,133,0.8)";
  ctx.beginPath();
  ctx.arc(CX, CY, R, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(56,189,248,0.8)";
  ctx.beginPath();
  ctx.arc(CX, CY, R, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.stroke();
  ctx.restore();

  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.fillStyle = "rgba(244,114,182,0.6)";
  ctx.textAlign = "center";
  ctx.fillText("ALCUBIERRE WALL / T00 < 0", CX, CY - R - a - 12);
}

function drawShell(wallValue) {
  const R = Rvis;
  const a = Math.min(R * 0.55, Math.max(7, wallValue * R * 1.15));
  const inner = Math.max(1, R - a);
  const outer = R + a;
  const grad = ctx.createRadialGradient(CX, CY, inner, CX, CY, outer);
  grad.addColorStop(0, "rgba(94,234,212,0)");
  grad.addColorStop(0.4, "rgba(94,234,212,0.12)");
  grad.addColorStop(0.62, "rgba(251,191,36,0.26)");
  grad.addColorStop(0.82, "rgba(94,234,212,0.12)");
  grad.addColorStop(1, "rgba(94,234,212,0)");

  ctx.beginPath();
  ctx.arc(CX, CY, outer, 0, Math.PI * 2);
  ctx.arc(CX, CY, inner, 0, Math.PI * 2, true);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = "rgba(94,234,212,0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.fillStyle = "rgba(94,234,212,0.62)";
  ctx.textAlign = "center";
  ctx.fillText("SUBLUMINAL SHELL / POSITIVE MASS", CX, CY - outer - 12);

  if (state.v >= 1) {
    ctx.fillStyle = "rgba(251,113,133,0.85)";
    ctx.fillText("OUT OF VALIDITY: v ≥ c", CX, CY + outer + 18);
  }
}

function drawShip(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);

  const engine = ctx.createRadialGradient(-scale * 1.6, 0, 0, -scale * 1.6, 0, scale * 3.2);
  engine.addColorStop(0, "rgba(103,232,249,0.4)");
  engine.addColorStop(0.5, "rgba(103,232,249,0.08)");
  engine.addColorStop(1, "rgba(103,232,249,0)");
  ctx.fillStyle = engine;
  ctx.beginPath();
  ctx.arc(-scale * 1.6, 0, scale * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "rgba(103,232,249,0.8)";
  ctx.shadowBlur = 20;
  ctx.fillStyle = "#dffcff";
  ctx.beginPath();
  ctx.moveTo(scale * 1.9, 0);
  ctx.lineTo(-scale * 0.1, -scale * 0.56);
  ctx.lineTo(-scale * 1.1, -scale * 0.3);
  ctx.lineTo(-scale * 0.76, 0);
  ctx.lineTo(-scale * 1.1, scale * 0.3);
  ctx.lineTo(-scale * 0.1, scale * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(223,252,255,0.9)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#082f49";
  ctx.beginPath();
  ctx.moveTo(scale * 0.6, 0);
  ctx.lineTo(scale * 0.04, -scale * 0.2);
  ctx.lineTo(-scale * 0.28, 0);
  ctx.lineTo(scale * 0.04, scale * 0.2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawIfoMain() {
  if (!state.showIfo || !ifoState) return;
  const x0 = CX + state.station * Rvis;
  const armVis = Math.max(30, Math.min(Rvis * 1.5, (state.arm / state.R) * Rvis * 2.5));
  const tone = ifoState.horizon ? C.rose : ifoState.flat ? C.teal : C.amber;
  const x1 = x0 + armVis;
  const y1 = CY - armVis;

  ctx.save();
  ctx.lineWidth = ifoState.horizon ? 1 : 1.3;
  ctx.strokeStyle = `rgba(${tone},0.55)`;
  if (ifoState.horizon) ctx.setLineDash([3, 5]);

  ctx.beginPath();
  ctx.moveTo(x0, CY);
  ctx.lineTo(x1, CY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x0, CY);
  ctx.lineTo(x0, y1);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = `rgba(${tone},0.8)`;
  ctx.fillRect(x1 - 5, CY - 3, 10, 6);
  ctx.fillRect(x0 - 3, y1 - 5, 6, 10);

  ctx.save();
  ctx.translate(x0, CY);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = `rgba(${tone},0.9)`;
  ctx.strokeRect(-4, -4, 8, 8);
  ctx.restore();

  if (ifoState.horizon) {
    ctx.strokeStyle = "rgba(251,113,133,0.9)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0 + armVis * 0.62 - 5, CY - 5);
    ctx.lineTo(x0 + armVis * 0.62 + 5, CY + 5);
    ctx.moveTo(x0 + armVis * 0.62 + 5, CY - 5);
    ctx.lineTo(x0 + armVis * 0.62 - 5, CY + 5);
    ctx.stroke();
  }

  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.textAlign = "left";
  ctx.fillStyle = `rgba(${tone},0.8)`;
  const label = ifoState.horizon
    ? "IFO / HORIZON"
    : ifoState.flat
      ? "IFO / NULL"
      : `IFO / ΔL ${fmt(ifoState.dL)} m`;
  ctx.fillText(label, x0 + 10, CY + 20);
  ctx.restore();
}

function drawLabels() {
  ctx.save();
  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(94,234,212,0.55)";
  ctx.fillText("FLAT INTERIOR  α=1  γ=δ  Riemann=0", CX - 118, CY - Rvis * 0.52);

  if (state.geo === "sphere" || state.geo === "torus" || state.geo === "all") {
    ctx.fillStyle = "rgba(244,114,182,0.5)";
    ctx.fillText("WALL  Kij≠0  T00<0", CX + Rvis * 0.62, CY + Rvis * 0.86);
  }

  if (state.geo === "tube" || state.geo === "all") {
    ctx.fillStyle = "rgba(244,114,182,0.45)";
    ctx.fillText("TUBE WALL", 24, CY + Rvis - 10);
  }

  if (state.geo === "shell") {
    ctx.fillStyle = "rgba(94,234,212,0.5)";
    ctx.fillText("POSITIVE SHELL / T00>0", CX + Rvis * 0.62, CY + Rvis * 0.86);
    ctx.fillStyle = state.v < 1 ? "rgba(251,191,36,0.55)" : "rgba(251,113,133,0.8)";
    ctx.fillText(
      state.v < 1 ? "CONSTANT v / NEEDS PROPULSION" : "v≥c / NOT THE SUBLUMINAL SOLUTION",
      CX - 118,
      CY + Rvis * 0.72
    );
  }
  ctx.restore();
}

function drawScene() {
  const wallValue = wallAt(time);
  drawSpace();
  drawStars();
  if (state.showGrid) drawGrid(wallValue);
  if (state.geo === "tube" || state.geo === "all") drawTube(wallValue);
  if (state.geo === "torus" || state.geo === "all") drawTorus(wallValue);
  if (state.geo === "sphere" || state.geo === "all") drawSphere(wallValue);
  if (state.geo === "shell") drawShell(wallValue);
  drawShip(CX, CY, Math.max(9, Rvis * 0.062));
  drawIfoMain();
  drawLabels();
}

function drawScope() {
  if (!SW || !SH) return;
  sctx.clearRect(0, 0, SW, SH);
  sctx.fillStyle = "rgba(2,6,12,0.92)";
  sctx.fillRect(0, 0, SW, SH);

  sctx.strokeStyle = "rgba(103,232,249,0.05)";
  sctx.lineWidth = 1;
  for (let x = 0; x < SW; x += 24) {
    sctx.beginPath();
    sctx.moveTo(x, 0);
    sctx.lineTo(x, SH);
    sctx.stroke();
  }
  for (let y = 0; y < SH; y += 24) {
    sctx.beginPath();
    sctx.moveTo(0, y);
    sctx.lineTo(SW, y);
    sctx.stroke();
  }

  const cy = 76;
  const bsx = SW * 0.42;
  const mx = bsx + 104;
  const my = 26;
  const lx = 22;

  const tone = !ifoState
    ? C.cyan
    : ifoState.horizon
      ? C.rose
      : ifoState.flat
        ? C.teal
        : C.amber;

  sctx.strokeStyle = "rgba(251,113,133,0.75)";
  sctx.lineWidth = 1.2;
  sctx.beginPath();
  sctx.moveTo(lx, cy);
  sctx.lineTo(bsx, cy);
  sctx.stroke();

  sctx.strokeStyle = `rgba(${tone},0.8)`;
  sctx.beginPath();
  sctx.moveTo(bsx, cy);
  sctx.lineTo(mx, cy);
  sctx.moveTo(bsx, cy);
  sctx.lineTo(bsx, my);
  sctx.stroke();

  sctx.setLineDash([3, 4]);
  sctx.strokeStyle = `rgba(${tone},0.35)`;
  sctx.beginPath();
  sctx.moveTo(mx, cy);
  sctx.lineTo(bsx, cy);
  sctx.moveTo(bsx, my);
  sctx.lineTo(bsx, cy);
  sctx.stroke();
  sctx.setLineDash([]);

  if (ifoState && ifoState.wallX) {
    sctx.strokeStyle = "rgba(244,114,182,0.55)";
    sctx.setLineDash([2, 3]);
    sctx.beginPath();
    sctx.moveTo(bsx + 58, cy - 18);
    sctx.lineTo(bsx + 58, cy + 18);
    sctx.stroke();
    sctx.setLineDash([]);
  }
  if (ifoState && ifoState.wallY) {
    sctx.strokeStyle = "rgba(244,114,182,0.55)";
    sctx.setLineDash([2, 3]);
    sctx.beginPath();
    sctx.moveTo(bsx - 18, 51);
    sctx.lineTo(bsx + 18, 51);
    sctx.stroke();
    sctx.setLineDash([]);
  }

  sctx.fillStyle = "rgba(223,252,255,0.8)";
  sctx.fillRect(mx - 4, cy - 5, 8, 10);
  sctx.fillRect(bsx - 5, my - 4, 10, 8);

  sctx.save();
  sctx.translate(bsx, cy);
  sctx.rotate(Math.PI / 4);
  sctx.strokeStyle = "rgba(223,252,255,0.85)";
  sctx.strokeRect(-5, -5, 10, 10);
  sctx.restore();

  sctx.strokeStyle = "rgba(251,191,36,0.6)";
  sctx.beginPath();
  sctx.moveTo(bsx, cy);
  sctx.lineTo(bsx, SH - 42);
  sctx.stroke();

  sctx.fillStyle = "rgba(251,191,36,0.7)";
  sctx.fillRect(bsx - 8, SH - 44, 16, 4);

  const screenX = SW - 116;
  const screenY = SH - 48;
  const screenW = 100;
  const screenH = 26;
  sctx.fillStyle = "rgba(1,4,9,0.95)";
  sctx.fillRect(screenX, screenY, screenW, screenH);
  sctx.strokeStyle = "rgba(103,232,249,0.18)";
  sctx.strokeRect(screenX, screenY, screenW, screenH);

  const phase = ifoState && isFinite(ifoState.phase) ? ifoState.phase : 0;
  const bars = 32;
  for (let i = 0; i < bars; i++) {
    let intensity = 0.18;
    if (ifoState && !ifoState.flat && !ifoState.horizon) {
      intensity = 0.18 + 0.72 * (0.5 + 0.5 * Math.cos(i * 0.78 + phase));
    }
    sctx.fillStyle = `rgba(103,232,249,${intensity})`;
    sctx.fillRect(screenX + 2 + i * ((screenW - 4) / bars), screenY + 3, 2, screenH - 6);
  }
  if (ifoState && ifoState.horizon) {
    sctx.strokeStyle = "rgba(251,113,133,0.9)";
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    sctx.moveTo(screenX + 10, screenY + 6);
    sctx.lineTo(screenX + screenW - 10, screenY + screenH - 6);
    sctx.moveTo(screenX + screenW - 10, screenY + 6);
    sctx.lineTo(screenX + 10, screenY + screenH - 6);
    sctx.stroke();
  }

  const wy = SH - 18;
  const wx = 14;
  const ww = SW - 150;
  sctx.strokeStyle = "rgba(103,232,249,0.12)";
  sctx.beginPath();
  sctx.moveTo(wx, wy);
  sctx.lineTo(wx + ww, wy);
  sctx.stroke();

  if (ifoHistory.length > 1) {
    let maxAbs = 0;
    for (const v of ifoHistory) maxAbs = Math.max(maxAbs, Math.abs(v));
    sctx.strokeStyle = `rgba(${tone},0.75)`;
    sctx.beginPath();
    for (let i = 0; i < ifoHistory.length; i++) {
      const x = wx + (i / (ifoHistory.length - 1)) * ww;
      const y = wy - (maxAbs > 1e-30 ? (ifoHistory[i] / maxAbs) * 9 : 0);
      if (i === 0) sctx.moveTo(x, y);
      else sctx.lineTo(x, y);
    }
    sctx.stroke();
  }

  sctx.font = '8px "Cascadia Code", "Consolas", monospace';
  sctx.fillStyle = "rgba(127,143,166,0.7)";
  sctx.textAlign = "left";
  sctx.fillText("LASER", 18, cy - 10);
  sctx.fillText("BS", bsx + 8, cy + 14);
  sctx.fillText("M1", mx - 12, cy - 8);
  sctx.fillText("M2", bsx + 8, my + 4);
  sctx.fillText("IFO WAVEFORM", wx, wy + 8);
  sctx.textAlign = "right";
  sctx.fillText("DET", screenX + screenW, screenY - 4);
}

function frame(now) {
  const raw = (now - last) / 1000;
  last = now;
  const dt = Math.min(0.05, Math.max(0.001, raw || 0.016));
  if (!paused) time += dt;

  if (now - lastIfo > 80) {
    lastIfo = now;
    ifoState = computeIfo(time);
    if (!ifoState.horizon) {
      ifoHistory.push(ifoState.dL);
      if (ifoHistory.length > 90) ifoHistory.shift();
    }
    updateReadouts();
    updateVerdict();
    updateScopeInfo();
  }

  drawScene();
  drawScope();
  requestAnimationFrame(frame);
}

function bindInputs() {
  $("in-v").addEventListener("input", (event) => {
    state.v = parseFloat(event.target.value);
    refresh();
  });
  $("in-R").addEventListener("input", (event) => {
    state.R = parseFloat(event.target.value);
    computeRvis();
    refresh();
  });
  $("in-wall").addEventListener("input", (event) => {
    state.wall = parseFloat(event.target.value);
    refresh();
  });
  $("in-osc").addEventListener("input", (event) => {
    state.oscF = parseFloat(event.target.value);
    refresh();
  });
  $("in-amp").addEventListener("input", (event) => {
    state.oscA = parseFloat(event.target.value);
    refresh();
  });
  $("in-station").addEventListener("input", (event) => {
    state.station = parseFloat(event.target.value);
    refresh();
  });
  $("in-arm").addEventListener("input", (event) => {
    state.arm = parseFloat(event.target.value);
    refresh();
  });
  $("in-lambda").addEventListener("input", (event) => {
    state.lambda = parseFloat(event.target.value);
    refresh();
  });
  $("in-noise").addEventListener("input", (event) => {
    state.noise = parseFloat(event.target.value) * 1e-19;
    refresh();
  });
}

function bindButtons() {
  document.querySelectorAll(".geo").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.geo = btn.dataset.geo;
      if (state.geo === "shell" && state.v >= 1) {
        state.v = 0.5;
        $("in-v").value = "0.5";
      }
      document.querySelectorAll(".geo").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      refresh();
    });
  });

  $("tg-energy").addEventListener("click", (event) => {
    state.showEnergy = !state.showEnergy;
    event.currentTarget.classList.toggle("active", state.showEnergy);
  });
  $("tg-grid").addEventListener("click", (event) => {
    state.showGrid = !state.showGrid;
    event.currentTarget.classList.toggle("active", state.showGrid);
  });
  $("tg-ifo").addEventListener("click", (event) => {
    state.showIfo = !state.showIfo;
    event.currentTarget.classList.toggle("active", state.showIfo);
  });
  $("btn-pause").addEventListener("click", () => {
    paused = !paused;
    $("btn-pause").textContent = paused ? "继续" : "暂停";
  });
  $("btn-reset").addEventListener("click", () => {
    time = 0;
    ifoHistory = [];
    refresh();
  });
}

function bindKeys() {
  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.code === "Space") {
      event.preventDefault();
      paused = !paused;
      $("btn-pause").textContent = paused ? "继续" : "暂停";
    }
    if (event.key === "r" || event.key === "R") {
      time = 0;
      ifoHistory = [];
      refresh();
    }
    if (event.key === "1") document.querySelector('[data-geo="sphere"]').click();
    if (event.key === "2") document.querySelector('[data-geo="torus"]').click();
    if (event.key === "3") document.querySelector('[data-geo="tube"]').click();
    if (event.key === "4") document.querySelector('[data-geo="shell"]').click();
    if (event.key === "5") document.querySelector('[data-geo="all"]').click();
  });
}

function init() {
  state.v = parseFloat($("in-v").value);
  state.R = parseFloat($("in-R").value);
  state.wall = parseFloat($("in-wall").value);
  state.oscF = parseFloat($("in-osc").value);
  state.oscA = parseFloat($("in-amp").value);
  state.station = parseFloat($("in-station").value);
  state.arm = parseFloat($("in-arm").value);
  state.lambda = parseFloat($("in-lambda").value);
  state.noise = parseFloat($("in-noise").value) * 1e-19;

  bindInputs();
  bindButtons();
  bindKeys();
  resize();

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  last = performance.now();
  requestAnimationFrame(frame);
}

init();
