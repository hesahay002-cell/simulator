export interface TimedWord {
  word: string;
  startSec: number;
  endSec: number;
  charStart: number;
  charEnd: number;
}

export interface ReelBridgeOptions {
  cleanMode: boolean;
  hideGraph: boolean;
  showKpis: boolean;
  showCanvasHeaders: boolean;
  showLiveHud: boolean;
  midBgColor?: string;
  accentColor?: string;
  canvasZoom?: number;
  canvasPadding?: number;
}

/**
 * Splits a teleprompter script into words with character offsets and
 * weights each word by syllable/length + punctuation pause so audio sync
 * tracks natural Indian English/Hinglish speech pacing accurately.
 */
export function buildWeightedWordTimeline(text: string, totalDurationSec: number): TimedWord[] {
  const safeDuration = Math.max(0.5, totalDurationSec);
  const tokens: Array<{ word: string; charStart: number; charEnd: number; weight: number }> = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const word = match[0];
    const charStart = match.index;
    const charEnd = charStart + word.length;
    const bareLen = word.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '').length;
    let weight = 1 + Math.max(0, bareLen - 2) * 0.28;

    // Natural breathing pauses on punctuation
    if (/[.!?।]$/.test(word)) weight += 2.3;
    else if (/[,;:—–-]$/.test(word)) weight += 1.1;

    tokens.push({ word, charStart, charEnd, weight });
  }

  if (tokens.length === 0) return [];

  const totalWeight = tokens.reduce((acc, t) => acc + t.weight, 0);
  let cursor = 0;

  return tokens.map((t) => {
    const span = (t.weight / totalWeight) * safeDuration;
    const item: TimedWord = {
      word: t.word,
      startSec: cursor,
      endSec: cursor + span,
      charStart: t.charStart,
      charEnd: t.charEnd,
    };
    cursor += span;
    return item;
  });
}

function sanitizeCssColor(val: string | undefined, fallback: string): string {
  if (!val) return fallback;
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
  if (/^rgba?\([0-9.,\s%]+\)$/.test(trimmed)) return trimmed;
  return fallback;
}

/**
 * Injects exact 100%-viewport-fit Reel CSS + live animated parameter choreography
 * + postMessage stage/playback control into any simulation HTML while preserving
 * sandbox="allow-scripts" security.
 */
export function injectReelBridge(html: string, options: ReelBridgeOptions): string {
  const midBg = sanitizeCssColor(options.midBgColor, '#030712');
  const accent = sanitizeCssColor(options.accentColor, '#38bdf8');

  const zoom = Math.min(1.5, Math.max(0.75, Number(options.canvasZoom) || 1));
  const pad = Math.min(18, Math.max(0, Number(options.canvasPadding ?? 3)));

  const cleanCss = options.cleanMode
    ? `
      html, body {
        height: 100vh !important;
        max-height: 100vh !important;
        overflow: hidden !important;
        margin: 0 !important;
        padding: ${pad}px !important;
        background: ${midBg} !important;
      }
      .shell {
        height: 100% !important;
        max-width: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        gap: ${Math.min(5, pad)}px !important;
      }
      .topbar, .controls-col, .drawer { display: none !important; }
      .workspace {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        gap: ${Math.min(5, pad)}px !important;
      }
      .stage-col {
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        gap: ${Math.min(5, pad)}px !important;
      }
      .canvas-card {
        padding: ${pad <= 1 ? 0 : Math.min(6, pad)}px !important;
        gap: 4px !important;
        border-radius: ${pad <= 1 ? 0 : 10}px !important;
        border-width: ${pad <= 1 ? 0 : 1}px !important;
        background: ${pad <= 1 ? midBg : 'rgba(15, 23, 42, 0.72)'} !important;
        min-height: 0 !important;
        display: flex !important;
        flex-direction: column !important;
      }
      .stage-col > .canvas-card:nth-of-type(1) {
        flex: ${options.hideGraph ? '1 1 100%' : '1.52 1 0%'} !important;
      }
      .stage-col > .canvas-card:nth-of-type(2) {
        flex: 1 1 0% !important;
        ${options.hideGraph ? 'display: none !important;' : ''}
      }
      .canvas-header {
        font-size: 0.68rem !important;
        flex-shrink: 0 !important;
        ${options.showCanvasHeaders ? '' : 'display: none !important;'}
      }
      .stage-wrap, .stage-canvas-wrap {
        flex: 1 1 0% !important;
        height: auto !important;
        min-height: 0 !important;
        border-radius: ${pad <= 1 ? 0 : 10}px !important;
        border-width: ${pad <= 1 ? 0 : 1}px !important;
        overflow: hidden !important;
      }
      .stage-wrap canvas, .stage-canvas-wrap canvas {
        transform: scale(${zoom}) !important;
        transform-origin: center center !important;
      }
      .graph-wrap, .graph-canvas-wrap {
        flex: 1 1 0% !important;
        height: auto !important;
        min-height: 0 !important;
      }
      .kpi-row {
        flex-shrink: 0 !important;
        gap: 4px !important;
        grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
        ${options.showKpis ? '' : 'display: none !important;'}
      }
      .kpi { padding: 4px 6px !important; border-radius: 7px !important; }
      .kpi-label { font-size: 0.56rem !important; line-height: 1.15 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
      .kpi-val { font-size: 0.72rem !important; margin-top: 1px !important; }
    `
    : `
      html, body { height: 100vh !important; overflow: auto !important; padding: 8px !important; background: ${midBg} !important; }
      .stage-wrap, .stage-canvas-wrap { height: 210px !important; }
      .graph-wrap, .graph-canvas-wrap { height: 135px !important; }
    `;

  const hudStyle = `
    #prismlab-live-hud {
      position: fixed;
      top: 8px;
      left: 8px;
      right: 8px;
      z-index: 9999;
      pointer-events: none;
      display: ${options.showLiveHud ? 'flex' : 'none'};
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 9px;
      border-radius: 8px;
      background: rgba(5, 9, 20, 0.78);
      backdrop-filter: blur(8px);
      border: 1px solid ${accent}66;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 10px;
      color: #f8fafc;
    }
    #prismlab-live-hud .hud-stage {
      font-weight: 700;
      color: ${accent};
      white-space: nowrap;
    }
    #prismlab-live-hud .hud-params {
      color: #cbd5e1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `;

  const bridgeSnippet = `
<style id="prismlab-reel-style">${cleanCss}\n${hudStyle}</style>
<div id="prismlab-live-hud">
  <span class="hud-stage" id="hudStageText">STAGE 1</span>
  <span class="hud-params" id="hudParamsText">LIVE SIMULATION ACTIVE</span>
</div>
<script>
(() => {
  const hudStageEl = document.getElementById('hudStageText');
  const hudParamsEl = document.getElementById('hudParamsText');
  let lastStageTriggered = 1;
  let lastSweepTs = 0;

  function collectSliders() {
    const inputs = Array.from(document.querySelectorAll('input[type="range"]'));
    return inputs.map((el) => {
      const min = parseFloat(el.min || '0');
      const max = parseFloat(el.max || '100');
      const step = parseFloat(el.step || '1') || 1;
      const base = parseFloat(el.defaultValue || el.value || String((min + max) * 0.5));
      const row = el.closest('.slider-row');
      const labelEl = row ? row.querySelector('label') : null;
      const valEl = row ? row.querySelector('.val') : null;
      const rawLabel = labelEl ? (labelEl.childNodes[0]?.textContent || labelEl.textContent || '') : (el.id || 'Param');
      const label = rawLabel.trim().slice(0, 18);
      return { el, min, max, step, base, label, valEl };
    });
  }

  let slidersCache = null;
  function getSliders() {
    if (!slidersCache || slidersCache.length === 0) slidersCache = collectSliders();
    return slidersCache;
  }

  function clickStage(stageNum) {
    const directBtn =
      document.getElementById('st' + stageNum) ||
      document.getElementById('stage' + stageNum);
    if (directBtn) {
      directBtn.click();
    } else {
      const stageBtns = document.querySelectorAll('#stageBtns button');
      if (stageBtns[stageNum - 1]) stageBtns[stageNum - 1].click();
    }
    lastStageTriggered = stageNum;
    if (hudStageEl) hudStageEl.textContent = 'STAGE ' + stageNum;
  }

  function updateHudReadout() {
    if (!hudParamsEl) return;
    const list = getSliders().slice(0, 3);
    if (!list.length) return;
    const summary = list
      .map((s) => {
        const valStr = s.valEl ? s.valEl.textContent.trim() : Number(s.el.value).toFixed(2);
        return s.label + ': ' + valStr;
      })
      .join('  ·  ');
    hudParamsEl.textContent = summary;
  }

  function runChoreography(progress, animateSliders, intensity) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    window.__prismReelProgress = p;
    try {
      window.dispatchEvent(new CustomEvent('prismlab:progress', { detail: { progress: p } }));
    } catch {}

    const desiredStage = p < 0.33 ? 1 : p < 0.67 ? 2 : 3;
    if (desiredStage !== lastStageTriggered) {
      clickStage(desiredStage);
      slidersCache = null;
    }

    if (!animateSliders) {
      updateHudReadout();
      return;
    }

    const now = performance.now();
    if (now - lastSweepTs < 110) return;
    lastSweepTs = now;

    const list = getSliders();
    const depth = Math.max(0.2, Math.min(0.95, Number(intensity) || 0.7));
    list.slice(0, 2).forEach((s, idx) => {
      // Avoid rapidly resetting inclines every 110ms when slider ID clearly forces hard body reset
      const isStepped = /theta|mu/i.test(s.el.id || '');
      if (isStepped && Math.floor(p * 12) === Math.floor((p - 0.01) * 12)) return;
      const span = (s.max - s.min) * 0.5 * depth;
      const center = (s.min + s.max) * 0.5;
      const wave = Math.sin(p * Math.PI * (idx === 0 ? 4.2 : 2.6) + idx * 1.1);
      let nextVal = center + span * wave;
      nextVal = Math.max(s.min, Math.min(s.max, nextVal));
      const snapped = Math.round(nextVal / s.step) * s.step;
      const formatted = s.step < 1 ? snapped.toFixed(2) : String(Math.round(snapped));
      if (s.el.value !== formatted) {
        s.el.value = formatted;
        s.el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    updateHudReadout();
  }

  window.addEventListener('message', (event) => {
    const msg = event && event.data;
    if (!msg || msg.type !== 'PRISMLAB_REEL_ACTION') return;
    const playBtn = document.getElementById('btnPlay');
    const resetBtn = document.getElementById('btnReset');
    if (msg.action === 'play' && playBtn) {
      const txt = (playBtn.textContent || '').toLowerCase();
      if (txt.includes('play') || txt.includes('resume')) playBtn.click();
    } else if (msg.action === 'pause' && playBtn) {
      const txt = (playBtn.textContent || '').toLowerCase();
      if (txt.includes('pause')) playBtn.click();
    } else if (msg.action === 'togglePlay' && playBtn) {
      playBtn.click();
    } else if (msg.action === 'reset' && resetBtn) {
      resetBtn.click();
      lastStageTriggered = 1;
      if (hudStageEl) hudStageEl.textContent = 'STAGE 1';
      updateHudReadout();
    } else if (msg.action === 'setStage') {
      clickStage(Number(msg.stage) || 1);
      updateHudReadout();
    } else if (msg.action === 'choreograph') {
      runChoreography(msg.progress, msg.animateSliders, msg.intensity);
    }
    if (msg.action !== 'choreograph') {
      window.dispatchEvent(new Event('resize'));
    }
  });

  setTimeout(() => {
    window.dispatchEvent(new Event('resize'));
    updateHudReadout();
  }, 80);
})();
</script>
`;

  if (html.includes('</body>')) {
    return html.replace('</body>', `${bridgeSnippet}</body>`);
  }
  return `${html}\n${bridgeSnippet}`;
}

export function pickIndianBrowserVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const preferredLangs = ['hi-IN', 'en-IN', 'en_IN', 'hi_IN'];
  for (const lang of preferredLangs) {
    const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
  }
  const indiaNamed = voices.find((v) =>
    /india|hindi|heera|ravi|neerja|prabhat|aditi|raveena|swara|madhur/i.test(`${v.name} ${v.lang}`),
  );
  if (indiaNamed) return indiaNamed;
  return voices.find((v) => v.lang.startsWith('en')) ?? voices[0];
}
