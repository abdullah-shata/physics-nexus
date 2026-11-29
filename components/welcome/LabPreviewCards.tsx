"use client";

import React from "react";
import { ArrowUpRight, Cpu, Waves, Zap } from "lucide-react";

export type LabId = "mechanics" | "waves" | "circuits";

interface LabPreviewCardsProps {
  onSelectLab: (lab: LabId) => void;
}

interface LabCardConfig {
  id: LabId;
  title: string;
  tag: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBorder: string;
  accentBadge: string;
  accentAction: string;
  renderDiagram: () => React.ReactNode;
}

const LAB_CARDS: LabCardConfig[] = [
  {
    id: "mechanics",
    title: "Mechanics Lab",
    tag: "8 Experiments",
    description:
      "Rigid-body kinematics, projectile trajectories, harmonic pendulums, collisions, and real-time Matter.js physics telemetry.",
    icon: Cpu,
    accentBorder:
      "hover:border-orange-500/60 focus-visible:ring-orange-400",
    accentBadge:
      "bg-orange-500/15 text-orange-300 border-orange-500/30",
    accentAction: "text-orange-400 group-hover:text-orange-300",
    renderDiagram: () => (
      <svg
        viewBox="0 0 280 120"
        className="h-full w-full"
        role="img"
        aria-label="Mechanics parabolic trajectory and pendulum arc diagram"
      >
        {/* Grid */}
        <g stroke="#1E293B" strokeWidth="1">
          <line x1="0" y1="95" x2="280" y2="95" stroke="#334155" />
          <line x1="28" y1="15" x2="28" y2="105" stroke="#334155" />
          <line x1="90" y1="15" x2="90" y2="95" strokeDasharray="3 3" />
          <line x1="152" y1="15" x2="152" y2="95" strokeDasharray="3 3" />
        </g>
        {/* Parabolic Trajectory */}
        <path
          d="M 28 95 Q 90 10 158 95"
          fill="none"
          stroke="#F97316"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 28 95 Q 90 10 158 95"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.6"
        />
        {/* Projectile Body + Velocity Vector */}
        <circle cx="90" cy="52" r="5.5" fill="#F97316" />
        <line
          x1="90"
          y1="52"
          x2="118"
          y2="40"
          stroke="#FBBF24"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <polygon points="118,40 111,39 114,45" fill="#FBBF24" />
        {/* Pendulum Arc */}
        <circle cx="222" cy="18" r="3" fill="#94A3B8" />
        <path
          d="M 192 78 A 66 66 0 0 0 252 78"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.25"
          strokeDasharray="3 3"
          opacity="0.7"
        />
        <line
          x1="222"
          y1="18"
          x2="244"
          y2="76"
          stroke="#FDBA74"
          strokeWidth="1.75"
        />
        <circle
          cx="244"
          cy="76"
          r="8"
          fill="#F97316"
          stroke="#FDE68A"
          strokeWidth="1.5"
        />
        <text
          x="34"
          y="25"
          fill="#FDBA74"
          fontSize="9"
          fontFamily="monospace"
        >
          y(t) = v₀t - ½gt²
        </text>
      </svg>
    ),
  },
  {
    id: "waves",
    title: "Wave Mechanics",
    tag: "3 Wave Modes",
    description:
      "Superposition, standing waves, and phase interference with interactive frequency, amplitude, and damping controls.",
    icon: Waves,
    accentBorder:
      "hover:border-purple-500/60 focus-visible:ring-purple-400",
    accentBadge:
      "bg-purple-500/15 text-purple-300 border-purple-500/30",
    accentAction: "text-cyan-400 group-hover:text-cyan-300",
    renderDiagram: () => (
      <svg
        viewBox="0 0 280 120"
        className="h-full w-full"
        role="img"
        aria-label="Dual-sine wave interference pattern diagram"
      >
        {/* Center Axis */}
        <line
          x1="16"
          y1="60"
          x2="264"
          y2="60"
          stroke="#334155"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {/* Primary Cyan Sine Wave */}
        <path
          d="M 16 60 C 36 22, 56 22, 78 60 C 100 98, 120 98, 140 60 C 160 22, 180 22, 202 60 C 224 98, 244 98, 264 60"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Secondary Purple Phase-Shifted Wave */}
        <path
          d="M 16 60 C 38 92, 60 92, 82 60 C 104 28, 126 28, 148 60 C 170 92, 192 92, 214 60 C 236 28, 250 38, 264 60"
          fill="none"
          stroke="#A855F7"
          strokeWidth="2"
          strokeDasharray="5 3"
          strokeLinecap="round"
        />
        {/* Interference Nodes */}
        <circle cx="16" cy="60" r="3.5" fill="#22D3EE" />
        <circle cx="80" cy="60" r="3.5" fill="#E879F9" />
        <circle cx="144" cy="60" r="3.5" fill="#22D3EE" />
        <circle cx="208" cy="60" r="3.5" fill="#E879F9" />
        <text
          x="18"
          y="22"
          fill="#67E8F9"
          fontSize="9"
          fontFamily="monospace"
        >
          ψ₁ + ψ₂ = A·sin(kx - ωt)
        </text>
      </svg>
    ),
  },
  {
    id: "circuits",
    title: "Circuits Simulator",
    tag: "5 Circuit Presets",
    description:
      "Interactive RC, RLC, and diode-rectifier schematics with guided step-by-step lab instructions and live node probing.",
    icon: Zap,
    accentBorder:
      "hover:border-emerald-500/60 focus-visible:ring-emerald-400",
    accentBadge:
      "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accentAction: "text-emerald-400 group-hover:text-emerald-300",
    renderDiagram: () => (
      <svg
        viewBox="0 0 280 120"
        className="h-full w-full"
        role="img"
        aria-label="Resistor-capacitor-source circuit loop schematic"
      >
        {/* Main Loop Wires */}
        <path
          d="M 52 30 L 96 30 M 148 30 L 226 30 L 226 48 M 226 72 L 226 92 L 52 92 L 52 72 M 52 48 L 52 30"
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* DC/AC Voltage Source (Left) */}
        <circle
          cx="52"
          cy="60"
          r="12"
          fill="#0B0F19"
          stroke="#34D399"
          strokeWidth="2"
        />
        <line x1="47" y1="56" x2="57" y2="56" stroke="#34D399" strokeWidth="1.75" />
        <line x1="52" y1="51" x2="52" y2="61" stroke="#34D399" strokeWidth="1.75" />
        <line x1="48" y1="65" x2="56" y2="65" stroke="#64748B" strokeWidth="1.5" />
        {/* Resistor Zigzag (Top) */}
        <polyline
          points="96,30 103,22 111,38 119,22 127,38 135,22 142,38 148,30"
          fill="none"
          stroke="#6EE7B7"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Capacitor Plates (Right) */}
        <line x1="212" y1="52" x2="240" y2="52" stroke="#34D399" strokeWidth="2.5" />
        <line x1="212" y1="68" x2="240" y2="68" stroke="#34D399" strokeWidth="2.5" />
        {/* Junction Nodes */}
        <circle cx="52" cy="30" r="3" fill="#10B981" />
        <circle cx="226" cy="30" r="3" fill="#10B981" />
        <circle cx="226" cy="92" r="3" fill="#10B981" />
        <circle cx="52" cy="92" r="3" fill="#10B981" />
        {/* Component Labels */}
        <text x="115" y="16" fill="#6EE7B7" fontSize="9" fontFamily="monospace">
          R
        </text>
        <text x="245" y="63" fill="#6EE7B7" fontSize="9" fontFamily="monospace">
          C
        </text>
        <text x="18" y="63" fill="#6EE7B7" fontSize="9" fontFamily="monospace">
          Vs
        </text>
        <text x="96" y="108" fill="#64748B" fontSize="9" fontFamily="monospace">
          τ = R · C
        </text>
      </svg>
    ),
  },
];

export default function LabPreviewCards({ onSelectLab }: LabPreviewCardsProps) {
  return (
    <section aria-label="Virtual Laboratories" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Select a Virtual Laboratory
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Jump directly into any simulation environment with one click.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {LAB_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectLab(card.id)}
              className={`group text-left rounded-2xl border border-slate-800 bg-[#0F1626]/95 p-5 transition hover:-translate-y-0.5 hover:bg-[#131C30] focus:outline-none focus-visible:ring-2 cursor-pointer motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${card.accentBorder}`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0B0F19]">
                    <Icon className="h-4 w-4 text-slate-200" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {card.title}
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${card.accentBadge}`}
                >
                  {card.tag}
                </span>
              </div>

              {/* Custom SVG Diagram */}
              <div className="mb-4 h-32 w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#0B0F19] p-2">
                {card.renderDiagram()}
              </div>

              {/* Description & Action */}
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4">
                {card.description}
              </p>

              <div
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${card.accentAction}`}
              >
                <span>Open {card.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
