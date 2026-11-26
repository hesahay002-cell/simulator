export const CALCULUS_3B1B_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Calculus Studio: Derivative Tangent, Riemann Sums &amp; Taylor Series — IIT JEE Advanced</title>
<style>
  :root {
    --bg: #050914;
    --glass: rgba(15, 23, 42, 0.72);
    --border: rgba(148, 163, 184, 0.18);
    --text: #e2e8f0;
    --muted: #94a3b8;
    --cyan: #38bdf8;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 18% 18%, rgba(56, 189, 248, 0.14), transparent 42%),
      radial-gradient(circle at 82% 22%, rgba(16, 185, 129, 0.11), transparent 44%),
      var(--bg);
    color: var(--text);
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif;
    padding: 16px;
    line-height: 1.5;
  }
  .shell { max-width: 1360px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  .glass {
    background: var(--glass);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--border);
    border-radius: 16px;
    box-shadow: 0 20px 50px rgba(2, 6, 23, 0.55);
  }
  .topbar { padding: 14px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .topbar h1 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; }
  .meta { font-size: 0.78rem; color: var(--muted); }
  .top-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button {
    font-family: inherit; cursor: pointer; border: 1px solid rgba(148,163,184,0.22);
    background: rgba(30,41,59,0.74); color: #f1f5f9; padding: 7px 14px;
    border-radius: 10px; font-size: 0.82rem; font-weight: 600; white-space: nowrap;
  }
  button:hover { border-color: rgba(56,189,248,0.5); background: rgba(51,65,85,0.88); }
  button.primary { background: linear-gradient(135deg, #0284c7, #10b981); border-color: rgba(56,189,248,0.55); }
  button.active-tab { background: rgba(56,189,248,0.18); border-color: rgba(56,189,248,0.65); color: #e0f2fe; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #34d399; }
  .stage-wrap { height: 375px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); cursor: ew-resize; }
  .graph-wrap { height: 195px; border-radius: 12px; overflow: hidden; background: rgba(3,7,18,0.78); border: 1px solid rgba(148,163,184,0.14); }
  canvas { display: block; width: 100%; height: 100%; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 640px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .kpi { padding: 10px 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.12); }
  .kpi-label { font-size: 0.72rem; color: var(--muted); }
  .kpi-val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.96rem; font-weight: 600; color: #f8fafc; margin-top: 2px; }
  .controls-col { padding: 16px; display: flex; flex-direction: column; gap: 13px; }
  .section-title { font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
  .stage-btns { display: grid; gap: 6px; }
  .stage-btns button { text-align: left; font-size: 0.79rem; white-space: normal; padding: 8px 11px; }
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(16,185,129,0.09); border: 1px solid rgba(16,185,129,0.28); font-size: 0.81rem; color: #d1fae5; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: var(--cyan); font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #38bdf8; cursor: pointer; }
  .toggles { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.79rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 12px; }
  .drawer.open { display: flex; }
  .formula-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .formula-box { padding: 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.14); }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; font-size: 1rem; color: #38bdf8; margin: 4px 0; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Calculus Studio: Secant → Tangent, Riemann Area &amp; Taylor Morph</h1>
      <div class="meta">Mathematics · Differential &amp; Integral Calculus (3Blue1Brown + Desmos Style) · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Fundamental Calculus Theorems &amp; Taylor Expansion</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Derivative as Limit of Secant</div>
        <div class="formula-eq">f'(x₀) = lim(h→0) [f(x₀+h) − f(x₀)] / h</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Secant chord snaps into tangent line; slope triangle Δy/Δx yields instantaneous rate.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Riemann Definite Integral</div>
        <div class="formula-eq">∫ₐᵇ f(x) dx = lim(n→∞) ∑ f(xᵢ) Δx</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Signed area: rectangles below x-axis contribute negative integral!</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Taylor Polynomial P_N(x)</div>
        <div class="formula-eq">sin(x) = x − x³/3! + x⁵/5! − x⁷/7! + ...</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Adding odd degree terms wraps the polynomial smoothly across larger domains!</div>
      </div>
    </div>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Interactive Calculus Plane (Drag x₀ left/right on canvas!)</span>
          <span class="status-readout" id="statusBadge">● SECANT → TANGENT LIMIT</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Point x₀ &amp; f(x₀)</div><div class="kpi-val" id="kpiX0">0.80 / 0.72</div></div>
          <div class="kpi"><div class="kpi-label">Exact Slope f'(x₀)</div><div class="kpi-val" id="kpiSlope">+0.70</div></div>
          <div class="kpi"><div class="kpi-label">Riemann Sum (n)</div><div class="kpi-val" id="kpiArea">1.98</div></div>
          <div class="kpi"><div class="kpi-label">Taylor Terms (N)</div><div class="kpi-val" id="kpiTerms">Order 5</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Synchronized Curves: f'(x) Derivative Slope [Emerald] &amp; Accumulated Area F(x) [Amber]</span>
          <span class="status-readout" id="subBadge">Fundamental Theorem: d/dx ∫f(t)dt = f(x)</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages (3Blue1Brown Visual Proofs)</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Secant → Tangent Slope Limit (h → 0)</button>
          <button id="st2">2. Riemann Rectangles → Exact Area ∫f(x)dx</button>
          <button id="st3">3. Taylor Series Polynomial Morph P_N(x)</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Stage 1: Watch the secant interval Δx shrink toward zero so the yellow secant chord merges into the glowing emerald tangent!
      </div>
      <div class="slider-row">
        <label>Operating Point x₀ <span class="val" id="lblX0">0.80</span></label>
        <input id="slX0" type="range" min="-2.6" max="2.6" step="0.05" value="0.80" />
      </div>
      <div class="slider-row">
        <label>Secant Step Δx (h) <span class="val" id="lblH">1.10</span></label>
        <input id="slH" type="range" min="0.04" max="1.80" step="0.02" value="1.10" />
      </div>
      <div class="slider-row">
        <label>Riemann Rectangles (n) <span class="val" id="lblN">14</span></label>
        <input id="slN" type="range" min="3" max="60" step="1" value="14" />
      </div>
      <div class="slider-row">
        <label>Taylor Order (N) <span class="val" id="lblOrder">5</span></label>
        <input id="slOrder" type="range" min="1" max="11" step="2" value="5" />
      </div>
      <div class="toggles">
        <label><input type="checkbox" id="chkSlopeTri" checked /> Slope Triangle (Δy/Δx)</label>
        <label><input type="checkbox" id="chkOsc" checked /> Oscillate Point Live</label>
      </div>
    </div>
  </div>
</div>

<script>
(() => {
  const simC = document.getElementById('simCanvas');
  const graphC = document.getElementById('graphCanvas');
  const ctx = simC.getContext('2d');
  const gctx = graphC.getContext('2d');

  const st = {
    playing: true,
    stage: 1,
    t: 0,
    x0: 0.8,
    h: 1.1,
    nRect: 14,
    taylorOrder: 5,
    showTri: true,
    oscillate: true,
    dragging: false,
  };

  const f = (x) => Math.sin(x) + 0.35 * Math.cos(1.5 * x) + 0.35;
  const df = (x) => Math.cos(x) - 0.525 * Math.sin(1.5 * x);

  function taylorSin(x, maxOrder) {
    let sum = 0;
    let term = x;
    let sign = 1;
    let fact = 1;
    for (let k = 1; k <= maxOrder; k += 2) {
      if (k === 1) {
        sum += x;
      } else {
        fact *= (k - 1) * k;
        term *= x * x;
        sign *= -1;
        sum += sign * (term / fact);
      }
    }
    return sum;
  }

  function resize(c) {
    const r = c.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, r.width || 300);
    const h = Math.max(160, r.height || 180);
    c.width = Math.floor(w * dpr);
    c.height = Math.floor(h * dpr);
    return { w, h, dpr };
  }
  let sDim = resize(simC);
  let gDim = resize(graphC);
  const onResize = () => { sDim = resize(simC); gDim = resize(graphC); };
  window.addEventListener('resize', onResize);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(onResize);
    if (simC.parentElement) ro.observe(simC.parentElement);
    if (graphC.parentElement) ro.observe(graphC.parentElement);
  }

  function setStage(n) {
    st.stage = n;
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    const explain = document.getElementById('stageExplain');
    const badge = document.getElementById('statusBadge');
    if (n === 1) {
      explain.textContent = 'Stage 1: Watch the yellow secant Δx shrink continuously until it snaps onto the emerald tangent f\'(x₀)!';
      badge.textContent = '● SECANT → TANGENT LIMIT';
      badge.style.color = '#34d399';
    } else if (n === 2) {
      explain.textContent = 'Stage 2: As Riemann rectangles n increase, the staircase error vanishes into exact integral area ∫f(x)dx!';
      badge.textContent = '● RIEMANN INTEGRAL SUM';
      badge.style.color = '#fbbf24';
    } else {
      explain.textContent = 'Stage 3 (JEE Trap): Taylor polynomial matches derivatives at x = 0; watch higher odd powers hug sin(x) across ±π!';
      badge.textContent = '● TAYLOR SERIES CONVERGENCE';
      badge.style.color = '#a78bfa';
    }
  }

  function updateXFromPointer(clientX) {
    const rect = simC.getBoundingClientRect();
    const u = (clientX - rect.left) / Math.max(1, rect.width);
    const xVal = Math.max(-2.6, Math.min(2.6, (u - 0.5) * 7.2));
    st.x0 = Number(xVal.toFixed(2));
    document.getElementById('slX0').value = st.x0;
    document.getElementById('lblX0').textContent = st.x0.toFixed(2);
  }
  simC.addEventListener('pointerdown', (e) => { st.dragging = true; updateXFromPointer(e.clientX); });
  window.addEventListener('pointermove', (e) => { if (st.dragging) updateXFromPointer(e.clientX); });
  window.addEventListener('pointerup', () => { st.dragging = false; });

  function drawMain() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const xMin = -3.8, xMax = 3.8;
    const yMin = -1.6, yMax = 2.2;
    const toX = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const toY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

    // Desmos Coordinate Grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = -3; gx <= 3; gx++) {
      ctx.beginPath(); ctx.moveTo(toX(gx), 0); ctx.lineTo(toX(gx), h); ctx.stroke();
    }
    for (let gy = -1; gy <= 2; gy += 0.5) {
      ctx.beginPath(); ctx.moveTo(0, toY(gy)); ctx.lineTo(w, toY(gy)); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, toY(0)); ctx.lineTo(w, toY(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(toX(0), 0); ctx.lineTo(toX(0), h); ctx.stroke();

    const activeX0 = st.oscillate && st.playing && !st.dragging ? st.x0 + 0.45 * Math.sin(st.t * 0.9) : st.x0;
    const activeH = st.stage === 1 && st.playing ? Math.max(0.05, st.h * (0.52 + 0.48 * Math.cos(st.t * 1.1))) : st.h;

    if (st.stage === 2) {
      // Riemann Rectangles from a = -2.2 to b = activeX0
      const a = -2.2;
      const b = Math.max(a + 0.3, activeX0 + 1.1);
      const dx = (b - a) / st.nRect;
      for (let i = 0; i < st.nRect; i++) {
        const xm = a + (i + 0.5) * dx;
        const ym = f(xm);
        const rx = toX(a + i * dx);
        const rw = Math.max(1.5, toX(a + (i + 1) * dx) - rx - 1);
        const yZero = toY(0);
        const yVal = toY(ym);
        ctx.fillStyle = ym >= 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(244, 63, 94, 0.28)';
        ctx.strokeStyle = ym >= 0 ? 'rgba(56, 189, 248, 0.75)' : 'rgba(244, 63, 94, 0.75)';
        ctx.lineWidth = 1;
        ctx.fillRect(rx, Math.min(yZero, yVal), rw, Math.abs(yZero - yVal));
        ctx.strokeRect(rx, Math.min(yZero, yVal), rw, Math.abs(yZero - yVal));
      }
    }

    // Main Function Curve
    const fn = st.stage === 3 ? Math.sin : f;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 220; i++) {
      const x = xMin + (i / 220) * (xMax - xMin);
      const y = fn(x);
      if (i === 0) ctx.moveTo(toX(x), toY(y)); else ctx.lineTo(toX(x), toY(y));
    }
    ctx.stroke();

    if (st.stage === 3) {
      // Taylor Polynomial Approximation Curve
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 220; i++) {
        const x = xMin + (i / 220) * (xMax - xMin);
        const y = taylorSin(x, st.taylorOrder);
        if (Math.abs(y) > 4) { started = false; continue; }
        if (!started) { ctx.moveTo(toX(x), toY(y)); started = true; }
        else ctx.lineTo(toX(x), toY(y));
      }
      ctx.stroke();
      ctx.fillStyle = '#ddd6fe';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillText('P_' + st.taylorOrder + '(x) vs sin(x)', 16, 26);
    }

    if (st.stage === 1) {
      const y0 = f(activeX0);
      const x1 = activeX0 + activeH;
      const y1 = f(x1);
      const mTan = df(activeX0);
      const mSec = (y1 - y0) / Math.max(0.001, activeH);

      // Tangent line
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toX(activeX0 - 1.6), toY(y0 - 1.6 * mTan));
      ctx.lineTo(toX(activeX0 + 1.6), toY(y0 + 1.6 * mTan));
      ctx.stroke();

      // Secant line
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(activeX0 - 0.8), toY(y0 - 0.8 * mSec));
      ctx.lineTo(toX(x1 + 0.8), toY(y1 + 0.8 * mSec));
      ctx.stroke();
      ctx.setLineDash([]);

      if (st.showTri) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(toX(activeX0), toY(y0));
        ctx.lineTo(toX(x1), toY(y0));
        ctx.lineTo(toX(x1), toY(y1));
        ctx.stroke();
      }

      [
        [toX(activeX0), toY(y0), '#34d399'],
        [toX(x1), toY(y1), '#fbbf24'],
      ].forEach(([px, py, col]) => {
        ctx.save();
        ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const xMin = -3.8, xMax = 3.8;
    const padL = 36, padR = 14, padT = 16, padB = 18;
    const gw = w - padL - padR;
    const gh = h - padT - padB;
    const midY = padT + gh * 0.52;

    gctx.strokeStyle = 'rgba(148,163,184,0.22)';
    gctx.beginPath(); gctx.moveTo(padL, midY); gctx.lineTo(w - padR, midY); gctx.stroke();

    // f'(x)
    gctx.strokeStyle = '#34d399';
    gctx.lineWidth = 2.2;
    gctx.beginPath();
    let areaAcc = 0;
    const areaPts = [];
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      const x = xMin + u * (xMax - xMin);
      const px = padL + u * gw;
      const py = midY - df(x) * (gh * 0.34);
      if (i === 0) gctx.moveTo(px, py); else gctx.lineTo(px, py);
      areaAcc += f(x) * ((xMax - xMin) / 160);
      areaPts.push({ px, val: areaAcc });
    }
    gctx.stroke();

    // Accumulated Integral F(x)
    gctx.strokeStyle = '#fbbf24';
    gctx.lineWidth = 2.2;
    gctx.beginPath();
    areaPts.forEach((p, idx) => {
      const py = midY - (p.val - 1.2) * (gh * 0.18);
      if (idx === 0) gctx.moveTo(p.px, py); else gctx.lineTo(p.px, py);
    });
    gctx.stroke();

    const activeX0 = st.oscillate && st.playing && !st.dragging ? st.x0 + 0.45 * Math.sin(st.t * 0.9) : st.x0;
    const mx = padL + ((activeX0 - xMin) / (xMax - xMin)) * gw;
    gctx.strokeStyle = 'rgba(248,250,252,0.35)';
    gctx.setLineDash([3, 3]);
    gctx.beginPath(); gctx.moveTo(mx, padT); gctx.lineTo(mx, h - padB); gctx.stroke();
    gctx.setLineDash([]);

    gctx.fillStyle = '#34d399';
    gctx.beginPath(); gctx.arc(mx, midY - df(activeX0) * (gh * 0.34), 5, 0, Math.PI * 2); gctx.fill();

    gctx.restore();
  }

  function updateKpis() {
    const activeX0 = st.oscillate && st.playing && !st.dragging ? st.x0 + 0.45 * Math.sin(st.t * 0.9) : st.x0;
    document.getElementById('kpiX0').textContent = activeX0.toFixed(2) + ' / ' + f(activeX0).toFixed(2);
    document.getElementById('kpiSlope').textContent = (df(activeX0) >= 0 ? '+' : '') + df(activeX0).toFixed(2);

    const a = -2.2, b = Math.max(a + 0.3, activeX0 + 1.1);
    const dx = (b - a) / st.nRect;
    let sum = 0;
    for (let i = 0; i < st.nRect; i++) sum += f(a + (i + 0.5) * dx) * dx;
    document.getElementById('kpiArea').textContent = sum.toFixed(2);
    document.getElementById('kpiTerms').textContent = 'Order ' + st.taylorOrder;
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (st.playing) st.t += dt;
    drawMain();
    drawGraph();
    updateKpis();
    requestAnimationFrame(loop);
  }

  document.getElementById('slX0').oninput = (e) => { st.x0 = parseFloat(e.target.value); document.getElementById('lblX0').textContent = st.x0.toFixed(2); };
  document.getElementById('slH').oninput = (e) => { st.h = parseFloat(e.target.value); document.getElementById('lblH').textContent = st.h.toFixed(2); };
  document.getElementById('slN').oninput = (e) => { st.nRect = parseInt(e.target.value, 10); document.getElementById('lblN').textContent = st.nRect; };
  document.getElementById('slOrder').oninput = (e) => { st.taylorOrder = parseInt(e.target.value, 10); document.getElementById('lblOrder').textContent = st.taylorOrder; };
  document.getElementById('chkSlopeTri').onchange = (e) => { st.showTri = e.target.checked; };
  document.getElementById('chkOsc').onchange = (e) => { st.oscillate = e.target.checked; };
  document.getElementById('st1').onclick = () => setStage(1);
  document.getElementById('st2').onclick = () => setStage(2);
  document.getElementById('st3').onclick = () => setStage(3);
  document.getElementById('btnPlay').onclick = (e) => { st.playing = !st.playing; e.target.textContent = st.playing ? 'Pause' : 'Play'; };
  document.getElementById('btnReset').onclick = () => { st.t = 0; setStage(1); };
  document.getElementById('btnNotes').onclick = () => { document.getElementById('notesDrawer').classList.toggle('open'); };

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
