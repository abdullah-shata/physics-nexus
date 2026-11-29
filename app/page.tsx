"use client";

import React, { useState } from "react";
import MechanicsLab from "./MechanicsLab";
import WavesLab from "./WavesLab";
import CircuitLab from "../components/circuits/CircuitLab";
import WelcomeScreen from "../components/welcome/WelcomeScreen";
import type { LabId } from "../components/welcome/LabPreviewCards";
import WorkspaceHeader from "../components/workspace/WorkspaceHeader";

type AppView = "welcome" | "workspace";

export default function PhysicsNexus() {
  const [view, setView] = useState<AppView>("welcome");
  const [activeTab, setActiveTab] = useState<LabId>("mechanics");

  const handleLaunchLab = (lab: LabId) => {
    setActiveTab(lab);
    setView("workspace");
  };

  if (view === "welcome") {
    return (
      <WelcomeScreen
        onLaunchDefault={() => handleLaunchLab("mechanics")}
        onSelectLab={handleLaunchLab}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans">
      <WorkspaceHeader
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onGoHome={() => setView("welcome")}
      />

      <main className="flex-1 p-3 sm:p-6">
        {activeTab === "mechanics" && <MechanicsLab />}
        {activeTab === "waves" && <WavesLab />}
        {activeTab === "circuits" && <CircuitLab />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0F1626] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>Horus University in Egypt (HUE) — Department of Intelligent Systems</span>
        <span>Advanced Physics &amp; Wave Mechanics Simulation Platform</span>
      </footer>
    </div>
  );
}
