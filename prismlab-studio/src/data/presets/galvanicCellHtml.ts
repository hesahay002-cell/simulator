export const GALVANIC_CELL_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Galvanic Cell &amp; Nernst Equation Lab — JEE Advanced</title>
<style>
  :root { --bg: #060a14; --glass: rgba(15, 23, 42, 0.68); --border: rgba(148,163,184,0.16); --text: #e2e8f0; --muted: #94a3b8; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    background: radial-gradient(circle at 15% 20%, rgba(245,158,11,0.12), transparent 42%),
                radial-gradient(circle at 85% 25%, rgba(56,189,248,0.13), transparent 42%), var(--bg);
    color: var(--text); font-family: "Plus Jakarta Sans", system-ui, sans-serif; padding: 16px;
  }
  .shell { max-width: 1360px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  .glass { background: var(--glass); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); border: 1px solid var(--border); border-radius: 16px; box-shadow: 0 20px 50px rgba(2,6,23,0.55); }
  .topbar { padding: 14px 20px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .topbar h1 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; }
  .meta { font-size: 0.78rem; color: var(--muted); }
  .top-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button { font-family: inherit; cursor: pointer; border: 1px solid rgba(148,163,184,0.22); background: rgba(30,41,59,0.72); color: #f1f5f9; padding: 7px 14px; border-radius: 10px; font-size: 0.82rem; font-weight: 600; white-space: nowrap; }
  button.primary { background: linear-gradient(135deg, #d97706, #0284c7); border-color: rgba(251,191,36,0.5); }
  button.active-tab { background: rgba(245,158,11,0.18); border-color: rgba(251,191,36,0.65); color: #fef3c7; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #e2e8f0; }
  .stage-wrap { height: 350px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); }
  .graph-wrap { height: 205px; border-radius: 12px; overflow: hidden; background: rgba(3,7,18,0.75); border: 1px solid rgba(148,163,184,0.14); }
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
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(245,158,11,0.1); border: 1px solid rgba(251,191,36,0.28); font-size: 0.81rem; color: #fef3c7; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: #fbbf24; font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #f59e0b; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 10px; }
  .drawer.open { display: flex; }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; color: #fbbf24; font-size: 1rem; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Daniel Galvanic Cell &amp; Nernst Equation Lab</h1>
      <div class="meta">Chemistry · Electrochemistry · IIT JEE Advanced</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause Ion Flow</button>
      <button id="btnReset">Reset 1M Standard</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Nernst Equation &amp; Thermodynamics (Zn | Zn²⁺ || Cu²⁺ | Cu)</div>
    <div class="formula-eq">E_cell = E°_cell − (2.303 RT / nF) log₁₀([Zn²⁺] / [Cu²⁺]) &nbsp;&nbsp;|&nbsp;&nbsp; ΔG = −n F E_cell &nbsp;&nbsp;|&nbsp;&nbsp; E°_cell = 1.10 V</div>
    <ul style="padding-left:18px;font-size:0.82rem;color:#cbd5e1;display:grid;gap:6px;">
      <li><strong>Electrode Mass &amp; Electron Trap:</strong> Anode (Zn) oxidizes and LOSES mass; Cathode (Cu) reduces Cu²⁺ and GAINS mass. Electrons flow Anode → Cathode externally, while current flows Cathode → Anode.</li>
      <li><strong>Salt Bridge Role:</strong> K⁺ migrates into Cathode beaker and NO₃⁻ migrates into Anode beaker to maintain electrical neutrality (NOT to conduct electrons!).</li>
      <li><strong>Concentration Cell / Equilibrium Trap:</strong> When Q = [Zn²⁺]/[Cu²⁺] approaches K_eq (≈ 10³⁷ at 298K), E_cell drops to 0.00 V and ΔG = 0!</li>
    </ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Half-Cells, KNO₃ Salt Bridge &amp; External Circuit</span>
          <span class="status-readout" id="spontBadge">● SPONTANEOUS (ΔG &lt; 0)</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Cell EMF (E_cell)</div><div class="kpi-val" id="kpiE">1.100 V</div></div>
          <div class="kpi"><div class="kpi-label">Reaction Quotient (Q)</div><div class="kpi-val" id="kpiQ">1.00</div></div>
          <div class="kpi"><div class="kpi-label">Gibbs Energy (ΔG)</div><div class="kpi-val" id="kpiDG">-212.3 kJ</div></div>
          <div class="kpi"><div class="kpi-label">2.303RT / nF</div><div class="kpi-val" id="kpiSlope">0.0296 V</div></div>
        </div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Nernst Plot: E_cell vs log₁₀(Q) across Temperature T</span>
          <span class="status-readout">E°_cell = +1.10 V (n = 2)</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages</div>
        <div class="stage-btns">
          <button id="st1" class="active-tab">1. Standard State (1M, 298 K) &amp; Salt Bridge</button>
          <button id="st2">2. Boosting EMF ([Cu²⁺] &gt; [Zn²⁺], Q &lt; 1)</button>
          <button id="st3">3. JEE Trap: Dilution &amp; Approaching Dead Cell</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Stage 1: At 1.0 M concentrations and 298 K, Q = 1 so log(Q) = 0 and E_cell equals E°_cell = 1.100 V!
      </div>
      <div class="slider-row">
        <label>[Zn²⁺] Anode Conc. <span class="val" id="lblZn">1.00 M</span></label>
        <input id="slZn" type="range" min="-3" max="1" step="0.05" value="0" />
      </div>
      <div class="slider-row">
        <label>[Cu²⁺] Cathode Conc. <span class="val" id="lblCu">1.00 M</span></label>
        <input id="slCu" type="range" min="-3" max="1" step="0.05" value="0" />
      </div>
      <div class="slider-row">
        <label>Temperature (T) <span class="val" id="lblT">298 K</span></label>
        <input id="slT" type="range" min="260" max="380" step="2" value="298" />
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
    t: 0,
    znExp: 0,
    cuExp: 0,
    temp: 298,
    electrons: Array.from({ length: 12 }, (_, i) => i / 12),
    ions: Array.from({ length: 14 }, (_, i) => ({ pos: i / 14, type: i % 2 === 0 ? 'K+' : 'NO3-' }))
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

  function calcCell() {
    const zn = Math.pow(10, state.znExp);
    const cu = Math.pow(10, state.cuExp);
    const Q = zn / cu;
    const logQ = Math.log10(Q);
    const prefactor = (2.303 * 8.314 * state.temp) / (2 * 96485);
    const E = 1.10 - prefactor * logQ;
    const dG = (-2 * 96.485 * E);
    return { zn, cu, Q, logQ, prefactor, E, dG };
  }

  function updateUI() {
    const c = calcCell();
    document.getElementById('lblZn').textContent = c.zn.toFixed(c.zn < 0.1 ? 3 : 2) + ' M';
    document.getElementById('lblCu').textContent = c.cu.toFixed(c.cu < 0.1 ? 3 : 2) + ' M';
    document.getElementById('lblT').textContent = state.temp + ' K';
    document.getElementById('kpiE').textContent = c.E.toFixed(3) + ' V';
    document.getElementById('kpiQ').textContent = c.Q >= 100 || c.Q < 0.01 ? c.Q.toExponential(1) : c.Q.toFixed(2);
    document.getElementById('kpiDG').textContent = c.dG.toFixed(1) + ' kJ';
    document.getElementById('kpiSlope').textContent = c.prefactor.toFixed(4) + ' V';
    const b = document.getElementById('spontBadge');
    b.textContent = c.E > 0.01 ? '● SPONTANEOUS (ΔG < 0)' : '▲ EQUILIBRIUM / DEAD CELL';
    b.style.color = c.E > 0.01 ? '#34d399' : '#fbbf24';
  }

  function drawSim() {
    const { w, h, dpr } = sDim;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const c = calcCell();
    const bW = Math.min(190, w * 0.28), bH = 175;
    const leftX = w * 0.14, rightX = w - leftX - bW;
    const bY = h * 0.42;

    // Beaker solutions (Cu2+ deeper blue when concentrated)
    const cuAlpha = Math.min(0.65, 0.15 + (state.cuExp + 3) * 0.12);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.fillRect(leftX + 4, bY + 35, bW - 8, bH - 39);
    ctx.fillStyle = 'rgba(14, 165, 233, ' + cuAlpha + ')';
    ctx.fillRect(rightX + 4, bY + 35, bW - 8, bH - 39);

    // Beaker glass outlines
    ctx.strokeStyle = 'rgba(148,163,184,0.45)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(leftX, bY, bW, bH);
    ctx.strokeRect(rightX, bY, bW, bH);

    // Electrodes (Zn Anode & Cu Cathode)
    const znRodX = leftX + bW * 0.25;
    const cuRodX = rightX + bW * 0.75 - 22;
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(znRodX, bY - 35, 20, 155);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(cuRodX, bY - 35, 24, 155);

    // Salt bridge U-tube
    const sbL = leftX + bW * 0.68, sbR = rightX + bW * 0.32;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sbL, bY + 80);
    ctx.lineTo(sbL, bY - 24);
    ctx.lineTo(sbR, bY - 24);
    ctx.lineTo(sbR, bY + 80);
    ctx.stroke();

    // Salt bridge moving ions
    for (const ion of state.ions) {
      const p = ion.pos;
      let ix, iy;
      const seg = ion.type === 'K+' ? p : 1 - p;
      if (seg < 0.25) { ix = sbL; iy = bY + 75 - (seg / 0.25) * 99; }
      else if (seg < 0.75) { ix = sbL + ((seg - 0.25) / 0.5) * (sbR - sbL); iy = bY - 24; }
      else { ix = sbR; iy = bY - 24 + ((seg - 0.75) / 0.25) * 99; }
      ctx.fillStyle = ion.type === 'K+' ? '#34d399' : '#fb7185';
      ctx.beginPath();
      ctx.arc(ix, iy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // External circuit wire + Voltmeter
    const wireY = 46;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(znRodX + 10, bY - 35);
    ctx.lineTo(znRodX + 10, wireY);
    ctx.lineTo(cuRodX + 12, wireY);
    ctx.lineTo(cuRodX + 12, bY - 35);
    ctx.stroke();

    // Animated electrons along wire
    for (const pos of state.electrons) {
      let ex, ey;
      if (pos < 0.2) { ex = znRodX + 10; ey = bY - 35 - (pos / 0.2) * (bY - 35 - wireY); }
      else if (pos < 0.8) { ex = znRodX + 10 + ((pos - 0.2) / 0.6) * (cuRodX + 12 - znRodX - 10); ey = wireY; }
      else { ex = cuRodX + 12; ey = wireY + ((pos - 0.8) / 0.2) * (bY - 35 - wireY); }
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(ex, ey, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Voltmeter badge
    const vmX = w / 2, vmY = wireY;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(vmX, vmY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.E.toFixed(2) + 'V', vmX, vmY + 4);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Zn Anode (−) · Oxidation', leftX, bY + bH + 20);
    ctx.fillText('Cu Cathode (+) · Reduction', rightX, bY + bH + 20);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('e⁻ flow →', w * 0.31, wireY - 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('KNO₃ Salt Bridge (K⁺ →, NO₃⁻ ←)', w * 0.5 - 95, bY - 40);

    ctx.restore();
  }

  function drawGraph() {
    const { w, h, dpr } = gDim;
    gctx.save();
    gctx.scale(dpr, dpr);
    gctx.clearRect(0, 0, w, h);

    const c = calcCell();
    const pad = 42, gw = w - pad * 2, oy = h - 30, gh = h - 58;
    gctx.strokeStyle = 'rgba(148,163,184,0.25)';
    gctx.beginPath();
    gctx.moveTo(pad, oy); gctx.lineTo(pad + gw, oy);
    gctx.moveTo(pad + gw / 2, oy); gctx.lineTo(pad + gw / 2, oy - gh);
    gctx.stroke();

    // Plot E vs log10(Q) from -4 to +4
    gctx.strokeStyle = '#fbbf24';
    gctx.lineWidth = 2.4;
    gctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const lq = -4 + (i / 40) * 8;
      const eVal = 1.10 - c.prefactor * lq;
      const px = pad + (i / 40) * gw;
      const py = oy - ((eVal - 0.8) / 0.6) * gh;
      if (i === 0) gctx.moveTo(px, py); else gctx.lineTo(px, py);
    }
    gctx.stroke();

    const curX = pad + ((c.logQ + 4) / 8) * gw;
    const curY = oy - ((c.E - 0.8) / 0.6) * gh;
    gctx.fillStyle = '#38bdf8';
    gctx.beginPath();
    gctx.arc(curX, curY, 6, 0, Math.PI * 2);
    gctx.fill();

    gctx.fillStyle = '#94a3b8';
    gctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    gctx.fillText('log₁₀(Q) = −4', pad, oy + 16);
    gctx.fillText('log₁₀(Q) = 0 (E°=1.10V)', pad + gw / 2 - 55, oy + 16);
    gctx.fillText('log₁₀(Q) = +4', pad + gw - 74, oy + 16);
    gctx.restore();
  }

  let last = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (state.playing) {
      const c = calcCell();
      const rate = Math.max(0.05, c.E / 1.1) * 0.32;
      state.electrons = state.electrons.map((p) => (p + dt * rate) % 1);
      state.ions.forEach((ion) => { ion.pos = (ion.pos + dt * rate * 0.7) % 1; });
    }
    updateUI();
    drawSim();
    drawGraph();
    requestAnimationFrame(loop);
  }

  const msgs = {
    1: 'Stage 1: At 1.0 M concentrations and 298 K, Q = 1 so log(Q) = 0 and E_cell equals E°_cell = 1.100 V!',
    2: 'Stage 2: High [Cu²⁺] and low [Zn²⁺] makes Q < 1 (log Q < 0), boosting cell voltage ABOVE 1.10 V!',
    3: 'Stage 3: As cell runs, [Zn²⁺] rises and [Cu²⁺] drops (Q increases), lowering E_cell along the negative Nernst slope.'
  };

  function setStage(n) {
    ['st1', 'st2', 'st3'].forEach((id, i) => document.getElementById(id).classList.toggle('active-tab', i + 1 === n));
    document.getElementById('stageExplain').textContent = msgs[n];
    if (n === 1) { state.znExp = 0; state.cuExp = 0; state.temp = 298; }
    if (n === 2) { state.znExp = -2.5; state.cuExp = 0.8; state.temp = 298; }
    if (n === 3) { state.znExp = 0.9; state.cuExp = -2.8; state.temp = 350; }
    document.getElementById('slZn').value = state.znExp;
    document.getElementById('slCu').value = state.cuExp;
    document.getElementById('slT').value = state.temp;
  }

  document.getElementById('st1').onclick = () => setStage(1);
  document.getElementById('st2').onclick = () => setStage(2);
  document.getElementById('st3').onclick = () => setStage(3);
  document.getElementById('slZn').oninput = (e) => { state.znExp = parseFloat(e.target.value); };
  document.getElementById('slCu').oninput = (e) => { state.cuExp = parseFloat(e.target.value); };
  document.getElementById('slT').oninput = (e) => { state.temp = parseInt(e.target.value, 10); };
  document.getElementById('btnPlay').onclick = (e) => { state.playing = !state.playing; e.target.textContent = state.playing ? 'Pause Ion Flow' : 'Resume Flow'; };
  document.getElementById('btnReset').onclick = () => setStage(1);
  document.getElementById('btnNotes').onclick = () => document.getElementById('notesDrawer').classList.toggle('open');

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
