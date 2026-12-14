"use client";
import React, { useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from "recharts";
import { Waves, Radio, Gauge, Lightbulb, Atom } from "lucide-react";
import {
  deriveWaveValues,
  generateWaveChartData,
  quantumEnergyEv,
  type WaveMode,
} from "../lib/physics/waves";
import FormulaCard from "../components/shared/FormulaCard";
import LabSlider from "../components/shared/LabSlider";

export default function WavesLab() {
  const [mode, setMode] = useState<WaveMode>("superposition");
  const [mediumSpeed, setMediumSpeed] = useState(0);
  const [freq1, setFreq1] = useState(0);
  const [amp1, setAmp1] = useState(0);
  const [freq2, setFreq2] = useState(0);
  const [amp2, setAmp2] = useState(0);
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [harmonic, setHarmonic] = useState(0);
  const [quantumView, setQuantumView] = useState(false);
  const [dispersionFactor, setDispersionFactor] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [waveStep, setWaveStep] = useState(0);

  const {
    f1Hz,
    f2Hz,
    wavelength1,
    waveNumberK,
    phaseVelocity,
    groupVelocity,
  } = deriveWaveValues(mediumSpeed, freq1 / 100, freq2 / 100, phaseDeg, dispersionFactor);

  const data = useMemo(
    () =>
      generateWaveChartData(
        mode,
        mediumSpeed,
        freq1 / 100,
        amp1,
        freq2 / 100,
        amp2,
        phaseDeg,
        harmonic,
        quantumView,
        waveStep,
      ),
    [mode, mediumSpeed, freq1, amp1, freq2, amp2, phaseDeg, harmonic, quantumView, waveStep],
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setWaveStep(value => value + 0.025 * speed), 25);
    return () => window.clearInterval(timer);
  }, [running, speed]);

  const getDeckInfo = () => {
    if (mode === "superposition") {
      const freqDiff = Math.abs(f1Hz - f2Hz);
      return {
        title: "Wave Equation & Phase Shift",
        formula: "y(x,t) = A sin(kx - ωt + φ)",
        secondaryFormula: "∂²y/∂t² = v²(∂²y/∂x²)",
        symbols: [
          { symbol: "A", meaning: "Amplitude (cm)" },
          { symbol: "k", meaning: "Wave number (2π/λ)" },
          { symbol: "ω", meaning: "Angular freq (2πf)" },
          { symbol: "φ", meaning: "Phase shift (rad)" },
        ],
        desc: "Controls spatial wave number (k = 2π/λ), medium propagation speed (v), and phase difference (Δφ) between sources.",
        m1Label: "Wave Number (k) / λ₁",
        m1Val: `${waveNumberK.toFixed(2)} rad/m (${wavelength1.toFixed(2)} m)`,
        m2Label: freqDiff > 20 ? "Frequency Difference (Δf) / Phase (Δφ)" : "Beat Freq / Phase (Δφ)",
        m2Val: `${freqDiff} Hz | ${phaseDeg}°`,
        challenge:
          "Keep f₁ = f₂ and A₁ = A₂, then slide Phase (Δφ) from 0° (Constructive: 2A) to 180° (Destructive: 0 cm).",
      };
    }
    if (mode === "standing") {
      const L = 0.85;
      const lambdaN = (2 * L) / harmonic;
      const freqN = (harmonic * mediumSpeed) / (2 * L);
      const energy = quantumEnergyEv(harmonic);
      return {
        title: quantumView ? "Schrödinger Potential Well & |ψ|²" : "Quantized String Harmonics",
        formula: quantumView ? "P(x) = |ψₙ(x)|²" : "fₙ = n · (v / 2L)",
        secondaryFormula: quantumView
          ? "[-ħ²/2m · ∂²/∂x² + V(x)]ψ = Eₙψ"
          : "L = n · (λₙ / 2)",
        symbols: quantumView
          ? [
              { symbol: "ψₙ", meaning: "Eigenstate n" },
              { symbol: "P(x)", meaning: "Probability density" },
              { symbol: "Eₙ", meaning: "Quantized energy" },
            ]
          : [
              { symbol: "n", meaning: "Harmonic mode" },
              { symbol: "v", meaning: "Wave speed (m/s)" },
              { symbol: "L", meaning: "String length (0.85 m)" },
              { symbol: "λₙ", meaning: "Mode wavelength (m)" },
            ],
        desc: quantumView
          ? "Quantum energy levels use a 1 nm infinite well with an electron. Standing-wave plots are a mathematical analogy to spatial eigenstates, not a classical string speed or frequency."
          : "Resonance modes on a fixed-end boundary of length L = 0.85 m demonstrating quantized wavelengths and node spacing.",
        m1Label: quantumView ? `Energy ratio E${harmonic}/E1` : `Mode (n=${harmonic}) Wavelength λₙ`,
        m1Val: quantumView ? `${harmonic * harmonic}` : `${lambdaN.toFixed(2)} m`,
        m2Label: quantumView ? `Energy E${harmonic} (1 nm well)` : `Harmonic Frequency (fₙ)`,
        m2Val: quantumView ? `${energy.toPrecision(4)} eV` : `${freqN.toFixed(0)} Hz`,
        challenge: quantumView ? "Quantum mode compares probability density and quantized energy. The standing-wave comparison is a mathematical analogy." :
          "Toggle Quantum Analog (|ψ|²) to observe how probability density peaks at antinodes and vanishes at nodes.",
      };
    }
    return {
      title: "Wave Packets & Dispersion",
      formula: "v_p = ω / k",
      secondaryFormula: "v_g = dω / dk",
      symbols: [
        { symbol: "v_p", meaning: "Phase velocity (m/s)" },
        { symbol: "v_g", meaning: "Group velocity (m/s)" },
        { symbol: "ω", meaning: "Angular freq (rad/s)" },
        { symbol: "k", meaning: "Wave number (rad/m)" },
      ],
      desc: "Superposition of closely spaced frequencies forms a localized wave packet traveling at group velocity (v_g).",
      m1Label: "Phase Velocity (v_p)",
      m1Val: `${phaseVelocity.toFixed(0)} m/s`,
      m2Label: "Group Velocity (v_g)",
      m2Val: `${groupVelocity.toFixed(0)} m/s`,
      challenge:
        "Adjust the Dispersion Ratio (v_g / v_p) to compare normal dispersion (v_g < v_p) against non-dispersive media (v_g = v_p).",
    };
  };

  const deck = getDeckInfo();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Waves className="w-4 h-4" />
            <span>Wave Mechanics Controls</span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            3 Modes
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "superposition", label: "Interference" },
            { id: "standing", label: "Standing / QM" },
            { id: "packet", label: "Wave Packet" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as WaveMode)}
              className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                mode === tab.id
                  ? "bg-cyan-500/15 border-cyan-500/70 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                  : "border-slate-800 bg-[#0B0F19]/60 text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3">
          <button type="button" disabled={mode === "standing" ? harmonic < 1 : mediumSpeed <= 0 || freq1 <= 0 || amp1 <= 0} onClick={() => setRunning(value => !value)} className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{running ? "Pause" : "▶ Play"}</button>
          <button type="button" onClick={() => setWaveStep(value => value + 1)} className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white">Step</button>
          <button type="button" onClick={() => { setRunning(false); setWaveStep(0); }} className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-white">Reset</button>
          {[0.5, 1, 2].map(value => <button key={value} type="button" onClick={() => setSpeed(value)} className={`rounded px-2 py-1 text-[10px] ${speed === value ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300"}`}>{value}x</button>)}
          <span className="text-[10px] text-slate-500">{running ? `Running · step ${waveStep}` : "Idle until Play"}</span>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Medium Velocity (v)</span>
            <span className="text-emerald-400 font-mono font-bold">{mediumSpeed} m/s</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 mb-1.5">
            {[
              { name: "Air", v: 340 },
              { name: "String", v: 510 },
              { name: "Water", v: 1480 },
            ].map((m) => (
              <button
                key={m.name}
                onClick={() => setMediumSpeed(m.v)}
                className={`py-1 rounded text-[10px] font-mono border transition ${
                  mediumSpeed === m.v
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                    : "border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {m.name} ({m.v})
              </button>
            ))}
          </div>
        </div>

        {mode === "superposition" && (
          <>
            <div className="space-y-3 border-t border-slate-800 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">
                Source A (Primary)
              </span>
              <LabSlider
                label="Frequency (f₁)"
                valueDisplay={`${f1Hz} Hz`}
                min={100}
                max={800}
                step={50}
                value={freq1}
                onChange={setFreq1}
                accent="cyan"
                validationMessage="Frequency must be greater than 0"
              />
              <LabSlider
                label="Amplitude (A₁)"
                valueDisplay={`${amp1} cm`}
                min={1}
                max={8}
                step={0.5}
                value={amp1}
                onChange={setAmp1}
                accent="cyan"
                validationMessage="Amplitude must be greater than 0"
              />
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                Source B (Secondary)
              </span>
              <LabSlider
                label="Frequency (f₂)"
                valueDisplay={`${f2Hz} Hz`}
                min={100}
                max={800}
                step={50}
                value={freq2}
                onChange={setFreq2}
                accent="amber"
                validationMessage="Frequency must be greater than 0"
              />
              <LabSlider
                label="Amplitude (A₂)"
                valueDisplay={`${amp2} cm`}
                min={1}
                max={8}
                step={0.5}
                value={amp2}
                onChange={setAmp2}
                accent="amber"
                validationMessage="Amplitude must be greater than 0"
              />
              <LabSlider
                label="Phase Shift (Δφ)"
                valueDisplay={`${phaseDeg}° (${(phaseDeg / 180).toFixed(2)}π)`}
                min={0}
                max={360}
                step={15}
                value={phaseDeg}
                onChange={setPhaseDeg}
                accent="emerald"
              />
            </div>
          </>
        )}

        {mode === "standing" && (
          <div className="space-y-3 border-t border-slate-800 pt-3">
            <LabSlider
              label="Harmonic Mode (n)"
              valueDisplay={`n = ${harmonic}`}
              min={1}
              max={6}
              step={1}
              value={harmonic}
              onChange={setHarmonic}
              accent="cyan"
              validationMessage="Harmonic mode must be greater than 0"
            />

            <LabSlider
              label="Wave Amplitude (A)"
              valueDisplay={`${amp1} cm`}
              min={2}
              max={8}
              step={1}
              value={amp1}
              onChange={setAmp1}
              accent="emerald"
            />

            <button
              type="button"
              onClick={() => setQuantumView(!quantumView)}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                quantumView
                  ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                  : "border-slate-800 bg-[#0B0F19] text-slate-300 hover:border-cyan-500/50"
              }`}
            >
              <Atom className="w-4 h-4" />
              {quantumView ? "Viewing Quantum |ψₙ(x)|²" : "Switch to Quantum Well |ψ|²"}
            </button>

            <div className="bg-[#0B0F19] border border-slate-800 p-3 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Boundary Nodes:</span>
                <span className="text-white font-mono font-bold">{harmonic + 1}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Probability Peaks:</span>
                <span className="text-cyan-400 font-mono font-bold">{harmonic}</span>
              </div>
            </div>
          </div>
        )}

        {mode === "packet" && (
          <div className="space-y-3.5 border-t border-slate-800 pt-3">
            <LabSlider
              label="Carrier Frequency (f₀)"
              valueDisplay={`${f1Hz} Hz`}
              min={200}
              max={800}
              step={50}
              value={freq1}
              onChange={setFreq1}
              accent="cyan"
            />
            <LabSlider
              label="Dispersion Ratio (v_g / v_p)"
              valueDisplay={dispersionFactor.toFixed(2)}
              min={0.3}
              max={1.2}
              step={0.05}
              value={dispersionFactor}
              onChange={setDispersionFactor}
              accent="amber"
            />
            <div className="bg-[#0B0F19] border border-slate-800 p-3 rounded-xl text-[11px] text-slate-400 leading-relaxed">
              {dispersionFactor < 1
                ? "Normal Dispersion: Group envelope travels slower than individual phase crests."
                : dispersionFactor === 1
                ? "Non-Dispersive Medium: Wave packet propagates without distortion (v_g = v_p)."
                : "Anomalous Dispersion: Group velocity exceeds phase velocity."}
            </div>
          </div>
        )}
        {(mode === "superposition" || mode === "packet") && <p className="rounded-lg border border-slate-800 bg-[#0B0F19] p-2 text-[10px] leading-relaxed text-slate-400">In Sound and Water modes, the transverse sine plot is a graphical representation of longitudinal pressure/displacement oscillations.</p>}
      </div>

      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <span className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              {mode === "superposition"
                ? `Spatial Wave Superposition (Δφ = ${phaseDeg}°)`
                : mode === "standing"
                ? quantumView
                  ? `1D Quantum Potential Well Eigenstate (n = ${harmonic})`
                  : `Standing Wave Resonance Harmonics (n = ${harmonic})`
                : "Localized Wave Packet & Group Envelope"}
            </span>
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="text-cyan-400">
                ● {mode === "superposition" ? "y₁(x)" : mode === "standing" ? (quantumView ? "|ψₙ(x)|²" : "+Envelope") : "Carrier Wave"}
              </span>
              {(!quantumView || mode !== "standing") && (
                <span className="text-orange-400">
                  ● {mode === "superposition" ? "y₂(x+φ)" : mode === "standing" ? "-Envelope" : "Group Envelope"}
                </span>
              )}
              {(mode === "superposition" || (mode === "standing" && quantumView)) && (
                <span className="text-purple-400 font-bold">
                  ● {mode === "superposition" ? "Resultant y(x)" : "Wavefunction ψₙ(x)"}
                </span>
              )}
            </div>
          </div>

          <div className="w-full h-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis
                  dataKey="x"
                  stroke="#64748B"
                  fontSize={11}
                  ticks={mode === "packet" ? [0, 30, 60, 90, 120] : [0, 25, 50, 75, 100]}
                  tickFormatter={(x: number) =>
                    mode === "superposition"
                      ? `${(x * 0.04).toFixed(1)} m`
                      : mode === "standing"
                      ? quantumView
                        ? `${(x / 100).toFixed(2)} nm`
                        : `${Math.round(x * 0.85)} cm`
                      : `${((x - 60) * 0.12).toFixed(1)} m`
                  }
                />
                <YAxis
                  domain={mode === "standing" && quantumView ? [-1, 2] : [-16, 16]}
                  ticks={mode === "standing" && quantumView ? [-1, 0, 1, 2] : [-16, -8, 0, 8, 16]}
                  allowDataOverflow
                  width={54}
                  tickFormatter={(value: number) =>
                    mode === "standing" && quantumView
                      ? `${Math.round(Number(value))}`
                      : `${Math.round(Number(value))} cm`
                  }
                  stroke="#64748B"
                  fontSize={11}
                />
                <ReferenceLine y={0} stroke="#475569" />
                <Line type="monotone" dataKey="primary" stroke="#22D3EE" strokeWidth={2.5} dot={false} />
                {(!quantumView || mode !== "standing") && (
                  <Line type="monotone" dataKey="secondary" stroke="#F97316" strokeWidth={2} dot={false} />
                )}
                {(mode === "superposition" || (mode === "standing" && quantumView) || mode === "packet") && (
                  <Line
                    type="monotone"
                    dataKey="resultant"
                    stroke={mode === "packet" ? "#F97316" : "#C084FC"}
                    strokeWidth={mode === "packet" ? 2 : 3}
                    dot={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <FormulaCard
            title={deck.title}
            primaryFormula={deck.formula}
            secondaryFormula={deck.secondaryFormula}
            symbols={deck.symbols}
            description={deck.desc}
            accent="cyan"
          />

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold">
              <Gauge className="w-4 h-4" />
              <span className="text-white">Wave Mechanics Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">{deck.m1Label}</span>
                <span className="text-sm sm:text-base font-mono font-bold text-cyan-400">{deck.m1Val}</span>
              </div>
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">{deck.m2Label}</span>
                <span className="text-sm sm:text-base font-mono font-bold text-amber-400">{deck.m2Val}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
              <Lightbulb className="w-4 h-4" />
              <span className="text-white">Lab Verification Task</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{deck.challenge}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
