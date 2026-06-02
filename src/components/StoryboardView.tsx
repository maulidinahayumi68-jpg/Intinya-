import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { StoryboardScene, PerfumeVariant } from "../types";
import { Play, Pause, Volume2, Sparkles, AlertCircle, Camera, Check, RefreshCw } from "lucide-react";

interface StoryboardViewProps {
  activeScene: StoryboardScene;
  activeVariant: PerfumeVariant;
  isPlaying: boolean;
  timeProgress: number; // 0 to 100 within current scene
  onVariantSelect: (variant: PerfumeVariant) => void;
  variants: PerfumeVariant[];
}

export const StoryboardView: React.FC<StoryboardViewProps> = ({
  activeScene,
  activeVariant,
  isPlaying,
  timeProgress,
  onVariantSelect,
  variants,
}) => {
  const [sprayParticles, setSprayParticles] = useState<{ id: number; x: number; y: number; opacity: number }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate perfume spray particles when Scene 2 is active and playing
  useEffect(() => {
    if (activeScene.id === 2 && isPlaying) {
      const interval = setInterval(() => {
        setSprayParticles((prev) => {
          const next = prev
            .map((p) => ({ ...p, x: p.x - 3, y: p.y - 1.5, opacity: p.opacity - 0.08 }))
            .filter((p) => p.opacity > 0);

          // Add brand new particles from nozzle to neck
          // Nozzle around (42%, 460px) -> Neck around (32%, 350px)
          if (next.length < 30) {
            next.push({
              id: Math.random(),
              x: 320 + Math.random() * 20,
              y: 450 + Math.random() * 20,
              opacity: 1.0,
            });
          }
          return next;
        });
      }, 50);
      return () => clearInterval(interval);
    } else {
      setSprayParticles([]);
    }
  }, [activeScene.id, isPlaying]);

  // Determine viewport transform based on active scene camera settings
  // The base SVG is 800 x 600
  const getCameraStyle = () => {
    const { lat, lng, scale } = activeScene.focusPoint;
    // Translate viewport so the lat/lng coordinates (0-100) are centered
    // Base width is 800, height is 600
    const targetX = 400 - (lng / 100) * 800 * scale;
    const targetY = 300 - (lat / 100) * 600 * scale;

    return {
      transform: `scale(${scale}) translate(${targetX / scale}px, ${targetY / scale}px)`,
      transition: "transform 1.8s cubic-bezier(0.25, 1, 0.5, 1)",
      transformOrigin: "center center",
    };
  };

  return (
    <div className="relative w-full overflow-hidden bg-slate-950 rounded-2xl border border-slate-800/80 aspect-[4/3] shadow-2xl">
      {/* Cinematic Frame Indicators */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1 bg-slate-900/90 backdrop-blur border border-gold-500/20 rounded-full text-xs text-gold-200">
        <Camera className="w-3.5 h-3.5 animate-pulse text-gold-400" />
        <span className="font-mono uppercase tracking-widest">{activeScene.cameraAction}</span>
      </div>

      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-3 py-1 bg-black/80 rounded-full text-[10px] text-slate-400 font-mono">
        <div className={`w-1.5 h-1.5 rounded-full ${isPlaying ? "bg-red-500 animate-pulse" : "bg-slate-500"}`} />
        <span>{isPlaying ? "LIVE FEED" : "STORYBOARD IDLE"}</span>
      </div>

      {/* Primary SVG Storyboard Canvas */}
      <div className="w-full h-full overflow-hidden flex items-center justify-center">
        <div 
          style={getCameraStyle()} 
          className="w-[800px] h-[600px] relative shrink-0 select-none bg-radial from-slate-900 via-slate-950 to-black"
        >
          {/* BACKGROUND LAYER: Sky & Beach at Golden Hour */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 600" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2e4263" />  {/* Sea Blue */}
                <stop offset="40%" stopColor="#3c5a7d" /> 
                <stop offset="65%" stopColor="#bf7c72" /> {/* Beach warmth twilight */}
                <stop offset="100%" stopColor="#dfa375" />
              </linearGradient>
              <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#15364f" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0a1d2c" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="sandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dfba97" />
                <stop offset="100%" stopColor="#bea082" />
              </linearGradient>
              <linearGradient id="goldCarved" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="35%" stopColor="#d4af37" />
                <stop offset="70%" stopColor="#bd9027" />
                <stop offset="100%" stopColor="#7a5412" />
              </linearGradient>
              <linearGradient id="liquidGradPink" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#be123c" />
              </linearGradient>
              <filter id="naturalGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="8" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Sky Background */}
            <rect width="800" height="380" fill="url(#skyGrad)" />

            {/* Sun in background (Golden ambiance) */}
            <circle cx="500" cy="270" r="100" fill="#fef08a" opacity="0.15" filter="url(#naturalGlow)" />
            <circle cx="500" cy="270" r="40" fill="#fff7ed" opacity="0.3" />

            {/* Distant Sea Horizon */}
            <path d="M 0 350 Q 200 348 400 350 T 800 350 L 800 380 L 0 380 Z" fill="url(#seaGrad)" />
            
            {/* Wave crest */}
            <path d="M 0 358 Q 150 355 300 358 T 600 357 T 800 358" stroke="#38bdf8" strokeWidth="1" opacity="0.3" />

            {/* Foreground Sand Beach */}
            <path d="M 0 375 C 300 370 500 380 800 375 L 800 600 L 0 600 Z" fill="url(#sandGrad)" />

            {/* Ambient Sun light reflections on wet sand */}
            <ellipse cx="500" cy="420" rx="200" ry="25" fill="#fef08a" opacity="0.15" filter="url(#naturalGlow)" />
          </svg>

          {/* BACKGROUND ELEMENT: Rattan/Wicker Sun Lounger (Kursi Santai) */}
          <div className="absolute left-[30px] top-[180px] w-[350px] h-[370px] pointer-events-none origin-bottom">
            <svg viewBox="0 0 350 370" fill="none" className="w-full h-full">
              {/* Back Cushion support */}
              <rect x="25" y="40" width="85" height="260" rx="15" transform="rotate(-20 25 40)" fill="#fef3c7" stroke="#d97706" strokeWidth="2" opacity="0.95" />
              {/* Back Cushion wicker lines */}
              <path d="M 45 40 L 130 270 M 65 35 L 150 265" stroke="#fcd34d" strokeWidth="1" opacity="0.6" />
              
              {/* Main Wicker frame */}
              <path d="M 12 120 C 12 80 40 40 80 50 C 130 60 140 180 180 220 C 220 250 290 260 330 270" stroke="#7c2d12" strokeWidth="14" strokeLinecap="round" />
              {/* Arm rest */}
              <path d="M 15 150 C 40 150 100 170 150 230 C 190 280 250 290 320 300" stroke="#9a3412" strokeWidth="10" strokeLinecap="round" />
              <path d="M 15 150 C 40 150 100 170 150 230" stroke="#fcd34d" strokeWidth="2" strokeLinecap="round" opacity="0.4" />

              {/* Wooden leg support */}
              <path d="M 60 210 L 40 330 M 160 260 L 175 330 M 270 280 L 290 330" stroke="#451a03" strokeWidth="16" strokeLinecap="round" />
              <path d="M 60 210 L 40 330 M 160 260 L 175 330" stroke="#7c2d12" strokeWidth="4" opacity="0.5" />
            </svg>
          </div>

          {/* MAIN CHARACTER LAYER: Hijab Woman (Wanita Anggun Berhijab) */}
          <div className="absolute left-[80px] top-[140px] w-[340px] h-[410px] pointer-events-none">
            <svg viewBox="0 0 340 410" className="w-full h-full">
              {/* Body / Black Long Sleeve Dress */}
              <path d="M 100 240 C 70 240 60 290 55 350 C 50 400 60 410 240 410 C 260 400 255 350 250 320 C 245 285 220 245 190 240 Z" fill="#18181b" stroke="#09090b" strokeWidth="2" />
              {/* Wrinkles / Shadows on Black dress */}
              <path d="M 90 280 Q 130 330 180 310" stroke="#27272a" strokeWidth="3" strokeLinecap="round" />
              <path d="M 75 320 Q 110 360 160 340 M 180 350 Q 215 380 245 370" stroke="#27272a" strokeWidth="2" strokeLinecap="round" />
              
              {/* Hijab Folds Back Layer */}
              <path d="M 90 120 C 70 100 80 50 125 45 C 185 40 210 95 195 140 C 185 160 160 180 135 185 Z" fill="#fed7aa" opacity="0.8" />

              {/* Hand Holding Cheek (Left Hand) */}
              {/* Arm supporting face */}
              <path d="M 85 240 C 85 210 95 160 105 145" stroke="#fed7aa" strokeWidth="16" strokeLinecap="round" />
              <path d="M 85 240 C 85 210 95 160 105 145" stroke="#18181b" strokeWidth="22" strokeLinecap="round" opacity="0.25" />
              {/* Wrist watch */}
              <rect x="91" y="165" width="12" height="6" rx="2" fill="#ffffff" />
              <circle cx="97" cy="168" r="5" fill="#f4f4f5" stroke="#d4faf0" strokeWidth="1" />

              {/* Face Shape */}
              <path d="M 115 105 C 105 125 110 160 138 160 C 160 160 178 125 170 105 C 165 95 155 90 140 90 C 125 90 120 95 115 105 Z" fill="#ffedd5" />

              {/* Cheerful Features: Eyes, Nose, Mouth */}
              {/* Eyes */}
              <AnimatePresence mode="wait">
                {activeScene.id === 3 ? (
                  // Closing eyes sejenak while smiling
                  <g key="eyes-closed" opacity="0.8">
                    <path d="M 124 116 Q 130 122 135 117" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M 150 116 Q 156 122 161 117" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  </g>
                ) : (
                  // Open eyes, looking slightly sideways/forward
                  <g key="eyes-open" opacity="0.9">
                    {/* Eyebrows */}
                    <path d="M 120 109 Q 128 107 134 111" stroke="#44403c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                    <path d="M 148 111 Q 154 107 162 109" stroke="#44403c" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                    {/* Eyelashes */}
                    <path d="M 122 115 Q 129 112 133 115" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M 149 115 Q 153 112 160 115" stroke="#1c1917" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    {/* Pupils looking friendly */}
                    <circle cx="128" cy="116" r="2.5" fill="#1c1917" />
                    <circle cx="154" cy="116" r="2.5" fill="#1c1917" />
                  </g>
                )}
              </AnimatePresence>

              {/* Rosy blush cheeks */}
              <circle cx="120" cy="130" r="8" fill="#f43f5e" opacity="0.25" filter="url(#naturalGlow)" />
              <circle cx="162" cy="130" r="8" fill="#f43f5e" opacity="0.25" filter="url(#naturalGlow)" />

              {/* Nose */}
              <path d="M 139 116 L 138 128 Q 140 131 142 129" stroke="#ea580c" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.4" />

              {/* Smiling lips */}
              <path d="M 127 136 Q 140 152 153 136" fill="#be123c" stroke="#9f1239" strokeWidth="1.5" />
              {/* Inner white teeth showing happiness */}
              <path d="M 130 138 Q 140 145 150 138 Z" fill="#ffffff" />

              {/* Hijab Drape Front Layer (Cream peach color) */}
              {/* Forehead band */}
              <path d="M 116 102 C 122 92 150 90 166 102 C 160 85 125 85 116 102 Z" fill="#fed7aa" />
              {/* Frame around face */}
              <path d="M 115 104 C 111 125 107 145 122 162 C 140 178 175 168 171 140 C 165 115 171 104 171 104 C 178 128 170 170 150 175 C 130 180 112 155 115 104 Z" fill="#fed7aa" />
              {/* Long floating fabric ends */}
              <path d="M 122 170 C 110 200 115 280 140 310 C 145 315 155 250 148 190 Z" fill="#ffedd5" stroke="#fdba74" strokeWidth="0.5" />
              {/* Right fabric drape */}
              <path d="M 152 170 C 175 185 200 240 215 300 C 220 315 180 290 162 210 Z" fill="#fed7aa" opacity="0.9" />

              {/* HAND & PERFUME BOTTLE ACTIONS (Right Arm + Spray motion) */}
              {activeScene.id === 5 ? (
                // In Scene 5: She rests her hands out of immediate focus, product is in front
                <path d="M 210 260 C 210 280 185 300 175 310" stroke="#ffedd5" strokeWidth="12" strokeLinecap="round" opacity="0" />
              ) : (
                // In Scenes 1, 2, 3, 4: Holding perfume bottle
                <g>
                  {/* Arm lifting bottle */}
                  {/* Scene 1-4 lifting animation simulation path */}
                  <path 
                    d={
                      activeScene.id === 1 
                        ? "M 230 350 C 210 320 200 250 185 205" // Lifting slowly
                        : "M 230 350 C 210 300 190 210 165 165" // Fully raised targeting neck
                    }
                    stroke="#18181b" 
                    strokeWidth="18" 
                    strokeLinecap="round" 
                    fill="none" 
                  />
                  
                  {/* Small gold wrist skin showing */}
                  <circle 
                    cx={activeScene.id === 1 ? 185 : 165} 
                    cy={activeScene.id === 1 ? 205 : 165} 
                    r="6.5" 
                    fill="#ffedd5" 
                  />

                  {/* Perfume Bottle in Hand */}
                  {/* Let's render activeVariant style bottle */}
                  <g transform={`translate(${activeScene.id === 1 ? 160 : 135}, ${activeScene.id === 1 ? 165 : 125}) rotate(${activeScene.id === 1 ? 5 : -15})`}>
                    {/* Bottle body (glowing glass match active color) */}
                    <rect x="5" y="15" width="22" height="35" rx="6" fill={`url(#liqGrad-${activeVariant.id})`} stroke="#ffffff" strokeWidth="1.2" className="drop-shadow-lg" />
                    
                    {/* Small visual liquid level */}
                    <rect x="7" y="22" width="18" height="25" rx="3" fill="#ffffff" opacity="0.25" />

                    {/* Gold cap nozzle */}
                    <rect x="11" y="6" width="10" height="9" rx="1.5" fill="url(#goldCarved)" stroke="#92400e" strokeWidth="0.5" />
                    <circle cx="16" cy="9" r="1.5" fill="#fef08a" />
                    {/* Nozzle outlet */}
                    <rect x="8" y="9" width="3" height="2" fill="#78350f" />

                    {/* Delicate Brand Label */}
                    <rect x="8" y="27" width="16" height="12" rx="1" fill="#ffffff" opacity="0.9" />
                    <text x="16" y="35" fontSize="6.5" fontWeight="bold" fontFamily="serif" fill="#7c541a" textAnchor="middle">A.R</text>

                    {/* Glowing highlight indicating active spray nozzle */}
                    {activeScene.id === 2 && (
                      <circle cx="6" cy="10" r="12" fill="#38bdf8" opacity="0.3" filter="url(#naturalGlow)" className="animate-ping" />
                    )}
                  </g>

                  {/* fingers wrapping bottle */}
                  <g fill="#ffedd5" stroke="#ea580c" strokeWidth="0.5">
                    <rect x={activeScene.id === 1 ? 167 : 142} y={activeScene.id === 1 ? 180 : 140} width="12" height="5" rx="2" transform="rotate(-5)" />
                    <rect x={activeScene.id === 1 ? 169 : 144} y={activeScene.id === 1 ? 186 : 146} width="12" height="5" rx="2" transform="rotate(-5)" />
                    <rect x={activeScene.id === 1 ? 170 : 145} y={activeScene.id === 1 ? 192 : 152} width="12" height="5" rx="2" transform="rotate(-5)" />
                  </g>
                </g>
              )}
            </svg>
          </div>

          {/* SPRAY MIST PARTICLES DYNAMIC LAYER */}
          <div className="absolute inset-0 pointer-events-none w-full h-full">
            {sprayParticles.map((p) => (
              <motion.div
                key={p.id}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  left: p.x,
                  top: p.y,
                  opacity: p.opacity,
                  background: `radial-gradient(circle, #ffffff 30%, ${activeVariant.accentHex} 80%)`,
                  filter: "blur(1.2px) drop-shadow(0 0 4px #67e8f9)"
                }}
              />
            ))}

            {/* Glowing fragrance cloud animation for Scene 3 */}
            {activeScene.id === 3 && (
              <div className="absolute left-[170px] top-[140px] w-[130px] h-[130px] rounded-full mix-blend-screen pointer-events-none">
                {/* Flowing visual aura rings */}
                <motion.div 
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: [0.7, 1.4, 0.7], opacity: [0, 0.4, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  style={{ border: `2px solid ${activeVariant.accentHex}` }}
                  className="absolute inset-0 rounded-full"
                />
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: [0.9, 1.7, 0.9], opacity: [0, 0.35, 0] }}
                  transition={{ duration: 4, delay: 1, repeat: Infinity, ease: "easeInOut" }}
                  style={{ border: `1.5px dashed ${activeVariant.accentHex}` }}
                  className="absolute inset-0 rounded-full"
                />
                {/* Floating floral details */}
                <motion.div
                  animate={{ y: [-10, -50], x: [0, 15], opacity: [0, 0.8, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut" }}
                  className="absolute top-1/3 left-1/3 text-pink-300 text-xs flex items-center gap-1 font-sans font-medium"
                >
                  <Sparkles className="w-3 h-3 text-gold-300 fill-gold-300 fill-current animate-spin" />
                  <span className="text-[9px] drop-shadow-md text-nowrap">{activeVariant.notes.split(",")[0]} 🌸</span>
                </motion.div>
                <motion.div
                  animate={{ y: [-5, -40], x: [-10, -25], opacity: [0, 0.6, 0] }}
                  transition={{ duration: 3.2, delay: 0.8, repeat: Infinity, ease: "easeOut" }}
                  className="absolute top-1/2 left-1/4 text-yellow-200 text-[8px] flex items-center gap-0.5"
                >
                  <Sparkles className="w-2.5 h-2.5 text-white" />
                  <span className="text-[8px] drop-shadow-md text-nowrap">{activeVariant.character.split(",")[0]} ✨</span>
                </motion.div>
              </div>
            )}
          </div>

          {/* FOREGROUND ELEMENT: Highly Detailed Golden Carved Table & Multi-Colored Perfume Bottles */}
          <div className="absolute right-[40px] bottom-0 w-[380px] h-[330px] z-10">
            {/* Liquid color definitions (inside SVG) */}
            <svg className="absolute w-0 h-0">
              <defs>
                {variants.map((v) => (
                  <linearGradient key={`liqGrad-${v.id}`} id={`liqGrad-${v.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={v.accentHex} stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#450a0a" stopOpacity="0.4" />
                  </linearGradient>
                ))}
              </defs>
            </svg>

            <svg viewBox="0 0 380 330" fill="none" className="w-full h-full font-serif">
              {/* TABLE BASE: Gold luxurious carvings */}
              {/* Background table shadow on sand */}
              <ellipse cx="190" cy="240" rx="140" ry="25" fill="#451a03" opacity="0.3" filter="url(#naturalGlow)" />

              {/* Table legs (elaborate, Baroque style carved gold) */}
              <path d="M 120 180 C 100 200 90 270 120 310 C 130 320 142 320 148 310 C 150 280 135 240 145 200" stroke="url(#goldCarved)" strokeWidth="12" strokeLinecap="round" />
              {/* Elegant scroll carvings details */}
              <path d="M 110 240 Q 80 250 100 290 Q 120 300 135 270" stroke="url(#goldCarved)" strokeWidth="4" fill="none" strokeLinecap="round" />
              
              <path d="M 260 180 C 280 200 290 270 260 310 C 250 320 238 320 232 310 C 230 280 245 240 235 200" stroke="url(#goldCarved)" strokeWidth="12" strokeLinecap="round" />
              <path d="M 270 240 Q 300 250 280 290 Q 260 300 245 270" stroke="url(#goldCarved)" strokeWidth="4" fill="none" strokeLinecap="round" />

              {/* Center pillar with ornamental diamond shield */}
              <path d="M 190 180 L 190 290" stroke="url(#goldCarved)" strokeWidth="20" strokeLinecap="round" />
              <rect x="175" y="205" width="30" height="30" rx="4" transform="rotate(45 190 220)" fill="url(#goldCarved)" stroke="#7c5412" strokeWidth="2" />
              <circle cx="190" cy="220" r="4" fill="#ffffff" />

              {/* Heavy gold base block */}
              <rect x="150" y="295" width="80" height="18" rx="8" fill="url(#goldCarved)" stroke="#7c5412" strokeWidth="3" />
              <line x1="160" y1="304" x2="220" y2="304" stroke="#7c5412" strokeWidth="2" />

              {/* Carved tabletop rim (curved perspective) */}
              {/* Gold carving border details */}
              <ellipse cx="190" cy="180" rx="145" ry="32" fill="#7c5412" />
              <ellipse cx="190" cy="177" rx="142" ry="29" fill="url(#goldCarved)" />
              {/* Marble inlay texture for table top */}
              <ellipse cx="190" cy="173" rx="136" ry="25" fill="#fefaf0" stroke="#fef08a" strokeWidth="1" />
              {/* Marble gray veining */}
              <path d="M 120 178 Q 160 168 200 175 T 260 167" stroke="#e4e4e7" strokeWidth="2" opacity="0.6" fill="none" />
              <path d="M 150 170 Q 190 176 220 162 T 310 176" stroke="#d4d4d8" strokeWidth="1.5" opacity="0.5" fill="none" />

              {/* LUXURY DISPLAY BOARD on table */}
              <g transform="translate(65, 120)">
                {/* Velvet Tray padding */}
                <path d="M 10 33 C 50 25 200 25 240 33 C 245 42 245 43 240 50 C 200 56 50 56 10 50 Z" fill="#450a0a" stroke="url(#goldCarved)" strokeWidth="2.5" />
                <path d="M 12 36 C 50 29 200 29 238 36 C 240 39 240 40 238 46 C 200 51 50 51 12 46 Z" fill="#7f1d1d" opacity="0.8" />

                {/* THE 5 BOTTLES OF A.R PARFUME ARRANGED */}
                {variants.map((v, idx) => {
                  const isSelected = activeVariant.id === v.id;
                  // Distribute horizontally
                  const xPos = 24 + idx * 46;
                  const yPos = 12;

                  return (
                    <g 
                      key={v.id} 
                      className="cursor-pointer group"
                      onClick={() => onVariantSelect(v)}
                    >
                      {/* Active highlight ring */}
                      {isSelected && (
                        <ellipse 
                          cx={xPos + 11} 
                          cy={yPos + 32} 
                          rx="24" 
                          ry="11" 
                          fill="none" 
                          stroke={v.accentHex} 
                          strokeWidth="2" 
                          strokeDasharray="4 2" 
                        />
                      )}

                      {/* Drop shadow of bottle */}
                      <ellipse cx={xPos + 11} cy={yPos + 31} rx="14" ry="4" fill="#000000" opacity="0.5" />

                      {/* Motion bottle translation on selection / hover */}
                      <g transform={`translate(${xPos}, ${yPos - (isSelected ? 9 : 0)})`} className="transition-transform duration-300">
                        {/* Shimmer light effect */}
                        {isSelected && (
                          <rect x="0" y="-12" width="22" height="52" fill="#ffffff" opacity="0.15" rx="6" filter="url(#naturalGlow)" className="animate-pulse" />
                        )}

                        {/* Glass Body */}
                        <rect 
                          x="0" 
                          y="10" 
                          width="21" 
                          height="32" 
                          rx="4.5" 
                          fill={`url(#liqGrad-${v.id})`} 
                          stroke={isSelected ? "#ffffff" : "url(#goldCarved)"} 
                          strokeWidth={isSelected ? 1.6 : 1.0} 
                        />
                        
                        {/* Fluid specular light */}
                        <rect x="2" y="15" width="5" height="23" rx="1.5" fill="#ffffff" opacity={isSelected ? 0.45 : 0.25} />

                        {/* Metallic Spray Nozzle & Collar */}
                        <rect x="7.5" y="4" width="6" height="6.5" fill="url(#goldCarved)" stroke="#78350f" strokeWidth="0.5" />
                        <line x1="7.5" y1="7.5" x2="13.5" y2="7.5" stroke="#92400e" strokeWidth="1" />

                        {/* Elegant Crown Cap */}
                        <rect x="5.5" y="-1" width="10" height="5" rx="1.5" fill="url(#goldCarved)" stroke="#78350f" strokeWidth="0.5" />
                        <circle cx="10.5" cy="-2" r="1.5" fill="#fef08a" />

                        {/* Luxurious brand gold labels */}
                        <rect x="3" y="21" width="15" height="12" rx="1.5" fill="#ffffff" opacity="0.95" stroke="#d4af37" strokeWidth="0.5" />
                        
                        {/* Liquid Color Accent Ribbon inside brand label */}
                        <rect x="3" y="30" width="15" height="2.5" fill={v.accentHex} />
                        
                        <text x="10.5" y="28" fontSize="5.5" fontWeight="bold" fill="#581c0c" textAnchor="middle">A.R</text>

                        {/* Label Badge Initials (e.g., CP/RB/ET) */}
                        <text x="10.5" y="34" fontSize="3.5" fontWeight="black" fill="#1e293b" textAnchor="middle" opacity="0.8">
                          {v.sku.split("-")[1].substring(0,2)}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </g>

              {/* CRYSTAL ORNAMENT BOWL beside tray */}
              <g transform="translate(290, 140)">
                <ellipse cx="25" cy="20" rx="22" ry="7" fill="#ffffff" opacity="0.2" stroke="#ffffff" strokeWidth="1" />
                {/* White crystal pearls in bowl */}
                <circle cx="15" cy="18" r="4.5" fill="#fafafa" stroke="#e4e4e7" strokeWidth="0.5" />
                <circle cx="21" cy="16" r="5" fill="#f4f4f5" stroke="#d4cb95" strokeWidth="0.7" />
                <circle cx="28" cy="19" r="4" fill="#fafafa" stroke="#e4e4e7" strokeWidth="0.5" />
                <circle cx="33" cy="17" r="4.5" fill="#ffffff" opacity="0.9" />
              </g>
            </svg>
          </div>
        </div>
      </div>

      {/* FOOTER SUBTITLES (Live Teleprompter Text) */}
      <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black via-slate-950/95 to-transparent border-t border-slate-900">
        <div className="max-w-xl mx-auto text-center min-h-[4rem] flex flex-col justify-center items-center">
          {activeScene.speaker !== "-" && (
            <span className="text-[10px] font-mono tracking-widest text-gold-400 uppercase mb-1">
              🎙️ LIVE: {activeScene.speaker}
            </span>
          )}

          <AnimatePresence mode="wait">
            {activeScene.dialog ? (
              <motion.p
                key={activeScene.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="text-white text-sm font-sans md:text-base leading-relaxed tracking-wide text-center max-w-lg min-h-[2.5rem]"
              >
                {/* Highlight text nicely if subtitle effect is playing */}
                {activeScene.id === 4 ? (
                  <span>
                    {"Rasakan pesona kemewahan di setiap semprotan… ".split(" ").map((word, idx) => (
                      <span 
                        key={idx} 
                        className={timeProgress > idx * 6 ? "text-gold-300 font-medium scale-105 inline-block mx-0.5" : "text-slate-300 inline-block mx-0.5"}
                        style={{ transition: "color 0.2s, transform 0.2s" }}
                      >
                        {word}
                      </span>
                    ))}
                    {"parfum A.R ini memberikan aroma elegan yang tahan lama dan memikat. Cocok untuk setiap momen spesial kamu.".split(" ").map((word, idx) => (
                      <span 
                        key={idx + 10} 
                        className={timeProgress > (idx + 7) * 4.2 ? "text-gold-300 font-medium inline-block mx-0.5" : "text-slate-400 inline-block mx-0.5"}
                        style={{ transition: "color 0.2s" }}
                      >
                        {word}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="italic text-slate-200">"{activeScene.dialog}"</span>
                )}
              </motion.p>
            ) : (
              <motion.p
                key={`narration-${activeScene.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.9 }}
                className="text-slate-400 text-xs italic tracking-wider font-sans text-center px-4"
              >
                🎥 {activeScene.narrative}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        
        {/* Dynamic Timeline progress bar */}
        <div className="w-full bg-slate-900 h-1 mt-4 rounded-full overflow-hidden">
          <motion.div 
            className="bg-gradient-to-r from-gold-600 via-gold-400 to-amber-300 h-full rounded-full"
            style={{ width: `${timeProgress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
