import React, { useState } from "react";
import { StoryboardScene, PerfumeVariant, DirectorFeedback } from "../types";
import { Play, Pause, Sparkles, Wand2, Volume2, HelpCircle, Save, Check, RefreshCw, MessageSquare, Flame } from "lucide-react";

interface DirectorControlsProps {
  activeScene: StoryboardScene;
  activeVariant: PerfumeVariant;
  isPlaying: boolean;
  onPlayToggle: () => void;
  onRestartTimeline: () => void;
  sceneIndex: number;
  onSceneSelect: (idx: number) => void;
  scenesCount: number;
  onDialogChange: (text: string) => void;
  onVoiceGenerate: () => void;
  isVoiceGenerating: boolean;
  voiceVoice: string;
  onVoiceVoiceChange: (voice: string) => void;
  voiceTone: string;
  onVoiceToneChange: (tone: string) => void;
  isAiAnalyzing: boolean;
  onRunAiAnalysis: () => void;
  feedback: DirectorFeedback | null;
  onImportAlternativeSlogan: (slogan: string) => void;
  isUsingFallbackVoice: boolean;
}

export const DirectorControls: React.FC<DirectorControlsProps> = ({
  activeScene,
  activeVariant,
  isPlaying,
  onPlayToggle,
  onRestartTimeline,
  sceneIndex,
  onSceneSelect,
  scenesCount,
  onDialogChange,
  onVoiceGenerate,
  isVoiceGenerating,
  voiceVoice,
  onVoiceVoiceChange,
  voiceTone,
  onVoiceToneChange,
  isAiAnalyzing,
  onRunAiAnalysis,
  feedback,
  onImportAlternativeSlogan,
  isUsingFallbackVoice,
}) => {
  const [editingDialog, setEditingDialog] = useState(activeScene.dialog);

  // Sync state whenever the activeScene switches
  React.useEffect(() => {
    setEditingDialog(activeScene.dialog || "");
  }, [activeScene.id, activeScene.dialog]);

  const handleApplyDialog = () => {
    onDialogChange(editingDialog);
  };

  return (
    <div className="flex flex-col gap-6 w-full h-full bg-slate-900/45 p-6 rounded-2xl border border-slate-800/60 backdrop-blur-sm shadow-xl">
      
      {/* SECTION 1: TIMELINE & CAMPAIGN CONTROLS */}
      <div>
        <h3 className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
          Timeline & Scene Sequencer
        </h3>

        {/* Scene Selector Bubble Buttons */}
        <div className="grid grid-cols-5 gap-2 mb-4">
          {Array.from({ length: scenesCount }).map((_, idx) => {
            const isCurrent = idx === sceneIndex;
            return (
              <button
                key={idx}
                onClick={() => onSceneSelect(idx)}
                className={`py-2 px-1 rounded-lg text-xs font-mono transition-all border ${
                  isCurrent
                    ? "bg-gradient-to-br from-gold-600 to-amber-500 text-slate-950 border-gold-400 scale-[1.04] font-bold shadow-lg shadow-gold-500/10"
                    : "bg-slate-950/80 text-slate-400 border-slate-800/80 hover:text-white hover:bg-slate-900"
                }`}
              >
                SCENE {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Timeline Action Bar */}
        <div className="flex items-center gap-3">
          <button
            onClick={onPlayToggle}
            className={`flex-1 py-3 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${
              isPlaying
                ? "bg-rose-600 text-white hover:bg-rose-700 shadow-md shadow-rose-600/10"
                : "bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 text-slate-950 hover:from-gold-400 hover:to-amber-200 shadow-lg shadow-gold-500/15"
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current fill-white" />
                <span>Pause Kampanye</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current text-slate-950" />
                <span>Simulasikan Kampanye</span>
              </>
            )}
          </button>

          <button
            onClick={onRestartTimeline}
            className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-slate-300 hover:text-gold-400 transition-colors"
            title="Restart Timeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SECTION 2: AUDIO VOICE-OVER PRESCRIPTION & SCRIPT */}
      <div className="border-t border-slate-800/50 pt-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
            Vocal Script & Dialogue (Lip-Sync)
          </h3>
          <span className="text-[10px] text-slate-500 font-mono">Scene {sceneIndex + 1}</span>
        </div>

        {activeScene.speaker !== "-" ? (
          <div className="flex flex-col gap-3">
            <div className="relative">
              <textarea
                value={editingDialog}
                onChange={(e) => setEditingDialog(e.target.value)}
                placeholder="Tulis dialog promosi..."
                className="w-full text-sm bg-slate-950 text-slate-200 border border-slate-800 rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-gold-500 min-h-[90px] resize-none tracking-wide"
              />
              {editingDialog !== activeScene.dialog && (
                <button
                  onClick={handleApplyDialog}
                  className="absolute bottom-2.5 right-2.5 px-3 py-1 bg-gold-500 hover:bg-gold-400 text-slate-950 rounded-lg text-xs font-medium flex items-center gap-1 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  Apply
                </button>
              )}
            </div>

            {/* Voice presets select */}
            <div className="grid grid-cols-2 gap-3 bg-slate-950/50 p-3 rounded-xl border border-slate-900">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-mono text-slate-500">Karakter Suara</label>
                <select
                  value={voiceVoice}
                  onChange={(e) => onVoiceVoiceChange(e.target.value)}
                  className="text-xs bg-slate-950 border border-slate-800 px-2 py-1.5 rounded-md text-slate-300 focus:outline-none"
                >
                  <option value="Kore">Kore (Anggun & Lembut)</option>
                  <option value="Zephyr">Zephyr (Ramah & Hangat)</option>
                  <option value="Puck">Puck (Lively & Ceria)</option>
                  <option value="Charon">Charon (Professional & Tegas)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] uppercase font-mono text-slate-500">Gaya Intonasi</label>
                <select
                  value={voiceTone}
                  onChange={(e) => onVoiceToneChange(e.target.value)}
                  className="text-xs bg-slate-950 border border-slate-800 px-2 py-1.5 rounded-md text-slate-300 focus:outline-none"
                >
                  <option value="warm">Warm & Cozy</option>
                  <option value="cheerful">Cheerful & Dynamic</option>
                  <option value="luxury">Luxury & Exclusive</option>
                  <option value="natural">Natural Speech</option>
                </select>
              </div>
            </div>

            {/* Voice generation request button */}
            <button
              onClick={onVoiceGenerate}
              disabled={isVoiceGenerating || !editingDialog}
              className={`w-full py-2.5 px-4 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-gold-500/40 rounded-xl text-xs text-slate-200 hover:text-gold-300 transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${isVoiceGenerating ? "animate-pulse" : ""}`}
            >
              {isVoiceGenerating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Sedang Meregenerasi Suara...</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Dengarkan Voice Over ({isUsingFallbackVoice ? "Browser Local" : "Gemini AI Voice"})</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 text-center">
            <Sparkles className="w-5 h-5 text-gold-500/60 mx-auto mb-1.5 animate-pulse" />
            <p className="text-xs text-slate-400 leading-normal">
              Scene ini tidak memiliki dialog percakapan. Voice-over atau narasi deskriptif akan digerakkan otomatis selama pemutaran simulasinya.
            </p>
          </div>
        )}
      </div>

      {/* SECTION 3: AI DIRECTOR REVIEW & SUGGESTIONS */}
      <div className="border-t border-slate-800/50 pt-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-gold-400 rounded-full" />
            Asisten AI Director (Ulasan & Ide Solusi)
          </h3>
          <button
            onClick={onRunAiAnalysis}
            disabled={isAiAnalyzing}
            className="px-2.5 py-1 bg-slate-950 hover:bg-slate-900 text-gold-300 border border-slate-850 hover:border-gold-500/40 rounded-lg text-[10px] flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            {isAiAnalyzing ? <RefreshCw className="w-3 h-3 animate-spin"/> : <Wand2 className="w-3 h-3" />}
            {isAiAnalyzing ? "Menganalisis..." : "Generate Review"}
          </button>
        </div>

        <div className="flex-1 bg-slate-950/80 rounded-xl border border-slate-900 p-4 font-sans text-xs text-slate-300 overflow-y-auto max-h-[240px]">
          {feedback ? (
            <div className="space-y-4">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-amber-500/90 block mb-1">🎭 Vibe Cinematic</span>
                <p className="text-slate-100 font-medium text-sm flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400 animate-pulse" />
                  {feedback.vibeRating}
                </p>
              </div>

              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-amber-500/90 block mb-1">🎬 Panduan Ekspresi Vocal</span>
                <p className="text-slate-200 leading-relaxed italic">
                  "{feedback.toneFeedback}"
                </p>
              </div>

              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-amber-500/90 block mb-1">📸 Pengaturan Kamera & Lighting</span>
                <p className="text-slate-300 leading-relaxed">
                  {feedback.visualTips}
                </p>
              </div>

              <div>
                <span className="font-mono text-[9px] uppercase tracking-wider text-amber-500/90 block mb-1.5">📝 Ide Slogan Untuk Kampanya AR</span>
                <div className="flex flex-col gap-2">
                  {feedback.creativeSlogans.map((slogan, sIdx) => (
                    <div 
                      key={sIdx} 
                      onClick={() => onImportAlternativeSlogan(slogan)}
                      className="group/item flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800 hover:border-gold-500/30 cursor-pointer transition-colors"
                      title="Klik untuk gantikan dialog scene ini"
                    >
                      <span className="text-[11px] text-slate-300 group-hover/item:text-slate-100 pr-2">"{slogan}"</span>
                      <span className="text-[9px] text-gold-400 font-mono scale-90 opacity-0 group-hover/item:opacity-100 transition-opacity">Import</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center py-6 text-slate-500">
              <MessageSquare className="w-8 h-8 text-slate-700 mb-2 animate-bounce" />
              <p className="max-w-[200px] leading-relaxed select-none">
                Belum ada ulasan aktif. Tekan tombol <b className="text-slate-400">"Generate Review"</b> untuk merekrut ulasan asisten AI sutradara atas dialog dan scene aktif Anda!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
