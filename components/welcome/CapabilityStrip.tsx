"use client";

import React from "react";
import { Activity, Cpu, FlaskConical, Zap } from "lucide-react";

interface CapabilityItem {
  value: string;
  label: string;
  detail: string;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    value: "3",
    label: "Virtual Labs",
    detail: "Mechanics, Waves & Circuits",
    accent: "text-cyan-400",
    icon: FlaskConical,
  },
  {
    value: "8",
    label: "Mechanics Experiments",
    detail: "Kinematics, collisions & pendulums",
    accent: "text-orange-400",
    icon: Cpu,
  },
  {
    value: "3",
    label: "Wave Modes",
    detail: "Transverse, standing & interference",
    accent: "text-purple-400",
    icon: Activity,
  },
  {
    value: "5",
    label: "Circuit Presets",
    detail: "Guided RC, RLC & rectifier labs",
    accent: "text-emerald-400",
    icon: Zap,
  },
];

export default function CapabilityStrip() {
  return (
    <section
      aria-label="Platform Capabilities"
      className="rounded-2xl border border-slate-800/90 bg-[#0F1626]/90 p-4 sm:p-5"
    >
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CAPABILITIES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3.5 rounded-xl border border-slate-800/80 bg-[#0B0F19]/80 px-4 py-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0F1626]">
                <Icon className={`h-5 w-5 ${item.accent}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className={`text-xl font-extrabold font-mono ${item.accent}`}>
                    {item.value}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-white truncate">
                    {item.label}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
