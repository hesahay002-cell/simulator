import 'dotenv/config';
import express from 'express';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('resource_exhausted') ||
    msg.includes('overloaded') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('aborted') ||
    msg.includes('fetch failed') ||
    msg.includes('econnreset')
  );
}

function extractErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // Plain text error
  }
  return raw;
}

function isQuotaExceededError(err: unknown): boolean {
  const msg = extractErrorMessage(err).toLowerCase();
  return msg.includes('quota exceeded') || msg.includes('per day limit') || msg.includes('429');
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = extractErrorMessage(err);
  const lower = raw.toLowerCase();
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (lower.includes('quota exceeded') || lower.includes('per day limit') || lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      status: 429,
      message: 'Free Tier daily AI generation quota reached (20 requests/day). Select a billing-enabled API key in Settings > Secrets for unlimited custom generation, or use the Instant Labs below.',
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('high demand')) {
    return {
      status: 503,
      message: 'Gemini servers are temporarily busy with high demand. Please wait 10 seconds and click Retry.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('400')) {
    return { status: 400, message: 'Invalid request or API key. Check your Gemini API key in Settings > Secrets.' };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return { status: 403, message: 'Permission denied by Gemini API. Verify your API key in Settings > Secrets.' };
  }
  return { status: 500, message: raw || 'Failed to generate simulation.' };
}

const SIMULATION_SPEC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    subject: { type: Type.STRING, description: 'Strictly "Physics", "Chemistry", or "Mathematics".' },
    subtopic: { type: Type.STRING },
    summary: { type: Type.STRING },
    canvasTitle: { type: Type.STRING },
    graphTitle: { type: Type.STRING },
    sliders: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: 'Valid JS identifier, e.g. inductance' },
          label: { type: Type.STRING },
          unit: { type: Type.STRING },
          min: { type: Type.NUMBER },
          max: { type: Type.NUMBER },
          step: { type: Type.NUMBER },
          defaultValue: { type: Type.NUMBER },
        },
        required: ['id', 'label', 'unit', 'min', 'max', 'step', 'defaultValue'],
      },
    },
    toggles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          defaultValue: { type: Type.BOOLEAN },
        },
        required: ['id', 'label', 'defaultValue'],
      },
    },
    kpis: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          unit: { type: Type.STRING },
        },
        required: ['id', 'label', 'unit'],
      },
    },
    stages: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          explanation: { type: Type.STRING },
          presets: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                value: { type: Type.NUMBER },
              },
              required: ['id', 'value'],
            },
          },
        },
        required: ['title', 'explanation', 'presets'],
      },
    },
    keyFormulas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          equation: { type: Type.STRING },
          meaning: { type: Type.STRING },
        },
        required: ['name', 'equation', 'meaning'],
      },
    },
    jeeTraps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    conceptsCovered: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    reelScript: {
      type: Type.OBJECT,
      properties: {
        hookKicker: { type: Type.STRING },
        heading: { type: Type.STRING },
        subheading: { type: Type.STRING },
        narration: {
          type: Type.STRING,
          description:
            'Spoken 35-50 second viral educational Reel narration explaining the science/maths step-by-step in natural spoken words (avoid raw markdown symbols or bullet punctuation; when Hindi/Hinglish is requested, write Hindi words in Devanagari script and keep ALL scientific and mathematical terms in English).',
        },
      },
      required: ['hookKicker', 'heading', 'subheading', 'narration'],
    },
    engineCode: {
      type: Type.STRING,
      description:
        'Pure ES5/ES6 JavaScript body defining initState(params), stepPhysics(dt, params, simState, stage), drawMain(ctx, w, h, params, simState, stage, helpers), drawGraph(gctx, w, h, params, simState, stage, helpers), and getKpis(params, simState, stage).',
    },
  },
  required: [
    'title',
    'subject',
    'subtopic',
    'summary',
    'canvasTitle',
    'graphTitle',
    'sliders',
    'toggles',
    'kpis',
    'stages',
    'keyFormulas',
    'jeeTraps',
    'conceptsCovered',
    'reelScript',
    'engineCode',
  ],
};

const SPEC_SYSTEM_INSTRUCTION = `You are a world-class IIT JEE Advanced interactive simulation architect combining PhET Interactive Simulations (physical realism, meters, coils, beakers, probes), 3Blue1Brown (luminous mathematical intuition, morphing grids, rotating vectors, tangent slopes, area sweeps), Desmos/GeoGebra (crisp coordinate plots, loci, conic reflections), and Falstad (live circuit/wave/field animation).

Generate a rigorous, visually spectacular simulation specification JSON whose "engineCode" runs inside a high-DPI frosted-glass HTML5 lab shell across Physics, Chemistry, or Mathematics.

CRITICAL RULES FOR engineCode (MUST BE 100% VALID JAVASCRIPT):
Define exactly these 5 functions inside engineCode (NO <script> tags, NO markdown fences, NO DOM/window/document access):
1. function initState(params) { return { t: 0, history: [], trails: [], ... }; }
2. function stepPhysics(dt, params, simState, stage) { ... }
    - Advance simState smoothly with dt (seconds). Maintain trails & push { t, ... } objects into simState.history (cap at 180 points).
    - You may read simState.pointer ({ x, y, normX, normY, down, active }) for interactive canvas dragging if useful!
    - You may read simState.reelProgress (null when standalone, or 0..1 during Reel playback) for step-by-step progressive teacher drawing!
3. function drawMain(ctx, w, h, params, simState, stage, helpers) { ... }
   - NEVER draw childish/bare shapes! Build multi-layered, realistic scientific/mathematical apparatus on dark studio canvas (#030712):
     * Physics (PhET/Falstad): Realistic coils, analog dial gauges, moving field lines, glowing particle streams with comet trails, wave interference shaders/arcs, mechanical joints/inclines with force decomposition vectors.
     * Chemistry (PhET): Graduated glass beakers with glowing meniscus, reacting/colliding color-coded molecules/ions, orbital transitions, energy barrier profiles, electrode polarity glow.
     * Mathematics (3Blue1Brown/Desmos/GeoGebra): Crisp engineering/Argand coordinate grids, morphing 2D basis grids or loci, Riemann rectangles, secant-to-tangent triangles, Taylor curve overlays, step-by-step geometric proofs (progressive strokes, right-angle markers, morphing vertices).
   - Make every parameter slider DRAMATICALLY visible in the animation (size, speed, density, color temperature, vector length, field intensity, wave spacing, angle) so animated Reels show crystal-clear cause and effect!
   - Rich PhET/3B1B/Teacher Toolkit already provided in \`helpers\` (USE THESE HEAVILY!):
     * helpers.grid(ctx, w, h, { xMin, xMax, yMin, yMax, pad, polar }) -> returns { toX(x), toY(y), pxPerX, pxPerY, ox, oy }
     * helpers.plotCurve(ctx, gridObj, fn, xMin, xMax, color, lineWidth, fillBaseY) -> smooth math curve with optional shaded area
     * helpers.arrow(ctx, x1, y1, x2, y2, color, label) -> luminous vector arrow with label
     * helpers.stepLine(ctx, x1, y1, x2, y2, frac, color, lw, dashed) -> animated progressive stroke drawing (frac 0..1)
     * helpers.stepCircle(ctx, cx, cy, r, frac, color, lw) -> animated compass circle/arc drawing (frac 0..1)
     * helpers.rightAngle(ctx, px, py, ux, uy, tx, ty, size, color) -> crisp 90° perpendicular square marker
     * helpers.glowCircle(ctx, x, y, r, color) -> glowing photon/ion/particle/point
     * helpers.particleTrail(ctx, pts, color, maxR) -> comet tail along [{x,y}, ...]
     * helpers.coil(ctx, x1, y1, x2, y2, turns, radius, color, currentNorm) -> 3D-shaded helical solenoid/inductor
     * helpers.spring(ctx, x1, y1, x2, y2, coils, width, color) -> realistic metallic spring
     * helpers.resistor(ctx, x1, y1, x2, y2, color, label) -> zigzag circuit resistor
     * helpers.battery(ctx, x, y, r, volts, color) -> EMF source cell symbol
     * helpers.gauge(ctx, x, y, r, min, max, val, label, unit, color) -> PhET analog dial voltmeter/ammeter/speedometer
     * helpers.beaker(ctx, x, y, w, h, fillFrac, liquidColor, label, glow) -> graduated glass chemistry beaker + meniscus
     * helpers.fieldArrowGrid(ctx, w, h, vecFn, spacing, color) -> vecFn(normX, normY) => [vx, vy] for E/B/slope fields
     * helpers.angleArc(ctx, cx, cy, r, a1, a2, color, label) -> crisp angle indicator
     * helpers.callout(ctx, x, y, title, value, color) -> floating instrumentation readout tag
     * helpers.badge(ctx, x, y, text, color) -> compact canvas tag
4. function drawGraph(gctx, w, h, params, simState, stage, helpers) { ... }
   - Use helpers.graphPlot(gctx, w, h, seriesList, { xLabel, yLabel, xMin, xMax, yMin, yMax, currentX, zeroLine }) OR custom multi-curve plots with crisp gridlines, axis ticks, shaded area/envelope, legend labels, and glowing operating point!
     * seriesList item shape: { label, color, pts: [{ x, y }], fill?: boolean, dashed?: boolean }
5. function getKpis(params, simState, stage) { return { [kpiId]: "12.4", ..., statusText: "● ACTIVE", statusColor: "#34d399" }; }
   - Return every KPI id in spec.kpis as a clean formatted string (no unit suffix — UI adds kpi.unit).

DESIGN & RIGOR RULES:
- Provide 3 to 5 sliders with realistic JEE Advanced ranges & units, 1 to 2 toggles, 4 live KPIs, and 3 progressive Learning Stages (1: Visual Intuition, 2: Equations & Live Curves, 3: JEE Advanced Trap / Edge Case).
- Guard every division against 0, guard Math.sqrt against negative inputs, clamp indices cleanly.
- Use crisp Unicode math symbols (θ, ω, α, λ, ν, μ, Δ, Σ, ε₀, Φ, ∫, ∂, ∞, ⇌, →, ², ³, ⁻¹).`;

interface SimSpec {
  title: string;
  subject: 'Physics' | 'Chemistry' | 'Mathematics';
  subtopic: string;
  summary: string;
  canvasTitle: string;
  graphTitle: string;
  sliders: Array<{
    id: string;
    label: string;
    unit: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
  }>;
  toggles: Array<{ id: string; label: string; defaultValue: boolean }>;
  kpis: Array<{ id: string; label: string; unit: string }>;
  stages: Array<{
    title: string;
    explanation: string;
    presets: Array<{ id: string; value: number }>;
  }>;
  keyFormulas: Array<{ name: string; equation: string; meaning: string }>;
  jeeTraps: string[];
  conceptsCovered: string[];
  reelScript?: {
    hookKicker: string;
    heading: string;
    subheading: string;
    narration: string;
  };
  engineCode: string;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeJsBlock(code: string): string {
  let cleaned = String(code || '').trim();
  // Strip accidental markdown fences or <script> wrappers if emitted by model
  cleaned = cleaned
    .replace(/^```(?:javascript|js)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .replace(/^<script[^>]*>\s*/i, '')
    .replace(/\s*<\/script>$/i, '')
    .replace(/<\/script>/gi, '<\\/script>')
    .trim();
  return cleaned;
}

function validateAndDryRunSpec(spec: SimSpec): SimSpec {
  const engineCode = sanitizeJsBlock(spec.engineCode);
  if (!engineCode || engineCode.length < 60) {
    throw new Error('Generated simulation engine was incomplete.');
  }

  const params: Record<string, number | boolean> = {};
  (Array.isArray(spec.sliders) ? spec.sliders : []).forEach((s) => {
    params[s.id] = Number(s.defaultValue) || 0;
  });
  (Array.isArray(spec.toggles) ? spec.toggles : []).forEach((t) => {
    params[t.id] = Boolean(t.defaultValue);
  });

  const noop = () => {};
  const mockCtx = new Proxy(
    {
      measureText: (t: unknown) => ({ width: String(t ?? '').length * 7 }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      getImageData: () => ({ data: new Uint8ClampedArray(4) }),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop as keyof typeof target];
        return noop;
      },
      set() {
        return true;
      },
    },
  );
  const mockHelpers = {
    arrow: noop,
    glowCircle: noop,
    badge: noop,
    grid: () => ({ toX: () => 400, toY: () => 180, pxPerX: 40, pxPerY: 40, ox: 400, oy: 180 }),
    plotCurve: noop,
    graphPlot: noop,
    coil: noop,
    spring: noop,
    resistor: noop,
    battery: noop,
    gauge: noop,
    beaker: noop,
    particleTrail: noop,
    fieldArrowGrid: noop,
    angleArc: noop,
    callout: noop,
    stepLine: noop,
    stepCircle: noop,
    rightAngle: noop,
  };

  const scriptSource = `
    ${engineCode}
    if (typeof initState !== 'function') throw new Error('Missing initState');
    if (typeof stepPhysics !== 'function') throw new Error('Missing stepPhysics');
    if (typeof drawMain !== 'function') throw new Error('Missing drawMain');
    if (typeof drawGraph !== 'function') throw new Error('Missing drawGraph');
    if (typeof getKpis !== 'function') throw new Error('Missing getKpis');
    const st = initState(__params) || { t: 0, history: [] };
    st.reelProgress = 0.5;
    st.pointer = { x: 400, y: 175, normX: 0.5, normY: 0.5, down: false, active: false };
    stepPhysics(0.016, __params, st, 1);
    drawMain(__ctx, 800, 355, __params, st, 1, __helpers);
    drawGraph(__ctx, 800, 210, __params, st, 1, __helpers);
    getKpis(__params, st, 1);
  `;

  const sandbox = {
    __params: params,
    __ctx: mockCtx,
    __helpers: mockHelpers,
    Math,
    Number,
    String,
    Array,
    Object,
    Boolean,
    JSON,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
    console: { log: noop, warn: noop, error: noop },
  };

  vm.runInNewContext(scriptSource, sandbox, { timeout: 600 });
  return { ...spec, engineCode };
}

function buildStandaloneHtml(spec: SimSpec): string {
  const normalizedSubj: SimSpec['subject'] =
    spec.subject === 'Chemistry'
      ? 'Chemistry'
      : spec.subject === 'Mathematics'
        ? 'Mathematics'
        : 'Physics';
  const safeSpec = {
    title: spec.title || 'Interactive JEE Simulation',
    subject: normalizedSubj,
    subtopic: spec.subtopic || 'Core Concepts',
    summary: spec.summary || '',
    canvasTitle: spec.canvasTitle || 'Interactive Physical Apparatus',
    graphTitle: spec.graphTitle || 'Synchronized Quantitative Graph',
    sliders: Array.isArray(spec.sliders) ? spec.sliders.slice(0, 6) : [],
    toggles: Array.isArray(spec.toggles) ? spec.toggles.slice(0, 3) : [],
    kpis: Array.isArray(spec.kpis) ? spec.kpis.slice(0, 4) : [],
    stages: Array.isArray(spec.stages) ? spec.stages.slice(0, 3) : [],
    keyFormulas: Array.isArray(spec.keyFormulas) ? spec.keyFormulas : [],
    jeeTraps: Array.isArray(spec.jeeTraps) ? spec.jeeTraps : [],
  };

  const specJson = JSON.stringify(safeSpec).replace(/<\/script>/gi, '<\\/script>');
  const engineJs = sanitizeJsBlock(spec.engineCode);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(safeSpec.title)} — IIT JEE Advanced</title>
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
      radial-gradient(circle at 14% 16%, rgba(56, 189, 248, 0.13), transparent 40%),
      radial-gradient(circle at 86% 22%, rgba(167, 139, 250, 0.11), transparent 42%),
      radial-gradient(circle at 50% 92%, rgba(16, 185, 129, 0.09), transparent 44%),
      var(--bg);
    color: var(--text);
    font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, sans-serif;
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
  .topbar {
    padding: 14px 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .topbar h1 { font-size: 1.15rem; font-weight: 700; color: #f8fafc; }
  .meta { font-size: 0.78rem; color: var(--muted); margin-top: 2px; }
  .top-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  button {
    font-family: inherit;
    cursor: pointer;
    border: 1px solid rgba(148, 163, 184, 0.22);
    background: rgba(30, 41, 59, 0.74);
    color: #f1f5f9;
    padding: 7px 14px;
    border-radius: 10px;
    font-size: 0.82rem;
    font-weight: 600;
    white-space: nowrap;
    transition: background 0.15s ease, border-color 0.15s ease;
  }
  button:hover { background: rgba(51, 65, 85, 0.88); border-color: rgba(56, 189, 248, 0.5); }
  button.primary { background: linear-gradient(135deg, #0284c7, #2563eb); border-color: rgba(56, 189, 248, 0.55); }
  button.active-tab { background: rgba(56, 189, 248, 0.18); border-color: rgba(56, 189, 248, 0.65); color: #e0f2fe; }
  .workspace { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(320px, 1fr); gap: 14px; align-items: start; }
  @media (max-width: 980px) { .workspace { grid-template-columns: 1fr; } }
  .stage-col { display: flex; flex-direction: column; gap: 14px; }
  .canvas-card { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .canvas-header { display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: var(--muted); flex-wrap: wrap; gap: 8px; }
  .status-readout { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 0.78rem; color: #34d399; }
  .stage-wrap { height: 355px; border-radius: 12px; overflow: hidden; background: radial-gradient(circle at 50% 45%, rgba(15, 23, 42, 0.9), #030712); border: 1px solid rgba(148, 163, 184, 0.14); }
  .graph-wrap { height: 210px; border-radius: 12px; overflow: hidden; background: rgba(3, 7, 18, 0.78); border: 1px solid rgba(148, 163, 184, 0.14); }
  canvas { display: block; width: 100%; height: 100%; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 640px) { .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .kpi { padding: 10px 12px; border-radius: 12px; background: rgba(15, 23, 42, 0.55); border: 1px solid rgba(148, 163, 184, 0.12); }
  .kpi-label { font-size: 0.72rem; color: var(--muted); }
  .kpi-val { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 0.98rem; font-weight: 600; color: #f8fafc; margin-top: 2px; }
  .controls-col { padding: 16px; display: flex; flex-direction: column; gap: 13px; }
  .section-title { font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
  .stage-btns { display: grid; gap: 6px; }
  .stage-btns button { text-align: left; font-size: 0.79rem; white-space: normal; padding: 8px 11px; }
  .callout { padding: 11px 12px; border-radius: 12px; background: rgba(14, 165, 233, 0.09); border: 1px solid rgba(56, 189, 248, 0.25); font-size: 0.81rem; color: #e0f2fe; }
  .slider-row label { display: flex; justify-content: space-between; font-size: 0.8rem; margin-bottom: 4px; color: #cbd5e1; }
  .slider-row span.val { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; color: var(--cyan); font-weight: 600; }
  input[type="range"] { width: 100%; accent-color: #38bdf8; cursor: pointer; }
  .toggles { display: flex; flex-wrap: wrap; gap: 12px; font-size: 0.79rem; color: #cbd5e1; }
  .toggles label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
  .drawer { display: none; padding: 16px 20px; flex-direction: column; gap: 12px; }
  .drawer.open { display: flex; }
  .formula-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; }
  .formula-box { padding: 12px; border-radius: 12px; background: rgba(15, 23, 42, 0.55); border: 1px solid rgba(148, 163, 184, 0.14); }
  .formula-eq { font-family: "Lora", Georgia, serif; font-style: italic; font-size: 1rem; color: #38bdf8; margin: 4px 0; }
  .trap-list { padding-left: 18px; font-size: 0.82rem; color: #cbd5e1; display: grid; gap: 6px; }
</style>
</head>
<body>
<div class="shell">
  <div class="glass topbar">
    <div>
      <h1>${escapeHtml(safeSpec.title)}</h1>
      <div class="meta">${escapeHtml(safeSpec.subject)} · ${escapeHtml(safeSpec.subtopic)} · IIT JEE Advanced</div>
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
    <div class="section-title">Key Equations &amp; Conceptual Breakdown</div>
    <div id="formulaGrid" class="formula-grid"></div>
    <div class="section-title">IIT JEE Advanced Traps &amp; Edge Cases</div>
    <ul id="trapList" class="trap-list"></ul>
  </div>

  <div class="workspace">
    <div class="stage-col">
      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>${escapeHtml(safeSpec.canvasTitle)}</span>
          <span class="status-readout" id="statusBadge">● SIMULATION ACTIVE</span>
        </div>
        <div class="stage-wrap"><canvas id="simCanvas"></canvas></div>
        <div id="kpiRow" class="kpi-row"></div>
      </div>

      <div class="glass canvas-card">
        <div class="canvas-header">
          <span>${escapeHtml(safeSpec.graphTitle)}</span>
          <span class="status-readout">Real-Time Synchronized Plot</span>
        </div>
        <div class="graph-wrap"><canvas id="graphCanvas"></canvas></div>
      </div>
    </div>

    <div class="glass controls-col">
      <div>
        <div class="section-title">Learning Stages (Step-by-Step)</div>
        <div id="stageBtns" class="stage-btns"></div>
      </div>
      <div class="callout" id="stageExplain"></div>
      <div id="slidersBox" style="display:flex;flex-direction:column;gap:11px;"></div>
      <div id="togglesBox" class="toggles"></div>
    </div>
  </div>
</div>

<script>
(() => {
  const SPEC = ${specJson};
  const simC = document.getElementById('simCanvas');
  const graphC = document.getElementById('graphCanvas');
  const ctx = simC.getContext('2d');
  const gctx = graphC.getContext('2d');

  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
      const rad = typeof r === 'number' ? r : (Array.isArray(r) ? r[0] || 0 : 0);
      this.moveTo(x + rad, y);
      this.arcTo(x + w, y, x + w, y + h, rad);
      this.arcTo(x + w, y + h, x, y + h, rad);
      this.arcTo(x, y + h, x, y, rad);
      this.arcTo(x, y, x + w, y, rad);
      this.closePath();
    };
  }

  const helpers = {
    arrow(c, x1, y1, x2, y2, color, label) {
      c.save();
      const col = color || '#38bdf8';
      c.strokeStyle = col;
      c.fillStyle = col;
      c.shadowColor = col;
      c.shadowBlur = 6;
      c.lineWidth = 2.3;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
      const ang = Math.atan2(y2 - y1, x2 - x1);
      c.beginPath();
      c.moveTo(x2, y2);
      c.lineTo(x2 - 9 * Math.cos(ang - 0.36), y2 - 9 * Math.sin(ang - 0.36));
      c.lineTo(x2 - 9 * Math.cos(ang + 0.36), y2 - 9 * Math.sin(ang + 0.36));
      c.closePath();
      c.fill();
      if (label) {
        c.shadowBlur = 0;
        c.font = '700 11.5px "Plus Jakarta Sans", system-ui, sans-serif';
        c.fillText(label, x2 + 7, y2 - 5);
      }
      c.restore();
    },
    glowCircle(c, x, y, r, color) {
      c.save();
      const col = color || '#38bdf8';
      c.fillStyle = col;
      c.shadowColor = col;
      c.shadowBlur = 12;
      c.beginPath();
      c.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
      c.fill();
      c.restore();
    },
    particleTrail(c, pts, color, maxR) {
      if (!Array.isArray(pts) || pts.length < 2) return;
      c.save();
      const col = color || '#38bdf8';
      const r0 = maxR || 4.5;
      for (let i = 1; i < pts.length; i++) {
        const a = i / pts.length;
        c.globalAlpha = a * 0.72;
        c.strokeStyle = col;
        c.lineWidth = Math.max(1, r0 * a);
        c.beginPath();
        c.moveTo(pts[i - 1].x, pts[i - 1].y);
        c.lineTo(pts[i].x, pts[i].y);
        c.stroke();
      }
      c.restore();
    },
    badge(c, x, y, text, color) {
      c.save();
      c.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = c.measureText(String(text)).width;
      c.fillStyle = 'rgba(15, 23, 42, 0.86)';
      c.strokeStyle = color || 'rgba(56, 189, 248, 0.55)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.roundRect(x, y, tw + 18, 25, 8);
      c.fill();
      c.stroke();
      c.fillStyle = '#f8fafc';
      c.fillText(String(text), x + 9, y + 16.5);
      c.restore();
    },
    callout(c, x, y, title, value, color) {
      c.save();
      const col = color || '#38bdf8';
      c.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
      const w1 = c.measureText(String(title)).width;
      c.font = '700 12px "IBM Plex Mono", monospace';
      const w2 = c.measureText(String(value)).width;
      const bw = Math.max(w1, w2) + 20;
      c.fillStyle = 'rgba(7, 11, 22, 0.88)';
      c.strokeStyle = col;
      c.lineWidth = 1.2;
      c.beginPath();
      c.roundRect(x, y, bw, 38, 9);
      c.fill();
      c.stroke();
      c.fillStyle = '#94a3b8';
      c.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
      c.fillText(String(title), x + 10, y + 14);
      c.fillStyle = col;
      c.font = '700 12px "IBM Plex Mono", monospace';
      c.fillText(String(value), x + 10, y + 30);
      c.restore();
    },
    grid(c, w, h, opts) {
      const o = opts || {};
      const xMin = o.xMin !== undefined ? o.xMin : -5;
      const xMax = o.xMax !== undefined ? o.xMax : 5;
      const yMin = o.yMin !== undefined ? o.yMin : -3;
      const yMax = o.yMax !== undefined ? o.yMax : 3;
      const pad = o.pad !== undefined ? o.pad : 24;
      const gw = Math.max(40, w - pad * 2);
      const gh = Math.max(40, h - pad * 2);
      const toX = (x) => pad + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * gw;
      const toY = (y) => h - pad - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * gh;
      const ox = toX(0);
      const oy = toY(0);

      c.save();
      c.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      c.lineWidth = 1;
      const xStep = (xMax - xMin) / 10;
      for (let gx = Math.ceil(xMin); gx <= xMax; gx += Math.max(1, Math.round(xStep))) {
        const px = toX(gx);
        c.beginPath(); c.moveTo(px, pad); c.lineTo(px, h - pad); c.stroke();
      }
      const yStep = (yMax - yMin) / 6;
      for (let gy = Math.ceil(yMin); gy <= yMax; gy += Math.max(1, Math.round(yStep))) {
        const py = toY(gy);
        c.beginPath(); c.moveTo(pad, py); c.lineTo(w - pad, py); c.stroke();
      }
      if (o.polar) {
        c.strokeStyle = 'rgba(148, 163, 184, 0.14)';
        const unit = gw / Math.max(1, xMax - xMin);
        [1, 2, 3, 4].forEach((rr) => {
          c.beginPath(); c.arc(ox, oy, rr * unit, 0, Math.PI * 2); c.stroke();
        });
      }
      c.strokeStyle = 'rgba(226, 232, 240, 0.36)';
      c.lineWidth = 1.4;
      if (oy >= pad && oy <= h - pad) {
        c.beginPath(); c.moveTo(pad, oy); c.lineTo(w - pad, oy); c.stroke();
      }
      if (ox >= pad && ox <= w - pad) {
        c.beginPath(); c.moveTo(ox, pad); c.lineTo(ox, h - pad); c.stroke();
      }
      c.restore();
      return { toX, toY, pxPerX: gw / (xMax - xMin), pxPerY: gh / (yMax - yMin), ox, oy };
    },
    plotCurve(c, g, fn, xMin, xMax, color, lineWidth, fillBaseY) {
      c.save();
      const steps = 180;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const x = xMin + (i / steps) * (xMax - xMin);
        const y = fn(x);
        if (Number.isFinite(y)) pts.push({ px: g.toX(x), py: g.toY(y) });
      }
      if (pts.length > 1) {
        if (fillBaseY !== undefined && fillBaseY !== null) {
          c.fillStyle = (color || '#38bdf8') + '28';
          c.beginPath();
          c.moveTo(pts[0].px, g.toY(fillBaseY));
          pts.forEach((p) => c.lineTo(p.px, p.py));
          c.lineTo(pts[pts.length - 1].px, g.toY(fillBaseY));
          c.closePath();
          c.fill();
        }
        c.strokeStyle = color || '#38bdf8';
        c.lineWidth = lineWidth || 2.5;
        c.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? c.moveTo(p.px, p.py) : c.lineTo(p.px, p.py)));
        c.stroke();
      }
      c.restore();
    },
    graphPlot(c, w, h, seriesList, opts) {
      const o = opts || {};
      const padL = 44, padR = 16, padT = 22, padB = 24;
      const gw = Math.max(40, w - padL - padR);
      const gh = Math.max(40, h - padT - padB);
      const list = Array.isArray(seriesList) ? seriesList : [];
      let xMin = o.xMin !== undefined ? o.xMin : Infinity;
      let xMax = o.xMax !== undefined ? o.xMax : -Infinity;
      let yMin = o.yMin !== undefined ? o.yMin : Infinity;
      let yMax = o.yMax !== undefined ? o.yMax : -Infinity;
      list.forEach((s) => (s.pts || []).forEach((p) => {
        if (Number.isFinite(p.x)) { xMin = Math.min(xMin, p.x); xMax = Math.max(xMax, p.x); }
        if (Number.isFinite(p.y)) { yMin = Math.min(yMin, p.y); yMax = Math.max(yMax, p.y); }
      }));
      if (!Number.isFinite(xMin) || xMax <= xMin) { xMin = 0; xMax = 10; }
      if (!Number.isFinite(yMin) || yMax <= yMin) { yMin = -1; yMax = 1; }
      const yPad = (yMax - yMin) * 0.12;
      yMin -= yPad; yMax += yPad;
      const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * gw;
      const toY = (y) => padT + gh - ((y - yMin) / (yMax - yMin)) * gh;

      c.save();
      c.strokeStyle = 'rgba(148,163,184,0.13)';
      c.lineWidth = 1;
      for (let i = 0; i <= 4; i++) {
        const py = padT + (i / 4) * gh;
        c.beginPath(); c.moveTo(padL, py); c.lineTo(w - padR, py); c.stroke();
      }
      if (yMin < 0 && yMax > 0) {
        c.strokeStyle = 'rgba(226,232,240,0.32)';
        c.beginPath(); c.moveTo(padL, toY(0)); c.lineTo(w - padR, toY(0)); c.stroke();
      }
      let lx = padL + 4;
      list.forEach((s) => {
        const pts = s.pts || [];
        if (pts.length < 2) return;
        const col = s.color || '#38bdf8';
        if (s.fill) {
          c.fillStyle = col + '26';
          c.beginPath();
          c.moveTo(toX(pts[0].x), toY(Math.max(yMin, Math.min(yMax, 0))));
          pts.forEach((p) => c.lineTo(toX(p.x), toY(p.y)));
          c.lineTo(toX(pts[pts.length - 1].x), toY(Math.max(yMin, Math.min(yMax, 0))));
          c.closePath();
          c.fill();
        }
        c.strokeStyle = col;
        c.lineWidth = 2.2;
        if (s.dashed) c.setLineDash([5, 4]);
        c.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? c.moveTo(toX(p.x), toY(p.y)) : c.lineTo(toX(p.x), toY(p.y))));
        c.stroke();
        c.setLineDash([]);
        const lastP = pts[pts.length - 1];
        c.fillStyle = col;
        c.beginPath(); c.arc(toX(lastP.x), toY(lastP.y), 4.2, 0, Math.PI * 2); c.fill();
        if (s.label) {
          c.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
          c.fillText('● ' + s.label, lx, 14);
          lx += c.measureText('● ' + s.label).width + 14;
        }
      });
      c.fillStyle = '#94a3b8';
      c.font = '600 10px "IBM Plex Mono", monospace';
      c.fillText(yMax.toFixed(1), 4, padT + 8);
      c.fillText(yMin.toFixed(1), 4, padT + gh);
      if (o.xLabel) c.fillText(o.xLabel, w - padR - c.measureText(o.xLabel).width, h - 5);
      c.restore();
    },
    coil(c, x1, y1, x2, y2, turns, radius, color, intensity) {
      c.save();
      const n = Math.max(4, turns || 10);
      const r = radius || 18;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      c.translate(x1, y1);
      c.rotate(ang);
      const glow = Math.min(1, Math.max(0, Math.abs(intensity || 0)));
      if (glow > 0.02) {
        c.fillStyle = 'rgba(56, 189, 248,' + (glow * 0.18).toFixed(3) + ')';
        c.fillRect(0, -r * 1.15, len, r * 2.3);
      }
      const step = len / n;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * step;
        c.strokeStyle = 'rgba(180, 83, 9, 0.55)';
        c.lineWidth = 3.2;
        c.beginPath(); c.ellipse(cx, 0, step * 0.42, r, 0, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
        c.strokeStyle = color || '#f59e0b';
        c.lineWidth = 3.6;
        c.beginPath(); c.ellipse(cx, 0, step * 0.42, r, 0, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
      }
      c.restore();
    },
    spring(c, x1, y1, x2, y2, coils, width, color) {
      c.save();
      const n = Math.max(4, coils || 10);
      const w = width || 12;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      c.translate(x1, y1);
      c.rotate(Math.atan2(dy, dx));
      c.strokeStyle = color || '#94a3b8';
      c.lineWidth = 2.2;
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 1; i < n * 2; i++) {
        const px = (i / (n * 2)) * len;
        const py = i % 2 === 1 ? -w : w;
        c.lineTo(px, py);
      }
      c.lineTo(len, 0);
      c.stroke();
      c.restore();
    },
    resistor(c, x1, y1, x2, y2, color, label) {
      c.save();
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      c.translate(x1, y1);
      c.rotate(Math.atan2(dy, dx));
      c.strokeStyle = color || '#fbbf24';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(len * 0.2, 0);
      for (let i = 0; i < 6; i++) {
        const px = len * (0.2 + (i + 0.5) * 0.1);
        c.lineTo(px, i % 2 === 0 ? -9 : 9);
      }
      c.lineTo(len * 0.8, 0);
      c.lineTo(len, 0);
      c.stroke();
      if (label) {
        c.fillStyle = color || '#fbbf24';
        c.font = '700 11px "IBM Plex Mono", monospace';
        c.fillText(label, len * 0.35, -14);
      }
      c.restore();
    },
    battery(c, x, y, r, volts, color) {
      c.save();
      const col = color || '#34d399';
      const rad = r || 20;
      c.fillStyle = 'rgba(15,23,42,0.85)';
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); c.stroke();
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(x - 6, y - 9); c.lineTo(x - 6, y + 9); c.stroke();
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x + 5, y - 5); c.lineTo(x + 5, y + 5); c.stroke();
      if (volts !== undefined) {
        c.fillStyle = col;
        c.font = '700 11px "IBM Plex Mono", monospace';
        c.fillText(String(volts) + 'V', x - 12, y + rad + 14);
      }
      c.restore();
    },
    gauge(c, x, y, r, min, max, val, label, unit, color) {
      c.save();
      const col = color || '#38bdf8';
      const rad = r || 34;
      c.fillStyle = 'rgba(15, 23, 42, 0.9)';
      c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      c.lineWidth = 1.8;
      c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); c.stroke();
      const norm = Math.max(0, Math.min(1, (val - min) / Math.max(1e-6, max - min)));
      const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
      c.strokeStyle = 'rgba(148,163,184,0.25)';
      c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, rad - 6, a0, a1); c.stroke();
      c.strokeStyle = col;
      c.beginPath(); c.arc(x, y, rad - 6, a0, a0 + norm * (a1 - a0)); c.stroke();
      const na = a0 + norm * (a1 - a0);
      c.strokeStyle = '#f8fafc';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rad - 10) * Math.cos(na), y + (rad - 10) * Math.sin(na)); c.stroke();
      c.fillStyle = col;
      c.beginPath(); c.arc(x, y, 3.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f8fafc';
      c.font = '700 10.5px "IBM Plex Mono", monospace';
      const txt = Number(val).toFixed(1) + (unit ? unit : '');
      c.fillText(txt, x - c.measureText(txt).width * 0.5, y + rad * 0.55);
      if (label) {
        c.fillStyle = '#94a3b8';
        c.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
        c.fillText(label, x - c.measureText(label).width * 0.5, y + rad + 12);
      }
      c.restore();
    },
    beaker(c, x, y, w, h, fillFrac, liquidColor, label, glow) {
      c.save();
      const frac = Math.max(0.05, Math.min(0.95, fillFrac || 0.6));
      const liqH = (h - 8) * frac;
      const col = liquidColor || 'rgba(56, 189, 248, 0.38)';
      c.fillStyle = col;
      if (glow) { c.shadowColor = col; c.shadowBlur = 12; }
      c.beginPath();
      c.roundRect(x + 3, y + h - liqH - 3, w - 6, liqH, [2, 2, 10, 10]);
      c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x, y + h - 10);
      c.quadraticCurveTo(x, y + h, x + 10, y + h);
      c.lineTo(x + w - 10, y + h);
      c.quadraticCurveTo(x + w, y + h, x + w, y + h - 10);
      c.lineTo(x + w, y);
      c.stroke();
      for (let i = 1; i <= 4; i++) {
        const gy = y + h - (h * i) / 5;
        c.strokeStyle = 'rgba(226,232,240,0.3)';
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(x + 5, gy); c.lineTo(x + 14, gy); c.stroke();
      }
      if (label) {
        c.fillStyle = '#e2e8f0';
        c.font = '600 11px "Plus Jakarta Sans", sans-serif';
        c.fillText(label, x + w * 0.5 - c.measureText(label).width * 0.5, y + h + 15);
      }
      c.restore();
    },
    fieldArrowGrid(c, w, h, vecFn, spacing, color) {
      c.save();
      const sp = Math.max(28, spacing || 48);
      const col = color || 'rgba(56, 189, 248, 0.45)';
      c.strokeStyle = col;
      c.fillStyle = col;
      c.lineWidth = 1.4;
      for (let px = sp * 0.7; px < w - sp * 0.4; px += sp) {
        for (let py = sp * 0.7; py < h - sp * 0.4; py += sp) {
          const v = vecFn(px / w, py / h) || [1, 0];
          const mag = Math.hypot(v[0], v[1]);
          if (mag < 1e-5) continue;
          const len = Math.min(sp * 0.42, 8 + mag * 8);
          const ux = (v[0] / mag) * len, uy = (v[1] / mag) * len;
          c.beginPath(); c.moveTo(px - ux * 0.4, py - uy * 0.4); c.lineTo(px + ux * 0.6, py + uy * 0.6); c.stroke();
          const a = Math.atan2(uy, ux);
          c.beginPath();
          c.moveTo(px + ux * 0.6, py + uy * 0.6);
          c.lineTo(px + ux * 0.6 - 5 * Math.cos(a - 0.45), py + uy * 0.6 - 5 * Math.sin(a - 0.45));
          c.lineTo(px + ux * 0.6 - 5 * Math.cos(a + 0.45), py + uy * 0.6 - 5 * Math.sin(a + 0.45));
          c.closePath(); c.fill();
        }
      }
      c.restore();
    },
    angleArc(c, cx, cy, r, a1, a2, color, label) {
      c.save();
      c.strokeStyle = color || '#fbbf24';
      c.lineWidth = 1.8;
      c.beginPath(); c.arc(cx, cy, r || 28, a1, a2); c.stroke();
      if (label) {
        const am = (a1 + a2) * 0.5;
        c.fillStyle = color || '#fbbf24';
        c.font = '700 11px "IBM Plex Mono", monospace';
        c.fillText(label, cx + ((r || 28) + 12) * Math.cos(am), cy + ((r || 28) + 12) * Math.sin(am));
      }
      c.restore();
    },
    stepLine(c, x1, y1, x2, y2, frac, color, lw, dashed) {
      const f = Math.max(0, Math.min(1, Number(frac) || 0));
      if (f <= 0.002) return;
      const ex = x1 + (x2 - x1) * f;
      const ey = y1 + (y2 - y1) * f;
      c.save();
      c.strokeStyle = color || '#38bdf8';
      c.lineWidth = lw || 3;
      c.lineCap = 'round';
      if (dashed) c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.stroke();
      if (f > 0.03 && f < 0.99) {
        c.fillStyle = '#ffffff';
        c.shadowColor = color || '#38bdf8';
        c.shadowBlur = 10;
        c.beginPath(); c.arc(ex, ey, 4, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    },
    stepCircle(c, cx, cy, r, frac, color, lw) {
      const f = Math.max(0, Math.min(1, Number(frac) || 0));
      if (f <= 0.002) return;
      c.save();
      c.strokeStyle = color || '#38bdf8';
      c.lineWidth = lw || 3;
      c.beginPath();
      c.arc(cx, cy, Math.max(2, r), -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * f);
      c.stroke();
      c.restore();
    },
    rightAngle(c, px, py, ux, uy, tx, ty, size, color) {
      const s = size || 14;
      const p1x = px + ux * s, p1y = py + uy * s;
      const p2x = p1x + tx * s, p2y = p1y + ty * s;
      const p3x = px + tx * s, p3y = py + ty * s;
      c.save();
      c.strokeStyle = color || '#34d399';
      c.lineWidth = 2.2;
      c.fillStyle = 'rgba(52, 211, 153, 0.22)';
      c.beginPath();
      c.moveTo(px, py); c.lineTo(p1x, p1y); c.lineTo(p2x, p2y); c.lineTo(p3x, p3y);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(p1x, p1y); c.lineTo(p2x, p2y); c.lineTo(p3x, p3y);
      c.stroke();
      c.restore();
    }
  };

  ${engineJs}

  const params = {};
  SPEC.sliders.forEach((s) => { params[s.id] = Number(s.defaultValue); });
  SPEC.toggles.forEach((t) => { params[t.id] = Boolean(t.defaultValue); });

  let playing = true;
  let speed = 1;
  let stage = 1;
  let simState = typeof initState === 'function' ? initState(params) : { t: 0, history: [] };
  simState.reelProgress = null;
  window.addEventListener('prismlab:progress', (e) => {
    if (e && e.detail && typeof e.detail.progress === 'number') {
      simState.reelProgress = e.detail.progress;
    }
  });
  simState.pointer = { x: 400, y: 175, normX: 0.5, normY: 0.5, down: false, active: false };
  const updatePtr = (e, downVal) => {
    const rect = simC.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    simState.pointer = {
      x, y,
      normX: Math.max(0, Math.min(1, x / Math.max(1, rect.width))),
      normY: Math.max(0, Math.min(1, y / Math.max(1, rect.height))),
      down: downVal !== undefined ? downVal : simState.pointer.down,
      active: true
    };
  };
  simC.addEventListener('pointerdown', (e) => updatePtr(e, true));
  window.addEventListener('pointermove', (e) => { if (simState.pointer.down) updatePtr(e, true); });
  window.addEventListener('pointerup', () => { simState.pointer.down = false; });

  // Build Formula & Trap Drawer
  const fg = document.getElementById('formulaGrid');
  SPEC.keyFormulas.forEach((f) => {
    const box = document.createElement('div');
    box.className = 'formula-box';
    box.innerHTML = '<div style="font-size:0.78rem;font-weight:700;"></div><div class="formula-eq"></div><div style="font-size:0.76rem;color:#94a3b8;"></div>';
    box.children[0].textContent = f.name;
    box.children[1].textContent = f.equation;
    box.children[2].textContent = f.meaning;
    fg.appendChild(box);
  });
  const tl = document.getElementById('trapList');
  SPEC.jeeTraps.forEach((tr) => {
    const li = document.createElement('li');
    li.textContent = tr;
    tl.appendChild(li);
  });

  // Build KPIs
  const kpiRow = document.getElementById('kpiRow');
  SPEC.kpis.forEach((k) => {
    const card = document.createElement('div');
    card.className = 'kpi';
    card.innerHTML = '<div class="kpi-label"></div><div class="kpi-val" id="kpi_' + k.id + '">--</div>';
    card.children[0].textContent = k.label;
    kpiRow.appendChild(card);
  });

  // Build Sliders
  const slidersBox = document.getElementById('slidersBox');
  const sliderRefs = {};
  SPEC.sliders.forEach((s) => {
    const row = document.createElement('div');
    row.className = 'slider-row';
    const lbl = document.createElement('label');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = s.label;
    const valSpan = document.createElement('span');
    valSpan.className = 'val';
    valSpan.textContent = s.defaultValue + (s.unit ? ' ' + s.unit : '');
    lbl.appendChild(nameSpan);
    lbl.appendChild(valSpan);
    const input = document.createElement('input');
    input.type = 'range';
    input.min = s.min;
    input.max = s.max;
    input.step = s.step;
    input.value = s.defaultValue;
    input.oninput = (e) => {
      params[s.id] = parseFloat(e.target.value);
      valSpan.textContent = e.target.value + (s.unit ? ' ' + s.unit : '');
    };
    sliderRefs[s.id] = { input, valSpan, unit: s.unit };
    row.appendChild(lbl);
    row.appendChild(input);
    slidersBox.appendChild(row);
  });

  // Build Toggles
  const togglesBox = document.getElementById('togglesBox');
  SPEC.toggles.forEach((t) => {
    const lbl = document.createElement('label');
    const chk = document.createElement('input');
    chk.type = 'checkbox';
    chk.checked = Boolean(t.defaultValue);
    chk.onchange = (e) => { params[t.id] = e.target.checked; };
    lbl.appendChild(chk);
    lbl.appendChild(document.createTextNode(' ' + t.label));
    togglesBox.appendChild(lbl);
  });

  // Build Stages
  const stageBtns = document.getElementById('stageBtns');
  function applyStage(idx) {
    stage = idx + 1;
    Array.from(stageBtns.children).forEach((b, i) => b.classList.toggle('active-tab', i === idx));
    const st = SPEC.stages[idx];
    if (st) {
      document.getElementById('stageExplain').textContent = st.explanation;
      (st.presets || []).forEach((p) => {
        if (sliderRefs[p.id]) {
          params[p.id] = p.value;
          sliderRefs[p.id].input.value = p.value;
          sliderRefs[p.id].valSpan.textContent = p.value + (sliderRefs[p.id].unit ? ' ' + sliderRefs[p.id].unit : '');
        }
      });
    }
  }
  SPEC.stages.forEach((st, idx) => {
    const btn = document.createElement('button');
    btn.textContent = (idx + 1) + '. ' + st.title;
    if (idx === 0) btn.className = 'active-tab';
    btn.onclick = () => applyStage(idx);
    stageBtns.appendChild(btn);
  });
  if (SPEC.stages[0]) {
    document.getElementById('stageExplain').textContent = SPEC.stages[0].explanation;
  }

  function resize(c) {
    const r = c.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, r.width || 300);
    const h = Math.max(180, r.height || 180);
    c.width = Math.floor(w * dpr);
    c.height = Math.floor(h * dpr);
    return { w, h, dpr };
  }
  let sDim = resize(simC);
  let gDim = resize(graphC);
  const handleResize = () => { sDim = resize(simC); gDim = resize(graphC); };
  window.addEventListener('resize', handleResize);
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(handleResize);
    if (simC.parentElement) ro.observe(simC.parentElement);
    if (graphC.parentElement) ro.observe(graphC.parentElement);
  }

  function updateKpis() {
    if (typeof getKpis !== 'function') return;
    const out = getKpis(params, simState, stage) || {};
    SPEC.kpis.forEach((k) => {
      const el = document.getElementById('kpi_' + k.id);
      if (el && out[k.id] !== undefined) {
        el.textContent = out[k.id] + (k.unit ? ' ' + k.unit : '');
      }
    });
    const badge = document.getElementById('statusBadge');
    if (out.statusText) badge.textContent = out.statusText;
    if (out.statusColor) badge.style.color = out.statusColor;
  }

  let runtimeErrMsg = null;
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000)) * speed;
    lastTs = ts;
    try {
      if (!runtimeErrMsg) {
        if (playing && typeof stepPhysics === 'function') {
          stepPhysics(dt, params, simState, stage);
        }
        ctx.save();
        ctx.scale(sDim.dpr, sDim.dpr);
        ctx.clearRect(0, 0, sDim.w, sDim.h);
        if (typeof drawMain === 'function') drawMain(ctx, sDim.w, sDim.h, params, simState, stage, helpers);
        ctx.restore();

        gctx.save();
        gctx.scale(gDim.dpr, gDim.dpr);
        gctx.clearRect(0, 0, gDim.w, gDim.h);
        if (typeof drawGraph === 'function') drawGraph(gctx, gDim.w, gDim.h, params, simState, stage, helpers);
        gctx.restore();

        updateKpis();
      }
    } catch (err) {
      try { ctx.restore(); } catch {}
      try { gctx.restore(); } catch {}
      runtimeErrMsg = err && err.message ? err.message : 'Simulation render paused';
      ctx.save();
      ctx.scale(sDim.dpr, sDim.dpr);
      ctx.fillStyle = '#fb7185';
      ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Simulation notice: ' + runtimeErrMsg, 20, 36);
      ctx.restore();
    }
    requestAnimationFrame(loop);
  }

  document.getElementById('btnPlay').onclick = (e) => {
    playing = !playing;
    e.target.textContent = playing ? 'Pause' : 'Play';
  };
  document.getElementById('btnStep').onclick = () => {
    playing = false;
    document.getElementById('btnPlay').textContent = 'Play';
    if (typeof stepPhysics === 'function') stepPhysics(0.033, params, simState, stage);
  };
  const spds = [0.25, 0.5, 1, 2];
  let spIdx = 2;
  document.getElementById('btnSpeed').onclick = (e) => {
    spIdx = (spIdx + 1) % spds.length;
    speed = spds[spIdx];
    e.target.textContent = 'Speed: ' + speed + 'x';
  };
  document.getElementById('btnReset').onclick = () => {
    SPEC.sliders.forEach((s) => {
      params[s.id] = Number(s.defaultValue);
      if (sliderRefs[s.id]) {
        sliderRefs[s.id].input.value = s.defaultValue;
        sliderRefs[s.id].valSpan.textContent = s.defaultValue + (s.unit ? ' ' + s.unit : '');
      }
    });
    simState = typeof initState === 'function' ? initState(params) : { t: 0, history: [] };
    applyStage(0);
  };
  document.getElementById('btnNotes').onclick = () => {
    document.getElementById('notesDrawer').classList.toggle('open');
  };

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
}

async function generateSpecWithFallback(ai: GoogleGenAI, contents: string): Promise<SimSpec> {
  const candidates: Array<{ model: string; thinking?: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinking: ThinkingLevel.MEDIUM },
    { model: 'gemini-3.1-flash-lite' },
  ];

  let lastError: unknown;
  let quotaError: unknown = null;
  for (const candidate of candidates) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: candidate.model,
          contents,
          config: {
            systemInstruction: SPEC_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: SIMULATION_SPEC_SCHEMA,
            abortSignal: AbortSignal.timeout(40000),
            ...(candidate.thinking
              ? { thinkingConfig: { thinkingLevel: candidate.thinking } }
              : {}),
          },
        });
        const text = (response.text ?? '').trim();
        if (!text) {
          throw new Error('Model returned an empty response. Please try again.');
        }
        const parsed = JSON.parse(text) as SimSpec;
        return validateAndDryRunSpec(parsed);
      } catch (err: unknown) {
        lastError = err;
        if (isQuotaExceededError(err)) {
          quotaError = err;
          break;
        }
        const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
        const isRetryableValidation =
          err instanceof SyntaxError ||
          msg.includes('empty response') ||
          msg.includes('engine') ||
          msg.includes('missing ');
        if (!isTransientError(err) && !isRetryableValidation) {
          throw err;
        }
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 700));
        }
      }
    }
  }
  throw quotaError ?? lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/favicon.ico', (_req, res) => {
    res.status(204).end();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-simulation', async (req, res) => {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'Auto';
    const language = req.body?.language === 'Hinglish' ? 'Hinglish' : 'English';
    const focusNote = typeof req.body?.focusNote === 'string' ? req.body.focusNote.trim() : '';

    if (!topic || topic.length < 2 || topic.length > 300) {
      return res.status(400).json({ error: 'Please enter a Physics, Chemistry, or Mathematics topic (2 to 300 characters).' });
    }

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const sendEvent = (obj: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(JSON.stringify(obj) + '\n');
      }
    };

    sendEvent({ type: 'status', message: 'Designing PhET / 3Blue1Brown caliber simulation & curves...' });
    const heartbeat = setInterval(() => {
      sendEvent({ type: 'status', message: 'Building interactive HTML5 canvas, meters & JEE Advanced stages...' });
    }, 3500);

    try {
      const languageRule =
        language === 'Hinglish'
          ? 'For summary, stage titles/explanations, and JEE traps, write natural Hindi+English (Hinglish). ESPECIALLY for reelScript.heading and reelScript.narration, write ALL Hindi words strictly in Devanagari Hindi script (देवनागरी, e.g. "देखो दोस्तों", "जब हम बढ़ाते हैं", "यहीं पर student गलती करता है") while keeping ALL scientific, physics, chemistry, and mathematical terms strictly in English (e.g. "Magnetic Flux", "Back EMF", "Derivative", "Riemann Sum", "Nernst Equation"). Keep canvas labels, KPI units, and formulas concise in international English/math notation.'
          : 'Write all explanations, labels, stage guides, reelScript, and JEE Advanced trap notes in clear academic English.';

      const subjectHint =
        subject === 'Physics' || subject === 'Chemistry' || subject === 'Mathematics'
          ? `Target Subject: ${subject}.`
          : 'Auto-detect strictly as "Physics", "Chemistry", or "Mathematics".';

      const userPrompt = `Create a world-class PhET + 3Blue1Brown + Desmos level interactive simulation spec for:
Topic: "${topic}"
${subjectHint}
${languageRule}
${focusNote ? `Extra Focus: ${focusNote}` : ''}

REQUIREMENTS FOR MAXIMUM VISUAL QUALITY:
- Use helpers.grid / helpers.plotCurve / helpers.graphPlot / helpers.coil / helpers.gauge / helpers.beaker / helpers.fieldArrowGrid / helpers.particleTrail / helpers.arrow / helpers.callout so the simulation looks like an interactive engineering lab or 3Blue1Brown video — NEVER bare/childish shapes!
- Make every slider produce dramatic, immediately visible changes in the canvas & graph (vital for vertical Reel animation).
- Include Stage 3 highlighting a classic IIT JEE Advanced trap directly inside the canvas.`;

      const ai = getGeminiClient();
      const spec = await generateSpecWithFallback(ai, userPrompt);

      if (
        language === 'Hinglish' &&
        spec.reelScript?.narration &&
        !/[\u0900-\u097F]/.test(spec.reelScript.narration)
      ) {
        try {
          const fixResp = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: `Convert ONLY the Hindi words in this heading and narration into Devanagari Hindi script (देवनागरी), keeping ALL scientific, physics, chemistry, and mathematical terms strictly in English letters. Return JSON with keys "heading" and "narration".
Heading: ${spec.reelScript.heading}
Narration: ${spec.reelScript.narration}`,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  narration: { type: Type.STRING },
                },
                required: ['heading', 'narration'],
              },
              abortSignal: AbortSignal.timeout(12000),
            },
          });
          const fixedRaw = (fixResp.text ?? '').trim();
          if (fixedRaw) {
            const fixed = JSON.parse(fixedRaw) as { heading?: string; narration?: string };
            if (fixed.heading) spec.reelScript.heading = fixed.heading;
            if (fixed.narration) spec.reelScript.narration = fixed.narration;
          }
        } catch {
          // keep original if quick rewrite fails
        }
      }

      const html = buildStandaloneHtml(spec);
      const normalizedSubject =
        spec.subject === 'Chemistry'
          ? 'Chemistry'
          : spec.subject === 'Mathematics'
            ? 'Mathematics'
            : 'Physics';

      sendEvent({
        type: 'result',
        data: {
          title: String(spec.title || topic),
          subject: normalizedSubject,
          subtopic: String(spec.subtopic || normalizedSubject),
          language,
          summary: String(spec.summary || ''),
          keyFormulas: Array.isArray(spec.keyFormulas) ? spec.keyFormulas : [],
          jeeTraps: Array.isArray(spec.jeeTraps) ? spec.jeeTraps : [],
          conceptsCovered: Array.isArray(spec.conceptsCovered) ? spec.conceptsCovered : [],
          reelScript: spec.reelScript ?? {
            hookKicker: `${normalizedSubject.toUpperCase()} · IIT JEE ADVANCED`,
            heading: String(spec.title || topic),
            subheading: spec.keyFormulas?.[0]?.equation || String(spec.subtopic || ''),
            narration: String(spec.summary || ''),
          },
          html,
        },
      });
      return res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      sendEvent({ type: 'error', error: formatted.message });
      return res.end();
    } finally {
      clearInterval(heartbeat);
    }
  });

  app.post('/api/refine-simulation', async (req, res) => {
    const currentHtml = typeof req.body?.currentHtml === 'string' ? req.body.currentHtml : '';
    const instruction = typeof req.body?.instruction === 'string' ? req.body.instruction.trim() : '';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'Scientific Simulation';
    const language = req.body?.language === 'Hinglish' ? 'Hinglish' : 'English';

    if (!currentHtml || currentHtml.length < 100) {
      return res.status(400).json({ error: 'No active simulation provided to refine.' });
    }
    if (!instruction || instruction.length < 3 || instruction.length > 500) {
      return res.status(400).json({ error: 'Please describe the enhancement you want (3 to 500 characters).' });
    }

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const sendEvent = (obj: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(JSON.stringify(obj) + '\n');
      }
    };

    sendEvent({ type: 'status', message: 'Applying requested simulation upgrades...' });
    const heartbeat = setInterval(() => {
      sendEvent({ type: 'status', message: 'Updating interactive physics & graphs...' });
    }, 3500);

    try {
      const languageRule =
        language === 'Hinglish'
          ? 'Use natural Hindi+English for explanations, stage cards, and JEE traps. In reelScript.heading and reelScript.narration, write Hindi words in Devanagari script (देवनागरी) and keep ALL scientific and mathematical terms in English.'
          : 'Use clear academic English.';

      const refinePrompt = `Upgrade the simulation for topic "${topic}" according to this user request: "${instruction}".
${languageRule}
Reference context from existing simulation (truncated):
${currentHtml.slice(0, 12000)}

Produce a complete, upgraded simulation spec JSON implementing all requested vectors, graphs, controls, and JEE Advanced details in engineCode.`;

      const ai = getGeminiClient();
      const spec = await generateSpecWithFallback(ai, refinePrompt);
      const html = buildStandaloneHtml(spec);
      const normalizedSubject =
        spec.subject === 'Chemistry'
          ? 'Chemistry'
          : spec.subject === 'Mathematics'
            ? 'Mathematics'
            : 'Physics';

      sendEvent({
        type: 'result',
        data: {
          title: String(spec.title || topic),
          subject: normalizedSubject,
          subtopic: String(spec.subtopic || normalizedSubject),
          language,
          summary: String(spec.summary || ''),
          keyFormulas: Array.isArray(spec.keyFormulas) ? spec.keyFormulas : [],
          jeeTraps: Array.isArray(spec.jeeTraps) ? spec.jeeTraps : [],
          conceptsCovered: Array.isArray(spec.conceptsCovered) ? spec.conceptsCovered : [],
          reelScript: spec.reelScript,
          html,
        },
      });
      return res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      sendEvent({ type: 'error', error: formatted.message });
      return res.end();
    } finally {
      clearInterval(heartbeat);
    }
  });

  app.post('/api/generate-reel-script', async (req, res) => {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'Physics';
    const language = req.body?.language === 'English' ? 'English' : 'Hinglish';
    const tone = typeof req.body?.tone === 'string' ? req.body.tone.trim() : 'Energetic Indian Educator';
    const durationSec = Math.min(90, Math.max(20, Number(req.body?.durationSec) || 45));
    const contextSummary = typeof req.body?.contextSummary === 'string' ? req.body.contextSummary.trim() : '';

    if (!topic || topic.length < 2 || topic.length > 300) {
      return res.status(400).json({ error: 'Please provide a valid topic for the Reel script.' });
    }

    try {
      const ai = getGeminiClient();
      const targetWords = Math.round(durationSec * 2.4);
      const langPrompt =
        language === 'Hinglish'
          ? `SCRIPT FORMAT (MANDATORY — FOLLOW 100%):
- Write EVERY Hindi word strictly in Devanagari Hindi script (देवनागरी लिपि — e.g. "देखो दोस्तों", "जैसे ही हम", "ध्यान से समझो", "यही है सबसे बड़ा JEE trap!").
- NEVER write Hindi words in Roman/English letters!
  * WRONG: "Dekho dosto, Gauss Law ka asli magic yeh hai ki..."
  * RIGHT: "देखो दोस्तों, Gauss Law का असली magic यह है कि..."
- Keep EVERY scientific, physics, chemistry, and mathematical term strictly in English letters (e.g. "Gauss Law", "Electric Flux", "Magnetic Flux", "Back EMF", "Work Function", "Stopping Potential", "Derivative", "Tangent Slope", "Riemann Sum", "Integral", "Nernst Equation", "Activation Energy").
- Write math expressions cleanly so Indian Hindi TTS speaks them smoothly (e.g. "tau बराबर L by R", "two by five", "E dot dA"). Use Devanagari danda "।" or periods at sentence ends.`
          : 'Write in crisp, engaging Indian-academic English suitable for a spoken science/maths Reel, keeping math relations clear to speak aloud.';

      const prompt = `Create a high-retention viral IIT JEE / Class 11-12 science Instagram Reel / YouTube Short package for:
Topic: "${topic}" (${subject})
Tone: ${tone}
Target Length: ~${durationSec} seconds (~${targetWords} words)
${contextSummary ? `Simulation Context: ${contextSummary}` : ''}
${langPrompt}

Requirements:
1. hookKicker: Short 3-5 word uppercase kicker (e.g. "CLASS 12 PHYSICS · JEE TRAP").
2. heading: Punchy 5-10 word curiosity-driven Reel headline for the top banner (if Hindi+English mode, mix Devanagari Hindi words + English science/math terms).
3. subheading: Clean 1-line equation or key relationship strip.
4. narration: Deep, बारीकी से step-by-step explanation synced to an animated simulation — start with a strong 1-sentence hook, explain the visual cause-and-effect intuitively, highlight the exact JEE Advanced trap/edge case, and finish with a punchy takeaway. Plain spoken prose ONLY (no markdown asterisks, no hashtags, no emojis, no bullet symbols).`;

      const candidates: Array<{ model: string; thinking?: ThinkingLevel }> = [
        { model: 'gemini-4-hydrogen', thinking: ThinkingLevel.LOW },
        { model: 'gemini-3.1-flash-lite' },
      ];

      let lastErr: unknown;
      for (const c of candidates) {
        try {
          const response = await ai.models.generateContent({
            model: c.model,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  hookKicker: { type: Type.STRING },
                  heading: { type: Type.STRING },
                  subheading: { type: Type.STRING },
                  narration: { type: Type.STRING },
                },
                required: ['hookKicker', 'heading', 'subheading', 'narration'],
              },
              abortSignal: AbortSignal.timeout(20000),
              ...(c.thinking ? { thinkingConfig: { thinkingLevel: c.thinking } } : {}),
            },
          });
          const raw = (response.text ?? '').trim();
          if (!raw) throw new Error('Empty response');
          const parsed = JSON.parse(raw) as {
            hookKicker: string;
            heading: string;
            subheading: string;
            narration: string;
          };

          if (language === 'Hinglish' && !/[\u0900-\u097F]/.test(parsed.narration)) {
            const fixResp = await ai.models.generateContent({
              model: c.model,
              contents: `Convert ONLY the Hindi words in this heading and narration into Devanagari Hindi script (देवनागरी), while keeping ALL scientific, physics, chemistry, and mathematical terms strictly in English letters. Return JSON with the exact same keys.
Heading: ${parsed.heading}
Narration: ${parsed.narration}`,
              config: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    heading: { type: Type.STRING },
                    narration: { type: Type.STRING },
                  },
                  required: ['heading', 'narration'],
                },
                abortSignal: AbortSignal.timeout(15000),
              },
            });
            const fixedRaw = (fixResp.text ?? '').trim();
            if (fixedRaw) {
              const fixed = JSON.parse(fixedRaw) as { heading?: string; narration?: string };
              if (fixed.heading) parsed.heading = fixed.heading;
              if (fixed.narration) parsed.narration = fixed.narration;
            }
          }

          return res.json({ data: parsed });
        } catch (err) {
          lastErr = err;
          if (isQuotaExceededError(err)) break;
        }
      }
      const formatted = formatApiError(lastErr);
      return res.status(formatted.status).json({ error: formatted.message });
    } catch (err) {
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/generate-text-storyboard', async (req, res) => {
    const pastedText = typeof req.body?.pastedText === 'string' ? req.body.pastedText.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'Auto';
    const language = req.body?.language === 'English' ? 'English' : 'Hinglish';
    const scriptMode =
      req.body?.scriptMode === 'keep_exact'
        ? 'keep_exact'
        : req.body?.scriptMode === 'expand_viral'
          ? 'expand_viral'
          : 'teacher_polish';

    if (!pastedText || pastedText.length < 6 || pastedText.length > 3500) {
      return res.status(400).json({ error: 'Please paste at least 6 characters of text or theorem notes (up to 3500 chars).' });
    }

    // Helper: clean fallback step-by-step teacher storyboard if AI text quota is hit
    function buildLocalStoryboardSpec(): SimSpec {
      const cleanLines: string[] = String(pastedText)
        .split(/(?<=[.!?।])\s+|\n+/)
        .map((s: string) => s.trim())
        .filter(Boolean)
        .slice(0, 6);
      const stepsJson = JSON.stringify(cleanLines.length ? cleanLines : [pastedText]);
      const lower = pastedText.toLowerCase();
      const detectedSubject: 'Physics' | 'Chemistry' | 'Mathematics' =
        subject === 'Physics' || subject === 'Chemistry' || subject === 'Mathematics'
          ? subject
          : /triangle|centroid|median|circle|tangent|radius|angle|slope|integral|derivative|matrix|vector|theorem|proof|pythagor/i.test(lower)
            ? 'Mathematics'
            : /mole|reaction|cell|electrode|bond|orbital|acid|nernst|enthalpy/i.test(lower)
              ? 'Chemistry'
              : 'Physics';

      return {
        title: cleanLines[0]?.slice(0, 56) || 'Step-by-Step Teacher Storyboard',
        subject: detectedSubject,
        subtopic: 'Custom Pasted Script · Step-by-Step Board Drawing',
        summary: pastedText.slice(0, 220),
        canvasTitle: 'Single-Screen Step-by-Step Teacher Board',
        graphTitle: 'Concept Progression',
        sliders: [
          { id: 'phaseShift', label: 'Animation Morph / Sweep', unit: '°', min: 0, max: 360, step: 5, defaultValue: 45 },
          { id: 'scaleFactor', label: 'Diagram Scale / Magnitude', unit: 'x', min: 0.5, max: 2.0, step: 0.1, defaultValue: 1.1 },
          { id: 'drawSpeed', label: 'Drawing Speed', unit: 'x', min: 0.4, max: 2.0, step: 0.1, defaultValue: 1.0 },
        ],
        toggles: [{ id: 'showGrid', label: 'Show Board Grid', defaultValue: true }],
        kpis: [
          { id: 'stepNow', label: 'Active Step', unit: '' },
          { id: 'progressPct', label: 'Reveal Progress', unit: '%' },
          { id: 'scaleVal', label: 'Diagram Scale', unit: 'x' },
          { id: 'modeVal', label: 'Board Mode', unit: '' },
        ],
        stages: [
          { title: '1. Setup & Core Figure', explanation: cleanLines[0] || pastedText, presets: [{ id: 'scaleFactor', value: 1.0 }] },
          { title: '2. Step-by-Step Construction', explanation: cleanLines[1] || cleanLines[0] || pastedText, presets: [{ id: 'phaseShift', value: 150 }] },
          { title: '3. Dynamic Proof & Conclusion', explanation: cleanLines[cleanLines.length - 1] || pastedText, presets: [{ id: 'phaseShift', value: 280 }, { id: 'scaleFactor', value: 1.3 }] },
        ],
        keyFormulas: [
          { name: 'User Script Focus', equation: cleanLines[0]?.slice(0, 64) || 'Step-by-Step Visual', meaning: 'Synchronized directly with your pasted teaching script.' },
        ],
        jeeTraps: [cleanLines[cleanLines.length - 1] || 'Notice how changing parameters dynamically preserves the theorem invariant.'],
        conceptsCovered: ['Step-by-Step Board Construction', 'Synchronized Voiceover Cues', 'Dynamic Parameter Morphing'],
        reelScript: {
          hookKicker: `${detectedSubject.toUpperCase()} · CUSTOM BOARD REEL`,
          heading: cleanLines[0]?.slice(0, 62) || 'Step-by-Step Concept Breakdown',
          subheading: cleanLines[1]?.slice(0, 68) || 'Live Synchronized Drawing & Teacher Explanation',
          narration: pastedText,
        },
        engineCode: `
function initState(params) { return { t: 0, history: [], steps: ${stepsJson} }; }
function stepPhysics(dt, params, simState, stage) {
  simState.t += dt * (params.drawSpeed || 1);
  if (simState.history.length > 120) simState.history.shift();
  const p = simState.reelProgress !== null ? simState.reelProgress : ((simState.t % 10) / 10);
  simState.history.push({ x: simState.t, y: Math.sin(p * Math.PI * 2) * (params.scaleFactor || 1) });
}
function drawMain(ctx, w, h, params, simState, stage, helpers) {
  const p = simState.reelProgress !== null ? Math.max(0, Math.min(1, simState.reelProgress)) : ((simState.t % 11) / 11);
  const steps = simState.steps || [];
  const nSteps = Math.max(1, steps.length);
  const activeIdx = Math.min(nSteps - 1, Math.floor(p * nSteps));
  const sc = params.scaleFactor || 1;
  const ang = ((params.phaseShift || 0) * Math.PI / 180) + p * Math.PI * 1.6;
  const mode = ${/centroid|median|triangle|vertex|vertices/i.test(lower) ? "'centroid'" : /tangent|circle|perpendicular|radius|90/i.test(lower) ? "'tangent'" : "'general'"};

  const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 16, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  bg.addColorStop(0, '#0c152d');
  bg.addColorStop(1, '#030712');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (params.showGrid) {
    helpers.grid(ctx, w, h, { xMin: -5, xMax: 5, yMin: -4, yMax: 4, pad: 24 });
  }

  const cx = w * 0.5, cy = h * 0.39;
  const span = Math.min(w, h) * 0.28 * sc;

  if (mode === 'centroid') {
    const morph = Math.max(0, (p - 0.58) / 0.42);
    const Ax = cx + span * (0.15 + 0.55 * Math.sin(ang * morph)), Ay = cy - span * (0.95 - 0.18 * Math.cos(ang * morph));
    const Bx = cx - span * (0.95 - 0.2 * Math.cos(ang * morph)), By = cy + span * (0.65 + 0.15 * Math.sin(ang * morph));
    const Cx = cx + span * (0.92 + 0.18 * Math.sin(ang * morph)), Cy = cy + span * (0.55 - 0.2 * Math.cos(ang * morph));
    const Dx = (Bx + Cx) / 2, Dy = (By + Cy) / 2;
    const Ex = (Ax + Cx) / 2, Ey = (Ay + Cy) / 2;
    const Fx = (Ax + Bx) / 2, Fy = (Ay + By) / 2;
    const Gx = (Ax + Bx + Cx) / 3, Gy = (Ay + By + Cy) / 3;
    helpers.stepLine(ctx, Ax, Ay, Bx, By, Math.min(1, p / 0.12), '#38bdf8', 3.2, false);
    helpers.stepLine(ctx, Bx, By, Cx, Cy, Math.min(1, Math.max(0, (p - 0.10) / 0.12)), '#38bdf8', 3.2, false);
    helpers.stepLine(ctx, Cx, Cy, Ax, Ay, Math.min(1, Math.max(0, (p - 0.20) / 0.12)), '#38bdf8', 3.2, false);
    helpers.stepLine(ctx, Ax, Ay, Dx, Dy, Math.min(1, Math.max(0, (p - 0.30) / 0.12)), '#fbbf24', 2.4, true);
    helpers.stepLine(ctx, Bx, By, Ex, Ey, Math.min(1, Math.max(0, (p - 0.40) / 0.12)), '#a78bfa', 2.4, true);
    helpers.stepLine(ctx, Cx, Cy, Fx, Fy, Math.min(1, Math.max(0, (p - 0.50) / 0.12)), '#34d399', 2.4, true);
    helpers.glowCircle(ctx, Ax, Ay, 6, '#38bdf8');
    if (p > 0.12) helpers.glowCircle(ctx, Bx, By, 6, '#38bdf8');
    if (p > 0.22) helpers.glowCircle(ctx, Cx, Cy, 6, '#38bdf8');
    if (p > 0.48) {
      helpers.glowCircle(ctx, Gx, Gy, 8, '#fbbf24');
      helpers.badge(ctx, Gx + 10, Gy - 10, 'G (2:1)', '#fbbf24');
    }
    helpers.badge(ctx, Ax - 8, Ay - 14, 'A', '#38bdf8');
    if (p > 0.12) helpers.badge(ctx, Bx - 14, By + 16, 'B', '#38bdf8');
    if (p > 0.22) helpers.badge(ctx, Cx + 8, Cy + 16, 'C', '#38bdf8');
  } else if (mode === 'tangent') {
    const r = Math.min(w, h) * 0.22 * sc;
    const th = p > 0.65 ? -Math.PI * 0.5 + (p - 0.65) * 4.5 : -Math.PI * 0.5;
    const ux = Math.cos(th), uy = Math.sin(th);
    const tx = -uy, ty = ux;
    const px = cx + ux * r, py = cy + uy * r;
    const qx = px + tx * (r * 0.95), qy = py + ty * (r * 0.95);
    helpers.stepCircle(ctx, cx, cy, r, Math.min(1, p / 0.20), '#38bdf8', 3);
    helpers.stepLine(ctx, px - tx * r * 1.4, py - ty * r * 1.4, px + tx * r * 1.4, py + ty * r * 1.4, Math.min(1, Math.max(0, (p - 0.16) / 0.16)), '#fbbf24', 3, false);
    helpers.stepLine(ctx, cx, cy, px, py, Math.min(1, Math.max(0, (p - 0.30) / 0.14)), '#34d399', 3.2, false);
    helpers.stepLine(ctx, cx, cy, qx, qy, Math.min(1, Math.max(0, (p - 0.44) / 0.16)), '#fb7185', 2.4, true);
    if (p > 0.60) helpers.rightAngle(ctx, px, py, -ux, -uy, tx, ty, 15, '#34d399');
    helpers.glowCircle(ctx, cx, cy, 5.5, '#38bdf8');
    if (p > 0.25) helpers.glowCircle(ctx, px, py, 6.5, '#fbbf24');
    if (p > 0.55) helpers.glowCircle(ctx, qx, qy, 6, '#fb7185');
    helpers.badge(ctx, cx - 16, cy - 10, 'O', '#38bdf8');
    if (p > 0.25) helpers.badge(ctx, px + 8, py + 16, 'P (90°)', '#fbbf24');
    if (p > 0.55) helpers.badge(ctx, qx + 8, qy + 14, 'Q (OQ>OP)', '#fb7185');
  } else {
    const rad = Math.min(w, h) * 0.22 * sc;
    helpers.stepCircle(ctx, cx, cy, rad, Math.min(1, p * 2.4), '#38bdf8', 2.8);
    const px = cx + rad * Math.cos(ang), py = cy - rad * Math.sin(ang);
    helpers.stepLine(ctx, cx, cy, px, py, Math.min(1, Math.max(0, (p - 0.12) * 2.5)), '#fbbf24', 3, false);
    helpers.stepLine(ctx, cx, cy, px, cy, Math.min(1, Math.max(0, (p - 0.25) * 2.5)), '#34d399', 2.2, true);
    helpers.stepLine(ctx, px, cy, px, py, Math.min(1, Math.max(0, (p - 0.38) * 2.5)), '#a78bfa', 2.2, true);
    if (p > 0.25) {
      helpers.glowCircle(ctx, px, py, 7, '#fbbf24');
      helpers.glowCircle(ctx, cx, cy, 5, '#38bdf8');
    }
  }

  // Progressive Teacher Step Card at bottom of single canvas
  const stepText = String(steps[activeIdx] || '');
  ctx.save();
  ctx.fillStyle = 'rgba(5, 10, 24, 0.88)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.2;
  const boxW = w - 24, boxH = 74, boxX = 12, boxY = h - boxH - 12;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, 10); else ctx.rect(boxX, boxY, boxW, boxH);
  ctx.fill(); ctx.stroke();

  ctx.font = '700 10.5px "IBM Plex Mono", monospace';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('STEP ' + (activeIdx + 1) + ' OF ' + nSteps + '  ·  LIVE BOARD', boxX + 10, boxY + 18);

  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#f8fafc';
  const words = stepText.split(/\\s+/);
  let line1 = '', line2 = '';
  for (let i = 0; i < words.length; i++) {
    const cand = line1 ? line1 + ' ' + words[i] : words[i];
    if (ctx.measureText(cand).width < boxW - 24 && !line2) line1 = cand;
    else if (ctx.measureText(line2 + ' ' + words[i]).width < boxW - 30) line2 = line2 ? line2 + ' ' + words[i] : words[i];
  }
  ctx.fillText(line1, boxX + 10, boxY + 40);
  if (line2) ctx.fillText(line2, boxX + 10, boxY + 58);
  ctx.restore();
}
function drawGraph(gctx, w, h, params, simState, stage, helpers) {
  helpers.graphPlot(gctx, w, h, [{ label: 'Live Wave', color: '#38bdf8', pts: simState.history || [], fill: true }], { xLabel: 't', yLabel: 'val' });
}
function getKpis(params, simState, stage) {
  const p = simState.reelProgress !== null ? simState.reelProgress : ((simState.t % 10) / 10);
  const n = Math.max(1, (simState.steps || []).length);
  return {
    stepNow: String(Math.min(n, Math.floor(p * n) + 1)) + '/' + n,
    progressPct: String(Math.round(p * 100)),
    scaleVal: (params.scaleFactor || 1).toFixed(1),
    modeVal: 'SYNC',
    statusText: '● STEP BOARD ACTIVE',
    statusColor: '#34d399',
  };
}`,
      };
    }

    try {
      const ai = getGeminiClient();
      const narrationRule =
        scriptMode === 'keep_exact'
          ? 'IMPORTANT: For reelScript.narration, preserve the user\'s pasted text faithfully as the spoken narration (do NOT replace their core wording; only fix glaring punctuation for smooth TTS).'
          : scriptMode === 'expand_viral'
            ? (language === 'Hinglish'
              ? 'Expand the user\'s pasted idea into a deep, bariki-se 40-55 second teacher-style Reel narration. Write ALL Hindi words in Devanagari Hindi script (देवनागरी) and keep ALL scientific & mathematical terms strictly in English.'
              : 'Expand the user\'s pasted idea into a deep 40-55 second teacher-style English Reel narration.')
            : (language === 'Hinglish'
              ? 'Explain the EXACT concepts and steps from the user\'s pasted text in natural Indian teacher style. Write ALL Hindi words in Devanagari Hindi script (देवनागरी) and keep ALL scientific, physics, chemistry, and mathematical terms strictly in English.'
              : 'Polish the user\'s pasted text into a crisp, warm Indian teacher-style English narration covering every step they wrote.');

      const storyboardPrompt = `You are creating a SINGLE-CANVAS STEP-BY-STEP TEACHER DRAWING SIMULATION for an educational 9:16 Reel directly from the user's pasted text!

USER PASTED TEXT:
"""
${pastedText}
"""

Target Subject: ${subject === 'Auto' ? 'Auto-detect strictly as Physics, Chemistry, or Mathematics' : subject}
${narrationRule}

CRITICAL VISUAL & ENGINEERING REQUIREMENTS:
1. This Reel uses ONE BIG FULL-SCREEN CANVAS (\`drawMain\`) — put ALL drawings, progressive geometric/scientific constructions, coordinate axes, labeled vectors, formulas, right-angle markers, morphing shapes, and step caption banners directly inside \`drawMain(ctx, w, h, params, simState, stage, helpers)\`!
2. Read \`const p = simState.reelProgress !== null ? Math.max(0, Math.min(1, simState.reelProgress)) : ((simState.t % 12) / 12);\` so that as the voiceover progresses from \`p = 0\` to \`p = 1\`:
   - Early \`p\` (0.00 → 0.30): Progressively draw the base figure/setup using \`helpers.stepLine\`, \`helpers.stepCircle\`, \`helpers.grid\`, labeled pins!
   - Middle \`p\` (0.30 → 0.65): Progressively construct medians / test lines / forces / tangent / proof segments / intermediate physics steps!
   - Late \`p\` (0.65 → 1.00): Dynamically MORPH parameters (e.g., move triangle vertices, rotate point around circle, sweep angle/voltage/slope) AND clearly show why the theorem/law stays invariant!
3. Also make the sliders dramatically control the diagram when dragged manually!
4. Keep \`drawMain\` responsive to ANY canvas size (especially vertical/square Reel viewport \`w = 340..420, h = 320..520\`) without clipping text outside \`w\` or \`h\`.`;

      const spec = await generateSpecWithFallback(ai, storyboardPrompt);

      if (scriptMode === 'keep_exact') {
        spec.reelScript = {
          hookKicker: spec.reelScript?.hookKicker || `${spec.subject.toUpperCase()} · CUSTOM SCRIPT`,
          heading: spec.reelScript?.heading || spec.title,
          subheading: spec.reelScript?.subheading || spec.keyFormulas?.[0]?.equation || spec.subtopic,
          narration: pastedText,
        };
      } else if (
        language === 'Hinglish' &&
        spec.reelScript?.narration &&
        !/[\u0900-\u097F]/.test(spec.reelScript.narration)
      ) {
        try {
          const fixResp = await ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents: `Convert ONLY the Hindi words in this heading and narration into Devanagari Hindi script (देवनागरी), keeping ALL scientific, physics, chemistry, and mathematical terms strictly in English letters. Return JSON with keys "heading" and "narration".
Heading: ${spec.reelScript.heading}
Narration: ${spec.reelScript.narration}`,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  heading: { type: Type.STRING },
                  narration: { type: Type.STRING },
                },
                required: ['heading', 'narration'],
              },
              abortSignal: AbortSignal.timeout(12000),
            },
          });
          const fixedRaw = (fixResp.text ?? '').trim();
          if (fixedRaw) {
            const fixed = JSON.parse(fixedRaw) as { heading?: string; narration?: string };
            if (fixed.heading) spec.reelScript.heading = fixed.heading;
            if (fixed.narration) spec.reelScript.narration = fixed.narration;
          }
        } catch {
          // keep generated narration if quick pass fails
        }
      }

      const html = buildStandaloneHtml(spec);
      const normalizedSubject =
        spec.subject === 'Chemistry' ? 'Chemistry' : spec.subject === 'Mathematics' ? 'Mathematics' : 'Physics';

      return res.json({
        data: {
          title: String(spec.title || 'Custom Step-by-Step Reel'),
          subject: normalizedSubject,
          subtopic: String(spec.subtopic || normalizedSubject),
          language,
          summary: String(spec.summary || pastedText.slice(0, 180)),
          keyFormulas: Array.isArray(spec.keyFormulas) ? spec.keyFormulas : [],
          jeeTraps: Array.isArray(spec.jeeTraps) ? spec.jeeTraps : [],
          conceptsCovered: Array.isArray(spec.conceptsCovered) ? spec.conceptsCovered : [],
          reelScript: spec.reelScript,
          html,
          fallbackUsed: false,
        },
      });
    } catch (err) {
      if (isQuotaExceededError(err)) {
        const localSpec = buildLocalStoryboardSpec();
        const html = buildStandaloneHtml(localSpec);
        return res.json({
          data: {
            title: localSpec.title,
            subject: localSpec.subject,
            subtopic: localSpec.subtopic,
            language,
            summary: localSpec.summary,
            keyFormulas: localSpec.keyFormulas,
            jeeTraps: localSpec.jeeTraps,
            conceptsCovered: localSpec.conceptsCovered,
            reelScript: localSpec.reelScript,
            html,
            fallbackUsed: true,
          },
        });
      }
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/generate-tts', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const voiceNameRaw = typeof req.body?.voiceName === 'string' ? req.body.voiceName.trim() : 'Puck';
    const styleRaw = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
    const language = req.body?.language === 'English' ? 'English' : 'Hinglish';

    if (!text || text.length < 4 || text.length > 2500) {
      return res.status(400).json({ error: 'Narration text must be between 4 and 2500 characters.' });
    }

    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const voiceName = allowedVoices.has(voiceNameRaw) ? voiceNameRaw : 'Puck';
    const indianStyle =
      styleRaw ||
      (language === 'Hinglish'
        ? 'Warm, energetic Indian Hindi educator speaking natural spoken Hindi (hi-IN) smoothly mixed with crisp Indian-accented English scientific and mathematical terms, clear pauses at sentence boundaries, and engaging JEE teacher rhythm'
        : 'Clear, engaging Indian science educator with authentic Indian English accent, expressive emphasis, and steady instructional pacing');

    try {
      const ttsClient = getGeminiClient('v1beta');
      let response;
      try {
        response = await ttsClient.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style: indianStyle,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
            abortSignal: AbortSignal.timeout(30000),
          },
        });
      } catch (primaryErr) {
        const msg = extractErrorMessage(primaryErr).toLowerCase();
        if (msg.includes('speechmetadata') || msg.includes('unknown name')) {
          const alphaClient = getGeminiClient('v1alpha');
          response = await alphaClient.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `${indianStyle}: ${text}`,
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
              abortSignal: AbortSignal.timeout(30000),
            },
          });
        } else {
          throw primaryErr;
        }
      }

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: 'TTS model returned no audio data. Please retry.' });
      }
      return res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (err) {
      const formatted = formatApiError(err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PrismLab Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
