"use client";
import React, { useState, useEffect } from "react";
import { AlertTriangle, Zap, ShieldAlert, CheckCircle2, FileText } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function HybridLab() {
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const [mass, setMass] = useState(2);
  const [isRealMode, setIsRealMode] = useState(true);
  const [position, setPosition] = useState(20);
  const [noise, setNoise] = useState(0);
  const [history, setHistory] = useState<{ time: string; current: number; power: number }[]>([]);

  const actualResistance = isRealMode ? resistance + 0.4 : resistance;
  const baseCurrent = voltage / actualResistance;
  const current = isRealMode ? Math.max(0, baseCurrent + noise) : baseCurrent;
  const isBurned = current > 5.0;

  const motorTorque = isBurned ? 0 : current * 2.5;
  const loadTorque = mass * 9.8 * 0.3;
  const friction = isRealMode ? 1.2 : 0;
  const netForce = motorTorque - loadTorque - friction;
  const velocity = isBurned ? -15 : netForce * 2;
  const power = isBurned ? 0 : voltage * current;

  useEffect(() => {
    const physicsInterval = setInterval(() => {
      setPosition((prev) => {
        const next = prev + velocity * 0.05;
        if (next > 85) return 85;
        if (next < 5) return 5;
        return next;
      });
    }, 50);

    const telemetryInterval = setInterval(() => {
      const currentNoise = isRealMode && !isBurned ? (Math.random() - 0.5) * 0.04 : 0;
      setNoise(currentNoise);

      const liveI = isBurned ? 0 : Math.max(0, baseCurrent + currentNoise);
      const liveP = isBurned ? 0 : voltage * liveI;
      const now = new Date().toLocaleTimeString([], { second: "2-digit" });

      setHistory((prev) => [...prev.slice(-19), { time: now, current: Number(liveI.toFixed(2)), power: Number(liveP.toFixed(1)) }]);
    }, 400);

    return () => {
      clearInterval(physicsInterval);
      clearInterval(telemetryInterval);
    };
  }, [velocity, isRealMode, isBurned, baseCurrent, voltage]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Control Panel */}
      <div className="lg:col-span-4 bg-[#0F1626] border border-slate-800 rounded-2xl p-5 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <span className="font-bold text-cyan-400 flex items-center gap-2">
            <Zap className="w-5 h-5" /> System Parameters
          </span>
          <button
            onClick={() => setIsRealMode(!isRealMode)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition ${
              isRealMode
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
            }`}
          >
            {isRealMode ? "Real Lab Mode" : "Ideal Mode"}
          </button>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Battery Voltage (V)</span>
            <span className="text-cyan-400 font-mono font-bold">{voltage} V</span>
          </div>
          <input type="range" min="0" max="30" step="1" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className="w-full accent-cyan-500" />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Rheostat Resistance (R)</span>
            <span className="text-emerald-400 font-mono font-bold">{resistance} Ω</span>
          </div>
          <input type="range" min="1" max="20" step="0.5" value={resistance} onChange={(e) => setResistance(Number(e.target.value))} className="w-full accent-emerald-500" />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Mechanical Load Mass (m)</span>
            <span className="text-orange-400 font-mono font-bold">{mass} kg</span>
          </div>
          <input type="range" min="0.5" max="10" step="0.5" value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full accent-orange-500" />
        </div>

        {/* AI Diagnostic Alert */}
        <div
          className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
            isBurned
              ? "bg-red-950/50 border-red-500/50 text-red-200"
              : netForce > 0
              ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
              : "bg-slate-900 border-slate-700 text-slate-300"
          }`}
        >
          {isBurned ? (
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-red-400 mb-1">CRITICAL: Motor Overcurrent!</strong>
                Current exceeded 5.0 A limit. Reduce voltage or increase resistance.
              </div>
            </div>
          ) : netForce > 0 ? (
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-emerald-400 mb-1">Optimal Operation:</strong>
                Motor torque ({motorTorque.toFixed(1)} N·m) overcomes load gravity and friction.
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="block text-amber-400 mb-1">Insufficient Torque:</strong>
                Load exceeds motor capacity. Increase voltage or decrease resistance.
              </div>
            </div>
          )}
        </div>

        {/* Export Lab Report Button */}
        <button
          onClick={() => window.print()}
          className="mt-auto flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 px-4 rounded-xl text-xs font-bold border border-slate-700 transition"
        >
          <FileText className="w-4 h-4 text-cyan-400" />
          Export Lab Report (PDF)
        </button>
      </div>

      {/* Live Telemetry, Simulation & Oscilloscope */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-[#0F1626] border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Ammeter Reading (I)</span>
            <span className={`text-2xl font-mono font-bold ${isBurned ? "text-red-500" : "text-cyan-400"}`}>{current.toFixed(2)} A</span>
          </div>
          <div className="bg-[#0F1626] border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Motor Torque (τ)</span>
            <span className="text-2xl font-mono font-bold text-orange-400">{motorTorque.toFixed(2)} N·m</span>
          </div>
          <div className="bg-[#0F1626] border border-slate-800 p-4 rounded-2xl">
            <span className="text-xs text-slate-400 block">Electrical Power (P)</span>
            <span className="text-2xl font-mono font-bold text-emerald-400">{power.toFixed(1)} W</span>
          </div>
        </div>

        {/* Visual Canvas */}
        <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 flex items-center justify-around">
          <div className="border-2 border-cyan-500/40 bg-cyan-950/10 rounded-xl p-5 w-60 text-center">
            <span className="text-xs text-cyan-400 font-bold block mb-3">DC Circuit Subsystem</span>
            <div className="flex justify-between items-center my-3 px-2">
              <div className="bg-slate-900 border border-cyan-500 px-3 py-1.5 rounded font-mono text-sm text-cyan-300">{voltage}V</div>
              <div className="h-0.5 flex-1 bg-cyan-500 animate-pulse" />
              <div className="bg-slate-900 border border-emerald-500 px-3 py-1.5 rounded font-mono text-sm text-emerald-300">{actualResistance.toFixed(1)}Ω</div>
            </div>
            <div className="text-[11px] text-slate-400">{isRealMode ? "+ 0.4Ω Wire Resistance" : "Ideal Conductors (0Ω)"}</div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10px] text-slate-500 mb-1 uppercase">Coupling Shaft</span>
            <div className={`w-14 h-2.5 rounded ${isBurned ? "bg-red-600" : "bg-gradient-to-r from-cyan-500 to-orange-500"}`} />
          </div>

          <div className="border-2 border-orange-500/40 bg-orange-950/10 rounded-xl p-4 w-60 h-60 flex flex-col items-center">
            <span className="text-xs text-orange-400 font-bold mb-2">Mechanical Hoist</span>
            <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-bold text-[10px] ${isBurned ? "border-red-500 bg-red-950 text-red-400" : "border-orange-400 bg-slate-900 text-orange-300"}`}>
              {isBurned ? "BURNED" : "MOTOR"}
            </div>
            <div className="w-0.5 bg-slate-400 transition-all duration-75" style={{ height: `${100 - position}%` }} />
            <div className="w-14 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-slate-950 font-bold text-xs">{mass} kg</div>
          </div>
        </div>

        {/* Live Oscilloscope Graph */}
        <div className="bg-[#0F1626] border border-slate-800 rounded-2xl p-4 h-52">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-slate-300">Live Telemetry Oscilloscope (Current vs. Power)</span>
            <div className="flex gap-4 text-[11px]">
              <span className="text-cyan-400">● Current (A)</span>
              <span className="text-emerald-400">● Power (W)</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={10} />
              <YAxis stroke="#64748B" fontSize={10} />
              <Tooltip contentStyle={{ backgroundColor: "#0B0F19", borderColor: "#1E293B", fontSize: "12px" }} />
              <Line type="monotone" dataKey="current" stroke="#22D3EE" strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="power" stroke="#34D399" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}