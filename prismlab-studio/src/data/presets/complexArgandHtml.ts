export const COMPLEX_ARGAND_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Complex Numbers, Euler Rotation &amp; Roots of Unity Lab — IIT JEE Advanced</title>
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
      radial-gradient(circle at 82% 22%, rgba(167, 139, 250, 0.12), transparent 44%),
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
  button.primary { background: linear-gradient(135deg, #0284c7, #4f46e5); border-color: rgba(56,189,248,0.55); }
  button.active-tab { background: rgba(56,189,248,0.18); border-color: rgba(56,189,248,0.65); color: #e0f2fe; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #38bdf8; }
  .stage-wrap { height: 375px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); cursor: crosshair; }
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
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(56,189,248,0.09); border: 1px solid rgba(56,189,248,0.25); font-size: 0.81rem; color: #e0f2fe; }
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
      <h1>Complex Numbers, Euler Rotation &amp; Roots of Unity Lab</h1>
      <div class="meta">Mathematics · Complex Argand Geometry (3Blue1Brown + GeoGebra Style) · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Euler Formula, Rotation Theorem &amp; Complex Loci</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Euler Polar Multiplication</div>
        <div class="formula-eq">z₁ · z₂ = (r₁ r₂) e^{i(θ₁ + θ₂)}</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Multiplying by z₂ scales radius by |z₂| and rotates counter-clockwise by arg(z₂)!</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">n-th Roots of Unity</div>
        <div class="formula-eq">z_k = e^{i 2πk/n},  ∑ z_k = 0  (n ≥ 2)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Forms a regular n-sided polygon inscribed in the unit circle |z| = 1.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Apollonius Circle Locus</div>
        <div class="formula-eq">|z − z₁| = k |z − z₂|</div>
        <div style="font-size:0.76rem;color:#94a3b8;">k = 1 gives perpendicular bisector line; k ≠ 1 gives a circle separating z₁ and z₂!</div>
      </div>
    </div>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Interactive Argand Plane (Drag z₁ on canvas!)</span>
          <span class="status-readout" id="statusBadge">● EULER ROTATION ACTIVE</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">|z₁| &amp; arg(z₁)</div><div class="kpi-val" id="kpiZ1">1.40 ∠ 35°</div></div>
          <div class="kpi"><div class="kpi-label">Product |z₁·z₂|</div><div class="kpi-val" id="kpiProd">1.96 ∠ 80°</div></div>
          <div class="kpi"><div class="kpi-label">Polygon Sides (n)</div><div class="kpi-val" id="kpiN">5-gon</div></div>
          <div class="kpi"><div class="kpi-label">Apollonius Ratio k</div><div class="kpi-val" id="kpiK">1.00 (Line)</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Phase Portrait: Re(z(t)) [Cyan], Im(z(t)) [Amber], &amp; |z^n| Envelope [Violet]</span>
          <span class="status-readout" id="phaseBadge">ωt = 0.00 rad</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages (Visual Proofs)</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Euler Rotation z₁·z₂ (Scale + Rotate)</button>
          <button id="st2">2. n-th Roots of Unity Polygon (zⁿ = 1)</button>
          <button id="st3">3. JEE Locus: |z − z₁| = k|z − z₂| (Line vs Circle)</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Stage 1: Watch z₁·z₂ rotate by θ₂ and stretch by r₂! Multiplying by i simply rotates any vector by 90°.
      </div>
      <div class="slider-row">
        <label>Modulus r₁ = |z₁| <span class="val" id="lblR1">1.40</span></label>
        <input id="slR1" type="range" min="0.4" max="2.4" step="0.05" value="1.40" />
      </div>
      <div class="slider-row">
        <label>Angle θ₁ = arg(z₁) <span class="val" id="lblT1">35°</span></label>
        <input id="slT1" type="range" min="-180" max="180" step="2" value="35" />
      </div>
      <div class="slider-row">
        <label>Rotation Angle θ₂ <span class="val" id="lblT2">55°</span></label>
        <input id="slT2" type="range" min="-180" max="180" step="2" value="55" />
      </div>
      <div class="slider-row">
        <label>Roots Count (n) <span class="val" id="lblN">5</span></label>
        <input id="slN" type="range" min="2" max="12" step="1" value="5" />
      </div>
      <div class="slider-row">
        <label>Locus Ratio k <span class="val" id="lblK">1.00</span></label>
        <input id="slK" type="range" min="0.35" max="2.20" step="0.05" value="1.00" />
      </div>
      <div class="toggles">
        <label><input type="checkbox" id="chkSpiral" checked /> Rotation Arcs &amp; Spiral</label>
        <label><input type="checkbox" id="chkGrid" checked /> Polar Grid</label>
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
    r1: 1.4,
    t1Deg: 35,
    r2: 1.35,
    t2Deg: 55,
    n: 5,
    k: 1.0,
    showSpiral: true,
    showPolar: true,
    dragging: false,
    trail: [],
    hist: []
  };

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

  function arrow(c, x1, y1, x2, y2, color, lbl) {
    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - 9 * Math.cos(a - 0.36), y2 - 9 * Math.sin(a - 0.36));
    c.lineTo(x2 - 9 * Math.cos(a + 0.36), y2 - 9 * Math.sin(a + 0.36));
    c.closePath(); c.fill();
    if (lbl) {
      c.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
      c.fillText(lbl, x2 + 8, y2 - 6);
    }
    c.restore();
  }

  function dot(c, x, y, r, color) {
    c.save();
    c.fillStyle = color;
    c.shadowColor = color;
    c.shadowBlur = 12;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function setStage(n) {
    st.stage = n;
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    const explain = document.getElementById('stageExplain');
    const badge = document.getElementById('statusBadge');
    if (n === 1) {
      explain.textContent = 'Stage 1: Multiplying z₁ by z₂ adds angles (θ₁ + θ₂) and multiplies radii (r₁·r₂) — the geometric heart of Euler formula!';
      badge.textContent = '● EULER ROTATION & SCALING';
      badge.style.color = '#38bdf8';
    } else if (n === 2) {
      explain.textContent = 'Stage 2: The n roots of zⁿ = 1 always sit equally spaced on |z| = 1, forming a regular n-gon whose vector sum is zero!';
      badge.textContent = '● n-TH ROOTS OF UNITY';
      badge.style.color = '#fbbf24';
    } else {
      explain.textContent = 'Stage 3 (JEE Trap): At k = 1, |z−z₁| = |z−z₂| is a straight perpendicular bisector; as soon as k ≠ 1 it snaps into an Apollonius Circle!';
      badge.textContent = '● APOLLONIUS LOCUS SWITCH';
      badge.style.color = '#f472b6';
    }
  }

  // Interactive Canvas Pointer Dragging for z1
  function updateFromPointer(clientX, clientY) {
    const rect = simC.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.52;
    const unit = Math.min(rect.width, rect.height) * 0.16;
    const vx = (px - cx) / unit;
    const vy = (cy - py) / unit;
    const r = Math.min(2.4, Math.max(0.4, Math.hypot(vx, vy)));
    const deg = Math.round((Math.atan2(vy, vx) * 180) / Math.PI);
    st.r1 = Number(r.toFixed(2));
    st.t1Deg = deg;
    document.getElementById('slR1').value = st.r1;
    document.getElementById('lblR1').textContent = st.r1.toFixed(2);
    document.getElementById('slT1').value = st.t1Deg;
    document.getElementById('lblT1').textContent = st.t1Deg + '°';
  }
  simC.addEventListener('pointerdown', (e) => { st.dragging = true; updateFromPointer(e.clientX, e.clientY); });
  window.addEventListener('pointermove', (e) => { if (st.dragging) updateFromPointer(e.clientX, e.clientY); });
  window.addEventListener('pointerup', () => { st.dragging = false; });

  function drawMain() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const unit = Math.min(w, h) * 0.175;
    const toX = (x) => cx + x * unit;
    const toY = (y) => cy - y * unit;

    // 3Blue1Brown Subtle Cartesian Grid
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = -5; gx <= 5; gx++) {
      const px = toX(gx);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    }
    for (let gy = -4; gy <= 4; gy++) {
      const py = toY(gy);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }
    if (st.showPolar) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      [1, 2, 3].forEach((rr) => {
        ctx.beginPath(); ctx.arc(cx, cy, rr * unit, 0, Math.PI * 2); ctx.stroke();
      });
    }

    // Real & Imaginary Axes
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(14, cy); ctx.lineTo(w - 14, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 12); ctx.lineTo(cx, h - 12); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('Re(z)', w - 48, cy - 8);
    ctx.fillText('Im(z)', cx + 8, 22);

    const animAngle = st.playing && !st.dragging ? st.t * 0.45 : 0;
    const th1 = (st.t1Deg * Math.PI) / 180 + (st.stage === 1 ? Math.sin(animAngle * 0.6) * 0.25 : 0);
    const th2 = (st.t2Deg * Math.PI) / 180;
    const z1x = st.r1 * Math.cos(th1);
    const z1y = st.r1 * Math.sin(th1);

    if (st.stage === 1) {
      const z2x = st.r2 * Math.cos(th2);
      const z2y = st.r2 * Math.sin(th2);
      const px = st.r1 * st.r2 * Math.cos(th1 + th2);
      const py = st.r1 * st.r2 * Math.sin(th1 + th2);

      // Rotation spiral arc
      if (st.showSpiral) {
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const rr = st.r1 * (1 + (st.r2 - 1) * u);
          const aa = th1 + th2 * u;
          const sx = toX(rr * Math.cos(aa));
          const sy = toY(rr * Math.sin(aa));
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Parallelogram addition z1 + z2 dashed hint
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(z1x), toY(z1y));
      ctx.lineTo(toX(z1x + z2x), toY(z1y + z2y));
      ctx.lineTo(toX(z2x), toY(z2y));
      ctx.stroke();
      ctx.setLineDash([]);

      arrow(ctx, cx, cy, toX(z1x), toY(z1y), '#38bdf8', 'z₁');
      arrow(ctx, cx, cy, toX(z2x), toY(z2y), '#34d399', 'z₂');
      arrow(ctx, cx, cy, toX(px), toY(py), '#fbbf24', 'z₁·z₂');
      dot(ctx, toX(z1x), toY(z1y), 6, '#38bdf8');
      dot(ctx, toX(px), toY(py), 7, '#fbbf24');
    } else if (st.stage === 2) {
      // Unit Circle + n-th Roots of Unity Polygon
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, unit * 1.45, 0, Math.PI * 2); ctx.stroke();

      const rot = animAngle * 0.4;
      const pts = [];
      for (let k = 0; k < st.n; k++) {
        const ang = (2 * Math.PI * k) / st.n + rot;
        pts.push({ x: toX(1.45 * Math.cos(ang)), y: toY(1.45 * Math.sin(ang)), k });
      }
      ctx.fillStyle = 'rgba(251, 191, 36, 0.09)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach((p, idx) => { if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      pts.forEach((p) => {
        arrow(ctx, cx, cy, p.x, p.y, 'rgba(56,189,248,0.65)', '');
        dot(ctx, p.x, p.y, 6, '#fbbf24');
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillText(p.k === 0 ? '1' : 'ω^' + p.k, p.x + 8, p.y - 6);
      });
    } else {
      // Apollonius Circle vs Perpendicular Bisector
      const A = { x: -1.2, y: 0 };
      const B = { x: 1.2, y: 0 };
      dot(ctx, toX(A.x), toY(A.y), 6, '#38bdf8');
      dot(ctx, toX(B.x), toY(B.y), 6, '#34d399');
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('z₁', toX(A.x) - 18, toY(A.y) + 16);
      ctx.fillText('z₂', toX(B.x) + 10, toY(B.y) + 16);

      const k = st.k;
      const traceT = st.t * 1.1;
      let zx = 0, zy = 0;

      if (Math.abs(k - 1) < 0.03) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(cx, 18); ctx.lineTo(cx, h - 18); ctx.stroke();
        zx = 0; zy = 1.3 * Math.sin(traceT);
      } else {
        const k2 = k * k;
        const centerX = (B.x * k2 - A.x) / (k2 - 1);
        const rad = Math.abs((k * (B.x - A.x)) / (k2 - 1));
        ctx.strokeStyle = '#f472b6';
        ctx.fillStyle = 'rgba(244, 114, 182, 0.08)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(toX(centerX), cy, rad * unit, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        zx = centerX + rad * Math.cos(traceT);
        zy = rad * Math.sin(traceT);
      }

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.moveTo(toX(A.x), toY(A.y)); ctx.lineTo(toX(zx), toY(zy)); ctx.stroke();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.beginPath(); ctx.moveTo(toX(B.x), toY(B.y)); ctx.lineTo(toX(zx), toY(zy)); ctx.stroke();
      dot(ctx, toX(zx), toY(zy), 7, '#fbbf24');
    }

    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const padL = 42, padR = 16, padT = 18, padB = 22;
    const gw = w - padL - padR;
    const gh = h - padT - padB;
    const midY = padT + gh * 0.5;

    gctx.strokeStyle = 'rgba(148,163,184,0.16)';
    gctx.beginPath(); gctx.moveTo(padL, midY); gctx.lineTo(w - padR, midY); gctx.stroke();

    const th1 = (st.t1Deg * Math.PI) / 180;
    const th2 = (st.t2Deg * Math.PI) / 180;
    const omega = 1.5;

    const plotFn = (fn, color) => {
      gctx.strokeStyle = color;
      gctx.lineWidth = 2;
      gctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const u = i / 140;
        const x = padL + u * gw;
        const val = fn(u * 2 * Math.PI);
        const y = midY - val * (gh * 0.36);
        if (i === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      }
      gctx.stroke();
    };

    plotFn((phi) => Math.cos(phi + th1), '#38bdf8');
    plotFn((phi) => Math.sin(phi + th1 + th2), '#fbbf24');
    plotFn((phi) => 0.65 * Math.cos(st.n * phi * 0.5), 'rgba(167,139,250,0.85)');

    const curU = ((st.t * omega) % (2 * Math.PI)) / (2 * Math.PI);
    const mx = padL + curU * gw;
    gctx.strokeStyle = 'rgba(248,250,252,0.3)';
    gctx.setLineDash([3, 3]);
    gctx.beginPath(); gctx.moveTo(mx, padT); gctx.lineTo(mx, h - padB); gctx.stroke();
    gctx.setLineDash([]);

    dot(gctx, mx, midY - Math.cos(curU * 2 * Math.PI + th1) * (gh * 0.36), 4.5, '#38bdf8');
    dot(gctx, mx, midY - Math.sin(curU * 2 * Math.PI + th1 + th2) * (gh * 0.36), 4.5, '#fbbf24');

    gctx.restore();
  }

  function updateKpis() {
    document.getElementById('kpiZ1').textContent = st.r1.toFixed(2) + ' ∠ ' + st.t1Deg + '°';
    document.getElementById('kpiProd').textContent = (st.r1 * st.r2).toFixed(2) + ' ∠ ' + (st.t1Deg + st.t2Deg) + '°';
    document.getElementById('kpiN').textContent = st.n + '-gon';
    document.getElementById('kpiK').textContent = st.k.toFixed(2) + (Math.abs(st.k - 1) < 0.03 ? ' (Line)' : ' (Circle)');
    document.getElementById('phaseBadge').textContent = 'ωt = ' + (st.t % (2 * Math.PI)).toFixed(2) + ' rad';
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

  document.getElementById('slR1').oninput = (e) => { st.r1 = parseFloat(e.target.value); document.getElementById('lblR1').textContent = st.r1.toFixed(2); };
  document.getElementById('slT1').oninput = (e) => { st.t1Deg = parseInt(e.target.value, 10); document.getElementById('lblT1').textContent = st.t1Deg + '°'; };
  document.getElementById('slT2').oninput = (e) => { st.t2Deg = parseInt(e.target.value, 10); document.getElementById('lblT2').textContent = st.t2Deg + '°'; };
  document.getElementById('slN').oninput = (e) => { st.n = parseInt(e.target.value, 10); document.getElementById('lblN').textContent = st.n; };
  document.getElementById('slK').oninput = (e) => { st.k = parseFloat(e.target.value); document.getElementById('lblK').textContent = st.k.toFixed(2); };
  document.getElementById('chkSpiral').onchange = (e) => { st.showSpiral = e.target.checked; };
  document.getElementById('chkGrid').onchange = (e) => { st.showPolar = e.target.checked; };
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
