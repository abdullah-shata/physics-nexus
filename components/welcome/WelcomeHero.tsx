"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

interface WelcomeHeroProps {
  onLaunchDefault: () => void;
}

export default function WelcomeHero({ onLaunchDefault }: WelcomeHeroProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-[#0F1626]/90 px-6 py-5 lg:px-8 lg:py-6 shadow-[0_20px_70px_-20px_rgba(16,185,129,0.18)]">
      {/* Subtle radial glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl animate-nexus-pulse-slow motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl animate-nexus-pulse-slow motion-reduce:animate-none"
      />

      <div className="relative z-10 grid items-center gap-6 lg:gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-3.5">
          {/* Brand & HUE Edition Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-cyan-500/40 shadow-[0_0_18px_rgba(34,211,238,0.25)] bg-[#0B0F19] shrink-0">
              <Image
                src="/hue-logo.png"
                alt="HUE PhysicsNexus Logo"
                width={40}
                height={40}
                className="h-full w-full object-cover scale-110"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3 w-3" />
                HUE Edition
              </span>
              <span className="text-xs font-medium text-slate-400">
                Faculty of Artificial Intelligence — Horus University in Egypt
              </span>
            </div>
          </div>

          {/* Headline */}
          <div className="space-y-2">
            <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[1.1]">
              Physics<span className="text-cyan-400">Nexus</span>
              <span className="block mt-1 text-lg lg:text-xl font-semibold text-slate-300">
                Interactive Electromechanical &amp; Wave Virtual Laboratory
              </span>
            </h1>
            <p className="max-w-2xl text-xs sm:text-sm text-slate-400 leading-relaxed">
              Explore rigid-body dynamics, harmonic wave interference, and live
              analog/digital circuits in a unified, real-time simulation workbench
              built for engineering and AI students.
            </p>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-wrap items-center gap-4 pt-0.5">
            <button
              type="button"
              onClick={onLaunchDefault}
              className="group inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-[#0F1626] cursor-pointer"
            >
              <span>Launch Virtual Lab</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
            </button>
            <span className="text-xs text-slate-400 font-mono">
              Instant browser sandbox · Zero setup
            </span>
          </div>
        </div>

        {/* Scientific Orbital & Coordinate Grid SVG Visual */}
        <div className="relative flex items-center justify-center">
          <div className="relative w-full max-w-[215px] xl:max-w-[235px] aspect-square rounded-2xl border border-slate-800 bg-[#0B0F19]/95 p-3 shadow-inner">
            <svg
              viewBox="0 0 320 320"
              className="h-full w-full"
              role="img"
              aria-label="Scientific orbital and coordinate grid diagram"
            >
              <defs>
                <radialGradient id="nexusCoreGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                  <stop offset="60%" stopColor="#22D3EE" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#0B0F19" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="orbitEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.35" />
                </linearGradient>
                <linearGradient id="orbitAmber" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Coordinate Grid Lines */}
              <g stroke="#1E293B" strokeWidth="1">
                <line x1="40" y1="0" x2="40" y2="320" />
                <line x1="100" y1="0" x2="100" y2="320" />
                <line x1="160" y1="0" x2="160" y2="320" strokeDasharray="4 4" stroke="#334155" />
                <line x1="220" y1="0" x2="220" y2="320" />
                <line x1="280" y1="0" x2="280" y2="320" />
                <line x1="0" y1="40" x2="320" y2="40" />
                <line x1="0" y1="100" x2="320" y2="100" />
                <line x1="0" y1="160" x2="320" y2="160" strokeDasharray="4 4" stroke="#334155" />
                <line x1="0" y1="220" x2="320" y2="220" />
                <line x1="0" y1="280" x2="320" y2="280" />
              </g>

              {/* Core Glow */}
              <circle cx="160" cy="160" r="120" fill="url(#nexusCoreGlow)" />

              {/* Concentric Reference Circles */}
              <circle
                cx="160"
                cy="160"
                r="112"
                fill="none"
                stroke="#1E293B"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <circle
                cx="160"
                cy="160"
                r="74"
                fill="none"
                stroke="#334155"
                strokeWidth="1"
              />

              {/* Rotating Orbital Rings */}
              <g className="animate-nexus-orbit motion-reduce:animate-none">
                <ellipse
                  cx="160"
                  cy="160"
                  rx="118"
                  ry="48"
                  transform="rotate(-24 160 160)"
                  fill="none"
                  stroke="url(#orbitEmerald)"
                  strokeWidth="1.75"
                />
                <ellipse
                  cx="160"
                  cy="160"
                  rx="118"
                  ry="48"
                  transform="rotate(36 160 160)"
                  fill="none"
                  stroke="url(#orbitAmber)"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <circle cx="266" cy="112" r="5" fill="#22D3EE" />
                <circle cx="64" cy="226" r="4.5" fill="#F59E0B" />
              </g>

              {/* Central Nucleus */}
              <circle
                cx="160"
                cy="160"
                r="18"
                fill="#0F1626"
                stroke="#10B981"
                strokeWidth="2.5"
              />
              <circle
                cx="160"
                cy="160"
                r="7"
                fill="#10B981"
                className="animate-nexus-pulse-slow motion-reduce:animate-none"
              />

              {/* Telemetry Labels */}
              <text
                x="14"
                y="24"
                fill="#64748B"
                fontSize="10"
                fontFamily="monospace"
              >
                SYS.SIM // HUE-LAB
              </text>
              <text
                x="212"
                y="304"
                fill="#38BDF8"
                fontSize="10"
                fontFamily="monospace"
              >
                Δt = 16.6ms
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
