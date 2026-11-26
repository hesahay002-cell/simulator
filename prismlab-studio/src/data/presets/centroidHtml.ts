export const CENTROID_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Centroid of a Triangle: Step-by-Step Proof &amp; Dynamic Vertices — IIT JEE</title>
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
      radial-gradient(circle at 80% 80%, rgba(251, 191, 36, 0.11), transparent 45%),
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
  .status-readout { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #fbbf24; }
  .stage-wrap { height: 470px; border-radius: 12px; overflow: hidden; background: #030712; border: 1px solid rgba(148,163,184,0.14); cursor: grab; touch-action: none; }
  .stage-wrap:active { cursor: grabbing; }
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
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(251,191,36,0.09); border: 1px solid rgba(251,191,36,0.28); font-size: 0.81rem; color: #fef3c7; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", monospace; font-variant-numeric: tabular-nums; color: var(--cyan); font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #38bdf8; cursor: pointer; }
  .toggles { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.79rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 12px; }
  .drawer.open { display: flex; }
  .formula-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .formula-box { padding: 12px; border-radius: 12px; background: rgba(15,23,42,0.55); border: 1px solid rgba(148,163,184,0.14); }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; font-size: 1rem; color: #fbbf24; margin: 4px 0; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>Centroid of a Triangle: Step-by-Step Medians &amp; Live Morphing Vertices</h1>
      <div class="meta">Mathematics · Coordinate Geometry &amp; Triangle Centers (Teacher Step-Drawing) · IIT JEE</div>
    </div>
    <div class="top-actions">
      <button id="btnPlay" class="primary">Pause</button>
      <button id="btnReset">Reset</button>
      <button id="btnNotes">Formulas &amp; JEE Traps</button>
    </div>
  </div>

  <div id="notesDrawer" class="glass drawer">
    <div class="section-title">Centroid Formula, 2:1 Ratio &amp; Key JEE Insights</div>
    <div class="formula-grid">
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Centroid Coordinates</div>
        <div class="formula-eq">G = ((x₁+x₂+x₃)/3, (y₁+y₂+y₃)/3)</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Average of all three vertices — always stays strictly inside any triangle!</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Median Division Ratio</div>
        <div class="formula-eq">AG : GD = BG : GE = CG : GF = 2 : 1</div>
        <div style="font-size:0.76rem;color:#94a3b8;">The vertex-side segment is always twice the midpoint-side segment.</div>
      </div>
      <div class="formula-box">
        <div style="font-size:0.78rem;font-weight:700;">Equal Area Property</div>
        <div class="formula-eq">Area(ΔGAB) = Area(ΔGBC) = Area(ΔGCA) = Δ / 3</div>
        <div style="font-size:0.76rem;color:#94a3b8;">Three medians partition the triangle into 6 smaller triangles of equal area Δ/6.</div>
      </div>
    </div>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>Interactive Triangle Board (Drag vertices A, B, or C!)</span>
          <span class="status-readout" id="statusBadge">● STEP 1: TRIANGLE ABC</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div class="kpi-row">
          <div class="kpi"><div class="kpi-label">Centroid G(x, y)</div><div class="kpi-val" id="kG">(0.0, 0.0)</div></div>
          <div class="kpi"><div class="kpi-label">Ratio AG : GD</div><div class="kpi-val" id="kRatio">2.00 : 1</div></div>
          <div class="kpi"><div class="kpi-label">AG / GD Lengths</div><div class="kpi-val" id="kLen">0.0 / 0.0</div></div>
          <div class="kpi"><div class="kpi-label">Triangle Type</div><div class="kpi-val" id="kType">Acute</div></div>
        </div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Step-by-Step Board Stages</div>
        <div class="stage-btns" id="stageBtns">
          <button id="st1" class="active-tab">1. Draw Triangle ABC &amp; Midpoints</button>
          <button id="st2">2. Draw Medians &amp; Prove AG : GD = 2 : 1</button>
          <button id="st3">3. Morph Vertices A, B, C Dynamically</button>
        </div>
      </div>
      <div class="callout" id="stageExplain">
        Step 1: Sabse pehle teen non-collinear vertices A, B, C se Triangle ABC banta hai aur opposite sides ke midpoints D, E, F mark hote hain.
      </div>
      <div class="slider-row">
        <label><span>Vertex Morph Phase (A, B, C)</span><span class="val" id="vMorph">0°</span></label>
        <input id="slMorph" type="range" min="0" max="360" step="2" value="0" />
      </div>
      <div class="slider-row">
        <label><span>Apex Height / Skew</span><span class="val" id="vSkew">0.0</span></label>
        <input id="slSkew" type="range" min="-3.5" max="3.5" step="0.1" value="0" />
      </div>
      <div class="slider-row">
        <label><span>Drawing Speed</span><span class="val" id="vSpeed">1.0x</span></label>
        <input id="slSpeed" type="range" min="0.4" max="2.0" step="0.1" value="1.0" />
      </div>
      <div class="toggles">
        <label><input id="chkGrid" type="checkbox" checked /> Coordinate Grid</label>
        <label><input id="chkArea" type="checkbox" checked /> Shade 3 Equal Areas</label>
        <label><input id="chkAutoMorph" type="checkbox" checked /> Auto-Move Vertices</label>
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
    morphDeg: 0,
    skew: 0,
    speed: 1.0,
    showGrid: true,
    showArea: true,
    autoMorph: true,
    dragIdx: -1,
    customOffsets: [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ],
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
      1: 'Step 1: Triangle ABC draw hota hai aur sides BC, AC, AB ke midpoints D, E, F locate kiye jaate hain.',
      2: 'Step 2: Medians AD, BE, CF draw hote hain — teeno ek point Centroid G par milte hain with exact AG : GD = 2 : 1.',
      3: 'Step 3: Triangle ke vertices A, B, C ko change karke dekho — G = (A+B+C)/3 hamesha 2:1 ratio aur equal Δ/3 areas maintain karta hai!',
    };
    document.getElementById('stageExplain').textContent = notes[s] || notes[1];
  }
  document.getElementById('st1').onclick = () => { setStage(1); t = 0; };
  document.getElementById('st2').onclick = () => { setStage(2); t = 2.6; };
  document.getElementById('st3').onclick = () => { setStage(3); t = 5.4; };

  document.getElementById('slMorph').oninput = (e) => {
    state.morphDeg = Number(e.target.value);
    document.getElementById('vMorph').textContent = state.morphDeg + '°';
  };
  document.getElementById('slSkew').oninput = (e) => {
    state.skew = Number(e.target.value);
    document.getElementById('vSkew').textContent = state.skew.toFixed(1);
  };
  document.getElementById('slSpeed').oninput = (e) => {
    state.speed = Number(e.target.value);
    document.getElementById('vSpeed').textContent = state.speed.toFixed(1) + 'x';
  };
  document.getElementById('chkGrid').onchange = (e) => { state.showGrid = e.target.checked; };
  document.getElementById('chkArea').onchange = (e) => { state.showArea = e.target.checked; };
  document.getElementById('chkAutoMorph').onchange = (e) => { state.autoMorph = e.target.checked; };

  document.getElementById('btnPlay').onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? 'Pause' : 'Play';
  };
  document.getElementById('btnReset').onclick = () => {
    t = 0;
    reelProgress = null;
    state.morphDeg = 0;
    state.skew = 0;
    state.customOffsets = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
    document.getElementById('slMorph').value = '0';
    document.getElementById('vMorph').textContent = '0°';
    document.getElementById('slSkew').value = '0';
    document.getElementById('vSkew').textContent = '0.0';
    setStage(1);
  };
  document.getElementById('btnNotes').onclick = () => {
    document.getElementById('notesDrawer').classList.toggle('open');
  };

  function getWorldTransform(w, h) {
    const scale = Math.min(w / 10.6, h / 8.8);
    const ox = w * 0.5;
    const oy = h * 0.53;
    return {
      scale,
      toPx: (pt) => ({ x: ox + pt.x * scale, y: oy - pt.y * scale }),
      toWorld: (px, py) => ({ x: (px - ox) / scale, y: (oy - py) / scale }),
    };
  }

  function getVertices(prog) {
    // Smooth morphing activates strongly in Phase 3 (prog > 0.62) OR via slider/drag
    const morphPhase = Math.max(0, (prog - 0.60) / 0.40);
    const ang = (state.morphDeg * Math.PI) / 180 + (state.autoMorph ? morphPhase * Math.PI * 2.2 : 0);
    const amp = state.autoMorph && morphPhase > 0.02 ? 1.35 * Math.min(1, morphPhase * 2.2) : 0.0;
    const manualAmp = state.morphDeg > 0 ? 1.15 : 0;
    const m = Math.max(amp, manualAmp);

    const A = {
      x: 0.4 + state.skew + m * 2.2 * Math.sin(ang) + state.customOffsets[0].x,
      y: 2.9 + m * 0.55 * Math.cos(ang * 1.4) + state.customOffsets[0].y,
    };
    const B = {
      x: -3.5 + m * 0.85 * Math.cos(ang * 1.1) + state.customOffsets[1].x,
      y: -2.2 + m * 0.65 * Math.sin(ang * 0.9) + state.customOffsets[1].y,
    };
    const C = {
      x: 3.4 + m * 0.75 * Math.sin(ang * 0.8 + 1.2) + state.customOffsets[2].x,
      y: -1.8 + m * 1.15 * Math.cos(ang * 1.2 + 0.5) + state.customOffsets[2].y,
    };
    return [A, B, C];
  }

  // Interactive Vertex Dragging
  simC.addEventListener('pointerdown', (e) => {
    const r = simC.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const tr = getWorldTransform(r.width, r.height);
    const prog = getDrawProgress();
    const verts = getVertices(prog);
    let best = -1, bestD = 32;
    verts.forEach((v, idx) => {
      const p = tr.toPx(v);
      const d = Math.hypot(p.x - px, p.y - py);
      if (d < bestD) { bestD = d; best = idx; }
    });
    if (best >= 0) {
      state.dragIdx = best;
      simC.setPointerCapture(e.pointerId);
    }
  });
  simC.addEventListener('pointermove', (e) => {
    if (state.dragIdx < 0) return;
    const r = simC.getBoundingClientRect();
    const tr = getWorldTransform(r.width, r.height);
    const wPt = tr.toWorld(e.clientX - r.left, e.clientY - r.top);
    const base = getVertices(getDrawProgress())[state.dragIdx];
    const oldOff = state.customOffsets[state.dragIdx];
    state.customOffsets[state.dragIdx] = {
      x: Math.max(-3.5, Math.min(3.5, oldOff.x + (wPt.x - base.x))),
      y: Math.max(-2.5, Math.min(2.5, oldOff.y + (wPt.y - base.y))),
    };
  });
  simC.addEventListener('pointerup', () => { state.dragIdx = -1; });

  function getDrawProgress() {
    if (reelProgress !== null) return Math.max(0, Math.min(1, reelProgress));
    // Standalone continuous 11-second teacher loop
    const cycle = (t % 11.5) / 11.5;
    if (stage === 1) return Math.min(0.32, 0.1 + (t % 4) * 0.08);
    if (stage === 2) return 0.34 + Math.min(0.28, (t % 4) * 0.08);
    if (stage === 3) return 0.62 + ((t * 0.09) % 0.38);
    return cycle;
  }

  function drawPartialLine(p1, p2, frac, color, width, dashed) {
    const f = Math.max(0, Math.min(1, frac));
    if (f <= 0.001) return;
    const ex = p1.x + (p2.x - p1.x) * f;
    const ey = p1.y + (p2.y - p1.y) * f;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    if (dashed) ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (f > 0.03 && f < 0.99) {
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(ex, ey, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPin(p, color, title, coordsText) {
    ctx.save();
    const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 16);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#030712';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#f8fafc';
    const label = coordsText ? title + ' ' + coordsText : title;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(dim.w - tw - 16, p.x + 10));
    const ly = p.y < 38 ? p.y + 22 : p.y - 12;
    ctx.fillStyle = 'rgba(3,7,18,0.82)';
    ctx.fillRect(lx - 4, ly - 13, tw + 8, 17);
    ctx.fillStyle = color;
    ctx.fillText(label, lx, ly);
    ctx.restore();
  }

  function render() {
    const w = dim.w, h = dim.h;
    ctx.save();
    ctx.scale(dim.dpr, dim.dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle board radial glow
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    bg.addColorStop(0, '#0b1329');
    bg.addColorStop(1, '#030712');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const tr = getWorldTransform(w, h);
    const prog = getDrawProgress();

    // Coordinate Grid
    if (state.showGrid) {
      ctx.strokeStyle = 'rgba(148,163,184,0.09)';
      ctx.lineWidth = 1;
      for (let gx = -6; gx <= 6; gx++) {
        const p1 = tr.toPx({ x: gx, y: -5 });
        const p2 = tr.toPx({ x: gx, y: 5 });
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      for (let gy = -5; gy <= 5; gy++) {
        const p1 = tr.toPx({ x: -6, y: gy });
        const p2 = tr.toPx({ x: 6, y: gy });
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      const x0 = tr.toPx({ x: -6, y: 0 }), x1 = tr.toPx({ x: 6, y: 0 });
      const y0 = tr.toPx({ x: 0, y: -5 }), y1 = tr.toPx({ x: 0, y: 5 });
      ctx.strokeStyle = 'rgba(148,163,184,0.24)';
      ctx.beginPath(); ctx.moveTo(x0.x, x0.y); ctx.lineTo(x1.x, x1.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(y0.x, y0.y); ctx.lineTo(y1.x, y1.y); ctx.stroke();
    }

    const [A, B, C] = getVertices(prog);
    const D = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 }; // Midpoint of BC
    const E = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 }; // Midpoint of AC
    const F = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }; // Midpoint of AB
    const G = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };

    const pA = tr.toPx(A), pB = tr.toPx(B), pC = tr.toPx(C);
    const pD = tr.toPx(D), pE = tr.toPx(E), pF = tr.toPx(F);
    const pG = tr.toPx(G);

    // Step 1: Progressive Triangle Drawing (0 -> 0.25)
    const abProg = Math.min(1, prog / 0.09);
    const bcProg = Math.min(1, Math.max(0, (prog - 0.08) / 0.09));
    const caProg = Math.min(1, Math.max(0, (prog - 0.16) / 0.09));

    // Step 2: Medians Progressive Drawing (0.27 -> 0.56)
    const midProg = Math.min(1, Math.max(0, (prog - 0.24) / 0.06));
    const med1Prog = Math.min(1, Math.max(0, (prog - 0.30) / 0.09)); // AD
    const med2Prog = Math.min(1, Math.max(0, (prog - 0.39) / 0.09)); // BE
    const med3Prog = Math.min(1, Math.max(0, (prog - 0.48) / 0.09)); // CF

    // Optional equal area shading once medians meet
    if (state.showArea && med3Prog > 0.7) {
      const alpha = Math.min(0.16, (med3Prog - 0.7) * 0.55);
      const fills = [
        [pG, pA, pB, 'rgba(56,189,248,' + alpha + ')'],
        [pG, pB, pC, 'rgba(52,211,153,' + alpha + ')'],
        [pG, pC, pA, 'rgba(251,191,36,' + alpha + ')'],
      ];
      fills.forEach(([q1, q2, q3, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(q1.x, q1.y); ctx.lineTo(q2.x, q2.y); ctx.lineTo(q3.x, q3.y);
        ctx.closePath(); ctx.fill();
      });
    } else if (caProg >= 1) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y); ctx.lineTo(pB.x, pB.y); ctx.lineTo(pC.x, pC.y);
      ctx.closePath(); ctx.fill();
    }

    // Draw Triangle Edges
    drawPartialLine(pA, pB, abProg, '#38bdf8', 3.4, false);
    drawPartialLine(pB, pC, bcProg, '#38bdf8', 3.4, false);
    drawPartialLine(pC, pA, caProg, '#38bdf8', 3.4, false);

    // Draw Midpoints D, E, F
    if (midProg > 0.1) {
      [[pD, 'D'], [pE, 'E'], [pF, 'F']].forEach(([mp, lbl]) => {
        ctx.save();
        ctx.globalAlpha = midProg;
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.arc(mp.x, mp.y, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillText(lbl + ' (mid)', mp.x + 7, mp.y + 4);
        ctx.restore();
      });
    }

    // Draw Medians AD, BE, CF
    drawPartialLine(pA, pD, med1Prog, '#fbbf24', 2.4, true);
    drawPartialLine(pB, pE, med2Prog, '#a78bfa', 2.4, true);
    drawPartialLine(pC, pF, med3Prog, '#34d399', 2.4, true);

    // Draw Vertices
    drawPin(pA, '#38bdf8', 'A', '(' + A.x.toFixed(1) + ',' + A.y.toFixed(1) + ')');
    if (abProg > 0.7) drawPin(pB, '#38bdf8', 'B', '(' + B.x.toFixed(1) + ',' + B.y.toFixed(1) + ')');
    if (bcProg > 0.7) drawPin(pC, '#38bdf8', 'C', '(' + C.x.toFixed(1) + ',' + C.y.toFixed(1) + ')');

    // Highlight Centroid G + 2:1 Ratio Badge
    if (med2Prog > 0.8) {
      const pulse = 10 + 4 * Math.sin(t * 4);
      ctx.save();
      const gg = ctx.createRadialGradient(pG.x, pG.y, 2, pG.x, pG.y, pulse + 10);
      gg.addColorStop(0, '#fbbf24');
      gg.addColorStop(1, 'transparent');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(pG.x, pG.y, pulse + 10, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(pG.x, pG.y, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label G
      ctx.font = '700 13px "IBM Plex Mono", monospace';
      const gTxt = 'G (' + G.x.toFixed(2) + ', ' + G.y.toFixed(2) + ')';
      const gw = ctx.measureText(gTxt).width + 14;
      const gx = Math.min(w - gw - 10, pG.x + 12);
      const gy = Math.max(52, pG.y - 16);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(gx, gy - 16, gw, 22, 6) : ctx.rect(gx, gy - 16, gw, 22);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(gTxt, gx + 7, gy - 1);

      // 2:1 midpoint ticks on AG and GD
      const agMid = { x: (pA.x + pG.x) / 2, y: (pA.y + pG.y) / 2 };
      const gdMid = { x: (pG.x + pD.x) / 2, y: (pG.y + pD.y) / 2 };
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText('2 parts', agMid.x + 6, agMid.y);
      ctx.fillStyle = '#34d399';
      ctx.fillText('1 part', gdMid.x + 6, gdMid.y + 10);
      ctx.restore();
    }

    // Top-left On-Canvas Teacher Step Banner (clear even when Reel HUD is off)
    let stepTitle = 'STEP 1 · Triangle ABC & Midpoints D, E, F';
    if (prog >= 0.60) stepTitle = 'STEP 3 · Vertices Morph -> G = (A+B+C)/3 Stays 2:1';
    else if (prog >= 0.27) stepTitle = 'STEP 2 · Medians Meet at Centroid G (AG : GD = 2 : 1)';

    ctx.save();
    ctx.fillStyle = 'rgba(5, 10, 24, 0.84)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1;
    const bw = Math.min(w - 20, ctx.measureText(stepTitle).width + 38);
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(10, h - 38, bw + 40, 28, 8) : ctx.rect(10, h - 38, bw + 40, 28);
    ctx.fill(); ctx.stroke();
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(stepTitle, 18, h - 20);
    ctx.restore();

    // Update KPIs & Badge
    const lenAG = Math.hypot(A.x - G.x, A.y - G.y);
    const lenGD = Math.max(0.001, Math.hypot(G.x - D.x, G.y - D.y));
    const a2 = Math.pow(B.x - C.x, 2) + Math.pow(B.y - C.y, 2);
    const b2 = Math.pow(A.x - C.x, 2) + Math.pow(A.y - C.y, 2);
    const c2 = Math.pow(A.x - B.x, 2) + Math.pow(A.y - B.y, 2);
    const sides = [a2, b2, c2].sort((u, v) => u - v);
    const triType = sides[2] > sides[0] + sides[1] + 0.15 ? 'Obtuse' : sides[2] < sides[0] + sides[1] - 0.15 ? 'Acute' : 'Right';

    document.getElementById('kG').textContent = '(' + G.x.toFixed(2) + ', ' + G.y.toFixed(2) + ')';
    document.getElementById('kRatio').textContent = (lenAG / lenGD).toFixed(2) + ' : 1';
    document.getElementById('kLen').textContent = lenAG.toFixed(2) + ' / ' + lenGD.toFixed(2);
    document.getElementById('kType').textContent = triType;
    document.getElementById('statusBadge').textContent =
      prog >= 0.60 ? '● STEP 3: DYNAMIC VERTICES' : prog >= 0.27 ? '● STEP 2: 2:1 CENTROID' : '● STEP 1: TRIANGLE ABC';

    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)) * state.speed;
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
