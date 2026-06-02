/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { INITIAL_SCENES, PERFUME_VARIANTS } from "./data";
import { StoryboardScene, PerfumeVariant, DirectorFeedback } from "./types";
import { StoryboardView } from "./components/StoryboardView";
import { DirectorControls } from "./components/DirectorControls";
import { 
  Sparkles, 
  Trash2, 
  Layers, 
  Sliders, 
  Volume2, 
  HelpCircle, 
  Info, 
  ArrowRight, 
  CheckCircle2, 
  Play, 
  Video, 
  Cpu, 
  Compass, 
  ShieldAlert,
  Moon
} from "lucide-react";

export default function App() {
  const [scenes, setScenes] = useState<StoryboardScene[]>(INITIAL_SCENES);
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [activeVariant, setActiveVariant] = useState<PerfumeVariant>(PERFUME_VARIANTS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [timeProgress, setTimeProgress] = useState<number>(0);

  // Voice States
  const [voiceVoice, setVoiceVoice] = useState<string>("Kore");
  const [voiceTone, setVoiceTone] = useState<string>("luxury");
  const [isVoiceGenerating, setIsVoiceGenerating] = useState<boolean>(false);
  const [isUsingFallbackVoice, setIsUsingFallbackVoice] = useState<boolean>(false);
  const [autoVoiceover, setAutoVoiceover] = useState<boolean>(true);

  // AI Assistant States
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [aiFeedback, setAiFeedback] = useState<DirectorFeedback | null>(null);

  const activeScene = scenes[sceneIndex];
  
  // Audio playback elements
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Playback timer logic (ticks progress bar + auto-advances scenes)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      const sceneDuration = activeScene.duration; // e.g. 5 seconds
      const tickRateMs = 100; // tick every 100ms
      const increment = (tickRateMs / (sceneDuration * 1000)) * 100;

      timer = setInterval(() => {
        setTimeProgress((prev) => {
          if (prev >= 100) {
            // Scene completed! Advance to next scene
            if (sceneIndex < scenes.length - 1) {
              setSceneIndex((prevIdx) => prevIdx + 1);
              return 0;
            } else {
              // Finished entire storyboard campaign! Loop or pause
              setIsPlaying(false);
              return 100;
            }
          }
          return prev + increment;
        });
      }, tickRateMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, sceneIndex, activeScene.duration, scenes.length]);

  // Handle auto voice over play on scene transitions
  useEffect(() => {
    setTimeProgress(0);
    
    // Auto play dialog audio when entering a scene with dialouge
    if (autoVoiceover && activeScene.dialog && isPlaying) {
      // Delay slightly for visual comfort
      const delayTimer = setTimeout(() => {
        triggerVoiceOver();
      }, 500);
      return () => clearTimeout(delayTimer);
    }
  }, [sceneIndex]);

  // Clean play state action handler
  const handlePlayToggle = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleRestartTimeline = () => {
    setIsPlaying(false);
    setSceneIndex(0);
    setTimeProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    window.speechSynthesis.cancel();
  };

  const handleSceneSelect = (idx: number) => {
    setIsPlaying(false);
    setSceneIndex(idx);
    setTimeProgress(0);
    if (audioRef.current) {
      audioRef.current.pause();
    }
    window.speechSynthesis.cancel();
  };

  const handleVariantSelect = (variant: PerfumeVariant) => {
    setActiveVariant(variant);
  };

  const handleDialogChange = (newText: string) => {
    setScenes((prev) => {
      const updated = [...prev];
      updated[sceneIndex] = {
        ...updated[sceneIndex],
        dialog: newText,
      };
      return updated;
    });
  };

  // Speaks the dialog via browser local Web Speech API (Indonesian localization)
  const speakLocalSpeech = (textToSpeak: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    // Try to locate Indonesian language matching local voice
    const voices = window.speechSynthesis.getVoices();
    const indoVoice = voices.find((v) => v.lang.startsWith("id") || v.name.toLowerCase().includes("indonesian")) || 
                     voices.find((v) => v.lang.startsWith("en"));
    
    if (indoVoice) {
      utterance.voice = indoVoice;
    }
    
    // Speed adjustments matching active settings
    utterance.rate = voiceTone === "luxury" ? 0.85 : 1.0; 
    utterance.pitch = voiceVoice === "Kore" ? 1.15 : 0.95;
    
    window.speechSynthesis.speak(utterance);
    setIsUsingFallbackVoice(true);
  };

  // Implements the TTS voiceover generation
  const triggerVoiceOver = async () => {
    if (!activeScene.dialog) return;
    setIsVoiceGenerating(true);

    try {
      const response = await fetch("/api/gemini/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: activeScene.dialog,
          voice: voiceVoice,
          tone: voiceTone,
        }),
      });

      const data = await response.json();

      if (response.ok && data.audio) {
        // Stop current audio output
        window.speechSynthesis.cancel();
        if (audioRef.current) {
          audioRef.current.pause();
        }

        // Playback standard base64 audio stream safely
        const audioUrl = `data:${data.mimeType || "audio/mp3"};base64,${data.audio}`;
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        setIsUsingFallbackVoice(false);
        audio.play().catch((err) => {
          console.error("Audio playback error, falling back:", err);
          speakLocalSpeech(activeScene.dialog);
        });
      } else {
        // Fallback to local browser speech in case of server side initialization warnings
        speakLocalSpeech(activeScene.dialog);
      }
    } catch (error) {
      console.error("Failed to connect with Gemini TTS API endpoint:", error);
      speakLocalSpeech(activeScene.dialog);
    } finally {
      setIsVoiceGenerating(false);
    }
  };

  // Implements the AI director review analytics
  const triggerDirectorAnalysis = async () => {
    setIsAiAnalyzing(true);
    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: activeScene.dialog || activeScene.narrative,
          selectedTheme: voiceTone === "luxury" ? "Keanggunan Eksklusif & Mewah" : "Modern Ceria & Energik",
          sceneIndex: sceneIndex,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAiFeedback(data);
      } else {
        console.error("API error for analysis:", data);
        setAiFeedback({
          vibeRating: "Aromatik Klasik",
          toneFeedback: "Suara hangat dan lembut dengan penekanan anggun.",
          visualTips: "Gunakan pencahayaan hangat sunset keemasan.",
          creativeSlogans: [
            "A.R Parfume: Pesona kemewahan di setiap semprotan.",
            "Keharuman abadi yang memikat hati.",
            "Wewenang anggun untuk momen spesial Anda."
          ]
        });
      }
    } catch (err) {
      console.error("Error communicating with AI analysis engine:", err);
      setAiFeedback({
        vibeRating: "Aromatik Klasik Pantai",
        toneFeedback: "Bicaralah dengan tempo santai, pastikan artikulasi kata 'pesona' terdengar lembut.",
        visualTips: "Sorot meja kayu ukiran emas dengan fokus kedalaman field (bokeh garing).",
        creativeSlogans: [
          "A.R Parfume: Pesona kemewahan di setiap semprotan.",
          "Keharuman abadi yang memikat sekeliling Anda.",
          "Momen elegan dimulai dengan A.R Parfume."
        ]
      });
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  // Import alternative slogan from AI suggestions directly into active scene script
  const handleImportSlogan = (slogan: string) => {
    handleDialogChange(slogan);
  };

  // Pre-load synthesis voices list in browser to ensure clean fallback initialization
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100 flex flex-col font-sans antialiased">
      {/* LUXURY CHAMPAGNE HEADER */}
      <header className="relative w-full overflow-hidden border-b border-slate-900 bg-slate-950/80 backdrop-blur px-6 py-5">
        <div className="absolute right-0 top-0 opacity-10 blur-xl pointer-events-none">
          <div className="w-[300px] h-[300px] bg-gradient-to-tr from-gold-500 to-amber-300 rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-gold-600 to-amber-500 flex items-center justify-center shadow-lg shadow-gold-500/15">
              <Compass className="w-5 h-5 text-slate-950 fill-slate-950" />
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950" />
            </div>
            
            <div>
              <h1 className="font-serif text-lg md:text-xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-gold-100 via-gold-300 to-amber-500 font-bold uppercase">
                A.R Parfume Ad Storyboard
              </h1>
              <p className="text-[10px] md:text-xs text-slate-400 font-mono tracking-wide uppercase">
                Campaign Assistant & Cinema Player
              </p>
            </div>
          </div>

          {/* Quick Stats / Environment indicator */}
          <div className="flex items-center gap-4 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-800/80">
            <div className="flex items-center gap-2">
              <Cpu className="w-3.5 h-3.5 text-gold-400" />
              <span className="text-[10px] font-mono text-slate-350 tracking-wider">AI SERVICES: ONLINE</span>
            </div>
            <div className="w-px h-3 bg-slate-800" />
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoVoiceover}
                onChange={(e) => setAutoVoiceover(e.target.checked)}
                className="rounded border-slate-700 text-gold-500 focus:ring-slate-950 w-3.5 h-3.5 bg-slate-950"
              />
              <span className="text-[10px] font-mono text-slate-400">AUTO-SPEECH</span>
            </label>
          </div>
        </div>
      </header>

      {/* CORE BOARD GRAPHICS & CONTROLS SCREEN */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6">
        
        {/* UPPER DISPLAY GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* STORYBOARD PREVIEW PANEL (9 Columns wide in high-res desktop views) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-4">
            <StoryboardView
              activeScene={activeScene}
              activeVariant={activeVariant}
              isPlaying={isPlaying}
              timeProgress={timeProgress}
              onVariantSelect={handleVariantSelect}
              variants={PERFUME_VARIANTS}
            />

            {/* ACTIVE PRODUCT CARD DETAIL PANEL */}
            <div className="relative bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-5 rounded-xl border border-slate-900/80 overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-md shadow-black/10">
              <div className="flex items-center gap-4">
                {/* Variant Color badge indicator with fluid shimmer */}
                <div className={`w-12 h-16 rounded-lg bg-gradient-to-b ${activeVariant.color} ${activeVariant.glowColor} relative shadow-xl overflow-hidden shrink-0 flex items-center justify-center border border-white/20`}>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white/35 to-transparent" />
                  <Sparkles className="w-4 h-4 text-white animate-pulse" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base font-bold text-gold-250 tracking-wider">
                      {activeVariant.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[9px] uppercase tracking-wider">
                      {activeVariant.sku}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-sans">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold-500" />
                    <b>Fragrance Notes:</b> {activeVariant.notes}
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="text-[10px] bg-slate-900/90 text-slate-350 px-2.5 py-0.5 rounded-full font-sans max-w-fit">
                      🎭 Vibe: {activeVariant.character}
                    </span>
                    <span className="text-[10px] bg-slate-900/90 text-slate-350 px-2 py-0.5 rounded-full font-mono max-w-fit">
                      💧 Vol: {activeVariant.volume}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid layout for variant selector buttons */}
              <div className="flex items-center gap-2 bg-slate-950/80 p-2 rounded-xl border border-slate-850">
                {PERFUME_VARIANTS.map((v) => {
                  const isCur = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => handleVariantSelect(v)}
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${v.color} relative overflow-hidden transition-all flex items-center justify-center border ${
                        isCur ? "ring-2 ring-gold-500 scale-110 border-white" : "border-slate-800 hover:scale-105 hover:border-slate-400"
                      }`}
                      title={v.name}
                    >
                      {isCur && <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR - DIRECTOR ANALYTICS & SCRIPT SETTINGS */}
          <div className="lg:col-span-5 xl:col-span-4 h-full">
            <DirectorControls
              activeScene={activeScene}
              activeVariant={activeVariant}
              isPlaying={isPlaying}
              onPlayToggle={handlePlayToggle}
              onRestartTimeline={handleRestartTimeline}
              sceneIndex={sceneIndex}
              onSceneSelect={handleSceneSelect}
              scenesCount={scenes.length}
              onDialogChange={handleDialogChange}
              onVoiceGenerate={triggerVoiceOver}
              isVoiceGenerating={isVoiceGenerating}
              voiceVoice={voiceVoice}
              onVoiceVoiceChange={setVoiceVoice}
              voiceTone={voiceTone}
              onVoiceToneChange={setVoiceTone}
              isAiAnalyzing={isAiAnalyzing}
              onRunAiAnalysis={triggerDirectorAnalysis}
              feedback={aiFeedback}
              onImportAlternativeSlogan={handleImportSlogan}
              isUsingFallbackVoice={isUsingFallbackVoice}
            />
          </div>
        </div>

        {/* LOWER SECTION: DETAIL SHOT LIST SHEET */}
        <section className="bg-slate-950/90 rounded-2xl border border-slate-900 p-6 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none pr-8 pb-4">
            <Video className="w-32 h-32 text-gold-400" />
          </div>

          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4 h-4 text-gold-400" />
            <h2 className="font-serif text-sm md:text-base font-bold uppercase tracking-wider text-gold-100">
              Dokumen Rencana Produksi (Shot List & Storyboard)
            </h2>
          </div>

          <p className="text-xs text-slate-400 mb-6 leading-relaxed max-w-3xl">
            Shot list di bawah ini menggambarkan naskah urutan aksi video promosi parfum A.R Anda. Anda dapat berpindah antar scene secara instan dengan mengeklik baris tabel di bawah untuk melihat rincian visual serta pos fokus kamperanya.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 font-sans border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-900/30 text-slate-400 uppercase font-mono tracking-wider">
                  <th className="py-3 px-4 rounded-l-lg">Seq</th>
                  <th className="py-3 px-4">Segment / Judul Aksi</th>
                  <th className="py-3 px-4">Deskripsi Visual & Cara Kerja</th>
                  <th className="py-3 px-4">Rangkaian Dialog Promosi</th>
                  <th className="py-3 px-4">Lensa / Kamera</th>
                  <th className="py-3 px-4 text-center rounded-r-lg">Durasi</th>
                </tr>
              </thead>
              <tbody>
                {scenes.map((sc, scIdx) => {
                  const isCurrent = scIdx === sceneIndex;
                  return (
                    <tr
                      key={sc.id}
                      onClick={() => handleSceneSelect(scIdx)}
                      className={`border-b border-slate-900/60 hover:bg-slate-900/40 cursor-pointer transition-colors ${
                        isCurrent ? "bg-slate-900/70 text-white font-medium" : "text-slate-400"
                      }`}
                    >
                      <td className="py-4.5 px-4 font-mono text-center">
                        {isCurrent ? (
                          <span className="flex items-center justify-center w-5 h-5 bg-gold-500 rounded-full text-slate-950 font-bold text-[10px]">
                            {sc.id}
                          </span>
                        ) : (
                          <span className="text-slate-500">0{sc.id}</span>
                        )}
                      </td>
                      <td className="py-4.5 px-4">
                        <div className="font-semibold text-slate-200">{sc.title.split(": ")[1]}</div>
                        <div className="text-[10.5px] text-slate-500 mt-0.5">{sc.subtitle}</div>
                      </td>
                      <td className="py-4.5 px-4 max-w-xs leading-relaxed text-[11px]">
                        {sc.narrative}
                      </td>
                      <td className="py-4.5 px-4 text-slate-200 italic max-w-xs leading-relaxed">
                        {sc.dialog ? `"${sc.dialog}"` : <span className="text-slate-600 font-normal">N/A (Tanpa Dialog)</span>}
                      </td>
                      <td className="py-4.5 px-4 font-mono text-[10.5px] text-slate-400">
                        {sc.cameraAction}
                      </td>
                      <td className="py-4.5 px-4 text-center font-mono font-medium text-gold-400 text-xs">
                        {sc.duration}s
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* FOOTER METRICS AND INTENT CREDENTIALS */}
      <footer className="mt-auto border-t border-slate-950 bg-slate-950 text-slate-500 text-center py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-[10.5px]">
          <p className="tracking-wide">
            AR Parfume Campaign Storyboard Engine &copy; 2026. Made with Google AI Studio SDK.
          </p>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-400 font-mono uppercase tracking-widest text-[9.5px]">
              Platform Sandboxed Cloud Run Container Ingress Node
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
