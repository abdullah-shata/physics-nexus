"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, Cpu, Flame, Home, LineChart, Waves, Zap } from "lucide-react";
import type { LabId } from "../welcome/LabPreviewCards";

interface WorkspaceHeaderProps {
  activeTab: LabId;
  onSelectTab: (tab: LabId) => void;
  onGoHome: () => void;
  onOpenVerification?: () => void;
  onOpenGraphs?: () => void;
}

export default function WorkspaceHeader({
  activeTab,
  onSelectTab,
  onGoHome,
  onOpenVerification,
  onOpenGraphs,
}: WorkspaceHeaderProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0F1626] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Home"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0B0F19] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-cyan-500/50 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 cursor-pointer"
        >
          <Home className="h-3.5 w-3.5 text-cyan-400" />
          <span>Home</span>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_12px_rgba(34,211,238,0.2)] shrink-0 bg-[#0B0F19]">
            <Image
              src="/hue-logo.png"
              alt="HUE PhysicsNexus Logo"
              width={40}
              height={40}
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-wide text-white">
                Physics<span className="text-cyan-400">Nexus</span>
              </span>
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                HUE Edition
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-400">
              Faculty of Artificial Intelligence — Horus University in Egypt
            </p>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-auto flex flex-wrap items-center gap-2.5">
        <nav
          aria-label="Lab Switcher"
          className="flex-1 lg:flex-initial grid grid-cols-2 sm:flex gap-1.5 bg-[#0B0F19] p-1.5 rounded-xl border border-slate-800"
        >
          <button
            type="button"
            onClick={() => onSelectTab("mechanics")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "mechanics"
                ? "bg-orange-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span>Mechanics Lab</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("waves")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "waves"
                ? "bg-purple-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Waves className="w-4 h-4 shrink-0" />
            <span>Wave Mechanics</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("circuits")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "circuits"
                ? "bg-emerald-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>Circuits Simulator</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("thermo")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
              activeTab === "thermo"
                ? "bg-sky-400 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span>Thermo &amp; Fluids</span>
          </button>
        </nav>

        {onOpenGraphs && (
          <button
            type="button"
            onClick={onOpenGraphs}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-3 py-2.5 text-xs font-semibold text-cyan-300 transition cursor-pointer"
          >
            <LineChart className="h-3.5 w-3.5 text-cyan-400" />
            <span>Relations Graph</span>
          </button>
        )}

        {onOpenVerification && (
          <button
            type="button"
            onClick={onOpenVerification}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-2.5 text-xs font-semibold text-emerald-300 transition cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>Verify Accuracy</span>
          </button>
        )}
      </div>
    </header>
  );
}
