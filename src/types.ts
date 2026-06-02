/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PerfumeVariant {
  id: string;
  name: string;
  sku: string;
  color: string; // Tailwind bg color class or HEX code
  glowColor: string; // Tailwind glow color
  notes: string;
  character: string;
  volume: string;
  accentHex: string;
  gradientFrom: string;
  gradientTo: string;
}

export interface StoryboardScene {
  id: number;
  title: string;
  subtitle: string;
  narrative: string;
  dialog: string;
  duration: number; // in seconds
  cameraAction: string; // "Zoom-In slowly", "Panning to neck", "Static close-up", "Wide overview"
  interactiveEffect: "fade" | "spray" | "shine" | "subtitles" | "zoomProducts";
  speaker: string;
  focusPoint: {
    lat: number;
    lng: number;
    scale: number;
  };
}

export interface DirectorFeedback {
  toneFeedback: string;
  creativeSlogans: string[];
  visualTips: string;
  vibeRating: string;
}
