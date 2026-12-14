"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  DRAW_TOOL_OPTIONS,
  type DrawToolOption,
} from "../../lib/circuits/iframeBridge";

type CircuitControlToolbarProps = {
  isReady: boolean;
  isRunning: boolean;
  simSpeed: number;
  currentSpeed: number;
  activeToolId: string | null;
  onToggleRun: () => void;
  onReset: () => void;
  onSimSpeedChange: (value: number) => void;
  onCurrentSpeedChange: (value: number) => void;
  onSelectDrawTool: (tool: DrawToolOption) => void;
  onClearCanvas: () => void;
  onExportText: () => void;
};

export default function CircuitControlToolbar({
  isReady,
  isRunning,
  simSpeed,
  currentSpeed,
  activeToolId,
  onToggleRun,
  onReset,
  onSimSpeedChange,
  onCurrentSpeedChange,
  onSelectDrawTool,
  onClearCanvas,
  onExportText,
}: CircuitControlToolbarProps) {
  const [drawOpen, setDrawOpen] = useState(false);
  const drawMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (drawMenuRef.current && !drawMenuRef.current.contains(event.target as Node)) {
        setDrawOpen(false);
      }
    };
    window.addEventListener("mousedown", handlePointerDown);
    return () => window.removeEventListener("mousedown", handlePointerDown);
  }, [drawOpen]);

  const activeTool = DRAW_TOOL_OPTIONS.find((tool) => tool.id === activeToolId);

  return (
    <div
      className="flex flex-wrap items-center gap-2 rounded-t-xl border border-b-0 border-slate-800 bg-[#0F1626] px-3 py-2"
      role="toolbar"
      aria-label="Circuit simulator controls"
    >
      <button
        type="button"
        disabled={!isReady}
        onClick={onToggleRun}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
          isRunning
            ? "border border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
            : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
        }`}
      >
        {isRunning ? (
          <>
            <Pause className="h-3.5 w-3.5" />
            Pause
          </>
        ) : (
          <>
            <Play className="h-3.5 w-3.5" />
            Run
          </>
        )}
      </button>

      <button
        type="button"
        disabled={!isReady}
        onClick={onReset}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset
      </button>

      <div className="relative" ref={drawMenuRef}>
        <button
          type="button"
          disabled={!isReady}
          aria-expanded={drawOpen}
          aria-haspopup="menu"
          onClick={() => setDrawOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
            activeTool
              ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-300"
              : "border-slate-700 bg-slate-800/80 text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300"
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          {activeTool ? `Draw: ${activeTool.label}` : "Draw Component"}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {drawOpen && (
          <div
            role="menu"
            aria-label="Add circuit component"
            className="absolute left-0 top-full z-30 mt-1.5 w-48 rounded-xl border border-slate-700 bg-[#0F1626] p-1.5 shadow-xl"
          >
            {DRAW_TOOL_OPTIONS.map((tool) => {
              const selected = tool.id === activeToolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onSelectDrawTool(tool);
                    setDrawOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                    selected
                      ? "bg-emerald-500/20 font-semibold text-emerald-300"
                      : "text-slate-200 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span>{tool.label}</span>
                  {selected && <span className="text-[10px] text-emerald-400">Active</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-slate-800 sm:ml-2 sm:border-l sm:pl-3">
        <label className="flex items-center gap-2 text-[11px] text-slate-300">
          <span className="whitespace-nowrap text-slate-400">Sim Speed</span>
          <input
            type="range"
            min={0}
            max={100}
            value={simSpeed}
            disabled={!isReady}
            onChange={(event) => onSimSpeedChange(Number(event.target.value))}
            aria-label="Simulation Speed"
            className="h-1.5 w-20 cursor-pointer accent-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          />
        </label>

        <label className="flex items-center gap-2 text-[11px] text-slate-300">
          <span className="whitespace-nowrap text-slate-400">Current</span>
          <input
            type="range"
            min={0}
            max={100}
            value={currentSpeed}
            disabled={!isReady}
            onChange={(event) => onCurrentSpeedChange(Number(event.target.value))}
            aria-label="Current Speed"
            className="h-1.5 w-20 cursor-pointer accent-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          />
        </label>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          disabled={!isReady}
          onClick={onExportText}
          title="Export circuit as text"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          type="button"
          disabled={!isReady}
          onClick={onClearCanvas}
          title="Clear circuit canvas"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>
    </div>
  );
}
