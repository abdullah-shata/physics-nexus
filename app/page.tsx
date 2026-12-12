"use client";

import React, { useState } from "react";
import MechanicsLab from "./MechanicsLab";
import WavesLab from "./WavesLab";
import CircuitLab from "../components/circuits/CircuitLab";
import WelcomeScreen from "../components/welcome/WelcomeScreen";
import type { LabId } from "../components/welcome/LabPreviewCards";
import WorkspaceHeader from "../components/workspace/WorkspaceHeader";

type AppView = "welcome" | "workspace";

const SUPERVISORS = [
  {
    name: "Prof. Mohamed Elborhame",
    role: "Professor of Mathematics and Mechanics",
    department: "Intelligent Systems Department",
    badge: "Faculty Supervisor",
  },
  {
    name: "Prof. Eman Khalil",
    role: "Professor of Physics",
    department: "Faculty of Artificial Intelligence",
    badge: "Faculty Supervisor",
  },
  {
    name: "Eng. Nourhan Mahnah",
    role: "Teaching Assistant, Physics",
    department: "Faculty of Artificial Intelligence",
    badge: "Teaching Assistant",
  },
  {
    name: "Eng. Arwa Mohamed",
    role: "Teaching Assistant, Physics",
    department: "Faculty of Artificial Intelligence",
    badge: "Teaching Assistant",
  },
];

const TEAM_MEMBERS = [
  { name: "Abdelrahman Mohamed Elsayed Elkassas", id: "82511106", initials: "AE" },
  { name: "Abdullah Ahmed Shata", id: "8251269", initials: "AS" },
  { name: "Abdelrahman Saied Shaker", id: "82511206", initials: "AS" },
  { name: "Omar Ahmad Elzahar", id: "8251421", initials: "OE" },
  { name: "Elsayed Alaa Elsayed", id: "8251340", initials: "EE" },
  { name: "Abdulrahman Salama", id: "8251618", initials: "AS" },
];

export default function PhysicsNexus() {
  const [view, setView] = useState<AppView>("welcome");
  const [activeTab, setActiveTab] = useState<LabId>("mechanics");

  const handleLaunchLab = (lab: LabId) => {
    setActiveTab(lab);
    setView("workspace");
  };

  if (view === "welcome") {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans">
        <div className="flex-1">
          <WelcomeScreen
            onLaunchDefault={() => handleLaunchLab("mechanics")}
            onSelectLab={handleLaunchLab}
          />

          {/* Supervised By & Development Team Sections */}
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 space-y-12">
            {/* Supervised By */}
            <section className="rounded-2xl border border-slate-800/80 bg-[#0F1626]/90 p-6 sm:p-8 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full mb-2">
                    Academic Supervision
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    Supervised By
                  </h2>
                </div>
                <p className="text-xs text-slate-400">
                  Faculty of Artificial Intelligence — Horus University in Egypt (HUE)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SUPERVISORS.map((sup) => (
                  <div
                    key={sup.name}
                    className="rounded-xl border border-slate-800 bg-[#0B0F19]/80 p-4 flex flex-col justify-between hover:border-amber-500/40 transition-colors"
                  >
                    <div>
                      <span className="inline-block text-[10px] font-medium text-amber-300/90 bg-amber-500/10 px-2 py-0.5 rounded mb-2.5">
                        {sup.badge}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-100 leading-snug">
                        {sup.name}
                      </h3>
                      <p className="text-xs text-emerald-400/90 mt-1">
                        {sup.role}
                      </p>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-3 pt-2.5 border-t border-slate-800/70">
                      {sup.department}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Development Team */}
            <section className="rounded-2xl border border-slate-800/80 bg-[#0F1626]/90 p-6 sm:p-8 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full mb-2">
                    Intelligent Systems Department
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-white">
                    Development Team
                  </h2>
                </div>
                <p className="text-xs text-slate-400">
                  Six Students • One Unified Virtual Lab Platform
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {TEAM_MEMBERS.map((member) => (
                  <div
                    key={member.id}
                    className="rounded-xl border border-slate-800 bg-[#0B0F19]/80 p-4 flex items-center gap-3.5 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="h-10 w-10 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
                      {member.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-100 truncate" title={member.name}>
                        {member.name}
                      </h3>
                      <span className="inline-block mt-1 font-mono text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                        ID: {member.id}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <footer className="border-t border-slate-800/80 bg-[#0F1626] px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>Horus University in Egypt (HUE) — Department of Intelligent Systems</span>
          <span>Circuit engine: CircuitJS1 (GPL-2.0) • Mechanics: Matter.js</span>
        </footer>
      </div>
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
        <span>Circuit engine: CircuitJS1 (GPL-2.0) • Mechanics: Matter.js</span>
      </footer>
    </div>
  );
}
