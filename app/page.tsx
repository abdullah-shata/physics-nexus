"use client";

import React, { useState } from "react";
import MechanicsLab from "./MechanicsLab";
import WavesLab from "./WavesLab";
import CircuitLab from "../components/circuits/CircuitLab";
import WelcomeScreen from "../components/welcome/WelcomeScreen";
import type { LabId } from "../components/welcome/LabPreviewCards";
import WorkspaceHeader from "../components/workspace/WorkspaceHeader";

type AppView = "welcome" | "workspace";

interface PersonProfile {
  name: string;
  group: "supervisor" | "team";
  badge: string;
  role: string;
  department: string;
  universityId?: string;
  initials: string;
  bio: string;
  github?: string;
  linkedin?: string;
}

const PEOPLE_PROFILES: PersonProfile[] = [
  // Supervisors
  {
    name: "Prof. Mohamed Elborhame",
    group: "supervisor",
    badge: "Head of Basic Sciences Dept.",
    role: "Professor of Mathematics and Mechanics",
    department: "Head of Basic Sciences Department — Faculty of AI (HUE)",
    initials: "ME",
    bio: "Head of the Basic Sciences Department overseeing mathematical modeling, rigid-body dynamics formulations, and analytical telemetry validation across the platform.",
    github: "",
    linkedin: "",
  },
  {
    name: "Prof. Eman Khalil",
    group: "supervisor",
    badge: "Faculty Supervisor",
    role: "Professor of Physics",
    department: "Faculty of Artificial Intelligence — HUE",
    initials: "EK",
    bio: "Academic supervisor overseeing physical laws, wave mechanics equations, and curriculum alignment for undergraduate physics laboratories.",
    github: "",
    linkedin: "",
  },
  {
    name: "Eng. Nourhan Mahnah",
    group: "supervisor",
    badge: "Teaching Assistant",
    role: "Teaching Assistant, Physics",
    department: "Faculty of Artificial Intelligence — HUE",
    initials: "NM",
    bio: "Co-supervising laboratory verification tasks, circuit experiments, and student lab guide workflows.",
    github: "",
    linkedin: "",
  },
  {
    name: "Eng. Arwa Mohamed",
    group: "supervisor",
    badge: "Teaching Assistant",
    role: "Teaching Assistant, Physics",
    department: "Faculty of Artificial Intelligence — HUE",
    initials: "AM",
    bio: "Co-supervising experimental setups, live measurement criteria, and academic evaluation benchmarks.",
    github: "",
    linkedin: "",
  },

  // Development Team
  {
    name: "Abdelrahman Mohamed Elsayed Elkassas",
    group: "team",
    badge: "Presentation & Business Pitch",
    role: "Presentation Lead & Business Co-Presenter",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "82511106",
    initials: "AE",
    bio: "Designed the project presentation deck, co-presented the live demonstration, and articulated the platform's business model and educational value proposition.",
    github: "",
    linkedin: "",
  },
  {
    name: "Abdullah Ahmed Shata",
    group: "team",
    badge: "Lead Developer & Architect",
    role: "Full-Stack Developer & Co-Presenter",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "8251269",
    initials: "AS",
    bio: "Architected and built the unified Next.js workbench, offline CircuitJS1 engine integration, interactive physics simulations, and technical system pitch.",
    github: "https://github.com/abdullah-shata",
    linkedin: "https://www.linkedin.com/in/abdullah-shata/",
  },
  {
    name: "Omar Ahmad Elzahar",
    group: "team",
    badge: "QA & Ideation",
    role: "Lead QA Tester & Concept Contributor",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "8251421",
    initials: "OE",
    bio: "Led end-to-end simulation testing, edge-case verification across all three labs, and contributed to core feature ideation and platform workflow design.",
    github: "",
    linkedin: "",
  },
  {
    name: "Abdulrahman Salama",
    group: "team",
    badge: "Frontend Contributor",
    role: "Frontend Developer",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "8251618",
    initials: "AS",
    bio: "Contributed to frontend UI components, visual layout refinements, and interactive interface styling across the platform.",
    github: "",
    linkedin: "",
  },
  {
    name: "Abdelrahman Saied Shaker",
    group: "team",
    badge: "Ideation & Testing",
    role: "Product Ideation & Simulation Tester",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "82511206",
    initials: "AS",
    bio: "Contributed to brainstorming platform features, user experience feedback, and functional testing across laboratory modules.",
    github: "",
    linkedin: "",
  },
  {
    name: "Elsayed Alaa Elsayed",
    group: "team",
    badge: "Ideation & Testing",
    role: "Product Ideation & Simulation Tester",
    department: "Faculty of Artificial Intelligence — HUE",
    universityId: "8251340",
    initials: "EE",
    bio: "Contributed to concept ideation, experimental scenario feedback, and functional verification of simulation workflows.",
    github: "",
    linkedin: "",
  },
];

export default function PhysicsNexus() {
  const [view, setView] = useState<AppView>("welcome");
  const [activeTab, setActiveTab] = useState<LabId>("mechanics");
  const [isCreditsOpen, setIsCreditsOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonProfile | null>(null);

  const handleLaunchLab = (lab: LabId) => {
    setActiveTab(lab);
    setView("workspace");
  };

  const supervisors = PEOPLE_PROFILES.filter((p) => p.group === "supervisor");
  const teamMembers = PEOPLE_PROFILES.filter((p) => p.group === "team");

  if (view === "welcome") {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col font-sans">
        <div className="flex-1 flex flex-col justify-between">
          <WelcomeScreen
            onLaunchDefault={() => handleLaunchLab("mechanics")}
            onSelectLab={handleLaunchLab}
          />

          {/* Compact Action Bar inside the same viewport */}
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pb-6">
            <div className="rounded-xl border border-slate-800/90 bg-[#0F1626]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2.5 text-xs text-slate-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  Supervised by <strong className="text-amber-300 font-medium">4 Faculty Members</strong> & Built by{" "}
                  <strong className="text-emerald-300 font-medium">6 Intelligent Systems Students</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPerson(null);
                  setIsCreditsOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 px-4 py-2 text-xs font-semibold text-emerald-300 transition-all cursor-pointer"
              >
                <span>Supervisors & Development Team</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-mono text-emerald-200">
                  View All
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Credits & Profiles Modal */}
        {isCreditsOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setIsCreditsOpen(false)}
          >
            <div
              className="relative w-full max-w-5xl max-h-[88vh] overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0F1626] p-5 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-800">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    HUE Edition • Faculty of Artificial Intelligence
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
                    {selectedPerson ? "Member Profile & Links" : "Academic Supervision & Development Team"}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {selectedPerson && (
                    <button
                      type="button"
                      onClick={() => setSelectedPerson(null)}
                      className="rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Back to All
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsCreditsOpen(false)}
                    className="rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-rose-500/20 hover:border-rose-500/40 hover:text-rose-300 px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
                  >
                    ✕ Close
                  </button>
                </div>
              </div>

              {/* Detail View when clicking any person */}
              {selectedPerson ? (
                <div className="rounded-xl border border-slate-800 bg-[#0B0F19] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div
                      className={`h-16 w-16 shrink-0 rounded-2xl flex items-center justify-center text-xl font-bold border ${
                        selectedPerson.group === "supervisor"
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                          : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                      }`}
                    >
                      {selectedPerson.initials}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            selectedPerson.group === "supervisor"
                              ? "text-amber-300 bg-amber-500/10 border-amber-500/30"
                              : "text-emerald-300 bg-emerald-500/10 border-emerald-500/30"
                          }`}
                        >
                          {selectedPerson.badge}
                        </span>
                        {selectedPerson.universityId && (
                          <span className="font-mono text-xs text-slate-300 bg-slate-800 px-2.5 py-0.5 rounded">
                            University ID: {selectedPerson.universityId}
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl sm:text-2xl font-bold text-white">
                        {selectedPerson.name}
                      </h3>
                      <p className="text-sm text-emerald-400 font-medium">
                        {selectedPerson.role}
                      </p>
                      <p className="text-xs text-slate-400">
                        {selectedPerson.department}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-800/80 bg-[#0F1626]/70 p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Role & Contribution
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {selectedPerson.bio}
                    </p>
                  </div>

                  {/* Social / Developer Links */}
                  <div className="pt-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                      Academic & Developer Profiles
                    </h4>
                    <div className="flex flex-wrap gap-3">
                      {selectedPerson.github ? (
                        <a
                          href={selectedPerson.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/90 hover:border-emerald-400 hover:text-emerald-300 px-4 py-2 text-xs font-semibold text-white transition-colors"
                        >
                          <span>GitHub Profile ↗</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2 text-xs text-slate-500">
                          GitHub: Not linked yet
                        </span>
                      )}

                      {selectedPerson.linkedin ? (
                        <a
                          href={selectedPerson.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 px-4 py-2 text-xs font-semibold text-sky-300 transition-colors"
                        >
                          <span>LinkedIn Profile ↗</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2 text-xs text-slate-500">
                          LinkedIn: Not linked yet
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Grid View of All Supervisors & Team */
                <div className="space-y-7">
                  {/* Supervisors */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                        Supervised By
                      </h3>
                      <span className="text-[11px] text-slate-400">Click any card for details</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {supervisors.map((sup) => (
                        <button
                          key={sup.name}
                          type="button"
                          onClick={() => setSelectedPerson(sup)}
                          className="text-left rounded-xl border border-slate-800 bg-[#0B0F19] p-4 flex flex-col justify-between hover:border-amber-500/50 hover:bg-[#12192B] transition-all cursor-pointer group"
                        >
                          <div>
                            <span className="inline-block text-[10px] font-medium text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded mb-2">
                              {sup.badge}
                            </span>
                            <h4 className="text-sm font-semibold text-slate-100 group-hover:text-amber-200 transition-colors">
                              {sup.name}
                            </h4>
                            <p className="text-xs text-emerald-400/90 mt-1">
                              {sup.role}
                            </p>
                          </div>
                          <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                            <span>View details</span>
                            <span className="text-amber-400 group-hover:translate-x-0.5 transition-transform">→</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Development Team */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                        Development Team
                      </h3>
                      <span className="text-[11px] text-slate-400">Click any member for profile & links</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {teamMembers.map((member) => (
                        <button
                          key={member.universityId}
                          type="button"
                          onClick={() => setSelectedPerson(member)}
                          className="text-left rounded-xl border border-slate-800 bg-[#0B0F19] p-4 flex items-center gap-3.5 hover:border-emerald-500/50 hover:bg-[#12192B] transition-all cursor-pointer group"
                        >
                          <div className="h-10 w-10 shrink-0 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400">
                            {member.initials}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-semibold text-slate-100 truncate group-hover:text-emerald-300 transition-colors">
                              {member.name}
                            </h4>
                            <div className="flex items-center justify-between mt-1">
                              <span className="font-mono text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded">
                                ID: {member.universityId}
                              </span>
                              <span className="text-[11px] text-emerald-400 opacity-80 group-hover:opacity-100">
                                Details →
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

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
