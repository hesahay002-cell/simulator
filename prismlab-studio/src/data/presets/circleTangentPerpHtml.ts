export const CIRCLE_TANGENT_PERP_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Theorem: Tangent to a Circle is Perpendicular to Radius (OP ⊥ XY)</title>
<style>
  :root {
    --bg: #050914;
    --glass: rgba(15, 23, 42, 0.74);
    --border: rgba(148, 163, 184, 0.18);
    --text: #e2e8f0;
    --muted: #94a3b8;
    --cyan: #38bdf8;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.14), transparent 44%),
      radial-gradient(circle at 80% 80%, rgba(52, 211, 153, 0.11), transparent 45%),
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
  .stage-col { display: flex; flex-direction: column; gap: 12px; }
  .canvas-card { padding: 12px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #34d399; }
  .stage-wrap { height: 470px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); cursor: grab; touch-action: none; }
  canvas { display: block; width: 100%; height: 100%; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 640px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .kpi { padding: 10px 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.12); }
  .kpi-label { font-size: 0.72rem; color: var(--muted); }
  .kpi-val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.94rem; font-weight: 600; color: #f8fafc; margin-top: 2px; }
  .controls-col { padding: 16px; display: flex; flex-direction: column; gap: 13px; }
  .section-title { font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
  .stage-btns { display: grid; gap: 6px; }
  .stage-btns button { text-align: left; font-size: 0.79rem; white-space: normal; padding: 8px 11px; }
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(52,211,153,0.09); border: 1px solid rgba(52,211,153,0.28); font-size: 0.81rem; color: #d1fae5; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: var(--cyan); font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #38bdf8; cursor: pointer; }
  .toggles { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.79rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 12px; }
  .drawer.open { display: flex; }
  .formula-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .formula-box { padding: 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.14); }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; font-size: 1rem; color: #34d399; margin: 4px 0; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Circle Theorem Proof: Radius is Perpendicular to Tangent (OP ⊥ XY)</h1>
      <div class="meta">Mathematics · Euclidean &amp; Coordinate Circle Geometry (Step-by-Step Proof) · Class 10 / JEE</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Proof &amp; Key Steps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Shortest-Distance Proof of OP ⊥ XY</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">1. External Point Q on Tangent</div>
        <div class="formula-eq">Q lies outside circle ⇒ OQ = OR + RQ &gt; OR</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Every point Q ≠ P on tangent XY lies strictly outside the circle.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">2. Equal Radii Comparison</div>
        <div class="formula-eq">OR = OP = r ⇒ OQ &gt; OP ∀ Q ≠ P</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Therefore OP is the shortest possible segment from center O to line XY.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">3. Shortest Distance Theorem</div>
        <div class="formula-eq">∠OPQ = 90°  (OP ⊥ XY)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">The shortest segment from a point to a line is always perpendicular to the line!</div>
      </div>
    </div>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Interactive Proof Board (Drag point P or Q!)</span>
          <span class="status-readout" id="statusBadge">● STEP 1: CIRCLE &amp; TANGENT</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Radius OP = OR</div><div class="kpi-val" id="kOP">5.00 u</div></div>
          <div class="kpi"><div class="kpi-label">Test Segment OQ</div><div class="kpi-val" id="kOQ">6.40 u</div></div>
          <div class="kpi"><div class="kpi-label">Excess RQ (OQ−OP)</div><div class="kpi-val" id="kRQ">+1.40 u</div></div>
          <div class="kpi"><div class="kpi-label">Angle ∠OPQ</div><div class="kpi-val" id="kAng">90.0°</div></div>
        </div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Step-by-Step Theorem Proof</div>
        <div class="stage-btns" id="stageBtns">
          <button id="st1" class="active-tab">1. Draw Circle (O, r) &amp; Tangent XY at P</button>
          <button id="st2">2. Test Point Q on XY &amp; Compare OQ &gt; OP</button>
          <button id="st3">3. Prove ∠OPQ = 90° &amp; Rotate Around Circle</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Step 1: Center O aur radius r ka ek circle draw karte hain, jahan tangent line XY circle ko sirf ek point P par touch karti hai.
      </div>
      <div class="slider-row">
        <label><span>Tangent Point Angle θ</span><span class="val" id="vTheta">270°</span></label>
        <input id="slTheta" type="range" min="0" max="360" step="2" value="270" />
      </div>
      <div class="slider-row">
        <label><span>Test Point Q Offset along XY</span><span class="val" id="vQ">1.05 r</span></label>
        <input id="slQ" type="range" min="-1.5" max="1.5" step="0.05" value="1.05" />
      </div>
      <div class="slider-row">
        <label><span>Circle Radius r</span><span class="val" id="vR">5.0 u</span></label>
        <input id="slR" type="range" min="3.0" max="6.5" step="0.2" value="5.0" />
      </div>
      <div class="toggles">
        <label><input id="chkBar" type="checkbox" checked /> Show OQ vs OP Comparison Bar</label>
        <label><input id="chkSweep" type="checkbox" checked /> Auto-Slide Q &amp; Rotate P</label>
      </div>
    </div>
  </div>
</div>

<script>
(() => {
  const simC = document.getElementById('simCanvas');
  const ctx = simC.getContext('2d');
  let playing = true;
  let stage = 1;
  let t = 0;
  let reelProgress = null;

  const state = {
    thetaDeg: 270,
    qOff: 1.05,
    radius: 5.0,
    showBar: true,
    autoSweep: true,
  };

  window.addEventListener('prismlab:progress', (e) => {
    if (e && e.detail && typeof e.detail.progress === 'number') {
      reelProgress = e.detail.progress;
    }
  });

  function resize() {
    const r = simC.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    simC.width = Math.max(300, Math.floor(r.width * dpr));
    simC.height = Math.max(220, Math.floor(r.height * dpr));
    return { w: r.width || 300, h: r.height || 220, dpr };
  }
  let dim = resize();
  window.addEventListener('resize', () => { dim = resize(); });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { dim = resize(); }).observe(simC.parentElement);
  }

  function setStage(s) {
    stage = s;
    document.querySelectorAll('#stageBtns button').forEach((b, i) => b.classList.toggle('active-tab', i + 1 === s));
    const notes = {
      1: 'Step 1: Center O se circle draw hota hai aur tangent line XY sirf point P par touch karti hai.',
      2: 'Step 2: Tangent par koi bhi doosra point Q lete hain — OQ circle ko R par cut karta hai, isliye OQ = OR + RQ > OP!',
      3: 'Step 3: Kyunki OP center O se line XY tak sabse chhoti (shortest) distance hai, isliye OP ⊥ XY (90°) hamesha true hai!',
    };
    document.getElementById('stageExplain').textContent = notes[s] || notes[1];
  }
  document.getElementById('st1').onclick = () => { setStage(1); t = 0; };
  document.getElementById('st2').onclick = () => { setStage(2); t = 3.2; };
  document.getElementById('st3').onclick = () => { setStage(3); t = 6.5; };

  document.getElementById('slTheta').oninput = (e) => {
    state.thetaDeg = Number(e.target.value);
    document.getElementById('vTheta').textContent = state.thetaDeg + '°';
  };
  document.getElementById('slQ').oninput = (e) => {
    state.qOff = Number(e.target.value);
    document.getElementById('vQ').textContent = state.qOff.toFixed(2) + ' r';
  };
  document.getElementById('slR').oninput = (e) => {
    state.radius = Number(e.target.value);
    document.getElementById('vR').textContent = state.radius.toFixed(1) + ' u';
  };
  document.getElementById('chkBar').onchange = (e) => { state.showBar = e.target.checked; };
  document.getElementById('chkSweep').onchange = (e) => { state.autoSweep = e.target.checked; };

  document.getElementById('btnPlay').onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? 'Pause' : 'Play';
  };
  document.getElementById('btnReset').onclick = () => {
    t = 0;
    reelProgress = null;
    state.thetaDeg = 270;
    state.qOff = 1.05;
    state.radius = 5.0;
    document.getElementById('slTheta').value = '270';
    document.getElementById('vTheta').textContent = '270°';
    document.getElementById('slQ').value = '1.05';
    document.getElementById('vQ').textContent = '1.05 r';
    document.getElementById('slR').value = '5.0';
    document.getElementById('vR').textContent = '5.0 u';
    setStage(1);
  };
  document.getElementById('btnNotes').onclick = () => {
    document.getElementById('notesDrawer').classList.toggle('open');
  };

  simC.addEventListener('pointermove', (e) => {
    if (e.buttons !== 1) return;
    const r = simC.getBoundingClientRect();
    const cx = r.width * 0.5, cy = r.height * 0.44;
    const ang = Math.atan2(-(e.clientY - r.top - cy), e.clientX - r.left - cx);
    let deg = Math.round((ang * 180) / Math.PI);
    if (deg < 0) deg += 360;
    state.thetaDeg = deg;
    document.getElementById('slTheta').value = String(deg);
    document.getElementById('vTheta').textContent = deg + '°';
  });

  function getDrawProgress() {
    if (reelProgress !== null) return Math.max(0, Math.min(1, reelProgress));
    if (stage === 1) return Math.min(0.30, 0.08 + (t % 4) * 0.08);
    if (stage === 2) return 0.34 + Math.min(0.28, (t % 4) * 0.08);
    if (stage === 3) return 0.64 + ((t * 0.09) % 0.36);
    return (t % 12) / 12;
  }

  function drawLineSeg(x1, y1, x2, y2, frac, color, lw, dashed) {
    const f = Math.max(0, Math.min(1, frac));
    if (f <= 0.005) return;
    const ex = x1 + (x2 - x1) * f;
    const ey = y1 + (y2 - y1) * f;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    if (dashed) ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.restore();
  }

  function drawPoint(x, y, color, label, dx, dy) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 1, x, y, 14);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#030712';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, x + (dx ?? 8), y + (dy ?? -8));
    ctx.restore();
  }

  function render() {
    const w = dim.w, h = dim.h;
    ctx.save();
    ctx.scale(dim.dpr, dim.dpr);
    ctx.clearRect(0, 0, w, h);

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.44, 15, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#0b1429');
    bg.addColorStop(1, '#030712');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const prog = getDrawProgress();
    const cx = w * 0.5;
    const cy = h * 0.43;
    const pxR = Math.min(w, h) * 0.27 * (state.radius / 5.0);

    // Phase 3 smooth rotation of P around circle
    const rotPhase = Math.max(0, (prog - 0.66) / 0.34);
    const thetaRad = ((state.thetaDeg * Math.PI) / 180) + (state.autoSweep && rotPhase > 0 ? rotPhase * Math.PI * 1.15 : 0);

    // In screen space (y down), angle thetaRad from center
    const ux = Math.cos(thetaRad);
    const uy = -Math.sin(thetaRad);
    // Unit tangent vector perpendicular to (ux, uy)
    const tx = -uy;
    const ty = ux;

    const px = cx + ux * pxR;
    const py = cy + uy * pxR;

    // Q sweeps back and forth on tangent in Phase 2 so user sees OQ > OP everywhere
    const qSweep = state.autoSweep && prog > 0.36 && prog < 0.72
      ? Math.sin((prog - 0.36) * Math.PI * 3.8) * 1.18
      : state.qOff;
    const qDist = Math.abs(qSweep) < 0.25 ? (qSweep >= 0 ? 0.85 : -0.85) : qSweep;
    const qx = px + tx * (qDist * pxR);
    const qy = py + ty * (qDist * pxR);

    // Intersection R of segment OQ with circle
    const oqLenPx = Math.hypot(qx - cx, qy - cy);
    const rx = cx + ((qx - cx) / Math.max(1, oqLenPx)) * pxR;
    const ry = cy + ((qy - cy) / Math.max(1, oqLenPx)) * pxR;

    // Step 1a: Progressive Circle Arc (0 -> 0.16)
    const circleFrac = Math.min(1, prog / 0.16);
    if (circleFrac > 0.01) {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      if (circleFrac > 0.95) {
        ctx.beginPath(); ctx.arc(cx, cy, pxR, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cx, cy, pxR, -thetaRad, -thetaRad + Math.PI * 2 * circleFrac);
      ctx.stroke();
      ctx.restore();
    }

    // Step 1b: Progressive Tangent Line XY (0.14 -> 0.28)
    const tangFrac = Math.min(1, Math.max(0, (prog - 0.14) / 0.14));
    const tanSpan = Math.max(pxR * 1.55, w * 0.36);
    const x1 = px - tx * tanSpan, y1 = py - ty * tanSpan;
    const x2 = px + tx * tanSpan, y2 = py + ty * tanSpan;
    drawLineSeg(x1, y1, x2, y2, tangFrac, '#fbbf24', 3.0, false);
    if (tangFrac > 0.85) {
      ctx.save();
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#fde68a';
      ctx.fillText('X', x1 + 6, y1 - 8);
      ctx.fillText('Y', x2 - 14, y2 - 8);
      ctx.restore();
    }

    // Step 1c: Radius OP (0.24 -> 0.34)
    const radFrac = Math.min(1, Math.max(0, (prog - 0.24) / 0.10));
    drawLineSeg(cx, cy, px, py, radFrac, '#34d399', 3.4, false);
    if (radFrac > 0.85) {
      ctx.save();
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('r = OP', (cx + px) / 2 + 8, (cy + py) / 2);
      ctx.restore();
    }

    // Step 2: Test point Q and Secant OQ (0.34 -> 0.56)
    const qFrac = Math.min(1, Math.max(0, (prog - 0.34) / 0.14));
    if (qFrac > 0.02) {
      drawLineSeg(cx, cy, rx, ry, Math.min(1, qFrac * 1.4), '#a78bfa', 2.6, false);
      if (qFrac > 0.5) {
        drawLineSeg(rx, ry, qx, qy, (qFrac - 0.5) * 2, '#fb7185', 2.8, true);
      }
      if (qFrac > 0.85) {
        drawPoint(rx, ry, '#a78bfa', 'R', 8, -6);
        drawPoint(qx, qy, '#fb7185', 'Q', 8, 16);
      }
    }

    // Step 3: Right-Angle 90° Square Indicator at P (0.58+)
    const perpFrac = Math.min(1, Math.max(0, (prog - 0.56) / 0.10));
    if (perpFrac > 0.05) {
      const sz = 16;
      const sx = qDist >= 0 ? 1 : -1;
      // Corner points in screen coords: from P toward O (-ux, -uy) and along tangent (sx*tx, sx*ty)
      const p1x = px - ux * sz, p1y = py - uy * sz;
      const p2x = p1x + sx * tx * sz, p2y = p1y + sx * ty * sz;
      const p3x = px + sx * tx * sz, p3y = py + sx * ty * sz;
      ctx.save();
      ctx.globalAlpha = perpFrac;
      ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
      ctx.beginPath();
      ctx.moveTo(px, py); ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(p3x, p3y);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(p3x, p3y);
      ctx.stroke();

      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#34d399';
      ctx.fillText('90° (OP ⊥ XY)', p2x + (sx > 0 ? 8 : -96), p2y - 6);
      ctx.restore();
    }

    // Center O & Point of Tangency P
    drawPoint(cx, cy, '#38bdf8', 'O', -18, -10);
    if (tangFrac > 0.4) drawPoint(px, py, '#fbbf24', 'P', -18, 18);

    // Proof Comparison Bar inside canvas bottom-left
    const opUnits = state.radius;
    const oqUnits = state.radius * (oqLenPx / Math.max(1, pxR));
    const rqUnits = Math.max(0, oqUnits - opUnits);

    if (state.showBar && prog > 0.36) {
      const bx = 14, by = h - 98, bw = Math.min(w - 28, 300);
      ctx.save();
      ctx.fillStyle = 'rgba(5, 10, 24, 0.84)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, bw, 50, 8) : ctx.rect(bx, by, bw, 50);
      ctx.fill(); ctx.stroke();

      const maxBar = Math.max(oqUnits, opUnits * 1.4);
      const wOP = (opUnits / maxBar) * (bw - 95);
      const wOQ = (oqUnits / maxBar) * (bw - 95);

      ctx.font = '700 10.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#6ee7b7';
      ctx.fillText('OP (Radius):', bx + 8, by + 18);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(bx + 92, by + 10, wOP, 9);

      ctx.fillStyle = '#fda4af';
      ctx.fillText('OQ (OR+RQ):', bx + 8, by + 38);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(bx + 92, by + 30, wOP, 9);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(bx + 92 + wOP, by + 30, Math.max(3, wOQ - wOP), 9);
      ctx.restore();
    }

    // Step Caption Banner at Bottom
    let stepMsg = 'STEP 1 · Circle (O, r) & Tangent XY Touching at P';
    if (prog >= 0.58) stepMsg = 'STEP 3 · OP Shortest ⇒ OP ⊥ XY (∠OPQ = 90° Always!)';
    else if (prog >= 0.34) stepMsg = 'STEP 2 · Test Q on Tangent: OQ = OR + RQ > OP';

    ctx.save();
    ctx.fillStyle = 'rgba(5, 10, 24, 0.86)';
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(12, h - 38, Math.min(w - 24, 370), 28, 8) : ctx.rect(12, h - 38, Math.min(w - 24, 370), 28);
    ctx.fill(); ctx.stroke();
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText(stepMsg, 20, h - 20);
    ctx.restore();

    document.getElementById('kOP').textContent = opUnits.toFixed(2) + ' u';
    document.getElementById('kOQ').textContent = oqUnits.toFixed(2) + ' u';
    document.getElementById('kRQ').textContent = '+' + rqUnits.toFixed(2) + ' u';
    document.getElementById('kAng').textContent = '90.0°';
    document.getElementById('statusBadge').textContent =
      prog >= 0.58 ? '● STEP 3: OP ⊥ XY (90°)' : prog >= 0.34 ? '● STEP 2: OQ > OP' : '● STEP 1: CIRCLE & TANGENT';

    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (playing) t += dt;
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
