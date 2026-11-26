export const PHOTOELECTRIC_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Photoelectric Effect &amp; Stopping Potential Lab — JEE Advanced</title>
<style>
  :root {
    --bg: #060a14;
    --glass: rgba(15, 23, 42, 0.68);
    --glass-border: rgba(148, 163, 184, 0.16);
    --text: #e2e8f0;
    --muted: #94a3b8;
    --cyan: #38bdf8;
    --emerald: #10b981;
    --amber: #f59e0b;
    --rose: #f43f5e;
    --violet: #a78bfa;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background:
      radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.12), transparent 40%),
      radial-gradient(circle at 85% 20%, rgba(167, 139, 250, 0.10), transparent 42%),
      radial-gradient(circle at 50% 90%, rgba(16, 185, 129, 0.08), transparent 45%),
      var(--bg);
    color: var(--text);
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    padding: 16px;
    line-height: 1.5;
  }
  .shell {
    max-width: 1360px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .glass {
    background: var(--glass);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    box-shadow: 0 20px 50px rgba(2, 6, 23, 0.55);
  }
  .topbar {
    padding: 14px 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .title-block h1 {
    font-size: 1.15rem;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: #f8fafc;
  }
  .meta {
    font-size: 0.78rem;
    color: var(--muted);
    margin-top: 2px;
  }
  .top-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  button {
    font-family: inherit;
    cursor: pointer;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: rgba(30, 41, 59, 0.72);
    color: #f1f5f9;
    padding: 7px 14px;
    border-radius: 10px;
    font-size: 0.82rem;
    font-weight: 600;
    transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
    white-space: nowrap;
  }
  button:hover { background: rgba(51, 65, 85, 0.85); border-color: rgba(56, 189, 248, 0.45); }
  button:active { transform: scale(0.98); }
  button.primary {
    background: linear-gradient(135deg, #0284c7, #2563eb);
    border-color: rgba(56, 189, 248, 0.55);
    color: #ffffff;
  }
  button.active-tab {
    background: rgba(56, 189, 248, 0.18);
    border-color: rgba(56, 189, 248, 0.65);
    color: #e0f2fe;
  }
  .workspace {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr);
    gap: 14px;
    align-items: start;
  }
  @media (max-width: 980px) {
    .workspace { grid-template-columns: 1fr; }
  }
  .stage-col {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .canvas-card {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .canvas-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.82rem;
    color: var(--muted);
  }
  .status-readout {
    font-family: "IBM Plex Mono", ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 0.78rem;
    color: #e2e8f0;
  }
  .stage-canvas-wrap {
    position: relative;
    width: 100%;
    height: 360px;
    border-radius: 12px;
    overflow: hidden;
    background: radial-gradient(circle at 50% 45%, rgba(15, 23, 42, 0.9), #030712);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }
  .graph-canvas-wrap {
    position: relative;
    width: 100%;
    height: 215px;
    border-radius: 12px;
    overflow: hidden;
    background: rgba(3, 7, 18, 0.75);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }
  canvas { display: block; width: 100%; height: 100%; }
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }
  @media (max-width: 640px) {
    .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  .kpi {
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.55);
    border: 1px solid rgba(148, 163, 184, 0.12);
  }
  .kpi-label { font-size: 0.72rem; color: var(--muted); }
  .kpi-val {
    font-family: "IBM Plex Mono", ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
    font-size: 1rem;
    font-weight: 600;
    margin-top: 2px;
    color: #f8fafc;
  }
  .controls-col {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .section-title {
    font-size: 0.85rem;
    font-weight: 700;
    color: #f8fafc;
    margin-bottom: 6px;
  }
  .stage-btns {
    display: grid;
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .stage-btns button {
    text-align: left;
    padding: 8px 11px;
    font-size: 0.79rem;
    white-space: normal;
  }
  .callout {
    padding: 11px 12px;
    border-radius: 12px;
    background: rgba(14, 165, 233, 0.08);
    border: 1px solid rgba(56, 189, 248, 0.24);
    font-size: 0.81rem;
    color: #e0f2fe;
  }
  .slider-group {
    display: flex;
    flex-direction: column;
    gap: 11px;
  }
  .slider-row label {
    display: flex;
    justify-content: space-between;
    font-size: 0.8rem;
    margin-bottom: 4px;
    color: #cbd5e1;
  }
  .slider-row span.val {
    font-family: "IBM Plex Mono", ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
    color: var(--cyan);
    font-weight: 600;
  }
  input[type="range"] {
    width: 100%;
    accent-color: #38bdf8;
    cursor: pointer;
  }
  select {
    width: 100%;
    padding: 8px 10px;
    border-radius: 10px;
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.24);
    color: #f8fafc;
    font-family: inherit;
    font-size: 0.82rem;
  }
  .toggles {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 0.78rem;
    color: #cbd5e1;
  }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .drawer {
    display: none;
    padding: 16px 20px;
    flex-direction: column;
    gap: 12px;
  }
  .drawer.open { display: flex; }
  .formula-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 10px;
  }
  .formula-box {
    padding: 12px;
    border-radius: 12px;
    background: rgba(15, 23, 42, 0.55);
    border: 1px solid rgba(148, 163, 184, 0.14);
  }
  .formula-eq {
    font-family: "Lora", Georgia, serif;
    font-style: italic;
    font-size: 1.02rem;
    color: #38bdf8;
    margin: 4px 0;
  }
  .trap-list {
    display: grid;
    gap: 8px;
    font-size: 0.82rem;
    color: #cbd5e1;
    padding-left: 18px;
  }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div class="title-block">
      <h1>Photoelectric Effect &amp; Stopping Potential Lab</h1>
      <div class="meta">Physics · Quantum &amp; Modern Physics · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnStep">Step</button>
      <button id="btnSpeed">Speed: 1x</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Core Equations &amp; Derivations (hc ≈ 1240 eV·nm)</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Einstein's Photoelectric Equation</div>
        <div class="formula-eq">K_max = hν − φ = (hc / λ) − φ</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Emission occurs only if photon energy E = hc/λ &ge; work function φ (or λ &le; λ₀).</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Stopping Potential Relation</div>
        <div class="formula-eq">e V₀ = K_max = hν − hν₀</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Collector voltage V = −V₀ turns around even the fastest photoelectron just before reaching the anode.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Saturation Current &amp; Intensity</div>
        <div class="formula-eq">I_sat = η · e · (I_beam · A / hν)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">For fixed λ &lt; λ₀, doubling intensity doubles photon flux and doubles I_sat, leaving V₀ unchanged!</div>
      </div>
    </div>
    <div class="section-title" style="margin-top:4px;">Common IIT JEE Advanced Traps</div>
    <ul class="trap-list">
      <li><strong>Intensity vs Wavelength Trap:</strong> If Intensity is kept constant while λ decreases, each photon carries MORE energy (hc/λ), so photon count per second (P / hν) actually DECREASES — lowering saturation current!</li>
      <li><strong>Kinetic Energy Spread:</strong> Not every ejected electron has K_max; inner-shell electrons lose energy in collisions, so 0 &le; K &le; (hν − φ).</li>
      <li><strong>Slope of K_max vs ν:</strong> The slope equals Planck's constant h (or h/e for V₀ vs ν), completely independent of the cathode metal!</li>
    </ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Evacuated Quartz Phototube &amp; Electric Field Chamber</span>
          <span class="status-readout" id="stateBadge">● EMISSION ACTIVE</span>
        </div>
        <div class="stage-canvas-wrap">
          <canvas id="simCanvas"></canvas>
        </div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Photon Energy (hν)</div><div class="kpi-val" id="kpiEph">0.00 eV</div></div>
          <div class="kpi"><div class="kpi-label">Max Kinetic (K_max)</div><div class="kpi-val" id="kpiKmax">0.00 eV</div></div>
          <div class="kpi"><div class="kpi-label">Stopping Voltage (V₀)</div><div class="kpi-val" id="kpiVstop">0.00 V</div></div>
          <div class="kpi"><div class="kpi-label">Photocurrent (I)</div><div class="kpi-val" id="kpiCurr">0.00 μA</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Synchronized I–V Characteristic &amp; K_max vs Frequency Graph</span>
          <span class="status-readout" id="slopeInfo">Slope (V₀ vs ν) = h/e = 4.14 × 10⁻¹⁵ V·s</span>
        </div>
        <div class="graph-canvas-wrap">
          <canvas id="graphCanvas"></canvas>
        </div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages (Step-by-Step)</div>
        <div class="stage-btns">
          <button id="stage1" class="active-tab">1. Threshold Frequency &amp; Work Function (φ)</button>
          <button id="stage2">2. Intensity vs Saturation Current</button>
          <button id="stage3">3. Stopping Potential &amp; Parabolic Turnaround</button>
        </div>
      </div>

      <div class="callout" id="stageExplain">
        Stage 1: Photons of energy E = hc/λ strike the cathode. If E &lt; φ, zero electrons escape regardless of intensity!
      </div>

      <div class="slider-group">
        <div class="slider-row">
          <label for="metalSelect">Cathode Target Metal (Work Function φ)</label>
          <select id="metalSelect">
            <option value="2.14">Cesium (Cs) — φ = 2.14 eV (λ₀ = 579 nm)</option>
            <option value="2.28">Sodium (Na) — φ = 2.28 eV (λ₀ = 544 nm)</option>
            <option value="4.30">Zinc (Zn) — φ = 4.30 eV (λ₀ = 288 nm)</option>
            <option value="5.65">Platinum (Pt) — φ = 5.65 eV (λ₀ = 219 nm)</option>
          </select>
        </div>

        <div class="slider-row">
          <label>Wavelength (λ) <span class="val" id="lblLambda">400 nm</span></label>
          <input id="slLambda" type="range" min="180" max="700" step="2" value="400" />
        </div>

        <div class="slider-row">
          <label>Light Intensity (I_light) <span class="val" id="lblIntensity">65 %</span></label>
          <input id="slIntensity" type="range" min="10" max="100" step="1" value="65" />
        </div>

        <div class="slider-row">
          <label>Collector Potential (V) <span class="val" id="lblVoltage">+1.50 V</span></label>
          <input id="slVoltage" type="range" min="-5.0" max="5.0" step="0.05" value="1.5" />
        </div>
      </div>

      <div class="toggles">
        <label><input type="checkbox" id="chkField" checked /> Show E-Field Vectors</label>
        <label><input type="checkbox" id="chkTrails" checked /> Electron Trails</label>
      </div>
    </div>
  </div>
</div>

<script>
(() => {
  const simCanvas = document.getElementById('simCanvas');
  const graphCanvas = document.getElementById('graphCanvas');
  const ctx = simCanvas.getContext('2d');
  const gctx = graphCanvas.getContext('2d');

  const state = {
    playing: true,
    speed: 1,
    stage: 1,
    phi: 2.14,
    lambda: 400,
    intensity: 65,
    voltage: 1.5,
    showField: true,
    showTrails: true,
    photons: [],
    electrons: [],
    photonTimer: 0,
    time: 0
  };

  function wavelengthToColor(nm) {
    if (nm < 380) return '#a855f7';
    if (nm < 440) return '#818cf8';
    if (nm < 490) return '#38bdf8';
    if (nm < 540) return '#10b981';
    if (nm < 580) return '#eab308';
    if (nm < 620) return '#f97316';
    return '#f43f5e';
  }

  function resizeCanvas(c) {
    const rect = c.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(300, Math.floor(rect.width * dpr));
    c.height = Math.max(180, Math.floor(rect.height * dpr));
    return { w: rect.width, h: rect.height, dpr };
  }

  let simDims = resizeCanvas(simCanvas);
  let graphDims = resizeCanvas(graphCanvas);
  window.addEventListener('resize', () => {
    simDims = resizeCanvas(simCanvas);
    graphDims = resizeCanvas(graphCanvas);
  });

  function physicsSnapshot() {
    const Eph = 1240 / state.lambda;
    const Kmax = Math.max(0, Eph - state.phi);
    const Vstop = Kmax;
    const emitting = Eph >= state.phi;
    const freqFactor = Math.max(0.35, state.lambda / 400);
    const satCurrent = emitting ? (state.intensity * 0.45 * freqFactor) : 0;
    let current = 0;
    if (emitting) {
      if (state.voltage >= 0) {
        current = satCurrent * (1 - 0.14 * Math.exp(-state.voltage * 1.4));
      } else if (state.voltage > -Vstop && Vstop > 0.001) {
        const ratio = 1 + state.voltage / Vstop;
        current = satCurrent * Math.pow(Math.max(0, ratio), 1.35);
      } else {
        current = 0;
      }
    }
    return { Eph, Kmax, Vstop, emitting, satCurrent, current };
  }

  function updateUI() {
    const p = physicsSnapshot();
    document.getElementById('lblLambda').textContent = state.lambda + ' nm';
    document.getElementById('lblIntensity').textContent = state.intensity + ' %';
    document.getElementById('lblVoltage').textContent = (state.voltage >= 0 ? '+' : '') + state.voltage.toFixed(2) + ' V';

    document.getElementById('kpiEph').textContent = p.Eph.toFixed(2) + ' eV';
    document.getElementById('kpiKmax').textContent = p.Kmax.toFixed(2) + ' eV';
    document.getElementById('kpiVstop').textContent = p.Vstop.toFixed(2) + ' V';
    document.getElementById('kpiCurr').textContent = p.current.toFixed(2) + ' μA';

    const badge = document.getElementById('stateBadge');
    if (!p.emitting) {
      badge.textContent = '▲ BELOW THRESHOLD (hν < φ)';
      badge.style.color = '#fb7185';
    } else if (state.voltage <= -p.Vstop && p.Vstop > 0) {
      badge.textContent = '◆ CUTOFF REACHED (V ≤ −V₀)';
      badge.style.color = '#fbbf24';
    } else {
      badge.textContent = '● PHOTOEMISSION ACTIVE';
      badge.style.color = '#34d399';
    }
  }

  function spawnPhoton(w, h) {
    const cathodeX = w * 0.18;
    const targetY = h * 0.25 + Math.random() * (h * 0.50);
    const startX = cathodeX + 210;
    const startY = 26;
    const dx = cathodeX + 10 - startX;
    const dy = targetY - startY;
    const len = Math.hypot(dx, dy);
    const spd = 340;
    state.photons.push({
      x: startX,
      y: startY,
      vx: (dx / len) * spd,
      vy: (dy / len) * spd,
      targetX: cathodeX + 10,
      color: wavelengthToColor(state.lambda)
    });
  }

  function spawnElectron(x, y, Kmax) {
    const kFrac = 0.25 + 0.75 * Math.random();
    const ke = Kmax * kFrac;
    const speedScale = 145 * Math.sqrt(Math.max(0.05, ke));
    const angle = (Math.random() - 0.5) * 0.36;
    state.electrons.push({
      x,
      y,
      vx: speedScale * Math.cos(angle),
      vy: speedScale * Math.sin(angle),
      ke,
      trail: []
    });
  }

  function stepSimulation(dt) {
    const { w, h } = simDims;
    const cathodeX = w * 0.18;
    const anodeX = w * 0.82;
    const chamberDist = Math.max(120, anodeX - cathodeX);
    const p = physicsSnapshot();

    const spawnRate = 5 + (state.intensity / 100) * 28;
    state.photonTimer += dt * spawnRate;
    while (state.photonTimer >= 1) {
      state.photonTimer -= 1;
      spawnPhoton(w, h);
    }

    for (let i = state.photons.length - 1; i >= 0; i--) {
      const ph = state.photons[i];
      ph.x += ph.vx * dt;
      ph.y += ph.vy * dt;
      if (ph.x <= ph.targetX) {
        if (p.emitting && Math.random() < 0.85) {
          spawnElectron(cathodeX + 14, ph.y, p.Kmax);
        }
        state.photons.splice(i, 1);
      }
    }

    // Acceleration from electric field: a_x proportional to Collector Voltage
    // Calibrated so stopping condition matches Kmax == e * |V| across chamberDist
    const scaleAccel = (145 * 145) / (2 * chamberDist);
    const ax = state.voltage * scaleAccel;

    for (let i = state.electrons.length - 1; i >= 0; i--) {
      const e = state.electrons[i];
      e.trail.push({ x: e.x, y: e.y });
      if (e.trail.length > 14) e.trail.shift();

      e.vx += ax * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;

      if (e.y < h * 0.17 || e.y > h * 0.83) {
        e.vy *= -0.7;
        e.y = Math.max(h * 0.17, Math.min(h * 0.83, e.y));
      }
      if (e.x >= anodeX - 8 || e.x <= cathodeX + 8) {
        state.electrons.splice(i, 1);
      }
    }
    state.time += dt;
  }

  function drawSim() {
    const { w, h, dpr } = simDims;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const cathodeX = w * 0.18;
    const anodeX = w * 0.82;
    const tubeTop = h * 0.15;
    const tubeBot = h * 0.85;
    const p = physicsSnapshot();

    // Quartz vacuum tube outline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cathodeX - 24, tubeTop, (anodeX - cathodeX) + 48, tubeBot - tubeTop, 28);
    ctx.stroke();

    // Subtle E-field background arrows
    if (state.showField && Math.abs(state.voltage) > 0.05) {
      const dir = state.voltage > 0 ? 1 : -1;
      const alpha = Math.min(0.42, 0.08 + Math.abs(state.voltage) * 0.07);
      ctx.strokeStyle = state.voltage > 0
        ? 'rgba(16, 185, 129, ' + alpha + ')'
        : 'rgba(244, 63, 94, ' + alpha + ')';
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 1.4;
      for (let row = 0; row < 3; row++) {
        const y = h * (0.30 + row * 0.20);
        const x1 = w * 0.36;
        const x2 = w * 0.64;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        const tipX = dir > 0 ? x2 : x1;
        ctx.beginPath();
        ctx.moveTo(tipX, y);
        ctx.lineTo(tipX - dir * 8, y - 4);
        ctx.lineTo(tipX - dir * 8, y + 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        state.voltage > 0 ? 'Accelerating E-Field (Helps electrons reach Anode)' : 'Retarding E-Field (Pushes electrons back toward Cathode)',
        w * 0.5 - 145,
        tubeTop + 20
      );
    }

    // Cathode plate
    const beamColor = wavelengthToColor(state.lambda);
    const cathGrad = ctx.createLinearGradient(cathodeX - 8, 0, cathodeX + 10, 0);
    cathGrad.addColorStop(0, '#475569');
    cathGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = cathGrad;
    ctx.fillRect(cathodeX - 6, h * 0.22, 16, h * 0.56);

    // Anode plate
    ctx.fillStyle = state.voltage >= 0 ? '#38bdf8' : '#fb7185';
    ctx.fillRect(anodeX - 8, h * 0.22, 12, h * 0.56);

    // Labels
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Cathode (−)', cathodeX - 30, tubeBot + 20);
    ctx.fillText('φ = ' + state.phi.toFixed(2) + ' eV', cathodeX - 28, tubeBot + 35);
    ctx.fillText('Collector (' + (state.voltage >= 0 ? '+' : '') + state.voltage.toFixed(2) + 'V)', anodeX - 42, tubeBot + 20);

    // Light source aperture
    ctx.fillStyle = beamColor;
    ctx.beginPath();
    ctx.arc(cathodeX + 210, 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.fillText('λ=' + state.lambda + 'nm (' + p.Eph.toFixed(2) + 'eV)', cathodeX + 226, 26);

    // Photons (wavy glowing packets)
    for (const ph of state.photons) {
      ctx.save();
      ctx.strokeStyle = ph.color;
      ctx.fillStyle = ph.color;
      ctx.shadowColor = ph.color;
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const ang = Math.atan2(ph.vy, ph.vx);
      ctx.translate(ph.x, ph.y);
      ctx.rotate(ang);
      for (let s = -14; s <= 0; s += 2) {
        const wy = Math.sin((s + state.time * 40) * 0.55) * 4;
        if (s === -14) ctx.moveTo(s, wy);
        else ctx.lineTo(s, wy);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Electrons + trails
    for (const e of state.electrons) {
      if (state.showTrails && e.trail.length > 1) {
        ctx.beginPath();
        for (let k = 0; k < e.trail.length; k++) {
          if (k === 0) ctx.moveTo(e.trail[k].x, e.trail[k].y);
          else ctx.lineTo(e.trail[k].x, e.trail[k].y);
        }
        ctx.strokeStyle = e.vx >= 0 ? 'rgba(56, 189, 248, 0.38)' : 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.save();
      ctx.fillStyle = e.vx >= 0 ? '#38bdf8' : '#fbbf24';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Stage 3 educational overlay
    if (state.stage === 3 && p.emitting && state.voltage < 0) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.beginPath();
      ctx.roundRect(w * 0.27, h * 0.72, w * 0.46, 36, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Amber electrons are reversing mid-flight because K < e|V|!', w * 0.29, h * 0.72 + 22);
    }

    ctx.restore();
  }

  function drawGraphs() {
    const { w, h, dpr } = graphDims;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const pad = 34;
    const midX = w * 0.52;
    const p = physicsSnapshot();

    // Left plot: I vs V
    const g1W = midX - pad - 18;
    const g1H = h - pad * 1.7;
    const ox1 = pad + 12;
    const oy1 = h - pad;

    gctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    gctx.lineWidth = 1;
    // Axes
    const zeroX1 = ox1 + g1W * 0.5;
    gctx.beginPath();
    gctx.moveTo(ox1, oy1);
    gctx.lineTo(ox1 + g1W, oy1);
    gctx.moveTo(zeroX1, oy1);
    gctx.lineTo(zeroX1, oy1 - g1H);
    gctx.stroke();

    gctx.fillStyle = '#94a3b8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('Photocurrent I vs Voltage V', ox1, 18);
    gctx.fillText('−5V', ox1 - 6, oy1 + 14);
    gctx.fillText('0V', zeroX1 - 6, oy1 + 14);
    gctx.fillText('+5V', ox1 + g1W - 14, oy1 + 14);

    // Draw I-V curve
    const maxI = 48;
    if (p.emitting) {
      gctx.strokeStyle = '#38bdf8';
      gctx.lineWidth = 2.4;
      gctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const v = -5 + (i / 80) * 10;
        let cur = 0;
        if (v >= 0) cur = p.satCurrent * (1 - 0.14 * Math.exp(-v * 1.4));
        else if (v > -p.Vstop && p.Vstop > 0.001) cur = p.satCurrent * Math.pow(1 + v / p.Vstop, 1.35);
        const px = ox1 + ((v + 5) / 10) * g1W;
        const py = oy1 - (cur / maxI) * (g1H - 12);
        if (i === 0) gctx.moveTo(px, py);
        else gctx.lineTo(px, py);
      }
      gctx.stroke();
    }

    // Current operating point on I-V
    const curX = ox1 + ((state.voltage + 5) / 10) * g1W;
    const curY = oy1 - (p.current / maxI) * (g1H - 12);
    gctx.fillStyle = '#10b981';
    gctx.beginPath();
    gctx.arc(curX, curY, 5, 0, Math.PI * 2);
    gctx.fill();

    // Right plot: K_max vs Frequency (ν in 10^14 Hz)
    const ox2 = midX + 34;
    const g2W = w - ox2 - 22;
    const oy2 = oy1;
    gctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    gctx.beginPath();
    gctx.moveTo(ox2, oy2);
    gctx.lineTo(ox2 + g2W, oy2);
    gctx.moveTo(ox2, oy2);
    gctx.lineTo(ox2, oy2 - g1H);
    gctx.stroke();

    gctx.fillStyle = '#94a3b8';
    gctx.fillText('K_max (eV) vs Frequency ν (10¹⁴ Hz)', ox2, 18);

    // ν range: 4 to 17 (x 10^14 Hz), Kmax range: 0 to 6 eV
    const nuMin = 4, nuMax = 17;
    const nuZero = state.phi / 0.4135; // since h*10^14 / e ≈ 0.4135 eV
    gctx.strokeStyle = '#a78bfa';
    gctx.lineWidth = 2.4;
    gctx.beginPath();
    const startNu = Math.max(nuMin, nuZero);
    if (startNu < nuMax) {
      const xA = ox2 + ((startNu - nuMin) / (nuMax - nuMin)) * g2W;
      const yA = oy2 - (Math.max(0, startNu * 0.4135 - state.phi) / 6) * (g1H - 12);
      const xB = ox2 + g2W;
      const yB = oy2 - (Math.max(0, nuMax * 0.4135 - state.phi) / 6) * (g1H - 12);
      gctx.moveTo(xA, yA);
      gctx.lineTo(xB, yB);
      gctx.stroke();
    }

    // Current frequency point
    const nuNow = 3000 / state.lambda; // c/lambda in 10^14 Hz
    const clampedNu = Math.max(nuMin, Math.min(nuMax, nuNow));
    const px2 = ox2 + ((clampedNu - nuMin) / (nuMax - nuMin)) * g2W;
    const py2 = oy2 - (Math.min(6, p.Kmax) / 6) * (g1H - 12);
    gctx.fillStyle = wavelengthToColor(state.lambda);
    gctx.beginPath();
    gctx.arc(px2, py2, 5.5, 0, Math.PI * 2);
    gctx.fill();

    gctx.restore();
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000) * state.speed;
    lastTs = ts;
    if (state.playing) {
      stepSimulation(dt);
    }
    drawSim();
    drawGraphs();
    requestAnimationFrame(loop);
  }

  // Controls binding
  const stageDescriptions = {
    1: 'Stage 1: Photons of energy E = hc/λ strike the cathode. If E < φ, zero electrons escape regardless of intensity!',
    2: 'Stage 2: When λ < λ₀, increasing Light Intensity increases photon flux → higher Saturation Current, while K_max and V₀ stay constant.',
    3: 'Stage 3: Negative Collector Voltage creates a retarding field. Electrons with K < e|V| reverse in parabolic paths; at V = −V₀ current drops to 0.'
  };

  function setStage(num) {
    state.stage = num;
    ['stage1', 'stage2', 'stage3'].forEach((id, idx) => {
      document.getElementById(id).classList.toggle('active-tab', idx + 1 === num);
    });
    document.getElementById('stageExplain').textContent = stageDescriptions[num];
    if (num === 1) { state.voltage = 1.5; state.lambda = 590; state.phi = 2.28; document.getElementById('metalSelect').value = '2.28'; }
    if (num === 2) { state.voltage = 3.0; state.lambda = 380; state.intensity = 90; }
    if (num === 3) { state.lambda = 320; state.phi = 2.14; document.getElementById('metalSelect').value = '2.14'; state.voltage = -1.45; }
    document.getElementById('slLambda').value = state.lambda;
    document.getElementById('slIntensity').value = state.intensity;
    document.getElementById('slVoltage').value = state.voltage;
    updateUI();
  }

  document.getElementById('stage1').onclick = () => setStage(1);
  document.getElementById('stage2').onclick = () => setStage(2);
  document.getElementById('stage3').onclick = () => setStage(3);

  document.getElementById('metalSelect').onchange = (e) => {
    state.phi = parseFloat(e.target.value);
    updateUI();
  };
  document.getElementById('slLambda').oninput = (e) => {
    state.lambda = parseInt(e.target.value, 10);
    updateUI();
  };
  document.getElementById('slIntensity').oninput = (e) => {
    state.intensity = parseInt(e.target.value, 10);
    updateUI();
  };
  document.getElementById('slVoltage').oninput = (e) => {
    state.voltage = parseFloat(e.target.value);
    updateUI();
  };
  document.getElementById('chkField').onchange = (e) => { state.showField = e.target.checked; };
  document.getElementById('chkTrails').onchange = (e) => { state.showTrails = e.target.checked; };

  document.getElementById('btnPlay').onclick = (e) => {
    state.playing = !state.playing;
    e.target.textContent = state.playing ? 'Pause' : 'Play';
  };
  document.getElementById('btnStep').onclick = () => {
    state.playing = false;
    document.getElementById('btnPlay').textContent = 'Play';
    stepSimulation(0.033);
  };
  const speeds = [0.25, 0.5, 1, 2];
  let spdIdx = 2;
  document.getElementById('btnSpeed').onclick = (e) => {
    spdIdx = (spdIdx + 1) % speeds.length;
    state.speed = speeds[spdIdx];
    e.target.textContent = 'Speed: ' + state.speed + 'x';
  };
  document.getElementById('btnReset').onclick = () => {
    state.photons = [];
    state.electrons = [];
    setStage(1);
    state.lambda = 400;
    document.getElementById('slLambda').value = 400;
    updateUI();
  };
  document.getElementById('btnNotes').onclick = () => {
    document.getElementById('notesDrawer').classList.toggle('open');
  };

  updateUI();
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
