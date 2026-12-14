"use client";

import React, { useState } from "react";
import { Activity, LineChart, X } from "lucide-react";

interface PhysicsGraphsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type RelationId =
  | "projectile"
  | "pendulum"
  | "wave"
  | "rc-circuit"
  | "ideal-gas"
  | "venturi";

interface RelationMeta {
  id: RelationId;
  lab: string;
  title: string;
  formula: string;
  xLabel: string;
  yLabel: string;
  xMin: number;
  xMax: number;
  defaultX: number;
  unitX: string;
  unitY: string;
  computeY: (x: number) => number;
  insight: string;
}

const RELATIONS: RelationMeta[] = [
  {
    id: "projectile",
    lab: "Mechanics",
    title: "Projectile Range vs. Launch Angle",
    formula: "R(θ) = (v₀² · sin(2θ)) / g   [v₀ = 20 m/s, g = 9.8 m/s²]",
    xLabel: "Launch Angle θ (°)",
    yLabel: "Horizontal Range R (m)",
    xMin: 5,
    xMax: 85,
    defaultX: 45,
    unitX: "°",
    unitY: "m",
    computeY: (theta) => (400 * Math.sin((2 * theta * Math.PI) / 180)) / 9.8,
    insight: "Maximum horizontal range occurs symmetrically at θ = 45° (R_max = 40.82 m).",
  },
  {
    id: "pendulum",
    lab: "Mechanics",
    title: "Pendulum Period vs. String Length",
    formula: "T(L) = 2π · √(L / g)   [g = 9.8 m/s²]",
    xLabel: "String Length L (m)",
    yLabel: "Oscillation Period T (s)",
    xMin: 0.2,
    xMax: 5.0,
    defaultX: 2.0,
    unitX: "m",
    unitY: "s",
    computeY: (L) => 2 * Math.PI * Math.sqrt(L / 9.8),
    insight: "Period scales with √L — quadrupling the string length doubles the period.",
  },
  {
    id: "wave",
    lab: "Waves",
    title: "Wavelength vs. Frequency",
    formula: "λ(f) = v / f   [v = 340 m/s]",
    xLabel: "Frequency f (Hz)",
    yLabel: "Wavelength λ (m)",
    xMin: 20,
    xMax: 200,
    defaultX: 68,
    unitX: "Hz",
    unitY: "m",
    computeY: (f) => 340 / f,
    insight: "Inverse hyperbolic relation: higher frequency produces shorter wavelength at constant wave speed.",
  },
  {
    id: "rc-circuit",
    lab: "Circuits",
    title: "RC Capacitor Charging Voltage vs. Time",
    formula: "Vc(t) = Vs · (1 - e^(-t / τ))   [Vs = 10 V, τ = 100 ms]",
    xLabel: "Time t (ms)",
    yLabel: "Capacitor Voltage Vc (V)",
    xMin: 0,
    xMax: 500,
    defaultX: 100,
    unitX: "ms",
    unitY: "V",
    computeY: (t) => 10 * (1 - Math.exp(-t / 100)),
    insight: "At t = τ (100 ms), capacitor reaches 63.2% of source voltage (6.32 V); fully charged at 5τ.",
  },
  {
    id: "ideal-gas",
    lab: "Thermo & Fluids",
    title: "Isothermal Pressure vs. Volume (Boyle's Law)",
    formula: "P(V) = (n · R · T) / V   [n = 1 mol, T = 300 K]",
    xLabel: "Chamber Volume V (L)",
    yLabel: "Gas Pressure P (kPa)",
    xMin: 4,
    xMax: 20,
    defaultX: 10,
    unitX: "L",
    unitY: "kPa",
    computeY: (V) => (1 * 8.314 * 300) / V,
    insight: "At constant temperature, halving the chamber volume doubles the gas pressure.",
  },
  {
    id: "venturi",
    lab: "Thermo & Fluids",
    title: "Venturi Throat Velocity vs. Diameter Ratio",
    formula: "v₂ = v₁ / (D₂ / D₁)²   [v₁ = 4 m/s]",
    xLabel: "Diameter Ratio (D₂ / D₁)",
    yLabel: "Throat Velocity v₂ (m/s)",
    xMin: 0.35,
    xMax: 0.9,
    defaultX: 0.5,
    unitX: "",
    unitY: "m/s",
    computeY: (ratio) => 4 / (ratio * ratio),
    insight: "Continuity equation: narrowing throat diameter to 0.5× accelerates fluid velocity by 4×.",
  },
];

export default function PhysicsGraphsModal({
  isOpen,
  onClose,
}: PhysicsGraphsModalProps) {
  const [selectedId, setSelectedId] = useState<RelationId>("projectile");
  const current = RELATIONS.find((r) => r.id === selectedId) ?? RELATIONS[0];
  const [probeX, setProbeX] = useState<number>(current.defaultX);

  if (!isOpen) return null;

  const handleSelectRelation = (rel: RelationMeta) => {
    setSelectedId(rel.id);
    setProbeX(rel.defaultX);
  };

  // Sample 60 points for smooth SVG curve
  const samples = 60;
  const points: { x: number; y: number }[] = [];
  let yMax = 0;
  for (let i = 0; i <= samples; i++) {
    const xVal = current.xMin + (i / samples) * (current.xMax - current.xMin);
    const yVal = current.computeY(xVal);
    if (yVal > yMax) yMax = yVal;
    points.push({ x: xVal, y: yVal });
  }
  yMax = yMax * 1.12 || 1;

  // SVG Coordinate mapping
  const svgW = 620;
  const svgH = 260;
  const padL = 54;
  const padR = 24;
  const padT = 20;
  const padB = 38;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const toSvgX = (xVal: number) =>
    padL + ((xVal - current.xMin) / (current.xMax - current.xMin)) * plotW;
  const toSvgY = (yVal: number) => padT + plotH - (yVal / yMax) * plotH;

  const pathData = points
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${toSvgX(pt.x).toFixed(1)} ${toSvgY(pt.y).toFixed(1)}`)
    .join(" ");

  const activeY = current.computeY(probeX);
  const markerX = toSvgX(probeX);
  const markerY = toSvgY(activeY);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0F1626] p-5 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <LineChart className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                Analytical Laws & Curves
              </span>
              <h2 className="text-lg font-bold text-white">
                Core Physical Relations Visualizer
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 p-1.5 text-slate-300 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Relation Selector Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {RELATIONS.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => handleSelectRelation(rel)}
              className={`text-left rounded-xl border px-3 py-2 transition cursor-pointer ${
                rel.id === selectedId
                  ? "border-cyan-400 bg-cyan-500/15 text-white"
                  : "border-slate-800 bg-[#0B0F19] text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                {rel.lab}
              </span>
              <span className="block text-xs font-semibold truncate">{rel.title}</span>
            </button>
          ))}
        </div>

        {/* Formula Banner */}
        <div className="rounded-xl border border-slate-800 bg-[#0B0F19] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">{current.title}</h3>
            <p className="font-mono text-xs text-cyan-300 mt-0.5">{current.formula}</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 px-3 py-1.5 font-mono text-xs">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-slate-300">
              x = <strong className="text-white">{probeX.toFixed(2)}{current.unitX}</strong>
            </span>
            <span className="text-slate-500">→</span>
            <span className="text-emerald-300 font-bold">
              y = {activeY.toFixed(2)} {current.unitY}
            </span>
          </div>
        </div>

        {/* Interactive SVG Plot */}
        <div className="rounded-2xl border border-slate-800 bg-[#020617] p-3">
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-60 sm:h-64">
            {/* Horizontal Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const gy = padT + plotH - frac * plotH;
              const val = frac * yMax;
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={gy}
                    x2={svgW - padR}
                    y2={gy}
                    stroke="#1E293B"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={gy + 3}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Axes */}
            <line
              x1={padL}
              y1={padT + plotH}
              x2={svgW - padR}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />
            <line
              x1={padL}
              y1={padT}
              x2={padL}
              y2={padT + plotH}
              stroke="#475569"
              strokeWidth="1.5"
            />

            {/* Curve Path */}
            <path
              d={pathData}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Crosshair Guidelines */}
            <line
              x1={markerX}
              y1={padT}
              x2={markerX}
              y2={padT + plotH}
              stroke="#F59E0B"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <line
              x1={padL}
              y1={markerY}
              x2={markerX}
              y2={markerY}
              stroke="#10B981"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />

            {/* Active Probe Point */}
            <circle
              cx={markerX}
              cy={markerY}
              r="6"
              fill="#F59E0B"
              stroke="#020617"
              strokeWidth="2"
            />

            {/* Axis Labels */}
            <text
              x={padL + plotW / 2}
              y={svgH - 8}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="11"
            >
              {current.xLabel}
            </text>
            <text
              x={14}
              y={padT + plotH / 2}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="11"
              transform={`rotate(-90, 14, ${padT + plotH / 2})`}
            >
              {current.yLabel}
            </text>
          </svg>

          {/* Interactive Probe Slider */}
          <div className="px-3 pt-2 pb-1 space-y-1">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Slide to probe curve along {current.xLabel}:</span>
              <span className="font-mono text-amber-300">
                {probeX.toFixed(2)} {current.unitX}
              </span>
            </div>
            <input
              type="range"
              min={current.xMin}
              max={current.xMax}
              step={(current.xMax - current.xMin) / 100}
              value={probeX}
              onChange={(e) => setProbeX(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Physical Insight */}
        <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          <strong>Physical Insight:</strong> {current.insight}
        </p>
      </div>
    </div>
  );
}
