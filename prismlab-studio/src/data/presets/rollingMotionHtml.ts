export const ROLLING_MOTION_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Rolling Motion &amp; Slipping Threshold Lab — JEE Advanced</title>
<style>
  :root {
    --bg: #060a14;
    --glass: rgba(15, 23, 42, 0.68);
    --border: rgba(148, 163, 184, 0.16);
    --text: #e2e8f0;
    --muted: #94a3b8;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 18% 18%, rgba(16, 185, 129, 0.12), transparent 40%),
      radial-gradient(circle at 82% 22%, rgba(56, 189, 248, 0.12), transparent 42%),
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
    background: rgba(30,41,59,0.72); color: #f1f5f9; padding: 7px 14px;
    border-radius: 10px; font-size: 0.82rem; font-weight: 600; white-space: nowrap;
  }
  button:hover { border-color: rgba(56,189,248,0.5); background: rgba(51,65,85,0.85); }
  button.primary { background: linear-gradient(135deg, #059669, #0284c7); border-color: rgba(52,211,153,0.5); }
  button.active-tab { background: rgba(16,185,129,0.18); border-color: rgba(52,211,153,0.65); color: #d1fae5; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; }
  .stage-wrap { height: 350px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); }
  .graph-wrap { height: 210px; border-radius: 12px; overflow: hidden; background: rgba(3,7,18,0.75); border: 1px solid rgba(148,163,184,0.14); }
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
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(16,185,129,0.09); border: 1px solid rgba(52,211,153,0.25); font-size: 0.81rem; color: #d1fae5; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: #34d399; font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #10b981; cursor: pointer; }
  select { width: 100%; padding: 8px 10px; border-radius: 10px; background: rgba(15,23,42,0.9); border: 1px solid rgba(148,163,184,0.24); color: #f8fafc; font-size: 0.82rem; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 10px; }
  .drawer.open { display: flex; }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; color: #34d399; font-size: 1rem; }
  .toggles { display: flex; gap: 12px; flex-wrap: wrap; font-size: 0.78rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Rolling Motion &amp; Slipping Threshold Lab</h1>
      <div class="meta">Physics · Rotational Dynamics · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnSpeed">Speed: 1x</button>
      <button id="btnReset">Restart Drop</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Exact Governing Equations (Shape Factor β = I / MR²)</div>
    <div class="formula-eq">a_cm = g sinθ / (1 + β) &nbsp;&nbsp;|&nbsp;&nbsp; f_req = [β / (1 + β)] · M g sinθ &nbsp;&nbsp;|&nbsp;&nbsp; Pure Rolling iff μ_s ≥ [β / (1 + β)] tanθ</div>
    <ul style="padding-left:18px;font-size:0.82rem;color:#cbd5e1;display:grid;gap:6px;">
      <li><strong>Shape Race Rule:</strong> Smaller β = faster linear acceleration! Solid Sphere (β = 0.4) always beats Solid Cylinder (0.5), Hollow Sphere (0.67), and Ring (1.0) regardless of Mass M or Radius R.</li>
      <li><strong>Slipping Trap:</strong> When θ increases past tan⁻¹((1 + 1/β) μ_s), static friction saturates at f_k = μ_k N, translational acceleration increases, angular acceleration drops, and mechanical energy dissipates as heat!</li>
      <li><strong>Zero Work by Static Friction:</strong> In pure rolling, contact point has instantaneous velocity v_p = v_cm − ωR = 0, so static friction does ZERO net work!</li>
    </ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Inclined Plane Dynamics &amp; Contact-Point Velocity Inspector</span>
          <span class="status-readout" id="regimeBadge">● PURE ROLLING (v_cm = ωR)</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Linear Accel (a_cm)</div><div class="kpi-val" id="kpiA">0.00 m/s²</div></div>
          <div class="kpi"><div class="kpi-label">Required / Applied f</div><div class="kpi-val" id="kpiF">0.00 N</div></div>
          <div class="kpi"><div class="kpi-label">Slip Ratio (v_cm − ωR)</div><div class="kpi-val" id="kpiSlip">0.00 m/s</div></div>
          <div class="kpi"><div class="kpi-label">Rotational KE Share</div><div class="kpi-val" id="kpiRot">0.0 %</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Real-Time Energy Partition (Translational, Rotational, Thermal Loss) &amp; Velocity Comparison</span>
          <span class="status-readout" id="muCritLbl">μ_critical = 0.000</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Pure Rolling &amp; Zero-Work Static Friction</button>
          <button id="st2">2. Multi-Body Shape Race (Sphere vs Cylinder vs Ring)</button>
          <button id="st3">3. JEE Trap: Rolling + Slipping Transition (μ_s &lt; μ_crit)</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Stage 1: Static friction acts UP the incline to provide torque τ = fR without consuming mechanical energy.
      </div>
      <div>
        <label style="font-size:0.8rem;color:#cbd5e1;display:block;margin-bottom:4px;">Rigid Body Shape (β = I / MR²)</label>
        <select id="selBody">
          <option value="0.4">Solid Sphere (β = 2/5 = 0.40)</option>
          <option value="0.5">Solid Cylinder / Disc (β = 1/2 = 0.50)</option>
          <option value="0.6667">Hollow Sphere (β = 2/3 = 0.67)</option>
          <option value="1.0">Thin Ring / Hollow Cylinder (β = 1.00)</option>
        </select>
      </div>
      <div class="slider-row">
        <label>Incline Angle (θ) <span class="val" id="lblTheta">30°</span></label>
        <input id="slTheta" type="range" min="10" max="60" step="1" value="30" />
      </div>
      <div class="slider-row">
        <label>Friction Coefficient (μ) <span class="val" id="lblMu">0.45</span></label>
        <input id="slMu" type="range" min="0.02" max="0.80" step="0.01" value="0.45" />
      </div>
      <div class="slider-row">
        <label>Body Mass (M) <span class="val" id="lblMass">4.0 kg</span></label>
        <input id="slMass" type="range" min="1" max="10" step="0.5" value="4" />
      </div>
      <div class="toggles">
        <label><input type="checkbox" id="chkVec" checked /> Show Force Vectors</label>
        <label><input type="checkbox" id="chkGhost" /> Compare All 4 Shapes</label>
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
  const G = 9.81;

  const state = {
    playing: true,
    speed: 1,
    stage: 1,
    beta: 0.4,
    thetaDeg: 30,
    mu: 0.45,
    mass: 4.0,
    showVectors: true,
    compareAll: false,
    s: 0,
    v: 0,
    omega: 0,
    angle: 0,
    thermalLoss: 0,
    history: [],
    ghosts: [
      { name: 'Sphere', beta: 0.4, color: '#38bdf8', s: 0, v: 0, angle: 0 },
      { name: 'Disc', beta: 0.5, color: '#10b981', s: 0, v: 0, angle: 0 },
      { name: 'Hollow', beta: 0.6667, color: '#f59e0b', s: 0, v: 0, angle: 0 },
      { name: 'Ring', beta: 1.0, color: '#f43f5e', s: 0, v: 0, angle: 0 }
    ]
  };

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

  function resetBody() {
    state.s = 0; state.v = 0; state.omega = 0; state.angle = 0; state.thermalLoss = 0;
    state.history = [];
    for (const g of state.ghosts) { g.s = 0; g.v = 0; g.angle = 0; }
  }

  function computePhysics(beta) {
    const th = (state.thetaDeg * Math.PI) / 180;
    const sinT = Math.sin(th), cosT = Math.cos(th), tanT = Math.tan(th);
    const muCrit = (beta / (1 + beta)) * tanT;
    const isSlipping = state.mu < muCrit - 1e-4;
    const N = state.mass * G * cosT;
    const fMax = state.mu * N;
    const fPure = (beta / (1 + beta)) * state.mass * G * sinT;
    const fActual = isSlipping ? fMax : fPure;
    const aCm = isSlipping
      ? G * (sinT - state.mu * cosT)
      : (G * sinT) / (1 + beta);
    const R = 0.4;
    const alphaR = isSlipping
      ? (fMax / (beta * state.mass * R))
      : aCm;
    return { th, muCrit, isSlipping, N, fActual, aCm, alphaR, R };
  }

  function step(dt) {
    const maxS = 9.5;
    const p = computePhysics(state.beta);
    state.v += p.aCm * dt;
    const omegaR = state.omega * p.R + p.alphaR * dt;
    state.omega = omegaR / p.R;
    state.s += state.v * dt;
    state.angle += state.omega * dt;

    if (p.isSlipping) {
      const vSlip = Math.max(0, state.v - state.omega * p.R);
      state.thermalLoss += p.fActual * vSlip * dt;
    }

    for (const g of state.ghosts) {
      const gp = computePhysics(g.beta);
      g.v += gp.aCm * dt;
      g.s += g.v * dt;
      g.angle += (gp.isSlipping ? g.s * 1.4 : g.s / gp.R);
    }

    const kTrans = 0.5 * state.mass * state.v * state.v;
    const kRot = 0.5 * state.beta * state.mass * Math.pow(state.omega * p.R, 2);
    state.history.push({ v: state.v, kTrans, kRot, loss: state.thermalLoss });
    if (state.history.length > 180) state.history.shift();

    if (state.s >= maxS) resetBody();
  }

  function updateReadouts() {
    const p = computePhysics(state.beta);
    document.getElementById('lblTheta').textContent = state.thetaDeg + '°';
    document.getElementById('lblMu').textContent = state.mu.toFixed(2);
    document.getElementById('lblMass').textContent = state.mass.toFixed(1) + ' kg';
    document.getElementById('muCritLbl').textContent = 'μ_critical = ' + p.muCrit.toFixed(3);

    document.getElementById('kpiA').textContent = p.aCm.toFixed(2) + ' m/s²';
    document.getElementById('kpiF').textContent = p.fActual.toFixed(2) + ' N';
    const vSlip = Math.max(0, state.v - state.omega * p.R);
    document.getElementById('kpiSlip').textContent = vSlip.toFixed(2) + ' m/s';
    const rotShare = (state.beta / (1 + state.beta)) * 100;
    document.getElementById('kpiRot').textContent = (p.isSlipping ? ((0.5*state.beta*Math.pow(state.omega*p.R,2)) / Math.max(0.001, 0.5*state.v*state.v + 0.5*state.beta*Math.pow(state.omega*p.R,2)))*100 : rotShare).toFixed(1) + ' %';

    const badge = document.getElementById('regimeBadge');
    if (p.isSlipping) {
      badge.textContent = '▲ SLIPPING (μ < μ_crit, v_cm > ωR)';
      badge.style.color = '#fb7185';
    } else {
      badge.textContent = '● PURE ROLLING (v_cm = ωR)';
      badge.style.color = '#34d399';
    }
  }

  function drawArrow(c, x1, y1, x2, y2, color, label) {
    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
    c.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
    c.closePath();
    c.fill();
    if (label) {
      c.font = '600 11px "Plus Jakarta Sans", sans-serif';
      c.fillText(label, x2 + 6, y2 - 4);
    }
    c.restore();
  }

  function drawBodyShape(c, cx, cy, R, ang, beta, color, label) {
    c.save();
    c.translate(cx, cy);
    c.rotate(ang);
    c.strokeStyle = color;
    c.fillStyle = color + '28';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, 0, R, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    if (beta > 0.6) {
      c.beginPath();
      c.arc(0, 0, R * 0.68, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.stroke();
    }
    // Spokes to visualize angular rotation clearly
    c.strokeStyle = color;
    c.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      c.stroke();
    }
    c.restore();
    if (label) {
      c.fillStyle = color;
      c.font = '600 11px "Plus Jakarta Sans", sans-serif';
      c.fillText(label, cx - 18, cy - R - 8);
    }
  }

  function drawSim() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const p = computePhysics(state.beta);
    const th = p.th;
    const rampLenPx = Math.min(w * 0.72, (h * 0.68) / Math.max(0.25, Math.sin(th)));
    const baseX = w * 0.12;
    const topY = h * 0.18;
    const endX = baseX + rampLenPx * Math.cos(th);
    const endY = topY + rampLenPx * Math.sin(th);

    // Ramp triangle
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(baseX, topY);
    ctx.lineTo(endX, endY);
    ctx.lineTo(baseX, endY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Angle label
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px "IBM Plex Mono", monospace';
    ctx.fillText('θ = ' + state.thetaDeg + '°', endX - 68, endY - 10);

    const pxPerM = rampLenPx / 9.5;
    const Rpx = 26;
    const nx = Math.sin(th);
    const ny = -Math.cos(th);

    if (state.compareAll) {
      state.ghosts.forEach((g, idx) => {
        const dist = Math.min(rampLenPx, g.s * pxPerM);
        const cx = baseX + dist * Math.cos(th) + nx * (Rpx * 0.85);
        const cy = topY + dist * Math.sin(th) + ny * (Rpx * 0.85) - idx * 4;
        drawBodyShape(ctx, cx, cy, Rpx * 0.85, g.angle, g.beta, g.color, g.name);
      });
    } else {
      const dist = Math.min(rampLenPx, state.s * pxPerM);
      const cx = baseX + dist * Math.cos(th) + nx * Rpx;
      const cy = topY + dist * Math.sin(th) + ny * Rpx;
      drawBodyShape(ctx, cx, cy, Rpx, state.angle, state.beta, p.isSlipping ? '#fb7185' : '#34d399', '');

      if (state.showVectors) {
        drawArrow(ctx, cx, cy, cx, cy + 56, '#f59e0b', 'Mg');
        drawArrow(ctx, cx, cy, cx + nx * 46, cy + ny * 46, '#38bdf8', 'N');
        const contactX = cx - nx * Rpx;
        const contactY = cy - ny * Rpx;
        drawArrow(ctx, contactX, contactY, contactX - Math.cos(th) * 44, contactY - Math.sin(th) * 44, p.isSlipping ? '#f43f5e' : '#10b981', p.isSlipping ? 'f_k' : 'f_s');
      }
      if (p.isSlipping) {
        const contactX = cx - nx * Rpx;
        const contactY = cy - ny * Rpx;
        ctx.fillStyle = '#fb7185';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('⚡ SLIPPING HEAT LOSS', contactX - 45, contactY + 18);
      }
    }
    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    // Left: Energy bar breakdown
    const barX = 28, barW = w * 0.34, barY = 42, barH = h - 72;
    const p = computePhysics(state.beta);
    const kT = 0.5 * state.mass * state.v * state.v;
    const kR = 0.5 * state.beta * state.mass * Math.pow(state.omega * p.R, 2);
    const tot = Math.max(0.01, kT + kR + state.thermalLoss);

    gctx.fillStyle = '#94a3b8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('Instantaneous Energy Partition', barX, 22);

    const items = [
      { label: 'K_trans', val: kT, color: '#38bdf8' },
      { label: 'K_rot', val: kR, color: '#10b981' },
      { label: 'Heat', val: state.thermalLoss, color: '#f43f5e' }
    ];
    items.forEach((it, idx) => {
      const bw = (barW - 24) / 3;
      const bx = barX + idx * (bw + 12);
      const bh = Math.min(barH, (it.val / tot) * barH);
      gctx.fillStyle = 'rgba(30,41,59,0.7)';
      gctx.fillRect(bx, barY, bw, barH);
      gctx.fillStyle = it.color;
      gctx.fillRect(bx, barY + barH - bh, bw, bh);
      gctx.fillStyle = '#cbd5e1';
      gctx.font = '600 10.5px "IBM Plex Mono", monospace';
      gctx.fillText(it.label, bx, barY + barH + 16);
    });

    // Right: Velocity vs Time curve
    const gx = w * 0.44, gw = w - gx - 24, gy = h - 28, gh = h - 62;
    gctx.strokeStyle = 'rgba(148,163,184,0.25)';
    gctx.beginPath();
    gctx.moveTo(gx, gy); gctx.lineTo(gx + gw, gy);
    gctx.moveTo(gx, gy); gctx.lineTo(gx, gy - gh);
    gctx.stroke();

    gctx.fillStyle = '#94a3b8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('Center-of-Mass Velocity v_cm(t)', gx, 22);

    if (state.history.length > 1) {
      gctx.strokeStyle = '#38bdf8';
      gctx.lineWidth = 2.2;
      gctx.beginPath();
      state.history.forEach((pt, idx) => {
        const x = gx + (idx / 179) * gw;
        const y = gy - Math.min(1, pt.v / 12) * gh;
        if (idx === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      });
      gctx.stroke();
    }
    gctx.restore();
  }

  let last = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000) * state.speed;
    last = ts;
    if (state.playing) step(dt);
    updateReadouts();
    drawSim();
    drawGraph();
    requestAnimationFrame(loop);
  }

  const explanations = {
    1: 'Stage 1: Static friction acts UP the incline to provide torque τ = fR without consuming mechanical energy.',
    2: 'Stage 2: Multi-body race! Solid Sphere (β=0.4) accelerates fastest because less potential energy goes into rotation.',
    3: 'Stage 3: μ < μ_crit! Static friction is insufficient, so the body slides while rolling — losing energy to heat!'
  };

  function setStage(n) {
    state.stage = n;
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    document.getElementById('stageExplain').textContent = explanations[n];
    if (n === 1) { state.compareAll = false; state.thetaDeg = 30; state.mu = 0.45; }
    if (n === 2) { state.compareAll = true; state.thetaDeg = 28; state.mu = 0.55; }
    if (n === 3) { state.compareAll = false; state.thetaDeg = 48; state.mu = 0.14; }
    document.getElementById('chkGhost').checked = state.compareAll;
    document.getElementById('slTheta').value = state.thetaDeg;
    document.getElementById('slMu').value = state.mu;
    resetBody();
  }

  document.getElementById('st1').onclick = () => setStage(1);
  document.getElementById('st2').onclick = () => setStage(2);
  document.getElementById('st3').onclick = () => setStage(3);
  document.getElementById('selBody').onchange = (e) => { state.beta = parseFloat(e.target.value); resetBody(); };
  document.getElementById('slTheta').oninput = (e) => { state.thetaDeg = parseInt(e.target.value, 10); resetBody(); };
  document.getElementById('slMu').oninput = (e) => { state.mu = parseFloat(e.target.value); resetBody(); };
  document.getElementById('slMass').oninput = (e) => { state.mass = parseFloat(e.target.value); };
  document.getElementById('chkVec').onchange = (e) => { state.showVectors = e.target.checked; };
  document.getElementById('chkGhost').onchange = (e) => { state.compareAll = e.target.checked; resetBody(); };
  document.getElementById('btnPlay').onclick = (e) => { state.playing = !state.playing; e.target.textContent = state.playing ? 'Pause' : 'Play'; };
  const spds = [0.25, 0.5, 1, 2]; let sIdx = 2;
  document.getElementById('btnSpeed').onclick = (e) => { sIdx = (sIdx + 1) % spds.length; state.speed = spds[sIdx]; e.target.textContent = 'Speed: ' + state.speed + 'x'; };
  document.getElementById('btnReset').onclick = resetBody;
  document.getElementById('btnNotes').onclick = () => document.getElementById('notesDrawer').classList.toggle('open');

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
