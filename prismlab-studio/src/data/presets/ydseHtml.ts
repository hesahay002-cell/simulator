export const YDSE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Young's Double Slit (YDSE) &amp; Slab Shift Lab — JEE Advanced</title>
<style>
  :root { --bg: #060a14; --glass: rgba(15, 23, 42, 0.68); --border: rgba(148,163,184,0.16); --text: #e2e8f0; --muted: #94a3b8; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background: radial-gradient(circle at 20% 20%, rgba(167,139,250,0.13), transparent 40%),
                radial-gradient(circle at 80% 75%, rgba(56,189,248,0.11), transparent 42%), var(--bg);
    color: var(--text); font-family: "Plus Jakarta Sans", system-ui, sans-serif; padding: 16px;
  }
  .shell { max-width: 1360px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  .glass { background: var(--glass); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid var(--border); border-radius: 16px; box-shadow: 0 20px 50px rgba(2,6,23,0.55); }
  .topbar { padding: 14px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .topbar h1 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; }
  .meta { font-size: 0.78rem; color: var(--muted); }
  .top-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font-family: inherit; cursor: pointer; border: 1px solid rgba(148,163,184,0.22); background: rgba(30,41,59,0.72); color: #f1f5f9; padding: 7px 14px; border-radius: 10px; font-size: 0.82rem; font-weight: 600; white-space: nowrap; }
  button.primary { background: linear-gradient(135deg, #7c3aed, #2563eb); border-color: rgba(167,139,250,0.5); }
  button.active-tab { background: rgba(167,139,250,0.2); border-color: rgba(167,139,250,0.65); color: #ede9fe; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #e2e8f0; }
  .stage-wrap { height: 360px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); }
  .graph-wrap { height: 195px; border-radius: 12px; overflow: hidden; background: rgba(3,7,18,0.75); border: 1px solid rgba(148,163,184,0.14); }
  canvas { display: block; width: 100%; height: 100%; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 640px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .kpi { padding: 10px 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.12); }
  .kpi-label { font-size: 0.72rem; color: var(--muted); }
  .kpi-val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.98rem; font-weight: 600; color: #f8fafc; margin-top: 2px; }
  .controls-col { padding: 16px; display: flex; flex-direction: column; gap: 13px; }
  .section-title { font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
  .stage-btns { display: grid; gap: 6px; }
  .stage-btns button { text-align: left; font-size: 0.79rem; white-space: normal; padding: 8px 11px; }
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(167,139,250,0.1); border: 1px solid rgba(167,139,250,0.28); font-size: 0.81rem; color: #ede9fe; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: #c4b5fd; font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #a78bfa; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 10px; }
  .drawer.open { display: flex; }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; color: #c4b5fd; font-size: 1rem; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Young's Double Slit (YDSE) &amp; Dielectric Slab Shift Lab</h1>
      <div class="meta">Physics · Wave Optics · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause Waves</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Wave Optics Equations &amp; Optical Path Shift</div>
    <div class="formula-eq">β = λD / d &nbsp;&nbsp;|&nbsp;&nbsp; Δx_slab = (μ − 1)t &nbsp;&nbsp;|&nbsp;&nbsp; Δy_shift = (μ − 1)t D / d &nbsp;&nbsp;|&nbsp;&nbsp; I(y) = 4 I₀ cos²(π Δx / λ)</div>
    <ul style="padding-left:18px;font-size:0.82rem;color:#cbd5e1;display:grid;gap:6px;">
      <li><strong>Slab Shift Direction:</strong> Placing a glass slab of thickness t and refractive index μ in front of upper slit S₁ increases optical path of ray 1, so the Central Bright Fringe shifts UPWARD toward S₁!</li>
      <li><strong>Fringe Width Invariance:</strong> Inserting a thin transparent slab shifts the entire fringe pattern uniformly, WITHOUT changing fringe width β = λD/d.</li>
      <li><strong>Medium Immersion Trap:</strong> Immersing the entire YDSE setup in water (refractive index n) shrinks wavelength to λ/n, reducing fringe width β' = β/n.</li>
    </ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Wavefront Interference &amp; Screen Fringe Projection</span>
          <span class="status-readout" id="shiftBadge">● CENTRAL MAXIMA AT y = 0.00 mm</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Fringe Width (β)</div><div class="kpi-val" id="kpiBeta">0.00 mm</div></div>
          <div class="kpi"><div class="kpi-label">Central Maxima Shift</div><div class="kpi-val" id="kpiShift">0.00 mm</div></div>
          <div class="kpi"><div class="kpi-label">Optical Path Δx_slab</div><div class="kpi-val" id="kpiPath">0.00 μm</div></div>
          <div class="kpi"><div class="kpi-label">Fringes Shifted (N)</div><div class="kpi-val" id="kpiN">0.00</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Screen Intensity Distribution I(y) = 4 I₀ cos²(φ/2)</span>
          <span class="status-readout">I_max = 4 I₀ · I_min = 0</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Constructive &amp; Destructive Wavefronts</button>
          <button id="st2">2. Wavelength (λ) &amp; Slit Spacing (d) Scaling</button>
          <button id="st3">3. JEE Trap: Glass Slab in Front of S₁</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Stage 1: Coherent circular wavefronts emerge from S₁ and S₂; crests meet crests along bright antinodal lines!
      </div>
      <div class="slider-row">
        <label>Wavelength (λ) <span class="val" id="lblLam">550 nm</span></label>
        <input id="slLam" type="range" min="400" max="700" step="5" value="550" />
      </div>
      <div class="slider-row">
        <label>Slit Separation (d) <span class="val" id="lblD">0.50 mm</span></label>
        <input id="slD" type="range" min="0.2" max="1.2" step="0.05" value="0.5" />
      </div>
      <div class="slider-row">
        <label>Screen Distance (D) <span class="val" id="lblBigD">1.50 m</span></label>
        <input id="slBigD" type="range" min="0.6" max="2.5" step="0.1" value="1.5" />
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:#e2e8f0;cursor:pointer;margin-top:4px;">
        <input type="checkbox" id="chkSlab" /> Insert Glass Slab at Upper Slit S₁
      </label>
      <div class="slider-row">
        <label>Slab Thickness (t) <span class="val" id="lblT">2.0 μm</span></label>
        <input id="slT" type="range" min="0.5" max="5.0" step="0.1" value="2.0" />
      </div>
      <div class="slider-row">
        <label>Slab Refractive Index (μ) <span class="val" id="lblMu">1.50</span></label>
        <input id="slMu" type="range" min="1.20" max="1.90" step="0.02" value="1.50" />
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

  const state = {
    playing: true,
    phase: 0,
    lam: 550,
    d: 0.5,
    D: 1.5,
    hasSlab: false,
    t: 2.0,
    mu: 1.5,
    stage: 1
  };

  function nmToRgb(nm) {
    if (nm < 450) return [129, 140, 248];
    if (nm < 495) return [56, 189, 248];
    if (nm < 570) return [16, 185, 129];
    if (nm < 605) return [245, 158, 11];
    return [244, 63, 94];
  }

  function resize(c) {
    const r = c.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(300, Math.floor(r.width * dpr));
    c.height = Math.max(180, Math.floor(r.height * dpr));
    return { w: r.width, h: r.height, dpr };
  }
  let sDim = resize(simC);
  let gDim = resize(graphC);
  window.addEventListener('resize', () => { sDim = resize(simC); gDim = resize(graphC); });

  function metrics() {
    // beta in mm: (lam * 1e-9 * D) / (d * 1e-3) * 1000 = (lam * 1e-3 * D) / d
    const beta = (state.lam * 1e-3 * state.D) / state.d;
    const pathShiftUm = state.hasSlab ? (state.mu - 1) * state.t : 0;
    const shiftMm = state.hasSlab ? (pathShiftUm * state.D) / state.d : 0;
    const fringes = pathShiftUm / (state.lam * 1e-3);
    return { beta, pathShiftUm, shiftMm, fringes };
  }

  function updateUI() {
    const m = metrics();
    document.getElementById('lblLam').textContent = state.lam + ' nm';
    document.getElementById('lblD').textContent = state.d.toFixed(2) + ' mm';
    document.getElementById('lblBigD').textContent = state.D.toFixed(2) + ' m';
    document.getElementById('lblT').textContent = state.t.toFixed(1) + ' μm';
    document.getElementById('lblMu').textContent = state.mu.toFixed(2);
    document.getElementById('kpiBeta').textContent = m.beta.toFixed(2) + ' mm';
    document.getElementById('kpiShift').textContent = (m.shiftMm > 0 ? '+' : '') + m.shiftMm.toFixed(2) + ' mm';
    document.getElementById('kpiPath').textContent = m.pathShiftUm.toFixed(2) + ' μm';
    document.getElementById('kpiN').textContent = m.fringes.toFixed(2);
    document.getElementById('shiftBadge').textContent = state.hasSlab
      ? '▲ CENTRAL MAXIMA SHIFTED UP BY ' + m.shiftMm.toFixed(2) + ' mm'
      : '● CENTRAL MAXIMA AT y = 0.00 mm';
  }

  function drawSim() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const [r, g, b] = nmToRgb(state.lam);
    const col = 'rgb(' + r + ',' + g + ',' + b + ')';
    const slitX = w * 0.22;
    const screenX = w * 0.82;
    const cy = h * 0.5;
    const sepPx = 32 + (state.d - 0.2) * 52;
    const s1y = cy - sepPx / 2;
    const s2y = cy + sepPx / 2;
    const m = metrics();

    // Incoming plane waves
    ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',0.35)';
    ctx.lineWidth = 2;
    const waveGap = 18 * (state.lam / 550);
    for (let x = ((state.phase * 14) % waveGap); x < slitX - 6; x += waveGap) {
      ctx.beginPath();
      ctx.moveTo(x, 26);
      ctx.lineTo(x, h - 26);
      ctx.stroke();
    }

    // Slit barrier
    ctx.fillStyle = '#334155';
    ctx.fillRect(slitX - 4, 14, 8, s1y - 20);
    ctx.fillRect(slitX - 4, s1y + 8, 8, s2y - s1y - 16);
    ctx.fillRect(slitX - 4, s2y + 8, 8, h - s2y - 22);

    // Glass slab at S1
    if (state.hasSlab) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      const slabW = 10 + state.t * 2.5;
      ctx.fillRect(slitX + 8, s1y - 14, slabW, 28);
      ctx.strokeRect(slitX + 8, s1y - 14, slabW, 28);
      ctx.fillStyle = '#bae6fd';
      ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Slab μ=' + state.mu.toFixed(2), slitX + 8, s1y - 18);
    }

    // Circular wavefronts from S1 & S2
    ctx.save();
    ctx.beginPath();
    ctx.rect(slitX + 4, 14, screenX - slitX - 8, h - 28);
    ctx.clip();
    const maxR = Math.hypot(screenX - slitX, h);
    const slabPhaseLag = state.hasSlab ? (m.fringes * waveGap) : 0;
    for (let rad = ((state.phase * 14) % waveGap); rad < maxR; rad += waveGap) {
      const r1 = rad - (slabPhaseLag % waveGap);
      if (r1 > 4) {
        ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',0.24)';
        ctx.beginPath();
        ctx.arc(slitX, s1y, r1, -Math.PI/2, Math.PI/2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + b + ',0.24)';
      ctx.beginPath();
      ctx.arc(slitX, s2y, rad, -Math.PI/2, Math.PI/2);
      ctx.stroke();
    }
    ctx.restore();

    // Screen fringe strip
    const stripW = 28;
    const pxPerMm = 14;
    for (let py = 18; py < h - 18; py += 2) {
      const yMm = (cy - py) / pxPerMm;
      const deltaY = yMm - m.shiftMm;
      const phi = (2 * Math.PI * deltaY) / Math.max(0.25, m.beta);
      const I = Math.pow(Math.cos(phi / 2), 2);
      ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + (0.04 + 0.96 * I) + ')';
      ctx.fillRect(screenX, py, stripW, 2);
    }
    ctx.strokeStyle = 'rgba(148,163,184,0.4)';
    ctx.strokeRect(screenX, 18, stripW, h - 36);

    // Central maxima marker
    const cmY = Math.max(24, Math.min(h - 24, cy - m.shiftMm * pxPerMm));
    ctx.strokeStyle = '#fbbf24';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(slitX, cy);
    ctx.lineTo(screenX, cmY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fde68a';
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Central Max', screenX + stripW + 8, cmY + 4);
    ctx.fillStyle = col;
    ctx.fillText('S₁', slitX - 22, s1y + 4);
    ctx.fillText('S₂', slitX - 22, s2y + 4);

    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const m = metrics();
    const [r, g, b] = nmToRgb(state.lam);
    const pad = 34;
    const gw = w - pad * 2;
    const oy = h - 26;
    const gh = h - 54;

    gctx.strokeStyle = 'rgba(148,163,184,0.25)';
    gctx.beginPath();
    gctx.moveTo(pad, oy); gctx.lineTo(pad + gw, oy);
    gctx.moveTo(pad + gw / 2, oy); gctx.lineTo(pad + gw / 2, oy - gh);
    gctx.stroke();

    gctx.strokeStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    gctx.lineWidth = 2.4;
    gctx.beginPath();
    const spanMm = 16;
    for (let i = 0; i <= 200; i++) {
      const yMm = -spanMm / 2 + (i / 200) * spanMm;
      const phi = (2 * Math.PI * (yMm - m.shiftMm)) / Math.max(0.25, m.beta);
      const inten = Math.pow(Math.cos(phi / 2), 2);
      const px = pad + (i / 200) * gw;
      const py = oy - inten * (gh - 8);
      if (i === 0) gctx.moveTo(px, py); else gctx.lineTo(px, py);
    }
    gctx.stroke();

    gctx.fillStyle = '#94a3b8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('y = −8 mm', pad, oy + 15);
    gctx.fillText('y = 0', pad + gw / 2 - 12, oy + 15);
    gctx.fillText('y = +8 mm', pad + gw - 52, oy + 15);
    gctx.restore();
  }

  let last = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (state.playing) state.phase += dt * 2.2;
    updateUI();
    drawSim();
    drawGraph();
    requestAnimationFrame(loop);
  }

  const stageMsg = {
    1: 'Stage 1: Coherent circular wavefronts emerge from S₁ and S₂; crests meet crests along bright antinodal lines!',
    2: 'Stage 2: Fringe width β = λD/d! Larger λ or D spreads fringes apart; larger d squeezes fringes closer.',
    3: 'Stage 3: Inserting a dielectric slab at S₁ increases its optical path by (μ − 1)t, shifting the entire pattern UPWARD!'
  };

  function setStage(n) {
    state.stage = n;
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    document.getElementById('stageExplain').textContent = stageMsg[n];
    if (n === 1) { state.hasSlab = false; state.lam = 550; state.d = 0.5; }
    if (n === 2) { state.hasSlab = false; state.lam = 650; state.d = 0.35; }
    if (n === 3) { state.hasSlab = true; state.t = 2.4; state.mu = 1.56; }
    document.getElementById('chkSlab').checked = state.hasSlab;
    document.getElementById('slLam').value = state.lam;
    document.getElementById('slD').value = state.d;
    document.getElementById('slT').value = state.t;
    document.getElementById('slMu').value = state.mu;
  }

  document.getElementById('st1').onclick = () => setStage(1);
  document.getElementById('st2').onclick = () => setStage(2);
  document.getElementById('st3').onclick = () => setStage(3);
  document.getElementById('slLam').oninput = (e) => { state.lam = parseInt(e.target.value, 10); };
  document.getElementById('slD').oninput = (e) => { state.d = parseFloat(e.target.value); };
  document.getElementById('slBigD').oninput = (e) => { state.D = parseFloat(e.target.value); };
  document.getElementById('chkSlab').onchange = (e) => { state.hasSlab = e.target.checked; };
  document.getElementById('slT').oninput = (e) => { state.t = parseFloat(e.target.value); };
  document.getElementById('slMu').oninput = (e) => { state.mu = parseFloat(e.target.value); };
  document.getElementById('btnPlay').onclick = (e) => { state.playing = !state.playing; e.target.textContent = state.playing ? 'Pause Waves' : 'Play Waves'; };
  document.getElementById('btnReset').onclick = () => setStage(1);
  document.getElementById('btnNotes').onclick = () => document.getElementById('notesDrawer').classList.toggle('open');

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
