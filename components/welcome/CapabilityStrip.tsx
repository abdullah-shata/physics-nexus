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
    value: "12",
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
      className="rounded-2xl border border-slate-800/90 bg-[#0F1626]/90 p-2.5 lg:p-3"
    >
      <div className="grid grid-cols-2 gap-2.5 lg:gap-3 lg:grid-cols-4">
        {CAPABILITIES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-xl border border-slate-800/80 bg-[#0B0F19]/80 px-3 py-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0F1626]">
                <Icon className={`h-4 w-4 ${item.accent}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-lg font-extrabold font-mono ${item.accent}`}>
                    {item.value}
                  </span>
                  <span className="text-xs font-bold text-white truncate">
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
