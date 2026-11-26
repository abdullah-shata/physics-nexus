"use client";
import React, { useState, useMemo } from "react";
import { LineChart, Line, YAxis, CartesianGrid, ResponsiveContainer, ReferenceLine } from "recharts";
import { Waves, Radio, BookOpen, Gauge, Lightbulb } from "lucide-react";

export default function WavesLab() {
  const [mode, setMode] = useState<"superposition" | "standing">("superposition");
  const [freq1, setFreq1] = useState(2);
  const [amp1, setAmp1] = useState(5);
  const [freq2, setFreq2] = useState(3);
  const [amp2, setAmp2] = useState(3);
  const [harmonic, setHarmonic] = useState(3);
  const [showSuperposition, setShowSuperposition] = useState(true);

  const waveSpeed = 340; // m/s (speed of sound in air)
  const wavelength1 = (waveSpeed / (freq1 * 100)).toFixed(2);

  const data = useMemo(() => {
    const points = [];
    if (mode === "superposition") {
      for (let x = 0; x <= 100; x += 1) {
        const t = x * 0.1;
        const y1 = amp1 * Math.sin(freq1 * t);
        const y2 = amp2 * Math.sin(freq2 * t);
        points.push({
          x,
          wave1: Number(y1.toFixed(2)),
          wave2: Number(y2.toFixed(2)),
          resultant: Number((y1 + y2).toFixed(2)),
        });
      }
    } else {
      for (let x = 0; x <= 100; x += 1) {
        const normX = x / 100;
        const env = amp1 * 1.5 * Math.sin(harmonic * Math.PI * normX);
        points.push({
          x,
          wave1: Number(env.toFixed(2)),
          wave2: Number((-env).toFixed(2)),
          resultant: 0,
        });
      }
    }
    return points;
  }, [mode, freq1, amp1, freq2, amp2, harmonic]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2 text-purple-400 font-bold border-b border-slate-800 pb-3">
          <Waves className="w-5 h-5" />
          <span>Wave & Acoustics Lab</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode("superposition")}
            className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
              mode === "superposition"
                ? "bg-purple-500/20 border-purple-500 text-purple-300"
                : "border-slate-700 text-slate-400 hover:text-white"
            }`}
          >
            Interference
          </button>
          <button
            onClick={() => setMode("standing")}
            className={`py-2 px-2 rounded-lg text-xs font-bold border transition ${
              mode === "standing"
                ? "bg-purple-500/20 border-purple-500 text-purple-300"
                : "border-slate-700 text-slate-400 hover:text-white"
            }`}
          >
            Standing Waves
          </button>
        </div>

        {mode === "superposition" ? (
          <>
            <div className="space-y-3">
              <span className="text-xs font-bold text-cyan-400 block">Primary Source (Wave 1)</span>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Frequency (f₁)</span>
                  <span className="text-cyan-400 font-mono">{freq1}00 Hz</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={freq1} onChange={(e) => setFreq1(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Amplitude (A₁)</span>
                  <span className="text-cyan-400 font-mono">{amp1} cm</span>
                </div>
                <input type="range" min="1" max="10" step="0.5" value={amp1} onChange={(e) => setAmp1(parseFloat(e.target.value))} className="w-full accent-cyan-500" />
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <span className="text-xs font-bold text-orange-400 block">Secondary Source (Wave 2)</span>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Frequency (f₂)</span>
                  <span className="text-orange-400 font-mono">{freq2}00 Hz</span>
                </div>
                <input type="range" min="1" max="8" step="0.5" value={freq2} onChange={(e) => setFreq2(parseFloat(e.target.value))} className="w-full accent-orange-500" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Amplitude (A₂)</span>
                  <span className="text-orange-400 font-mono">{amp2} cm</span>
                </div>
                <input type="range" min="1" max="10" step="0.5" value={amp2} onChange={(e) => setAmp2(parseFloat(e.target.value))} className="w-full accent-orange-500" />
              </div>
            </div>

            <button
              onClick={() => setShowSuperposition(!showSuperposition)}
              className={`mt-auto py-2.5 px-4 rounded-xl text-xs font-bold transition border ${
                showSuperposition
                  ? "bg-purple-500/20 border-purple-500 text-purple-300"
                  : "border-slate-700 text-slate-400 hover:text-white"
              }`}
            >
              {showSuperposition ? "Hide Resultant Wave" : "Show Resultant Wave"}
            </button>
          </>
        ) : (
          <div className="space-y-4">
            <span className="text-xs font-bold text-purple-400 block">Resonance Harmonics</span>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Harmonic Number (n)</span>
                <span className="text-purple-400 font-mono">n = {harmonic}</span>
              </div>
              <input type="range" min="1" max="7" step="1" value={harmonic} onChange={(e) => setHarmonic(Number(e.target.value))} className="w-full accent-purple-500" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">String Amplitude</span>
                <span className="text-cyan-400 font-mono">{amp1} cm</span>
              </div>
              <input type="range" min="2" max="10" step="1" value={amp1} onChange={(e) => setAmp1(Number(e.target.value))} className="w-full accent-cyan-500" />
            </div>
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Nodes Count:</span>
                <span className="text-white font-mono font-bold">{harmonic + 1} Nodes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Antinodes Count:</span>
                <span className="text-purple-400 font-mono font-bold">{harmonic} Antinodes</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-3 flex flex-col gap-4">
        <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-5 flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <span className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              {mode === "superposition" ? "Wave Superposition & Beat Frequency Analyzer" : `Standing Wave Harmonics (n = ${harmonic})`}
            </span>
            <div className="flex gap-4 text-xs">
              <span className="text-cyan-400">● {mode === "superposition" ? "Wave 1" : "Incident Envelope"}</span>
              <span className="text-orange-400">● {mode === "superposition" ? "Wave 2" : "Reflected Envelope"}</span>
              {mode === "superposition" && showSuperposition && (
                <span className="text-purple-400 font-bold">● Resultant (y₁ + y₂)</span>
              )}
            </div>
          </div>

          <div className="w-full h-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <YAxis domain={[-20, 20]} stroke="#64748B" fontSize={11} />
                <ReferenceLine y={0} stroke="#475569" />
                <Line type="monotone" dataKey="wave1" stroke="#22D3EE" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="wave2" stroke="#F97316" strokeWidth={2} dot={false} />
                {mode === "superposition" && showSuperposition && (
                  <Line type="monotone" dataKey="resultant" stroke="#C084FC" strokeWidth={3} dot={false} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-purple-400 text-xs font-bold mb-1.5">
              <BookOpen className="w-4 h-4" />
              <span>{mode === "superposition" ? "Principle of Superposition" : "String Resonance Condition"}</span>
            </div>
            <div className="bg-[#0B0F19] border border-slate-800/80 rounded-lg px-3 py-2 font-mono text-xs text-amber-300 my-1">
              {mode === "superposition" ? "y(x,t) = A₁sin(ω₁t) + A₂sin(ω₂t)" : "L = n · (λ / 2)   |   fₙ = n · f₁"}
            </div>
            <p className="text-[11px] text-slate-400">
              {mode === "superposition"
                ? "Net displacement at any point equals the algebraic sum of individual wave displacements."
                : "Standing waves form when incident and reflected waves interfere constructively at fixed harmonics."}
            </p>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold mb-2">
              <Gauge className="w-4 h-4" />
              <span>Acoustic Wave Telemetry</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 my-auto">
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">Wavelength (λ₁)</span>
                <span className="text-base font-mono font-bold text-cyan-400">{wavelength1} m</span>
              </div>
              <div className="bg-[#0B0F19] border border-slate-800/80 rounded-xl p-3">
                <span className="text-[10px] text-slate-400 block mb-1">Beat Frequency</span>
                <span className="text-base font-mono font-bold text-orange-400">{Math.abs(freq1 - freq2) * 100} Hz</span>
              </div>
            </div>
          </div>

          <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold mb-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>Lab Exploration</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed my-auto">
              {mode === "superposition"
                ? "Set f₁ = f₂ and A₁ = A₂ to double the resultant amplitude (Constructive Interference)."
                : "Switch between harmonics (n = 1 to 7) to observe node spacing λ/2 along the fixed string."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}