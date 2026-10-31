const $ = (id) => document.getElementById(id);
const canvas = $("scene");
const ctx = canvas.getContext("2d");
const DPR = Math.min(window.devicePixelRatio || 1, 2);

const C = {
  cyan: "103,232,249",
  teal: "94,234,212",
  magenta: "244,114,182",
  rose: "251,113,133",
  amber: "251,191,36"
};

const G = 6.6743e-11;
const C_LIGHT = 2.99792458e8;
const C2_OVER_G = 1.3466e27;
const C4_OVER_G = 1.2103e44;
const M_EARTH = 5.972e24;
const M_JUP = 1.898e27;
const M_SUN = 1.989e30;
const M_MOON = 7.35e22;

let W = 0;
let H = 0;
let CX = 0;
let CY = 0;
let mode = location.hash === "#warp" ? "warp" : "field";
let paused = false;
let time = 0;
let last = performance.now();
let fpsAcc = 0;
let fpsFrames = 0;
let toastTimer = 0;
let resizeTimer = 0;

const field = {
  M: 1,
  Rkm: 6.4,
  sharp: 0.5,
  count: 160,
  Rvis: 100,
  GM: 1.1e6,
  particles: [],
  ripples: []
};

const warp = {
  v: 3,
  Rm: 100,
  wall: 0.15,
  showEnergy: true,
  showTheta: true,
  showGrid: true,
  stars: [],
  Rvis: 150,
  energy: null,
  fieldKey: "",
  thetaCanvas: null,
  energyCanvas: null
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

function fmtTime(sec) {
  if (!isFinite(sec)) return "—";
  if (sec < 60) return `${sec.toFixed(1)} s`;
  if (sec < 3600) return `${(sec / 60).toFixed(1)} min`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} h`;
  return `${(sec / 86400).toFixed(1)} d`;
}

function row(label, value, tone = "") {
  return `<div class="readout"><span>${label}</span><strong class="${tone}">${value}</strong></div>`;
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 1700);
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

function computeFieldGeometry() {
  const wide = window.innerWidth > 980;
  const reserve = wide ? 360 : 0;
  const availW = Math.max(320, W - reserve);
  const availH = wide ? H : H * 0.55;
  const maxR = Math.max(70, Math.min(availW, availH) * 0.36);
  field.Rvis = 80 + ((field.Rkm - 2) / 48) * (maxR - 80);
  field.Rvis = Math.max(60, Math.min(field.Rvis, maxR));
}

function computeWarpGeometry() {
  const wide = window.innerWidth > 980;
  const reserve = wide ? 360 : 0;
  const availW = Math.max(320, W - reserve);
  const availH = wide ? H : H * 0.55;
  const maxR = Math.max(70, Math.min(availW, availH) * 0.34);
  warp.Rvis = 65 + ((warp.Rm - 20) / 180) * (maxR - 65);
  warp.Rvis = Math.max(55, Math.min(warp.Rvis, maxR));
}

function shield(r) {
  const R = field.Rvis;
  const edge = R * (1.18 - 0.12 * field.sharp);
  const inner = R * (0.88 + 0.08 * field.sharp);
  if (r <= inner) return 1;
  if (r >= edge) return 0;
  const t = (r - inner) / (edge - inner);
  return 1 - t * t * (3 - 2 * t);
}

function spawnParticle(p) {
  const R = field.Rvis;
  const r = Math.max(8, R * (0.44 + Math.random() * 0.56));
  const angle = Math.random() * Math.PI * 2;
  const gm = field.GM;
  const vc = Math.sqrt(Math.abs(gm) / r);
  const direction = gm >= 0 ? 1 : -1;
  const speed = vc * (0.9 + Math.random() * 0.16) + 6;
  p.x = Math.cos(angle) * r;
  p.y = Math.sin(angle) * r;
  p.vx = -Math.sin(angle) * speed * direction;
  p.vy = Math.cos(angle) * speed * direction;
  p.trail = [p.x, p.y];
}

function resetParticles() {
  field.particles = [];
  for (let i = 0; i < field.count; i++) {
    const p = {};
    spawnParticle(p);
    field.particles.push(p);
  }
}

function accel(x, y) {
  const eps = field.Rvis * 0.18;
  const r2 = x * x + y * y;
  const r = Math.sqrt(r2) || 1;
  const soft = r2 + eps * eps;
  const factor = (-field.GM / (soft * Math.sqrt(soft))) * shield(r);
  return { ax: factor * x, ay: factor * y };
}

function stepField(dt) {
  const sub = 2;
  const h = dt / sub;
  for (const p of field.particles) {
    for (let i = 0; i < sub; i++) {
      const a = accel(p.x, p.y);
      p.vx += a.ax * h;
      p.vy += a.ay * h;
      p.x += p.vx * h;
      p.y += p.vy * h;
    }
    p.trail.push(p.x, p.y);
    if (p.trail.length > 60) p.trail.splice(0, 2);
    const r = Math.hypot(p.x, p.y);
    if (r > field.Rvis * 1.16 || r < field.Rvis * 0.035) spawnParticle(p);
  }
}

function computeWarpEnergy() {
  const v = warp.v;
  const R = warp.Rm;
  const sigma = 1 / warp.wall;
  const NX = 320;
  const NW = 160;
  const span = 3;
  let integral = 0;
  let peak = 0;
  let thetaPeak = 0;
  const du = (2 * span) / NX;
  const dw = span / NW;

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
      const theta = Math.abs((v * d * u) / (s * R));
      if (theta > thetaPeak) thetaPeak = theta;
    }
  }

  const eGeo = (v * v * R * integral) / 16;
  const mass = eGeo * C2_OVER_G;
  const joules = mass * C_LIGHT * C_LIGHT;
  const peakDensity = (v * v * peak * C4_OVER_G) / (32 * Math.PI * R * R);
  const thetaSI = thetaPeak * C_LIGHT;

  warp.energy = {
    mass,
    joules,
    peak: peakDensity,
    theta: thetaSI
  };
}

function buildWarpHeatmaps() {
  const w = 320;
  const h = 200;
  const thCanvas = document.createElement("canvas");
  thCanvas.width = w;
  thCanvas.height = h;
  const thCtx = thCanvas.getContext("2d");
  const enCanvas = document.createElement("canvas");
  enCanvas.width = w;
  enCanvas.height = h;
  const enCtx = enCanvas.getContext("2d");
  const thImg = thCtx.createImageData(w, h);
  const enImg = enCtx.createImageData(w, h);
  const thData = thImg.data;
  const enData = enImg.data;
  const thVals = new Float32Array(w * h);
  const enVals = new Float32Array(w * h);
  const R = warp.Rvis;
  const sigma = 1 / warp.wall;
  const span = 3 * R;
  let thMax = 0;
  let enMax = 0;

  for (let j = 0; j < h; j++) {
    const y = ((j + 0.5) / h) * 2 * span - span;
    for (let i = 0; i < w; i++) {
      const x = ((i + 0.5) / w) * 2 * span - span;
      const s = Math.hypot(x, y) / R;
      if (s < 0.001 || s > 3) continue;
      const d = shapingDeriv(s, sigma);
      const idx = j * w + i;
      const th = d * (x / s);
      const en = d * d * ((y * y) / (s * s));
      thVals[idx] = th;
      enVals[idx] = en;
      const ath = Math.abs(th);
      if (ath > thMax) thMax = ath;
      if (en > enMax) enMax = en;
    }
  }

  const vf = Math.min(1, warp.v / 4);
  const ef = Math.min(1, (warp.v / 4) ** 2);

  for (let idx = 0; idx < w * h; idx++) {
    const th = thVals[idx];
    const en = enVals[idx];
    const o = idx * 4;
    if (th !== 0) {
      const a = Math.pow(Math.abs(th) / (thMax || 1), 0.55) * 138 * vf;
      if (th < 0) {
        thData[o] = 251;
        thData[o + 1] = 113;
        thData[o + 2] = 133;
      } else {
        thData[o] = 56;
        thData[o + 1] = 189;
        thData[o + 2] = 248;
      }
      thData[o + 3] = a;
    }
    if (en > 0) {
      const a = Math.pow(en / (enMax || 1), 0.55) * 152 * ef;
      enData[o] = 244;
      enData[o + 1] = 114;
      enData[o + 2] = 182;
      enData[o + 3] = a;
    }
  }

  thCtx.putImageData(thImg, 0, 0);
  enCtx.putImageData(enImg, 0, 0);
  warp.thetaCanvas = thCanvas;
  warp.energyCanvas = enCanvas;
}

function buildStars() {
  warp.stars = [];
  const count = Math.max(120, Math.floor((W * H) / 5200));
  for (let i = 0; i < count; i++) {
    warp.stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      z: 0.25 + Math.random() * 0.75,
      a: 0.18 + Math.random() * 0.62,
      tw: Math.random() * Math.PI * 2
    });
  }
}

function updateReadouts() {
  const el = $("readouts");
  if (mode === "field") {
    const massKg = field.M * M_EARTH;
    const rMeters = field.Rkm * 1e6;
    const g = (G * Math.abs(massKg)) / (rMeters * rMeters);
    const vesc = Math.sqrt((2 * G * Math.abs(massKg)) / rMeters);
    const period =
      field.M > 0
        ? 2 * Math.PI * Math.sqrt(Math.pow(1.5 * rMeters, 3) / (G * Math.abs(massKg)))
        : Infinity;
    const sign = field.M > 0 ? "+" : field.M < 0 ? "−" : "";
    const massText = `${sign}${Math.abs(field.M).toFixed(2)} M⊕`;
    const stateText =
      field.M > 0 ? "吸引 / 束缚" : field.M < 0 ? "排斥 / 非束缚" : "关闭";
    el.innerHTML = [
      row("等效质量", massText, field.M < 0 ? "magenta" : ""),
      row(field.M < 0 ? "表面斥力" : "表面重力", `${g.toFixed(2)} m/s²`),
      row(field.M < 0 ? "相对地球加速度" : "相对地球重力", `${(g / 9.80665).toFixed(2)} g`),
      row("逃逸速度", field.M > 0 ? `${(vesc / 1000).toFixed(2)} km/s` : "—"),
      row("1.5R 轨道周期", field.M > 0 ? fmtTime(period) : "—"),
      row("作用边界", `${field.Rkm} ×10³ km`),
      row("场状态", stateText, field.M < 0 ? "magenta" : "")
    ].join("");
  } else {
    const e = warp.energy || { mass: 0, joules: 0, peak: 0, theta: 0 };
    el.innerHTML = [
      row("速度", `${warp.v.toFixed(1)} c`),
      row("气泡半径", `${warp.Rm} m`),
      row("壁厚 Δ", `${(warp.wall * warp.Rm).toFixed(0)} m`),
      row("负能量总量", e.mass > 0 ? `−${fmt(e.mass)} kg` : "—", "magenta"),
      row("能量当量", e.joules > 0 ? `${fmt(e.joules)} J` : "—"),
      row("峰值负能量密度", e.peak > 0 ? `−${fmt(e.peak)} J/m³` : "—", "magenta"),
      row("最大形变率", e.theta > 0 ? `${fmt(e.theta)} s⁻¹` : "—"),
      row("能量条件", e.mass > 0 ? "违反零能量条件" : "关闭", e.mass > 0 ? "amber" : "")
    ].join("");
  }
}

function updateScale() {
  const e = warp.energy;
  const mass = e ? e.mass : 0;
  const head = $("mass-eq");
  const marker = $("scale-marker");
  const fill = $("scale-fill");
  if (!mass || !isFinite(mass)) {
    head.textContent = "—";
    marker.style.left = "0%";
    marker.style.opacity = "0";
    fill.style.width = "0%";
    $("scale-note").textContent = "速度为零，未形成曲速泡。";
    return;
  }
  marker.style.opacity = "1";
  head.textContent = `−${fmt(mass)} kg`;
  const pos = Math.max(0, Math.min(100, (Math.log10(mass) / 33) * 100));
  marker.style.left = `${pos}%`;
  fill.style.width = `${pos}%`;
  let note;
  if (mass >= M_SUN) note = `≈ ${fmt(mass / M_SUN)} 个太阳质量 · 超过已知可操控能量尺度`;
  else if (mass >= M_SUN * 0.01) note = `≈ ${fmt(mass / M_SUN)} 个太阳质量 · 恒星尺度`;
  else if (mass >= M_JUP) note = `≈ ${fmt(mass / M_JUP)} 个木星质量 · 行星尺度`;
  else if (mass >= M_EARTH) note = `≈ ${fmt(mass / M_EARTH)} 个地球质量`;
  else if (mass >= M_MOON) note = `≈ ${fmt(mass / M_MOON)} 个月球质量`;
  else note = `${fmt(mass)} kg 的负能量 · 仍无已知产生机制`;
  $("scale-note").textContent = note;
}

function updateStatus() {
  let text;
  if (paused) text = "PAUSED";
  else if (mode === "field") {
    text = field.M > 0 ? "FIELD LOCKED" : field.M < 0 ? "REPULSIVE FIELD" : "FIELD OFF";
  } else {
    text = warp.v > 0 ? "NEGATIVE ENERGY REQUIRED" : "DRIVE IDLE";
  }
  const el = $("status-text");
  el.textContent = text;
  el.dataset.tone = mode === "warp" ? "warn" : "ok";
}

function updateWarp() {
  const key = `${warp.v}|${warp.Rm}|${warp.wall}|${Math.round(warp.Rvis)}`;
  if (key !== warp.fieldKey) {
    warp.fieldKey = key;
    computeWarpEnergy();
    buildWarpHeatmaps();
  }
  updateReadouts();
  updateScale();
  updateStatus();
}

function syncLabels() {
  $("out-mass").textContent = `${field.M > 0 ? "+" : field.M < 0 ? "−" : ""}${Math.abs(field.M).toFixed(2)} M⊕`;
  $("out-radius").textContent = `${field.Rkm} ×10³ km`;
  $("out-sharp").textContent = field.sharp.toFixed(2);
  $("out-count").textContent = field.count;
  $("out-speed").textContent = `${warp.v.toFixed(1)} c`;
  $("out-bubble").textContent = `${warp.Rm} m`;
  $("out-wall").textContent = warp.wall.toFixed(2);
}

function setMode(next) {
  mode = next;
  document.body.dataset.mode = next;
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === next);
  });
  document.querySelectorAll(".control-group").forEach((group) => {
    group.hidden = group.dataset.group !== next;
  });
  $("hud-kicker").textContent = next === "field" ? "FIELD MODE / 01" : "WARP MODE / 02";
  $("hud-title").textContent = next === "field" ? "局域引力场" : "Alcubierre 曲速泡";
  $("hud-sub").textContent = next === "field" ? "有效牛顿场 · 测试粒子" : "度规解 · 负能量约束";
  $("legend").innerHTML =
    next === "field"
      ? `<div class="legend-row"><i class="swatch cyan"></i><span>引力场线</span></div>
         <div class="legend-row"><i class="swatch magenta"></i><span>排斥 / 负等效质量</span></div>
         <div class="legend-row"><i class="swatch amber"></i><span>作用边界</span></div>`
      : `<div class="legend-row"><i class="swatch rose"></i><span>空间压缩 θ &lt; 0</span></div>
         <div class="legend-row"><i class="swatch cyan"></i><span>空间膨胀 θ &gt; 0</span></div>
         <div class="legend-row"><i class="swatch magenta"></i><span>负能量密度</span></div>`;
  $("warning-text").textContent =
    next === "field"
      ? "有效模型：负等效质量只是数学假设，不代表存在负质量物质。点击画布可投放测试粒子。"
      : "Alcubierre 度规需要负能量密度；Ford–Roman 量子不等式严格限制稳态负能量。读数为数量级数值积分，不是工程预算。";
  history.replaceState(null, "", `#${next}`);
  updateReadouts();
  updateScale();
  updateStatus();
}

function drawSpace() {
  ctx.fillStyle = "#03050a";
  ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, Math.max(W, H) * 0.78);
  if (mode === "warp") {
    g.addColorStop(0, "rgba(38,12,38,0.34)");
    g.addColorStop(0.45, "rgba(10,8,24,0.28)");
    g.addColorStop(1, "rgba(2,4,8,1)");
  } else {
    g.addColorStop(0, "rgba(9,28,48,0.38)");
    g.addColorStop(0.45, "rgba(5,14,26,0.3)");
    g.addColorStop(1, "rgba(2,4,8,1)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function drawStars(dt) {
  const moving = mode === "warp";
  const speed = 10 + 150 * (warp.v / 10);
  for (const s of warp.stars) {
    if (moving && !paused) {
      s.x -= speed * s.z * dt;
      if (s.x < -40) {
        s.x = W + 40;
        s.y = Math.random() * H;
      }
    }
    const tw = 0.72 + 0.28 * Math.sin(time * 1.7 + s.tw);
    if (moving) {
      const len = 1 + 22 * (warp.v / 10) * s.z;
      ctx.strokeStyle = `rgba(190,220,255,${s.a * 0.5 * tw})`;
      ctx.lineWidth = 0.7 + s.z * 0.8;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + len, s.y);
      ctx.stroke();
    } else {
      ctx.fillStyle = `rgba(190,220,255,${s.a * 0.55 * tw})`;
      const size = 1 + s.z;
      ctx.fillRect(s.x, s.y, size, size);
    }
  }
}

function drawFieldGrid() {
  const step = 38;
  const M = Math.max(-2, Math.min(2, field.M));
  for (let gx = step * 0.5; gx < W; gx += step) {
    for (let gy = step * 0.5; gy < H; gy += step) {
      const dx = gx - CX;
      const dy = gy - CY;
      const r = Math.hypot(dx, dy) || 1;
      const raw = -M * 24 * Math.exp(-Math.pow(r / (field.Rvis * 1.35), 2));
      const k = Math.max(-34, Math.min(34, raw));
      const px = gx + (dx / r) * k;
      const py = gy + (dy / r) * k;
      const alpha = 0.055 + Math.min(0.18, Math.abs(k) / 190);
      ctx.fillStyle = `rgba(120,180,220,${alpha})`;
      ctx.fillRect(px - 0.7, py - 0.7, 1.4, 1.4);
    }
  }
}

function drawFieldLines() {
  const R = field.Rvis;
  const rgb = field.M >= 0 ? C.cyan : C.magenta;
  const strength = Math.min(1, Math.abs(field.M) / 2);
  const lines = 24;
  const r0 = R * 0.24;
  const r1 = R * 1.03;
  const inward = field.M >= 0;

  for (let i = 0; i < lines; i++) {
    const angle = (i / lines) * Math.PI * 2 + time * 0.025;
    const alpha = 0.05 + 0.13 * strength;
    ctx.strokeStyle = `rgba(${rgb},${alpha})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(CX + Math.cos(angle) * r0, CY + Math.sin(angle) * r0);
    ctx.lineTo(CX + Math.cos(angle) * r1, CY + Math.sin(angle) * r1);
    ctx.stroke();

    for (const t of [0.66, 0.97]) {
      const rr = r0 + (r1 - r0) * t;
      const px = CX + Math.cos(angle) * rr;
      const py = CY + Math.sin(angle) * rr;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + (inward ? Math.PI : 0));
      ctx.beginPath();
      ctx.moveTo(4.2, 0);
      ctx.lineTo(-3, 2.6);
      ctx.lineTo(-3, -2.6);
      ctx.closePath();
      ctx.fillStyle = `rgba(${rgb},${0.28 + 0.3 * strength})`;
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawFieldBoundary() {
  const R = field.Rvis;
  const rgb = field.M >= 0 ? C.cyan : C.magenta;
  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(${rgb},0.38)`;
  ctx.beginPath();
  ctx.arc(CX, CY, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(${rgb},0.12)`;
  ctx.beginPath();
  ctx.arc(CX, CY, R * 1.12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function updateRipples(dt) {
  for (let i = field.ripples.length - 1; i >= 0; i--) {
    const ripple = field.ripples[i];
    if (!paused) {
      ripple.r += dt * 95;
      ripple.life -= dt * 0.9;
    }
    if (ripple.life <= 0) field.ripples.splice(i, 1);
  }
}

function drawRipples() {
  for (const ripple of field.ripples) {
    ctx.strokeStyle = `rgba(${C.cyan},${Math.max(0, ripple.life) * 0.45})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CX + ripple.x, CY + ripple.y, ripple.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawParticles() {
  const rgb = field.M >= 0 ? C.cyan : C.magenta;
  for (const p of field.particles) {
    const trail = p.trail;
    if (trail.length >= 6) {
      ctx.beginPath();
      ctx.moveTo(CX + trail[0], CY + trail[1]);
      for (let i = 2; i < trail.length; i += 2) {
        ctx.lineTo(CX + trail[i], CY + trail[i + 1]);
      }
      ctx.strokeStyle = `rgba(${rgb},0.15)`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const x = CX + p.x;
    const y = CY + p.y;
    ctx.beginPath();
    ctx.arc(x, y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb},0.07)`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, 1.55, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb},0.92)`;
    ctx.fill();
  }
}

function drawCore() {
  const R = field.Rvis;
  const rgb = field.M >= 0 ? C.cyan : C.magenta;
  const pulse = 1 + 0.035 * Math.sin(time * 2.4);
  ctx.save();
  ctx.translate(CX, CY);

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.44 * pulse);
  glow.addColorStop(0, "rgba(223,252,255,0.96)");
  glow.addColorStop(0.16, `rgba(${rgb},0.72)`);
  glow.addColorStop(0.46, `rgba(${rgb},0.16)`);
  glow.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.44 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(${rgb},0.68)`;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(time * 0.24 + (i * Math.PI) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 0.26, R * 0.085, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2.2, R * 0.045), 0, Math.PI * 2);
  ctx.fillStyle = "#dffcff";
  ctx.fill();
  ctx.restore();
}

function drawFieldLabels() {
  const R = field.Rvis;
  ctx.save();
  ctx.font = '10px "Cascadia Code", "Consolas", monospace';
  ctx.fillStyle = "rgba(190,220,255,0.5)";
  ctx.textAlign = "left";
  ctx.fillText(`R = ${field.Rkm} ×10³ km`, CX + R * 0.52, CY + R * 1.17);
  ctx.fillStyle = "rgba(190,220,255,0.26)";
  ctx.fillText("TEST MASS PROBE", CX - R * 1.06, CY + R * 1.17);
  ctx.restore();
}

function drawField(dt) {
  drawSpace();
  drawStars(dt);
  drawFieldGrid();
  drawFieldLines();
  drawFieldBoundary();
  updateRipples(dt);
  drawRipples();
  drawParticles();
  drawCore();
  drawFieldLabels();
}

function drawWarpGrid() {
  const R = warp.Rvis;
  const span = 3 * R;
  const step = R * 0.42;
  const amp = R * 0.16 * (warp.v / 10);
  const sigma = 1 / warp.wall;
  ctx.save();
  ctx.translate(CX, CY);
  ctx.strokeStyle = "rgba(103,232,249,0.13)";
  ctx.lineWidth = 1;

  for (let x = -span; x <= span; x += step) {
    ctx.beginPath();
    let first = true;
    for (let y = -span; y <= span; y += 10) {
      const s = Math.hypot(x, y) / R;
      const dx = amp * shaping(s, sigma);
      if (first) {
        ctx.moveTo(x + dx, y);
        first = false;
      } else {
        ctx.lineTo(x + dx, y);
      }
    }
    ctx.stroke();
  }

  for (let y = -span; y <= span; y += step) {
    ctx.beginPath();
    let first = true;
    for (let x = -span; x <= span; x += 10) {
      const s = Math.hypot(x, y) / R;
      const dx = amp * shaping(s, sigma);
      if (first) {
        ctx.moveTo(x + dx, y);
        first = false;
      } else {
        ctx.lineTo(x + dx, y);
      }
    }
    ctx.stroke();
  }

  ctx.restore();
}

function drawBubble() {
  const R = warp.Rvis;
  ctx.save();
  ctx.translate(CX, CY);

  const interior = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  interior.addColorStop(0, "rgba(10,20,34,0.16)");
  interior.addColorStop(0.72, "rgba(8,14,24,0.08)");
  interior.addColorStop(1, "rgba(8,14,24,0)");
  ctx.fillStyle = interior;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();

  const halo = ctx.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.26);
  halo.addColorStop(0, "rgba(103,232,249,0)");
  halo.addColorStop(0.55, "rgba(103,232,249,0.07)");
  halo.addColorStop(1, "rgba(103,232,249,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.26, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(223,252,255,0.38)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  const ring = ctx.createLinearGradient(-R, 0, R, 0);
  ring.addColorStop(0, "rgba(56,189,248,0.95)");
  ring.addColorStop(0.5, "rgba(223,252,255,0.98)");
  ring.addColorStop(1, "rgba(251,113,133,0.98)");
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2.4;
  ctx.setLineDash([2, 6]);
  ctx.lineDashOffset = -time * 36;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = "rgba(223,252,255,0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.035, 0, Math.PI * 2);
  ctx.stroke();

  if (warp.showEnergy) {
    ctx.strokeStyle = "rgba(244,114,182,0.24)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.99, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const x1 = Math.cos(a) * R * 0.97;
    const y1 = Math.sin(a) * R * 0.97;
    const x2 = Math.cos(a) * R * 1.06;
    const y2 = Math.sin(a) * R * 1.06;
    ctx.strokeStyle = "rgba(223,252,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawShip(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);

  const engine = ctx.createRadialGradient(-scale * 1.5, 0, 0, -scale * 1.5, 0, scale * 3);
  engine.addColorStop(0, "rgba(103,232,249,0.42)");
  engine.addColorStop(0.45, "rgba(103,232,249,0.1)");
  engine.addColorStop(1, "rgba(103,232,249,0)");
  ctx.fillStyle = engine;
  ctx.beginPath();
  ctx.arc(-scale * 1.5, 0, scale * 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "rgba(103,232,249,0.8)";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "#dffcff";
  ctx.beginPath();
  ctx.moveTo(scale * 1.9, 0);
  ctx.lineTo(-scale * 0.1, -scale * 0.58);
  ctx.lineTo(-scale * 1.15, -scale * 0.32);
  ctx.lineTo(-scale * 0.78, 0);
  ctx.lineTo(-scale * 1.15, scale * 0.32);
  ctx.lineTo(-scale * 0.1, scale * 0.58);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(223,252,255,0.9)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#082f49";
  ctx.beginPath();
  ctx.moveTo(scale * 0.62, 0);
  ctx.lineTo(scale * 0.06, -scale * 0.22);
  ctx.lineTo(-scale * 0.28, 0);
  ctx.lineTo(scale * 0.06, scale * 0.22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(8,47,73,0.8)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-scale * 0.78, 0);
  ctx.lineTo(scale * 1.3, 0);
  ctx.stroke();

  ctx.restore();
}

function drawWarpLabels() {
  const R = warp.Rvis;
  ctx.save();
  ctx.font = '9px "Cascadia Code", "Consolas", monospace';
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(251,113,133,0.72)";
  ctx.fillText("COMPRESSION", CX + R * 1.38, CY - R * 0.92);
  ctx.fillStyle = "rgba(56,189,248,0.72)";
  ctx.fillText("EXPANSION", CX - R * 1.38, CY - R * 0.92);
  if (warp.showEnergy) {
    ctx.fillStyle = "rgba(244,114,182,0.72)";
    ctx.fillText("NEGATIVE ENERGY", CX, CY + R * 1.24);
  }
  ctx.restore();
}

function drawWarp(dt) {
  drawSpace();
  drawStars(dt);

  if (warp.showTheta && warp.thetaCanvas) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(
      warp.thetaCanvas,
      CX - 3 * warp.Rvis,
      CY - 3 * warp.Rvis,
      6 * warp.Rvis,
      6 * warp.Rvis
    );
    ctx.restore();
  }

  if (warp.showEnergy && warp.energyCanvas) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(
      warp.energyCanvas,
      CX - 3 * warp.Rvis,
      CY - 3 * warp.Rvis,
      6 * warp.Rvis,
      6 * warp.Rvis
    );
    ctx.restore();
  }

  if (warp.showGrid) drawWarpGrid();
  if (warp.v > 0) {
    drawBubble();
    drawWarpLabels();
  }
  drawShip(CX, CY, Math.max(8, warp.Rvis * 0.072));
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  W = Math.max(320, rect.width);
  H = Math.max(320, rect.height);
  canvas.width = Math.floor(W * DPR);
  canvas.height = Math.floor(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

  const wide = window.innerWidth > 980;
  const reserve = wide ? 360 : 0;
  CX = (W - reserve) / 2;
  CY = wide ? H * 0.52 : H * 0.3;

  computeFieldGeometry();
  computeWarpGeometry();
  resetParticles();
  buildStars();
  updateWarp();
}

function bindInputs() {
  $("in-mass").addEventListener("input", (event) => {
    field.M = parseFloat(event.target.value);
    field.GM = field.M * 1.1e6;
    syncLabels();
    updateReadouts();
    updateStatus();
  });

  $("in-radius").addEventListener("input", (event) => {
    field.Rkm = parseFloat(event.target.value);
    computeFieldGeometry();
    resetParticles();
    syncLabels();
    updateReadouts();
  });

  $("in-sharp").addEventListener("input", (event) => {
    field.sharp = parseFloat(event.target.value);
    syncLabels();
  });

  $("in-count").addEventListener("input", (event) => {
    field.count = parseInt(event.target.value, 10);
    resetParticles();
    syncLabels();
  });

  $("in-speed").addEventListener("input", (event) => {
    warp.v = parseFloat(event.target.value);
    syncLabels();
    updateWarp();
  });

  $("in-bubble").addEventListener("input", (event) => {
    warp.Rm = parseFloat(event.target.value);
    computeWarpGeometry();
    syncLabels();
    updateWarp();
  });

  $("in-wall").addEventListener("input", (event) => {
    warp.wall = parseFloat(event.target.value);
    syncLabels();
    updateWarp();
  });
}

function bindButtons() {
  document.querySelectorAll(".tab[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setMode(btn.dataset.mode));
  });

  $("tg-energy").addEventListener("click", (event) => {
    warp.showEnergy = !warp.showEnergy;
    event.currentTarget.classList.toggle("active", warp.showEnergy);
  });

  $("tg-theta").addEventListener("click", (event) => {
    warp.showTheta = !warp.showTheta;
    event.currentTarget.classList.toggle("active", warp.showTheta);
  });

  $("tg-grid").addEventListener("click", (event) => {
    warp.showGrid = !warp.showGrid;
    event.currentTarget.classList.toggle("active", warp.showGrid);
  });

  $("btn-pause").addEventListener("click", () => {
    paused = !paused;
    $("btn-pause").textContent = paused ? "继续" : "暂停";
    updateStatus();
  });

  $("btn-reset").addEventListener("click", () => {
    resetParticles();
    buildStars();
    field.ripples = [];
    time = 0;
    toast("场景已重置");
  });
}

function bindCanvas() {
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (mode !== "field") return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - CX;
    const y = event.clientY - rect.top - CY;
    const r = Math.hypot(x, y);
    if (r < field.Rvis * 0.08) {
      toast("距离控制器太近");
      return;
    }
    if (r > field.Rvis * 1.12) {
      toast("超出作用范围");
      return;
    }
    const p = {};
    const speed = Math.sqrt(Math.abs(field.GM) / Math.max(r, 1)) * 0.95;
    p.x = x;
    p.y = y;
    p.vx = (-y / r) * speed;
    p.vy = (x / r) * speed;
    p.trail = [x, y];
    field.particles.push(p);
    if (field.particles.length > 380) field.particles.shift();
    field.ripples.push({ x, y, r: 0, life: 1 });
    toast("测试粒子 +1");
  });
}

function bindKeys() {
  window.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === "1") setMode("field");
    if (event.key === "2") setMode("warp");
    if (event.code === "Space") {
      event.preventDefault();
      paused = !paused;
      $("btn-pause").textContent = paused ? "继续" : "暂停";
      updateStatus();
    }
    if (event.key === "r" || event.key === "R") {
      resetParticles();
      buildStars();
      field.ripples = [];
      time = 0;
      toast("场景已重置");
    }
  });
}

function frame(now) {
  const raw = (now - last) / 1000;
  last = now;
  const dt = Math.min(0.05, Math.max(0.001, raw || 0.016));
  if (!paused) {
    time += dt;
    if (mode === "field") stepField(dt);
  }
  if (mode === "field") drawField(dt);
  else drawWarp(dt);

  fpsAcc += dt;
  fpsFrames++;
  if (fpsAcc >= 0.5) {
    $("fps").textContent = Math.round(fpsFrames / fpsAcc);
    fpsAcc = 0;
    fpsFrames = 0;
  }

  requestAnimationFrame(frame);
}

function init() {
  field.M = parseFloat($("in-mass").value);
  field.Rkm = parseFloat($("in-radius").value);
  field.sharp = parseFloat($("in-sharp").value);
  field.count = parseInt($("in-count").value, 10);
  field.GM = field.M * 1.1e6;
  warp.v = parseFloat($("in-speed").value);
  warp.Rm = parseFloat($("in-bubble").value);
  warp.wall = parseFloat($("in-wall").value);

  bindInputs();
  bindButtons();
  bindCanvas();
  bindKeys();
  syncLabels();
  setMode(mode);
  resize();

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  last = performance.now();
  requestAnimationFrame(frame);
}

init();
