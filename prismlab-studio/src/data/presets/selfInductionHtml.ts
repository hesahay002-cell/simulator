export const SELF_INDUCTION_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Self-Induction, Back EMF &amp; RL Transient Lab — Class 12 &amp; JEE Advanced</title>
<style>
  :root {
    --bg: #060a14;
    --glass: rgba(15, 23, 42, 0.70);
    --border: rgba(148, 163, 184, 0.17);
    --text: #e2e8f0;
    --muted: #94a3b8;
    --cyan: #38bdf8;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 16% 18%, rgba(56, 189, 248, 0.14), transparent 40%),
      radial-gradient(circle at 84% 24%, rgba(244, 63, 94, 0.10), transparent 42%),
      radial-gradient(circle at 50% 90%, rgba(16, 185, 129, 0.10), transparent 45%),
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
  button.primary { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: rgba(56,189,248,0.55); }
  button.active-tab { background: rgba(56,189,248,0.18); border-color: rgba(56,189,248,0.65); color: #e0f2fe; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #34d399; }
  .stage-wrap { height: 355px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); }
  .graph-wrap { height: 210px; border-radius: 12px; overflow: hidden; background: rgba(3,7,18,0.78); border: 1px solid rgba(148,163,184,0.14); }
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
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(56,189,248,0.09); border: 1px solid rgba(56,189,248,0.25); font-size: 0.81rem; color: #e0f2fe; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: var(--cyan); font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #38bdf8; cursor: pointer; }
  .mode-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 12px; }
  .drawer.open { display: flex; }
  .formula-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .formula-box { padding: 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.14); }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; font-size: 1rem; color: #38bdf8; margin: 4px 0; }
  .toggles { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.79rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Self-Induction, Back EMF &amp; RL Transient Lab</h1>
      <div class="meta">Physics · Electromagnetic Induction (Class 12) · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnReset">Restart t = 0</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Exact Governing Equations (Faraday + Lenz + Kirchhoff)</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Self-Inductance &amp; Back EMF</div>
        <div class="formula-eq">Φ = L I &nbsp;&nbsp;|&nbsp;&nbsp; ε_L = −L (dI / dt)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">For a solenoid: L = μ₀ n² A l = μ₀ N² A / l. Induced EMF always opposes change in current!</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Current Growth &amp; Decay</div>
        <div class="formula-eq">I(t) = (E/R)(1 − e^(−t/τ)) &nbsp;|&nbsp; τ = L/R</div>
        <div style="font-size:0.76rem;color:#94a3b8;">At t = τ, current reaches 63.2% of I_max during growth, and drops to 36.8% during decay.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Magnetic Energy Density</div>
        <div class="formula-eq">U_B = ½ L I² &nbsp;&nbsp;|&nbsp;&nbsp; u_B = B² / (2μ₀)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Energy is stored inside the solenoid's magnetic field lines, NOT in the copper wire!</div>
      </div>
    </div>
    <ul style="padding-left:18px;font-size:0.82rem;color:#cbd5e1;display:grid;gap:6px;">
      <li><strong>t = 0⁺ vs t → ∞ Trap:</strong> Immediately after closing switch (t = 0⁺), an uncharged inductor acts as an <strong>OPEN CIRCUIT</strong> (I = 0, full battery voltage appears across L). At steady state (t → ∞), dI/dt = 0, so an ideal inductor acts as a <strong>ZERO-RESISTANCE SHORT WIRE</strong>!</li>
      <li><strong>Energy Conservation Trap:</strong> While battery supplies total energy E·q = L I_max², only <strong>50% (½ L I_max²)</strong> is stored in the inductor; the remaining 50% dissipates as Joule heat (I²R) in the resistor!</li>
      <li><strong>Inductor Polarity Sign:</strong> If I is increasing left-to-right, the left terminal of L is at HIGHER potential (+V_L) than the right terminal (−V_L) to oppose the rise.</li>
    </ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Solenoid Magnetic Flux Φ(t), Lenz Back-EMF Polarity &amp; Current Loop</span>
          <span class="status-readout" id="stateBadge">● CURRENT GROWING (ε_L OPPOSES RISE)</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Instant Current I(t)</div><div class="kpi-val" id="kpiI">0.00 A</div></div>
          <div class="kpi"><div class="kpi-label">Back EMF |L dI/dt|</div><div class="kpi-val" id="kpiEmf">0.00 V</div></div>
          <div class="kpi"><div class="kpi-label">Time Constant (τ = L/R)</div><div class="kpi-val" id="kpiTau">0.50 s</div></div>
          <div class="kpi"><div class="kpi-label">Stored Energy (½LI²)</div><div class="kpi-val" id="kpiU">0.00 J</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Synchronized Curves: Current I(t) [Cyan], Back EMF |ε_L(t)| [Rose], Energy U(t) [Emerald]</span>
          <span class="status-readout" id="tElapsed">t = 0.00 s (0.0 τ)</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Switch Mode (Circuit State)</div>
        <div class="mode-row">
          <button id="modeGrowth" class="active-tab">Battery ON (Growth)</button>
          <button id="modeDecay">Short Loop (Decay)</button>
        </div>
      </div>

      <div>
        <div class="section-title">Learning Stages (Class 12 → JEE Advanced)</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Lenz Law &amp; Back EMF Opposition</button>
          <button id="st2">2. Time Constant (τ = L/R) &amp; ½LI² Energy</button>
          <button id="st3">3. JEE Trap: t = 0⁺ Open vs t → ∞ Short</button>
        </div>
      </div>

      <div class="callout" id="stageExplain">
        Stage 1: Closing the switch tries to raise I(t). Changing flux Φ = LI induces a Back EMF ε_L = −L(dI/dt) opposing the battery!
      </div>

      <div class="slider-row">
        <label>Self-Inductance (L) <span class="val" id="lblL">4.0 H</span></label>
        <input id="slL" type="range" min="0.5" max="10.0" step="0.5" value="4.0" />
      </div>
      <div class="slider-row">
        <label>Circuit Resistance (R) <span class="val" id="lblR">8.0 Ω</span></label>
        <input id="slR" type="range" min="2.0" max="20.0" step="0.5" value="8.0" />
      </div>
      <div class="slider-row">
        <label>Battery EMF (E) <span class="val" id="lblE">24 V</span></label>
        <input id="slE" type="range" min="6" max="48" step="2" value="24" />
      </div>

      <div class="toggles">
        <label><input type="checkbox" id="chkFlux" checked /> Show Magnetic Field B</label>
        <label><input type="checkbox" id="chkPol" checked /> Show Inductor +/− Polarity</label>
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
    mode: 'growth',
    stage: 1,
    L: 4.0,
    R: 8.0,
    E: 24,
    I: 0,
    t: 0,
    showFlux: true,
    showPol: true,
    chargePhase: 0,
    history: []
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

  function resetSim(keepMode) {
    state.t = 0;
    state.history = [];
    if (!keepMode) state.mode = 'growth';
    state.I = state.mode === 'growth' ? 0 : state.E / state.R;
    document.getElementById('modeGrowth').classList.toggle('active-tab', state.mode === 'growth');
    document.getElementById('modeDecay').classList.toggle('active-tab', state.mode === 'decay');
  }

  function step(dt) {
    const tau = state.L / state.R;
    const Imax = state.E / state.R;
    state.t += dt;
    if (state.mode === 'growth') {
      state.I = Imax * (1 - Math.exp(-state.t / tau));
    } else {
      state.I = Imax * Math.exp(-state.t / tau);
    }
    const dIdt = state.mode === 'growth'
      ? (state.E / state.L) * Math.exp(-state.t / tau)
      : -(state.E / state.L) * Math.exp(-state.t / tau);
    const emf = Math.abs(state.L * dIdt);
    const U = 0.5 * state.L * state.I * state.I;

    state.chargePhase = (state.chargePhase + dt * (0.4 + state.I * 0.45)) % 1;
    state.history.push({ t: state.t, I: state.I, emf, U, Imax });
    if (state.history.length > 220) state.history.shift();
  }

  function updateReadouts() {
    const tau = state.L / state.R;
    const Imax = state.E / state.R;
    const dIdt = state.mode === 'growth'
      ? (state.E / state.L) * Math.exp(-state.t / tau)
      : -(state.E / state.L) * Math.exp(-state.t / tau);
    const emf = Math.abs(state.L * dIdt);
    const U = 0.5 * state.L * state.I * state.I;

    document.getElementById('lblL').textContent = state.L.toFixed(1) + ' H';
    document.getElementById('lblR').textContent = state.R.toFixed(1) + ' Ω';
    document.getElementById('lblE').textContent = state.E + ' V';

    document.getElementById('kpiI').textContent = state.I.toFixed(2) + ' A';
    document.getElementById('kpiEmf').textContent = emf.toFixed(2) + ' V';
    document.getElementById('kpiTau').textContent = tau.toFixed(2) + ' s';
    document.getElementById('kpiU').textContent = U.toFixed(2) + ' J';
    document.getElementById('tElapsed').textContent = 't = ' + state.t.toFixed(2) + ' s (' + (state.t / tau).toFixed(1) + ' τ)';

    const badge = document.getElementById('stateBadge');
    if (state.mode === 'growth') {
      if (state.I < Imax * 0.05) {
        badge.textContent = '▲ t ≈ 0⁺: INDUCTOR BLOCKS CURRENT (ACTING AS OPEN CIRCUIT)';
        badge.style.color = '#fb7185';
      } else if (state.I > Imax * 0.96) {
        badge.textContent = '● STEADY STATE: dI/dt ≈ 0 (INDUCTOR ACTS AS SHORT WIRE)';
        badge.style.color = '#34d399';
      } else {
        badge.textContent = '● CURRENT GROWING (LENZ BACK-EMF OPPOSES RISE)';
        badge.style.color = '#38bdf8';
      }
    } else {
      badge.textContent = '◆ CURRENT DECAYING (INDUCTOR DRIVES LOOP TO OPPOSE DROP)';
      badge.style.color = '#fbbf24';
    }
  }

  function drawSim() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const Imax = state.E / state.R;
    const iRatio = Math.min(1, state.I / Math.max(0.01, Imax));
    const tau = state.L / state.R;
    const dIdt = state.mode === 'growth'
      ? (state.E / state.L) * Math.exp(-state.t / tau)
      : -(state.E / state.L) * Math.exp(-state.t / tau);
    const emf = Math.abs(state.L * dIdt);

    const leftX = w * 0.16, rightX = w * 0.84;
    const topY = h * 0.25, botY = h * 0.78;

    // Circuit loop wire
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftX, topY);
    ctx.lineTo(w * 0.40, topY);
    ctx.moveTo(w * 0.64, topY);
    ctx.lineTo(rightX, topY);
    ctx.lineTo(rightX, botY);
    ctx.lineTo(w * 0.60, botY);
    ctx.moveTo(w * 0.40, botY);
    ctx.lineTo(leftX, botY);
    ctx.lineTo(leftX, topY);
    ctx.stroke();

    // Battery on left wire (or shorted bypass in decay mode)
    const batY = (topY + botY) / 2;
    if (state.mode === 'growth') {
      ctx.fillStyle = '#030712';
      ctx.fillRect(leftX - 18, batY - 20, 36, 40);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(leftX - 16, batY - 8); ctx.lineTo(leftX + 16, batY - 8); ctx.stroke();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(leftX - 9, batY + 8); ctx.lineTo(leftX + 9, batY + 8); ctx.stroke();
      ctx.fillStyle = '#a7f3d0';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText('E = ' + state.E + 'V', leftX + 22, batY + 4);
    } else {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Battery Bypassed', leftX + 12, batY + 4);
    }

    // Resistor on bottom wire
    const rx1 = w * 0.40, rx2 = w * 0.60;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(rx1, botY);
    const zigs = 6;
    for (let k = 1; k < zigs; k++) {
      const zx = rx1 + (k / zigs) * (rx2 - rx1);
      const zy = botY + (k % 2 === 0 ? -9 : 9);
      ctx.lineTo(zx, zy);
    }
    ctx.lineTo(rx2, botY);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = '600 11.5px "IBM Plex Mono", monospace';
    ctx.fillText('R = ' + state.R.toFixed(1) + 'Ω (V_R = ' + (state.I * state.R).toFixed(1) + 'V)', rx1 - 10, botY + 26);

    // Solenoid Coil on top wire (x: 0.40w to 0.64w)
    const sx1 = w * 0.40, sx2 = w * 0.64;
    const loops = 7;
    const loopW = (sx2 - sx1) / loops;

    // Magnetic flux field lines inside solenoid
    if (state.showFlux && iRatio > 0.02) {
      const lineCount = Math.max(1, Math.round(iRatio * 5));
      for (let li = 0; li < lineCount; li++) {
        const offset = (li - (lineCount - 1) / 2) * 7;
        ctx.strokeStyle = 'rgba(56, 189, 248, ' + (0.25 + iRatio * 0.65) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sx1 - 22, topY + offset);
        ctx.lineTo(sx2 + 22, topY + offset);
        ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('B ∝ I (' + (iRatio * 100).toFixed(0) + '% max flux)', sx1 + 14, topY - 34);
    }

    // Glowing solenoid coils
    ctx.strokeStyle = iRatio > 0.5 ? '#38bdf8' : '#818cf8';
    ctx.lineWidth = 3;
    for (let i = 0; i < loops; i++) {
      const cx = sx1 + (i + 0.5) * loopW;
      ctx.beginPath();
      ctx.ellipse(cx, topY, loopW * 0.52, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Inductor Polarity & Back EMF Indicator
    if (state.showPol && emf > 0.2) {
      const leftPos = state.mode === 'growth';
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      ctx.fillStyle = leftPos ? '#fb7185' : '#34d399';
      ctx.fillText(leftPos ? '+' : '−', sx1 - 16, topY - 22);
      ctx.fillStyle = leftPos ? '#34d399' : '#fb7185';
      ctx.fillText(leftPos ? '−' : '+', sx2 + 8, topY - 22);
      ctx.fillStyle = '#fda4af';
      ctx.font = '600 11.5px "IBM Plex Mono", monospace';
      ctx.fillText('ε_L = ' + emf.toFixed(1) + ' V', sx1 + 42, topY + 40);
    }

    // Animated current charge dots moving clockwise
    const count = 14;
    for (let k = 0; k < count; k++) {
      const p = (state.chargePhase + k / count) % 1;
      let cx, cy;
      if (p < 0.35) { cx = leftX + (p / 0.35) * (rightX - leftX); cy = topY; }
      else if (p < 0.5) { cx = rightX; cy = topY + ((p - 0.35) / 0.15) * (botY - topY); }
      else if (p < 0.85) { cx = rightX - ((p - 0.5) / 0.35) * (rightX - leftX); cy = botY; }
      else { cx = leftX; cy = botY - ((p - 0.85) / 0.15) * (botY - topY); }

      ctx.fillStyle = 'rgba(56, 189, 248, ' + (0.2 + 0.8 * iRatio) + ')';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const pad = 38, gw = w - pad * 2, oy = h - 26, gh = h - 54;
    gctx.strokeStyle = 'rgba(148,163,184,0.25)';
    gctx.beginPath();
    gctx.moveTo(pad, oy); gctx.lineTo(pad + gw, oy);
    gctx.moveTo(pad, oy); gctx.lineTo(pad, oy - gh);
    gctx.stroke();

    const Imax = Math.max(0.1, state.E / state.R);
    const Umax = Math.max(0.1, 0.5 * state.L * Imax * Imax);

    if (state.history.length > 1) {
      // Current curve (cyan)
      gctx.strokeStyle = '#38bdf8';
      gctx.lineWidth = 2.4;
      gctx.beginPath();
      state.history.forEach((pt, idx) => {
        const x = pad + (idx / 219) * gw;
        const y = oy - (pt.I / Imax) * (gh - 8);
        if (idx === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      });
      gctx.stroke();

      // Back EMF curve (rose)
      gctx.strokeStyle = '#f43f5e';
      gctx.lineWidth = 2;
      gctx.beginPath();
      state.history.forEach((pt, idx) => {
        const x = pad + (idx / 219) * gw;
        const y = oy - (pt.emf / state.E) * (gh - 8);
        if (idx === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      });
      gctx.stroke();

      // Magnetic Energy curve (emerald)
      gctx.strokeStyle = '#10b981';
      gctx.lineWidth = 2;
      gctx.beginPath();
      state.history.forEach((pt, idx) => {
        const x = pad + (idx / 219) * gw;
        const y = oy - (pt.U / Umax) * (gh - 8);
        if (idx === 0) gctx.moveTo(x, y); else gctx.lineTo(x, y);
      });
      gctx.stroke();
    }

    gctx.fillStyle = '#38bdf8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('I(t) / I_max', pad + 10, 20);
    gctx.fillStyle = '#f43f5e';
    gctx.fillText('|ε_L(t)| / E', pad + 100, 20);
    gctx.fillStyle = '#10b981';
    gctx.fillText('U_B(t) / U_max', pad + 190, 20);

    gctx.restore();
  }

  let last = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (state.playing) step(dt);
    updateReadouts();
    drawSim();
    drawGraph();
    requestAnimationFrame(loop);
  }

  const msgs = {
    1: 'Stage 1: Closing the switch tries to raise I(t). Changing flux Φ = LI induces a Back EMF ε_L = −L(dI/dt) opposing the battery!',
    2: 'Stage 2: Larger L or smaller R increases time constant τ = L/R, slowing current buildup and storing more magnetic energy U = ½LI².',
    3: 'Stage 3: JEE Trap! At t = 0⁺, I = 0 and |ε_L| = E (open switch). As t → ∞, dI/dt → 0 and |ε_L| → 0 (ideal short wire)!'
  };

  function setStage(n) {
    state.stage = n;
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    document.getElementById('stageExplain').textContent = msgs[n];
    if (n === 1) { state.L = 4.0; state.R = 8.0; state.E = 24; }
    if (n === 2) { state.L = 8.0; state.R = 6.0; state.E = 30; }
    if (n === 3) { state.L = 6.0; state.R = 4.0; state.E = 24; }
    document.getElementById('slL').value = state.L;
    document.getElementById('slR').value = state.R;
    document.getElementById('slE').value = state.E;
    resetSim(false);
  }

  document.getElementById('modeGrowth').onclick = () => { state.mode = 'growth'; resetSim(true); };
  document.getElementById('modeDecay').onclick = () => { state.mode = 'decay'; resetSim(true); };
  document.getElementById('st1').onclick = () => setStage(1);
  document.getElementById('st2').onclick = () => setStage(2);
  document.getElementById('st3').onclick = () => setStage(3);
  document.getElementById('slL').oninput = (e) => { state.L = parseFloat(e.target.value); };
  document.getElementById('slR').oninput = (e) => { state.R = parseFloat(e.target.value); };
  document.getElementById('slE').oninput = (e) => { state.E = parseInt(e.target.value, 10); };
  document.getElementById('chkFlux').onchange = (e) => { state.showFlux = e.target.checked; };
  document.getElementById('chkPol').onchange = (e) => { state.showPol = e.target.checked; };
  document.getElementById('btnPlay').onclick = (e) => { state.playing = !state.playing; e.target.textContent = state.playing ? 'Pause' : 'Play'; };
  document.getElementById('btnReset').onclick = () => resetSim(true);
  document.getElementById('btnNotes').onclick = () => document.getElementById('notesDrawer').classList.toggle('open');

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
