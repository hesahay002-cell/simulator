import React, { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  Check,
  Code2,
  Copy,
  Download,
  Film,
  FlaskConical,
  Loader2,
  Maximize2,
  Minimize2,
  Sigma,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import ReelStudio from './components/ReelStudio';
import { CURATED_JEE_TOPICS, PRESET_SIMULATIONS } from './data/presetSimulations';
import type {
  ExplanationLanguage,
  SimulationArtifact,
  SubjectSelection,
} from './types/simulation';

type WorkspaceTab = 'simulator' | 'reel' | 'library' | 'source' | 'guide';

const STORAGE_KEY = 'prismlab_saved_simulations_v1';

function slugifyFilename(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${cleaned || 'jee-simulation'}.html`;
}

export default function App() {
  const [savedSims, setSavedSims] = useState<SimulationArtifact[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item): item is SimulationArtifact => Boolean(item && typeof item.title === 'string' && typeof item.html === 'string' && item.html.length > 50))
        .map((item) => ({
          ...item,
          keyFormulas: Array.isArray(item.keyFormulas) ? item.keyFormulas : [],
          jeeTraps: Array.isArray(item.jeeTraps) ? item.jeeTraps : [],
          conceptsCovered: Array.isArray(item.conceptsCovered) ? item.conceptsCovered : [],
        }));
    } catch {
      return [];
    }
  });

  const [activeSim, setActiveSim] = useState<SimulationArtifact>(PRESET_SIMULATIONS[0]);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('simulator');

  const [topicInput, setTopicInput] = useState('');
  const [subjectChoice, setSubjectChoice] = useState<SubjectSelection>('Auto');
  const [languageChoice, setLanguageChoice] = useState<ExplanationLanguage>('English');
  const [refineInput, setRefineInput] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{ topic: string; subject: SubjectSelection } | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedSims));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedSims]);

  const allSimulations = useMemo(
    () => [...savedSims, ...PRESET_SIMULATIONS],
    [savedSims],
  );

  function handleDownloadHtml(sim: SimulationArtifact = activeSim) {
    const blob = new Blob([sim.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = slugifyFilename(sim.title);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusNote(`Exported ${slugifyFilename(sim.title)} — ready to open offline in any browser.`);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function postJsonWithWarmupRetry(url: string, body: Record<string, unknown>): Promise<Record<string, any>> {
    const maxWarmupAttempts = 4;
    for (let attempt = 1; attempt <= maxWarmupAttempts; attempt++) {
      let response: Response;
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      } catch {
        if (attempt < maxWarmupAttempts) {
          setStatusNote(`Connecting to simulation engine (attempt ${attempt}/${maxWarmupAttempts})...`);
          await new Promise((r) => setTimeout(r, 2500));
          continue;
        }
        throw new Error('Network connection interrupted. Please wait a moment and click Retry.');
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        if (attempt < maxWarmupAttempts) {
          setStatusNote(`Server is warming up (attempt ${attempt}/${maxWarmupAttempts}) — retrying automatically...`);
          await new Promise((r) => setTimeout(r, 3000));
          continue;
        }
        throw new Error('Server is still starting up. Please wait a few seconds and click Retry.');
      }

      if (contentType.includes('application/x-ndjson') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let finalResult: Record<string, any> | null = null;
        let streamError: Error | null = null;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() ?? '';
            for (const line of lines) {
              const clean = line.trim();
              if (!clean) continue;
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              let evt: Record<string, any>;
              try {
                evt = JSON.parse(clean);
              } catch {
                continue;
              }
              if (evt.type === 'status' && typeof evt.message === 'string') {
                setStatusNote(evt.message);
              } else if (evt.type === 'error') {
                streamError = new Error(String(evt.error || 'Simulation generation failed.'));
                throw streamError;
              } else if (evt.type === 'result' && evt.data) {
                finalResult = evt.data;
              }
            }
          }

          if (buffer.trim()) {
            try {
              const evt = JSON.parse(buffer.trim());
              if (evt.type === 'error') {
                streamError = new Error(String(evt.error || 'Simulation generation failed.'));
                throw streamError;
              }
              if (evt.type === 'result' && evt.data) finalResult = evt.data;
            } catch (e) {
              if (e === streamError) throw e;
            }
          }
        } catch (err) {
          if (err === streamError) throw err;
          if (!finalResult && attempt < maxWarmupAttempts) {
            setStatusNote(`Connection interrupted — retrying (${attempt}/${maxWarmupAttempts})...`);
            await new Promise((r) => setTimeout(r, 2500));
            continue;
          }
          if (!finalResult) {
            throw new Error('Connection interrupted while generating simulation. Please click Retry.');
          }
        }

        if (finalResult && typeof finalResult.html === 'string' && finalResult.html.length > 50) {
          return finalResult;
        }
        if (attempt < maxWarmupAttempts) {
          setStatusNote(`Retrying simulation engine (${attempt}/${maxWarmupAttempts})...`);
          await new Promise((r) => setTimeout(r, 2000));
          continue;
        }
        throw new Error('Simulation stream ended before completing. Please click Retry.');
      }

      const rawText = await response.text();
      const trimmed = rawText.trimStart();
      if (trimmed.startsWith('<')) {
        if (attempt < maxWarmupAttempts) {
          setStatusNote(`Server is warming up (attempt ${attempt}/${maxWarmupAttempts}) — retrying automatically...`);
          await new Promise((r) => setTimeout(r, 3000));
          continue;
        }
        throw new Error('Server is still starting up. Please wait a few seconds and click Retry.');
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let data: Record<string, any> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error('Received an invalid response from the server. Please click Retry.');
      }

      if (!response.ok) {
        const errText =
          typeof data?.error === 'string'
            ? data.error
            : (data?.error as { message?: string } | undefined)?.message || 'Request failed. Please try again.';
        throw new Error(errText);
      }

      return data;
    }
    throw new Error('Server is still starting up. Please click Retry.');
  }

  async function handleGenerate(
    overrideTopic?: string,
    overrideSubject?: SubjectSelection,
    overrideLanguage?: ExplanationLanguage,
    stayInReelTab = false,
  ) {
    const targetTopic = (overrideTopic ?? topicInput).trim();
    const targetSubject = overrideSubject ?? subjectChoice;
    const targetLanguage = overrideLanguage ?? languageChoice;
    if (!targetTopic) {
      setErrorMsg('Enter any Physics, Chemistry, or Mathematics topic first.');
      return;
    }

    setErrorMsg(null);
    setStatusNote(null);
    setLastAttempt({ topic: targetTopic, subject: targetSubject });
    setIsGenerating(true);

    try {
      const data = await postJsonWithWarmupRetry('/api/generate-simulation', {
        topic: targetTopic,
        subject: targetSubject,
        language: targetLanguage,
      });

      const created: SimulationArtifact = {
        id: `custom-${Date.now()}`,
        title: data.title,
        subject: data.subject,
        subtopic: data.subtopic,
        language: data.language,
        summary: data.summary,
        keyFormulas: data.keyFormulas || [],
        jeeTraps: data.jeeTraps || [],
        conceptsCovered: data.conceptsCovered || [],
        reelScript: data.reelScript,
        html: data.html,
        createdAt: new Date().toISOString(),
        isPreset: false,
      };

      setSavedSims((prev) => [created, ...prev]);
      setActiveSim(created);
      if (!stayInReelTab) {
        setActiveTab('simulator');
      }
      setStatusNote(`Generated standalone simulation "${created.title}". Click Download HTML to save offline.`);
    } catch (err) {
      setStatusNote(null);
      setErrorMsg(err instanceof Error ? err.message : 'Simulation generation failed.');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleRefine(e: React.FormEvent) {
    e.preventDefault();
    const instruction = refineInput.trim();
    if (!instruction) return;

    setErrorMsg(null);
    setStatusNote(null);
    setIsRefining(true);

    try {
      const data = await postJsonWithWarmupRetry('/api/refine-simulation', {
        currentHtml: activeSim.html,
        instruction,
        topic: activeSim.title,
        language: languageChoice,
      });

      const updated: SimulationArtifact = {
        id: `refined-${Date.now()}`,
        title: data.title || activeSim.title,
        subject: data.subject || activeSim.subject,
        subtopic: data.subtopic || activeSim.subtopic,
        language: languageChoice,
        summary: data.summary || activeSim.summary,
        keyFormulas: data.keyFormulas?.length ? data.keyFormulas : activeSim.keyFormulas,
        jeeTraps: data.jeeTraps?.length ? data.jeeTraps : activeSim.jeeTraps,
        conceptsCovered: data.conceptsCovered?.length ? data.conceptsCovered : activeSim.conceptsCovered,
        reelScript: data.reelScript ?? activeSim.reelScript,
        html: data.html,
        createdAt: new Date().toISOString(),
        isPreset: false,
      };

      setSavedSims((prev) => [updated, ...prev]);
      setActiveSim(updated);
      setRefineInput('');
      setStatusNote('Simulation upgraded and saved to your library.');
    } catch (err) {
      setStatusNote(null);
      setErrorMsg(err instanceof Error ? err.message : 'Refinement failed.');
    } finally {
      setIsRefining(false);
    }
  }

  async function handleCopyHtml() {
    try {
      await navigator.clipboard.writeText(activeSim.html);
      setCopiedSource(true);
      setTimeout(() => setCopiedSource(false), 1800);
    } catch {
      setErrorMsg('Clipboard access unavailable; use Download HTML instead.');
    }
  }

  function handleDeleteSaved(id: string) {
    setSavedSims((prev) => prev.filter((item) => item.id !== id));
    if (activeSim.id === id) {
      setActiveSim(PRESET_SIMULATIONS[0]);
    }
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-200 selection:bg-sky-500/30">
      {/* Ambient studio backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-[12%] h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="absolute top-20 right-[10%] h-[380px] w-[380px] rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-0 left-[45%] h-[340px] w-[480px] rounded-full bg-emerald-500/8 blur-[130px]" />
      </div>

      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="relative z-20 border-b border-slate-800/80 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-3.5">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="text-left text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            PrismLab Studio
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                activeTab === 'simulator'
                  ? 'text-sky-400 border-b border-sky-400'
                  : 'hover:text-slate-100'
              }`}
            >
              Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reel')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                activeTab === 'reel'
                  ? 'text-amber-300 border-b border-amber-300'
                  : 'hover:text-slate-100'
              }`}
            >
              Reel Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('library')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                activeTab === 'library'
                  ? 'text-sky-400 border-b border-sky-400'
                  : 'hover:text-slate-100'
              }`}
            >
              Topic Library
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                activeTab === 'source'
                  ? 'text-sky-400 border-b border-sky-400'
                  : 'hover:text-slate-100'
              }`}
            >
              HTML Source
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors pb-0.5 ${
                activeTab === 'guide'
                  ? 'text-sky-400 border-b border-sky-400'
                  : 'hover:text-slate-100'
              }`}
            >
              JEE Guide
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleDownloadHtml(activeSim)}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download HTML</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="relative z-10 flex md:hidden items-center gap-2 overflow-x-auto border-b border-slate-800/80 px-4 py-2 text-xs font-medium">
        {(['simulator', 'reel', 'library', 'source', 'guide'] as WorkspaceTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-md px-3 py-1.5 capitalize whitespace-nowrap shrink-0 ${
              activeTab === tab ? 'bg-sky-500/20 text-sky-300' : 'text-slate-400'
            }`}
          >
            {tab === 'source'
              ? 'HTML Source'
              : tab === 'library'
                ? 'Topic Library'
                : tab === 'guide'
                  ? 'JEE Guide'
                  : tab === 'reel'
                    ? 'Reel Studio'
                    : 'Simulator'}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 py-5 space-y-5">
        {/* Workspace Generator Toolbar (hidden inside Reel Studio which has its own dedicated Reel bar) */}
        {activeTab !== 'reel' && (
          <section className="glass-panel rounded-2xl p-4 sm:p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
            className="flex flex-col lg:flex-row lg:items-center gap-3"
          >
            <div className="flex-1 min-w-0">
              <label htmlFor="topic-input" className="sr-only">
                Physics, Chemistry, or Mathematics Topic
              </label>
              <input
                id="topic-input"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Type any Physics, Chemistry, or Maths topic up to IIT JEE Advanced (e.g. Taylor Series, Complex Roots of Unity, Carnot Cycle, SN2)..."
                className="w-full rounded-xl border border-slate-700/70 bg-slate-950/75 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {/* Segmented Subject Control */}
              <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/70 p-1">
                {(['Auto', 'Physics', 'Chemistry', 'Mathematics'] as SubjectSelection[]).map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => setSubjectChoice(subj)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      subjectChoice === subj
                        ? 'bg-slate-800 text-sky-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {subj === 'Mathematics' ? 'Maths' : subj}
                  </button>
                ))}
              </div>

              {/* Segmented Language Control */}
              <div className="flex items-center rounded-xl border border-slate-700/60 bg-slate-950/70 p-1">
                {(['English', 'Hinglish'] as ExplanationLanguage[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguageChoice(lang)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      languageChoice === lang
                        ? 'bg-slate-800 text-emerald-300'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang === 'Hinglish' ? 'हिन्दी + Eng' : lang}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-white hover:from-sky-400 hover:to-indigo-400 disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Building Simulation...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate Simulation</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick-Switch Preset Bar */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/70">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400 mr-1">Instant Labs:</span>
              {allSimulations.slice(0, 7).map((sim) => {
                const isActive = sim.id === activeSim.id;
                return (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => {
                      setActiveSim(sim);
                      setActiveTab('simulator');
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                        : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {sim.subject === 'Physics' ? (
                      <Atom className="h-3 w-3 text-sky-400" />
                    ) : sim.subject === 'Chemistry' ? (
                      <FlaskConical className="h-3 w-3 text-amber-400" />
                    ) : (
                      <Sigma className="h-3 w-3 text-emerald-400" />
                    )}
                    <span className="max-w-[190px] truncate">{sim.title}</span>
                  </button>
                );
              })}
            </div>

            {statusNote && (
              <p className="text-xs font-medium text-emerald-400">{statusNote}</p>
            )}
            {errorMsg && (
              <div className="flex items-center gap-2.5 text-xs font-medium text-rose-400">
                <span>{errorMsg}</span>
                {lastAttempt && !isGenerating && (
                  <button
                    type="button"
                    onClick={() => handleGenerate(lastAttempt.topic, lastAttempt.subject)}
                    className="rounded-md border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>
          </section>
        )}

        {/* Tab 0: 9:16 Viral Reel Studio */}
        {activeTab === 'reel' && (
          <ReelStudio
            activeSim={activeSim}
            allSimulations={allSimulations}
            onSelectSim={(sim) => setActiveSim(sim)}
            onGenerateTopicForReel={(topic, subject, lang) =>
              handleGenerate(topic, subject, lang, true)
            }
            onRegisterCustomSim={(sim) => {
              setSavedSims((prev) => [sim, ...prev]);
              setActiveSim(sim);
            }}
            isGeneratingSim={isGenerating}
            simGenError={errorMsg}
            simGenStatus={statusNote}
          />
        )}

        {/* Tab 1: Active Interactive Simulator */}
        {activeTab === 'simulator' && (
          <div className="space-y-5">
            {/* Simulation Metadata & Stage Controls */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1 max-w-3xl">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span>{activeSim.subject}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSim.subtopic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeSim.language}</span>
                  <span aria-hidden="true">·</span>
                  <span>Standalone HTML5</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-50 text-balance">
                  {activeSim.title}
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {activeSim.summary}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('reel')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>Make Viral Reel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('source')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Inspect HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isFullscreen ? (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" />
                      <span>Exit Fullscreen</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Fullscreen</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Sandboxed Simulation Stage */}
            <div
              className={
                isFullscreen
                  ? 'fixed inset-0 z-50 bg-[#050811] p-3 flex flex-col gap-2'
                  : 'glass-panel rounded-2xl overflow-hidden'
              }
            >
              {isFullscreen && (
                <div className="flex items-center justify-between px-3 py-1.5">
                  <span className="text-sm font-semibold text-slate-100">
                    {activeSim.title}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadHtml(activeSim)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download HTML</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsFullscreen(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 cursor-pointer"
                    >
                      <Minimize2 className="h-3.5 w-3.5" />
                      <span>Close</span>
                    </button>
                  </div>
                </div>
              )}

              <iframe
                key={activeSim.id}
                title={activeSim.title}
                srcDoc={activeSim.html}
                sandbox="allow-scripts"
                className={
                  isFullscreen
                    ? 'w-full flex-1 rounded-xl border border-slate-800 bg-[#060a14]'
                    : 'w-full h-[760px] border-0 bg-[#060a14]'
                }
              />
            </div>

            {/* Refinement Prompt Bar */}
            <section className="glass-surface rounded-2xl p-4">
              <form
                onSubmit={handleRefine}
                className="flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 shrink-0">
                  <Wand2 className="h-4 w-4 text-sky-400" />
                  <span>Upgrade This Simulation</span>
                </div>
                <input
                  type="text"
                  value={refineInput}
                  onChange={(e) => setRefineInput(e.target.value)}
                  placeholder="Ask to add vectors, graphs, Hinglish explanations, or a specific JEE Advanced trap..."
                  className="flex-1 rounded-xl border border-slate-700/70 bg-slate-950/70 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isRefining || !refineInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isRefining ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Upgrading...</span>
                    </>
                  ) : (
                    <span>Apply Refinement</span>
                  )}
                </button>
              </form>
            </section>

            {/* Detailed Equations, Concepts & JEE Advanced Traps */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="glass-surface rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-semibold text-slate-100">
                  Key Mathematical Laws &amp; Equations
                </h2>
                <div className="divide-y divide-slate-800/80">
                  {(activeSim.keyFormulas ?? []).map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="text-xs font-medium text-slate-400">
                        {item.name}
                      </div>
                      <div className="font-serif italic text-base text-sky-300">
                        {item.equation}
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-surface rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-semibold text-slate-100">
                  IIT JEE Advanced Conceptual Traps &amp; Coverage
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-300 list-disc pl-5">
                  {(activeSim.jeeTraps ?? []).map((trap, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {trap}
                    </li>
                  ))}
                </ul>
                {(activeSim.conceptsCovered ?? []).length > 0 && (
                  <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">Concepts visualized: </span>
                    {(activeSim.conceptsCovered ?? []).join(' · ')}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* Tab 2: Topic Library & Saved Simulations */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            {savedSims.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-semibold text-slate-100">
                  Your Generated Simulations
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedSims.map((sim) => (
                    <article
                      key={sim.id}
                      className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="text-xs text-slate-400">
                          {sim.subject} · {sim.subtopic} · {sim.language}
                        </div>
                        <h3 className="text-base font-semibold text-slate-50">
                          {sim.title}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {sim.summary}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/70">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveSim(sim);
                            setActiveTab('simulator');
                          }}
                          className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/30 cursor-pointer"
                        >
                          Open Lab
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadHtml(sim)}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer"
                          >
                            Export HTML
                          </button>
                          <button
                            type="button"
                            aria-label="Delete simulation"
                            onClick={() => handleDeleteSaved(sim.id)}
                            className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-100">
                Instant Built-In JEE Advanced Labs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PRESET_SIMULATIONS.map((sim) => (
                  <article
                    key={sim.id}
                    className="glass-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-400">
                        {sim.subject} · {sim.subtopic} · Instant Offline Ready
                      </div>
                      <h3 className="text-base font-semibold text-slate-50">
                        {sim.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {sim.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-2 border-t border-slate-800/70">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSim(sim);
                          setActiveTab('simulator');
                        }}
                        className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 cursor-pointer"
                      >
                        Launch Interactive Lab
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadHtml(sim)}
                        className="rounded-lg border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer"
                      >
                        Download .html
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-100">
                One-Click High-Yield JEE Advanced Topic Ideas
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {CURATED_JEE_TOPICS.map((item) => (
                  <article
                    key={item.title}
                    className="glass-surface rounded-2xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="text-xs text-slate-400">
                        {item.subject} · {item.subtopic}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-100 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.hint}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        setTopicInput(item.title);
                        setSubjectChoice(item.subject);
                        handleGenerate(item.title, item.subject);
                      }}
                      className="rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 disabled:opacity-50 cursor-pointer"
                    >
                      Generate Now
                    </button>
                  </article>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* Tab 3: Standalone HTML Source Viewer */}
        {activeTab === 'source' && (
          <section className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Standalone Offline HTML5 Source — {activeSim.title}
                </h2>
                <p className="text-xs text-slate-400">
                  Zero external CDNs or libraries. Save this single file and open it in Chrome, Edge, or mobile browser offline.
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyHtml}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400 cursor-pointer"
                >
                  {copiedSource ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy HTML</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadHtml(activeSim)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download .html</span>
                </button>
              </div>
            </div>
            <pre className="max-h-[650px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-300 leading-relaxed">
              <code>{activeSim.html}</code>
            </pre>
          </section>
        )}

        {/* Tab 4: JEE Guide */}
        {activeTab === 'guide' && (
          <section className="glass-panel rounded-2xl p-6 space-y-5 max-w-4xl">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-50">
                How to Master IIT JEE Advanced Concepts with PrismLab Studio
              </h2>
              <p className="text-sm text-slate-400">
                Every generated file is an independent, self-contained interactive laboratory designed for deep intuition rather than passive reading.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="glass-surface rounded-xl p-4 space-y-1.5">
                <div className="text-sm font-semibold text-sky-300">01. Enter Any Topic</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Type broad chapters or hyper-specific JEE Advanced subtopics like &ldquo;Doppler effect with wind and moving wall&rdquo; or &ldquo;Nernst equation concentration cell&rdquo;. Choose Hinglish if you prefer conversational explanations.
                </p>
              </div>
              <div className="glass-surface rounded-xl p-4 space-y-1.5">
                <div className="text-sm font-semibold text-emerald-300">02. Explore 3 Learning Stages</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Switch between Stage 1 (visual intuition), Stage 2 (synchronized curves &amp; derivations), and Stage 3 (critical boundary traps where JEE questions twist variables).
                </p>
              </div>
              <div className="glass-surface rounded-xl p-4 space-y-1.5">
                <div className="text-sm font-semibold text-amber-300">03. Export &amp; Revise Offline</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Click Download HTML to save the complete simulation as a single .html file. Share it with classmates, embed it in notes, or revise offline on your laptop or phone.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
