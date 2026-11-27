"use client";
import React, { useState, useMemo } from "react";
import { LineChart, Line, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from "recharts";
import { Waves, Radio, BookOpen, Gauge, Lightbulb, Atom } from "lucide-react";

type WaveMode = "superposition" | "standing" | "packet";

export default function WavesLab() {
  const [mode, setMode] = useState<WaveMode>("superposition");
  const [mediumSpeed, setMediumSpeed] = useState(340);
  const [freq1, setFreq1] = useState(3);
  const [amp1, setAmp1] = useState(4);
  const [freq2, setFreq2] = useState(3);
  const [amp2, setAmp2] = useState(4);
  const [phaseDeg, setPhaseDeg] = useState(0);
  const [harmonic, setHarmonic] = useState(2);
  const [quantumView, setQuantumView] = useState(false);
  const [dispersionFactor, setDispersionFactor] = useState(0.65);

  const f1Hz = freq1 * 100;
  const f2Hz = freq2 * 100;
  const wavelength1 = mediumSpeed / f1Hz;
  const waveNumberK = (2 * Math.PI) / wavelength1;
  const angularFreqW = 2 * Math.PI * f1Hz;
  const phaseVelocity = angularFreqW / waveNumberK;
  const groupVelocity = phaseVelocity * dispersionFactor;
  const phaseRad = (phaseDeg * Math.PI) / 180;

  const data = useMemo(() => {
    const points = [];
    if (mode === "superposition") {
      for (let x = 0; x <= 100; x += 1) {
        const spatialX = x * 0.04;
        const y1 = amp1 * Math.sin(waveNumberK * spatialX);
        const y2 = amp2 * Math.sin(((2 * Math.PI * f2Hz) / mediumSpeed) * spatialX + phaseRad);
        points.push({
          x,
          primary: Number(y1.toFixed(2)),
          secondary: Number(y2.toFixed(2)),
          resultant: Number((y1 + y2).toFixed(2)),
        });
      }
    } else if (mode === "standing") {
      const stringLength = 0.85;
      for (let x = 0; x <= 100; x += 1) {
        const normX = x / 100;
        const psi = Math.sin(harmonic * Math.PI * normX);
        if (quantumView) {
          const probDensity = amp1 * 2 * Math.pow(psi, 2);
          points.push({
            x,
            primary: Number(probDensity.toFixed(2)),
            secondary: 0,
            resultant: Number((amp1 * 1.4 * psi).toFixed(2)),
          });
        } else {
          const env = amp1 * 1.6 * psi;
          points.push({
            x,
            primary: Number(env.toFixed(2)),
            secondary: Number((-env).toFixed(2)),
            resultant: 0,
          });
        }
      }
    } else {
      for (let x = 0; x <= 120; x += 1) {
        const pos = (x - 60) * 0.12;
        const envelope = amp1 * 1.8 * Math.exp(-0.18 * pos * pos);
        const carrier = envelope * Math.cos(freq1 * 1.8 * pos);
        points.push({
          x,
          primary: Number(carrier.toFixed(2)),
          secondary: Number(envelope.toFixed(2)),
          resultant: Number((-envelope).toFixed(2)),
        });
      }
    }
    return points;
  }, [mode, mediumSpeed, freq1, amp1, freq2, amp2, phaseRad, harmonic, quantumView, waveNumberK, f2Hz]);

  const getDeckInfo = () => {
    if (mode === "superposition") {
      return {
        title: "Spatio-Temporal Wave Equation & Phase Shift",
        formula: "∂²y/∂t² = v²(∂²y/∂x²)   ⇒   y(x,t) = A sin(kx - ωt + φ)",
        desc: "Controls spatial wave number (k = 2π/λ), medium propagation speed (v), and phase difference (Δφ) between sources.",
        m1Label: "Wave Number (k) / λ₁",
        m1Val: `${waveNumberK.toFixed(2)} rad/m (${wavelength1.toFixed(2)} m)`,
        m2Label: "Beat Freq / Phase (Δφ)",
        m2Val: `${Math.abs(f1Hz - f2Hz)} Hz | ${phaseDeg}°`,
        challenge:
          "Keep f₁ = f₂ and A₁ = A₂, then slide Phase (Δφ) from 0° (Constructive: 2A) to 180° (Destructive: 0 cm).",
      };
    }
    if (mode === "standing") {
      const L = 0.85;
      const lambdaN = (2 * L) / harmonic;
      const freqN = (harmonic * mediumSpeed) / (2 * L);
      return {
        title: quantumView ? "Schrödinger Potential Well & |ψ|²" : "Quantized String Harmonics (λₙ = 2L/n)",
        formula: quantumView
          ? "[-ħ²/2m · ∂²/∂x² + V(x)]ψ = Eₙψ   |   P(x) = |ψₙ(x)|²"
          : "L = n · (λₙ / 2)   |   fₙ = n · (v / 2L)",
        desc: quantumView
          ? "Maps classical standing wave modes to quantized quantum eigenstates inside a 1D infinite potential well (L = 0.85 m)."
          : "Resonance modes on a fixed-end boundary of length L = 0.85 m demonstrating quantized wavelengths and node spacing.",
        m1Label: `Mode (n=${harmonic}) Wavelength λₙ`,
        m1Val: `${lambdaN.toFixed(2)} m`,
        m2Label: `Harmonic Frequency (fₙ)`,
        m2Val: `${freqN.toFixed(0)} Hz`,
        challenge:
          "Toggle Quantum Analog (|ψ|²) to observe how probability density peaks at antinodes and vanishes at nodes.",
      };
    }
    return {
      title: "Wave Packets & Dispersive Media",
      formula: "v_p = ω / k   |   v_g = dω / dk",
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
        <div className="flex items-center gap-2 text-purple-400 font-bold border-b border-slate-800 pb-3">
          <Waves className="w-5 h-5" />
          <span>Wave Mechanics Controls</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "superposition", label: "Interference" },
            { id: "standing", label: "Standing / QM" },
            { id: "packet", label: "Wave Packet" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMode(tab.id as WaveMode)}
              className={`py-2 px-1.5 rounded-lg text-[11px] font-bold border transition ${
                mode === tab.id
                  ? "bg-purple-500/20 border-purple-500 text-purple-300"
                  : "border-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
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
            <div className="space-y-2.5 border-t border-slate-800 pt-2.5">
              <span className="text-xs font-bold text-cyan-400 block">Source A (Primary)</span>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Frequency (f₁)</span>
                  <span className="text-cyan-400 font-mono">{f1Hz} Hz</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={freq1} onChange={(e) => setFreq1(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Amplitude (A₁)</span>
                  <span className="text-cyan-400 font-mono">{amp1} cm</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={amp1} onChange={(e) => setAmp1(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-800 pt-2.5">
              <span className="text-xs font-bold text-orange-400 block">Source B (Secondary)</span>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Frequency (f₂)</span>
                  <span className="text-orange-400 font-mono">{f2Hz} Hz</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={freq2} onChange={(e) => setFreq2(parseFloat(e.target.value))} className="w-full accent-orange-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Amplitude (A₂)</span>
                  <span className="text-orange-400 font-mono">{amp2} cm</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={amp2} onChange={(e) => setAmp2(parseFloat(e.target.value))} className="w-full accent-orange-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-purple-300 font-semibold">Phase Shift (Δφ)</span>
                  <span className="text-purple-400 font-mono font-bold">{phaseDeg}° ({(phaseDeg / 180).toFixed(2)}π)</span>
                </div>
                <input type="range" min="0" max="360" step="15" value={phaseDeg} onChange={(e) => setPhaseDeg(Number(e.target.value))} className="w-full accent-purple-500" />
              </div>
            </div>
          </>
        )}

        {mode === "standing" && (
          <div className="space-y-3 border-t border-slate-800 pt-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Quantum / Harmonic Mode (n)</span>
                <span className="text-purple-400 font-mono font-bold">n = {harmonic}</span>
              </div>
              <input type="range" min="1" max="6" step="1" value={harmonic} onChange={(e) => setHarmonic(Number(e.target.value))} className="w-full accent-purple-500" />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Wave Amplitude (A)</span>
                <span className="text-cyan-400 font-mono">{amp1} cm</span>
              </div>
              <input type="range" min="2" max="8" step="1" value={amp1} onChange={(e) => setAmp1(Number(e.target.value))} className="w-full accent-cyan-500" />
            </div>

            <button
              onClick={() => setQuantumView(!quantumView)}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                quantumView
                  ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                  : "border-slate-700 text-slate-300 hover:border-purple-500"
              }`}
            >
              <Atom className="w-4 h-4" />
              {quantumView ? "Viewing Quantum |ψₙ(x)|²" : "Switch to Quantum Well |ψ|²"}
            </button>

            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Boundary Nodes:</span>
                <span className="text-white font-mono font-bold">{harmonic + 1}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Probability Peaks:</span>
                <span className="text-purple-400 font-mono font-bold">{harmonic}</span>
              </div>
            </div>
          </div>
        )}

        {mode === "packet" && (
          <div className="space-y-3.5 border-t border-slate-800 pt-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Carrier Frequency (f₀)</span>
                <span className="text-cyan-400 font-mono">{f1Hz} Hz</span>
              </div>
              <input type="range" min="2" max="8" step="0.5" value={freq1} onChange={(e) => setFreq1(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Dispersion Ratio (v_g / v_p)</span>
                <span className="text-orange-400 font-mono">{dispersionFactor.toFixed(2)}</span>
              </div>
              <input type="range" min="0.3" max="1.2" step="0.05" value={dispersionFactor} onChange={(e) => setDispersionFactor(parseFloat(e.target.value))} className="w-full accent-orange-500" />
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-[11px] text-slate-400 leading-relaxed">
              {dispersionFactor < 1
                ? "Normal Dispersion: Group envelope travels slower than individual phase crests."
                : dispersionFactor === 1
                ? "Non-Dispersive Medium: Wave packet propagates without distortion (v_g = v_p)."
                : "Anomalous Dispersion: Group velocity exceeds phase velocity."}
            </div>
          </div>
        )}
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
                <YAxis domain={[-16, 16]} stroke="#64748B" fontSize={11} />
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-bold mb-1.5">
              <BookOpen className="w-4 h-4" />
              <span>{deck.title}</span>
            </div>
            <div className="bg-[#0B0F19] border border-slate-800/80 rounded-lg px-3 py-2 font-mono text-xs text-amber-300 my-1">
              {deck.formula}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{deck.desc}</p>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-2">
              <Gauge className="w-4 h-4" />
              <span>Wave Mechanics Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 my-auto">
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">{deck.m1Label}</span>
                <span className="text-sm sm:text-base font-mono font-bold text-cyan-400">{deck.m1Val}</span>
              </div>
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">{deck.m2Label}</span>
                <span className="text-sm sm:text-base font-mono font-bold text-orange-400">{deck.m2Val}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>Lab Verification Task</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed my-auto">{deck.challenge}</p>
          </div>
        </div>
      </div>
    </div>
  );
}