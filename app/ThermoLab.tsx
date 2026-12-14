"use client";

import React, { useEffect, useRef, useState } from "react";
import { Flame, Gauge, Play, RotateCcw, Wind } from "lucide-react";

type ThermoMode = "ideal-gas" | "venturi-fluid";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function ThermoLab() {
  const [mode, setMode] = useState<ThermoMode>("ideal-gas");

  // Ideal Gas Controls
  const [temperature, setTemperature] = useState<number>(300); // Kelvin (150 - 900 K)
  const [volumeLiters, setVolumeLiters] = useState<number>(10); // Liters (4 - 20 L)
  const [moles, setMoles] = useState<number>(1.0); // mol (0.5 - 3.0)
  const [isRunning, setIsRunning] = useState<boolean>(true);

  // Venturi Fluid Controls
  const [inletVelocity, setInletVelocity] = useState<number>(4.0); // m/s (1 - 12)
  const [throatRatio, setThroatRatio] = useState<number>(0.5); // D2/D1 (0.3 - 0.9)
  const [fluidDensity, setFluidDensity] = useState<number>(1000); // kg/m^3 (Water = 1000)

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);

  // Ideal Gas Physics: P = nRT / V (in kPa, R = 8.314 J/(mol·K))
  const R_CONST = 8.314;
  const pressureKpa = (moles * R_CONST * temperature) / volumeLiters;
  const rmsSpeed = Math.sqrt((3 * R_CONST * temperature) / 0.028); // N2 molar mass ~0.028 kg/mol
  const internalEnergyKj = (1.5 * moles * R_CONST * temperature) / 1000;

  // Bernoulli & Continuity Physics: A1*v1 = A2*v2 => v2 = v1 / (ratio^2)
  const throatVelocity = inletVelocity / (throatRatio * throatRatio);
  const p1Kpa = 101.325; // 1 atm baseline
  const deltaPKpa =
    (0.5 * fluidDensity * (throatVelocity * throatVelocity - inletVelocity * inletVelocity)) / 1000;
  const p2Kpa = Math.max(5, p1Kpa - deltaPKpa);

  // Initialize gas particles
  useEffect(() => {
    const count = Math.round(moles * 36);
    const arr: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const baseSpeed = Math.sqrt(temperature / 300) * 2.4;
      arr.push({
        x: 30 + Math.random() * 180,
        y: 30 + Math.random() * 200,
        vx: Math.cos(angle) * baseSpeed,
        vy: Math.sin(angle) * baseSpeed,
      });
    }
    particlesRef.current = arr;
  }, [moles]);

  // Canvas Simulation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let flowOffset = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Scientific Grid Background
      ctx.strokeStyle = "#1E293B";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      if (mode === "ideal-gas") {
        const chamberLeft = 40;
        const chamberTop = 36;
        const chamberHeight = h - 72;
        const maxChamberWidth = w - 110;
        const pistonX = chamberLeft + (volumeLiters / 20) * maxChamberWidth;

        // Chamber Walls
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(chamberLeft, chamberTop, maxChamberWidth, chamberHeight);

        // Gas Glow Fill
        const heatRatio = Math.min(1, Math.max(0, (temperature - 150) / 750));
        ctx.fillStyle = `rgba(${Math.round(56 + heatRatio * 190)}, ${Math.round(
          189 - heatRatio * 110
        )}, ${Math.round(248 - heatRatio * 200)}, 0.12)`;
        ctx.fillRect(chamberLeft, chamberTop, pistonX - chamberLeft, chamberHeight);

        // Moving Piston Head
        ctx.fillStyle = "#F59E0B";
        ctx.fillRect(pistonX - 6, chamberTop + 2, 12, chamberHeight - 4);
        ctx.fillStyle = "#94A3B8";
        ctx.fillRect(pistonX + 6, chamberTop + chamberHeight / 2 - 5, w - pistonX - 30, 10);

        // Update & Draw Particles
        const speedScale = Math.sqrt(temperature / 300) * 2.5;
        for (const p of particlesRef.current) {
          if (isRunning) {
            const currentMag = Math.hypot(p.vx, p.vy) || 1;
            p.vx = (p.vx / currentMag) * speedScale;
            p.vy = (p.vy / currentMag) * speedScale;
            p.x += p.vx;
            p.y += p.vy;
          }

          if (p.x < chamberLeft + 8) {
            p.x = chamberLeft + 8;
            p.vx = Math.abs(p.vx);
          }
          if (p.x > pistonX - 10) {
            p.x = pistonX - 10;
            p.vx = -Math.abs(p.vx);
          }
          if (p.y < chamberTop + 8) {
            p.y = chamberTop + 8;
            p.vy = Math.abs(p.vy);
          }
          if (p.y > chamberTop + chamberHeight - 8) {
            p.y = chamberTop + chamberHeight - 8;
            p.vy = -Math.abs(p.vy);
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = temperature > 550 ? "#FB923C" : "#38BDF8";
          ctx.fill();
        }

        // Telemetry Overlay Labels
        ctx.fillStyle = "#E2E8F0";
        ctx.font = "12px monospace";
        ctx.fillText(`V = ${volumeLiters.toFixed(1)} L`, chamberLeft + 10, chamberTop - 10);
        ctx.fillStyle = "#38BDF8";
        ctx.fillText(`P = ${pressureKpa.toFixed(1)} kPa`, pistonX - 95, chamberTop - 10);
      } else {
        // Bernoulli Venturi Pipe Visualization
        const cy = h / 2;
        const r1 = 78;
        const r2 = r1 * throatRatio;

        ctx.beginPath();
        ctx.moveTo(20, cy - r1);
        ctx.lineTo(150, cy - r1);
        ctx.bezierCurveTo(200, cy - r1, 210, cy - r2, 260, cy - r2);
        ctx.lineTo(360, cy - r2);
        ctx.bezierCurveTo(410, cy - r2, 420, cy - r1, 470, cy - r1);
        ctx.lineTo(w - 20, cy - r1);

        ctx.lineTo(w - 20, cy + r1);
        ctx.lineTo(470, cy + r1);
        ctx.bezierCurveTo(420, cy + r1, 410, cy + r2, 360, cy + r2);
        ctx.lineTo(260, cy + r2);
        ctx.bezierCurveTo(210, cy + r2, 200, cy + r1, 150, cy + r1);
        ctx.lineTo(20, cy + r1);
        ctx.closePath();

        ctx.fillStyle = "rgba(14, 165, 233, 0.14)";
        ctx.fill();
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Animated Streamlines
        if (isRunning) {
          flowOffset = (flowOffset + inletVelocity * 0.8) % 40;
        }
        for (let lane = -2; lane <= 2; lane++) {
          ctx.beginPath();
          for (let x = 25; x <= w - 25; x += 6) {
            let localRatio = 1;
            if (x > 150 && x < 470) {
              const t = Math.sin(((x - 150) / 320) * Math.PI);
              localRatio = 1 - t * (1 - throatRatio);
            }
            const y = cy + (lane / 2.6) * r1 * localRatio;
            if (x === 25) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.setLineDash([14, 14]);
          ctx.lineDashOffset = -flowOffset;
          ctx.strokeStyle = "#7DD3FC";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Pressure & Velocity Callouts
        ctx.fillStyle = "#38BDF8";
        ctx.font = "12px monospace";
        ctx.fillText(`Inlet: v₁=${inletVelocity.toFixed(1)} m/s | P₁=${p1Kpa.toFixed(1)} kPa`, 34, cy - r1 - 12);
        ctx.fillStyle = "#F59E0B";
        ctx.fillText(
          `Throat: v₂=${throatVelocity.toFixed(1)} m/s | P₂=${p2Kpa.toFixed(1)} kPa`,
          215,
          cy - r2 - 14
        );
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [mode, temperature, volumeLiters, isRunning, inletVelocity, throatRatio, pressureKpa, throatVelocity, p2Kpa]);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Top Mode Switcher */}
      <div className="rounded-2xl border border-slate-800 bg-[#0F1626] p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Thermodynamics & Fluid Dynamics Workbench
          </span>
          <h1 className="text-lg sm:text-xl font-bold text-white">
            {mode === "ideal-gas"
              ? "Ideal Gas Kinetic Piston Chamber (PV = nRT)"
              : "Bernoulli & Venturi Tube Fluid Flow"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("ideal-gas")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              mode === "ideal-gas"
                ? "bg-sky-400 text-slate-950"
                : "bg-[#0B0F19] text-slate-300 border border-slate-700 hover:text-white"
            }`}
          >
            <Flame className="h-4 w-4" />
            <span>Ideal Gas Piston</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("venturi-fluid")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              mode === "venturi-fluid"
                ? "bg-sky-400 text-slate-950"
                : "bg-[#0B0F19] text-slate-300 border border-slate-700 hover:text-white"
            }`}
          >
            <Wind className="h-4 w-4" />
            <span>Bernoulli Venturi Tube</span>
          </button>

          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 text-sky-400" />
            <span>{isRunning ? "Pause" : "Resume"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTemperature(300);
              setVolumeLiters(10);
              setMoles(1.0);
              setInletVelocity(4.0);
              setThroatRatio(0.5);
              setFluidDensity(1000);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0B0F19] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0F1626] p-5 space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            <span>Chamber Parameters</span>
          </h2>

          {mode === "ideal-gas" ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Temperature (T)</span>
                  <span className="font-mono text-amber-300">{temperature} K</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={900}
                  step={10}
                  value={temperature}
                  onChange={(e) => setTemperature(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Chamber Volume (V)</span>
                  <span className="font-mono text-sky-300">{volumeLiters.toFixed(1)} L</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={20}
                  step={0.5}
                  value={volumeLiters}
                  onChange={(e) => setVolumeLiters(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Gas Amount (n)</span>
                  <span className="font-mono text-emerald-300">{moles.toFixed(1)} mol</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={3.0}
                  step={0.1}
                  value={moles}
                  onChange={(e) => setMoles(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0B0F19] p-3.5 text-xs space-y-1.5 font-mono text-slate-300">
                <div className="text-sky-400 font-sans font-bold uppercase text-[11px]">
                  Analytical Laws
                </div>
                <p>P = (n · R · T) / V</p>
                <p>v_rms = √(3RT / M)</p>
                <p>U = (3/2) · n · R · T</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Inlet Velocity (v₁)</span>
                  <span className="font-mono text-sky-300">{inletVelocity.toFixed(1)} m/s</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={inletVelocity}
                  onChange={(e) => setInletVelocity(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Throat Diameter Ratio (D₂/D₁)</span>
                  <span className="font-mono text-amber-300">{throatRatio.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.35}
                  max={0.85}
                  step={0.05}
                  value={throatRatio}
                  onChange={(e) => setThroatRatio(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Fluid Density (ρ)</span>
                  <span className="font-mono text-emerald-300">{fluidDensity} kg/m³</span>
                </div>
                <input
                  type="range"
                  min={700}
                  max={1400}
                  step={50}
                  value={fluidDensity}
                  onChange={(e) => setFluidDensity(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#0B0F19] p-3.5 text-xs space-y-1.5 font-mono text-slate-300">
                <div className="text-sky-400 font-sans font-bold uppercase text-[11px]">
                  Continuity & Bernoulli
                </div>
                <p>A₁·v₁ = A₂·v₂</p>
                <p>P₁ + ½ρv₁² = P₂ + ½ρv₂²</p>
              </div>
            </div>
          )}
        </div>

        {/* Canvas + Live Telemetry */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#020617] p-3 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={640}
              height={320}
              className="w-full h-[300px] sm:h-[330px] rounded-xl"
            />
          </div>

          {/* Live Readout Cards */}
          {mode === "ideal-gas" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">Gas Pressure (P)</span>
                <p className="text-xl font-bold font-mono text-sky-400 mt-1">
                  {pressureKpa.toFixed(2)} kPa
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">RMS Molecular Speed</span>
                <p className="text-xl font-bold font-mono text-amber-300 mt-1">
                  {rmsSpeed.toFixed(1)} m/s
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">Internal Energy (U)</span>
                <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
                  {internalEnergyKj.toFixed(2)} kJ
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">Throat Velocity (v₂)</span>
                <p className="text-xl font-bold font-mono text-amber-300 mt-1">
                  {throatVelocity.toFixed(2)} m/s
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">Throat Pressure (P₂)</span>
                <p className="text-xl font-bold font-mono text-sky-400 mt-1">
                  {p2Kpa.toFixed(2)} kPa
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0F1626] p-4">
                <span className="text-[11px] uppercase text-slate-400">Pressure Drop (ΔP)</span>
                <p className="text-xl font-bold font-mono text-emerald-400 mt-1">
                  {deltaPKpa.toFixed(2)} kPa
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
