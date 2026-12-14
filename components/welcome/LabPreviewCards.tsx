"use client";

import React from "react";
import { ArrowUpRight, Cpu, Flame, Waves, Zap } from "lucide-react";

export type LabId = "mechanics" | "waves" | "circuits" | "thermo";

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
    tag: "12 EXPERIMENTS",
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
        <g stroke="#1E293B" strokeWidth="1">
          <line x1="0" y1="95" x2="280" y2="95" stroke="#334155" />
          <line x1="28" y1="15" x2="28" y2="105" stroke="#334155" />
          <line x1="90" y1="15" x2="90" y2="95" strokeDasharray="3 3" />
          <line x1="152" y1="15" x2="152" y2="95" strokeDasharray="3 3" />
        </g>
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
        <line
          x1="16"
          y1="60"
          x2="264"
          y2="60"
          stroke="#334155"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <path
          d="M 16 60 C 36 22, 56 22, 78 60 C 100 98, 120 98, 140 60 C 160 22, 180 22, 202 60 C 224 98, 244 98, 264 60"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 16 60 C 38 92, 60 92, 82 60 C 104 28, 126 28, 148 60 C 170 92, 192 92, 214 60 C 236 28, 250 38, 264 60"
          fill="none"
          stroke="#A855F7"
          strokeWidth="2"
          strokeDasharray="5 3"
          strokeLinecap="round"
        />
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
        <path
          d="M 52 30 L 96 30 M 148 30 L 226 30 L 226 48 M 226 72 L 226 92 L 52 92 L 52 72 M 52 48 L 52 30"
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
        <polyline
          points="96,30 103,22 111,38 119,22 127,38 135,22 142,38 148,30"
          fill="none"
          stroke="#6EE7B7"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="212" y1="52" x2="240" y2="52" stroke="#34D399" strokeWidth="2.5" />
        <line x1="212" y1="68" x2="240" y2="68" stroke="#34D399" strokeWidth="2.5" />
        <circle cx="52" cy="30" r="3" fill="#10B981" />
        <circle cx="226" cy="30" r="3" fill="#10B981" />
        <circle cx="226" cy="92" r="3" fill="#10B981" />
        <circle cx="52" cy="92" r="3" fill="#10B981" />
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
  {
    id: "thermo",
    title: "Thermo & Fluids",
    tag: "2 Interactive Chambers",
    description:
      "Ideal gas kinetic piston chamber with live P-V telemetry and Bernoulli Venturi fluid pressure simulation.",
    icon: Flame,
    accentBorder:
      "hover:border-sky-500/60 focus-visible:ring-sky-400",
    accentBadge:
      "bg-sky-500/15 text-sky-300 border-sky-500/30",
    accentAction: "text-sky-400 group-hover:text-sky-300",
    renderDiagram: () => (
      <svg
        viewBox="0 0 280 120"
        className="h-full w-full"
        role="img"
        aria-label="Ideal gas piston chamber and pressure-volume curve diagram"
      >
        {/* Piston Chamber */}
        <rect
          x="24"
          y="26"
          width="110"
          height="68"
          rx="6"
          fill="#020617"
          stroke="#38BDF8"
          strokeWidth="1.75"
        />
        {/* Moving Piston Head */}
        <line x1="94" y1="28" x2="94" y2="92" stroke="#F59E0B" strokeWidth="3" />
        <line x1="94" y1="60" x2="132" y2="60" stroke="#94A3B8" strokeWidth="2" />
        {/* Gas Particles */}
        <circle cx="42" cy="44" r="3" fill="#38BDF8" />
        <circle cx="66" cy="38" r="3" fill="#F97316" />
        <circle cx="54" cy="64" r="3" fill="#38BDF8" />
        <circle cx="78" cy="76" r="3" fill="#F97316" />
        <circle cx="40" cy="80" r="3" fill="#38BDF8" />
        {/* P-V Isotherm Curve */}
        <line x1="158" y1="92" x2="256" y2="92" stroke="#334155" strokeWidth="1.2" />
        <line x1="158" y1="24" x2="158" y2="92" stroke="#334155" strokeWidth="1.2" />
        <path
          d="M 168 32 Q 186 76 250 84"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <text x="172" y="22" fill="#7DD3FC" fontSize="9" fontFamily="monospace">
          P·V = n·R·T
        </text>
      </svg>
    ),
  },
];

export default function LabPreviewCards({ onSelectLab }: LabPreviewCardsProps) {
  return (
    <section aria-label="Virtual Laboratories" className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
          Select a Virtual Laboratory
        </h2>
        <p className="text-xs text-slate-400">
          Jump directly into any simulation environment with one click.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {LAB_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectLab(card.id)}
              className={`group text-left rounded-2xl border border-slate-800 bg-[#0F1626]/95 p-3.5 lg:p-4 transition hover:-translate-y-0.5 hover:bg-[#131C30] focus:outline-none focus-visible:ring-2 cursor-pointer motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${card.accentBorder}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0B0F19]">
                    <Icon className="h-4 w-4 text-slate-200" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    {card.title}
                  </h3>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${card.accentBadge}`}
                >
                  {card.tag}
                </span>
              </div>

              <div className="mb-2.5 h-24 w-full overflow-hidden rounded-xl border border-slate-800/90 bg-[#0B0F19] p-1.5">
                {card.renderDiagram()}
              </div>

              <p className="text-xs text-slate-400 leading-snug mb-2.5 line-clamp-2">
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
