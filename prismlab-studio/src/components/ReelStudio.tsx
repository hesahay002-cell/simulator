import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import type {
  ExplanationLanguage,
  ReelScriptData,
  SimulationArtifact,
  SubjectSelection,
} from '../types/simulation';
import {
  buildWeightedWordTimeline,
  injectReelBridge,
  pickIndianBrowserVoice,
} from '../utils/reelHelpers';

interface ReelStudioProps {
  activeSim: SimulationArtifact;
  allSimulations: SimulationArtifact[];
  onSelectSim: (sim: SimulationArtifact) => void;
  onGenerateTopicForReel: (topic: string, subject: SubjectSelection, language: ExplanationLanguage) => Promise<void>;
  onRegisterCustomSim: (sim: SimulationArtifact) => void;
  isGeneratingSim: boolean;
  simGenError: string | null;
  simGenStatus: string | null;
}

type StudioSubTab = 'layout' | 'heading' | 'script' | 'tts';
type HighlightMode = 'pill' | 'color' | 'underline';
type TtsEngine = 'gemini' | 'browser';
type InputMode = 'paste' | 'topic';
type ScriptFidelity = 'teacher_polish' | 'keep_exact' | 'expand_viral';

const ACCENT_THEMES = [
  { id: 'sky', label: 'Cyan Sky', primary: '#38bdf8', soft: 'rgba(56, 189, 248, 0.16)', text: '#e0f2fe' },
  { id: 'amber', label: 'Amber Gold', primary: '#fbbf24', soft: 'rgba(251, 191, 36, 0.18)', text: '#fef3c7' },
  { id: 'emerald', label: 'Emerald Lab', primary: '#34d399', soft: 'rgba(52, 211, 153, 0.16)', text: '#d1fae5' },
  { id: 'rose', label: 'Coral Hook', primary: '#fb7185', soft: 'rgba(251, 113, 133, 0.18)', text: '#ffe4e6' },
  { id: 'violet', label: 'Violet Glow', primary: '#a78bfa', soft: 'rgba(167, 139, 250, 0.18)', text: '#ede9fe' },
] as const;

const BG_THEMES = [
  { id: 'obsidian', label: 'Deep Obsidian', topBg: '#090f1e', botBg: '#070b15' },
  { id: 'indigo', label: 'Indigo Studio', topBg: '#0f1632', botBg: '#0a0f24' },
  { id: 'slate', label: 'Frosted Slate', topBg: '#0f172a', botBg: '#0b1120' },
  { id: 'pitch', label: 'Pure Black', topBg: '#02040a', botBg: '#02040a' },
] as const;

const INDIAN_VOICES = [
  { id: 'Puck', label: 'Aarav · Energetic Indian Educator' },
  { id: 'Kore', label: 'Kavya · Warm Hinglish Explainer' },
  { id: 'Fenrir', label: 'Rohan · Deep Dramatic JEE Coach' },
  { id: 'Charon', label: 'Vikram · Calm IIT Professor' },
  { id: 'Zephyr', label: 'Ananya · Crisp Storyteller' },
] as const;

function buildDefaultReelScript(sim: SimulationArtifact): ReelScriptData {
  if (sim.reelScript?.narration) {
    return sim.reelScript;
  }
  const firstEq = sim.keyFormulas?.[0]?.equation || sim.subtopic;
  const firstTrap = sim.jeeTraps?.[0] || sim.summary;
  return {
    hookKicker: `${sim.subject.toUpperCase()} · IIT JEE ADVANCED`,
    heading: sim.title,
    subheading: firstEq,
    narration: `${sim.summary} ${firstTrap}`.trim(),
  };
}

export default function ReelStudio({
  activeSim,
  allSimulations,
  onSelectSim,
  onGenerateTopicForReel,
  onRegisterCustomSim,
  isGeneratingSim,
  simGenError,
  simGenStatus,
}: ReelStudioProps) {
  // Top creator mode: Paste custom text (Step Drawing) OR Quick Topic
  const [inputMode, setInputMode] = useState<InputMode>('paste');
  const [pastedTextInput, setPastedTextInput] = useState('');
  const [scriptFidelity, setScriptFidelity] = useState<ScriptFidelity>('teacher_polish');
  const [isGeneratingStoryboard, setIsGeneratingStoryboard] = useState(false);

  const [reelTopicInput, setReelTopicInput] = useState('');
  const [reelSubject, setReelSubject] = useState<SubjectSelection>('Auto');
  const [reelLang, setReelLang] = useState<ExplanationLanguage>('Hinglish');

  // 3-part layout percentages (always sum to 100)
  const [topPct, setTopPct] = useState(16);
  const [midPct, setMidPct] = useState(60);
  const [botPct, setBotPct] = useState(24);

  // Heading customization
  const initialScript = useMemo(() => buildDefaultReelScript(activeSim), [activeSim]);
  const [hookKicker, setHookKicker] = useState(initialScript.hookKicker);
  const [heading, setHeading] = useState(initialScript.heading);
  const [subheading, setSubheading] = useState(initialScript.subheading);
  const [watermark, setWatermark] = useState('@PrismLabJEE');
  const [showKicker, setShowKicker] = useState(true);
  const [showSubheading, setShowSubheading] = useState(true);
  const [headingAlign, setHeadingAlign] = useState<'center' | 'left'>('center');
  const [headingSize, setHeadingSize] = useState(19);
  const [headingColor, setHeadingColor] = useState('#f8fafc');

  // Visual style & SINGLE-SCREEN big canvas controls
  const [accentId, setAccentId] = useState<(typeof ACCENT_THEMES)[number]['id']>('amber');
  const [bgThemeId, setBgThemeId] = useState<(typeof BG_THEMES)[number]['id']>('obsidian');
  const [customTopBg, setCustomTopBg] = useState('#090f1e');
  const [customMidBg, setCustomMidBg] = useState('#030712');
  const [customBotBg, setCustomBotBg] = useState('#070b15');
  const [showZoneDividers, setShowZoneDividers] = useState(true);
  const [cleanSimMode, setCleanSimMode] = useState(true);
  const [hideGraphInReel, setHideGraphInReel] = useState(true);
  const [showKpisInReel, setShowKpisInReel] = useState(false);
  const [showHeadersInReel, setShowHeadersInReel] = useState(false);
  const [showLiveHudInReel, setShowLiveHudInReel] = useState(false);
  const [canvasZoom, setCanvasZoom] = useState(1.04);
  const [canvasPadding, setCanvasPadding] = useState(2);
  const [animateSlidersInReel, setAnimateSlidersInReel] = useState(true);
  const [sweepIntensity, setSweepIntensity] = useState(0.7);
  const [autoAdvanceStages, setAutoAdvanceStages] = useState(true);
  const [activeStageNum, setActiveStageNum] = useState(1);

  // Teleprompter customization
  const [narration, setNarration] = useState(initialScript.narration);
  const [scriptTone, setScriptTone] = useState('Energetic Indian Educator');
  const [scriptDurationSec, setScriptDurationSec] = useState(45);
  const [promptFontSize, setPromptFontSize] = useState(16);
  const [promptAlign, setPromptAlign] = useState<'center' | 'left'>('center');
  const [highlightMode, setHighlightMode] = useState<HighlightMode>('pill');
  const [pastWordColor, setPastWordColor] = useState('#f8fafc');
  const [upcomingWordColor, setUpcomingWordColor] = useState('#94a3b8');
  const [showProgressBar, setShowProgressBar] = useState(true);

  // TTS & Sync state
  const [ttsEngine, setTtsEngine] = useState<TtsEngine>('gemini');
  const [voiceName, setVoiceName] = useState<string>('Puck');
  const [indianStylePrompt, setIndianStylePrompt] = useState(
    'Warm, energetic Indian Hindi educator speaking natural spoken Hindi (hi-IN) smoothly mixed with crisp Indian-accented English scientific and mathematical terms, clear pauses, and engaging JEE teacher rhythm',
  );
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [syncOffsetSec, setSyncOffsetSec] = useState(0);

  // Runtime state
  const [subTab, setSubTab] = useState<StudioSubTab>('layout');
  const [isRecordingView, setIsRecordingView] = useState(false);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [studioStatus, setStudioStatus] = useState<string | null>(null);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioKeyText, setAudioKeyText] = useState<string>('');
  const [audioDurationSec, setAudioDurationSec] = useState<number>(38);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [isPlayingReel, setIsPlayingReel] = useState<boolean>(false);
  const [browserWordIdx, setBrowserWordIdx] = useState<number>(-1);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const teleprompterBoxRef = useRef<HTMLDivElement | null>(null);
  const lastStageSentRef = useRef<number>(1);
  const browserTimerRef = useRef<number | null>(null);

  // Sync defaults when user switches active simulation
  useEffect(() => {
    const next = buildDefaultReelScript(activeSim);
    setHookKicker(next.hookKicker);
    setHeading(next.heading);
    setSubheading(next.subheading);
    setNarration(next.narration);
    setCurrentTimeSec(0);
    setBrowserWordIdx(-1);
    setIsPlayingReel(false);
    lastStageSentRef.current = 1;
    setActiveStageNum(1);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
      setAudioKeyText('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSim.id]);

  // Cleanup audio object URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);
    };
  }, [audioUrl]);

  const accent = useMemo(
    () => ACCENT_THEMES.find((t) => t.id === accentId) ?? ACCENT_THEMES[1],
    [accentId],
  );

  // Apply background preset when bgThemeId changes
  const selectBgTheme = (id: (typeof BG_THEMES)[number]['id']) => {
    setBgThemeId(id);
    const found = BG_THEMES.find((b) => b.id === id);
    if (found) {
      setCustomTopBg(found.topBg);
      setCustomBotBg(found.botBg);
    }
  };

  const reelHtml = useMemo(
    () =>
      injectReelBridge(activeSim.html, {
        cleanMode: cleanSimMode,
        hideGraph: hideGraphInReel,
        showKpis: showKpisInReel,
        showCanvasHeaders: showHeadersInReel,
        showLiveHud: showLiveHudInReel,
        midBgColor: customMidBg,
        accentColor: accent.primary,
        canvasZoom,
        canvasPadding,
      }),
    [
      activeSim.html,
      cleanSimMode,
      hideGraphInReel,
      showKpisInReel,
      showHeadersInReel,
      showLiveHudInReel,
      customMidBg,
      accent.primary,
      canvasZoom,
      canvasPadding,
    ],
  );

  // Weighted word timeline normalized to actual WAV duration (or estimated duration)
  const effectiveDuration = useMemo(() => {
    if (ttsEngine === 'gemini' && audioUrl && audioDurationSec > 0.5) {
      return audioDurationSec;
    }
    const wordCount = narration.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(8, (wordCount / (2.35 * playbackRate)));
  }, [ttsEngine, audioUrl, audioDurationSec, narration, playbackRate]);

  const timeline = useMemo(
    () => buildWeightedWordTimeline(narration, effectiveDuration),
    [narration, effectiveDuration],
  );

  const activeWordIdx = useMemo(() => {
    if (ttsEngine === 'browser') return browserWordIdx;
    if (!isPlayingReel && currentTimeSec <= 0.01) return -1;
    const t = Math.max(0, currentTimeSec + syncOffsetSec);
    for (let i = 0; i < timeline.length; i++) {
      if (t >= timeline[i].startSec && t < timeline[i].endSec) return i;
    }
    if (t >= effectiveDuration && timeline.length > 0) return timeline.length - 1;
    return 0;
  }, [ttsEngine, browserWordIdx, isPlayingReel, currentTimeSec, syncOffsetSec, timeline, effectiveDuration]);

  // Keep active word smoothly centered in the bottom teleprompter container
  useEffect(() => {
    if (activeWordIdx < 0) return;
    const wordEl = wordRefs.current[activeWordIdx];
    const boxEl = teleprompterBoxRef.current;
    if (!wordEl || !boxEl) return;
    const targetTop = wordEl.offsetTop - boxEl.clientHeight / 2 + wordEl.offsetHeight / 2;
    boxEl.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
  }, [activeWordIdx]);

  const sendSimAction = useCallback((action: string, stage?: number) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'PRISMLAB_REEL_ACTION', action, stage },
        '*',
      );
    } catch {
      // ignore cross-frame edge cases
    }
  }, []);

  // Trigger iframe canvas ResizeObserver whenever 3-zone % or record view changes
  useEffect(() => {
    const id = window.setTimeout(() => sendSimAction('resize'), 60);
    return () => window.clearTimeout(id);
  }, [topPct, midPct, botPct, isRecordingView, sendSimAction]);

  // Live continuous Reel Choreography: switches Stage 1->2->3 AND smoothly animates simulation parameters!
  useEffect(() => {
    if (!isPlayingReel || timeline.length === 0) return;
    const progress =
      ttsEngine === 'browser'
        ? Math.max(0, activeWordIdx) / Math.max(1, timeline.length)
        : currentTimeSec / Math.max(1, effectiveDuration);

    if (autoAdvanceStages) {
      const desiredStage = progress < 0.33 ? 1 : progress < 0.67 ? 2 : 3;
      if (desiredStage !== lastStageSentRef.current) {
        lastStageSentRef.current = desiredStage;
        setActiveStageNum(desiredStage);
      }
    }
    try {
      iframeRef.current?.contentWindow?.postMessage(
        {
          type: 'PRISMLAB_REEL_ACTION',
          action: 'choreograph',
          progress,
          animateSliders: animateSlidersInReel,
          intensity: sweepIntensity,
        },
        '*',
      );
    } catch {
      // ignore cross-frame edge cases
    }
  }, [
    autoAdvanceStages,
    animateSlidersInReel,
    sweepIntensity,
    isPlayingReel,
    ttsEngine,
    activeWordIdx,
    timeline.length,
    currentTimeSec,
    effectiveDuration,
  ]);

  // 60fps RAF loop tracking <audio> currentTime cleanly
  useEffect(() => {
    if (ttsEngine !== 'gemini' || !isPlayingReel) return;
    let rafId = 0;
    const tick = () => {
      if (audioRef.current) {
        setCurrentTimeSec(audioRef.current.currentTime);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [ttsEngine, isPlayingReel]);

  // Keep <audio> playbackRate synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // 3-slider auto-balancing logic (Top + Middle + Bottom === 100)
  function updateTopPct(nextTop: number) {
    const clampedTop = Math.min(36, Math.max(10, nextTop));
    const rem = 100 - clampedTop;
    const ratio = midPct / Math.max(1, midPct + botPct);
    let nextMid = Math.round(rem * ratio);
    nextMid = Math.min(78, Math.max(30, nextMid));
    let nextBot = 100 - clampedTop - nextMid;
    if (nextBot < 12) {
      nextBot = 12;
      nextMid = 100 - clampedTop - nextBot;
    }
    setTopPct(clampedTop);
    setMidPct(nextMid);
    setBotPct(nextBot);
  }

  function updateMidPct(nextMid: number) {
    const clampedMid = Math.min(78, Math.max(30, nextMid));
    const rem = 100 - clampedMid;
    const ratio = topPct / Math.max(1, topPct + botPct);
    let nextTop = Math.round(rem * ratio);
    nextTop = Math.min(36, Math.max(10, nextTop));
    let nextBot = 100 - clampedMid - nextTop;
    if (nextBot < 12) {
      nextBot = 12;
      nextTop = 100 - clampedMid - nextBot;
    }
    setTopPct(nextTop);
    setMidPct(clampedMid);
    setBotPct(nextBot);
  }

  function updateBotPct(nextBot: number) {
    const clampedBot = Math.min(48, Math.max(12, nextBot));
    const rem = 100 - clampedBot;
    const ratio = midPct / Math.max(1, midPct + topPct);
    let nextMid = Math.round(rem * ratio);
    nextMid = Math.min(78, Math.max(30, nextMid));
    let nextTop = 100 - clampedBot - nextMid;
    if (nextTop < 10) {
      nextTop = 10;
      nextMid = 100 - clampedBot - nextTop;
    }
    setTopPct(nextTop);
    setMidPct(nextMid);
    setBotPct(clampedBot);
  }

  async function handleGenerateFromPastedText(e: React.FormEvent) {
    e.preventDefault();
    const txt = pastedTextInput.trim();
    if (txt.length < 6) {
      setStudioError('Kam se kam 6 characters ka text ya explanation paste karein.');
      return;
    }
    setStudioError(null);
    setIsGeneratingStoryboard(true);
    setStudioStatus('Building single-screen step-by-step teacher drawing from your text...');
    try {
      const resp = await fetch('/api/generate-text-storyboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pastedText: txt,
          subject: reelSubject,
          language: reelLang,
          scriptMode: scriptFidelity,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error || 'Could not build storyboard simulation.');
      const d = json.data;
      const created: SimulationArtifact = {
        id: `storyboard-${Date.now()}`,
        title: d.title,
        subject: d.subject,
        subtopic: d.subtopic,
        language: d.language,
        summary: d.summary,
        keyFormulas: d.keyFormulas || [],
        jeeTraps: d.jeeTraps || [],
        conceptsCovered: d.conceptsCovered || [],
        reelScript: d.reelScript,
        html: d.html,
        createdAt: new Date().toISOString(),
        isPreset: false,
      };
      onRegisterCustomSim(created);
      setStudioStatus(
        d.fallbackUsed
          ? 'Step-by-step teacher board & your synced script ready! Click Play Synced Reel.'
          : 'Custom single-screen step-by-step simulation ready! Click Play Synced Reel.',
      );
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : 'Storyboard generation failed.');
      setStudioStatus(null);
    } finally {
      setIsGeneratingStoryboard(false);
    }
  }

  async function generateGeminiAudio(): Promise<string | null> {
    const cleanText = narration.trim();
    if (!cleanText) {
      setStudioError('Teleprompter script cannot be empty.');
      return null;
    }
    setStudioError(null);
    setIsGeneratingAudio(true);
    setStudioStatus('Generating natural Indian voiceover (WAV)...');
    try {
      const resp = await fetch('/api/generate-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          voiceName,
          style: indianStylePrompt,
          language: reelLang,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json?.error || 'Could not generate Gemini TTS audio.');
      }
      const binaryStr = atob(json.audioBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: json.mimeType || 'audio/wav' });
      const nextUrl = URL.createObjectURL(blob);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      setAudioUrl(nextUrl);
      setAudioKeyText(`${cleanText}__${voiceName}__${indianStylePrompt}`);
      setStudioStatus('Indian voiceover ready — click Play Reel to preview synced highlight.');
      return nextUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'TTS generation failed.';
      setStudioError(`${msg} (Tip: You can switch to "Browser Indian Voice" below for instant offline preview.)`);
      setStudioStatus(null);
      return null;
    } finally {
      setIsGeneratingAudio(false);
    }
  }

  function startBrowserSpeech(startFromWord = 0) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStudioError('Browser speech synthesis is unavailable here. Use Gemini Studio Voice.');
      return;
    }
    window.speechSynthesis.cancel();
    if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);

    const startChar = timeline[startFromWord]?.charStart ?? 0;
    const spokenText = narration.slice(startChar);
    if (!spokenText.trim()) return;

    const utter = new SpeechSynthesisUtterance(spokenText);
    const voices = window.speechSynthesis.getVoices();
    const hasDevanagari = /[\u0900-\u097F]/.test(spokenText) || reelLang === 'Hinglish';
    const chosen = pickIndianBrowserVoice(voices);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else {
      utter.lang = hasDevanagari ? 'hi-IN' : 'en-IN';
    }
    utter.rate = playbackRate;
    utter.pitch = 1.02;

    let boundaryFired = false;
    utter.onboundary = (e) => {
      boundaryFired = true;
      const globalChar = startChar + e.charIndex;
      const idx = timeline.findIndex((w) => globalChar >= w.charStart && globalChar <= w.charEnd + 1);
      if (idx >= 0) setBrowserWordIdx(idx);
    };

    // Fallback timer if browser voice doesn't emit onboundary events
    const t0 = performance.now();
    const baseOffset = timeline[startFromWord]?.startSec ?? 0;
    browserTimerRef.current = window.setInterval(() => {
      if (boundaryFired) return;
      const elapsed = (performance.now() - t0) / 1000 + baseOffset;
      const idx = timeline.findIndex((w) => elapsed >= w.startSec && elapsed < w.endSec);
      if (idx >= 0) setBrowserWordIdx(idx);
    }, 80);

    utter.onend = () => {
      if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);
      setIsPlayingReel(false);
    };
    utter.onerror = () => {
      if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);
      setIsPlayingReel(false);
    };

    setBrowserWordIdx(startFromWord);
    setIsPlayingReel(true);
    sendSimAction('play');
    window.speechSynthesis.speak(utter);
  }

  async function handlePlayPauseReel() {
    setStudioError(null);
    if (isPlayingReel) {
      if (ttsEngine === 'gemini' && audioRef.current) {
        audioRef.current.pause();
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);
      }
      setIsPlayingReel(false);
      sendSimAction('pause');
      return;
    }

    if (ttsEngine === 'browser') {
      startBrowserSpeech(Math.max(0, activeWordIdx));
      return;
    }

    const expectedKey = `${narration.trim()}__${voiceName}__${indianStylePrompt}`;
    let targetUrl = audioUrl;
    if (!targetUrl || audioKeyText !== expectedKey) {
      targetUrl = await generateGeminiAudio();
      if (!targetUrl) return;
    }

    if (audioRef.current) {
      if (audioRef.current.src !== targetUrl) {
        audioRef.current.src = targetUrl;
      }
      audioRef.current.playbackRate = playbackRate;
      try {
        await audioRef.current.play();
        setIsPlayingReel(true);
        sendSimAction('play');
      } catch {
        setStudioError('Click Play Reel again to allow browser audio playback.');
      }
    }
  }

  function handleRestartReel() {
    setCurrentTimeSec(0);
    setBrowserWordIdx(-1);
    lastStageSentRef.current = 1;
    setActiveStageNum(1);
    sendSimAction('setStage', 1);
    sendSimAction('reset');
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (browserTimerRef.current) window.clearInterval(browserTimerRef.current);
    setIsPlayingReel(false);
    if (teleprompterBoxRef.current) {
      teleprompterBoxRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleSeekWord(wordIndex: number) {
    const target = timeline[wordIndex];
    if (!target) return;
    if (ttsEngine === 'browser') {
      startBrowserSpeech(wordIndex);
      return;
    }
    setCurrentTimeSec(target.startSec);
    if (audioRef.current && audioUrl) {
      audioRef.current.currentTime = target.startSec;
      if (!isPlayingReel) {
        audioRef.current.play().then(() => {
          setIsPlayingReel(true);
          sendSimAction('play');
        }).catch(() => {});
      }
    }
  }

  async function handleRegenerateScript() {
    setStudioError(null);
    setIsGeneratingScript(true);
    setStudioStatus('Crafting detailed Indian-style Reel script...');
    try {
      const resp = await fetch('/api/generate-reel-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: activeSim.title,
          subject: activeSim.subject,
          language: reelLang,
          tone: scriptTone,
          durationSec: scriptDurationSec,
          contextSummary: activeSim.summary,
        }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json?.error || 'Could not generate Reel script.');
      const d = json.data as ReelScriptData;
      setHookKicker(d.hookKicker);
      setHeading(d.heading);
      setSubheading(d.subheading);
      setNarration(d.narration);
      setCurrentTimeSec(0);
      setBrowserWordIdx(-1);
      setStudioStatus('New detailed Reel script applied! Click Play Reel to generate Indian voiceover.');
    } catch (err) {
      setStudioError(err instanceof Error ? err.message : 'Failed to generate script.');
      setStudioStatus(null);
    } finally {
      setIsGeneratingScript(false);
    }
  }

  function handleDownloadWav() {
    if (!audioUrl) {
      setStudioError('Generate Indian Voiceover first to download the .wav audio file.');
      return;
    }
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `${activeSim.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-indian-voiceover.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // Shared 9:16 Reel Canvas component rendered in both normal studio & clean recording mode
  const reelFrame = (
    <div
      className="relative flex flex-col overflow-hidden rounded-[26px] border border-slate-700/70 shadow-2xl select-none"
      style={{
        width: isRecordingView ? 'min(92vw, calc(88vh * 9 / 16))' : 'min(100%, 405px)',
        aspectRatio: '9 / 16',
        background: customMidBg,
      }}
    >
      {/* ZONE 1: Customizable Top Heading Banner (exact topPct%) */}
      <div
        className="relative shrink-0 box-border flex flex-col justify-center px-5 py-2.5 overflow-hidden transition-all duration-150"
        style={{
          height: `${topPct}%`,
          backgroundColor: customTopBg,
          textAlign: headingAlign,
          borderBottom: showZoneDividers ? `1px solid ${accent.primary}44` : 'none',
        }}
      >
        {showKicker && (
          <div
            className="text-[10px] font-bold tracking-[0.14em] uppercase truncate mb-1"
            style={{ color: accent.primary }}
          >
            {hookKicker}
          </div>
        )}
        <h2
          className="font-bold leading-tight text-balance line-clamp-2"
          style={{
            fontSize: `${headingSize}px`,
            color: headingColor,
          }}
        >
          {heading}
        </h2>
        {showSubheading && subheading && (
          <div
            className="mt-1 font-serif italic text-xs truncate"
            style={{ color: accent.text }}
          >
            {subheading}
          </div>
        )}
        {watermark.trim() && (
          <div className="mt-0.5 text-[10px] font-mono text-slate-500">
            {watermark}
          </div>
        )}
      </div>

      {/* ZONE 2: Middle Live Simulation Viewport (exact midPct%, dynamically 100%-fit) */}
      <div
        className="relative shrink-0 box-border w-full overflow-hidden"
        style={{
          height: `${midPct}%`,
          backgroundColor: customMidBg,
          borderBottom: showZoneDividers ? `1px solid ${accent.primary}44` : 'none',
        }}
      >
        <iframe
          ref={iframeRef}
          key={`${activeSim.id}-${cleanSimMode}-${hideGraphInReel}-${showKpisInReel}-${showHeadersInReel}-${showLiveHudInReel}-${customMidBg}-${accent.primary}-${canvasZoom}-${canvasPadding}`}
          title={`Reel Preview — ${activeSim.title}`}
          srcDoc={reelHtml}
          sandbox="allow-scripts"
          className="h-full w-full border-0"
          style={{ backgroundColor: customMidBg }}
        />
      </div>

      {/* ZONE 3: Bottom Word-Highlighted Synchronized Teleprompter (exact botPct%) */}
      <div
        className="relative shrink-0 box-border flex flex-col px-4 py-2.5 overflow-hidden"
        style={{
          height: `${botPct}%`,
          backgroundColor: customBotBg,
        }}
      >
        <div
          ref={teleprompterBoxRef}
          className="flex-1 overflow-y-auto pr-1 leading-relaxed scroll-smooth"
          style={{
            fontSize: `${promptFontSize}px`,
            textAlign: promptAlign,
          }}
        >
          <div className="py-1.5 flex flex-wrap gap-x-1.5 gap-y-1" style={{ justifyContent: promptAlign === 'center' ? 'center' : 'flex-start' }}>
            {timeline.map((item, idx) => {
              const isActive = idx === activeWordIdx;
              const isPast = activeWordIdx >= 0 && idx < activeWordIdx;
              return (
                <span
                  key={`${idx}-${item.charStart}`}
                  ref={(el) => {
                    wordRefs.current[idx] = el;
                  }}
                  onClick={() => handleSeekWord(idx)}
                  title="Click to jump playback here"
                  className="cursor-pointer rounded-md px-1 py-0.5 font-semibold transition-all duration-100"
                  style={
                    isActive
                      ? highlightMode === 'pill'
                        ? {
                            backgroundColor: accent.primary,
                            color: '#030712',
                            transform: 'scale(1.06)',
                            boxShadow: `0 0 14px ${accent.soft}`,
                          }
                        : highlightMode === 'underline'
                          ? {
                              color: accent.primary,
                              borderBottom: `2.5px solid ${accent.primary}`,
                              transform: 'scale(1.04)',
                            }
                          : {
                              color: accent.primary,
                              transform: 'scale(1.06)',
                            }
                      : {
                          color: isPast ? pastWordColor : upcomingWordColor,
                        }
                  }
                >
                  {item.word}
                </span>
              );
            })}
          </div>
        </div>

        {/* Optional bottom audio progress bar */}
        {showProgressBar && (
          <div className="mt-1.5 h-1 w-full rounded-full bg-slate-800/90 overflow-hidden shrink-0">
            <div
              className="h-full transition-all duration-100"
              style={{
                width: `${Math.min(100, Math.max(0, (activeWordIdx >= 0 ? (activeWordIdx + 1) / Math.max(1, timeline.length) : 0) * 100))}%`,
                backgroundColor: accent.primary,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );

  if (isRecordingView) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4">
        <audio
          ref={audioRef}
          onLoadedMetadata={() => {
            if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
              setAudioDurationSec(audioRef.current.duration);
            }
          }}
          onEnded={() => {
            setIsPlayingReel(false);
          }}
        />
        {reelFrame}
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-2">
          <button
            type="button"
            onClick={handlePlayPauseReel}
            disabled={isGeneratingAudio}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 cursor-pointer whitespace-nowrap"
          >
            {isGeneratingAudio ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isPlayingReel ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlayingReel ? 'Pause Reel' : 'Play Reel'}</span>
          </button>
          <button
            type="button"
            onClick={handleRestartReel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
          <button
            type="button"
            onClick={() => setIsRecordingView(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-rose-400 cursor-pointer whitespace-nowrap"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Exit Record View</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <audio
        ref={audioRef}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setAudioDurationSec(audioRef.current.duration);
          }
        }}
        onEnded={() => {
          setIsPlayingReel(false);
        }}
      />

      {/* Top Creator Deck: Paste Text (Step-by-Step Drawing) OR Quick Topic */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-50">
              Single-Screen Step-by-Step Reel Studio (9:16 · Indian Hindi TTS)
            </h1>
            <p className="text-xs text-slate-400">
              Apna explanation ya theorem text paste karein — ek badi single screen par step-by-step drawing + Indian Hindi voiceover sync ho jayega.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center rounded-xl border border-slate-700/70 bg-slate-950/75 p-1">
              <button
                type="button"
                onClick={() => setInputMode('paste')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  inputMode === 'paste' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Paste Text → Step Drawing
              </button>
              <button
                type="button"
                onClick={() => setInputMode('topic')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  inputMode === 'topic' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Quick Topic
              </button>
            </div>
            <button
              type="button"
              onClick={handleDownloadWav}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>.wav</span>
            </button>
            <button
              type="button"
              onClick={() => setIsRecordingView(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Clean Record View</span>
            </button>
          </div>
        </div>

        {inputMode === 'paste' ? (
          <form onSubmit={handleGenerateFromPastedText} className="space-y-2.5">
            <textarea
              rows={3}
              value={pastedTextInput}
              onChange={(e) => setPastedTextInput(e.target.value)}
              placeholder="Yahan apna text, theorem ya explanation paste karein — jaise: 'Centroid ka definition bata kar Triangle ABC draw karo, medians AD BE CF dikhao aur vertices A, B, C change karke prove karo G = (A+B+C)/3 hamesha 2:1 ratio mein rehta hai.'"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400 mr-1">Instant Demos:</span>
                <button
                  type="button"
                  onClick={() => {
                    const found = allSimulations.find((s) => s.id === 'preset-centroid');
                    if (found) onSelectSim(found);
                  }}
                  className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-2.5 py-1 text-amber-200 hover:bg-amber-500/20 cursor-pointer"
                >
                  Centroid + Changing Vertices
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const found = allSimulations.find((s) => s.id === 'preset-circle-tangent-perp');
                    if (found) onSelectSim(found);
                  }}
                  className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                >
                  Circle Tangent ⊥ Radius Proof
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={scriptFidelity}
                  onChange={(e) => setScriptFidelity(e.target.value as ScriptFidelity)}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
                >
                  <option value="teacher_polish">Explain My Text (Teacher हिन्दी+Eng)</option>
                  <option value="keep_exact">Use My Exact Pasted Text</option>
                  <option value="expand_viral">Expand Notes Into Full 45s Script</option>
                </select>
                <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/70 p-1">
                  {(['Hinglish', 'English'] as ExplanationLanguage[]).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setReelLang(l)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                        reelLang === l ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {l === 'Hinglish' ? 'हिन्दी + Eng' : l}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={isGeneratingStoryboard || pastedTextInput.trim().length < 6}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {isGeneratingStoryboard ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                  <span>{isGeneratingStoryboard ? 'Drawing Board...' : 'Draw & Explain My Text'}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!reelTopicInput.trim()) return;
              onGenerateTopicForReel(reelTopicInput.trim(), reelSubject, reelLang);
            }}
            className="flex flex-col lg:flex-row lg:items-center gap-2.5"
          >
            <input
              type="text"
              value={reelTopicInput}
              onChange={(e) => setReelTopicInput(e.target.value)}
              placeholder="Enter any Physics, Chemistry, or Maths topic (e.g. Centroid, Circle Tangent Proof, Taylor Series, Lenz Law)..."
              className="flex-1 rounded-xl border border-slate-700/70 bg-slate-950/75 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/70 p-1">
                {(['Auto', 'Physics', 'Chemistry', 'Mathematics'] as SubjectSelection[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setReelSubject(s)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                      reelSubject === s ? 'bg-slate-800 text-sky-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {s === 'Mathematics' ? 'Maths' : s}
                  </button>
                ))}
              </div>
              <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/70 p-1">
                {(['Hinglish', 'English'] as ExplanationLanguage[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setReelLang(l)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                      reelLang === l ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {l === 'Hinglish' ? 'हिन्दी + Eng' : l}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={isGeneratingSim || !reelTopicInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-4 py-2 text-xs font-semibold text-white hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {isGeneratingSim ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                <span>{isGeneratingSim ? 'Creating Reel...' : 'Generate Reel Topic'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Active Simulation Switcher + Status */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Active Lab:</span>
            <select
              value={activeSim.id}
              onChange={(e) => {
                const found = allSimulations.find((s) => s.id === e.target.value);
                if (found) onSelectSim(found);
              }}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 max-w-[290px]"
            >
              {allSimulations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subject} · {s.title}
                </option>
              ))}
            </select>
          </div>
          {(studioStatus || simGenStatus) && (
            <span className="text-xs font-medium text-emerald-400">{studioStatus || simGenStatus}</span>
          )}
          {(studioError || simGenError) && (
            <span className="text-xs font-medium text-rose-400">{studioError || simGenError}</span>
          )}
        </div>
      </section>

      {/* Main Split: Left 9:16 Phone Canvas + Right Customization Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 9:16 Vertical Reel Preview + Master Playback Bar */}
        <div className="lg:col-span-5 flex flex-col items-center gap-3.5">
          {reelFrame}

          {/* Master Synced Reel Controls */}
          <div className="glass-surface w-full max-w-[405px] rounded-2xl p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handlePlayPauseReel}
                disabled={isGeneratingAudio}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {isGeneratingAudio ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing Indian Voice...</span>
                  </>
                ) : isPlayingReel ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>Pause Reel</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Play Synced Reel</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleRestartReel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Live Stage Switcher inside Simulation */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
              <span className="text-[11px] text-slate-400">Sim Stage:</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setActiveStageNum(n);
                      lastStageSentRef.current = n;
                      sendSimAction('setStage', n);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      activeStageNum === n
                        ? 'bg-sky-500/25 text-sky-300 border border-sky-400/50'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    Stage {n}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => sendSimAction('togglePlay')}
                  className="rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400 cursor-pointer"
                >
                  Sim Play/Pause
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Deep Customization Controls */}
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-5">
          {/* Sub-Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            {(
              [
                ['layout', '1. 3-Part Screen %'],
                ['heading', '2. Heading & Colors'],
                ['script', '3. Teleprompter & AI Script'],
                ['tts', '4. Indian TTS & Sync'],
              ] as Array<[StudioSubTab, string]>
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  subTab === id
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* SUB-TAB 1: 3-Part Screen Split % */}
          {subTab === 'layout' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    3-Zone Vertical Ratio (Total = {topPct + midPct + botPct}%)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Adjust any slider — the other two zones automatically rebalance so your 9:16 Reel always fills 100% cleanly.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setTopPct(16); setMidPct(60); setBotPct(24); }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400 cursor-pointer"
                  >
                    Board (16/60/24)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTopPct(12); setMidPct(72); setBotPct(16); }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-emerald-300 hover:border-emerald-400 cursor-pointer"
                  >
                    Max Sim (12/72/16)
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTopPct(20); setMidPct(50); setBotPct(30); }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400 cursor-pointer"
                  >
                    20 / 50 / 30
                  </button>
                  <button
                    type="button"
                    onClick={() => { setTopPct(22); setMidPct(42); setBotPct(36); }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400 cursor-pointer"
                  >
                    Script Focus
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Top Zone — Heading &amp; Hook Banner</span>
                    <span className="font-mono tabular-nums text-sky-400 font-semibold">{topPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={36}
                    value={topPct}
                    onChange={(e) => updateTopPct(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Middle Zone — Single Simulation Screen Height</span>
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">{midPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={78}
                    value={midPct}
                    onChange={(e) => updateMidPct(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </label>

                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Bottom Zone — Word-Synced Teleprompter</span>
                    <span className="font-mono tabular-nums text-amber-400 font-semibold">{botPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={48}
                    value={botPct}
                    onChange={(e) => updateBotPct(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </label>
              </div>

              {/* Single Canvas Zoom & Padding Customization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800/80">
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Drawing Size / Zoom</span>
                    <span className="font-mono tabular-nums text-sky-400 font-semibold">{Math.round(canvasZoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.85}
                    max={1.45}
                    step={0.05}
                    value={canvasZoom}
                    onChange={(e) => setCanvasZoom(Number(e.target.value))}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </label>
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Screen Outer Padding (0 = Edge-to-Edge)</span>
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">{canvasPadding}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    step={1}
                    value={canvasPadding}
                    onChange={(e) => setCanvasPadding(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideGraphInReel}
                    onChange={(e) => setHideGraphInReel(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Single Simulation Screen Only (Hide 2nd Graph)</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cleanSimMode}
                    onChange={(e) => setCleanSimMode(e.target.checked)}
                    className="accent-sky-400"
                  />
                  <span>Clean Reel Simulation (hide buttons &amp; sliders)</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showKpisInReel}
                    onChange={(e) => setShowKpisInReel(e.target.checked)}
                    className="accent-sky-400"
                  />
                  <span>Show Bottom KPI Boxes Inside Middle Zone</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showHeadersInReel}
                    onChange={(e) => setShowHeadersInReel(e.target.checked)}
                    className="accent-sky-400"
                  />
                  <span>Show Simulation Title Headers</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showLiveHudInReel}
                    onChange={(e) => setShowLiveHudInReel(e.target.checked)}
                    className="accent-amber-400"
                  />
                  <span>Show Floating Parameter HUD</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={animateSlidersInReel}
                    onChange={(e) => setAnimateSlidersInReel(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  <span>Auto-Animate Sliders Live During Reel</span>
                </label>
              </div>

              {animateSlidersInReel && (
                <label className="block space-y-1.5 pt-2 border-t border-slate-800/70">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">Live Parameter Animation Sweep Intensity</span>
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                      {Math.round(sweepIntensity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={0.95}
                    step={0.05}
                    value={sweepIntensity}
                    onChange={(e) => setSweepIntensity(Number(e.target.value))}
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </label>
              )}
            </div>
          )}

          {/* SUB-TAB 2: Heading & Visual Theme Customization */}
          {subTab === 'heading' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-300">Hook Kicker (Top Tag)</span>
                  <input
                    type="text"
                    value={hookKicker}
                    onChange={(e) => setHookKicker(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-300">Channel / Watermark Handle</span>
                  <input
                    type="text"
                    value={watermark}
                    onChange={(e) => setWatermark(e.target.value)}
                    placeholder="@YourChannel"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-300">Main Reel Heading</span>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-sm font-semibold text-slate-100 focus:border-sky-400 focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-slate-300">Formula / Subheading Strip</span>
                <input
                  type="text"
                  value={subheading}
                  onChange={(e) => setSubheading(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs font-serif italic text-sky-300 focus:border-sky-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Heading Size</span>
                    <span className="font-mono tabular-nums text-sky-400">{headingSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={28}
                    value={headingSize}
                    onChange={(e) => setHeadingSize(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-xs text-slate-300 block">Alignment</span>
                  <div className="flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                    {(['center', 'left'] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => setHeadingAlign(al)}
                        className={`flex-1 rounded-md py-1 text-xs capitalize cursor-pointer ${
                          headingAlign === al ? 'bg-slate-800 text-sky-300' : 'text-slate-400'
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs text-slate-300 block">Heading Text Color</span>
                  <input
                    type="color"
                    value={headingColor}
                    onChange={(e) => setHeadingColor(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300 block">Highlight &amp; Hook Accent Color</span>
                  <div className="flex flex-wrap gap-1.5">
                    {ACCENT_THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setAccentId(t.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs border cursor-pointer ${
                          accentId === t.id
                            ? 'border-slate-200 bg-slate-800 text-slate-50'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: t.primary }} />
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300 block">Top &amp; Bottom Preset Themes</span>
                  <div className="flex flex-wrap gap-1.5">
                    {BG_THEMES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => selectBgTheme(b.id)}
                        className={`rounded-lg px-2.5 py-1.5 text-xs border cursor-pointer ${
                          bgThemeId === b.id
                            ? 'border-sky-400 bg-slate-800 text-sky-200'
                            : 'border-slate-800 bg-slate-950 text-slate-400'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-800/80">
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-300 block">Top Zone BG</span>
                  <input
                    type="color"
                    value={customTopBg}
                    onChange={(e) => setCustomTopBg(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-300 block">Middle Sim BG</span>
                  <input
                    type="color"
                    value={customMidBg}
                    onChange={(e) => setCustomMidBg(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-300 block">Bottom Script BG</span>
                  <input
                    type="color"
                    value={customBotBg}
                    onChange={(e) => setCustomBotBg(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-300 block">Spoken Words</span>
                  <input
                    type="color"
                    value={pastWordColor}
                    onChange={(e) => setPastWordColor(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-300 block">Upcoming Words</span>
                  <input
                    type="color"
                    value={upcomingWordColor}
                    onChange={(e) => setUpcomingWordColor(e.target.value)}
                    className="h-8 w-full rounded-lg border border-slate-700 bg-slate-950 px-1 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showKicker} onChange={(e) => setShowKicker(e.target.checked)} />
                  <span>Show Kicker Tag</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showSubheading} onChange={(e) => setShowSubheading(e.target.checked)} />
                  <span>Show Formula Strip</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showZoneDividers} onChange={(e) => setShowZoneDividers(e.target.checked)} />
                  <span>Show Zone Dividers</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showProgressBar} onChange={(e) => setShowProgressBar(e.target.checked)} />
                  <span>Show Audio Progress Bar</span>
                </label>
              </div>
            </div>
          )}

          {/* SUB-TAB 3: Teleprompter & AI Viral Script */}
          {subTab === 'script' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400 block">Style / Tone</span>
                    <select
                      value={scriptTone}
                      onChange={(e) => setScriptTone(e.target.value)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value="Energetic Indian Educator">Energetic Indian Educator</option>
                      <option value="Dramatic JEE Trap Hook">Dramatic JEE Trap Hook</option>
                      <option value="Calm Deep-Dive IIT Professor">Calm Deep-Dive IIT Professor</option>
                      <option value="Fast Viral Curiosity Reel">Fast Viral Curiosity Reel</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400 block">Duration</span>
                    <select
                      value={scriptDurationSec}
                      onChange={(e) => setScriptDurationSec(Number(e.target.value))}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      <option value={30}>30 sec Reel</option>
                      <option value={45}>45 sec Reel</option>
                      <option value={60}>60 sec Deep Dive</option>
                      <option value={75}>75 sec Detailed</option>
                    </select>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleRegenerateScript}
                  disabled={isGeneratingScript}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {isGeneratingScript ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                  <span>AI Write Detailed Script</span>
                </button>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Teleprompter Narration (Edit any word — click any word in preview to jump)</span>
                  <span className="font-mono tabular-nums text-slate-400">
                    {timeline.length} words · ~{Math.round(effectiveDuration)}s
                  </span>
                </div>
                <textarea
                  rows={6}
                  value={narration}
                  onChange={(e) => {
                    setNarration(e.target.value);
                    setCurrentTimeSec(0);
                    setBrowserWordIdx(-1);
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/75 p-3 text-sm text-slate-100 leading-relaxed focus:border-sky-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Teleprompter Text Size</span>
                    <span className="font-mono tabular-nums text-amber-400">{promptFontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={13}
                    max={24}
                    value={promptFontSize}
                    onChange={(e) => setPromptFontSize(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>

                <div className="space-y-1">
                  <span className="text-xs text-slate-300 block">Word Highlight Style</span>
                  <div className="flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                    {(
                      [
                        ['pill', 'Glow Pill'],
                        ['color', 'Color'],
                        ['underline', 'Underline'],
                      ] as Array<[HighlightMode, string]>
                    ).map(([m, lbl]) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setHighlightMode(m)}
                        className={`flex-1 rounded-md py-1 text-xs cursor-pointer ${
                          highlightMode === m ? 'bg-slate-800 text-amber-300' : 'text-slate-400'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-xs text-slate-300 block">Text Alignment</span>
                  <div className="flex rounded-lg border border-slate-700 bg-slate-950 p-0.5">
                    {(['center', 'left'] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() => setPromptAlign(al)}
                        className={`flex-1 rounded-md py-1 text-xs capitalize cursor-pointer ${
                          promptAlign === al ? 'bg-slate-800 text-sky-300' : 'text-slate-400'
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={autoAdvanceStages}
                  onChange={(e) => setAutoAdvanceStages(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>Auto-Switch Simulation Stages (1 → 2 → 3) automatically during narration</span>
              </label>
            </div>
          )}

          {/* SUB-TAB 4: Indian TTS & Exact Synchronization */}
          {subTab === 'tts' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-300 block">Voice Engine</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTtsEngine('gemini')}
                    className={`rounded-xl border p-3 text-left cursor-pointer ${
                      ttsEngine === 'gemini'
                        ? 'border-sky-400 bg-sky-500/10 text-slate-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold">Studio Indian Hindi AI Voice (Recommended)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Authentic Indian Hindi (hi-IN) voice with natural English science/math pronunciation, exportable .wav audio, exact millisecond word sync.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTtsEngine('browser')}
                    className={`rounded-xl border p-3 text-left cursor-pointer ${
                      ttsEngine === 'browser'
                        ? 'border-emerald-400 bg-emerald-500/10 text-slate-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <div className="text-xs font-semibold">Browser Indian Voice (Instant Offline)</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Uses device en-IN / hi-IN voice immediately with zero API quota usage.
                    </div>
                  </button>
                </div>
              </div>

              {ttsEngine === 'gemini' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-slate-300">Indian Speaker Persona</span>
                      <select
                        value={voiceName}
                        onChange={(e) => setVoiceName(e.target.value)}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs text-slate-100"
                      >
                        {INDIAN_VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={generateGeminiAudio}
                        disabled={isGeneratingAudio}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/50 bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/30 disabled:opacity-60 cursor-pointer"
                      >
                        {isGeneratingAudio ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Volume2 className="h-3.5 w-3.5" />}
                        <span>{isGeneratingAudio ? 'Synthesizing...' : 'Generate Indian Voiceover'}</span>
                      </button>
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-slate-300">Indian Delivery Style Instruction</span>
                    <input
                      type="text"
                      value={indianStylePrompt}
                      onChange={(e) => setIndianStylePrompt(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/75 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
                    />
                  </label>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
                <label className="block space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Speaking Speed</span>
                    <span className="font-mono tabular-nums text-sky-400">{playbackRate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={1.35}
                    step={0.05}
                    value={playbackRate}
                    onChange={(e) => setPlaybackRate(Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Word-Sync Fine Offset</span>
                    <span className="font-mono tabular-nums text-amber-400">
                      {syncOffsetSec >= 0 ? '+' : ''}{syncOffsetSec.toFixed(2)}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.6}
                    max={0.6}
                    step={0.05}
                    value={syncOffsetSec}
                    onChange={(e) => setSyncOffsetSec(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
