"use client";
import React, { useState } from "react";
import { Cpu, Zap, Activity, Waves } from "lucide-react";
import MechanicsLab from "./MechanicsLab";
import HybridLab from "./HybridLab";
import WavesLab from "./WavesLab";

export default function PhysicsNexus() {
  const [activeTab, setActiveTab] = useState("hybrid");

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans">
      <header className="border-b border-slate-800 bg-[#0F1626] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_15px_rgba(34,211,238,0.2)] flex-shrink-0 bg-[#0B0F19]">
            <img
              src="/hue-logo.png"
              alt="HUE PhysicsNexus Logo"
              className="w-full h-full object-cover scale-110 transition-transform hover:scale-115"
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-wide text-white">
                Physics<span className="text-cyan-400">Nexus</span>
              </h1>
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                HUE Edition
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Faculty of Artificial Intelligence — Horus University in Egypt
            </p>
          </div>
        </div>

        <nav className="w-full lg:w-auto grid grid-cols-2 sm:flex gap-2 bg-[#0B0F19] p-1.5 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab("hybrid")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition ${
              activeTab === "hybrid"
                ? "bg-cyan-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Activity className="w-4 h-4 shrink-0" />
            <span>Electromechanical</span>
          </button>

          <button
            onClick={() => setActiveTab("mechanics")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition ${
              activeTab === "mechanics"
                ? "bg-orange-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Cpu className="w-4 h-4 shrink-0" />
            <span>Mechanics Lab</span>
          </button>

          <button
            onClick={() => setActiveTab("waves")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition ${
              activeTab === "waves"
                ? "bg-purple-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Waves className="w-4 h-4 shrink-0" />
            <span>Waves & Optics</span>
          </button>

          <button
            onClick={() => setActiveTab("circuits")}
            className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-lg text-xs font-medium transition ${
              activeTab === "circuits"
                ? "bg-emerald-500 text-slate-950 font-bold"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Zap className="w-4 h-4 shrink-0" />
            <span>Circuits Simulator</span>
          </button>
        </nav>
      </header>

      <main className="flex-1 p-3 sm:p-6">
        {activeTab === "hybrid" && <HybridLab />}
        {activeTab === "mechanics" && <MechanicsLab />}
        {activeTab === "waves" && <WavesLab />}
        {activeTab === "circuits" && (
          <div className="flex flex-col gap-3 h-[80vh]">
            <div className="bg-[#0F1626] border border-slate-800 px-3 sm:px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-emerald-400">
                Curriculum Circuit Presets:
              </span>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {[
                  {
                    name: "Ohm's Law & Resistors",
                    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=ohms.txt",
                  },
                  {
                    name: "Series & Parallel",
                    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=voltdivide.txt",
                  },
                  {
                    name: "Capacitor (RC Circuit)",
                    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=cap.txt",
                  },
                  {
                    name: "Wheatstone Bridge",
                    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=wheatstone.txt",
                  },
                  {
                    name: "AC RLC Resonance",
                    url: "https://www.falstad.com/circuit/circuitjs.html?startCircuit=lrc.txt",
                  },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      const iframe = document.getElementById(
                        "circuit-frame"
                      ) as HTMLIFrameElement;
                      if (iframe) iframe.src = preset.url;
                    }}
                    className="text-[11px] sm:text-xs bg-slate-800 hover:bg-emerald-500/20 hover:text-emerald-300 border border-slate-700 px-2.5 sm:px-3 py-1 rounded-lg transition"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 border border-slate-800 rounded-2xl overflow-hidden bg-white">
              <iframe
                id="circuit-frame"
                src="https://www.falstad.com/circuit/circuitjs.html?startCircuit=ohms.txt"
                className="w-full h-full border-0"
                title="Circuit Simulator"
              />
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0F1626] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>Horus University in Egypt (HUE) — Department of Intelligent Systems</span>
        <span>Virtual Physics & Electromechanical Simulation Platform</span>
      </footer>
    </div>
  );
}