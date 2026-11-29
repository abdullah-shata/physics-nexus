"use client";

import React from "react";
import WelcomeHero from "./WelcomeHero";
import LabPreviewCards, { type LabId } from "./LabPreviewCards";
import CapabilityStrip from "./CapabilityStrip";

interface WelcomeScreenProps {
  onLaunchDefault: () => void;
  onSelectLab: (lab: LabId) => void;
}

export default function WelcomeScreen({
  onLaunchDefault,
  onSelectLab,
}: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#0B0F19] bg-scientific-grid text-slate-100 flex flex-col font-sans">
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        <WelcomeHero onLaunchDefault={onLaunchDefault} />
        <CapabilityStrip />
        <LabPreviewCards onSelectLab={onSelectLab} />
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0F1626]/90 px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>
          Horus University in Egypt (HUE) — Department of Intelligent Systems
        </span>
        <span>Advanced Physics &amp; Wave Mechanics Simulation Platform</span>
      </footer>
    </div>
  );
}
